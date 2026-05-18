import { Filter, Search, ChevronDown, Check } from "lucide-react";
import { useState, useEffect, useMemo, useRef } from "react";
import { useJournalTrades } from "../hooks/useTrades";
import { usePlaybooks } from "../hooks/usePlaybooks"; // <-- NEW IMPORT PATH
import TradeModal from "./TradeModal";
import TradeDetailsModal from "./TradeDetailsModal";

export default function Journal() {
  // --- V2 REACT QUERY SERVER STATE ---
  const { data: trades = [], isLoading: isLoadingTrades } = useJournalTrades();
  const { data: setups = [] } = usePlaybooks();

  // --- LOCAL UI STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false); 
  const [selectedTrade, setSelectedTrade] = useState(null); 
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);

  // --- FILTER STATES ---
  const [selectedSides, setSelectedSides] = useState([]);
  const [selectedSetups, setSelectedSetups] = useState([]);
  const [selectedEmotions, setSelectedEmotions] = useState([]);

  // --- DOM REFS & LISTENERS ---
  const filterContainerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (filterContainerRef.current && !filterContainerRef.current.contains(event.target)) {
        setIsFilterDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // --- DERIVED DATA ---
  const availableSetups = setups.map(s => s.name);
  const availableEmotions = useMemo(() => [...new Set(trades.map(t => t.emotion))], [trades]);

  const activeFilterCount = selectedSides.length + selectedSetups.length + selectedEmotions.length;

  // --- FILTER LOGIC ---
  const toggleFilter = (type, value) => {
    if (type === 'side') {
      setSelectedSides(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
    } else if (type === 'setup') {
      setSelectedSetups(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
    } else if (type === 'emotion') {
      setSelectedEmotions(prev => prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]);
    }
  };

  const clearAllFilters = () => {
    setSelectedSides([]);
    setSelectedSetups([]);
    setSelectedEmotions([]);
    setIsFilterDropdownOpen(false);
  };

  const filteredTrades = trades.filter((trade) => {
    const matchesSearch = 
      trade.symbol.toLowerCase().includes(searchQuery.toLowerCase()) || 
      trade.setup.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesSide = selectedSides.length === 0 || selectedSides.includes(trade.side);
    const matchesSetup = selectedSetups.length === 0 || selectedSetups.includes(trade.setup);
    const matchesEmotion = selectedEmotions.length === 0 || selectedEmotions.includes(trade.emotion);

    return matchesSearch && matchesSide && matchesSetup && matchesEmotion;
  });

  // --- REUSABLE COMPONENTS ---
  const CheckboxRow = ({ label, isSelected, onClick, activeColor }) => (
    <button 
      onClick={onClick}
      className="flex items-center gap-3 w-full text-left px-3 py-2 hover:bg-white/5 rounded-lg transition-colors group"
    >
      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all duration-200 ${isSelected ? activeColor : 'border-white/20 bg-black/20 group-hover:border-white/40'}`}>
        {isSelected && <Check className="w-3 h-3 text-white" />}
      </div>
      <span className="text-sm font-medium text-gray-300 group-hover:text-white transition-colors">{label}</span>
    </button>
  );

  return (
    <div className="w-full h-full flex flex-col pb-4 relative">
      
      {/* HEADER */}
      <header className="flex justify-between items-end mb-8 shrink-0">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-wide">Trade Journal</h1>
          {!isLoadingTrades && (
            <p className="text-gray-400 text-sm mt-1">{filteredTrades.length} trades found</p>
          )}
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-[#a855f7] hover:bg-[#9333ea] text-white px-5 py-2.5 rounded-full font-medium text-sm transition-colors flex items-center gap-2 shadow-[0_0_20px_rgba(168,85,247,0.3)]"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
          New trade
        </button>
      </header>

      {/* SEARCH & FILTER BAR */}
      <div className="flex gap-4 mb-6 shrink-0 relative">
        <div className="flex-1 relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by symbol or setup..." 
            className="w-full bg-[#0e1117] border border-white/10 text-white text-sm rounded-xl pl-11 pr-4 py-3 outline-none focus:border-[#8b5cf6]/50 transition-all placeholder:text-gray-600 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)]"
          />
        </div>

        {/* REFS ATTACHED HERE */}
        <div className="relative" ref={filterContainerRef}>
          <button 
            onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
            className={`border px-5 py-3 rounded-xl font-medium text-sm transition-all flex items-center gap-2 h-full shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] ${activeFilterCount > 0 ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400' : 'bg-[#0e1117] border-white/10 text-white hover:bg-white/5'}`}
          >
            <Filter className="w-4 h-4" />
            Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
            <ChevronDown className={`w-3 h-3 ml-1 transition-transform ${isFilterDropdownOpen ? 'rotate-180' : ''}`} />
          </button>

          {isFilterDropdownOpen && (
            <div className="absolute right-0 top-full mt-3 w-[600px] bg-[#11141a] border border-white/10 rounded-2xl shadow-[0_30px_60px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.05)] z-50 flex flex-col p-6 animate-in fade-in slide-in-from-top-2 duration-200">
              
              <div className="flex justify-between items-center mb-5 pb-4 border-b border-white/5">
                <span className="font-bold text-white text-base tracking-wide">Advanced Filters</span>
                {activeFilterCount > 0 && (
                  <button onClick={clearAllFilters} className="text-xs font-semibold text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg transition-colors">
                    Clear all filters
                  </button>
                )}
              </div>

              {/* 3-COLUMN GRID */}
              <div className="grid grid-cols-3 gap-6">
                
                {/* DIRECTION */}
                <div>
                  <h3 className="px-2 text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-3">Direction</h3>
                  <CheckboxRow label="Long" isSelected={selectedSides.includes("Long")} onClick={() => toggleFilter('side', 'Long')} activeColor="bg-emerald-500 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                  <CheckboxRow label="Short" isSelected={selectedSides.includes("Short")} onClick={() => toggleFilter('side', 'Short')} activeColor="bg-emerald-500 border-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                </div>

                {/* SETUPS */}
                <div>
                  <h3 className="px-2 text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-3">Setups</h3>
                  {availableSetups.length > 0 ? availableSetups.map(setup => (
                    <CheckboxRow key={setup} label={setup} isSelected={selectedSetups.includes(setup)} onClick={() => toggleFilter('setup', setup)} activeColor="bg-indigo-500 border-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
                  )) : (
                    <div className="px-2 text-xs text-gray-500">No setups found</div>
                  )}
                </div>

                {/* EMOTIONS */}
                <div>
                  <h3 className="px-2 text-[10px] font-bold text-purple-400 uppercase tracking-widest mb-3">Emotions</h3>
                  {availableEmotions.length > 0 ? availableEmotions.map(emotion => (
                    <CheckboxRow key={emotion} label={emotion} isSelected={selectedEmotions.includes(emotion)} onClick={() => toggleFilter('emotion', emotion)} activeColor="bg-purple-500 border-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                  )) : (
                    <div className="px-2 text-xs text-gray-500">No emotions logged</div>
                  )}
                </div>

              </div>
            </div>
          )}
        </div>
      </div>

      {/* TABLE CONTAINER */}
      <div className="flex-1 min-h-0 bg-[#0e1117] border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),0_8px_20px_-4px_rgba(0,0,0,0.5)] rounded-2xl flex flex-col overflow-hidden">
        <div className="grid grid-cols-8 gap-4 px-6 py-4 border-b border-white/5 bg-[#0e1117] z-10 text-[11px] font-bold text-gray-500 uppercase tracking-widest shrink-0">
          <div>Date</div>
          <div>Symbol</div>
          <div>Side</div>
          <div>Setup</div>
          <div>Emotion</div>
          <div className="text-right">Entry</div>
          <div className="text-right">RR</div>
          <div className="text-right">P&L</div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar p-2 relative">
          {isLoadingTrades ? (
            <div className="flex items-center justify-center h-full">
              <div className="flex flex-col items-center gap-3">
                <div className="w-8 h-8 border-4 border-vault-purple/30 border-t-vault-purple rounded-full animate-spin"></div>
                <div className="text-gray-500 text-sm animate-pulse font-medium">Decrypting Vault...</div>
              </div>
            </div>
          ) : trades.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <p>Your vault is empty. Log your first trade.</p>
            </div>
          ) : filteredTrades.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <Search className="w-8 h-8 mb-2 opacity-20" />
              <p>No trades match your filters.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {filteredTrades.map((trade) => {
                const isWin = trade.pnl.includes('+');
                return (
                  <div 
                    key={trade.id} 
                    onClick={() => setSelectedTrade(trade)} 
                    className="grid grid-cols-8 gap-4 px-4 py-3 items-center rounded-xl hover:bg-white/[0.02] transition-colors text-sm border border-transparent hover:border-white/5 cursor-pointer"
                  >
                    <div className="text-gray-400 text-xs font-medium">{trade.date}</div>
                    <div className="font-bold text-white tracking-wide">{trade.symbol}</div>
                    <div>
                      <span className={`inline-block text-[11px] font-semibold px-3 py-1 rounded-full ${trade.side === 'Long' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                        {trade.side}
                      </span>
                    </div>
                    <div>
                      <span className="inline-block text-[11px] font-semibold px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400">
                        {trade.setup}
                      </span>
                    </div>
                    <div>
                      <span className="inline-block text-[11px] font-semibold px-3 py-1 rounded-full bg-white/5 text-gray-400">
                        {trade.emotion}
                      </span>
                    </div>
                    <div className="text-right text-gray-400 text-xs font-medium">{trade.entry}</div>
                    <div className="text-right text-white font-medium text-xs">{trade.rr}</div>
                    <div className={`text-right font-bold tracking-wide ${isWin ? 'text-emerald-400' : 'text-red-400'}`}>
                      {trade.pnl}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* MODALS */}
      {isModalOpen && <TradeModal onClose={() => setIsModalOpen(false)} />}
      {selectedTrade && <TradeDetailsModal trade={selectedTrade} onClose={() => setSelectedTrade(null)} />}
    </div>
  );
}