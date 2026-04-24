import React from 'react';
import { Home, FileText, Search, CreditCard, User, Network } from 'lucide-react';
import { cn } from '../../lib/utils';

interface NavItemProps {
  icon: React.ElementType;
  label: string;
  active: boolean;
  onClick: () => void;
}

const NavItem = ({ icon: Icon, label, active, onClick }: NavItemProps) => (
  <button
    onClick={onClick}
    className={cn(
      "flex flex-col items-center justify-center p-2 flex-1 transition-all duration-300",
      active ? "text-indigo-400 scale-110" : "text-gray-400"
    )}
  >
    <Icon size={20} />
    <span className="text-[9px] mt-1 font-bold uppercase tracking-tighter">{label}</span>
  </button>
);

interface BottomNavProps {
  currentTab: string;
  setTab: (tab: string) => void;
}

export const BottomNav = ({ currentTab, setTab }: BottomNavProps) => {
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 px-4 pb-4">
      <div className="mx-auto max-w-sm bg-slate-900/40 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl flex justify-around p-1.5">
        <NavItem 
          icon={Home} 
          label="Home" 
          active={currentTab === 'dashboard'} 
          onClick={() => setTab('dashboard')} 
        />
        <NavItem 
          icon={FileText} 
          label="Notes" 
          active={currentTab === 'notes'} 
          onClick={() => setTab('notes')} 
        />
        <NavItem 
          icon={Search} 
          label="AI Chat" 
          active={currentTab === 'search'} 
          onClick={() => setTab('search')} 
        />
        <NavItem 
          icon={Network} 
          label="Graph" 
          active={currentTab === 'graph'} 
          onClick={() => setTab('graph')} 
        />
        <NavItem 
          icon={CreditCard} 
          label="SaaS" 
          active={currentTab === 'premium'} 
          onClick={() => setTab('premium')} 
        />
        <NavItem 
          icon={User} 
          label="Me" 
          active={currentTab === 'profile'} 
          onClick={() => setTab('profile')} 
        />
      </div>
    </div>
  );
};
