import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', '..', 'data');

// Create local data directory if fallback is used
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let isUsingFallback = false;

// Helpers for fallback JSON database
class MockDocument {
  constructor(data, saveCallback) {
    Object.assign(this, data);
    // Hide saveCallback from serializing
    Object.defineProperty(this, '_saveCallback', {
      value: saveCallback,
      writable: true,
      enumerable: false
    });
  }

  async save() {
    if (this._saveCallback) {
      return this._saveCallback(this);
    }
    return this;
  }
}

class JSONModel {
  constructor(filename, defaultData = []) {
    this.filePath = path.join(DATA_DIR, filename);
    this.defaultData = defaultData;
    if (!fs.existsSync(this.filePath)) {
      this.saveData(defaultData);
    }
  }

  readData() {
    try {
      if (!fs.existsSync(this.filePath)) {
        return this.defaultData;
      }
      const raw = fs.readFileSync(this.filePath, 'utf8');
      return JSON.parse(raw);
    } catch (err) {
      console.error(`Error reading ${this.filePath}:`, err);
      return [];
    }
  }

  saveData(data) {
    try {
      fs.writeFileSync(this.filePath, JSON.stringify(data, null, 2), 'utf8');
    } catch (err) {
      console.error(`Error writing ${this.filePath}:`, err);
    }
  }

  // Helper to deep match queries (supports exact match or basic operations)
  match(item, filter) {
    for (const key in filter) {
      const filterVal = filter[key];
      const itemVal = item[key];

      if (filterVal && typeof filterVal === 'object' && !Array.isArray(filterVal)) {
        // Handle operators like $in, $ne, $gt, etc.
        const ops = Object.keys(filterVal);
        for (const op of ops) {
          const opVal = filterVal[op];
          if (op === '$in') {
            if (!Array.isArray(opVal) || !opVal.includes(itemVal)) return false;
          } else if (op === '$ne') {
            if (itemVal === opVal) return false;
          } else if (op === '$gt') {
            if (!(itemVal > opVal)) return false;
          } else if (op === '$gte') {
            if (!(itemVal >= opVal)) return false;
          } else if (op === '$lt') {
            if (!(itemVal < opVal)) return false;
          } else if (op === '$lte') {
            if (!(itemVal <= opVal)) return false;
          }
        }
      } else {
        // Direct matching (with date conversions where needed)
        if (itemVal instanceof Date && filterVal instanceof Date) {
          if (itemVal.getTime() !== filterVal.getTime()) return false;
        } else if (itemVal !== filterVal) {
          return false;
        }
      }
    }
    return true;
  }

  async find(filter = {}) {
    const list = this.readData();
    const results = list.filter(item => this.match(item, filter));
    
    // Sort and limit helpers mockup (returns array but can chain or be awaited)
    // We wrap them in MockDocuments so they have .save()
    const docs = results.map(item => new MockDocument(item, doc => this.saveDoc(doc)));
    
    // Simple chaining support
    docs.sort = (sortFn) => {
      // Mock basic sorting by createdAt or priority
      docs.sort((a, b) => {
        // E.g. sort = { priority: 1, createdAt: 1 }
        // We will implement simple sort directly in service to be safe,
        // but let's provide a mock sort that returns docs.
        return 0;
      });
      return docs;
    };
    return docs;
  }

  async findOne(filter = {}) {
    const list = this.readData();
    const item = list.find(item => this.match(item, filter));
    return item ? new MockDocument(item, doc => this.saveDoc(doc)) : null;
  }

  async create(data) {
    const list = this.readData();
    const newDoc = {
      _id: Math.random().toString(36).substring(2, 9),
      createdAt: new Date().toISOString(),
      ...data
    };
    list.push(newDoc);
    this.saveData(list);
    return new MockDocument(newDoc, doc => this.saveDoc(doc));
  }

  async saveDoc(doc) {
    const list = this.readData();
    const idx = list.findIndex(item => item._id === doc._id);
    const plainDoc = { ...doc };
    if (idx !== -1) {
      list[idx] = plainDoc;
    } else {
      list.push(plainDoc);
    }
    this.saveData(list);
    return doc;
  }

  async findOneAndUpdate(filter, update, options = {}) {
    const list = this.readData();
    const idx = list.findIndex(item => this.match(item, filter));
    if (idx === -1) {
      if (options.upsert) {
        return this.create(update.$set || update);
      }
      return null;
    }

    let item = list[idx];
    const updateOps = update.$set || update;
    item = { ...item, ...updateOps };
    
    // Handle specific updates like $inc
    if (update.$inc) {
      for (const key in update.$inc) {
        item[key] = (item[key] || 0) + update.$inc[key];
      }
    }

    list[idx] = item;
    this.saveData(list);
    return new MockDocument(item, doc => this.saveDoc(doc));
  }

  async deleteMany(filter = {}) {
    const list = this.readData();
    const remaining = list.filter(item => !this.match(item, filter));
    const deletedCount = list.length - remaining.length;
    this.saveData(remaining);
    return { deletedCount };
  }

  async countDocuments(filter = {}) {
    const list = this.readData();
    return list.filter(item => this.match(item, filter)).length;
  }
}

// Fallback JSON-based model instances
const mockModels = {
  Patient: new JSONModel('patients.json'),
  Consultation: new JSONModel('consultations.json'),
  CategoryStats: new JSONModel('category_stats.json')
};

// Database connect function
export async function dbConnect() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.warn('⚠️ No MONGODB_URI environment variable provided. Falling back to local JSON database.');
    isUsingFallback = true;
    return { isFallback: true };
  }

  try {
    // Attempt Mongoose connection with timeout
    mongoose.set('strictQuery', false);
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 4000
    });
    console.log('✅ Connected to MongoDB Atlas successfully.');
    isUsingFallback = false;
    return { isFallback: false };
  } catch (err) {
    console.error('❌ Failed to connect to MongoDB Atlas:', err.message);
    console.warn('⚠️ Falling back to local JSON database.');
    isUsingFallback = true;
    return { isFallback: true };
  }
}

// Export a proxy that routes to either mongoose or the local JSON model
export const Patient = new Proxy({}, {
  get(target, prop) {
    if (isUsingFallback) return mockModels.Patient[prop];
    return mongoose.model('Patient')[prop];
  }
});

export const Consultation = new Proxy({}, {
  get(target, prop) {
    if (isUsingFallback) return mockModels.Consultation[prop];
    return mongoose.model('Consultation')[prop];
  }
});

export const CategoryStats = new Proxy({}, {
  get(target, prop) {
    if (isUsingFallback) return mockModels.CategoryStats[prop];
    return mongoose.model('CategoryStats')[prop];
  }
});

export function checkDbMode() {
  return isUsingFallback ? 'JSON Fallback' : 'MongoDB Atlas';
}
