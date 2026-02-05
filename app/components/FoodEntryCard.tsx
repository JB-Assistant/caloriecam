'use client';

import React from 'react';
import { Trash2, Clock, Utensils } from 'lucide-react';
import { FoodEntry } from '../types';

interface FoodEntryCardProps {
  entry: FoodEntry;
  onDelete: (id: string) => void;
}

const mealTypeLabels = {
  breakfast: { label: 'Breakfast', color: 'bg-orange-100 text-orange-700' },
  lunch: { label: 'Lunch', color: 'bg-green-100 text-green-700' },
  dinner: { label: 'Dinner', color: 'bg-blue-100 text-blue-700' },
  snack: { label: 'Snack', color: 'bg-purple-100 text-purple-700' },
};

export function FoodEntryCard({ entry, onDelete }: FoodEntryCardProps) {
  const time = new Date(entry.timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const mealType = mealTypeLabels[entry.mealType];

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-stone-200">
      <div className="flex gap-4">
        {entry.imageUrl && (
          <img
            src={entry.imageUrl}
            alt={entry.name}
            className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
          />
        )}
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-semibold text-stone-800 truncate">
                {entry.name}
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className={`text-xs px-2 py-0.5 rounded-full ${mealType.color}`}>
                  {mealType.label}
                </span>
                <span className="flex items-center gap-1 text-xs text-stone-400">
                  <Clock size={12} />
                  {time}
                </span>
              </div>
            </div>
            
            <button
              onClick={() => onDelete(entry.id)}
              className="p-2 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors flex-shrink-0"
            >
              <Trash2 size={18} />
            </button>
          </div>

          <div className="mt-3 pt-3 border-t border-stone-100">
            <div className="grid grid-cols-4 gap-2 text-center">
              <div>
                <p className="text-lg font-bold text-stone-800">{Math.round(entry.calories)}</p>
                <p className="text-xs text-stone-400">kcal</p>
              </div>
              <div>
                <p className="text-sm font-medium text-orange-600">{Math.round(entry.protein)}g</p>
                <p className="text-xs text-stone-400">protein</p>
              </div>
              <div>
                <p className="text-sm font-medium text-blue-600">{Math.round(entry.carbs)}g</p>
                <p className="text-xs text-stone-400">carbs</p>
              </div>
              <div>
                <p className="text-sm font-medium text-yellow-600">{Math.round(entry.fat)}g</p>
                <p className="text-xs text-stone-400">fat</p>
              </div>
            </div>
          </div>

          {entry.confidence !== undefined && entry.confidence < 0.7 && (
            <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
              <Utensils size={12} />
              Low confidence estimate - please verify
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
