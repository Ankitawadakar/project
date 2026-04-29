import React from 'react';
import { LayoutDashboard, Zap, BarChart3, TrendingUp,
         DollarSign, Database, ChevronRight, Activity } from 'lucide-react';

const NAV = [
  { id:'dashboard',   label:'Dashboard',     icon:LayoutDashboard },
  { id:'predictions', label:'Predictions',   icon:TrendingUp },
  { id:'chargers',    label:'Charger Status',icon:Zap },
  { id:'analytics',   label:'Analytics',     icon:BarChart3 },
  { id:'pricing',     label:'Smart Pricing', icon:DollarSign },
  { id:'data',        label:'Raw Data',      icon:Database },
];

export default function Sidebar({ active, onNavigate, apiStatus, darkMode, toggleDarkMode }) {
  return (
    <aside className="fixed left-0 top-0 h-full w-64 z-50 flex flex-col"
      style={{ background:'rgba(5,5,12,0.95)',
               borderRight:'1px solid rgba(0,255,136,0.1)',
               backdropFilter:'blur(20px)' }}>

      {/* Logo */}
      <div className="p-6 border-b" style={{ borderColor:'rgba(0,255,136,0.1)' }}>
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background:'rgba(0,255,136,0.15)', border:'1px solid rgba(0,255,136,0.4)' }}>
            <Zap size={20} style={{ color:'#00ff88' }}/>
          </div>
          <div>
            <h1 className="font-display font-bold text-sm" style={{ color:'#00ff88' }}>EV GRID</h1>
            <p className="text-xs font-mono" style={{ color:'rgba(255,255,255,0.4)' }}>INTELLIGENCE</p>
          </div>
        </div>
      </div>

      {/* API Status */}
      <div className="px-6 py-3">
        <div className="flex items-center gap-2 px-3 py-2 rounded-lg"
          style={{ background:'rgba(255,255,255,0.03)' }}>
          <div className={`status-dot ${apiStatus==='online'?'online':apiStatus==='offline'?'critical':'warning'}`}/>
          <span className="text-xs font-mono" style={{ color:'rgba(255,255,255,0.5)' }}>
            API {apiStatus==='online'?'Connected':apiStatus==='offline'?'Offline':'Checking...'}
          </span>
          <Activity size={12} style={{ color:apiStatus==='online'?'#00ff88':'#ff3d71', marginLeft:'auto' }}/>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-4 py-2 overflow-y-auto">
        {NAV.map(({ id, label, icon: Icon }) => {
          const active_ = active === id;
          return (
            <button key={id} onClick={() => onNavigate(id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-all duration-200"
              style={{
                background:  active_ ? 'rgba(0,255,136,0.1)'       : 'transparent',
                borderLeft:  active_ ? '2px solid #00ff88'         : '2px solid transparent',
                color:       active_ ? '#00ff88' : 'rgba(255,255,255,0.55)',
              }}>
              <Icon size={18}/>
              <span className="text-sm font-medium">{label}</span>
              {active_ && <ChevronRight size={14} className="ml-auto"/>}
            </button>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="p-4 border-t" style={{ borderColor:'rgba(0,255,136,0.1)' }}>
        <button onClick={toggleDarkMode}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all"
          style={{ background:'rgba(255,255,255,0.04)', color:'rgba(255,255,255,0.55)' }}>
          <span className="text-lg">{darkMode ? '☀️' : '🌙'}</span>
          <span className="text-sm">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>
    </aside>
  );
}