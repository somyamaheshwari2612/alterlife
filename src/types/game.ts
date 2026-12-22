export type ScenarioCategory =
  | 'business'
  | 'academic'
  | 'financial'
  | 'relationship'
  | 'overwhelm';

export type Difficulty = 'easy' | 'normal' | 'hard';

export type BehaviourTag = 'grind' | 'avoidance' | 'boundary' | 'risk';

export type AppView = 'landing' | 'game' | 'ending';

export type EmotionAlignment = 'closer' | 'away' | 'unexpected';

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

export interface QueuedEcho {
  id: string;
  sourceTurn: number;
  sourceActionLabel: string;
  targetTurn: number;
  label: string;
  message: string;
  delta: ResourceDelta;
  progressDelta: number;
}

export interface TriggeredEcho {
  id: string;
  sourceTurn: number;
  sourceActionLabel: string;
  triggeredTurn: number;
  label: string;
  message: string;
  appliedDelta: Resources;
  progressDelta: number;
}

export interface EmotionalSnapshot {
  turn: number;
  score: number; // 0..100 internal deterministic state score
  label: string;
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
  queuedEcho: QueuedEcho | null;
  triggeredEchoes: TriggeredEcho[];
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
  emotionScoreAfter: number;
}

export interface GameState {
  status: 'playing' | 'ended';
  scenario: ScenarioTemplate;
  setup: PlayerSetupInput;
  actNumber: number; // 1..5
  maxTurns: number; // 10, 20, 30, 40, 50
  chapterSummary: string;
  turn: number; // 1..maxTurns while playing
  resources: Resources;
  progress: number;
  tags: Record<BehaviourTag, number>;
  pendingEchoes: QueuedEcho[];
  triggeredEchoes: TriggeredEcho[];
  emotionScore: number;
  startEmotionLabel: string;
  midpointSnapshot: EmotionalSnapshot | null;
  endingSnapshot: EmotionalSnapshot | null;
  history: TurnRecord[];
  lastFeedback: TurnFeedback | null;
  criticalTurns: number;
  isStandardScenario: boolean;
  fallbackReason?: string;
}

export interface EndingArchetype {
  id: string;
  title: string;
  description: string;
  tone: 'gold' | 'crimson' | 'teal' | 'silver';
}

export interface RunSummary {
  ending: EndingArchetype;
  objectiveLabel: string;
  progress: number;
  intendedProgress: number;
  progressPercent: number;
  finalResources: Resources;
  dominantTag: BehaviourTag;
  dominantTagLabel: string;
  tagCounts: Record<BehaviourTag, number>;
  emotionalJourney: {
    start: string;
    startScore: number;
    midpoint: EmotionalSnapshot;
    finish: EmotionalSnapshot;
    desired: string;
    alignment: EmotionAlignment;
    alignmentLabel: string;
    reflection: string;
  };
  notableEcho: TriggeredEcho | null;
  triggeredEchoes: TriggeredEcho[];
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
export const MAX_TOTAL_TURNS = 50;
export const TURNS_PER_ACT = 10;

export function toRomanAct(actNumber: number): string {
  const map = ['I', 'II', 'III', 'IV', 'V'];
  return map[Math.max(0, Math.min(map.length - 1, actNumber - 1))];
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
