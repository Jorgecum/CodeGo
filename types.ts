
export interface UserPreferences {
  email: string;
  selectedLanguages: string[];
  timeCommitment: TimeOption | null;
}

export enum TimeOption {
  CASUAL = 'Casual (5 minutos)',
  CONSTANT = 'Constante (10 minutos)',
  DEDICATED = 'Dedicado (15 minutos)',
}

export enum AppStep {
  LOGIN = 'LOGIN',
  LANGUAGES = 'LANGUAGES',
  TIME = 'TIME',
  PLAN = 'PLAN',
  PATH = 'PATH', // This is now the specific lesson list (1-10)
  PROFILE = 'PROFILE',
  CHALLENGES = 'CHALLENGES',
  CHALLENGE_RUNNER = 'CHALLENGE_RUNNER', // New step for running a challenge
  LEAGUE = 'LEAGUE',
  LESSON = 'LESSON',
  LESSON_COMPLETE = 'LESSON_COMPLETE',
}

export interface TechItem {
  id: string;
  name: string;
  color: string;
  logoUrl: string;
}

// New Lesson Types
export type ExerciseType = 'QUIZ' | 'CODE';

export interface Exercise {
  type: ExerciseType;
  concept: string; // New: Mini-theory for this specific screen
  question: string; // The specific task
  options?: string[]; // For QUIZ
  correctOptionIndex?: number; // For QUIZ
  initialCode?: string; // For CODE
  blocks?: string[]; // For CODE (Block mode)
  expectedOutputOrString?: string; // For CODE validation
  keyPatterns?: string[]; // For CODE flexible validation
  testCases?: { input: string; output: string }[]; // Internal validation logic
  feedbackCorrect: string;
  feedbackIncorrect: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  exercises: Exercise[];
}

export interface Challenge {
  id: string;
  title: string;
  description: string;
  difficulty: 'Fácil' | 'Medio' | 'Difícil';
  initialCode: string;
  expectedOutputOrString: string;
  xpReward: number;
  timeLimit?: number; // in seconds, mainly for Hard mode
  keyPatterns?: string[]; // For CODE flexible validation
  testCases?: { input: string; output: string }[]; // Internal validation logic
}

export interface CodeValidationResult {
  isCorrect: boolean;
  output: string; // Lo que sale en consola
  feedback: string; // Mensaje para el usuario
}
