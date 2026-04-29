import React, { useState } from 'react';
import { DollarSign, TrendingUp, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { usePricing } from '../hooks/useData';

const tierColor = t => t==='Peak'?'#ff3d71':t==='Standard'?'#ffd700':'#00ff88';

const Tip = ({ active, payload, label }) => active && payload?.length ? (
  <div style={{ background:'rgba(5,5,15,0.95)', border:'1px solid rgba(0,255,136,0.3)', borderRadius:'10px', padding:'10px 14px' }}>
    <p style={{ color:'#00d4ff', fontSize:'11px', fontFamily:'JetBrains Mono' }}>{label}</p>
    <p style={{ color: tierColor(payload[0].payload.tier), fontSize:'12px' }}>{payload[0].payload.tier}</p>
    <p style={{ color:'#fff', fontSize:'12px' }}>₹{payload[0].payload.suggested_price}/kWh</p>
    <p style={{ color:'rgba(255,255,255,0.5)', fontSize:'11px' }}>Demand: {payload[0].payload.demand}%</p>
  </div>
) : null;

export default function PricingPage() {
  const [temperature, setTemperature] = useState(28);
  const { data, loading } = usePricing(temperature);
  const pricing = data?.pricing || [];
  const peaks   = pricing.filter(p=>p.tier==='Peak');
  const offPks  = pricing.filter(p=>p.tier==='Off-Peak');
  const avg     = pricing.length
    ? (pricing.reduce((s,p)=>s+p.suggested_price,0)/pricing.length).toFixed(2) : '--';

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold" style={{ color:'#c77dff' }}>Smart Pricing</h2>
          <p className="text-sm mt-1" style={{ color:'rgba(255,255,255,0.4)' }}>
            Dynamic pricing based on predicted demand
          </p>
        </div>
        <div className="flex items-center gap-3">
          <label className="text-sm" style={{ color:'rgba(255,255,255,0.5)' }}>Temp:</label>
          <input type="range" min={10} max={45} value={temperature}
            onChange={e=>setTemperature(+e.target.value)} className="w-24 accent-purple-400"/>
          <span className="font-mono text-sm" style={{ color:'#c77dff' }}>{temperature}°C</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { label:'Peak Hours',    value:peaks.length,  color:'#ff3d71', icon:TrendingUp },
          { label:'Off-Peak Hrs',  value:offPks.length, color:'#00ff88', icon:Clock      },
          { label:'Avg Price',     value:`₹${avg}`,     color:'#c77dff', icon:DollarSign },
        ].map(({ label, value, color, icon:Icon })=>(
          <div key={label} className="glass-card p-5" style={{ border:`1px solid ${color}25` }}>
            <div className="flex items-center gap-2 mb-2">
              <Icon size={16} style={{ color }}/><span className="text-xs font-mono" style={{ color:'rgba(255,255,255,0.4)' }}>{label}</span>
            </div>
            <p className="text-2xl font-display font-bold" style={{ color }}>{value}</p>
          </div>
        ))}
      </div>

      <div className="glass-card p-6" style={{ border:'1px solid rgba(199,125,255,0.15)' }}>
        <h3 className="font-display font-semibold mb-4" style={{ color:'#c77dff' }}>24-Hour Pricing Chart</h3>
        {loading ? <div className="shimmer h-52 rounded-lg"/> : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={pricing} margin={{ top:5,right:5,bottom:5,left:-10 }} barSize={14}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false}/>
              <XAxis dataKey="label" tick={{ fill:'rgba(255,255,255,0.3)',fontSize:10 }} axisLine={false} tickLine={false} interval={2}/>
              <YAxis tick={{ fill:'rgba(255,255,255,0.3)',fontSize:10 }} axisLine={false} tickLine={false}/>
              <Tooltip content={<Tip/>} cursor={{ fill:'rgba(255,255,255,0.03)' }}/>
              <Bar dataKey="suggested_price" radius={[4,4,0,0]}>
                {pricing.map((e,i)=><Cell key={i} fill={tierColor(e.tier)} fillOpacity={0.85}/>)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="glass-card p-6" style={{ border:'1px solid rgba(255,255,255,0.08)' }}>
        <h3 className="font-display font-semibold mb-4" style={{ color:'rgba(255,255,255,0.8)' }}>Hourly Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.08)' }}>
                {['Hour','Tier','Demand','Base','Suggested','Δ'].map(h=>(
                  <th key={h} className="text-left pb-3 pr-4 text-xs font-mono"
                      style={{ color:'rgba(255,255,255,0.35)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pricing.map((row,i)=>{
                const diff   = (row.suggested_price - row.base_price).toFixed(2);
                const tc     = tierColor(row.tier);
                return (
                  <tr key={i} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                    <td className="py-2.5 pr-4 font-mono text-xs" style={{ color:'rgba(255,255,255,0.6)' }}>{row.label}</td>
                    <td className="py-2.5 pr-4">
                      <span className="px-2 py-0.5 rounded-full text-xs font-mono"
                        style={{ background:`${tc}20`, color:tc, border:`1px solid ${tc}40` }}>{row.tier}</span>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-xs" style={{ color:'rgba(255,255,255,0.6)' }}>{row.demand}%</td>
                    <td className="py-2.5 pr-4 font-mono text-xs" style={{ color:'rgba(255,255,255,0.5)' }}>₹{row.base_price}</td>
                    <td className="py-2.5 pr-4 font-mono text-xs font-bold" style={{ color:tc }}>₹{row.suggested_price}</td>
                    <td className="py-2.5 font-mono text-xs"
                      style={{ color:+diff>0?'#ff3d71':+diff<0?'#00ff88':'rgba(255,255,255,0.3)' }}>
                      {+diff>0?`+₹${diff}`:+diff<0?`-₹${Math.abs(diff)}`:'—'}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}