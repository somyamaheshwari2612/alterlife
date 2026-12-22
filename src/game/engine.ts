import {
  TOTAL_TURNS,
  type BehaviourTag,
  type Difficulty,
  type GameState,
  type PlayerSetupInput,
  type Resources,
  type RunSummary,
  type ScenarioEvent,
  type ScenarioTemplate,
} from '../types/game';

export function clampResource(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function getDifficultyStartOffset(difficulty: Difficulty): number {
  if (difficulty === 'easy') return 10;
  if (difficulty === 'hard') return -10;
  return 0;
}

function scaleNegativeDelta(delta: number, difficulty: Difficulty): number {
  if (delta >= 0) return delta;
  if (difficulty === 'easy') return Math.round(delta * 0.85);
  if (difficulty === 'hard') return Math.round(delta * 1.15);
  return delta;
}

export function createInitialGameState(
  scenario: ScenarioTemplate,
  setup: PlayerSetupInput,
  isStandardScenario = true,
): GameState {
  const offset = getDifficultyStartOffset(setup.difficulty);
  return {
    status: 'playing',
    scenario,
    setup,
    turn: 1,
    resources: {
      time: clampResource(scenario.startingResources.time + offset),
      energy: clampResource(scenario.startingResources.energy + offset),
      stability: clampResource(scenario.startingResources.stability + offset),
    },
    progress: 0,
    tags: {
      grind: 0,
      avoidance: 0,
      boundary: 0,
      risk: 0,
    },
    history: [],
    lastFeedback: null,
    criticalTurns: 0,
    isStandardScenario,
  };
}

export function getCurrentEvent(state: GameState): ScenarioEvent {
  const index = Math.max(
    0,
    Math.min(state.scenario.events.length - 1, state.turn - 1),
  );
  return state.scenario.events[index];
}

export function applyAction(state: GameState, actionId: string): GameState {
  if (state.status !== 'playing') {
    return state;
  }

  const event = getCurrentEvent(state);
  const action = event.actions.find((item) => item.id === actionId);
  if (!action) {
    return state;
  }

  const diff = state.setup.difficulty;
  const appliedDelta: Resources = {
    time: scaleNegativeDelta(action.delta.time ?? 0, diff),
    energy: scaleNegativeDelta(action.delta.energy ?? 0, diff),
    stability: scaleNegativeDelta(action.delta.stability ?? 0, diff),
  };

  let nextTime = clampResource(state.resources.time + appliedDelta.time);
  let nextEnergy = clampResource(state.resources.energy + appliedDelta.energy);
  let nextStability = clampResource(
    state.resources.stability + appliedDelta.stability,
  );

  // Critical-state rule: hitting 0 does NOT abruptly end the run before Turn 10.
  // Instead, it logs a critical warning and causes mild spillover pressure.
  const criticalWarnings: string[] = [];
  if (nextTime === 0) {
    criticalWarnings.push('TIME depleted: rushing costs stability (-4).');
    nextStability = clampResource(nextStability - 4);
  }
  if (nextEnergy === 0) {
    criticalWarnings.push('ENERGY depleted: fatigue hits stability (-4).');
    nextStability = clampResource(nextStability - 4);
  }
  if (nextStability === 0) {
    criticalWarnings.push('STABILITY depleted: pressure drains energy (-4).');
    nextEnergy = clampResource(nextEnergy - 4);
  }

  const nextResources: Resources = {
    time: nextTime,
    energy: nextEnergy,
    stability: nextStability,
  };

  const nextTags: Record<BehaviourTag, number> = { ...state.tags };
  if (action.tags) {
    for (const [tag, value] of Object.entries(action.tags)) {
      const key = tag as BehaviourTag;
      nextTags[key] = (nextTags[key] ?? 0) + (value ?? 0);
    }
  }

  const nextProgress = Math.max(0, state.progress + action.progressDelta);
  const turnRecord = {
    turn: state.turn,
    eventTitle: event.title,
    actionId: action.id,
    actionLabel: action.label,
    appliedDelta,
    progressDelta: action.progressDelta,
    resourcesAfter: nextResources,
    progressAfter: nextProgress,
  };

  const isFinalTurn = state.turn >= TOTAL_TURNS;

  return {
    ...state,
    status: isFinalTurn ? 'ended' : 'playing',
    turn: isFinalTurn ? TOTAL_TURNS : state.turn + 1,
    resources: nextResources,
    progress: nextProgress,
    tags: nextTags,
    history: [...state.history, turnRecord],
    lastFeedback: {
      turn: state.turn,
      actionLabel: action.label,
      outcomeText: action.outcomeText,
      appliedDelta,
      progressDelta: action.progressDelta,
      criticalWarnings,
    },
    criticalTurns: state.criticalTurns + (criticalWarnings.length > 0 ? 1 : 0),
  };
}

export function buildRunSummary(state: GameState): RunSummary {
  const progressPercent = Math.min(
    100,
    Math.round((state.progress / state.scenario.intendedProgress) * 100),
  );

  // Phase 1 single baseline ending archetype (Phase 2 expands to multiple archetypes).
  return {
    endingTitle: 'First Run Logged',
    endingSummary:
      'You steered through all 10 turns and kept the project moving under shifting pressure. Phase 2 unlocks multiple ending archetypes, hidden tag reveals, delayed echoes, and the full emotional journey.',
    objectiveLabel: state.scenario.objectiveLabel,
    progress: state.progress,
    intendedProgress: state.scenario.intendedProgress,
    progressPercent,
    finalResources: state.resources,
    criticalTurns: state.criticalTurns,
    history: state.history,
  };
}
