'use client';

import React from 'react';
import { MacroChart } from './MacroChart';
import { UserGoals } from '../types';

interface MacroSummaryProps {
  protein: number;
  carbs: number;
  fat: number;
  goals: UserGoals;
}

export function MacroSummary({ protein, carbs, fat, goals }: MacroSummaryProps) {
  // Calculate macro goals in grams based on percentages
  const proteinCalories = (goals.calories * goals.proteinPercent) / 100;
  const carbsCalories = (goals.calories * goals.carbsPercent) / 100;
  const fatCalories = (goals.calories * goals.fatPercent) / 100;

  // Convert to grams (4 cal/g for protein/carbs, 9 cal/g for fat)
  const proteinGoal = Math.round(proteinCalories / 4);
  const carbsGoal = Math.round(carbsCalories / 4);
  const fatGoal = Math.round(fatCalories / 9);

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm border border-stone-200">
      <h2 className="text-lg font-semibold text-stone-800 mb-4">Macros</h2>
      <MacroChart
        protein={protein}
        carbs={carbs}
        fat={fat}
        proteinGoal={proteinGoal}
        carbsGoal={carbsGoal}
        fatGoal={fatGoal}
      />
    </div>
  );
}
