import { useState } from 'react';
import { EndingView } from './components/EndingView';
import { GameView } from './components/GameView';
import { LandingView } from './components/LandingView';
import type { AppView, PlayerSetupInput } from './types/game';

export default function App() {
  const [view, setView] = useState<AppView>('landing');
  const [setup, setSetup] = useState<PlayerSetupInput>({
    problemText: 'Nobody is visiting my project.',
    currentEmotion: 'Restless',
    desiredEmotion: 'Resourceful',
    difficulty: 'normal',
  });

  function handleStart(input: PlayerSetupInput) {
    setSetup(input);
    setView('game');
  }

  if (view === 'game') {
    return (
      <GameView
        setup={setup}
        onFinishPreview={() => setView('ending')}
        onBackToStart={() => setView('landing')}
      />
    );
  }

  if (view === 'ending') {
    return (
      <EndingView
        setup={setup}
        onReplay={() => setView('game')}
        onNewRun={() => setView('landing')}
      />
    );
  }

  return <LandingView onStart={handleStart} />;
}
