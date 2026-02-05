'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { Plus, ChevronRight } from 'lucide-react';
import { CalorieProgress } from '@/app/components/CalorieProgress';
import { MacroSummary } from '@/app/components/MacroSummary';
import { FoodEntryCard } from '@/app/components/FoodEntryCard';
import { useStorage } from '@/app/hooks/useStorage';

export default function Dashboard() {
  const {
    settings,
    getTodaysEntries,
    getTotalsForDate,
    deleteEntry,
    isLoaded,
  } = useStorage();

  const today = new Date().toISOString().split('T')[0];
  const todaysEntries = getTodaysEntries();
  const todaysTotals = getTotalsForDate(today);

  // Sort entries by timestamp (newest first)
  const sortedEntries = useMemo(() => {
    return [...todaysEntries].sort((a, b) => b.timestamp - a.timestamp);
  }, [todaysEntries]);

  // Get last 7 days for weekly summary
  const weeklyData = useMemo(() => {
    const data = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const totals = getTotalsForDate(dateStr);
      data.push({
        date: dateStr,
        day: date.toLocaleDateString('en-US', { weekday: 'short' }),
        calories: totals.calories,
      });
    }
    return data;
  }, [getTotalsForDate]);

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 pb-24">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 px-4 py-4">
        <div className="max-w-md mx-auto">
          <h1 className="text-xl font-bold text-stone-800">CalorieCam</h1>
          <p className="text-sm text-stone-500">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Calorie Progress */}
        <section className="bg-white rounded-xl p-6 shadow-sm border border-stone-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-stone-800">Today&apos;s Progress</h2>
            <Link
              href="/log"
              className="flex items-center gap-1 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
            >
              <Plus size={16} />
              Add Food
            </Link>
          </div>
          <div className="flex justify-center">
            <CalorieProgress
              consumed={todaysTotals.calories}
              goal={settings.goals.calories}
            />
          </div>
        </section>

        {/* Macro Summary */}
        <MacroSummary
          protein={todaysTotals.protein}
          carbs={todaysTotals.carbs}
          fat={todaysTotals.fat}
          goals={settings.goals}
        />

        {/* Weekly Summary */}
        <section className="bg-white rounded-xl p-6 shadow-sm border border-stone-200">
          <h2 className="text-lg font-semibold text-stone-800 mb-4">Last 7 Days</h2>
          <div className="flex items-end justify-between h-32 gap-2">
            {weeklyData.map((day, index) => {
              const percentage = Math.min((day.calories / settings.goals.calories) * 100, 100);
              const isToday = index === 6;
              
              return (
                <div key={day.date} className="flex flex-col items-center flex-1">
                  <div className="w-full bg-stone-100 rounded-t-lg relative h-24">
                    <div
                      className={`absolute bottom-0 w-full rounded-t-lg transition-all duration-500 ${
                        isToday ? 'bg-emerald-500' : 'bg-stone-300'
                      }`}
                      style={{ height: `${percentage}%` }}
                    />
                  </div>
                  <span className={`text-xs mt-2 ${isToday ? 'font-semibold text-emerald-600' : 'text-stone-400'}`}>
                    {day.day}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Entries */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-stone-800">Today&apos;s Meals</h2>
            <Link
              href="/history"
              className="flex items-center gap-1 text-sm text-stone-500 hover:text-stone-700"
            >
              View History
              <ChevronRight size={16} />
            </Link>
          </div>
          
          {sortedEntries.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-dashed border-stone-300">
              <p className="text-stone-400 mb-4">No meals logged today</p>
              <Link
                href="/log"
                className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
              >
                <Plus size={18} />
                Log Your First Meal
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedEntries.slice(0, 5).map((entry) => (
                <FoodEntryCard
                  key={entry.id}
                  entry={entry}
                  onDelete={() => deleteEntry(today, entry.id)}
                />
              ))}
              {sortedEntries.length > 5 && (
                <Link
                  href="/history"
                  className="block text-center py-3 text-sm text-stone-500 hover:text-stone-700"
                >
                  View {sortedEntries.length - 5} more entries
                </Link>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
