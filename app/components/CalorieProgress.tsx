'use client';

import React from 'react';

interface CalorieProgressProps {
  consumed: number;
  goal: number;
  size?: number;
  strokeWidth?: number;
}

export function CalorieProgress({
  consumed,
  goal,
  size = 200,
  strokeWidth = 20,
}: CalorieProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percentage = Math.min((consumed / goal) * 100, 100);
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const remaining = Math.max(goal - consumed, 0);
  const isOverGoal = consumed > goal;

  let strokeColor = 'stroke-emerald-500';
  if (percentage > 85) strokeColor = 'stroke-yellow-500';
  if (percentage > 100) strokeColor = 'stroke-red-500';

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          className="transform -rotate-90"
        >
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            className="text-stone-200"
          />
          {/* Progress circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className={`${strokeColor} transition-all duration-500 ease-out`}
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold text-stone-800">
            {Math.round(consumed)}
          </span>
          <span className="text-sm text-stone-500">/ {goal}</span>
          <span className="text-xs text-stone-400 mt-1">kcal</span>
        </div>
      </div>
      <div className="mt-4 text-center">
        <p className={`text-sm font-medium ${isOverGoal ? 'text-red-500' : 'text-stone-600'}`}>
          {isOverGoal
            ? `${Math.round(consumed - goal)} over goal`
            : `${Math.round(remaining)} remaining`}
        </p>
      </div>
    </div>
  );
}
