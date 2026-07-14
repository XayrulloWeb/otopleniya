import { SmoothScrollProvider } from './hooks/useSmoothScroll';
import { HeroSequence } from './components/immersive/HeroSequence';
import { ComfortSection } from './components/sections/ComfortSection';

function App() {
  return (
    <SmoothScrollProvider>
      <main className="w-full min-h-screen bg-black">
        <HeroSequence />
        <ComfortSection />
      </main>
    </SmoothScrollProvider>
  );
}

export default App;
