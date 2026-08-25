import React from 'react';
import { BookOpen, Bath, ShieldAlert } from 'lucide-react';

const categories = [
  { id: 'Classroom', label: 'Classroom', icon: BookOpen },
  { id: 'Washroom & Sanitation', label: 'Washroom & Sanitation', icon: Bath },
  { id: 'Infrastructure & Safety', label: 'Infrastructure & Safety', icon: ShieldAlert },
];

export default function CategorySelector({ selected, onSelect }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
      {categories.map((cat) => {
        const Icon = cat.icon;
        const isActive = selected === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onSelect(cat.id)}
            className={`flex items-center gap-3 p-4 rounded-xl border transition-all text-left cursor-pointer ${
              isActive
                ? 'border-emerald-500 bg-emerald-50/80 text-emerald-900 shadow-sm font-semibold'
                : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
            }`}
          >
            <div className={`p-2.5 rounded-lg ${isActive ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'}`}>
              <Icon className="w-5 h-5" />
            </div>
            <span className="text-sm font-medium">{cat.label}</span>
          </button>
        );
      })}
    </div>
  );
}