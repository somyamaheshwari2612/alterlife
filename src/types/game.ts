export type ScenarioCategory =
  | 'business'
  | 'academic'
  | 'financial'
  | 'relationship'
  | 'overwhelm';

export type Difficulty = 'easy' | 'normal' | 'hard';

export type BehaviourTag = 'grind' | 'avoidance' | 'boundary' | 'risk';

export type AppView = 'landing' | 'game' | 'ending';

export interface Resources {
  time: number;
  energy: number;
  stability: number;
}

export interface PlayerSetupInput {
  problemText: string;
  currentEmotion: string;
  desiredEmotion: string;
  difficulty: Difficulty;
}

export interface InstantDemoPreset {
  id: string;
  label: string;
  problemText: string;
  currentEmotion: string;
  desiredEmotion: string;
  category: ScenarioCategory;
}

export const EMOTION_OPTIONS = [
  'Restless',
  'Overwhelmed',
  'Stuck',
  'Anxious',
  'Tired',
  'Resourceful',
  'Focused',
  'Calm',
  'Confident',
  'Steady',
] as const;

export const INSTANT_DEMO_PRESETS: InstantDemoPreset[] = [
  {
    id: 'empty-project',
    label: 'Nobody is visiting my project.',
    problemText: 'Nobody is visiting my project.',
    currentEmotion: 'Restless',
    desiredEmotion: 'Resourceful',
    category: 'business',
  },
  {
    id: 'three-exams',
    label: 'Three exams in 48 hours.',
    problemText: 'Three exams in 48 hours.',
    currentEmotion: 'Overwhelmed',
    desiredEmotion: 'Focused',
    category: 'academic',
  },
  {
    id: 'curfew-sprint',
    label: 'Hostel curfew versus a hackathon sprint.',
    problemText: 'Hostel curfew versus a hackathon sprint.',
    currentEmotion: 'Anxious',
    desiredEmotion: 'Steady',
    category: 'overwhelm',
  },
];
