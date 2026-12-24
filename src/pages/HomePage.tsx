
import Hero from '../components/Hero';
import OptionManager from '../features/tournament/components/OptionManager';

import type {
  TournamentOption,
} from '../features/tournament/types/tournament.types';

interface HomePageProps {
  onStart: (options: TournamentOption[]) => void;
}

function HomePage({ onStart }: HomePageProps) {
  return (
    <main className="mx-auto w-full min-w-0 max-w-2xl px-3 pb-8 sm:px-6 sm:pb-12">
      <Hero />
      <OptionManager onStart={onStart} />
    </main>
  );
}

export default HomePage;
