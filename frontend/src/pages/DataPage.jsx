import React, { useState, useEffect } from 'react';
import { RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react';
import { fetchRawData } from '../utils/api';

const DAYS = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const COLS = [
  { key:'timestamp',      label:'Timestamp'  },
  { key:'hour',           label:'Hour'       },
  { key:'day_of_week',    label:'Day'        },
  { key:'temperature',    label:'Temp °C'    },
  { key:'demand_percent', label:'Demand %'   },
  { key:'active_chargers',label:'Active'     },
  { key:'power_load_kw',  label:'Power kW'   },
  { key:'queue_length',   label:'Queue'      },
  { key:'price_per_kwh',  label:'₹/kWh'     },
];

const cellColor = (key, val) => {
  if (key==='demand_percent')  return val>=80?'#ff3d71':val>=60?'#ffd700':'#00ff88';
  if (key==='active_chargers') return val>=17?'#ff3d71':val>=12?'#ffd700':'#00d4ff';
  if (key==='queue_length')    return val>0?'#ffd700':'rgba(255,255,255,0.4)';
  return 'rgba(255,255,255,0.6)';
};

export default function DataPage() {
  const [data,    setData]    = useState(null);
  const [page,    setPage]    = useState(1);
  const [loading, setLoading] = useState(true);

  const load = async (p=page) => {
    setLoading(true);
    try { setData(await fetchRawData(p,50)); }
    catch(e) { console.error(e); }
    finally  { setLoading(false); }
  };

  useEffect(()=>{ load(page); },[page]);

  const total = data ? Math.ceil(data.total_rows/50) : 1;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold" style={{ color:'#00d4ff' }}>Raw Dataset</h2>
          <p className="text-sm mt-1" style={{ color:'rgba(255,255,255,0.4)' }}>
            {data?.total_rows?.toLocaleString()} records — showing {(page-1)*50+1}–{Math.min(page*50, data?.total_rows||0)}
          </p>
        </div>
        <button onClick={()=>load(page)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg"
          style={{ background:'rgba(0,212,255,0.1)', border:'1px solid rgba(0,212,255,0.3)', color:'#00d4ff' }}>
          <RefreshCw size={14} className={loading?'animate-spin':''}/> Refresh
        </button>
      </div>

      <div className="glass-card overflow-hidden" style={{ border:'1px solid rgba(255,255,255,0.08)' }}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ background:'rgba(0,0,0,0.3)', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                {COLS.map(c=>(
                  <th key={c.key} className="text-left px-4 py-3 font-mono text-xs whitespace-nowrap"
                      style={{ color:'rgba(255,255,255,0.4)' }}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array(10).fill(0).map((_,i)=>(
                    <tr key={i}>{COLS.map(c=>(<td key={c.key} className="px-4 py-3">
                      <div className="shimmer h-4 rounded w-16"/></td>))}</tr>))
                : (data?.data||[]).map((row,i)=>(
                    <tr key={i} style={{ borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                      {COLS.map(col=>(
                        <td key={col.key} className="px-4 py-3 font-mono text-xs whitespace-nowrap"
                            style={{ color: cellColor(col.key, row[col.key]) }}>
                          {col.key==='day_of_week' ? DAYS[row[col.key]] :
                           col.key==='timestamp'   ? String(row[col.key]).substring(0,16) :
                           typeof row[col.key]==='number' ? row[col.key].toFixed(1) : row[col.key]}
                        </td>
                      ))}
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between px-4 py-3"
             style={{ borderTop:'1px solid rgba(255,255,255,0.06)' }}>
          <span className="text-xs font-mono" style={{ color:'rgba(255,255,255,0.35)' }}>
            Page {page} of {total}
          </span>
          <div className="flex gap-2">
            <button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1}
              className="p-2 rounded-lg disabled:opacity-30"
              style={{ background:'rgba(255,255,255,0.06)', color:'rgba(255,255,255,0.6)' }}>
              <ChevronLeft size={14}/>
            </button>
            {[...Array(Math.min(5,total))].map((_,i)=>{
              const p = Math.max(1, Math.min(total-4, page-2)) + i;
              return (
                <button key={p} onClick={()=>setPage(p)}
                  className="w-8 h-8 rounded-lg text-xs font-mono"
                  style={{ background: page===p?'rgba(0,212,255,0.2)':'rgba(255,255,255,0.04)',
                           border:     page===p?'1px solid rgba(0,212,255,0.4)':'1px solid transparent',
                           color:      page===p?'#00d4ff':'rgba(255,255,255,0.4)' }}>{p}</button>
              );
            })}
            <button onClick={()=>setPage(p=>Math.min(total,p+1))} disabled={page===total}
              className="p-2 rounded-lg disabled:opacity-30"
              style={{ background:'rgba(255,255,255,0.06)', color:'rgba(255,255,255,0.6)' }}>
              <ChevronRight size={14}/>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}