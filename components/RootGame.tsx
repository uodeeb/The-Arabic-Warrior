import React, { useState, useEffect } from 'react';
import { MOCK_ROOT_GRID } from '../constants';
import { RootTile } from '../types';
import { soundService } from '../services/soundService';

const RootGame: React.FC = () => {
  const [grid, setGrid] = useState<RootTile[]>(MOCK_ROOT_GRID);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [score, setScore] = useState(0);
  const [resonatingIds, setResonatingIds] = useState<string[]>([]);

  const handleTileClick = (tile: RootTile) => {
    soundService.playStoneClick();
    if (selectedIds.includes(tile.id)) {
      setSelectedIds(prev => prev.filter(id => id !== tile.id));
    } else {
      setSelectedIds(prev => [...prev, tile.id]);
    }
  };

  useEffect(() => {
    if (resonatingIds.length > 0) {
      soundService.playResonance();
      const timer = setTimeout(() => {
        setResonatingIds([]);
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [resonatingIds]);

  const submitWord = () => {
    if (selectedIds.length < 3) return;

    const selectedTiles = grid.filter(t => selectedIds.includes(t.id));
    let points = selectedIds.length * 10;
    
    // Check for Root Connection
    const hasRoot = selectedTiles.some(t => t.isRoot);
    
    if (hasRoot) {
      const otherRootTiles = grid
        .filter(t => !selectedIds.includes(t.id) && t.isRoot)
        .map(t => t.id);
      
      if (otherRootTiles.length > 0) {
         setResonatingIds(otherRootTiles);
         points *= 2; 
      }
    } else {
        soundService.playSuccess();
    }

    setScore(prev => prev + Math.floor(points));
    setSelectedIds([]);
    
    const newGrid = [...grid];
    newGrid.forEach((tile, idx) => {
        if(Math.random() > 0.85) { 
             const randomChars = "ابتثجحخدذرزسشصضطظعغفقكلمنهوي";
             newGrid[idx] = {
               ...tile, 
               letter: randomChars[Math.floor(Math.random() * randomChars.length)],
               isRoot: Math.random() > 0.7 
             }
        }
    });
    setGrid(newGrid);
  };

  return (
    <div className="flex flex-col h-full p-6">
      {/* Score Header */}
      <div className="flex justify-between items-end mb-8">
        <div>
           <h2 className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">المجموع</h2>
           <div className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-amber-600 filter drop-shadow-sm font-mono">
             {score}
           </div>
        </div>
        
        <div className="glass-panel px-4 py-2 rounded-xl border border-gray-700">
           <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-xs text-gray-300 font-bold">جذر نشط: ك-ت-ب</span>
           </div>
        </div>
      </div>

      {/* The Grid - Stone Tablets */}
      <div className="grid grid-cols-4 gap-3 aspect-square mb-8 mx-auto w-full max-w-sm">
        {grid.map((tile) => {
          const isSelected = selectedIds.includes(tile.id);
          const isResonating = resonatingIds.includes(tile.id);
          
          return (
            <button
              key={tile.id}
              onClick={() => handleTileClick(tile)}
              className={`
                relative rounded-xl text-3xl font-bold transition-all duration-200
                flex items-center justify-center
                ${isSelected 
                  ? 'bg-amber-600 text-white scale-95 shadow-inner ring-2 ring-amber-400 z-10' 
                  : isResonating
                    ? 'bg-amber-100 text-amber-900 scale-105 z-20 shadow-[0_0_20px_rgba(251,191,36,0.8)] animate-pulse-gold border-2 border-amber-500'
                    : 'stone-tile text-gray-400 hover:text-gray-200 hover:-translate-y-1 active:translate-y-0 active:stone-tile-pressed'}
              `}
            >
              <span className={`relative z-10 ${isResonating ? 'text-glow' : ''}`}>{tile.letter}</span>
              
              {/* Decorative Inset Lines for Stone feel */}
              {!isSelected && !isResonating && (
                <div className="absolute inset-0 rounded-xl border border-white/5 pointer-events-none"></div>
              )}

              {/* Markers */}
              {tile.isBonus && (
                <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-500 rounded-full shadow-[0_0_5px_rgba(59,130,246,1)]"></span>
              )}
              {tile.isRoot && (
                 <span className={`absolute bottom-1 right-1/2 translate-x-1/2 w-8 h-0.5 rounded-full ${isSelected ? 'bg-black/20' : 'bg-green-500/30'}`}></span>
              )}
            </button>
          );
        })}
      </div>

      {/* Action Area */}
      <div className="mt-auto">
        <div className="h-8 flex items-center justify-center mb-4">
            {resonatingIds.length > 0 ? (
               <span className="text-amber-400 font-bold animate-bounce drop-shadow-md">✨ صدى الجذور متصل! ✨</span>
            ) : selectedIds.length > 0 ? (
               <span className="text-gray-500 text-sm tracking-widest">{selectedIds.length} أحرف مختارة</span>
            ) : (
                <span className="text-gray-600 text-xs">اضغط على الأحرف لتكوين كلمات</span>
            )}
        </div>

        <button
          onClick={submitWord}
          disabled={selectedIds.length < 3}
          className="w-full h-16 bg-gradient-to-r from-emerald-600 to-emerald-800 rounded-2xl font-bold text-white text-xl shadow-lg shadow-emerald-900/40
                     disabled:bg-none disabled:bg-gray-800 disabled:text-gray-600 disabled:shadow-none transition-all active:scale-95 border-b-4 border-emerald-900 disabled:border-transparent"
        >
          {selectedIds.length < 3 ? '...' : 'تكوين الكلمة'}
        </button>
      </div>
    </div>
  );
};

export default RootGame;