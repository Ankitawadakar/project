import React from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis,
         CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { useStats } from '../hooks/useData';

const Tip = ({ active, payload, label }) => active && payload?.length ? (
  <div style={{ background:'rgba(5,5,15,0.95)', border:'1px solid rgba(0,255,136,0.3)',
                borderRadius:'10px', padding:'8px 12px' }}>
    <p style={{ color:'#00d4ff', fontSize:'11px', fontFamily:'JetBrains Mono' }}>{label}</p>
    {payload.map((p,i)=>(<p key={i} style={{ color:p.color,fontSize:'12px' }}>
      {p.name}: {p.value?.toFixed(1)}</p>))}
  </div>
) : null;

const Card = ({ title, color, children, loading }) => (
  <div className="glass-card p-6 animate-fade-in" style={{ border:`1px solid ${color}25` }}>
    <h3 className="font-display font-semibold mb-4" style={{ color }}>{title}</h3>
    {loading ? <div className="shimmer h-52 rounded-lg"/> : children}
  </div>
);

export default function AnalyticsPage() {
  const { data, loading } = useStats();
  const hourly  = data?.hourly       || [];
  const dow     = data?.day_of_week  || [];
  const monthly = data?.monthly      || [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="font-display text-2xl font-bold" style={{ color:'#00d4ff' }}>Analytics</h2>
        <p className="text-sm mt-1" style={{ color:'rgba(255,255,255,0.4)' }}>
          Historical patterns from 8,760+ data points
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Avg Demand by Hour" color="#00ff88" loading={loading}>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={hourly} margin={{ top:5,right:5,bottom:5,left:-10 }}>
              <defs>
                <linearGradient id="a1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#00ff88" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00ff88" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
              <XAxis dataKey="hour" tick={{ fill:'rgba(255,255,255,0.3)',fontSize:10 }} axisLine={false} tickLine={false} interval={3}/>
              <YAxis tick={{ fill:'rgba(255,255,255,0.3)',fontSize:10 }} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip/>}/>
              <Area type="monotone" dataKey="demand_percent" name="Demand %"
                stroke="#00ff88" fill="url(#a1)" strokeWidth={2.5} dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Avg Demand by Day" color="#ff6b35" loading={loading}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={dow} margin={{ top:5,right:5,bottom:5,left:-10 }} barSize={28}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
              <XAxis dataKey="day_name" tick={{ fill:'rgba(255,255,255,0.3)',fontSize:10 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:'rgba(255,255,255,0.3)',fontSize:10 }} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip/>}/>
              <Bar dataKey="demand_percent" name="Demand %" radius={[4,4,0,0]}>
                {dow.map((e,i)=><Cell key={i} fill={e.day_of_week>=5?'#c77dff':'#ff6b35'} fillOpacity={0.85}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Monthly Power Load" color="#c77dff" loading={loading}>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthly} margin={{ top:5,right:5,bottom:5,left:-10 }}>
              <defs>
                <linearGradient id="a2" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#c77dff" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#c77dff" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)"/>
              <XAxis dataKey="month_name" tick={{ fill:'rgba(255,255,255,0.3)',fontSize:10 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:'rgba(255,255,255,0.3)',fontSize:10 }} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip/>}/>
              <Area type="monotone" dataKey="power_load_kw" name="Power kW"
                stroke="#c77dff" fill="url(#a2)" strokeWidth={2.5} dot={false}/>
            </AreaChart>
          </ResponsiveContainer>
        </Card>

        <Card title="Monthly Avg Pricing" color="#ffd700" loading={loading}>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthly} margin={{ top:5,right:5,bottom:5,left:-10 }} barSize={22}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
              <XAxis dataKey="month_name" tick={{ fill:'rgba(255,255,255,0.3)',fontSize:10 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:'rgba(255,255,255,0.3)',fontSize:10 }} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip/>}/>
              <Bar dataKey="price_per_kwh" name="₹/kWh" radius={[4,4,0,0]} fill="#ffd700" fillOpacity={0.8}/>
            </BarChart>
          </ResponsiveContainer>
        </Card>
      </div>
    </div>
  );
}