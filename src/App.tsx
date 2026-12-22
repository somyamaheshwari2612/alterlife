import { useState } from 'react';
import { EndingView } from './components/EndingView';
import { GameView } from './components/GameView';
import { LandingView } from './components/LandingView';
import {
  applyAction,
  applyWildcardAction,
  buildRunSummary,
  createInitialGameState,
  getCurrentEvent,
} from './game/engine';
import {
  loadRecentRuns,
  saveRecentRun,
  type SavedRunEntry,
} from './game/history';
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
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [isPersonalising, setIsPersonalising] = useState(false);
  const [isWildcardLoading, setIsWildcardLoading] = useState(false);
  const [recentRuns, setRecentRuns] = useState<SavedRunEntry[]>(() =>
    loadRecentRuns(),
  );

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

  async function startNewRun(input: PlayerSetupInput) {
    setIsPersonalising(true);
    setSetup(input);

    const { category, payload, usedFallback } = await requestPersonalisation(
      input,
    );
    const baseTemplate = getScenarioTemplate(category);
    const scenario =
      payload && !usedFallback
        ? applyPersonalisationToTemplate(baseTemplate, payload)
        : baseTemplate;

    setActiveScenario(scenario);
    setIsStandard(usedFallback || !payload);
    setGameState(
      createInitialGameState(scenario, input, usedFallback || !payload),
    );
    setIsPersonalising(false);
    setView('game');
  }

  function replayCurrentScenario() {
    if (!activeScenario) {
      void startNewRun(setup);
      return;
    }
    setGameState(createInitialGameState(activeScenario, setup, isStandard));
    setView('game');
  }

  function handleChooseAction(actionId: string) {
    if (!gameState || isWildcardLoading) return;
    const next = applyAction(gameState, actionId);
    setGameState(next);
    if (next.status === 'ended') {
      recordCompletedRun(next);
      setView('ending');
    }
  }

  async function handleWildcardMove(customAction: string) {
    if (!gameState || isWildcardLoading) return;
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
    }
  }

  if (view === 'game' && gameState) {
    return (
      <GameView
        gameState={gameState}
        onChooseAction={handleChooseAction}
        onWildcardMove={handleWildcardMove}
        isWildcardLoading={isWildcardLoading}
        onBackToStart={() => setView('landing')}
      />
    );
  }

  if (view === 'ending' && gameState) {
    return (
      <EndingView
        gameState={gameState}
        recentRuns={recentRuns}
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
