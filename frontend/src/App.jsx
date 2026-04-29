import React, { useState, useEffect } from 'react';
import Sidebar        from './components/Sidebar';
import Dashboard      from './pages/Dashboard';
import PredictionsPage from './pages/PredictionsPage';
import ChargersPage   from './pages/ChargersPage';
import AnalyticsPage  from './pages/AnalyticsPage';
import PricingPage    from './pages/PricingPage';
import DataPage       from './pages/DataPage';
import { useApiHealth } from './hooks/useData';

function LoadingScreen() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center"
         style={{ background: '#050508' }}>
      <div className="relative mb-8">
        <div className="w-20 h-20 rounded-2xl flex items-center justify-center animate-float"
             style={{ background:'rgba(0,255,136,0.1)', border:'1px solid rgba(0,255,136,0.3)' }}>
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none"
               stroke="#00ff88" strokeWidth="2">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>
          </svg>
        </div>
        <div className="absolute inset-0 rounded-2xl animate-ping opacity-20"
             style={{ background:'rgba(0,255,136,0.3)' }}/>
      </div>
      <h1 className="font-display text-2xl font-bold mb-2" style={{ color:'#00ff88' }}>
        EV GRID INTELLIGENCE
      </h1>
      <p className="font-mono text-sm mb-8" style={{ color:'rgba(255,255,255,0.3)' }}>
        Initializing AI Systems...
      </p>
      <div className="flex gap-1">
        {[0,1,2,3,4].map(i => (
          <div key={i} className="w-2 h-2 rounded-full"
               style={{ background:'#00ff88',
                        animation:`pulse 1.5s ease-in-out ${i*0.2}s infinite` }}/>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [page,     setPage]     = useState('dashboard');
  const [darkMode, setDarkMode] = useState(true);
  const [ready,    setReady]    = useState(false);
  const apiStatus = useApiHealth();

  useEffect(() => { const t = setTimeout(() => setReady(true), 1500); return () => clearTimeout(t); }, []);

  useEffect(() => {
    document.documentElement.className = darkMode ? 'dark' : 'light';
    document.body.style.background     = darkMode ? '#050508' : '#f0f2f5';
    document.body.style.color          = darkMode ? '#e2e8f0' : '#1a1a2e';
  }, [darkMode]);

  //if (!ready) return <LoadingScreen />;

  const pages = {
    dashboard:   <Dashboard />,
    predictions: <PredictionsPage />,
    chargers:    <ChargersPage />,
    analytics:   <AnalyticsPage />,
    pricing:     <PricingPage />,
    data:        <DataPage />,
  };

  return (
    <div className={`min-h-screen grid-bg ${darkMode ? 'dark' : ''}`}
         style={{ background: darkMode ? '#050508' : '#f0f2f5' }}>
      <Sidebar active={page} onNavigate={setPage} apiStatus={apiStatus}
               darkMode={darkMode} toggleDarkMode={() => setDarkMode(d => !d)} />
      <main className="ml-64 min-h-screen p-8">
        <div className="max-w-7xl mx-auto">
          {pages[page] || <Dashboard />}
        </div>
      </main>
    </div>
  );
}