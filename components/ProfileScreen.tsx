import React from 'react';
import { User } from '../types';

interface ProfileScreenProps {
  user: User;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ user }) => {
  return (
    <div className="h-full overflow-y-auto pb-24 p-4 no-scrollbar">
      {/* Header Profile Card */}
      <div className="relative glass-panel rounded-3xl p-6 mb-6 overflow-hidden border border-amber-500/20">
         <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-600 via-yellow-400 to-amber-600"></div>
         
         <div className="flex flex-col items-center">
            <div className="w-24 h-24 rounded-full p-1 bg-gradient-to-b from-amber-400 to-amber-700 shadow-[0_0_25px_rgba(217,119,6,0.4)] mb-4 relative">
              <div className="w-full h-full rounded-full bg-black overflow-hidden flex items-center justify-center">
                  <img src="logo.png" alt="Profile" className="w-full h-full object-contain p-2" />
              </div>
              <div className="absolute -bottom-2 bg-black/80 text-amber-500 text-xs font-bold px-3 py-1 rounded-full border border-amber-600">
                LVL {user.level}
              </div>
            </div>

            <h2 className="text-2xl font-black text-white mb-1">{user.name}</h2>
            <p className="text-amber-500 text-sm font-bold tracking-widest uppercase mb-4">{user.tier}</p>

            {/* XP Bar */}
            <div className="w-full max-w-[200px] h-2 bg-gray-800 rounded-full overflow-hidden relative mb-2">
               <div className="absolute inset-0 bg-gradient-to-r from-amber-700 to-amber-500" style={{ width: `${(user.xp / user.maxXp) * 100}%` }}></div>
            </div>
            <p className="text-[10px] text-gray-500 font-mono">{user.xp} / {user.maxXp} XP</p>
         </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-3 mb-6">
         <div className="bg-[#111] p-4 rounded-2xl border border-gray-800 flex flex-col items-center">
            <span className="text-2xl mb-1">🏆</span>
            <span className="text-xl font-bold text-white">{user.wins}</span>
            <span className="text-xs text-gray-500 uppercase">انتصارات</span>
         </div>
         <div className="bg-[#111] p-4 rounded-2xl border border-gray-800 flex flex-col items-center">
            <span className="text-2xl mb-1">📜</span>
            <span className="text-xl font-bold text-white">{user.gamesPlayed}</span>
            <span className="text-xs text-gray-500 uppercase">ألعاب</span>
         </div>
         <div className="bg-[#111] p-4 rounded-2xl border border-gray-800 flex flex-col items-center">
            <span className="text-2xl mb-1">💰</span>
            <span className="text-xl font-bold text-amber-400">{user.gold}</span>
            <span className="text-xs text-gray-500 uppercase">ذهب</span>
         </div>
         <div className="bg-[#111] p-4 rounded-2xl border border-gray-800 flex flex-col items-center">
            <span className="text-2xl mb-1">💧</span>
            <span className="text-xl font-bold text-blue-400">{user.ink}</span>
            <span className="text-xs text-gray-500 uppercase">حبر</span>
         </div>
      </div>

      {/* Guild Section (Mini) */}
      <div className="glass-panel p-5 rounded-2xl border-r-4 border-r-red-600">
        <h3 className="text-white font-bold mb-2 flex items-center gap-2">
          <span className="text-red-500">⚔️</span> القبيلة
        </h3>
        <p className="text-gray-400 text-sm mb-4">نقابة الكتّاب • المركز #4</p>
        <button className="w-full py-2 bg-gray-800 rounded-lg text-sm text-gray-300 font-bold hover:bg-gray-700">
          فتح مقر القبيلة
        </button>
      </div>
    </div>
  );
};

export default ProfileScreen;