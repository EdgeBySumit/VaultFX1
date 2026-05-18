import { useJournalTrades } from "../hooks/useTrades";

export default function TradingCalendar() {
  // --- V2 REACT QUERY SERVER STATE ---
  const { data: trades = [], isLoading } = useJournalTrades();

  // --- DYNAMIC CALENDAR MATH ENGINE ---
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Determine starting day of the month (0 = Sun, 6 = Sat) and total days
  const firstDay = new Date(currentYear, currentMonth, 1).getDay(); 
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();

  // Process trades to aggregate Daily P&L
  const dailyPnL = {};
  let bestDayPnL = 0;
  let worstDayPnL = 0;

  if (trades.length > 0) {
    trades.forEach(t => {
      const tDate = new Date(t.rawDate);
      if (tDate.getFullYear() === currentYear && tDate.getMonth() === currentMonth) {
        const dayNum = tDate.getDate();
        if (!dailyPnL[dayNum]) dailyPnL[dayNum] = 0;
        dailyPnL[dayNum] += t.rawProfit;
      }
    });

    // Find the highest and lowest P&L days
    Object.values(dailyPnL).forEach(pnl => {
      if (pnl > bestDayPnL) bestDayPnL = pnl;
      if (pnl < worstDayPnL) worstDayPnL = pnl;
    });
  }

  // Formatting Helper
  const formatCurrency = (val) => {
    if (val === 0) return "$0.00";
    return `${val > 0 ? '+' : '-'}$${Math.abs(val).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  };

  // Generate the actual grid arrays
  const blanks = Array.from({ length: firstDay }, (_, i) => i);
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    const pnl = dailyPnL[day];
    let status = 'empty';
    if (pnl !== undefined) {
      status = pnl >= 0 ? 'win' : 'loss';
    }
    return { day, status, pnl };
  });

  return (
    <div className="bg-[#0e1117] border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),0_8px_20px_-4px_rgba(0,0,0,0.5)] rounded-2xl p-7 h-[460px] 2xl:h-[520px] flex flex-col justify-between relative overflow-hidden">
      
      {/* LOADING OVERLAY */}
      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-[#0e1117]/80 backdrop-blur-[2px]">
          <div className="w-8 h-8 border-4 border-vault-purple/30 border-t-vault-purple rounded-full animate-spin mb-3"></div>
          <div className="text-gray-500 text-xs animate-pulse font-medium">Syncing Calendar...</div>
        </div>
      )}

      <div className={isLoading ? "opacity-30 transition-opacity" : "opacity-100 transition-opacity duration-500"}>
        <h2 className="text-lg font-bold text-white mb-1">Trading Calendar</h2>
        <p className="text-xs text-gray-500 mb-6">{monthName}</p>
        
        {/* Days of the week header */}
        <div className="grid grid-cols-7 gap-3 mb-3 text-center text-xs font-medium text-gray-600">
          <div>S</div><div>M</div><div>T</div><div>W</div><div>T</div><div>F</div><div>S</div>
        </div>

        {/* The Calendar Grid */}
        <div className="grid grid-cols-7 gap-2.5 text-center">
          {/* Offset the start of the month dynamically */}
          {blanks.map((blank) => (
            <div key={`blank-${blank}`} />
          ))}
          
          {days.map((d, i) => (
            <div 
              key={i} 
              title={d.pnl !== undefined ? `P&L: ${formatCurrency(d.pnl)}` : "No trades"}
              className={`w-full aspect-square flex items-center justify-center rounded-xl text-xs font-semibold cursor-pointer transition-transform hover:scale-110
                ${d.status === 'win' ? 'bg-[#1a3529] text-[#4ade80]' : 
                  d.status === 'loss' ? 'bg-[#3f1d24] text-[#f87171]' : 
                  'bg-[#191d26] text-gray-500 hover:bg-[#232833]'}`
              }
            >
              {d.day}
            </div>
          ))}
        </div>
      </div>

      {/* Best/Worst Day Summary */}
      <div className={`flex justify-between items-end mt-4 pt-4 border-t border-white/5 ${isLoading ? 'opacity-30' : 'opacity-100'}`}>
        <div>
          <p className="text-xs text-gray-500 mb-1">Best day</p>
          <p className={`text-sm font-bold ${bestDayPnL > 0 ? 'text-[#4ade80]' : 'text-gray-500'}`}>
            {bestDayPnL > 0 ? formatCurrency(bestDayPnL) : "$0.00"}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-gray-500 mb-1">Worst day</p>
          <p className={`text-sm font-bold ${worstDayPnL < 0 ? 'text-[#f87171]' : 'text-gray-500'}`}>
            {worstDayPnL < 0 ? formatCurrency(worstDayPnL) : "$0.00"}
          </p>
        </div>
      </div>

    </div>
  );
}