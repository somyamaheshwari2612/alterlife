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

export interface ResourceDelta {
  time?: number;
  energy?: number;
  stability?: number;
}

export interface PlayerSetupInput {
  problemText: string;
  currentEmotion: string;
  desiredEmotion: string;
  difficulty: Difficulty;
}

export interface DelayedEffectDefinition {
  targetTurn: number;
  label: string;
  message: string;
  delta: ResourceDelta;
  progressDelta?: number;
}

export interface ScenarioAction {
  id: string;
  label: string;
  description: string;
  outcomeText: string;
  delta: ResourceDelta;
  progressDelta: number;
  tags?: Partial<Record<BehaviourTag, number>>;
  delayedEffect?: DelayedEffectDefinition;
}

export interface ScenarioEvent {
  turn: number;
  title: string;
  description: string;
  actions: [ScenarioAction, ScenarioAction, ScenarioAction];
}

export interface ScenarioTemplate {
  id: string;
  category: ScenarioCategory;
  title: string;
  introLine: string;
  objectiveLabel: string;
  intendedProgress: number;
  startingResources: Resources;
  events: ScenarioEvent[];
}

export interface TurnFeedback {
  turn: number;
  actionLabel: string;
  outcomeText: string;
  appliedDelta: Resources;
  progressDelta: number;
  criticalWarnings: string[];
}

export interface TurnRecord {
  turn: number;
  eventTitle: string;
  actionId: string;
  actionLabel: string;
  appliedDelta: Resources;
  progressDelta: number;
  resourcesAfter: Resources;
  progressAfter: number;
}

export interface GameState {
  status: 'playing' | 'ended';
  scenario: ScenarioTemplate;
  setup: PlayerSetupInput;
  turn: number; // 1..10 while playing
  resources: Resources;
  progress: number;
  tags: Record<BehaviourTag, number>;
  history: TurnRecord[];
  lastFeedback: TurnFeedback | null;
  criticalTurns: number;
  isStandardScenario: boolean;
}

export interface RunSummary {
  endingTitle: string;
  endingSummary: string;
  objectiveLabel: string;
  progress: number;
  intendedProgress: number;
  progressPercent: number;
  finalResources: Resources;
  criticalTurns: number;
  history: TurnRecord[];
}

export interface InstantDemoPreset {
  id: string;
  label: string;
  problemText: string;
  currentEmotion: string;
  desiredEmotion: string;
  category: ScenarioCategory;
}

export const TOTAL_TURNS = 10;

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
