
import { useState } from 'react';

import Header from './components/Header';
import ConfirmModal from './components/ConfirmModal';

import HomePage from './pages/HomePage';
import BattlePage from './pages/BattlePage';
import WinnerPage from './pages/WinnerPage';

import useTournament from './features/tournament/hooks/useTournament';

function App() {
  const [isExitModalOpen, setIsExitModalOpen] =
    useState(false);

  const {
    status,
    currentRound,
    currentMatch,
    winner,
    progress,
    totalMatches,
    completedMatches,
    startTournament,
    selectWinner,
    resetTournament,
  } = useTournament();

  const handleBack = () => {
    setIsExitModalOpen(true);
  };

  const handleCancelExit = () => {
    setIsExitModalOpen(false);
  };

  const handleConfirmExit = () => {
    setIsExitModalOpen(false);
    resetTournament();
  };

  return (
    <div className="min-h-dvh w-full min-w-0 bg-background">
      <Header />

      {status === 'idle' && (
        <HomePage onStart={startTournament} />
      )}

      {status === 'playing' &&
        currentMatch &&
        currentRound && (
          <BattlePage
            match={currentMatch}
            round={currentRound}
            progress={progress}
            totalMatches={totalMatches}
            completedMatches={completedMatches}
            onSelectWinner={selectWinner}
            onBack={handleBack}
          />
        )}

      {status === 'completed' && winner && (
        <WinnerPage
          winner={winner}
          totalMatches={totalMatches}
          onRestart={resetTournament}
        />
      )}

      <ConfirmModal
        isOpen={isExitModalOpen}
        title="Turnuvadan ayrılmak istiyor musun?"
        description="Mevcut turnuvan ve yaptığın seçimler silinecek. Bu işlem geri alınamaz."
        confirmText="Turnuvadan Ayrıl"
        cancelText="Turnuvaya Devam Et"
        onConfirm={handleConfirmExit}
        onCancel={handleCancelExit}
      />
    </div>
  );
}

export default App;
