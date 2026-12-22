import { useRef, useState } from 'react';
import { EndingView } from './components/EndingView';
import { GameView } from './components/GameView';
import { LandingView } from './components/LandingView';
import {
  applyAction,
  applyWildcardAction,
  buildRunSummary,
  continueToNextAct,
  createInitialGameState,
  getCurrentEvent,
} from './game/engine';
import {
  loadRecentRuns,
  saveRecentRun,
  type SavedRunEntry,
} from './game/history';
import { streamNextTurn, type ChatTurnMessage } from './game/nextTurn';
import {
  applyPersonalisationToTemplate,
  requestPersonalisation,
  requestWildcardOutcome,
} from './game/personalise';
import { getScenarioTemplate } from './scenarios';
import type {
  AppView,
  GameState,
  PlayerSetupInput,
  ScenarioTemplate,
} from './types/game';

const DEFAULT_SETUP: PlayerSetupInput = {
  problemText: 'Nobody is visiting my project.',
  currentEmotion: 'Restless',
  desiredEmotion: 'Resourceful',
  difficulty: 'normal',
};

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [setup, setSetup] = useState<PlayerSetupInput>(DEFAULT_SETUP);
  const [activeScenario, setActiveScenario] = useState<ScenarioTemplate | null>(
    null,
  );
  const [isStandard, setIsStandard] = useState(true);
  const [fallbackReason, setFallbackReason] = useState<string | undefined>(
    undefined,
  );
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isPersonalising, setIsPersonalising] = useState(false);
  const [isWildcardLoading, setIsWildcardLoading] = useState(false);
  const [isStreamingTurn, setIsStreamingTurn] = useState(false);
  const [streamingNarrative, setStreamingNarrative] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatTurnMessage[]>([]);
  const [recentRuns, setRecentRuns] = useState<SavedRunEntry[]>(() =>
    loadRecentRuns(),
  );
  const streamSessionIdRef = useRef(0);

  function recordCompletedRun(finalState: GameState) {
    const summary = buildRunSummary(finalState);
    const updated = saveRecentRun({
      id: `run-${Date.now()}`,
      timestamp: new Date().toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      }),
      category: finalState.scenario.category,
      scenarioTitle: finalState.scenario.title,
      endingTitle: summary.ending.title,
      progressPercent: summary.progressPercent,
      alignment: summary.emotionalJourney.alignment,
      difficulty:
        finalState.setup.difficulty === 'easy'
          ? 'Chill'
          : finalState.setup.difficulty === 'hard'
            ? 'Chaotic'
            : 'Balanced',
    });
    setRecentRuns(updated);
  }

  async function maybeStreamDynamicTurn(
    stateForTurn: GameState,
    lastChoiceLabel: string,
    historySnapshot: ChatTurnMessage[],
    sessionId: number,
  ) {
    if (stateForTurn.status !== 'playing') return;

    setIsStreamingTurn(true);
    setStreamingNarrative('');

    const result = await streamNextTurn({
      gameState: stateForTurn,
      turnNumber: stateForTurn.turn,
      lastChoice: lastChoiceLabel,
      chatHistory: historySnapshot,
      onNarrativeChunk: (partial) => {
        if (streamSessionIdRef.current !== sessionId) return;
        setStreamingNarrative(partial);
      },
    });

    if (streamSessionIdRef.current !== sessionId) {
      return;
    }

    setIsStreamingTurn(false);
    setStreamingNarrative('');

    if (!result) {
      // Seamless deterministic fallback — keep the shuffled local event
      return;
    }

    // Save compact multi-turn chat history in React state
    setChatHistory((prev) =>
      [
        ...prev,
        {
          role: 'user' as const,
          parts: [
            {
              text: `Turn ${stateForTurn.turn} (after: ${lastChoiceLabel || 'start'} | T:${stateForTurn.resources.time} E:${stateForTurn.resources.energy} S:${stateForTurn.resources.stability})`,
            },
          ],
        },
        {
          role: 'model' as const,
          parts: [{ text: result.rawModelTurn.slice(0, 1000) }],
        },
      ].slice(-10),
    );

    setGameState((prev) => {
      if (!prev || prev.status !== 'playing' || prev.turn !== stateForTurn.turn) {
        return prev;
      }
      const nextEvents = [...prev.scenario.events];
      const localIndex =
        ((prev.turn - 1) % nextEvents.length + nextEvents.length) %
        nextEvents.length;
      nextEvents[localIndex] = result.event;
      return {
        ...prev,
        isStandardScenario: false,
        scenario: {
          ...prev.scenario,
          events: nextEvents,
        },
      };
    });
  }

  async function startNewRun(input: PlayerSetupInput) {
    setIsPersonalising(true);
    setSetup(input);
    setChatHistory([]);
    const sessionId = ++streamSessionIdRef.current;

    const {
      category,
      payload,
      usedFallback,
      fallbackReason: reason,
    } = await requestPersonalisation(input);
    const baseTemplate = getScenarioTemplate(category);
    const scenario =
      payload && !usedFallback
        ? applyPersonalisationToTemplate(baseTemplate, payload)
        : baseTemplate;

    const initialState = createInitialGameState(
      scenario,
      input,
      usedFallback || !payload,
      usedFallback || !payload ? reason : undefined,
    );

    setActiveScenario(scenario);
    setIsStandard(usedFallback || !payload);
    setFallbackReason(usedFallback || !payload ? reason : undefined);
    setGameState(initialState);
    // Set streaming state BEFORE switching view so static Turn 1 fallback cards
    // never flash on screen while live Turn 1 choices are being generated.
    if (!usedFallback && payload) {
      setIsStreamingTurn(true);
      setStreamingNarrative(initialState.scenario.events[0].description);
    }
    setIsPersonalising(false);
    setView('game');

    if (!usedFallback && payload) {
      void maybeStreamDynamicTurn(initialState, '', [], sessionId);
    }
  }

  function replayCurrentScenario() {
    setChatHistory([]);
    streamSessionIdRef.current += 1;
    setIsStreamingTurn(false);
    setStreamingNarrative('');

    if (!activeScenario) {
      void startNewRun(setup);
      return;
    }
    const fresh = createInitialGameState(
      activeScenario,
      setup,
      isStandard,
      fallbackReason,
    );
    setGameState(fresh);
    setView('game');
  }

  function handleChooseAction(actionId: string) {
    if (!gameState || isWildcardLoading || isStreamingTurn) return;
    const prevEvent = getCurrentEvent(gameState);
    const chosenAction = prevEvent.actions.find((a) => a.id === actionId);
    const next = applyAction(gameState, actionId);
    setGameState(next);
    if (next.status === 'ended') {
      recordCompletedRun(next);
      setView('ending');
      return;
    }

    // Stream the next dynamic turn whenever we're in AI mode
    if (!isStandard && chosenAction) {
      void maybeStreamDynamicTurn(
        next,
        chosenAction.label,
        chatHistory,
        streamSessionIdRef.current,
      );
    }
  }

  async function handleWildcardMove(customAction: string) {
    if (!gameState || isWildcardLoading || isStreamingTurn) return;
    setIsWildcardLoading(true);
    const event = getCurrentEvent(gameState);
    const outcome = await requestWildcardOutcome({
      customAction,
      eventTitle: event.title,
      eventDescription: event.description,
      category: gameState.scenario.category,
      time: gameState.resources.time,
      energy: gameState.resources.energy,
      stability: gameState.resources.stability,
    });
    const next = applyWildcardAction(gameState, customAction, outcome);
    setGameState(next);
    setIsWildcardLoading(false);
    if (next.status === 'ended') {
      recordCompletedRun(next);
      setView('ending');
      return;
    }

    if (!isStandard) {
      void maybeStreamDynamicTurn(
        next,
        customAction,
        chatHistory,
        streamSessionIdRef.current,
      );
    }
  }

  function handleContinueNextAct() {
    if (!gameState) return;
    const nextActState = continueToNextAct(gameState);
    if (nextActState.status !== 'playing') return;

    const sessionId = ++streamSessionIdRef.current;
    setIsStreamingTurn(false);
    setStreamingNarrative('');
    setGameState(nextActState);
    setView('game');

    if (!isStandard) {
      void maybeStreamDynamicTurn(
        nextActState,
        `Entering Act ${nextActState.actNumber}`,
        chatHistory.slice(-10),
        sessionId,
      );
    }
  }

  if (view === 'game' && gameState) {
    return (
      <GameView
        gameState={gameState}
        onChooseAction={handleChooseAction}
        onWildcardMove={handleWildcardMove}
        isWildcardLoading={isWildcardLoading}
        isStreamingTurn={isStreamingTurn}
        streamingNarrative={streamingNarrative}
        onBackToStart={() => {
          streamSessionIdRef.current += 1;
          setIsStreamingTurn(false);
          setStreamingNarrative('');
          setView('landing');
        }}
      />
    );
  }

  if (view === 'ending' && gameState) {
    return (
      <EndingView
        gameState={gameState}
        recentRuns={recentRuns}
        onContinueNextAct={handleContinueNextAct}
        onReplay={replayCurrentScenario}
        onNewRun={() => setView('landing')}
      />
    );
  }

  return (
    <LandingView
      onStart={startNewRun}
      isLoading={isPersonalising}
      recentRuns={recentRuns}
    />
  );
}
