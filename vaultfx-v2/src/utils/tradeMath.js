// A robust database of the world's most traded assets
export const ASSET_SPECS = {
  // --- FUTURES ---
  "ES": { type: "Futures", name: "S&P 500", tickSize: 0.25, tickValue: 12.50 },
  "NQ": { type: "Futures", name: "Nasdaq 100", tickSize: 0.25, tickValue: 5.00 },
  "YM": { type: "Futures", name: "Dow Jones", tickSize: 1.00, tickValue: 5.00 },
  "RTY": { type: "Futures", name: "Russell 2000", tickSize: 0.10, tickValue: 5.00 },
  "6E1": { type: "Futures", name: "Euro FX", tickSize: 0.00005, tickValue: 6.25 }, 
  "6B1": { type: "Futures", name: "British Pound", tickSize: 0.0001, tickValue: 6.25 },
  "GC": { type: "Futures", name: "Gold", tickSize: 0.10, tickValue: 10.00 },
  "CL": { type: "Futures", name: "Crude Oil", tickSize: 0.01, tickValue: 10.00 },
  
  // --- FOREX ---
  "EURUSD": { type: "Forex", name: "Euro / US Dollar", pipSize: 0.0001, pipValue: 10 },
  "GBPUSD": { type: "Forex", name: "Pound / US Dollar", pipSize: 0.0001, pipValue: 10 },
  "AUDUSD": { type: "Forex", name: "Aussie / US Dollar", pipSize: 0.0001, pipValue: 10 },
  "USDCAD": { type: "Forex", name: "US Dollar / Loonie", pipSize: 0.0001, pipValue: 10 },
  "USDJPY": { type: "Forex", name: "US Dollar / Yen", pipSize: 0.01, pipValue: 6.66 }, 
  "XAUUSD": { type: "Forex", name: "Gold Spot", pipSize: 0.01, pipValue: 10 },
  
  // --- CRYPTO ---
  "BTCUSD": { type: "Crypto/Stocks", name: "Bitcoin" },
  "ETHUSD": { type: "Crypto/Stocks", name: "Ethereum" },
  "SOLUSD": { type: "Crypto/Stocks", name: "Solana" },
  "XRPUSD": { type: "Crypto/Stocks", name: "Ripple" },
  
  // --- STOCKS / ETFs ---
  "SPY": { type: "Crypto/Stocks", name: "SPDR S&P 500" },
  "QQQ": { type: "Crypto/Stocks", name: "Invesco QQQ" },
  "AAPL": { type: "Crypto/Stocks", name: "Apple Inc." },
  "TSLA": { type: "Crypto/Stocks", name: "Tesla Inc." },
  
  // --- DEFAULT ---
  "DEFAULT": { type: "Crypto/Stocks", name: "Custom Asset" }
};

export function calculatePnL(symbol, side, quantity, entry, exit) {
  if (!quantity || !entry || !exit || !symbol) return 0;

  const qty = parseFloat(quantity);
  const ent = parseFloat(entry);
  const ext = parseFloat(exit);

  if (isNaN(qty) || isNaN(ent) || isNaN(ext)) return 0;

  const cleanSymbol = symbol.trim().toUpperCase();
  const specs = ASSET_SPECS[cleanSymbol] || ASSET_SPECS["DEFAULT"];
  
  let pnl = 0;
  const difference = side === "Long" ? (ext - ent) : (ent - ext);

  switch (specs.type) {
    case "Futures":
      const ticksCaptured = difference / specs.tickSize;
      pnl = ticksCaptured * specs.tickValue * qty;
      break;

    case "Forex":
      const pipsCaptured = difference / specs.pipSize;
      pnl = pipsCaptured * specs.pipValue * qty;
      break;

    case "Crypto/Stocks":
    default:
      pnl = difference * qty;
      break;
  }

  return pnl;
}