import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { dbConnect, CategoryStats, checkDbMode } from './config/db.js';
import { initSocket } from './sockets/socketHandler.js';
import patientRoutes from './routes/patientRoutes.js';
import queueRoutes from './routes/queueRoutes.js';
import { DEFAULT_CATEGORY_AVERAGES } from './config/constants.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors({
  origin: '*', // Allow all origins for the hackathon
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  credentials: true
}));

app.use(express.json());

// API Routes
app.use('/api/patients', patientRoutes);
app.use('/api/queue', queueRoutes);

// Base health check
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    dbMode: checkDbMode(),
    timestamp: new Date()
  });
});

// Seed default values for category averages if they don't exist
async function seedCategoryStats() {
  try {
    for (const [category, average] of Object.entries(DEFAULT_CATEGORY_AVERAGES)) {
      const exists = await CategoryStats.findOne({ category });
      if (!exists) {
        await CategoryStats.create({
          category,
          averageDuration: average,
          durations: []
        });
        console.log(`🌱 Seeded default average for category "${category}": ${average} mins`);
      }
    }
  } catch (err) {
    console.error('⚠️ Failed to seed category statistics:', err.message);
  }
}

// Assemble HTTP & Socket server
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Start application
async function bootstrap() {
  console.log('🔄 Bootstrapping Queue Cure Backend...');
  
  // 1. Connect database (Mongo or local JSON fallback)
  await dbConnect();

  // 2. Seed stats
  await seedCategoryStats();

  // 3. Initialize Socket.IO events
  initSocket(io);

  // 4. Start listening
  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Queue Cure '26 backend running on http://127.0.0.1:${PORT}`);
    console.log(`📊 DB Engine running in: ${checkDbMode()} mode`);
  });
}

bootstrap().catch(err => {
  console.error('🚨 Critical server bootstrap failure:', err);
  process.exit(1);
});
