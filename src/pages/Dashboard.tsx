import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Note } from '../types';
import { motion } from 'motion/react';
import { FileText, Zap, Brain, Shield, Clock } from 'lucide-react';
import { formatDate } from '../lib/utils';
import toast from 'react-hot-toast';

export const Dashboard = () => {
  const { profile, user } = useAuth();
  const { t } = useLanguage();
  const [stats, setStats] = useState({ totalNotes: 0, aiQueries: 0, recentNotes: [] as Note[] });

  useEffect(() => {
    if (!user) return;
    const fetchStats = async () => {
      const q = query(collection(db, 'notes'), where('userId', '==', user.uid));
      const snap = await getDocs(q);
      const recentQ = query(collection(db, 'notes'), where('userId', '==', user.uid), orderBy('updatedAt', 'desc'), limit(3));
      const recentSnap = await getDocs(recentQ);
      
      setStats({
        totalNotes: snap.size,
        aiQueries: profile?.premium ? 999999 : 10,
        recentNotes: recentSnap.docs.map(d => ({ id: d.id, ...d.data() } as Note))
      });
    };
    fetchStats();
  }, [user, profile]);

  const showInterstitial = () => {
    if (profile?.premium) return;
    toast("Ad: Join Pro for unlimited AI search!", { icon: "📢", duration: 3000 });
  };

  return (
    <div className="p-6">
      <header className="mb-8 p-6 glass rounded-3xl relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-indigo-500/20 blur-3xl"></div>
        <h1 className="text-2xl font-black text-white">{t('welcome')}, {profile?.name} 👋</h1>
        <p className="text-xs uppercase tracking-widest font-bold text-white/40 mt-1">{t('secondBrain')}</p>
      </header>

      {!profile?.premium && (
        <div className="mb-8 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl text-center text-[10px] text-indigo-300 font-bold uppercase tracking-widest">
          Premium Ad-Free Experience Available
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-4 rounded-xl">
          <FileText className="text-indigo-400 mb-2" size={18} />
          <h3 className="text-xl font-bold">{stats.totalNotes}</h3>
          <p className="text-[10px] uppercase tracking-wider text-white/40">{t('notes')}</p>
        </div>
        <div className="bg-white/5 backdrop-blur-lg border border-white/10 p-4 rounded-xl">
          <Brain className="text-purple-400 mb-2" size={18} />
          <h3 className="text-xl font-bold">{stats.aiQueries > 10000 ? '∞' : stats.aiQueries}</h3>
          <p className="text-[10px] uppercase tracking-wider text-white/40">Tokens</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs uppercase tracking-widest text-white/40 font-bold flex items-center gap-2">
            <Clock size={14} className="text-indigo-400" /> {t('recentMemory')}
          </h2>
        </div>
        
        {stats.recentNotes.length === 0 ? (
          <div className="bg-white/5 border border-dashed border-white/10 p-8 rounded-2xl text-center">
            <p className="text-white/30 text-xs italic">{t('noNotes')}</p>
          </div>
        ) : (
          stats.recentNotes.map((note) => (
            <motion.div
              key={note.id}
              whileHover={{ x: 4 }}
              className="bg-white/5 backdrop-blur-md border border-white/10 p-3 rounded-xl flex items-center justify-between"
            >
              <div>
                <h4 className="text-sm font-semibold">{note.title || 'Untitled Node'}</h4>
                <p className="text-[10px] text-white/40">{formatDate(note.updatedAt)}</p>
              </div>
              <div className="h-1.5 w-1.5 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
            </motion.div>
          ))
        )}
      </div>

      <div className="mt-8">
        <div className="bg-gradient-to-br from-indigo-600/20 to-purple-600/20 p-4 rounded-xl border border-indigo-500/20">
          <Zap className="text-yellow-400 mb-2" size={18} />
          <h4 className="text-xs font-bold mb-1 text-indigo-300">AI SECURE INSIGHT</h4>
          <p className="text-[11px] text-white/60 leading-relaxed">{t('aiTip')}</p>
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        <button className="flex-1 py-1 px-3 bg-white/5 rounded-lg text-white/40 text-[9px] font-bold uppercase border border-white/5" onClick={showInterstitial}>Trigger Ad</button>
      </div>
    </div>
  );
};
