'use client';

import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface MacroChartProps {
  protein: number;
  carbs: number;
  fat: number;
  proteinGoal: number;
  carbsGoal: number;
  fatGoal: number;
}

export function MacroChart({
  protein,
  carbs,
  fat,
  proteinGoal,
  carbsGoal,
  fatGoal,
}: MacroChartProps) {
  const data = [
    { name: 'Protein', value: protein, goal: proteinGoal, color: '#f97316' },
    { name: 'Carbs', value: carbs, goal: carbsGoal, color: '#3b82f6' },
    { name: 'Fat', value: fat, goal: fatGoal, color: '#eab308' },
  ];

  const total = protein + carbs + fat;

  return (
    <div className="w-full">
      <ResponsiveContainer width="100%" height={200}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={70}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => `${Math.round(value)}g`}
            contentStyle={{
              borderRadius: '8px',
              border: 'none',
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
            }}
          />
          <Legend verticalAlign="bottom" height={36} />
        </PieChart>
      </ResponsiveContainer>
      
      <div className="grid grid-cols-3 gap-4 mt-4">
        {data.map((item) => {
          const percentage = item.goal > 0 ? Math.min((item.value / item.goal) * 100, 100) : 0;
          return (
            <div key={item.name} className="text-center">
              <div className="flex items-center justify-center gap-1">
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-xs text-stone-500">{item.name}</span>
              </div>
              <p className="text-lg font-semibold text-stone-800">
                {Math.round(item.value)}g
              </p>
              <div className="w-full bg-stone-200 rounded-full h-1.5 mt-1">
                <div
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
              <p className="text-xs text-stone-400 mt-1">/ {item.goal}g</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
