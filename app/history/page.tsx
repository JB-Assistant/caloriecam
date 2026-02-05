'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { ArrowLeft, ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { FoodEntryCard } from '../components/FoodEntryCard';
import { MacroSummary } from '../components/MacroSummary';
import { CalorieProgress } from '../components/CalorieProgress';
import { useStorage } from '../hooks/useStorage';

export default function HistoryPage() {
  const { logs, settings, getEntriesForDate, getTotalsForDate, deleteEntry, isLoaded } = useStorage();
  const [selectedDate, setSelectedDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  const entries = useMemo(() => {
    return getEntriesForDate(selectedDate).sort((a, b) => b.timestamp - a.timestamp);
  }, [getEntriesForDate, selectedDate]);

  const totals = useMemo(() => {
    return getTotalsForDate(selectedDate);
  }, [getTotalsForDate, selectedDate]);

  // Get available dates from logs
  const availableDates = useMemo(() => {
    return logs.map((log) => log.date).sort().reverse();
  }, [logs]);

  const navigateDate = (direction: 'prev' | 'next') => {
    const current = new Date(selectedDate);
    if (direction === 'prev') {
      current.setDate(current.getDate() - 1);
    } else {
      current.setDate(current.getDate() + 1);
    }
    // Don't allow future dates
    const today = new Date();
    if (current > today) return;
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (dateStr === today.toISOString().split('T')[0]) return 'Today';
    if (dateStr === yesterday.toISOString().split('T')[0]) return 'Yesterday';

    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500" />
      </div>
    );
  }

  const hasData = logs.length > 0;

  return (
    <div className="min-h-screen bg-stone-50 pb-24">
      {/* Header */}
      <header className="bg-white border-b border-stone-200 px-4 py-4">
        <div className="max-w-md mx-auto flex items-center gap-4">
          <Link
            href="/"
            className="p-2 -ml-2 text-stone-600 hover:text-stone-800 hover:bg-stone-100 rounded-lg transition-colors"
          >
            <ArrowLeft size={20} />
          </Link>
          <h1 className="text-xl font-bold text-stone-800">History</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {hasData ? (
          <>
            {/* Date Navigation */}
            <div className="flex items-center justify-between bg-white rounded-xl p-2 shadow-sm border border-stone-200">
              <button
                onClick={() => navigateDate('prev')}
                className="p-2 text-stone-600 hover:text-stone-800 hover:bg-stone-100 rounded-lg transition-colors"
              >
                <ChevronLeft size={20} />
              </button>
              
              <div className="flex items-center gap-2">
                <Calendar size={18} className="text-stone-400" />
                <span className="font-medium text-stone-800">{formatDate(selectedDate)}</span>
              </div>
              
              <button
                onClick={() => navigateDate('next')}
                disabled={selectedDate === new Date().toISOString().split('T')[0]}
                className="p-2 text-stone-600 hover:text-stone-800 hover:bg-stone-100 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            {/* Daily Summary */}
            {entries.length > 0 && (
              <>
                <section className="bg-white rounded-xl p-6 shadow-sm border border-stone-200">
                  <h2 className="text-lg font-semibold text-stone-800 mb-4">Daily Summary</h2>
                  <div className="flex justify-center">
                    <CalorieProgress
                      consumed={totals.calories}
                      goal={settings.goals.calories}
                      size={160}
                      strokeWidth={16}
                    />
                  </div>
                </section>

                <MacroSummary
                  protein={totals.protein}
                  carbs={totals.carbs}
                  fat={totals.fat}
                  goals={settings.goals}
                />
              </>
            )}

            {/* Entries List */}
            <section>
              <h2 className="text-lg font-semibold text-stone-800 mb-4">
                Meals ({entries.length})
              </h2>
              
              {entries.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-dashed border-stone-300">
                  <p className="text-stone-400">No meals logged for this day</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {entries.map((entry) => (
                    <FoodEntryCard
                      key={entry.id}
                      entry={entry}
                      onDelete={() => deleteEntry(selectedDate, entry.id)}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Quick Date Jump */}
            <section>
              <h2 className="text-sm font-medium text-stone-500 mb-3 uppercase tracking-wide">
                Jump to Date
              </h2>
              <div className="flex flex-wrap gap-2">
                {availableDates.slice(0, 10).map((date) => (
                  <button
                    key={date}
                    onClick={() => setSelectedDate(date)}
                    className={`
                      px-3 py-1.5 rounded-lg text-sm transition-colors
                      ${selectedDate === date
                        ? 'bg-emerald-500 text-white'
                        : 'bg-white border border-stone-300 text-stone-600 hover:bg-stone-50'
                      }
                    `}
                  >
                    {new Date(date).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </button>
                ))}
              </div>
            </section>
          </>
        ) : (
          <div className="text-center py-12">
            <p className="text-stone-400 mb-4">No history yet</p>
            <Link
              href="/log"
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 text-white rounded-lg hover:bg-emerald-600 transition-colors"
            >
              Log Your First Meal
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
