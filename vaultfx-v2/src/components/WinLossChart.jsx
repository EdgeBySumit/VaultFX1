import { BarChart, Bar, Cell, XAxis, ResponsiveContainer, Tooltip } from "recharts";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useWinLossData } from "../hooks/useTrades";

// Custom Tooltip for Recharts
const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    const val = payload[0].value;
    const isProfit = val >= 0;
    return (
      <div className="bg-[#050609] border border-white/10 p-3 rounded-lg shadow-xl z-50">
        <p className="text-gray-400 text-xs mb-1 font-medium">{label}</p>
        <p className={`text-sm font-bold tracking-wide ${isProfit ? 'text-emerald-400' : 'text-red-400'}`}>
          P&L: {isProfit ? '+' : ''}${val}
        </p>
      </div>
    );
  }
  return null;
};

export default function WinLossChart() {
  // --- V2 REACT QUERY SERVER STATE ---
  const { data, isLoading } = useWinLossData();

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Top Chart Box */}
      <div className="bg-[#0e1117] border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),0_8px_20px_-4px_rgba(0,0,0,0.5)] rounded-2xl p-6 flex-1 flex flex-col">
        <h2 className="text-lg font-bold text-white mb-1">Win / Loss</h2>
        <p className="text-xs text-gray-500 mb-6">By symbol</p>
        
        <div className="flex-1 w-full min-h-[150px] relative">
          {isLoading ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
              <div className="w-8 h-8 border-4 border-vault-purple/30 border-t-vault-purple rounded-full animate-spin mb-3"></div>
              <div className="text-gray-500 text-xs animate-pulse font-medium">Crunching Stats...</div>
            </div>
          ) : !data || data.chart.length === 0 ? (
            <div className="w-full h-full flex items-center justify-center text-gray-600 text-sm">
              No trades logged.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%" className="animate-in fade-in duration-500">
              <BarChart data={data.chart} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} content={<CustomTooltip />} />
                
                <XAxis dataKey="symbol" tick={{fill: '#6b7280', fontSize: 10}} tickLine={false} axisLine={false} />
                <Bar dataKey="value" radius={[4, 4, 4, 4]}>
                  {data.chart.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.value >= 0 ? '#4ade80' : '#f87171'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Bottom Summary Boxes */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-[#0e1117] border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] rounded-xl p-4 flex flex-col hover:border-emerald-500/30 transition-colors">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-gray-400">Wins</span>
          </div>
          <span className="text-2xl font-bold text-white">
            {isLoading || !data ? "-" : data.summary.wins}
          </span>
        </div>
        
        <div className="bg-[#0e1117] border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] rounded-xl p-4 flex flex-col hover:border-red-500/30 transition-colors">
          <div className="flex items-center gap-2 mb-2">
            <TrendingDown className="w-4 h-4 text-red-400" />
            <span className="text-xs text-gray-400">Losses</span>
          </div>
          <span className="text-2xl font-bold text-white">
            {isLoading || !data ? "-" : data.summary.losses}
          </span>
        </div>
      </div>
    </div>
  );
}