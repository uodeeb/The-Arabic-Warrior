import React from 'react';
import { GameScreen } from '../types';

interface MainMenuProps {
  onNavigate: (screen: GameScreen) => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onNavigate }) => {
  return (
    <div className="flex flex-col h-full items-center justify-end pb-24 px-8 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full bg-[#050505] z-0">
          <div className="absolute inset-0 bg-[url('logo.png')] bg-center bg-no-repeat opacity-5 blur-sm scale-150 grayscale animate-subtle-zoom"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-black via-transparent to-black"></div>
      </div>
      
      {/* Floating Orbs */}
      <div className="absolute top-1/4 left-10 w-32 h-32 bg-amber-600/20 blur-[80px] rounded-full animate-float"></div>
      <div className="absolute bottom-1/3 right-10 w-40 h-40 bg-red-900/20 blur-[100px] rounded-full"></div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-xs space-y-4 mb-8">
        
        {/* Logo/Title Area */}
        <div className="mb-12 text-center">
             <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-b from-amber-500 to-amber-700 rounded-full p-0.5 shadow-[0_0_40px_rgba(217,119,6,0.3)] animate-float">
                <div className="w-full h-full bg-black rounded-full flex items-center justify-center overflow-hidden">
                   <img src="logo.png" className="w-16 h-16 object-contain drop-shadow-lg" alt="Logo" />
                </div>
             </div>
             <h1 className="text-4xl font-black text-white mb-2 tracking-wide drop-shadow-lg">المحارب العربي</h1>
             <p className="text-amber-500/60 text-xs tracking-[0.3em] uppercase">Forged in Gold</p>
        </div>

        <button
          onClick={() => onNavigate(GameScreen.VISUAL_RIDDLE)}
          className="w-full py-5 bg-gradient-to-r from-amber-500 to-amber-600 rounded-2xl font-black text-xl text-black shadow-[0_0_30px_rgba(217,119,6,0.4)] border-t border-amber-300 hover:scale-105 active:scale-95 transition-all group relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1s_infinite]"></div>
          <span className="relative z-10 flex items-center justify-center gap-2">
             <span>⚔️</span> ابدأ المغامرة
          </span>
        </button>

        <div className="grid grid-cols-2 gap-3">
            <button
            onClick={() => onNavigate(GameScreen.PROFILE)}
            className="w-full py-4 bg-gray-900/60 backdrop-blur-md rounded-2xl font-bold text-sm text-gray-300 border border-gray-700 hover:bg-gray-800 hover:text-white hover:border-amber-500/30 transition-all active:scale-95"
            >
            👤 الملف الشخصي
            </button>

            <button
            onClick={() => onNavigate(GameScreen.GUILD)}
            className="w-full py-4 bg-gray-900/60 backdrop-blur-md rounded-2xl font-bold text-sm text-gray-300 border border-gray-700 hover:bg-gray-800 hover:text-white hover:border-amber-500/30 transition-all active:scale-95"
            >
            🏰 القبيلة
            </button>
        </div>
      </div>

      <div className="text-[10px] text-gray-600 font-mono tracking-widest z-10 mb-4 opacity-50">
        THE ARABIAN WARRIOR © 2024
      </div>
    </div>
  );
};

export default MainMenu;