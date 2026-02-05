'use client';

import { useState, useEffect, useCallback } from 'react';
import { FoodEntry, DailyLog, AppSettings, UserProfile, UserGoals } from '../types';

const STORAGE_KEYS = {
  logs: 'caloriecam_logs',
  settings: 'caloriecam_settings',
};

const defaultProfile: UserProfile = {
  age: 30,
  weight: 70,
  height: 170,
  gender: 'male',
  activityLevel: 'moderate',
};

const defaultGoals: UserGoals = {
  calories: 2000,
  proteinPercent: 30,
  carbsPercent: 40,
  fatPercent: 30,
};

const defaultSettings: AppSettings = {
  profile: defaultProfile,
  goals: defaultGoals,
};

export function useStorage() {
  const [logs, setLogs] = useState<DailyLog[]>([]);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;
    
    try {
      const savedLogs = localStorage.getItem(STORAGE_KEYS.logs);
      const savedSettings = localStorage.getItem(STORAGE_KEYS.settings);
      
      if (savedLogs) {
        setLogs(JSON.parse(savedLogs));
      }
      if (savedSettings) {
        setSettings(JSON.parse(savedSettings));
      }
    } catch (error) {
      console.error('Error loading from localStorage:', error);
    }
    setIsLoaded(true);
  }, []);

  // Save logs to localStorage
  const saveLogs = useCallback((newLogs: DailyLog[]) => {
    setLogs(newLogs);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(newLogs));
    }
  }, []);

  // Save settings to localStorage
  const saveSettings = useCallback((newSettings: AppSettings) => {
    setSettings(newSettings);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(newSettings));
    }
  }, []);

  // Add food entry
  const addEntry = useCallback((entry: FoodEntry) => {
    const date = new Date(entry.timestamp).toISOString().split('T')[0];
    
    setLogs((prevLogs) => {
      const existingLogIndex = prevLogs.findIndex((log) => log.date === date);
      
      if (existingLogIndex >= 0) {
        const updatedLogs = [...prevLogs];
        updatedLogs[existingLogIndex] = {
          ...updatedLogs[existingLogIndex],
          entries: [...updatedLogs[existingLogIndex].entries, entry],
        };
        localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(updatedLogs));
        return updatedLogs;
      }
      
      const newLog: DailyLog = { date, entries: [entry] };
      const updatedLogs = [...prevLogs, newLog];
      localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(updatedLogs));
      return updatedLogs;
    });
  }, []);

  // Delete food entry
  const deleteEntry = useCallback((date: string, entryId: string) => {
    setLogs((prevLogs) => {
      const updatedLogs = prevLogs.map((log) => {
        if (log.date === date) {
          return {
            ...log,
            entries: log.entries.filter((e) => e.id !== entryId),
          };
        }
        return log;
      }).filter((log) => log.entries.length > 0);
      
      localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(updatedLogs));
      return updatedLogs;
    });
  }, []);

  // Get entries for a specific date
  const getEntriesForDate = useCallback((date: string): FoodEntry[] => {
    const log = logs.find((l) => l.date === date);
    return log?.entries || [];
  }, [logs]);

  // Get today's entries
  const getTodaysEntries = useCallback((): FoodEntry[] => {
    const today = new Date().toISOString().split('T')[0];
    return getEntriesForDate(today);
  }, [getEntriesForDate]);

  // Calculate totals for a date
  const getTotalsForDate = useCallback((date: string) => {
    const entries = getEntriesForDate(date);
    return entries.reduce(
      (totals, entry) => ({
        calories: totals.calories + entry.calories,
        protein: totals.protein + entry.protein,
        carbs: totals.carbs + entry.carbs,
        fat: totals.fat + entry.fat,
      }),
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    );
  }, [getEntriesForDate]);

  // Update goals based on profile (using Mifflin-St Jeor equation)
  const calculateGoalsFromProfile = useCallback((profile: UserProfile): UserGoals => {
    // Mifflin-St Jeor Equation
    let bmr: number;
    if (profile.gender === 'male') {
      bmr = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age + 5;
    } else {
      bmr = 10 * profile.weight + 6.25 * profile.height - 5 * profile.age - 161;
    }

    const activityMultipliers = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      very_active: 1.9,
    };

    const calories = Math.round(bmr * activityMultipliers[profile.activityLevel]);

    return {
      calories,
      proteinPercent: 30,
      carbsPercent: 40,
      fatPercent: 30,
    };
  }, []);

  // Export data as JSON
  const exportData = useCallback(() => {
    const data = { logs, settings, exportDate: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `caloriecam-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [logs, settings]);

  // Import data from JSON
  const importData = useCallback((jsonString: string) => {
    try {
      const data = JSON.parse(jsonString);
      if (data.logs && data.settings) {
        saveLogs(data.logs);
        saveSettings(data.settings);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }, [saveLogs, saveSettings]);

  return {
    logs,
    settings,
    isLoaded,
    addEntry,
    deleteEntry,
    getEntriesForDate,
    getTodaysEntries,
    getTotalsForDate,
    saveSettings,
    calculateGoalsFromProfile,
    exportData,
    importData,
  };
}
