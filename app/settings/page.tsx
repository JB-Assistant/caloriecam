'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, Download, Upload, Save, Calculator } from 'lucide-react';
import { useStorage } from '../hooks/useStorage';
import { UserProfile, UserGoals } from '../types';

export default function SettingsPage() {
  const { settings, saveSettings, calculateGoalsFromProfile, exportData, isLoaded } = useStorage();
  
  const [profile, setProfile] = useState<UserProfile>(settings.profile);
  const [goals, setGoals] = useState<UserGoals>(settings.goals);
  const [hasChanges, setHasChanges] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [importFile, setImportFile] = useState<File | null>(null);
  const { importData } = useStorage();

  // Update local state when settings load
  useEffect(() => {
    if (isLoaded) {
      setProfile(settings.profile);
      setGoals(settings.goals);
    }
  }, [isLoaded, settings]);

  const handleProfileChange = (field: keyof UserProfile, value: string | number) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleGoalsChange = (field: keyof UserGoals, value: number) => {
    setGoals((prev) => ({ ...prev, [field]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    saveSettings({ profile, goals });
    setHasChanges(false);
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000);
  };

  const handleAutoCalculate = () => {
    const newGoals = calculateGoalsFromProfile(profile);
    setGoals(newGoals);
    setHasChanges(true);
  };

  const handleImport = async () => {
    if (!importFile) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const success = importData(content);
      if (success) {
        alert('Data imported successfully!');
        setImportFile(null);
      } else {
        alert('Failed to import data. Please check the file format.');
      }
    };
    reader.readAsText(importFile);
  };

  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500" />
      </div>
    );
  }

  const macroTotal = goals.proteinPercent + goals.carbsPercent + goals.fatPercent;
  const isMacroValid = macroTotal === 100;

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
          <h1 className="text-xl font-bold text-stone-800">Settings</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Profile Section */}
        <section className="bg-white rounded-xl p-6 shadow-sm border border-stone-200">
          <h2 className="text-lg font-semibold text-stone-800 mb-4">Profile</h2>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-600 mb-1">
                  Age (years)
                </label>
                <input
                  type="number"
                  value={profile.age}
                  onChange={(e) => handleProfileChange('age', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-600 mb-1">
                  Gender
                </label>
                <select
                  value={profile.gender}
                  onChange={(e) => handleProfileChange('gender', e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-stone-600 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={profile.weight}
                  onChange={(e) => handleProfileChange('weight', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-stone-600 mb-1">
                  Height (cm)
                </label>
                <input
                  type="number"
                  value={profile.height}
                  onChange={(e) => handleProfileChange('height', Number(e.target.value))}
                  className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-600 mb-1">
                Activity Level
              </label>
              <select
                value={profile.activityLevel}
                onChange={(e) => handleProfileChange('activityLevel', e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              >
                <option value="sedentary">Sedentary (little/no exercise)</option>
                <option value="light">Light (exercise 1-3 days/week)</option>
                <option value="moderate">Moderate (exercise 3-5 days/week)</option>
                <option value="active">Active (exercise 6-7 days/week)</option>
                <option value="very_active">Very Active (physical job/training)</option>
              </select>
            </div>

            <button
              onClick={handleAutoCalculate}
              className="w-full py-2 flex items-center justify-center gap-2 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors"
            >
              <Calculator size={18} />
              Auto-calculate Goals from Profile
            </button>
          </div>
        </section>

        {/* Goals Section */}
        <section className="bg-white rounded-xl p-6 shadow-sm border border-stone-200">
          <h2 className="text-lg font-semibold text-stone-800 mb-4">Daily Goals</h2>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-600 mb-1">
                Calorie Goal (kcal)
              </label>
              <input
                type="number"
                value={goals.calories}
                onChange={(e) => handleGoalsChange('calories', Number(e.target.value))}
                className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-stone-600 mb-2">
                Macro Split (%)
              </label>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs text-stone-400 mb-1">Protein</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={goals.proteinPercent}
                    onChange={(e) => handleGoalsChange('proteinPercent', Number(e.target.value))}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs text-stone-400 mb-1">Carbs</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={goals.carbsPercent}
                    onChange={(e) => handleGoalsChange('carbsPercent', Number(e.target.value))}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs text-stone-400 mb-1">Fat</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={goals.fatPercent}
                    onChange={(e) => handleGoalsChange('fatPercent', Number(e.target.value))}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
              </div>
              <p className={`text-xs mt-2 ${isMacroValid ? 'text-stone-400' : 'text-red-500'}`}>
                Total: {macroTotal}% {isMacroValid ? '✓' : '(should equal 100%)'}
              </p>
            </div>
          </div>
        </section>

        {/* Data Management */}
        <section className="bg-white rounded-xl p-6 shadow-sm border border-stone-200">
          <h2 className="text-lg font-semibold text-stone-800 mb-4">Data</h2>
          
          <div className="space-y-4">
            <button
              onClick={exportData}
              className="w-full py-3 flex items-center justify-center gap-2 border border-stone-300 text-stone-700 rounded-lg hover:bg-stone-50 transition-colors"
            >
              <Download size={18} />
              Export Data
            </button>

            <div className="border-t border-stone-200 pt-4">
              <label className="block text-sm font-medium text-stone-600 mb-2">
                Import Data
              </label>
              <div className="flex gap-2">
                <input
                  type="file"
                  accept=".json"
                  onChange={(e) => setImportFile(e.target.files?.[0] || null)}
                  className="flex-1 text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-stone-100 file:text-stone-700 hover:file:bg-stone-200"
                />
                <button
                  onClick={handleImport}
                  disabled={!importFile}
                  className="px-4 py-2 bg-stone-100 text-stone-700 rounded-lg hover:bg-stone-200 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Upload size={18} />
                </button>
              </div>
              <p className="text-xs text-stone-400 mt-2">
                Import will overwrite all existing data
              </p>
            </div>
          </div>
        </section>

        {/* Save Button */}
        <div className="sticky bottom-20">
          <button
            onClick={handleSave}
            disabled={!hasChanges || !isMacroValid}
            className={`
              w-full py-4 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all
              ${hasChanges && isMacroValid
                ? 'bg-emerald-500 text-white hover:bg-emerald-600 shadow-lg'
                : 'bg-stone-200 text-stone-400 cursor-not-allowed'
              }
            `}
          >
            {showSaved ? (
              'Saved!'
            ) : (
              <>
                <Save size={20} />
                Save Changes
              </>
            )}
          </button>
        </div>
      </main>
    </div>
  );
}
