import { Trophy, Clock, Brain, AlertTriangle, Lightbulb } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, RadarChart, PolarGrid, PolarAngleAxis, Radar, PieChart, Pie } from "recharts";
import { useAnalyticsData } from "../hooks/useTrades";

const baseCard = "relative bg-[#0e1117] border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),0_8px_20px_-4px_rgba(0,0,0,0.5)] rounded-2xl p-6 flex flex-col";

// Custom Tooltip for Recharts
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const val = payload[0].value;
    const isProfit = val >= 0;
    return (
      <div className="bg-[#050609] border border-white/10 p-3 rounded-lg shadow-xl z-50">
        <p className="text-gray-400 text-xs mb-1 font-medium">{label}</p>
        <p className={`text-sm font-bold tracking-wide ${isProfit ? 'text-emerald-400' : 'text-red-400'}`}>
          Profit: {isProfit ? '+' : ''}${val}
        </p>
      </div>
    );
  }
  return null;
};

export default function Analytics() {
  // V2 React Query Server State
  const { data, isLoading } = useAnalyticsData();

  if (isLoading || !data) {
    return (
      <div className="w-full h-full flex flex-col relative">
        <header className="mb-8 shrink-0">
          <h1 className="text-3xl font-bold text-white tracking-wide">Analytics</h1>
          <p className="text-gray-400 text-sm mt-1">Deep insights into your trading edge</p>
        </header>
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-vault-purple/30 border-t-vault-purple rounded-full animate-spin"></div>
            <div className="text-gray-500 text-sm animate-pulse font-medium">Decrypting Vault...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col relative">
      
      {/* HEADER */}
      <header className="mb-8 shrink-0">
        <h1 className="text-3xl font-bold text-white tracking-wide">Analytics</h1>
        <p className="text-gray-400 text-sm mt-1">Deep insights into your trading edge</p>
      </header>

      {/* ROW 1: SETUP PERFORMANCE & SESSION PERFORMANCE */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        
        {/* Setup Performance */}
        <div className={baseCard}>
          <div className="flex items-center gap-2 mb-1">
            <Trophy className="w-4 h-4 text-emerald-400" />
            <h2 className="text-base font-bold text-white">Setup Performance</h2>
          </div>
          <p className="text-xs text-gray-500 mb-6">Profit by trading setup</p>
          <div className="flex-1 min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={data.setupPerformance} margin={{ top: 0, right: 20, left: -10, bottom: 0 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 11}} width={80} />
                
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<CustomTooltip />} />
                
                <Bar dataKey="profit" radius={[0, 4, 4, 0]} barSize={16}>
                  {data.setupPerformance?.map((entry, i) => (
                    <Cell key={i} fill={entry.profit >= 0 ? '#10b981' : '#f43f5e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* SESSION-BASED PERFORMANCE */}
        <div className={baseCard}>
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-blue-400" />
            <h2 className="text-base font-bold text-white">Session Performance</h2>
          </div>
          <p className="text-xs text-gray-500 mb-6">P&L by global trading session</p>
          <div className="flex-1 min-h-[180px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.sessionPerformance} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <XAxis dataKey="session" axisLine={false} tickLine={false} tick={{fill: '#9ca3af', fontSize: 11}} />
                <YAxis hide />
                
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<CustomTooltip />} />
                
                <Bar dataKey="pnl" radius={[4, 4, 4, 4]} barSize={40}>
                  {data.sessionPerformance?.map((entry, i) => (
                    <Cell key={i} fill={entry.pnl >= 0 ? '#0ea5e9' : '#f43f5e'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-gray-400 mt-4 flex items-center gap-1.5"><Lightbulb className="w-3 h-3 text-yellow-500" /> Most profitable: <span className="text-blue-400 font-bold">NY AM</span></p>
        </div>

      </div>

      {/* ROW 2: PSYCHOLOGY & MISTAKE TRACKER */}
      <div className="grid grid-cols-3 gap-6 mb-6">
        
        {/* Psychology Profile */}
        <div className={`${baseCard} col-span-1`}>
          <div className="flex items-center gap-2 mb-1">
            <Brain className="w-4 h-4 text-purple-400" />
            <h2 className="text-base font-bold text-white">Psychology Profile</h2>
          </div>
          <p className="text-xs text-gray-500 mb-2">Mental edge scoring</p>
          <div className="flex-1 min-h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data.psychology}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{fill: '#9ca3af', fontSize: 10}} />
                <Radar name="Score" dataKey="A" stroke="#8b5cf6" strokeWidth={2} fill="#8b5cf6" fillOpacity={0.3} />
                <Tooltip contentStyle={{ backgroundColor: '#050609', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }} itemStyle={{ color: '#8b5cf6', fontWeight: 'bold' }} labelStyle={{ color: '#9ca3af' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Mistake Tracker */}
        <div className={`${baseCard} col-span-2`}>
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-red-400" />
            <h2 className="text-base font-bold text-white">Mistake Tracker</h2>
          </div>
          <p className="text-xs text-gray-500 mb-6">What's costing you the most</p>
          
          <div className="flex flex-col gap-5 flex-1">
            {data.mistakes?.map((mistake, i) => (
              <div key={i}>
                <div className="flex justify-between text-sm font-semibold mb-2">
                  <span className="text-white">{mistake.name}</span>
                  <span className="text-gray-500 text-xs">{mistake.count}x · <span className="text-red-400 font-bold">${Math.abs(mistake.cost)}</span></span>
                </div>
                <div className="w-full bg-black/40 rounded-full h-1.5 border border-white/5">
                  <div className={`bg-gradient-to-r ${mistake.color} h-1.5 rounded-full`} style={{ width: `${mistake.percent}%` }}></div>
                </div>
              </div>
            ))}
            {(!data.mistakes || data.mistakes.length === 0) && (
              <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                No mistakes logged yet. Keep it clean.
              </div>
            )}
          </div>

          <div className="mt-6 bg-[#8b5cf6]/10 border border-[#8b5cf6]/20 rounded-xl p-4">
            <h4 className="text-[10px] font-bold text-[#a855f7] uppercase tracking-wider mb-1">AI Insight</h4>
            <p className="text-sm text-gray-300">Your biggest leak is <strong className="text-white">revenge trading</strong> — you've lost <span className="text-red-400 font-bold">$1,240</span> across 8 trades. Try a 15-min cooldown after every loss.</p>
          </div>
        </div>

      </div>

      {/* ROW 3: WIN RATE & DIRECTION BIAS */}
      <div className="grid grid-cols-3 gap-6 pb-10">
        
        {/* Win Rate by Setup */}
        <div className={`${baseCard} col-span-2`}>
          <h2 className="text-base font-bold text-white mb-1">Win Rate by Setup</h2>
          <p className="text-xs text-gray-500 mb-6">Your most reliable plays</p>
          
          <div className="flex flex-col gap-4">
            {data.winRates?.map((setup, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-32 text-sm text-white font-medium truncate">{setup.name}</div>
                <div className="flex-1 bg-black/40 rounded-full h-2 border border-white/5 relative">
                  <div className="bg-gradient-to-r from-blue-600 to-indigo-400 h-2 rounded-full" style={{ width: `${setup.rate}%` }}></div>
                </div>
                <div className="w-24 text-right text-xs text-gray-400 font-medium">
                  {setup.rate}% · <span className="text-gray-600">{setup.trades} trades</span>
                </div>
              </div>
            ))}
            {(!data.winRates || data.winRates.length === 0) && (
              <div className="flex items-center justify-center h-full text-gray-500 text-sm pt-4">
                Not enough data to calculate win rates.
              </div>
            )}
          </div>
        </div>

        {/* DIRECTION BIAS */}
        <div className={`${baseCard} col-span-1`}>
          <h2 className="text-base font-bold text-white mb-1">Direction Bias</h2>
          <p className="text-xs text-gray-500 mb-2">Long vs short distribution</p>
          
          <div className="flex-1 min-h-[160px] relative flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#050609', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value) => [`${value}%`, 'Win Rate']} 
                />
                <Pie data={data.directionBias} innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value" stroke="none">
                  <Cell fill="#10b981" /> 
                  <Cell fill="#a855f7" /> 
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            
            <div className="flex gap-4 mt-2">
              <div className="flex items-center gap-1.5 text-xs text-gray-400"><div className="w-2 h-2 rounded-full bg-[#10b981]"></div> Long</div>
              <div className="flex items-center gap-1.5 text-xs text-gray-400"><div className="w-2 h-2 rounded-full bg-[#a855f7]"></div> Short</div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}