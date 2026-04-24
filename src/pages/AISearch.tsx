import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotes } from '../hooks/useNotes';
import { askAIAboutNotes } from '../services/gemini';
import { motion, AnimatePresence } from 'motion/react';
import { Search, Brain, Sparkles, Send, Bot, User } from 'lucide-react';
import toast from 'react-hot-toast';

export const AISearch = () => {
  const { user, profile } = useAuth();
  const { notes } = useNotes(user?.uid);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [chat, setChat] = useState<{ role: 'user' | 'ai', text: string }[]>([]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (!profile?.premium && chat.length >= 3) {
      return toast.error('AI Search limit reached (3 per day for free users). Upgrade to Premium!');
    }

    setLoading(true);
    const userQuery = query;
    setChat(prev => [...prev, { role: 'user', text: userQuery }]);
    setQuery('');

    const context = notes.map(n => `Title: ${n.title}\nContent: ${n.content}`).join('\n\n---\n\n');
    const answer = await askAIAboutNotes(context, userQuery);
    
    setChat(prev => [...prev, { role: 'ai', text: answer }]);
    setLoading(false);
  };

  return (
    <div className="p-6 h-[calc(100vh-5rem)] flex flex-col">
      <div className="flex items-center gap-3 mb-8">
        <div className="bg-blue-600 p-2 rounded-xl">
          <Brain className="text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold">AI Brain Search</h1>
          <p className="text-xs text-blue-400">Scan your memories with AI</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2 custom-scrollbar">
        {chat.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-8 opacity-50">
            <Sparkles size={48} className="text-blue-500 mb-4" />
            <h3 className="text-lg font-medium mb-2">Ask your Second Brain</h3>
            <p className="text-sm">"What did I learn about machine learning last month?"</p>
            <p className="text-sm">"Summarize my grocery list"</p>
          </div>
        ) : (
          chat.map((msg, i) => (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              key={i}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] p-4 rounded-2xl flex gap-3 ${
                msg.role === 'user' 
                  ? 'bg-blue-600 text-white rounded-tr-none' 
                  : 'bg-white/5 border border-white/10 text-gray-200 rounded-tl-none'
              }`}>
                {msg.role === 'ai' && <Bot size={18} className="shrink-0 text-blue-400" />}
                <p className="text-sm whitespace-pre-wrap">{msg.text}</p>
                {msg.role === 'user' && <User size={18} className="shrink-0 opacity-50" />}
              </div>
            </motion.div>
          ))
        )}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-white/5 border border-white/10 p-4 rounded-2xl animate-pulse flex gap-2">
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce" />
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.2s]" />
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-bounce [animation-delay:0.4s]" />
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSearch} className="relative">
        <input
          type="text"
          placeholder="Type your question..."
          className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-6 pr-14 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={loading}
        />
        <button
          type="submit"
          className="absolute right-3 top-2.5 p-2 bg-blue-600 rounded-xl hover:bg-blue-700 transition disabled:opacity-50"
          disabled={loading || !query.trim()}
        >
          <Send size={20} />
        </button>
      </form>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
      `}</style>
    </div>
  );
};
