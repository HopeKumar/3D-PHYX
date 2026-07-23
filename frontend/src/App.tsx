import React, { useState, useEffect } from 'react';
import { useMousePosition } from './hooks/useMousePosition';
import { useLenis } from './hooks/useLenis';
import { BackgroundBlueprint } from './components/BackgroundBlueprint';
import { HeroSection } from './components/HeroSection';
import { RegistrationSection } from './components/RegistrationSection';
import { TicketModal, RegistrationData } from './components/TicketModal';
import { CinematicPreloader } from './components/CinematicPreloader';
import { FlightSimulatorModal } from './components/FlightSimulatorModal';

export const App: React.FC = () => {
  const { normX, normY } = useMousePosition();
  const { scrollTo } = useLenis();

  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [ticketData, setTicketData] = useState<RegistrationData | null>(null);
  const [isPreloaded, setIsPreloaded] = useState<boolean>(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState<boolean>(false);

  // Monitor Scroll Progress (0 to 1)
  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.body.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress(Math.min(1, Math.max(0, window.scrollY / totalScroll)));
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleRegisterClick = () => {
    scrollTo('#registration', { duration: 1.4 });
  };

  const handleExploreClick = () => {
    scrollTo('#registration', { duration: 1.4 });
  };

  return (
    <div className="relative w-full min-h-screen bg-[#041a36] text-white selection:bg-[#00e5ff] selection:text-[#041a36] overflow-x-hidden font-sans">
      
      {/* 1. World-Class Anime.js Cinematic Preloader */}
      {!isPreloaded && (
        <CinematicPreloader onComplete={() => setIsPreloaded(true)} />
      )}

      {/* 2. Atmospheric Blueprint Background */}
      <BackgroundBlueprint
        normMouseX={normX}
        normMouseY={normY}
        scrollProgress={scrollProgress}
      />

      {/* 3. Main Content Layout */}
      <main className="relative z-10">
        
        {/* Section 1: Hero Section (Includes Triple-Click Easter Egg Trigger) */}
        <HeroSection
          normMouseX={normX}
          normMouseY={normY}
          scrollProgress={scrollProgress}
          onRegisterClick={handleRegisterClick}
          onExploreClick={handleExploreClick}
          onTriggerEasterEgg={() => setIsSimulatorOpen(true)}
        />

        {/* Section 2: Registration Docket (100vh - Unobstructed) */}
        <RegistrationSection
          onSuccess={(data) => setTicketData(data)}
        />

      </main>

      {/* 4. Hidden Physics Flight Simulator Mini-Game Modal */}
      <FlightSimulatorModal
        isOpen={isSimulatorOpen}
        onClose={() => setIsSimulatorOpen(false)}
      />

      {/* 5. Success State Generated Ticket Modal */}
      {ticketData && (
        <TicketModal
          data={ticketData}
          onClose={() => setTicketData(null)}
        />
      )}

    </div>
  );
};

export default App;
