import {
  MAX_TOTAL_TURNS,
  TURNS_PER_ACT,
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

/**
 * Keeps Turn 1 (hook) and Turn 10 (climax) fixed, and Fisher-Yates shuffles
 * Turns 2–9 using Math.random() so every new run and replay feels fresh.
 * Also re-indexes turn numbers and clamps delayed-echo targetTurns forward.
 */
function shuffleMiddleEvents(scenario: ScenarioTemplate): ScenarioTemplate {
  if (scenario.events.length <= 3) {
    return scenario;
  }

  const first = scenario.events[0];
  const last = scenario.events[scenario.events.length - 1];
  const middle = [...scenario.events.slice(1, -1)];

  for (let i = middle.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = middle[i];
    middle[i] = middle[j];
    middle[j] = temp;
  }

  const reordered = [first, ...middle, last].map((event, idx) => {
    const turnNumber = idx + 1;
    const remappedActions = event.actions.map((action) => {
      if (!action.delayedEffect) return action;
      const offset = Math.max(
        1,
        Math.min(2, action.delayedEffect.targetTurn - event.turn),
      );
      return {
        ...action,
        delayedEffect: {
          ...action.delayedEffect,
          targetTurn: Math.min(TURNS_PER_ACT, turnNumber + offset),
        },
      };
    }) as typeof event.actions;

    return {
      ...event,
      turn: turnNumber,
      actions: remappedActions,
    };
  });

  return {
    ...scenario,
    events: reordered,
  };
}

export function createInitialGameState(
  scenario: ScenarioTemplate,
  setup: PlayerSetupInput,
  isStandardScenario = true,
  fallbackReason?: string,
): GameState {
  const offset = getDifficultyStartOffset(setup.difficulty);
  const shuffledScenario = shuffleMiddleEvents(scenario);
  return {
    status: 'playing',
    scenario: shuffledScenario,
    setup,
    actNumber: 1,
    maxTurns: TURNS_PER_ACT,
    chapterSummary: '',
    turn: 1,
    resources: {
      time: clampResource(shuffledScenario.startingResources.time + offset),
      energy: clampResource(shuffledScenario.startingResources.energy + offset),
      stability: clampResource(
        shuffledScenario.startingResources.stability + offset,
      ),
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
    fallbackReason,
  };
}

export function getCurrentEvent(state: GameState): ScenarioEvent {
  const len = state.scenario.events.length;
  const localIndex = ((state.turn - 1) % len + len) % len;
  const base = state.scenario.events[localIndex];
  if (base.turn === state.turn) {
    return base;
  }
  return {
    ...base,
    turn: state.turn,
  };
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

  // Depleted resource penalty: if TIME or ENERGY is 0, halve positive progress gain
  const wasOrIsDepleted =
    state.resources.time === 0 ||
    state.resources.energy === 0 ||
    nextTime === 0 ||
    nextEnergy === 0;
  const effectiveProgressDelta =
    wasOrIsDepleted && action.progressDelta > 0
      ? Math.max(1, Math.round(action.progressDelta * 0.5))
      : action.progressDelta;
  let nextProgress = Math.max(0, state.progress + effectiveProgressDelta);

  // Queue any delayed echo attached to this action
  let nextPendingEchoes = [...state.pendingEchoes];
  let queuedEcho: QueuedEcho | null = null;
  if (action.delayedEffect) {
    const safeTargetTurn = Math.min(
      state.maxTurns,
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

  const isFinalTurn = state.turn >= state.maxTurns;
  const nextTurn = isFinalTurn ? state.maxTurns : state.turn + 1;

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
        triggeredTurn: isFinalTurn ? state.maxTurns : nextTurn,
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
  if (wasOrIsDepleted && action.progressDelta > 0) {
    criticalWarnings.push(
      `Running on empty: progress halved (+${effectiveProgressDelta} instead of +${action.progressDelta}) while TIME or ENERGY is 0.`,
    );
  }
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
        turn: state.maxTurns,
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
    progressDelta: effectiveProgressDelta,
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
      progressDelta: effectiveProgressDelta,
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

  const wasOrIsDepleted =
    state.resources.time === 0 ||
    state.resources.energy === 0 ||
    nextTime === 0 ||
    nextEnergy === 0;
  const effectiveProgressDelta =
    wasOrIsDepleted && outcome.progressDelta > 0
      ? Math.max(1, Math.round(outcome.progressDelta * 0.5))
      : outcome.progressDelta;
  let nextProgress = Math.max(0, state.progress + effectiveProgressDelta);

  const isFinalTurn = state.turn >= state.maxTurns;
  const nextTurn = isFinalTurn ? state.maxTurns : state.turn + 1;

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
        triggeredTurn: isFinalTurn ? state.maxTurns : nextTurn,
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
  if (wasOrIsDepleted && outcome.progressDelta > 0) {
    criticalWarnings.push(
      `Running on empty: progress halved (+${effectiveProgressDelta} instead of +${outcome.progressDelta}) while TIME or ENERGY is 0.`,
    );
  }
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
        turn: state.maxTurns,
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
        progressDelta: effectiveProgressDelta,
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
      progressDelta: effectiveProgressDelta,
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
    turn: state.maxTurns,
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

/**
 * Resource-awareness guard for local/fallback descriptions so the text
 * never says "you have no energy" / "exhausted" / "out of time" when the
 * matching stat is actually healthy (>= 45).
 */
export function adjustDescriptionForResources(
  description: string,
  resources: Resources,
): string {
  let out = description;
  if (resources.energy >= 45) {
    out = out
      .replace(/running on fumes/gi, 'keeping a steady pace')
      .replace(/completely drained|no energy left|zero energy/gi, 'still holding decent energy')
      .replace(/your sleep schedule is hanging by a thread/gi, 'your schedule is getting busy, though you still have solid stamina')
      .replace(/feels like lifting wet concrete/gi, 'feels a bit repetitive, though you still have fuel left');
  }
  if (resources.time >= 45) {
    out = out
      .replace(/out of time|clock hits zero|no time left/gi, 'the window is moving, though you still have breathing room')
      .replace(/zero chance you finish everything tonight/gi, 'you have real work ahead, though the clock is still on your side');
  }
  return out;
}

export function continueToNextAct(state: GameState): GameState {
  if (state.maxTurns >= MAX_TOTAL_TURNS) {
    return state;
  }

  const summary = buildRunSummary(state);
  const nextAct = Math.min(5, state.actNumber + 1);
  const nextMaxTurns = Math.min(MAX_TOTAL_TURNS, state.maxTurns + TURNS_PER_ACT);
  const nextTurn = state.maxTurns + 1;

  const actNote = `Act ${state.actNumber} ended as "${summary.ending.title}" (${summary.progressPercent}% progress, ${summary.emotionalJourney.finish.label}, T:${state.resources.time} E:${state.resources.energy} S:${state.resources.stability}).`;
  const nextChapterSummary = state.chapterSummary
    ? `${state.chapterSummary} ${actNote}`.slice(-1000)
    : actNote;

  // Fresh New Day refill:
  // TIME and ENERGY reset to a healthy random range above 50 (55–90).
  // STABILITY carries over mostly as-is with a small boost (+5 to +15).
  const freshTime = Math.floor(55 + Math.random() * 36); // 55..90
  const freshEnergy = Math.floor(55 + Math.random() * 36); // 55..90
  const stabilityBoost = Math.floor(5 + Math.random() * 11); // +5..+15
  const nextResources: Resources = {
    time: clampResource(freshTime),
    energy: clampResource(freshEnergy),
    stability: clampResource(state.resources.stability + stabilityBoost),
  };

  // Freshly shuffle whole middle events (never shuffling actions inside an event)
  const reshuffled = shuffleMiddleEvents(state.scenario);

  return {
    ...state,
    status: 'playing',
    actNumber: nextAct,
    maxTurns: nextMaxTurns,
    chapterSummary: nextChapterSummary,
    turn: nextTurn,
    resources: nextResources,
    scenario: {
      ...reshuffled,
      intendedProgress: reshuffled.intendedProgress + 100,
    },
    lastFeedback: {
      turn: state.maxTurns,
      actionLabel: `Day ${nextAct} · Same Story`,
      outcomeText: `New day, clean slate. Time refreshed to ${nextResources.time}, Energy to ${nextResources.energy}, and Stability steadied (+${stabilityBoost}).`,
      appliedDelta: {
        time: nextResources.time - state.resources.time,
        energy: nextResources.energy - state.resources.energy,
        stability: nextResources.stability - state.resources.stability,
      },
      progressDelta: 0,
      criticalWarnings: [],
      queuedEcho: null,
      triggeredEchoes: [],
    },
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
