import { useState } from 'react';
import { EndingView } from './components/EndingView';
import { GameView } from './components/GameView';
import { LandingView } from './components/LandingView';
import { applyAction, createInitialGameState } from './game/engine';
import { getScenarioTemplate } from './scenarios';
import type { AppView, GameState, PlayerSetupInput } from './types/game';

const DEFAULT_SETUP: PlayerSetupInput = {
  problemText: 'Nobody is visiting my project.',
  currentEmotion: 'Restless',
  desiredEmotion: 'Resourceful',
  difficulty: 'normal',
};

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [setup, setSetup] = useState<PlayerSetupInput>(DEFAULT_SETUP);
  const [gameState, setGameState] = useState<GameState | null>(null);

  function startNewRun(input: PlayerSetupInput) {
    const scenario = getScenarioTemplate('business');
    setSetup(input);
    setGameState(createInitialGameState(scenario, input, true));
    setView('game');
  }

  function handleChooseAction(actionId: string) {
    if (!gameState) return;
    const next = applyAction(gameState, actionId);
    setGameState(next);
    if (next.status === 'ended') {
      setView('ending');
    }
  }

  if (view === 'game' && gameState) {
    return (
      <GameView
        gameState={gameState}
        onChooseAction={handleChooseAction}
        onBackToStart={() => setView('landing')}
      />
    );
  }

  if (view === 'ending' && gameState) {
    return (
      <EndingView
        gameState={gameState}
        onReplay={() => startNewRun(setup)}
        onNewRun={() => setView('landing')}
      />
    );
  }

  return <LandingView onStart={startNewRun} />;
}
