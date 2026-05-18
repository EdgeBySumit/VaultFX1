import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useEquityData } from "../hooks/useTrades";

export default function EquityCurve() {
  // --- V2 REACT QUERY SERVER STATE ---
  const { data = [], isLoading } = useEquityData();

  return (
    <div className="bg-[#0e1117] border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),0_8px_20px_-4px_rgba(0,0,0,0.5)] rounded-2xl p-7 h-[460px] 2xl:h-[520px] flex flex-col">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-lg font-bold text-white">Equity Curve</h2>
          <p className="text-xs text-gray-500">Cumulative balance</p>
        </div>
        {/* Time Filters */}
        <div className="flex gap-2 bg-black/40 p-1 rounded-lg border border-white/5">
          {['1W', '1M', '3M', 'ALL'].map((filter) => (
            <button 
              key={filter} 
              className={`text-xs px-3 py-1 rounded-md transition-colors ${filter === 'ALL' ? 'bg-[#8b5cf6]/20 text-[#8b5cf6]' : 'text-gray-500 hover:text-white'}`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* The Chart */}
      <div className="flex-1 w-full relative">
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
            <div className="w-8 h-8 border-4 border-vault-purple/30 border-t-vault-purple rounded-full animate-spin mb-3"></div>
            <div className="text-gray-500 text-xs animate-pulse font-medium">Calculating Equity...</div>
          </div>
        )}

        {!isLoading && data.length === 0 && (
          <div className="w-full h-full flex items-center justify-center text-gray-600 text-sm">
            Log your first trade to see your equity curve.
          </div>
        )}

        {data.length > 0 && (
          <ResponsiveContainer width="100%" height="100%" className={isLoading ? "opacity-30" : "opacity-100 transition-opacity duration-500"}>
            <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              {/* This defs tag creates that sleek purple fade effect */}
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="date" stroke="#333" tick={{fill: '#6b7280', fontSize: 11}} tickLine={false} axisLine={false} />
              <YAxis stroke="#333" tick={{fill: '#6b7280', fontSize: 11}} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#050609', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px', color: '#fff' }}
                itemStyle={{ color: '#8b5cf6' }}
                formatter={(value) => [`$${value}`, 'Balance']}
              />
              <Area type="monotone" dataKey="value" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}