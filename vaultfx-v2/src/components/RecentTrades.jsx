import { Link } from "react-router-dom";
import { useRecentTrades } from "../hooks/useTrades";

export default function RecentTrades() {
  // --- V2 REACT QUERY SERVER STATE ---
  const { data: trades = [], isLoading } = useRecentTrades();

  return (
    <div className="bg-[#0e1117] border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),0_8px_20px_-4px_rgba(0,0,0,0.5)] rounded-2xl p-6 h-full flex flex-col">
      
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold text-white">Recent Trades</h2>
        <Link to="/journal" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors">
          View all →
        </Link>
      </div>

      <div className="flex-1 overflow-x-auto relative">
        {/* LOADING OVERLAY */}
        {isLoading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-[#0e1117]/50 backdrop-blur-[2px]">
            <div className="w-8 h-8 border-4 border-vault-purple/30 border-t-vault-purple rounded-full animate-spin mb-3"></div>
            <div className="text-gray-500 text-xs animate-pulse font-medium">Decrypting Vault...</div>
          </div>
        )}

        <table className="w-full text-sm text-left">
          <thead className="text-xs text-gray-500 border-b border-white/5">
            <tr>
              <th className="pb-3 font-medium">Symbol</th>
              <th className="pb-3 font-medium">Side</th>
              <th className="pb-3 font-medium">Setup</th>
              <th className="pb-3 font-medium text-right">RR</th>
              <th className="pb-3 font-medium text-right">P&L</th>
            </tr>
          </thead>
          <tbody className={isLoading ? "opacity-30 transition-opacity" : "opacity-100 transition-opacity"}>
            {!isLoading && trades.length === 0 ? (
              <tr>
                <td colSpan="5" className="text-center py-8 text-gray-600 text-sm">
                  No recent trades logged.
                </td>
              </tr>
            ) : (
              trades.map((trade) => (
                <tr key={trade.id} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors">
                  <td className="py-4 font-semibold text-white">{trade.symbol}</td>
                  <td className="py-4">
                    <span className={`text-xs px-2 py-1 rounded-md border ${trade.side === 'Long' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                      {trade.side}
                    </span>
                  </td>
                  <td className="py-4 text-gray-400">{trade.setup}</td>
                  <td className="py-4 text-white font-medium text-right">{trade.rr}</td>
                  <td className={`py-4 font-bold text-right ${trade.isWin ? 'text-emerald-400' : 'text-red-400'}`}>
                    {trade.pnl}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      
    </div>
  );
}