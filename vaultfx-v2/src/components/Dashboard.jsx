import { useState } from "react";
import { Target, Activity, DollarSign, TrendingUp, Flame } from "lucide-react";
import { useDashboardStats } from "../hooks/useTrades";
import EquityCurve from "./EquityCurve";
import TradingCalendar from "./TradingCalendar";
import RecentTrades from "./RecentTrades";
import WinLossChart from "./WinLossChart";
import TradeModal from "./TradeModal";

// Premium Cinematic Card Base
const baseCard = "relative shadow-[inset_0_1px_1px_rgba(255,255,255,0.08),0_8px_20px_-4px_rgba(0,0,0,0.5)] rounded-2xl p-5 flex flex-col justify-between cursor-pointer transition-all duration-300 hover:-translate-y-1";

export default function Dashboard() {
  // Local UI State
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // V2 React Query Server State
  const { data: stats, isLoading } = useDashboardStats();

  return (
    <div className="w-full h-full flex flex-col relative">
      
      {/* HEADER */}
      <header className="flex justify-between items-end mb-8">
        <div>
          <p className="text-gray-400 text-sm mb-1">Welcome back, Alex</p>
          <h1 className="text-3xl font-bold text-white tracking-wide">Dashboard</h1>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#a855f7] hover:bg-[#9333ea] text-white px-5 py-2.5 rounded-full font-medium text-sm transition-colors flex items-center gap-2 shadow-[0_0_20px_rgba(168,85,247,0.3)]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path>
          </svg>
          Log new trade
        </button>
      </header>

      {/* DASHBOARD CONTENT */}
      {isLoading || !stats ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3">
            <div className="w-8 h-8 border-4 border-vault-purple/30 border-t-vault-purple rounded-full animate-spin"></div>
            <div className="text-gray-500 text-sm animate-pulse font-medium">Decrypting Vault...</div>
          </div>
        </div>
      ) : (
        <>
          {/* THE MORE SATURATED METALLIC CARDS */}
          <div className="grid grid-cols-5 gap-4 mb-5">
            
            {/* EMERALD */}
            <div className={`${baseCard} bg-[#0e1117] bg-gradient-to-br from-emerald-500/25 to-transparent border border-emerald-500/20 hover:border-emerald-500/50 hover:shadow-[0_8px_30px_rgba(16,185,129,0.2)]`}>
              <div className="flex justify-between items-start mb-4">
                <Target className="w-5 h-5 text-emerald-400" />
                <span className="text-[10px] font-medium text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 px-2 py-0.5 rounded-md">{stats.winRate.change}</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white leading-none mb-1">{stats.winRate.value}</h3>
                <p className="text-xs text-emerald-100/50 font-medium">Win Rate</p>
              </div>
            </div>

            {/* BLUE */}
            <div className={`${baseCard} bg-[#0e1117] bg-gradient-to-br from-blue-500/25 to-transparent border border-blue-500/20 hover:border-blue-500/50 hover:shadow-[0_8px_30px_rgba(59,130,246,0.2)]`}>
              <div className="flex justify-between items-start mb-4">
                <Activity className="w-5 h-5 text-blue-400" />
                <span className="text-[10px] font-medium text-blue-400 bg-blue-400/10 border border-blue-400/30 px-2 py-0.5 rounded-md">{stats.profitFactor.change}</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white leading-none mb-1">{stats.profitFactor.value}</h3>
                <p className="text-xs text-blue-100/50 font-medium">Profit Factor</p>
              </div>
            </div>

            {/* INDIGO */}
            <div className={`${baseCard} bg-[#0e1117] bg-gradient-to-br from-indigo-500/25 to-transparent border border-indigo-500/20 hover:border-indigo-500/50 hover:shadow-[0_8px_30px_rgba(99,102,241,0.2)]`}>
              <div className="flex justify-between items-start mb-4">
                <DollarSign className="w-5 h-5 text-indigo-400" />
                <span className="text-[10px] font-medium text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 px-2 py-0.5 rounded-md">{stats.totalPnL.change}</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white leading-none mb-1">{stats.totalPnL.value}</h3>
                <p className="text-xs text-indigo-100/50 font-medium">Total PnL</p>
              </div>
            </div>

            {/* FUCHSIA / PURPLE */}
            <div className={`${baseCard} bg-[#0e1117] bg-gradient-to-br from-purple-500/25 to-transparent border border-purple-500/20 hover:border-purple-500/50 hover:shadow-[0_8px_30px_rgba(168,85,247,0.2)]`}>
              <div className="flex justify-between items-start mb-4">
                <TrendingUp className="w-5 h-5 text-purple-400" />
                <span className="text-[10px] font-medium text-purple-400 bg-purple-400/10 border border-purple-400/30 px-2 py-0.5 rounded-md">{stats.avgRR.change}</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white leading-none mb-1">{stats.avgRR.value}</h3>
                <p className="text-xs text-purple-100/50 font-medium">Avg RR</p>
              </div>
            </div>

            {/* ORANGE */}
            <div className={`${baseCard} bg-[#0e1117] bg-gradient-to-br from-orange-500/25 to-transparent border border-orange-500/20 hover:border-orange-500/50 hover:shadow-[0_8px_30px_rgba(249,115,22,0.2)]`}>
              <div className="flex justify-between items-start mb-4">
                <Flame className="w-5 h-5 text-orange-400" />
                <span className="text-[10px] font-medium text-emerald-400 bg-emerald-400/10 border border-emerald-400/30 px-2 py-0.5 rounded-md">{stats.winStreak.subtext}</span>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-white leading-none mb-1">{stats.winStreak.value}</h3>
                <p className="text-xs text-orange-100/50 font-medium">Win Streak</p>
              </div>
            </div>

          </div>

          <div className="grid grid-cols-3 gap-5 mb-6">
            <div className="col-span-2"><EquityCurve /></div>
            <div className="col-span-1"><TradingCalendar /></div>
          </div>

          <div className="grid grid-cols-3 gap-5 pb-10">
            <div className="col-span-2"><RecentTrades /></div>
            <div className="col-span-1"><WinLossChart /></div>
          </div>
        </>
      )}

      {isModalOpen && <TradeModal onClose={() => setIsModalOpen(false)} />}
      
    </div>
  );
}