'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { PhotoUploader } from '../components/PhotoUploader';
import { useStorage } from '../hooks/useStorage';
import { AnalysisResult } from '../types';

const mealTypes = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
] as const;

export default function LogPage() {
  const router = useRouter();
  const { addEntry } = useStorage();
  
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('breakfast');
  const [isSaving, setIsSaving] = useState(false);

  const handlePhotoSelect = async (base64Image: string) => {
    setSelectedImage(base64Image);
    setIsAnalyzing(true);
    
    try {
      const response = await fetch('/api/analyze-food', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: base64Image }),
      });
      
      if (response.ok) {
        const result = await response.json();
        setAnalysisResult(result);
      } else {
        alert('Failed to analyze food. Please try again.');
        setSelectedImage(null);
      }
    } catch (error) {
      console.error('Error analyzing food:', error);
      alert('Error analyzing food. Please try again.');
      setSelectedImage(null);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleClear = () => {
    setSelectedImage(null);
    setAnalysisResult(null);
  };

  const handleSave = async () => {
    if (!analysisResult) return;
    
    setIsSaving(true);
    
    const entry = {
      id: Date.now().toString(),
      name: analysisResult.name,
      calories: analysisResult.calories,
      protein: analysisResult.protein,
      carbs: analysisResult.carbs,
      fat: analysisResult.fat,
      mealType,
      timestamp: Date.now(),
      imageUrl: selectedImage || undefined,
      confidence: analysisResult.confidence,
    };
    
    addEntry(entry);
    
    // Small delay to show saving state
    await new Promise((resolve) => setTimeout(resolve, 300));
    
    router.push('/');
  };

  const updateAnalysisField = (field: keyof AnalysisResult, value: string | number) => {
    if (!analysisResult) return;
    setAnalysisResult({ ...analysisResult, [field]: value });
  };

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
          <h1 className="text-xl font-bold text-stone-800">Log Food</h1>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6 space-y-6">
        {/* Photo Upload */}
        <section>
          <h2 className="text-sm font-medium text-stone-500 mb-3 uppercase tracking-wide">
            Photo
          </h2>
          <PhotoUploader
            onPhotoSelect={handlePhotoSelect}
            onClear={handleClear}
            selectedImage={selectedImage}
          />
          
          {isAnalyzing && (
            <div className="mt-4 flex items-center justify-center gap-2 text-stone-500">
              <Loader2 size={20} className="animate-spin" />
              <span>Analyzing food...</span>
            </div>
          )}
        </section>

        {/* Analysis Results */}
        {analysisResult && (
          <>
            <section>
              <h2 className="text-sm font-medium text-stone-500 mb-3 uppercase tracking-wide">
                Food Details
              </h2>
              <div className="bg-white rounded-xl p-4 shadow-sm border border-stone-200 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-stone-600 mb-1">
                    Food Name
                  </label>
                  <input
                    type="text"
                    value={analysisResult.name}
                    onChange={(e) => updateAnalysisField('name', e.target.value)}
                    className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-stone-600 mb-1">
                      Calories (kcal)
                    </label>
                    <input
                      type="number"
                      value={analysisResult.calories}
                      onChange={(e) => updateAnalysisField('calories', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-600 mb-1">
                      Protein (g)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={analysisResult.protein}
                      onChange={(e) => updateAnalysisField('protein', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-600 mb-1">
                      Carbs (g)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={analysisResult.carbs}
                      onChange={(e) => updateAnalysisField('carbs', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-stone-600 mb-1">
                      Fat (g)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      value={analysisResult.fat}
                      onChange={(e) => updateAnalysisField('fat', Number(e.target.value))}
                      className="w-full px-3 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>
                </div>
                
                {analysisResult.confidence < 0.7 && (
                  <p className="text-sm text-amber-600 bg-amber-50 p-3 rounded-lg">
                    ⚠️ Low confidence estimate. Please verify the nutrition values above.
                  </p>
                )}
              </div>
            </section>

            {/* Meal Type */}
            <section>
              <h2 className="text-sm font-medium text-stone-500 mb-3 uppercase tracking-wide">
                Meal Type
              </h2>
              <div className="grid grid-cols-2 gap-3">
                {mealTypes.map((type) => (
                  <button
                    key={type.value}
                    onClick={() => setMealType(type.value)}
                    className={`
                      py-3 px-4 rounded-lg text-sm font-medium transition-colors
                      ${mealType === type.value
                        ? 'bg-emerald-500 text-white'
                        : 'bg-white border border-stone-300 text-stone-600 hover:bg-stone-50'
                      }
                    `}
                  >
                    {type.label}
                  </button>
                ))}
              </div>
            </section>

            {/* Save Button */}
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="w-full py-3 bg-emerald-500 text-white font-semibold rounded-xl hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Saving...
                </>
              ) : (
                'Save Entry'
              )}
            </button>
          </>
        )}

        {/* Manual Entry Option */}
        {!selectedImage && !isAnalyzing && (
          <div className="text-center py-8">
            <p className="text-stone-400 text-sm mb-4">or</p>
            <button
              onClick={() => {
                setAnalysisResult({
                  name: '',
                  calories: 0,
                  protein: 0,
                  carbs: 0,
                  fat: 0,
                  confidence: 1,
                });
              }}
              className="text-emerald-600 hover:text-emerald-700 font-medium"
            >
              Enter manually without photo
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
