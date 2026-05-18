import { supabase } from "../lib/supabase";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000/api";

const getAuthHeaders = async () => {
  const { data: { session } } = await supabase.auth.getSession();
  return {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${session?.access_token}`,
  };
};

// ---------------------------------------------------------
// CORE CRUD ENGINES
// ---------------------------------------------------------

export const addTrade = async (tradeData) => {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/trades`, { 
    method: "POST", 
    headers, 
    body: JSON.stringify(tradeData) 
  });
  if (!res.ok) throw new Error("Failed to save trade");
  return await res.json();
};

export const updateTrade = async (ticket, tradeData) => {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/trades/${ticket}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(tradeData)
  });
  if (!res.ok) throw new Error("Failed to update trade");
  return await res.json();
};

export const getPlaybooks = async () => {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/playbooks`, { headers });
  if (!res.ok) throw new Error("Failed to fetch playbooks");
  return await res.json();
};

export const addPlaybook = async (playbookData) => {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/playbooks`, { 
    method: "POST", 
    headers, 
    body: JSON.stringify(playbookData) 
  });
  if (!res.ok) throw new Error("Failed to add playbook");
  return await res.json();
};

export const updatePlaybook = async (id, playbookData) => {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/playbooks/${id}`, { 
    method: "PUT", 
    headers, 
    body: JSON.stringify(playbookData) 
  });
  if (!res.ok) throw new Error("Failed to update playbook");
  return await res.json();
};

export const deletePlaybook = async (id) => {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/playbooks/${id}`, { 
    method: "DELETE", 
    headers 
  });
  if (!res.ok) throw new Error("Failed to delete playbook");
  return true;
};

// ---------------------------------------------------------
// DATA CRUNCHING & MATH ENGINES
// ---------------------------------------------------------

export const getJournalTrades = async () => {
  const headers = await getAuthHeaders();
  
  const [tradesRes, playbooksRes] = await Promise.all([
    fetch(`${API_URL}/trades`, { headers }),
    fetch(`${API_URL}/playbooks`, { headers })
  ]);

  if (!tradesRes.ok) throw new Error("Failed to fetch trades");
  
  const data = await tradesRes.json();
  const playbooks = playbooksRes.ok ? await playbooksRes.json() : [];

  const playbookMap = playbooks.reduce((acc, pb) => {
    acc[pb.id] = pb.name;
    return acc;
  }, {});

  return data.map(t => {
    const rawProfit = parseFloat(t.profit) || 0;
    return {
      id: t.ticket,
      date: new Date(t.time).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }),
      symbol: t.symbol,
      side: t.direction,
      setup: playbookMap[t.setup_id] || "No Setup",
      emotion: t.emotion || "Neutral",
      entry: t.entry_price || "",
      exit: t.exit_price || "",
      rr: t.rr || "0R",
      pnl: `${rawProfit >= 0 ? '+' : '-'}$${Math.abs(rawProfit).toFixed(2)}`,
      rawProfit: rawProfit,
      rawDate: new Date(t.time),
      preTrade: t.pre_trade || "",
      postTrade: t.post_trade || "",
      lessons: t.lessons || "",
      rating: t.rating || 5,
      mistakes: t.mistakes || []
    };
  });
};

export const getRecentTrades = async () => {
  const trades = await getJournalTrades();
  return trades.slice(0, 5).map(t => ({
    ...t,
    isWin: t.rawProfit >= 0
  }));
};

export const getDashboardStats = async () => {
  const trades = await getJournalTrades();
  
  if (trades.length === 0) {
    return {
      winRate: { value: "0%", change: "-", isPositive: true },
      profitFactor: { value: "0.0", change: "-", isPositive: true },
      totalPnL: { value: "$0.00", change: "-", isPositive: true },
      avgRR: { value: "0R", change: "-", isPositive: true },
      winStreak: { value: "0", subtext: "-" }
    };
  }

  let wins = 0, grossProfit = 0, grossLoss = 0, totalPnL = 0;

  trades.forEach(t => {
    const pnl = t.rawProfit;
    totalPnL += pnl;
    if (pnl > 0) { wins++; grossProfit += pnl; }
    else if (pnl < 0) { grossLoss += Math.abs(pnl); }
  });

  const winRate = ((wins / trades.length) * 100).toFixed(1);
  const profitFactor = grossLoss === 0 ? grossProfit.toFixed(2) : (grossProfit / grossLoss).toFixed(2);

  return {
    winRate: { value: `${winRate}%`, change: "Real Data", isPositive: true },
    profitFactor: { value: profitFactor, change: "Real Data", isPositive: true },
    totalPnL: { value: `${totalPnL >= 0 ? '+' : '-'}$${Math.abs(totalPnL).toFixed(2)}`, change: "Real Data", isPositive: totalPnL >= 0 },
    avgRR: { value: "-", change: "Real Data", isPositive: true },
    winStreak: { value: "-", subtext: "-" }
  };
};

export const getEquityData = async () => {
  const trades = await getJournalTrades();
  if (trades.length === 0) return [];

  const sortedTrades = [...trades].sort((a, b) => a.rawDate - b.rawDate);
  
  let balance = 10000; 
  const curve = [{ date: "Start", value: balance }];

  sortedTrades.forEach(t => {
    balance += t.rawProfit;
    curve.push({
      date: t.rawDate.toLocaleDateString(undefined, { month: '2-digit', day: '2-digit' }),
      value: parseFloat(balance.toFixed(2))
    });
  });
  return curve;
};

export const getWinLossData = async () => {
  const trades = await getJournalTrades();
  if (trades.length === 0) return { chart: [], summary: { wins: 0, losses: 0 } };

  let wins = 0, losses = 0;
  const symbolMap = {};

  trades.forEach(t => {
    if (t.rawProfit >= 0) wins++; else losses++;
    if (!symbolMap[t.symbol]) symbolMap[t.symbol] = 0;
    symbolMap[t.symbol] += t.rawProfit;
  });

  const chart = Object.keys(symbolMap).map(sym => ({
    symbol: sym,
    value: parseFloat(symbolMap[sym].toFixed(2))
  }));

  return { chart, summary: { wins, losses } };
};

export const getAnalyticsData = async () => {
  const trades = await getJournalTrades();
  if (trades.length === 0) {
    return { setupPerformance: [], sessionPerformance: [], psychology: [], mistakes: [], winRates: [], directionBias: [] };
  }

  const setupStats = {};
  let longCount = 0, shortCount = 0;

  trades.forEach(t => {
    if (t.side === 'Long') longCount++;
    if (t.side === 'Short') shortCount++;

    if (!setupStats[t.setup]) setupStats[t.setup] = { profit: 0, wins: 0, total: 0 };
    setupStats[t.setup].total += 1;
    setupStats[t.setup].profit += t.rawProfit;
    if (t.rawProfit >= 0) setupStats[t.setup].wins += 1;
  });

  const setupPerformance = Object.keys(setupStats).map(s => ({
    name: s,
    profit: parseFloat(setupStats[s].profit.toFixed(2))
  }));

  const winRates = Object.keys(setupStats).map(s => ({
    name: s,
    rate: parseFloat(((setupStats[s].wins / setupStats[s].total) * 100).toFixed(1)),
    trades: setupStats[s].total
  }));

  const totalDirection = longCount + shortCount;
  const directionBias = [
    { name: 'Long', value: totalDirection ? Math.round((longCount / totalDirection) * 100) : 0 },
    { name: 'Short', value: totalDirection ? Math.round((shortCount / totalDirection) * 100) : 0 }
  ];

  return {
    setupPerformance,
    winRates,
    directionBias,
    sessionPerformance: [], 
    psychology: [],         
    mistakes: []            
  };
};