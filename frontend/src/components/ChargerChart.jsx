import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
         ResponsiveContainer, Cell } from 'recharts';

const Tip = ({ active, payload, label }) => active && payload?.length ? (
  <div style={{ background:'rgba(5,5,15,0.95)', border:'1px solid rgba(0,255,136,0.3)',
                borderRadius:'10px', padding:'10px 14px' }}>
    <p style={{ color:'#00d4ff', fontSize:'11px', fontFamily:'JetBrains Mono' }}>{label}</p>
    {payload.map((p,i) => (
      <p key={i} style={{ color:p.color||'#fff', fontSize:'12px' }}>
        {p.name}: <strong>{p.value?.toFixed(1)}</strong>
      </p>
    ))}
  </div>
) : null;

const barColor = v => v>=16 ? '#ff3d71' : v>=12 ? '#ffd700' : v>=8 ? '#ff6b35' : '#00ff88';

export default function ChargerChart({ hourlyData, loading }) {
  if (loading)
    return <div className="glass-card p-6"><div className="shimmer h-60 rounded"/></div>;

  const data = (hourlyData||[]).map(d => ({
    hour:     `${String(d.hour).padStart(2,'0')}:00`,
    chargers: parseFloat(d.active_chargers?.toFixed(1)),
  }));

  return (
    <div className="glass-card p-6 animate-fade-in"
         style={{ border:'1px solid rgba(0,255,136,0.15)' }}>
      <h3 className="font-display font-semibold text-lg mb-1" style={{ color:'#00ff88' }}>
        Charger Utilization by Hour
      </h3>
      <p className="text-xs font-mono mb-5" style={{ color:'rgba(255,255,255,0.35)' }}>
        Avg active chargers (max 20)
      </p>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ top:5,right:5,bottom:5,left:-10 }} barSize={10}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
          <XAxis dataKey="hour" tick={{ fill:'rgba(255,255,255,0.3)',fontSize:10 }}
                 axisLine={false} tickLine={false} interval={2}/>
          <YAxis domain={[0,20]} tick={{ fill:'rgba(255,255,255,0.3)',fontSize:10 }}
                 axisLine={false} tickLine={false}/>
          <Tooltip content={<Tip/>} cursor={{ fill:'rgba(255,255,255,0.04)' }}/>
          <Bar dataKey="chargers" name="Active Chargers" radius={[4,4,0,0]}>
            {data.map((e,i) => <Cell key={i} fill={barColor(e.chargers)} fillOpacity={0.85}/>)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}