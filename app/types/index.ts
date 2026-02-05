export interface NutritionInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface FoodEntry extends NutritionInfo {
  id: string;
  name: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  timestamp: number;
  imageUrl?: string;
  confidence?: number;
}

export interface DailyLog {
  date: string;
  entries: FoodEntry[];
}

export interface UserProfile {
  age: number;
  weight: number;
  height: number;
  gender: 'male' | 'female';
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
}

export interface UserGoals {
  calories: number;
  proteinPercent: number;
  carbsPercent: number;
  fatPercent: number;
}

export interface AppSettings {
  profile: UserProfile;
  goals: UserGoals;
}

export interface AnalysisResult extends NutritionInfo {
  name: string;
  confidence: number;
}
