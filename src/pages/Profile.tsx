import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { motion, AnimatePresence } from 'motion/react';
import { User, Settings, Globe, Shield, CreditCard, LogOut, ChevronRight, Info, Mail, Languages } from 'lucide-react';
import { PolicyOverlay } from '../components/profile/PolicyOverlay';
import toast from 'react-hot-toast';

export const Profile = () => {
  const { profile } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const [activePolicy, setActivePolicy] = useState<'privacy' | 'terms' | 'refund' | 'disclaimer' | 'contact' | null>(null);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      toast.success('Signed out');
    } catch (err) {
      toast.error('Failed to sign out');
    }
  };

  const nextLang = () => {
    const langs: ('en' | 'hi' | 'es')[] = ['en', 'hi', 'es'];
    const idx = langs.indexOf(lang as any);
    setLang(langs[(idx + 1) % langs.length]);
  };

  const sections = [
    { icon: User, label: 'Profile Settings', value: profile?.name, action: () => toast.success("Settings updated") },
    { icon: Languages, label: 'Language / भाषा', value: lang.toUpperCase(), action: nextLang },
    { icon: Shield, label: 'Security & Privacy', value: 'E2E-Simulation Active', action: () => setActivePolicy('privacy') },
    { icon: CreditCard, label: 'Subscription', value: profile?.premium ? `${profile.planType} Active` : 'Free Tier', action: () => toast("Visit SaaS tab to manage", { icon: "💳" }) },
  ];

  return (
    <div className="p-6">
      <div className="flex flex-col items-center mb-10 pt-4">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-4 border border-white/10 shadow-2xl relative overflow-hidden">
          <div className="absolute inset-0 bg-white/20 backdrop-blur-sm opacity-50"></div>
          <span className="text-3xl font-black text-white relative z-10">{profile?.name?.charAt(0).toUpperCase()}</span>
        </div>
        <h2 className="text-lg font-bold">{profile?.name}</h2>
        <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest">{profile?.email}</p>
      </div>

      <div className="space-y-4 mb-10">
        {sections.map((item, i) => (
          <button 
            key={i}
            onClick={item.action}
            className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center justify-between group active:scale-95 transition"
          >
            <div className="flex items-center gap-4">
              <div className="p-2 bg-indigo-500/10 rounded-lg group-hover:bg-indigo-500/20 transition">
                <item.icon size={20} className="text-indigo-400" />
              </div>
              <div className="text-left">
                <p className="text-xs font-bold uppercase tracking-tighter text-white/80">{item.label}</p>
                <p className="text-[10px] text-white/40">{item.value}</p>
              </div>
            </div>
            <ChevronRight size={16} className="text-white/20" />
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 mb-10">
        <button onClick={() => setActivePolicy('privacy')} className="policy-btn">Privacy</button>
        <button onClick={() => setActivePolicy('terms')} className="policy-btn">Terms</button>
        <button onClick={() => setActivePolicy('refund')} className="policy-btn">Refund</button>
        <button onClick={() => setActivePolicy('contact')} className="policy-btn">Contact</button>
      </div>

      <button
        onClick={handleSignOut}
        className="w-full bg-red-500/10 hover:bg-red-500/20 text-red-500 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition active:scale-95 border border-red-500/20 text-sm uppercase tracking-widest"
      >
        <LogOut size={20} />
        {t('signOut')}
      </button>

      <div className="mt-12 text-center pb-8 border-t border-white/5 pt-8">
        <p className="text-[9px] text-white/20 font-black tracking-widest uppercase mb-1">AI SECURE NOTES v1.2</p>
        <p className="text-[9px] text-white/30 font-bold tracking-widest uppercase">© AKC Technology All Rights Reserved</p>
      </div>

      <AnimatePresence>
        {activePolicy && (
          <PolicyOverlay type={activePolicy} onClose={() => setActivePolicy(null)} />
        )}
      </AnimatePresence>

      <style>{`
        .policy-btn {
          @apply p-4 bg-white/5 rounded-xl text-[10px] font-black uppercase tracking-widest text-white/30 hover:text-white hover:bg-white/10 transition flex flex-col items-center gap-2 border border-white/5;
        }
      `}</style>
    </div>
  );
};
