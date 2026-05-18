import { useState, useRef, useEffect } from "react";
import { X, Calendar as CalendarIcon, ChevronLeft, ChevronRight, ChevronUp, ChevronDown, Clock, Check, Calculator } from "lucide-react";
import { calculatePnL } from "../utils/tradeMath";
import { usePlaybooks } from "../hooks/usePlaybooks";
import { useAddTrade } from "../hooks/useTrades";

// ==============================================================================
// 1. CUSTOM SELECT DROPDOWN (Sleek, Scrollable, Aesthetic)
// ==============================================================================
const CustomSelect = ({ label, options, value, onChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative flex-1" ref={dropdownRef}>
      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">{label}</label>
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full bg-[#13161c] border hover:bg-[#1a1d24] text-sm rounded-xl px-4 py-3 outline-none transition-colors flex justify-between items-center ${isOpen ? 'border-[#3b82f6] text-white' : 'border-white/5 text-gray-300 hover:border-white/20'}`}
      >
        <span className={value ? "text-white font-medium" : "text-gray-500"}>
          {value || placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180 text-[#3b82f6]' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 z-[100] w-full mt-2 bg-[#1a1d24] border border-white/10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.9)] max-h-48 overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-top-2 duration-200">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => { onChange(opt); setIsOpen(false); }}
              className={`w-full text-left px-4 py-3 text-sm hover:bg-white/5 transition-colors flex justify-between items-center ${value === opt ? 'text-[#3b82f6] font-bold bg-[#3b82f6]/10' : 'text-gray-300'}`}
            >
              {opt}
              {value === opt && <Check className="w-4 h-4 text-[#3b82f6]" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ==============================================================================
// 2. REUSABLE 2-STEP DATE & TIME PICKER (Now beautifully COMPACT to prevent cut-offs)
// ==============================================================================
const DateTimePicker = ({ label, value, onChange, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState("date"); 
  const [tempDate, setTempDate] = useState("");
  
  // Time States
  const [hour, setHour] = useState(5);
  const [minute, setMinute] = useState(14);
  const [ampm, setAmpm] = useState("PM");

  const containerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
        setTimeout(() => setView("date"), 200);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDateSelect = (dateNum) => {
    setTempDate(`May ${dateNum}, 2026`);
    setView("time");
  };

  const handleTimeConfirm = () => {
    const formatMin = minute.toString().padStart(2, '0');
    const formatHour = hour.toString().padStart(2, '0');
    onChange(`${tempDate} ${formatHour}:${formatMin} ${ampm}`);
    setIsOpen(false);
    setTimeout(() => setView("date"), 200);
  };

  const days = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
  const dates = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="relative flex-1" ref={containerRef}>
      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">{label}</label>
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full bg-[#13161c] border hover:bg-[#1a1d24] text-sm rounded-xl px-4 py-3 outline-none transition-colors flex items-center gap-3 ${isOpen ? 'border-[#3b82f6] text-white' : 'border-white/5 text-gray-300 hover:border-white/20'}`}
      >
        <CalendarIcon className={`w-4 h-4 ${isOpen ? 'text-[#3b82f6]' : 'text-gray-400'}`} />
        <span className={value ? "text-white font-medium" : "text-gray-500"}>{value || placeholder}</span>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-2 bg-[#151921] border border-white/10 rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.95)] p-4 w-[280px] z-[100] overflow-hidden">
          
          {/* ================= DATE VIEW ================= */}
          {view === "date" && (
            <div className="animate-in slide-in-from-top-2 fade-in duration-200">
              <div className="flex gap-1.5 mb-4">
                <button type="button" className="flex-1 bg-white/5 hover:bg-white/10 text-[11px] font-semibold py-1.5 rounded-lg transition-colors text-gray-300">Now</button>
                <button type="button" className="flex-1 bg-white/5 hover:bg-white/10 text-[11px] font-semibold py-1.5 rounded-lg transition-colors text-gray-300">Yesterday</button>
                <button type="button" onClick={() => {onChange(""); setIsOpen(false);}} className="flex-1 bg-white/5 hover:bg-white/10 text-[11px] font-semibold py-1.5 rounded-lg transition-colors text-gray-300">Clear</button>
              </div>

              <div className="flex items-center justify-between mb-4 px-1">
                <button type="button" className="text-gray-400 hover:text-white transition-colors p-1 hover:bg-white/10 rounded"><ChevronLeft className="w-4 h-4" /></button>
                <span className="text-sm font-bold text-white tracking-wide">May 2026</span>
                <button type="button" className="text-gray-400 hover:text-white transition-colors p-1 hover:bg-white/10 rounded"><ChevronRight className="w-4 h-4" /></button>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-1.5">
                {days.map(day => <div key={day} className="text-center text-[9px] font-bold text-gray-500">{day}</div>)}
              </div>

              <div className="grid grid-cols-7 gap-y-1 gap-x-0.5">
                <div className="p-1"></div><div className="p-1"></div><div className="p-1"></div><div className="p-1"></div><div className="p-1"></div>
                {dates.map((date) => {
                  const isSelected = value.includes(`May ${date},`);
                  return (
                    <button 
                      key={date} type="button"
                      onClick={() => handleDateSelect(date)}
                      className={`w-7 h-7 mx-auto rounded-full flex items-center justify-center text-[11px] font-bold transition-all ${isSelected ? 'bg-[#3b82f6] text-white shadow-[0_0_12px_rgba(59,130,246,0.5)]' : 'text-gray-300 hover:bg-white/10 hover:text-white'}`}
                    >
                      {date}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= TIME VIEW ================= */}
          {view === "time" && (
            <div className="animate-in slide-in-from-right-4 fade-in duration-200">
              <div className="flex items-center gap-3 mb-5 pb-3 border-b border-white/5">
                <button type="button" onClick={() => setView("date")} className="p-1 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-bold text-white"><CalendarIcon className="w-3 h-3 inline mr-1.5 text-gray-500 relative -top-[1px]"/>{tempDate}</span>
              </div>

              <div className="flex justify-center mb-4">
                <span className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                  <Clock className="w-3 h-3" /> Set Time
                </span>
              </div>

              <div className="flex items-center justify-center gap-3 mb-6">
                <div className="flex flex-col items-center gap-1.5">
                  <button type="button" onClick={() => setHour(h => h === 12 ? 1 : h + 1)} className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"><ChevronUp className="w-4 h-4" /></button>
                  <span className="text-2xl font-black text-white w-10 text-center">{hour.toString().padStart(2, '0')}</span>
                  <button type="button" onClick={() => setHour(h => h === 1 ? 12 : h - 1)} className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"><ChevronDown className="w-4 h-4" /></button>
                </div>
                
                <span className="text-xl font-black text-gray-600 pb-1">:</span>
                
                <div className="flex flex-col items-center gap-1.5">
                  <button type="button" onClick={() => setMinute(m => m === 59 ? 0 : m + 1)} className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"><ChevronUp className="w-4 h-4" /></button>
                  <span className="text-2xl font-black text-white w-10 text-center">{minute.toString().padStart(2, '0')}</span>
                  <button type="button" onClick={() => setMinute(m => m === 0 ? 59 : m - 1)} className="p-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-colors"><ChevronDown className="w-4 h-4" /></button>
                </div>
                
                <button type="button" onClick={() => setAmpm(a => a === "AM" ? "PM" : "AM")} className="ml-3 bg-[#13161c] border border-white/10 px-3 py-2 rounded-xl text-xs font-bold text-gray-300 hover:text-white hover:border-white/30 transition-all shadow-inner">
                  {ampm}
                </button>
              </div>

              <button type="button" onClick={handleTimeConfirm} className="w-full bg-[#3b82f6] hover:bg-[#2563eb] text-white font-bold py-2.5 rounded-xl flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(59,130,246,0.4)] transition-all text-sm">
                <Check className="w-4 h-4" /> Done
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ==============================================================================
// 3. LOG NEW TRADE MODAL
// ==============================================================================
export default function TradeModal({ onClose }) {
  // 1. V2 React Query Hooks
  const { data: setups = [] } = usePlaybooks();
  const { mutateAsync: addTradeMutation, isPending: isSubmitting } = useAddTrade();

  // 2. Local State
  const [side, setSide] = useState("Long");
  const [symbol, setSymbol] = useState("");
  const [quantity, setQuantity] = useState("");
  const [entryPrice, setEntryPrice] = useState("");
  const [exitPrice, setExitPrice] = useState("");
  const [setup, setSetup] = useState("");
  const [rr, setRr] = useState("");
  const [entryDate, setEntryDate] = useState("");
  const [exitDate, setExitDate] = useState("");

  // 3. Dynamic Lists
  const availableSymbols = ["XAU/USD", "EUR/USD", "GBP/USD", "USD/JPY", "BTC/USD", "ETH/USD", "NAS100", "US30"];
  const availableSetups = setups.map(s => s.name);

  // Auto-calculate P&L instantly using your tradeMath logic
  const estimatedPnl = calculatePnL(symbol, side, quantity, entryPrice, exitPrice);
  const pnlString = estimatedPnl === 0 ? "$0.00" : `${estimatedPnl > 0 ? '+' : '-'}$${Math.abs(estimatedPnl).toFixed(2)}`;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!symbol || !entryPrice) return;
    
    // Find the actual Playbook ID based on the text name the user selected
    const selectedSetupObj = setups.find(s => s.name === setup);
    const setup_id = selectedSetupObj ? selectedSetupObj.id : null;
    
    // Convert your custom UI date into a Supabase-friendly ISO timestamp
    let formattedTime = new Date().toISOString();
    if (entryDate) {
      const parsedDate = new Date(entryDate);
      if (!isNaN(parsedDate.getTime())) {
        formattedTime = parsedDate.toISOString();
      }
    }
    
    const newTrade = {
      symbol: symbol,
      direction: side,
      setup_id: setup_id, 
      entry_price: parseFloat(entryPrice),
      exit_price: exitPrice ? parseFloat(exitPrice) : null,
      quantity: parseFloat(quantity),
      profit: estimatedPnl.toFixed(2),
      rr: rr || "0",
      time: formattedTime
    };

    try {
      await addTradeMutation(newTrade);
      // Success! React query invalidates cache automatically. Just close the modal.
      onClose();
    } catch (error) {
      console.error("Failed to add trade:", error);
      alert("Failed to encrypt trade to Vault. Please check your backend terminal for errors.");
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 overflow-y-auto custom-scrollbar p-4"
      onClick={onClose}
    >
      <div 
        className="bg-[#0e1117] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.05)] rounded-2xl w-full max-w-[500px] flex flex-col relative my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        
        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/5 bg-[#050609] rounded-t-2xl">
          <h2 className="text-lg font-bold text-white">Log New Trade</h2>
          <button onClick={onClose} className="p-1.5 bg-white/5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* FORM CONTENT */}
        <form onSubmit={handleSubmit} className="flex flex-col p-6 gap-5">
          
          {/* LONG / SHORT TOGGLE */}
          <div className="flex bg-[#13161c] border border-white/5 rounded-xl p-1 shadow-inner mb-1">
            <button 
              type="button"
              onClick={() => setSide("Long")}
              className={`flex-1 flex items-center justify-center py-2.5 rounded-lg text-sm font-bold transition-all ${side === "Long" ? 'bg-[#052e16] text-[#10b981] border border-[#10b981]/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]' : 'text-gray-500 hover:text-gray-300 hover:bg-white/5 border border-transparent'}`}
            >
              Long
            </button>
            <button 
              type="button"
              onClick={() => setSide("Short")}
              className={`flex-1 flex items-center justify-center py-2.5 rounded-lg text-sm font-bold transition-all ${side === "Short" ? 'bg-[#4c0519] text-[#f43f5e] border border-[#f43f5e]/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]' : 'text-gray-500 hover:text-gray-300 hover:bg-white/5 border border-transparent'}`}
            >
              Short
            </button>
          </div>

          {/* ROW 1: Symbol & Quantity */}
          <div className="flex gap-4 relative z-[90]">
            <CustomSelect 
              label="Symbol" 
              options={availableSymbols} 
              value={symbol} 
              onChange={setSymbol} 
              placeholder="Select Pair..." 
            />
            <div className="flex-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Qty / Lots / Contracts</label>
              <input type="number" step="0.01" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="e.g. 2.5" className="w-full bg-[#13161c] border border-white/5 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-[#3b82f6]/50 transition-colors placeholder:text-gray-600" required />
            </div>
          </div>

          {/* ROW 2: Entry & Exit Price */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Entry Price</label>
              <input type="number" step="0.00001" value={entryPrice} onChange={(e) => setEntryPrice(e.target.value)} placeholder="0.00" className="w-full bg-[#13161c] border border-white/5 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-[#3b82f6]/50 transition-colors placeholder:text-gray-600" required />
            </div>
            <div className="flex-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Exit Price</label>
              <input type="number" step="0.00001" value={exitPrice} onChange={(e) => setExitPrice(e.target.value)} placeholder="0.00" className="w-full bg-[#13161c] border border-white/5 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-[#3b82f6]/50 transition-colors placeholder:text-gray-600" />
            </div>
          </div>

          {/* ROW 3: Setup & Risk/Reward */}
          <div className="flex gap-4 relative z-[80]">
            <CustomSelect 
              label="Setup" 
              options={availableSetups} 
              value={setup} 
              onChange={setSetup} 
              placeholder="Select Setup..." 
            />
            <div className="flex-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Risk : Reward</label>
              <input type="text" value={rr} onChange={(e) => setRr(e.target.value)} placeholder="e.g. 2.5" className="w-full bg-[#13161c] border border-white/5 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-[#3b82f6]/50 transition-colors placeholder:text-gray-600" />
            </div>
          </div>

          {/* ROW 4: Custom Date Pickers */}
          <div className="flex gap-4 relative z-[70]">
            <DateTimePicker label="Entry Date" value={entryDate} onChange={setEntryDate} placeholder="Select date..." />
            <DateTimePicker label="Exit Date" value={exitDate} onChange={setExitDate} placeholder="Select date..." />
          </div>

          {/* ROW 5: Estimated P&L Box */}
          <div className="flex items-center justify-between bg-[#13161c] border border-white/5 rounded-xl p-4 mt-2 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)]">
            <div className="flex items-center gap-3">
              <div className="p-1.5 bg-[#3b82f6]/20 rounded-md">
                <Calculator className="w-4 h-4 text-[#3b82f6]" />
              </div>
              <span className="text-sm font-medium text-gray-300">Estimated P&L</span>
            </div>
            <span className={`text-lg font-bold ${estimatedPnl > 0 ? 'text-emerald-400' : estimatedPnl < 0 ? 'text-red-400' : 'text-white'}`}>
              {pnlString}
            </span>
          </div>

          {/* FOOTER ACTIONS */}
          <div className="flex justify-between items-center pt-2 mt-2">
            <button type="button" onClick={onClose} className="px-6 py-3 bg-transparent hover:bg-white/5 text-gray-400 hover:text-white text-sm font-semibold rounded-xl transition-colors">
              Cancel
            </button>
            <button disabled={isSubmitting} type="submit" className="px-8 py-3 bg-[#3b82f6] hover:bg-[#2563eb] disabled:bg-[#3b82f6]/50 disabled:cursor-not-allowed text-white text-sm font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(59,130,246,0.4)]">
              {isSubmitting ? "Encrypting..." : "Save Trade"}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}