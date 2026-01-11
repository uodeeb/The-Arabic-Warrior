import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, GuildMember } from '../types';

const MOCK_LEADERBOARD: GuildMember[] = [
  { id: '1', name: 'المحارب العربي', score: 2450, rank: 1 },
  { id: '2', name: 'سيدة الحروف', score: 2100, rank: 2 },
  { id: '3', name: 'أحمد', score: 1850, rank: 3 },
  { id: '4', name: 'نور', score: 1200, rank: 4 },
  { id: '5', name: 'كريم', score: 950, rank: 5 },
];

const GuildWar: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'chat' | 'leaderboard'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'النظام', text: 'بدأت حرب الكلمات! الفائز يحصل على 500 حبر.', timestamp: Date.now(), isSystem: true },
    { id: '2', sender: 'أحمد', text: 'يا شباب نحتاج تركيز على الجذور الثلاثية!', timestamp: Date.now() },
  ]);
  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const sendMessage = () => {
    if (!inputText.trim()) return;
    const newMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'أنت',
      text: inputText,
      timestamp: Date.now()
    };
    setMessages(prev => [...prev, newMsg]);
    setInputText('');
  };

  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeTab]);

  return (
    <div className="flex flex-col h-full bg-gray-900">
      {/* War Status Header */}
      <div className="bg-gradient-to-b from-red-900 to-gray-900 p-4 shadow-xl z-10">
        <div className="flex justify-between items-center text-white mb-4">
          <span className="font-bold text-lg text-red-100">🔥 حرب القبائل</span>
          <span className="bg-red-600/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded text-xs animate-pulse">
            04:23:10 متبقي
          </span>
        </div>
        
        {/* Score Bar */}
        <div className="flex items-center justify-between gap-4 mb-2">
          <div className="text-center w-1/3">
            <p className="text-xs text-gray-400 mb-1">نقابة الكتّاب</p>
            <p className="text-xl font-bold text-white">14,250</p>
          </div>
          <div className="text-2xl font-black text-red-500/50">VS</div>
          <div className="text-center w-1/3">
            <p className="text-xs text-gray-400 mb-1">فرسان الضاد</p>
            <p className="text-xl font-bold text-white">13,800</p>
          </div>
        </div>
        <div className="w-full bg-gray-800 h-3 rounded-full overflow-hidden relative">
          <div className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-black/20 z-10"></div>
          <div className="bg-gradient-to-r from-blue-600 to-blue-400 h-full transition-all duration-1000" style={{ width: '51%' }}></div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-800 bg-gray-900">
        <button
          onClick={() => setActiveTab('chat')}
          className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'chat' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-gray-500'}`}
        >
          المحادثة
        </button>
        <button
          onClick={() => setActiveTab('leaderboard')}
          className={`flex-1 py-3 text-sm font-bold transition-colors ${activeTab === 'leaderboard' ? 'text-amber-500 border-b-2 border-amber-500' : 'text-gray-500'}`}
        >
          المتصدرين
        </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden relative bg-gray-900/50">
        {activeTab === 'chat' ? (
          <>
            <div className="absolute inset-0 overflow-y-auto p-4 space-y-3 pb-20">
              {messages.map((msg) => (
                <div key={msg.id} className={`flex flex-col ${msg.sender === 'أنت' ? 'items-start' : 'items-end'}`}>
                   {!msg.isSystem && <span className="text-[10px] text-gray-500 mb-1 mx-1">{msg.sender}</span>}
                  <div 
                    className={`max-w-[85%] px-4 py-2 rounded-2xl text-sm shadow-md
                      ${msg.isSystem 
                        ? 'bg-gray-800/80 text-amber-500/90 text-center w-full mx-auto my-2 border border-amber-900/20 py-1' 
                        : msg.sender === 'أنت' 
                          ? 'bg-amber-600 text-white rounded-tr-none' 
                          : 'bg-gray-700 text-gray-200 rounded-tl-none'}`}
                  >
                    {msg.text}
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            
            {/* Input */}
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gray-800 border-t border-gray-700 flex gap-2">
              <button 
                onClick={sendMessage}
                className="bg-amber-600 w-10 h-10 rounded-full text-white flex items-center justify-center rotate-180 hover:bg-amber-500 shadow-lg active:scale-90 transition-all"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
              </button>
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="اكتب رسالة..."
                className="flex-1 bg-gray-700 rounded-full px-4 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-500 text-right"
              />
            </div>
          </>
        ) : (
          <div className="p-4 overflow-y-auto h-full">
            <div className="space-y-2">
              {MOCK_LEADERBOARD.map((member, index) => (
                <div key={member.id} className="flex items-center bg-gray-800 p-3 rounded-xl border border-gray-700">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-black
                    ${index === 0 ? 'bg-yellow-400' : index === 1 ? 'bg-gray-300' : index === 2 ? 'bg-amber-700' : 'bg-gray-600 text-white'}`}>
                    {member.rank}
                  </div>
                  <div className="flex-1 mr-3 text-right">
                    <p className="font-bold text-white">{member.name}</p>
                    <p className="text-xs text-gray-400">مساهمة</p>
                  </div>
                  <div className="text-amber-400 font-mono font-bold text-lg">
                    {member.score}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default GuildWar;