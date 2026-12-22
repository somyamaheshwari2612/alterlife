import {
  TOTAL_TURNS,
  type BehaviourTag,
  type Difficulty,
  type EmotionAlignment,
  type EmotionalSnapshot,
  type EndingArchetype,
  type GameState,
  type PlayerSetupInput,
  type QueuedEcho,
  type Resources,
  type RunSummary,
  type ScenarioEvent,
  type ScenarioTemplate,
  type TriggeredEcho,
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

function getStartEmotionScore(emotion: string): number {
  const scores: Record<string, number> = {
    Overwhelmed: 24,
    Anxious: 28,
    Tired: 32,
    Stuck: 36,
    Restless: 42,
    Steady: 64,
    Calm: 68,
    Focused: 70,
    Resourceful: 72,
    Confident: 76,
  };
  return scores[emotion] ?? 45;
}

function scoreToEmotionLabel(score: number): string {
  if (score >= 76) return 'Grounded & Driven';
  if (score >= 60) return 'Steady & Resourceful';
  if (score >= 45) return 'Alert & Adjusting';
  if (score >= 30) return 'Stretched Thin';
  return 'Frayed & Drained';
}

const TAG_LABELS: Record<BehaviourTag, string> = {
  grind: 'Grind-First',
  avoidance: 'Perfection / Avoidance',
  boundary: 'Boundary-Keeper',
  risk: 'Calculated Risk-Taker',
};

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
    pendingEchoes: [],
    triggeredEchoes: [],
    emotionScore: getStartEmotionScore(setup.currentEmotion),
    startEmotionLabel: setup.currentEmotion,
    midpointSnapshot: null,
    endingSnapshot: null,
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

export function getDominantTag(
  tags: Record<BehaviourTag, number>,
): BehaviourTag {
  const order: BehaviourTag[] = ['boundary', 'risk', 'grind', 'avoidance'];
  let best: BehaviourTag = 'boundary';
  let bestScore = -1;
  for (const tag of order) {
    if ((tags[tag] ?? 0) > bestScore) {
      best = tag;
      bestScore = tags[tag] ?? 0;
    }
  }
  return best;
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
  let nextProgress = Math.max(0, state.progress + action.progressDelta);

  // Queue any delayed echo attached to this action
  let nextPendingEchoes = [...state.pendingEchoes];
  let queuedEcho: QueuedEcho | null = null;
  if (action.delayedEffect) {
    const safeTargetTurn = Math.min(
      TOTAL_TURNS,
      Math.max(state.turn + 1, action.delayedEffect.targetTurn),
    );
    queuedEcho = {
      id: `echo-t${state.turn}-${action.id}`,
      sourceTurn: state.turn,
      sourceActionLabel: action.label,
      targetTurn: safeTargetTurn,
      label: action.delayedEffect.label,
      message: action.delayedEffect.message,
      delta: action.delayedEffect.delta,
      progressDelta: action.delayedEffect.progressDelta ?? 0,
    };
    nextPendingEchoes.push(queuedEcho);
  }

  const isFinalTurn = state.turn >= TOTAL_TURNS;
  const nextTurn = isFinalTurn ? TOTAL_TURNS : state.turn + 1;

  // Trigger any echoes due on the turn we are entering (or flush remaining on final turn)
  const triggeredEchoes: TriggeredEcho[] = [];
  const stillPending: QueuedEcho[] = [];
  for (const echo of nextPendingEchoes) {
    const shouldTrigger = isFinalTurn || echo.targetTurn <= nextTurn;
    if (shouldTrigger) {
      const echoDelta: Resources = {
        time: echo.delta.time ?? 0,
        energy: echo.delta.energy ?? 0,
        stability: echo.delta.stability ?? 0,
      };
      nextTime = clampResource(nextTime + echoDelta.time);
      nextEnergy = clampResource(nextEnergy + echoDelta.energy);
      nextStability = clampResource(nextStability + echoDelta.stability);
      nextProgress = Math.max(0, nextProgress + echo.progressDelta);
      triggeredEchoes.push({
        id: echo.id,
        sourceTurn: echo.sourceTurn,
        sourceActionLabel: echo.sourceActionLabel,
        triggeredTurn: isFinalTurn ? TOTAL_TURNS : nextTurn,
        label: echo.label,
        message: echo.message,
        appliedDelta: echoDelta,
        progressDelta: echo.progressDelta,
      });
    } else {
      stillPending.push(echo);
    }
  }
  nextPendingEchoes = stillPending;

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

  // Internal deterministic emotional state score (not claiming to read real emotions)
  const resourceAvg =
    (nextResources.time + nextResources.energy + nextResources.stability) / 3;
  const stabilityShift = appliedDelta.stability * 0.7;
  const momentumShift = action.progressDelta >= 12 ? 4 : action.progressDelta <= 2 ? -1 : 1;
  const echoShift = triggeredEchoes.reduce(
    (sum, echo) => sum + echo.appliedDelta.stability * 0.6,
    0,
  );
  const criticalShift = criticalWarnings.length > 0 ? -6 : 0;
  const blended =
    state.emotionScore * 0.62 +
    resourceAvg * 0.38 +
    stabilityShift * 0.3 +
    momentumShift +
    echoShift * 0.3 +
    criticalShift;
  const nextEmotionScore = clampResource(blended);

  const midpointSnapshot: EmotionalSnapshot | null =
    state.turn === 5
      ? {
          turn: 5,
          score: nextEmotionScore,
          label: scoreToEmotionLabel(nextEmotionScore),
        }
      : state.midpointSnapshot;

  const endingSnapshot: EmotionalSnapshot | null = isFinalTurn
    ? {
        turn: TOTAL_TURNS,
        score: nextEmotionScore,
        label: scoreToEmotionLabel(nextEmotionScore),
      }
    : null;

  const turnRecord = {
    turn: state.turn,
    eventTitle: event.title,
    actionId: action.id,
    actionLabel: action.label,
    appliedDelta,
    progressDelta: action.progressDelta,
    resourcesAfter: nextResources,
    progressAfter: nextProgress,
    emotionScoreAfter: nextEmotionScore,
  };

  return {
    ...state,
    status: isFinalTurn ? 'ended' : 'playing',
    turn: nextTurn,
    resources: nextResources,
    progress: nextProgress,
    tags: nextTags,
    pendingEchoes: nextPendingEchoes,
    triggeredEchoes: [...state.triggeredEchoes, ...triggeredEchoes],
    emotionScore: nextEmotionScore,
    midpointSnapshot,
    endingSnapshot,
    history: [...state.history, turnRecord],
    lastFeedback: {
      turn: state.turn,
      actionLabel: action.label,
      outcomeText: action.outcomeText,
      appliedDelta,
      progressDelta: action.progressDelta,
      criticalWarnings,
      queuedEcho,
      triggeredEchoes,
    },
    criticalTurns: state.criticalTurns + (criticalWarnings.length > 0 ? 1 : 0),
  };
}

export function applyWildcardAction(
  state: GameState,
  customLabel: string,
  outcome: {
    timeDelta: number;
    energyDelta: number;
    stabilityDelta: number;
    progressDelta: number;
    outcomeText: string;
  },
): GameState {
  if (state.status !== 'playing') {
    return state;
  }

  const event = getCurrentEvent(state);
  const diff = state.setup.difficulty;
  const appliedDelta: Resources = {
    time: scaleNegativeDelta(outcome.timeDelta, diff),
    energy: scaleNegativeDelta(outcome.energyDelta, diff),
    stability: scaleNegativeDelta(outcome.stabilityDelta, diff),
  };

  let nextTime = clampResource(state.resources.time + appliedDelta.time);
  let nextEnergy = clampResource(state.resources.energy + appliedDelta.energy);
  let nextStability = clampResource(
    state.resources.stability + appliedDelta.stability,
  );
  let nextProgress = Math.max(0, state.progress + outcome.progressDelta);

  const isFinalTurn = state.turn >= TOTAL_TURNS;
  const nextTurn = isFinalTurn ? TOTAL_TURNS : state.turn + 1;

  const triggeredEchoes: TriggeredEcho[] = [];
  const stillPending: QueuedEcho[] = [];
  for (const echo of state.pendingEchoes) {
    if (isFinalTurn || echo.targetTurn <= nextTurn) {
      const echoDelta: Resources = {
        time: echo.delta.time ?? 0,
        energy: echo.delta.energy ?? 0,
        stability: echo.delta.stability ?? 0,
      };
      nextTime = clampResource(nextTime + echoDelta.time);
      nextEnergy = clampResource(nextEnergy + echoDelta.energy);
      nextStability = clampResource(nextStability + echoDelta.stability);
      nextProgress = Math.max(0, nextProgress + echo.progressDelta);
      triggeredEchoes.push({
        id: echo.id,
        sourceTurn: echo.sourceTurn,
        sourceActionLabel: echo.sourceActionLabel,
        triggeredTurn: isFinalTurn ? TOTAL_TURNS : nextTurn,
        label: echo.label,
        message: echo.message,
        appliedDelta: echoDelta,
        progressDelta: echo.progressDelta,
      });
    } else {
      stillPending.push(echo);
    }
  }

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

  const nextTags: Record<BehaviourTag, number> = {
    ...state.tags,
    risk: (state.tags.risk ?? 0) + 1,
  };

  const resourceAvg =
    (nextResources.time + nextResources.energy + nextResources.stability) / 3;
  const nextEmotionScore = clampResource(
    state.emotionScore * 0.62 +
      resourceAvg * 0.38 +
      appliedDelta.stability * 0.25 +
      (criticalWarnings.length > 0 ? -6 : 1),
  );

  const midpointSnapshot: EmotionalSnapshot | null =
    state.turn === 5
      ? {
          turn: 5,
          score: nextEmotionScore,
          label: scoreToEmotionLabel(nextEmotionScore),
        }
      : state.midpointSnapshot;

  const endingSnapshot: EmotionalSnapshot | null = isFinalTurn
    ? {
        turn: TOTAL_TURNS,
        score: nextEmotionScore,
        label: scoreToEmotionLabel(nextEmotionScore),
      }
    : null;

  const label = `Wildcard: ${customLabel.trim().slice(0, 48)}`;
  return {
    ...state,
    status: isFinalTurn ? 'ended' : 'playing',
    turn: nextTurn,
    resources: nextResources,
    progress: nextProgress,
    tags: nextTags,
    pendingEchoes: stillPending,
    triggeredEchoes: [...state.triggeredEchoes, ...triggeredEchoes],
    emotionScore: nextEmotionScore,
    midpointSnapshot,
    endingSnapshot,
    history: [
      ...state.history,
      {
        turn: state.turn,
        eventTitle: event.title,
        actionId: `wildcard-t${state.turn}`,
        actionLabel: label,
        appliedDelta,
        progressDelta: outcome.progressDelta,
        resourcesAfter: nextResources,
        progressAfter: nextProgress,
        emotionScoreAfter: nextEmotionScore,
      },
    ],
    lastFeedback: {
      turn: state.turn,
      actionLabel: label,
      outcomeText: outcome.outcomeText,
      appliedDelta,
      progressDelta: outcome.progressDelta,
      criticalWarnings,
      queuedEcho: null,
      triggeredEchoes,
    },
    criticalTurns: state.criticalTurns + (criticalWarnings.length > 0 ? 1 : 0),
  };
}

function selectEndingArchetype(
  state: GameState,
  progressPercent: number,
  dominantTag: BehaviourTag,
  alignment: EmotionAlignment,
): EndingArchetype {
  const { energy, stability } = state.resources;
  const strained = energy <= 25 || stability <= 25;

  // 1. Unexpected Comeback: faced critical zero-resource pressure but recovered strongly
  if (
    state.criticalTurns >= 1 &&
    progressPercent >= 70 &&
    energy >= 30 &&
    stability >= 35
  ) {
    return {
      id: 'unexpected-comeback',
      title: 'The Unexpected Comeback',
      description:
        'You hit real pressure mid-run, adjusted course instead of collapsing, and finished with momentum intact.',
      tone: 'teal',
    };
  }

  // 2. Burnout Machine: drained tank or heavy grind with low stability/energy
  if (
    (energy <= 20 || stability <= 20) &&
    (dominantTag === 'grind' || state.criticalTurns >= 2)
  ) {
    return {
      id: 'burnout-machine',
      title: 'The Burnout Machine',
      description:
        'You kept forcing output even as your reserves emptied. Progress may have moved, but the cost is written all over the finish line.',
      tone: 'crimson',
    };
  }

  // 3. Perfectionist Trap: avoidance pattern led to lower objective progress
  if (dominantTag === 'avoidance' && progressPercent < 70) {
    return {
      id: 'perfectionist-trap',
      title: 'The Perfectionist Trap',
      description:
        'Polishing, pausing, and waiting for safer moments kept the edge off — but also kept the goal further away than it needed to be.',
      tone: 'silver',
    };
  }

  // 4. Relentless Builder: strong progress driven by grind, risk, or all-out sprint finishing near zero time
  if (
    (progressPercent >= 85 &&
      (dominantTag === 'grind' || dominantTag === 'risk')) ||
    (progressPercent >= 95 && state.resources.time <= 15 && energy >= 25)
  ) {
    return {
      id: 'relentless-builder',
      title: 'The Relentless Builder',
      description: strained
        ? 'You pushed the objective across the line with grit and bold bets — bruised, tired, and unmistakably in motion.'
        : 'You turned silence into real signal through repeated action and well-timed risks.',
      tone: 'gold',
    };
  }

  // 5. Boundary Setter: protected energy/stability and dominated with boundaries
  if (
    dominantTag === 'boundary' &&
    stability >= 55 &&
    energy >= 45
  ) {
    return {
      id: 'boundary-setter',
      title: 'The Boundary Setter',
      description:
        'You refused to trade away your footing for hype. You end the sprint steady enough to actually run the next chapter.',
      tone: 'teal',
    };
  }

  // 6. Strategic Survivor: balanced fallback
  return {
    id: 'strategic-survivor',
    title: 'The Strategic Survivor',
    description:
      alignment === 'closer'
        ? 'You balanced tradeoffs under uncertainty and finished closer to the state you aimed for.'
        : 'No single extreme defined this run — you navigated the swings and made it to Turn 10 with lessons in hand.',
    tone: 'silver',
  };
}

function buildEmotionalJourney(state: GameState) {
  const startScore = getStartEmotionScore(state.setup.currentEmotion);
  const midpoint: EmotionalSnapshot = state.midpointSnapshot ?? {
    turn: 5,
    score: startScore,
    label: scoreToEmotionLabel(startScore),
  };
  const finish: EmotionalSnapshot = state.endingSnapshot ?? {
    turn: TOTAL_TURNS,
    score: state.emotionScore,
    label: scoreToEmotionLabel(state.emotionScore),
  };

  const deltaFromStart = finish.score - startScore;
  let alignment: EmotionAlignment = 'unexpected';
  let alignmentLabel = 'Landed somewhere unexpected';
  let reflection = `You started ${state.setup.currentEmotion.toLowerCase()} aiming for ${state.setup.desiredEmotion.toLowerCase()}, and finished feeling ${finish.label.toLowerCase()} — a sideways shift worth noticing.`;

  if (deltaFromStart >= 12 || (finish.score >= 65 && deltaFromStart >= 0)) {
    alignment = 'closer';
    alignmentLabel = 'Moved closer to desired state';
    reflection = `Your choices steadily built room for ${state.setup.desiredEmotion.toLowerCase()} energy, even when individual turns pulled hard.`;
  } else if (deltaFromStart <= -12) {
    alignment = 'away';
    alignmentLabel = 'Drifted away from desired state';
    reflection = `The pace drained more steadiness than it returned. Next run, notice which turns gave you breathing room before trying to reach ${state.setup.desiredEmotion.toLowerCase()}.`;
  }

  return {
    start: state.setup.currentEmotion,
    startScore,
    midpoint,
    finish,
    desired: state.setup.desiredEmotion,
    alignment,
    alignmentLabel,
    reflection,
  };
}

export function buildRunSummary(state: GameState): RunSummary {
  const progressPercent = Math.min(
    100,
    Math.round((state.progress / state.scenario.intendedProgress) * 100),
  );
  const dominantTag = getDominantTag(state.tags);
  const emotionalJourney = buildEmotionalJourney(state);
  const ending = selectEndingArchetype(
    state,
    progressPercent,
    dominantTag,
    emotionalJourney.alignment,
  );

  // Pick the most impactful triggered echo (largest absolute progress + stability swing)
  const notableEcho =
    state.triggeredEchoes.length > 0
      ? [...state.triggeredEchoes].sort((a, b) => {
          const scoreA =
            Math.abs(a.progressDelta) * 2 +
            Math.abs(a.appliedDelta.stability) +
            Math.abs(a.appliedDelta.energy);
          const scoreB =
            Math.abs(b.progressDelta) * 2 +
            Math.abs(b.appliedDelta.stability) +
            Math.abs(b.appliedDelta.energy);
          return scoreB - scoreA;
        })[0]
      : null;

  return {
    ending,
    objectiveLabel: state.scenario.objectiveLabel,
    progress: state.progress,
    intendedProgress: state.scenario.intendedProgress,
    progressPercent,
    finalResources: state.resources,
    dominantTag,
    dominantTagLabel: TAG_LABELS[dominantTag],
    tagCounts: state.tags,
    emotionalJourney,
    notableEcho,
    triggeredEchoes: state.triggeredEchoes,
    criticalTurns: state.criticalTurns,
    history: state.history,
  };
}
