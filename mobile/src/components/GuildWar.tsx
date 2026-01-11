import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView, FlatList, KeyboardAvoidingView, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ChatMessage, GuildMember } from '../types';

const MOCK_LEADERBOARD: GuildMember[] = [
  { id: '1', name: 'المحارب العربي', score: 2450, rank: 1 },
  { id: '2', name: 'سيدة الحروف', score: 2100, rank: 2 },
  { id: '3', name: 'أحمد', score: 1850, rank: 3 },
  { id: '4', name: 'نور', score: 1200, rank: 4 },
  { id: '5', name: 'كريم', score: 950, rank: 5 },
];

interface GuildWarProps {
  onBack: () => void;
}

const GuildWar: React.FC<GuildWarProps> = ({ onBack }) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'leaderboard'>('chat');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', sender: 'النظام', text: 'بدأت حرب الكلمات! الفائز يحصل على 500 حبر.', timestamp: Date.now(), isSystem: true },
    { id: '2', sender: 'أحمد', text: 'يا شباب نحتاج تركيز على الجذور الثلاثية!', timestamp: Date.now() },
  ]);
  const [inputText, setInputText] = useState('');
  const flatListRef = useRef<FlatList>(null);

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
    if (activeTab === 'chat' && messages.length > 0) {
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages, activeTab]);

  const renderChatMessage = ({ item }: { item: ChatMessage }) => {
    const isMe = item.sender === 'أنت';
    
    if (item.isSystem) {
      return (
        <View className="bg-gray-800/80 border border-amber-900/20 py-1 px-4 rounded-full self-center my-2">
           <Text className="text-amber-500/90 text-center text-xs">{item.text}</Text>
        </View>
      );
    }

    return (
      <View className={`my-1 max-w-[85%] ${isMe ? 'self-end items-end' : 'self-start items-start'}`}>
        {!item.isSystem && <Text className="text-[10px] text-gray-500 mb-1 mx-1">{item.sender}</Text>}
        <View className={`px-4 py-2 rounded-2xl ${
            isMe 
            ? 'bg-amber-600 rounded-tr-none' 
            : 'bg-gray-700 rounded-tl-none'
        }`}>
            <Text className={`text-sm ${isMe ? 'text-white' : 'text-gray-200'}`}>{item.text}</Text>
        </View>
      </View>
    );
  };

  const renderLeaderboardItem = ({ item, index }: { item: GuildMember, index: number }) => (
    <View className="flex-row items-center bg-gray-800 p-3 rounded-xl border border-gray-700 mb-2">
      <View className={`w-8 h-8 rounded-full items-center justify-center mr-3 ${
        index === 0 ? 'bg-yellow-400' : index === 1 ? 'bg-gray-300' : index === 2 ? 'bg-amber-700' : 'bg-gray-600'
      }`}>
        <Text className={`font-bold ${index > 2 ? 'text-white' : 'text-black'}`}>{item.rank}</Text>
      </View>
      
      <View className="flex-1 items-end mr-3">
        <Text className="font-bold text-white text-right">{item.name}</Text>
        <Text className="text-xs text-gray-400 text-right">Contribution</Text>
      </View>
      
      <Text className="text-amber-400 font-bold text-lg">{item.score}</Text>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-900">
      {/* Top Navigation Bar */}
      <View className="flex-row items-center px-4 py-4 z-10 bg-gray-900">
        <TouchableOpacity onPress={onBack}>
          <Text className="text-amber-500 text-lg">⬅ Back</Text>
        </TouchableOpacity>
        <Text className="text-white text-xl font-bold ml-4">Guild War</Text>
      </View>

      {/* War Status Header */}
      <LinearGradient
        colors={['#7f1d1d', '#111827']}
        className="p-4 z-10 shadow-xl"
      >
        <View className="flex-row justify-between items-center mb-4">
          <Text className="font-bold text-lg text-red-100">🔥 Clan War</Text>
          <View className="bg-red-600/20 border border-red-500/30 px-2 py-0.5 rounded">
            <Text className="text-red-400 text-xs">04:23:10 Left</Text>
          </View>
        </View>
        
        {/* Score Bar */}
        <View className="flex-row items-center justify-between gap-4 mb-2">
          <View className="items-center flex-1">
            <Text className="text-xs text-gray-400 mb-1">Writers Guild</Text>
            <Text className="text-xl font-bold text-white">14,250</Text>
          </View>
          <Text className="text-2xl font-black text-red-500/50">VS</Text>
          <View className="items-center flex-1">
            <Text className="text-xs text-gray-400 mb-1">Dhād Knights</Text>
            <Text className="text-xl font-bold text-white">13,800</Text>
          </View>
        </View>

        <View className="w-full bg-gray-800 h-3 rounded-full overflow-hidden relative">
           <View className="absolute left-1/2 top-0 bottom-0 w-0.5 bg-black/20 z-10" />
           <LinearGradient
             colors={['#2563eb', '#60a5fa']}
             start={{ x: 0, y: 0 }}
             end={{ x: 1, y: 0 }}
             className="h-full"
             style={{ width: '51%' }}
           />
        </View>
      </LinearGradient>

      {/* Tabs */}
      <View className="flex-row border-b border-gray-800 bg-gray-900">
        <TouchableOpacity
          onPress={() => setActiveTab('chat')}
          className={`flex-1 py-3 items-center border-b-2 ${activeTab === 'chat' ? 'border-amber-500' : 'border-transparent'}`}
        >
          <Text className={`font-bold ${activeTab === 'chat' ? 'text-amber-500' : 'text-gray-500'}`}>Chat</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('leaderboard')}
          className={`flex-1 py-3 items-center border-b-2 ${activeTab === 'leaderboard' ? 'border-amber-500' : 'border-transparent'}`}
        >
          <Text className={`font-bold ${activeTab === 'leaderboard' ? 'text-amber-500' : 'text-gray-500'}`}>Leaderboard</Text>
        </TouchableOpacity>
      </View>

      {/* Content Area */}
      <View className="flex-1 bg-gray-900/50">
        {activeTab === 'chat' ? (
          <KeyboardAvoidingView 
            behavior={Platform.OS === "ios" ? "padding" : "height"}
            className="flex-1"
            keyboardVerticalOffset={Platform.OS === "ios" ? 100 : 0}
          >
            <FlatList
              ref={flatListRef}
              data={messages}
              keyExtractor={item => item.id}
              renderItem={renderChatMessage}
              contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
            />
            
            {/* Input */}
            <View className="p-3 bg-gray-800 border-t border-gray-700 flex-row items-center gap-2">
              <TextInput
                value={inputText}
                onChangeText={setInputText}
                placeholder="Type a message..."
                placeholderTextColor="#9ca3af"
                className="flex-1 bg-gray-700 rounded-full px-4 py-2 text-white text-right h-10"
                onSubmitEditing={sendMessage}
              />
              <TouchableOpacity 
                onPress={sendMessage}
                className="bg-amber-600 w-10 h-10 rounded-full items-center justify-center"
              >
                <Text className="text-white font-bold">➤</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        ) : (
          <FlatList
            data={MOCK_LEADERBOARD}
            keyExtractor={item => item.id}
            renderItem={renderLeaderboardItem}
            contentContainerStyle={{ padding: 16 }}
          />
        )}
      </View>
    </View>
  );
};

export default GuildWar;
