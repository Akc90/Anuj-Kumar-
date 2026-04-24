/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { Auth } from './pages/Auth';
import { Dashboard } from './pages/Dashboard';
import { Notes } from './pages/Notes';
import { AISearch } from './pages/AISearch';
import { Premium } from './pages/Premium';
import { Profile } from './pages/Profile';
import { KnowledgeGraph } from './pages/KnowledgeGraph';
import { BottomNav } from './components/layout/BottomNav';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const { user, loading } = useAuth();
  const [currentTab, setCurrentTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  if (!user) return <Auth />;

  const renderTab = () => {
    switch (currentTab) {
      case 'dashboard': return <Dashboard />;
      case 'notes': return <Notes />;
      case 'search': return <AISearch />;
      case 'graph': return <KnowledgeGraph />;
      case 'premium': return <Premium />;
      case 'profile': return <Profile />;
      default: return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white pb-24">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentTab}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.3 }}
        >
          {renderTab()}
        </motion.div>
      </AnimatePresence>
      <BottomNav currentTab={currentTab} setTab={setCurrentTab} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <LanguageProvider>
        <Toaster position="top-center" />
        <AppContent />
      </LanguageProvider>
    </AuthProvider>
  );
}
