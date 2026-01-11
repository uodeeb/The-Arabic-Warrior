import React, { useState, useEffect, useCallback } from 'react';
import { GameScreen, User } from './types';
import { INITIAL_USER, getTierForLevel } from './constants';
import VisualRiddle from './components/VisualRiddle';
import GuildWar from './components/GuildWar';
import ProfileScreen from './components/ProfileScreen';
import SplashScreen from './components/SplashScreen';
import MainMenu from './components/MainMenu';
import { soundService } from './services/soundService';

// Icons
const HomeIcon = ({ active }: { active: boolean }) => (
  <svg className={`w-5 h-5 ${active ? 'fill-amber-500' : 'fill-none'}`} viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);
const PlayIcon = ({ active }: { active: boolean }) => (
  <svg className={`w-7 h-7 ${active ? 'fill-black' : 'fill-none'}`} viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const ProfileIcon = ({ active }: { active: boolean }) => (
  <svg className={`w-5 h-5 ${active ? 'fill-amber-500' : 'fill-none'}`} viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<GameScreen>(GameScreen.STUDIO_SPLASH);
  const [user, setUser] = useState<User>(INITIAL_USER);
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayedScreen, setDisplayedScreen] = useState<GameScreen>(GameScreen.STUDIO_SPLASH);

  // Transition Logic
  const navigateTo = useCallback((screen: GameScreen) => {
    if (screen === currentScreen) return;
    soundService.playTap();
    setIsTransitioning(true);
    setTimeout(() => {
      setCurrentScreen(screen);
      setDisplayedScreen(screen);
      setIsTransitioning(false);
    }, 300); // Wait for fade out
  }, [currentScreen]);

  // Initial Sync
  useEffect(() => {
    setDisplayedScreen(currentScreen);
  }, []);

  const addXp = useCallback((amount: number) => {
    setUser(prev => {
      let newXp = prev.xp + amount;
      let newLevel = prev.level;
      let newMaxXp = prev.maxXp;
      let leveledUp = false;

      while (newXp >= newMaxXp) {
        newXp -= newMaxXp;
        newLevel++;
        newMaxXp = Math.floor(newMaxXp * 1.2);
        leveledUp = true;
      }

      if (leveledUp) {
        setTimeout(() => {
          soundService.playSuccess(); 
          setShowLevelUp(true);
        }, 500);
      }

      return {
        ...prev,
        xp: newXp,
        level: newLevel,
        maxXp: newMaxXp,
        tier: getTierForLevel(newLevel),
        wins: prev.wins + 1,
        gamesPlayed: prev.gamesPlayed + 1,
        gold: prev.gold + (leveledUp ? 100 : 10)
      };
    });
  }, []);

  const renderContent = () => {
    switch (displayedScreen) {
      case GameScreen.STUDIO_SPLASH:
        return <SplashScreen type="STUDIO" onComplete={() => navigateTo(GameScreen.GAME_SPLASH)} />;
      case GameScreen.GAME_SPLASH:
        return <SplashScreen type="GAME" onComplete={() => navigateTo(GameScreen.MAIN_MENU)} />;
      case GameScreen.MAIN_MENU:
        return <MainMenu onNavigate={navigateTo} />;
      case GameScreen.VISUAL_RIDDLE:
        return <VisualRiddle userTier={user.tier} addXp={addXp} />;
      case GameScreen.PROFILE:
        return <ProfileScreen user={user} />;
      case GameScreen.GUILD:
        return <GuildWar />;
      default:
        return <MainMenu onNavigate={navigateTo} />;
    }
  };

  const isGameplay = [GameScreen.VISUAL_RIDDLE, GameScreen.PROFILE, GameScreen.GUILD].includes(displayedScreen);

  return (
    <div className="min-h-screen bg-[#050505] flex justify-center items-center font-sans bg-pattern overflow-hidden">
      {/* Mobile Frame Container */}
      <div className="w-full max-w-md h-[100dvh] md:h-[95vh] md:rounded-[40px] bg-black shadow-2xl overflow-hidden flex flex-col relative border-[6px] border-gray-900 ring-2 ring-gray-800">
        
        {/* Top Header - Sticky & High Contrast for readability */}
        {isGameplay && (
          <header className="absolute top-0 left-0 right-0 z-50 h-24 bg-gradient-to-b from-gray-900 via-gray-900/95 to-transparent flex flex-col justify-start px-5 pt-4 pointer-events-none backdrop-blur-md">
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center gap-3 pointer-events-auto">
                 <button onClick={() => navigateTo(GameScreen.PROFILE)} className="w-12 h-12 rounded-full border-2 border-amber-600 overflow-hidden bg-gray-900 shadow-lg shadow-amber-900/20 hover:scale-105 transition-transform active:scale-95">
                     <img 
                       src="logo.png" 
                       alt="Avatar"
                       className="w-full h-full object-contain p-1"
                     />
                 </button>
                 <div className="flex flex-col">
                   <span className="text-base font-bold text-gray-100 drop-shadow-md leading-none mb-1">{user.name}</span>
                   <div className="flex items-center gap-2">
                      <div className="w-20 h-2 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
                          <div className="h-full bg-gradient-to-r from-amber-600 to-yellow-400" style={{ width: `${(user.xp / user.maxXp) * 100}%` }}></div>
                      </div>
                      <span className="text-[10px] text-amber-500 font-bold">LVL {user.level}</span>
                   </div>
                 </div>
              </div>
              
              <div className="flex items-center gap-2 pointer-events-auto">
                 <div className="bg-black/60 backdrop-blur-xl px-3 py-1.5 rounded-xl border border-amber-500/20 flex items-center gap-2 shadow-inner">
                   <span className="text-amber-400 text-sm font-bold tracking-wider">{user.gold.toLocaleString()}</span>
                   <span className="text-xs">🪙</span>
                 </div>
              </div>
            </div>
            {/* Divider Gradient */}
            <div className="absolute bottom-0 left-0 right-0 h-8 bg-gradient-to-b from-gray-900/50 to-transparent pointer-events-none"></div>
          </header>
        )}

        {/* Main Content Area with Transitions */}
        <main className={`flex-1 relative flex flex-col bg-black overflow-hidden ${isGameplay ? 'pt-24' : ''}`}>
           <div 
             className={`flex-1 flex flex-col h-full w-full transition-all duration-300 ease-in-out transform
             ${isTransitioning ? 'opacity-0 scale-95 blur-sm' : 'opacity-100 scale-100 blur-0'}`}
           >
              {renderContent()}
           </div>
        </main>

        {/* Level Up Overlay */}
        {showLevelUp && (
          <div className="absolute inset-0 z-[100] bg-black/90 backdrop-blur-xl flex flex-col items-center justify-center animate-fade-in-up">
             <div className="relative">
                <div className="absolute inset-0 bg-amber-500 blur-[60px] opacity-20 animate-pulse"></div>
                <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-amber-300 to-amber-600 mb-4 animate-bounce relative z-10">LEVEL UP!</h1>
             </div>
             <div className="text-9xl font-black text-white mb-2 drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">{user.level}</div>
             <p className="text-amber-700 tracking-[0.5em] uppercase text-sm mb-12 font-bold">{user.tier}</p>
             <button 
               onClick={() => setShowLevelUp(false)}
               className="px-12 py-4 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-bold text-lg rounded-2xl shadow-[0_0_30px_rgba(217,119,6,0.4)] hover:scale-105 active:scale-95 transition-all"
             >
               CONTINUE
             </button>
          </div>
        )}

        {/* Bottom Navigation - Compact & Lowered */}
        {isGameplay && (
          <div className="absolute bottom-0 left-0 right-0 z-50">
            <nav className="h-12 bg-gray-950/95 backdrop-blur-xl border-t border-gray-800 flex items-center justify-around px-2 shadow-[0_-5px_20px_rgba(0,0,0,0.5)]">
              <button 
                onClick={() => navigateTo(GameScreen.MAIN_MENU)}
                className={`p-2 rounded-xl transition-all flex flex-col items-center justify-center gap-1 w-16
                  ${currentScreen === GameScreen.MAIN_MENU ? 'text-amber-500' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <HomeIcon active={currentScreen === GameScreen.MAIN_MENU} />
              </button>

              <button 
                onClick={() => navigateTo(GameScreen.VISUAL_RIDDLE)}
                className={`w-14 h-14 -mt-6 rounded-2xl shadow-[0_4px_20px_rgba(0,0,0,0.5)] transition-all flex items-center justify-center border-4 border-gray-900
                           ${currentScreen === GameScreen.VISUAL_RIDDLE 
                              ? 'bg-gradient-to-br from-amber-400 to-amber-600 scale-105 shadow-[0_0_20px_rgba(217,119,6,0.4)]' 
                              : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
              >
                <PlayIcon active={currentScreen === GameScreen.VISUAL_RIDDLE} />
              </button>

              <button 
                onClick={() => navigateTo(GameScreen.PROFILE)}
                className={`p-2 rounded-xl transition-all flex flex-col items-center justify-center gap-1 w-16
                  ${currentScreen === GameScreen.PROFILE ? 'text-amber-500' : 'text-gray-500 hover:text-gray-300'}`}
              >
                <ProfileIcon active={currentScreen === GameScreen.PROFILE} />
              </button>
            </nav>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;