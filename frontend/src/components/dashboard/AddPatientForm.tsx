import React, { useState } from 'react';
import { UserPlus, Info } from 'lucide-react';
import GlassCard from '../shared/GlassCard';

interface AddPatientFormProps {
  onAddPatient: (data: { name: string; phone?: string; category: string; priority: number }) => Promise<void>;
}

export default function AddPatientForm({ onAddPatient }: AddPatientFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [category, setCategory] = useState('General Consultation');
  
  // Custom priority mapping triggered on category selection
  const [priority, setPriority] = useState(4);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const categories = [
    { name: 'Fever', defaultPriority: 4 },
    { name: 'Follow-up', defaultPriority: 4 },
    { name: 'General Consultation', defaultPriority: 4 },
    { name: 'Senior Citizen', defaultPriority: 3 },
    { name: 'Pregnant Woman', defaultPriority: 2 },
    { name: 'Emergency', defaultPriority: 1 }
  ];

  function handleCategoryChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const selectedCat = e.target.value;
    setCategory(selectedCat);
    
    // Automatically match priority based on selected category
    const catConfig = categories.find(c => c.name === selectedCat);
    if (catConfig) {
      setPriority(catConfig.defaultPriority);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    alert("Form submit clicked! Registering: " + name);
    if (!name.trim()) return;

    try {
      setIsSubmitting(true);
      await onAddPatient({
        name: name.trim(),
        phone: phone.trim() || undefined,
        category,
        priority
      });
      // Clear form
      setName('');
      setPhone('');
      setCategory('General Consultation');
      setPriority(4);
    } catch (err) {
      console.error('Failed to add patient:', err);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <GlassCard className="border border-slate-700/50">
      <div className="flex items-center gap-2 mb-4">
        <UserPlus className="h-5 w-5 text-teal-400" />
        <h3 className="text-md font-semibold text-white">Add New Patient</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Patient Name */}
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-400 mb-1.5">
            Patient Name <span className="text-teal-400">*</span>
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Aarav Sharma"
            value={name}
            onChange={e => setName(e.target.value)}
            disabled={isSubmitting}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all placeholder:text-slate-500"
          />
        </div>

        {/* Contact Phone (Optional) */}
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-400 mb-1.5">
            Phone Number (Optional)
          </label>
          <input
            type="tel"
            placeholder="e.g. 9876543210"
            value={phone}
            onChange={e => setPhone(e.target.value)}
            disabled={isSubmitting}
            className="w-full bg-slate-900 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition-all placeholder:text-slate-500"
          />
        </div>

        {/* Category & Priority Selection Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Category */}
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-1.5">
              Consultation Category
            </label>
            <select
              value={category}
              onChange={handleCategoryChange}
              disabled={isSubmitting}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-teal-500 transition-all"
            >
              {categories.map((c, i) => (
                <option key={i} value={c.name} className="bg-slate-950">
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Priority override */}
          <div>
            <label className="block text-xs font-semibold uppercase text-slate-400 mb-1.5">
              Priority Tier
            </label>
            <select
              value={priority}
              onChange={e => setPriority(Number(e.target.value))}
              disabled={isSubmitting}
              className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-3 text-sm text-white focus:outline-none focus:border-teal-500 transition-all"
            >
              <option value={1} className="bg-slate-950 text-red-400 font-semibold">Priority 1 (Emergency)</option>
              <option value={2} className="bg-slate-950 text-purple-400">Priority 2 (Pregnant Woman)</option>
              <option value={3} className="bg-slate-950 text-amber-400">Priority 3 (Senior Citizen)</option>
              <option value={4} className="bg-slate-950 text-slate-300">Priority 4 (Normal Patient)</option>
            </select>
          </div>
        </div>

        {/* Smart Hint Panel */}
        <div className="flex gap-2 p-3 bg-slate-900/60 border border-slate-800 rounded-xl text-[11px] text-slate-400">
          <Info className="h-4.5 w-4.5 text-teal-400 shrink-0 mt-0.5" />
          <p>
            Emergency (Priority 1) patients automatically jump to the head of the waiting queue. 
            Recalls and standard patients follow FIFO orders within their priority classes.
          </p>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting || !name.trim()}
          className="w-full py-3 bg-slate-800 hover:bg-teal-500 hover:text-slate-900 border border-slate-700 hover:border-teal-500 text-white text-sm font-bold rounded-xl transition-all disabled:opacity-50 disabled:pointer-events-none select-none flex items-center justify-center gap-2"
        >
          {isSubmitting ? 'Registering...' : 'Register Patient & Get Token'}
        </button>
      </form>
    </GlassCard>
  );
}
