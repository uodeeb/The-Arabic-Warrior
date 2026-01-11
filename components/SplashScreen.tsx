import React, { useEffect, useState } from 'react';

interface SplashScreenProps {
  type: 'STUDIO' | 'GAME';
  onComplete: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ type, onComplete }) => {
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    setAnimate(true);
    const timer = setTimeout(() => {
      onComplete();
    }, 3500); // 3.5 seconds duration
    return () => clearTimeout(timer);
  }, [onComplete]);

  if (type === 'STUDIO') {
    return (
      <div className="absolute inset-0 z-50 bg-black flex flex-col items-center justify-center overflow-hidden">
        <div className={`transition-all duration-1000 ease-out transform ${animate ? 'opacity-100 scale-100' : 'opacity-0 scale-90'}`}>
           <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-100 to-gray-400 tracking-[0.5em] text-center font-sans">
             EGYPHS
           </h1>
           <p className="text-amber-600 text-xs md:text-sm tracking-[0.8em] text-center mt-4 uppercase animate-pulse">
             Entertainment
           </p>
        </div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 z-50 bg-[#050505] flex flex-col items-center justify-center overflow-hidden bg-pattern">
      <div className="absolute inset-0 bg-gradient-to-b from-amber-900/10 to-black pointer-events-none"></div>
      
      <div className={`relative z-10 flex flex-col items-center transition-all duration-1000 transform ${animate ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
        {/* Logo Container */}
        <div className="w-48 h-48 md:w-64 md:h-64 relative mb-8 group">
           <div className="absolute inset-0 bg-amber-500 blur-[80px] opacity-20 animate-pulse-gold group-hover:opacity-40 transition-opacity"></div>
           
           <img 
             src="logo.png" 
             alt="Golden Warrior Logo" 
             className="w-full h-full object-contain drop-shadow-[0_0_25px_rgba(217,119,6,0.6)] animate-float"
           />
        </div>

        <h1 className="text-5xl md:text-7xl font-black text-white text-center drop-shadow-lg mb-2 relative">
          <span className="bg-clip-text text-transparent bg-gradient-to-b from-amber-300 via-amber-500 to-amber-800">
            المحارب
          </span>
          <br />
          <span className="text-3xl md:text-5xl text-gray-300 font-bold">العربي</span>
        </h1>
        
        <div className="h-px w-32 bg-gradient-to-r from-transparent via-amber-600 to-transparent my-6"></div>

        <p className="text-amber-500/80 text-sm tracking-widest font-mono uppercase">The Arabian Warrior</p>
      </div>
    </div>
  );
};

export default SplashScreen;