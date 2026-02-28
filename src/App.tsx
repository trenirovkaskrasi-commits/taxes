import React, { useState } from 'react';
import { AppProvider } from './context/AppContext';
import Dashboard from './components/Dashboard';
import Income from './components/Income';
import Reports from './components/Reports';
import Settings from './components/Settings';
import { LayoutDashboard, PlusCircle, FileText, Settings as SettingsIcon } from 'lucide-react';
import { cn } from './utils/format';

function AppContent() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'income' | 'reports' | 'settings'>('dashboard');

  return (
    <div className="min-h-screen bg-background text-text-primary font-sans selection:bg-primary selection:text-black">
      <main className="max-w-md mx-auto min-h-screen relative bg-background shadow-2xl overflow-hidden">
        <div className="h-full overflow-y-auto p-6 scrollbar-hide">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'income' && <Income />}
          {activeTab === 'reports' && <Reports />}
          {activeTab === 'settings' && <Settings />}
        </div>

        {/* Bottom Navigation */}
        <nav className="absolute bottom-0 left-0 right-0 bg-surface/90 backdrop-blur-md border-t border-border pb-safe">
          <div className="flex justify-around items-center p-2">
            <NavButton 
              active={activeTab === 'dashboard'} 
              onClick={() => setActiveTab('dashboard')} 
              icon={<LayoutDashboard size={24} />} 
              label="Табло" 
            />
            <NavButton 
              active={activeTab === 'income'} 
              onClick={() => setActiveTab('income')} 
              icon={<PlusCircle size={24} />} 
              label="Приход" 
            />
            <NavButton 
              active={activeTab === 'reports'} 
              onClick={() => setActiveTab('reports')} 
              icon={<FileText size={24} />} 
              label="Отчети" 
            />
            <NavButton 
              active={activeTab === 'settings'} 
              onClick={() => setActiveTab('settings')} 
              icon={<SettingsIcon size={24} />} 
              label="Опции" 
            />
          </div>
        </nav>
      </main>
    </div>
  );
}

const NavButton = ({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) => (
  <button
    onClick={onClick}
    className={cn(
      "flex flex-col items-center justify-center p-2 rounded-xl transition-all w-16",
      active ? "text-primary" : "text-text-secondary hover:text-white"
    )}
  >
    <div className={cn("mb-1 transition-transform", active && "scale-110")}>{icon}</div>
    <span className="text-[10px] font-medium">{label}</span>
  </button>
);

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
