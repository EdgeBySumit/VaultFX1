import { useState } from "react";
import { ChevronLeft, ChevronRight, TrendingUp, Target, ShieldAlert, Sun, Moon, Globe, Activity, Calendar as CalendarIcon, Edit3, Maximize2, Image as ImageIcon, X } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

export default function PlaybookAnalytics({ setup, onBack, onEdit, onImageClick, getSetupStats }) {
  // Dynamically generate the current month and surrounding months
  const currentDate = new Date();
  const currentMonthStr = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const [calendarMonth, setCalendarMonth] = useState(currentMonthStr);
  const [chartTimeframe, setChartTimeframe] = useState("ALL");
  const [selectedDayInfo, setSelectedDayInfo] = useState(null);

  const availableMonths = [];
  for (let i = -5; i <= 2; i++) {
    const d = new Date(currentDate.getFullYear(), currentDate.getMonth() + i, 1);
    availableMonths.push(d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }));
  }

  const handlePrevMonth = () => {
    const idx = availableMonths.indexOf(calendarMonth);
    if (idx > 0) setCalendarMonth(availableMonths[idx - 1]);
  };
  
  const handleNextMonth = () => {
    const idx = availableMonths.indexOf(calendarMonth);
    if (idx < availableMonths.length - 1) setCalendarMonth(availableMonths[idx + 1]);
  };

  const generateCalendarDays = () => {
    const days = [];
    const [monthName, yearString] = calendarMonth.split(" ");
    const year = parseInt(yearString);
    const monthIndex = new Date(`${monthName} 1, ${year}`).getMonth();

    const firstDay = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const offset = firstDay === 0 ? 6 : firstDay - 1; // Convert Sun-Sat to Mon-Sun layout

    for (let i = 0; i < offset; i++) days.push(null);

    // Group real trades by day of the month
    const dailyPnL = {};
    const dailyTrades = {}; // NEW: Keep track of the actual trade objects per day
    const stats = getSetupStats(setup.name);
    
    if (stats.tradesList) {
      stats.tradesList.forEach(t => {
        const tDate = new Date(t.rawDate);
        if (tDate.getFullYear() === year && tDate.getMonth() === monthIndex) {
           const dayNum = tDate.getDate();
           if (!dailyPnL[dayNum]) {
             dailyPnL[dayNum] = 0;
             dailyTrades[dayNum] = [];
           }
           dailyPnL[dayNum] += t.rawProfit;
           dailyTrades[dayNum].push(t);
        }
      });
    }

    for (let i = 1; i <= daysInMonth; i++) {
      let status = "none";
      let pnlStr = "";
      if (dailyPnL[i] !== undefined) {
        status = dailyPnL[i] >= 0 ? "win" : "loss";
        pnlStr = `${dailyPnL[i] >= 0 ? '+' : '-'}$${Math.abs(dailyPnL[i]).toFixed(2)}`;
      }
      days.push({ 
        date: i, 
        status, 
        pnl: pnlStr,
        trades: dailyTrades[i] || [] // Pass the trades array into the day object
      });
    }
    return days;
  };

  const handleDayClick = (e, day) => {
    if (!day || day.status === "none") return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSelectedDayInfo({ day, x: rect.left + window.scrollX, y: rect.bottom + window.scrollY });
  };

  const stats = getSetupStats(setup.name);
  const isProfit = stats.isProfitable === true;
  const themeColor = isProfit ? '#10b981' : (stats.isProfitable === false ? '#f43f5e' : '#8b5cf6');
  
  const calendarDays = generateCalendarDays();
  const weeks = [];
  for (let i = 0; i < calendarDays.length; i += 7) weeks.push(calendarDays.slice(i, i + 7));

  return (
    <div className="w-full h-full flex flex-col relative animate-in fade-in slide-in-from-right-4 duration-300">
      
      {/* HEADER & BACK BUTTON */}
      <header className="flex justify-between items-end mb-8 shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-gray-400 hover:text-white transition-colors border border-white/5 hover:border-white/20">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-white tracking-wide">{setup.name}</h1>
            <p className="text-gray-400 text-sm mt-1">Deep dive performance metrics for this specific edge.</p>
          </div>
        </div>
        <button onClick={onEdit} className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 border border-white/5">
          <Edit3 className="w-4 h-4" /> Edit Rules
        </button>
      </header>

      <div className="flex gap-6 flex-1 min-h-0 pb-10">
        <div className="flex-1 flex flex-col gap-6 overflow-y-auto custom-scrollbar pr-4">
          
          {/* ROW 1: PRIMARY STATS */}
          <div className="grid grid-cols-4 gap-4 shrink-0">
            <div className="bg-[#0e1117] border border-white/10 rounded-2xl p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Net P&L</p>
              <p className={`text-2xl font-bold tracking-tight ${isProfit ? 'text-emerald-400' : stats.isProfitable === false ? 'text-red-400' : 'text-white'}`}>{stats.netPnl}</p>
            </div>
            <div className="bg-[#0e1117] border border-white/10 rounded-2xl p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Win Rate</p>
              <p className="text-2xl font-bold tracking-tight text-white">{stats.winRate}</p>
            </div>
            <div className="bg-[#0e1117] border border-white/10 rounded-2xl p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Total Trades</p>
              <p className="text-2xl font-bold tracking-tight text-white">{stats.trades}</p>
            </div>
            <div className="bg-[#0e1117] border border-white/10 rounded-2xl p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2">Profit Factor</p>
              <p className="text-2xl font-bold tracking-tight text-indigo-400">{stats.profitFactor}</p>
            </div>
          </div>

          {/* ROW 2: CHART */}
          <div className="bg-[#0e1117] border border-white/10 rounded-2xl p-6 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] flex flex-col shrink-0 h-[350px]">
             <div className="flex items-center justify-between mb-6">
               <div className="flex items-center gap-2">
                 <TrendingUp className={`w-4 h-4 ${isProfit ? 'text-emerald-400' : 'text-indigo-400'}`} />
                 <h2 className="text-sm font-bold text-white uppercase tracking-wider">Cumulative P&L</h2>
               </div>
               <div className="flex bg-[#13161c] border border-white/5 rounded-lg p-1">
                 {['1W', '1M', '3M', 'YTD', 'ALL'].map(t => (
                   <button key={t} onClick={() => setChartTimeframe(t)} className={`px-3 py-1 text-[11px] font-bold rounded-md transition-colors ${chartTimeframe === t ? 'bg-indigo-500/20 text-indigo-400' : 'text-gray-500 hover:text-white'}`}>{t}</button>
                 ))}
               </div>
             </div>
             
             {stats.chartData.length > 0 ? (
               <div className="flex-1 w-full">
                 <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.chartData} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={themeColor} stopOpacity={0.3}/>
                        <stop offset="95%" stopColor={themeColor} stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                    <XAxis dataKey="trade" tick={{fill: '#6b7280', fontSize: 10}} axisLine={false} tickLine={false} tickMargin={10} />
                    <YAxis tick={{fill: '#6b7280', fontSize: 10}} axisLine={false} tickLine={false} tickFormatter={(val) => `$${val}`} />
                    <Tooltip contentStyle={{ backgroundColor: '#050609', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '12px' }} itemStyle={{ color: themeColor, fontWeight: 'bold' }} formatter={(value) => [`$${value}`, 'Net P&L']} />
                    <Area type="monotone" dataKey="cumulative" stroke={themeColor} strokeWidth={3} fillOpacity={1} fill="url(#colorPnl)" />
                  </AreaChart>
                </ResponsiveContainer>
               </div>
             ) : (
               <div className="flex flex-col items-center justify-center flex-1 text-gray-600"><ShieldAlert className="w-10 h-10 mb-3 opacity-20" /><p className="text-sm">Not enough data.</p></div>
             )}
          </div>

          {/* ROW 3: BIAS & SESSIONS */}
          <div className="grid grid-cols-5 gap-6 shrink-0">
            <div className="col-span-2 bg-[#0e1117] border border-white/10 rounded-2xl p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Long vs Short</h2>
              <div className="flex flex-col gap-3">
                <div className="bg-[#13161c] border border-emerald-500/20 rounded-xl p-4 flex justify-between items-center relative overflow-hidden"><div className="absolute left-0 top-0 bottom-0 w-1 bg-emerald-500"></div><div><p className="text-white font-bold text-sm flex items-center gap-2"><TrendingUp className="w-4 h-4 text-emerald-500"/> Long</p><p className="text-xs text-gray-500 mt-1">{stats.bias.long.trades} trades</p></div><div className="text-right"><p className="text-emerald-400 font-bold text-sm">{stats.bias.long.pnl}</p><p className="text-xs text-gray-400 mt-1">{stats.bias.long.winRate} win</p></div></div>
                <div className="bg-[#13161c] border border-red-500/20 rounded-xl p-4 flex justify-between items-center relative overflow-hidden"><div className="absolute left-0 top-0 bottom-0 w-1 bg-red-500"></div><div><p className="text-white font-bold text-sm flex items-center gap-2"><TrendingUp className="w-4 h-4 text-red-500 rotate-180"/> Short</p><p className="text-xs text-gray-500 mt-1">{stats.bias.short.trades} trades</p></div><div className="text-right"><p className="text-red-400 font-bold text-sm">{stats.bias.short.pnl}</p><p className="text-xs text-gray-400 mt-1">{stats.bias.short.winRate} win</p></div></div>
              </div>
            </div>
            <div className="col-span-3 bg-[#0e1117] border border-white/10 rounded-2xl p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]">
              <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Session Performance</h2>
              <div className="grid grid-cols-3 gap-4 h-[calc(100%-32px)]">
                <div className="bg-[#13161c] border border-white/5 rounded-xl p-4 flex flex-col justify-between"><div className="flex items-center gap-2 text-yellow-500/80 mb-2"><Moon className="w-4 h-4"/><span className="text-xs font-bold uppercase">Asian</span></div><p className="text-lg font-bold text-white">{stats.sessions.asian.pnl}</p><div className="mt-3 flex justify-between text-xs text-gray-500 font-medium"><span>{stats.sessions.asian.trades} trades</span><span>{stats.sessions.asian.winRate}</span></div><div className="w-full bg-black/50 rounded-full h-1 mt-2"><div className="bg-yellow-500/50 h-1 rounded-full" style={{width: stats.sessions.asian.volume}}></div></div></div>
                <div className="bg-[#13161c] border border-white/5 rounded-xl p-4 flex flex-col justify-between"><div className="flex items-center gap-2 text-blue-400 mb-2"><Globe className="w-4 h-4"/><span className="text-xs font-bold uppercase">London</span></div><p className="text-lg font-bold text-white">{stats.sessions.london.pnl}</p><div className="mt-3 flex justify-between text-xs text-gray-500 font-medium"><span>{stats.sessions.london.trades} trades</span><span>{stats.sessions.london.winRate}</span></div><div className="w-full bg-black/50 rounded-full h-1 mt-2"><div className="bg-blue-400 h-1 rounded-full" style={{width: stats.sessions.london.volume}}></div></div></div>
                <div className="bg-[#13161c] border border-white/5 rounded-xl p-4 flex flex-col justify-between"><div className="flex items-center gap-2 text-emerald-400 mb-2"><Sun className="w-4 h-4"/><span className="text-xs font-bold uppercase">New York</span></div><p className="text-lg font-bold text-white">{stats.sessions.newYork.pnl}</p><div className="mt-3 flex justify-between text-xs text-gray-500 font-medium"><span>{stats.sessions.newYork.trades} trades</span><span>{stats.sessions.newYork.winRate}</span></div><div className="w-full bg-black/50 rounded-full h-1 mt-2"><div className="bg-emerald-400 h-1 rounded-full" style={{width: stats.sessions.newYork.volume}}></div></div></div>
              </div>
            </div>
          </div>

          {/* ROW 4: TRADING CALENDAR */}
          <div className="bg-[#0e1117] border border-white/10 rounded-2xl p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] shrink-0">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-gray-400" />
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">Trading Calendar</h2>
              </div>
              <div className="flex items-center gap-3 bg-[#13161c] border border-white/5 rounded-xl px-2 py-1">
                <button onClick={handlePrevMonth} className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white transition-colors"><ChevronLeft className="w-4 h-4" /></button>
                <span className="text-xs font-bold text-white w-24 text-center">{calendarMonth}</span>
                <button onClick={handleNextMonth} className="p-1 hover:bg-white/10 rounded text-gray-400 hover:text-white transition-colors"><ChevronRight className="w-4 h-4" /></button>
              </div>
            </div>

            {/* Header: Separated Days and Weekly */}
            <div className="flex gap-4 mb-2">
              <div className="flex-1 grid grid-cols-7 gap-2">
                {['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'].map(d => <div key={d} className="text-center text-[10px] font-bold text-gray-500">{d}</div>)}
              </div>
              <div className="w-[100px] text-center text-[10px] font-bold text-indigo-400">WEEKLY</div>
            </div>
            
            {/* Calendar Body */}
            <div className="flex flex-col gap-2">
              {weeks.map((week, weekIdx) => {
                let weeklyPnlNum = 0; let tradedDaysCount = 0;
                week.forEach(d => {
                  if (d && d.pnl) {
                    tradedDaysCount++;
                    const val = parseFloat(d.pnl.replace(/[^0-9.-]+/g, ""));
                    if (!isNaN(val)) weeklyPnlNum += val;
                  }
                });
                const isWeekProfit = weeklyPnlNum >= 0;
                const weeklyPnlStr = weeklyPnlNum === 0 ? "$0" : `${weeklyPnlNum > 0 ? '+' : '-'}$${Math.abs(weeklyPnlNum)}`;

                return (
                  <div key={weekIdx} className="flex gap-4">
                    {/* 7 Days Grid */}
                    <div className="flex-1 grid grid-cols-7 gap-2">
                      {week.map((day, dayIdx) => (
                        <div 
                          key={dayIdx} 
                          onClick={(e) => handleDayClick(e, day)}
                          className={`h-[72px] rounded-xl p-2 flex flex-col justify-between transition-colors border ${
                            !day ? 'bg-[#13161c] border-white/5 opacity-30 pointer-events-none' : 
                            day.status === 'win' ? 'bg-emerald-500/10 border-emerald-500/20 hover:border-emerald-500/50 cursor-pointer shadow-[0_0_10px_rgba(16,185,129,0.05)]' : 
                            day.status === 'loss' ? 'bg-red-500/10 border-red-500/20 hover:border-red-500/50 cursor-pointer shadow-[0_0_10px_rgba(244,63,94,0.05)]' : 
                            'bg-[#13161c] border-white/5 hover:border-white/20'
                          }`}
                        >
                          {day && (
                            <>
                              <span className="text-xs font-bold text-gray-500">{day.date}</span>
                              {day.pnl && <span className={`text-[11px] font-bold ${day.status === 'win' ? 'text-emerald-400' : 'text-red-400'}`}>{day.pnl}</span>}
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    {/* Weekly Summary Column (Indigo Theme) */}
                    <div className={`w-[100px] h-[72px] rounded-xl flex flex-col justify-center items-center text-center border ${
                      tradedDaysCount === 0 ? 'bg-[#13161c] border-white/5 opacity-50' :
                      isWeekProfit ? 'bg-indigo-500/10 border-indigo-500/30' : 'bg-red-500/10 border-red-500/30'
                    }`}>
                      <span className={`text-xs font-bold tracking-wide ${tradedDaysCount === 0 ? 'text-gray-500' : isWeekProfit ? 'text-indigo-400' : 'text-red-400'}`}>
                        {tradedDaysCount > 0 && 'WEEKLY\n'}{weeklyPnlStr}
                      </span>
                      {tradedDaysCount > 0 && (
                        <span className={`text-[9px] font-medium mt-1 ${isWeekProfit ? 'text-indigo-400/70' : 'text-red-400/70'}`}>
                          Traded Days {tradedDaysCount}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ROW 5: DETAILED STATS LIST */}
          <div className="bg-[#0e1117] border border-white/10 rounded-2xl p-5 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] shrink-0">
            <div className="flex items-center gap-2 mb-6">
              <Activity className="w-4 h-4 text-gray-400" />
              <h2 className="text-sm font-bold text-white uppercase tracking-wider">Your Stats</h2>
            </div>
            <div className="grid grid-cols-2 gap-x-12 gap-y-1">
              {stats.detailedStats.map((stat, i) => (
                <div key={i} className="flex justify-between items-center py-2.5 border-b border-white/5 last:border-0">
                  <span className="text-sm text-gray-400">{stat.label}</span>
                  <span className={`text-sm font-bold ${stat.isCurrency ? (stat.isLoss ? 'text-red-400' : 'text-emerald-400') : 'text-white'}`}>{stat.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT AREA: RULES & REFERENCE */}
        <div className="w-[320px] flex flex-col gap-4 shrink-0 pb-10">
          <div className="bg-[#0e1117] border border-white/10 rounded-2xl shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] overflow-hidden flex flex-col sticky top-0">
            <div className="h-48 w-full bg-[#050609] border-b border-white/5 relative overflow-hidden cursor-pointer shrink-0" onClick={() => setup.image && onImageClick(setup.image)}>
              {setup.image ? (
                <><img src={setup.image} alt="Reference" className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" /><div className="absolute inset-0 bg-black/30 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]"><Maximize2 className="w-6 h-6 text-white drop-shadow-lg" /></div></>
              ) : (<div className="flex items-center justify-center w-full h-full text-gray-600"><ImageIcon className="w-8 h-8 opacity-20" /><span className="text-xs mt-2 absolute bottom-4 text-gray-500">No image uploaded</span></div>)}
            </div>
            <div className="p-5 flex-1 max-h-[400px] overflow-y-auto custom-scrollbar">
              <div className="flex items-center gap-2 mb-4"><Target className="w-4 h-4 text-indigo-400" /><h3 className="text-xs font-bold text-white uppercase tracking-wider">Execution Rules</h3></div>
              <div className="text-sm text-gray-300 whitespace-pre-wrap leading-relaxed font-medium">{setup.rules || <span className="text-gray-600 italic">No rules documented yet.</span>}</div>
            </div>
          </div>
        </div>
      </div>

      {/* RENDER THE DAY TRADES POPOVER */}
      {selectedDayInfo && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setSelectedDayInfo(null)}></div>
          <div 
            className="fixed z-50 bg-[#0e1117] border border-white/10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.05)] w-64 animate-in fade-in zoom-in-95 duration-200"
            style={{ top: `${Math.min(selectedDayInfo.y + 10, window.innerHeight - 250)}px`, left: `${Math.min(selectedDayInfo.x - 100, window.innerWidth - 270)}px` }}
          >
            <div className="flex justify-between items-center p-3 border-b border-white/5 bg-[#050609] rounded-t-xl">
              <h3 className="text-xs font-bold text-white flex items-center gap-2"><CalendarIcon className="w-3.5 h-3.5 text-indigo-400" />Trades ({selectedDayInfo.day.date} {calendarMonth.split(' ')[0]})</h3>
              <button onClick={() => setSelectedDayInfo(null)} className="p-1 text-gray-500 hover:text-white transition-colors bg-white/5 rounded-md"><X className="w-3.5 h-3.5" /></button>
            </div>
            
            <div className="p-4 flex flex-col max-h-[250px] overflow-y-auto custom-scrollbar bg-[#0e1117] rounded-b-xl gap-2">
              {selectedDayInfo.day.trades && selectedDayInfo.day.trades.length > 0 ? (
                selectedDayInfo.day.trades.map((trade, idx) => {
                  const tradeTime = new Date(trade.rawDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
                  return (
                    <div key={idx} className="w-full flex justify-between items-center p-2.5 bg-[#13161c] border border-white/5 rounded-lg hover:border-white/10 cursor-pointer transition-colors">
                      <div className="flex flex-col">
                        <span className="text-[11px] font-bold text-white tracking-wide">{trade.symbol}</span>
                        <span className="text-[9px] text-gray-500 mt-0.5">{tradeTime}</span>
                      </div>
                      <span className={`text-xs font-bold ${trade.rawProfit >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {trade.pnl}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="text-xs text-gray-500 text-center py-2">No specific trades found.</div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}