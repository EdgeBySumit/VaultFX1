import { useState, useRef, useCallback } from "react";
import { Plus, Trash2, Image as ImageIcon, BarChart2, UploadCloud, X, LayoutTemplate, Edit3, Maximize2 } from "lucide-react";
import PlaybookAnalytics from "./PlaybookAnalytics";
import { usePlaybooks, useAddPlaybook, useUpdatePlaybook, useDeletePlaybook } from "../hooks/usePlaybooks";
import { useJournalTrades } from "../hooks/useTrades";

export default function Playbook() {
  // --- V2 REACT QUERY SERVER STATE ---
  const { data: setups = [], isLoading: isLoadingSetups } = usePlaybooks();
  const { data: allTrades = [], isLoading: isLoadingTrades } = useJournalTrades();
  
  const { mutateAsync: addSetup } = useAddPlaybook();
  const { mutateAsync: updateSetup } = useUpdatePlaybook();
  const { mutateAsync: removeSetup } = useDeletePlaybook();

  // --- LOCAL UI STATE ---
  const [isSaving, setIsSaving] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("add"); 
  const [activeSetup, setActiveSetup] = useState({ name: "", rules: "", image: null });
  const [previewImage, setPreviewImage] = useState(null); 
  const [isDragging, setIsDragging] = useState(false);
  const [activeAnalyticsSetup, setActiveAnalyticsSetup] = useState(null);
  
  const fileInputRef = useRef(null);

  const isLoading = isLoadingSetups || isLoadingTrades;

  // --- REAL DATA MATH ENGINE ---
  const getSetupStats = (setupName) => {
    const setupTrades = allTrades.filter(t => t.setup === setupName);
    
    // ZERO STATE: No trades yet
    if (setupTrades.length === 0) {
      return { 
        winRate: "0%", trades: 0, rr: "0R", isProfitable: null, netPnl: "$0.00", profitFactor: "0.0", 
        chartData: [], tradesList: [],
        bias: { long: { trades: 0, pnl: "$0.00", winRate: "0%" }, short: { trades: 0, pnl: "$0.00", winRate: "0%" } }, 
        sessions: { asian: { pnl: "$0.00", winRate: "0%", trades: 0, volume: "0%" }, london: { pnl: "$0.00", winRate: "0%", trades: 0, volume: "0%" }, newYork: { pnl: "$0.00", winRate: "0%", trades: 0, volume: "0%" } }, 
        detailedStats: [
          { label: "Total P&L", value: "$0.00", isCurrency: true },
          { label: "Average winning trade", value: "$0.00", isCurrency: true },
          { label: "Average losing trade", value: "$0.00", isCurrency: true, isLoss: true },
          { label: "Total number of trades", value: "0", isCurrency: false },
          { label: "Winning trades", value: "0", isCurrency: false },
          { label: "Losing trades", value: "0", isCurrency: false },
          { label: "Largest profit", value: "$0.00", isCurrency: true },
          { label: "Largest loss", value: "$0.00", isCurrency: true, isLoss: true }
        ] 
      };
    }

    let wins = 0, grossProfit = 0, grossLoss = 0, totalPnl = 0;
    let longTrades = 0, longWins = 0, longPnl = 0;
    let shortTrades = 0, shortWins = 0, shortPnl = 0;
    let chartData = [];
    
    let maxWin = 0, maxLoss = 0;

    setupTrades.sort((a, b) => a.rawDate - b.rawDate).forEach((t, index) => {
      const pnl = t.rawProfit;
      totalPnl += pnl;
      chartData.push({ trade: (index + 1).toString(), cumulative: parseFloat(totalPnl.toFixed(2)) });

      if (pnl > 0) { 
        wins++; grossProfit += pnl; 
        if (pnl > maxWin) maxWin = pnl;
      } else if (pnl < 0) { 
        grossLoss += Math.abs(pnl); 
        if (pnl < maxLoss) maxLoss = pnl;
      }
      
      if (t.side === 'Long') { longTrades++; longPnl += pnl; if (pnl > 0) longWins++; }
      if (t.side === 'Short') { shortTrades++; shortPnl += pnl; if (pnl > 0) shortWins++; }
    });

    const winRate = ((wins / setupTrades.length) * 100).toFixed(1);
    const profitFactor = grossLoss === 0 ? grossProfit.toFixed(2) : (grossProfit / grossLoss).toFixed(2);
    const losses = setupTrades.length - wins;
    const avgWin = wins > 0 ? (grossProfit / wins).toFixed(2) : "0.00";
    const avgLoss = losses > 0 ? (grossLoss / losses).toFixed(2) : "0.00";
    
    return { 
      winRate: `${winRate}%`, trades: setupTrades.length, rr: "-", isProfitable: totalPnl > 0, 
      netPnl: `${totalPnl >= 0 ? '+' : '-'}$${Math.abs(totalPnl).toFixed(2)}`, profitFactor: profitFactor,
      chartData: chartData, tradesList: setupTrades, 
      bias: { 
        long: { trades: longTrades, pnl: `${longPnl >= 0 ? '+' : '-'}$${Math.abs(longPnl).toFixed(2)}`, winRate: longTrades ? `${((longWins/longTrades)*100).toFixed(0)}%` : "0%" }, 
        short: { trades: shortTrades, pnl: `${shortPnl >= 0 ? '+' : '-'}$${Math.abs(shortPnl).toFixed(2)}`, winRate: shortTrades ? `${((shortWins/shortTrades)*100).toFixed(0)}%` : "0%" } 
      },
      sessions: { asian: { pnl: "$0.00", winRate: "0%", trades: 0, volume: "0%" }, london: { pnl: "$0.00", winRate: "0%", trades: 0, volume: "0%" }, newYork: { pnl: "$0.00", winRate: "0%", trades: 0, volume: "0%" } },
      detailedStats: [
        { label: "Total P&L", value: `${totalPnl >= 0 ? '+' : '-'}$${Math.abs(totalPnl).toFixed(2)}`, isCurrency: true, isLoss: totalPnl < 0 },
        { label: "Average winning trade", value: `+$${avgWin}`, isCurrency: true },
        { label: "Average losing trade", value: `-$${avgLoss}`, isCurrency: true, isLoss: true },
        { label: "Total number of trades", value: setupTrades.length.toString(), isCurrency: false },
        { label: "Winning trades", value: wins.toString(), isCurrency: false },
        { label: "Losing trades", value: losses.toString(), isCurrency: false },
        { label: "Largest profit", value: `+$${maxWin.toFixed(2)}`, isCurrency: true },
        { label: "Largest loss", value: `-$${Math.abs(maxLoss).toFixed(2)}`, isCurrency: true, isLoss: true }
      ]
    };
  };

  // --- HANDLERS ---
  const handleImageUpload = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader(); reader.readAsDataURL(file);
    reader.onload = (e) => {
      const img = new Image(); img.src = e.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas"); const ctx = canvas.getContext("2d");
        const MAX_WIDTH = 1200; let w = img.width; let h = img.height;
        if (w > MAX_WIDTH) { h = Math.round((h * MAX_WIDTH) / w); w = MAX_WIDTH; }
        canvas.width = w; canvas.height = h; ctx.drawImage(img, 0, 0, w, h);
        setActiveSetup(prev => ({ ...prev, image: canvas.toDataURL("image/jpeg", 0.7) }));
      };
    };
  };
  
  const handleDrop = useCallback((e) => { e.preventDefault(); setIsDragging(false); if (e.dataTransfer.files[0]) handleImageUpload(e.dataTransfer.files[0]); }, []);
  const openAddModal = () => { setModalMode("add"); setActiveSetup({ name: "", rules: "", image: null }); setIsModalOpen(true); };
  const openEditModal = (setup) => { setModalMode("edit"); setActiveSetup(setup); setIsModalOpen(true); };
  
  const handleSaveSetup = async (e) => {
    e.preventDefault(); 
    if (!activeSetup.name) return;
    
    setIsSaving(true);
    try {
      if (modalMode === "add") {
        await addSetup(activeSetup);
      } else {
        await updateSetup({ id: activeSetup.id, playbookData: activeSetup });
        if (activeAnalyticsSetup && activeAnalyticsSetup.id === activeSetup.id) {
          setActiveAnalyticsSetup(activeSetup);
        }
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Failed to save setup:", error);
    } finally {
      setIsSaving(false);
    }
  };
  
  const deleteSetup = async (id) => {
    if (window.confirm("Are you sure you want to delete this setup?")) {
      await removeSetup(id);
    }
  };

  return (
    <div className="w-full h-full relative">
      
      {/* 1. COMPONENT ROUTER */}
      {activeAnalyticsSetup ? (
        <PlaybookAnalytics 
          setup={activeAnalyticsSetup}
          onBack={() => setActiveAnalyticsSetup(null)}
          onEdit={() => openEditModal(activeAnalyticsSetup)}
          onImageClick={setPreviewImage}
          getSetupStats={getSetupStats}
        />
      ) : (
        <div className="w-full h-full flex flex-col relative pb-10 animate-in fade-in duration-300">
          <header className="flex justify-between items-end mb-8 shrink-0">
            <div>
              <h1 className="text-3xl font-bold text-white tracking-wide">Strategy Playbook</h1>
              <p className="text-gray-400 text-sm mt-1">Document your A+ setups and define your exact rules.</p>
            </div>
            <button onClick={openAddModal} className="bg-indigo-500 hover:bg-indigo-600 text-white px-5 py-2.5 rounded-full font-medium text-sm transition-colors flex items-center gap-2 shadow-[0_0_20px_rgba(99,102,241,0.3)]">
              <Plus className="w-4 h-4" /> Add Setup
            </button>
          </header>

          <div className="flex-1 overflow-y-auto custom-scrollbar pr-2">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <div className="flex flex-col items-center gap-3">
                  <div className="w-8 h-8 border-4 border-vault-purple/30 border-t-vault-purple rounded-full animate-spin"></div>
                  <div className="text-gray-500 text-sm animate-pulse font-medium">Decrypting Vault...</div>
                </div>
              </div>
            ) : setups.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-500 border border-dashed border-white/10 rounded-2xl bg-white/[0.02]">
                <LayoutTemplate className="w-10 h-10 mb-3 opacity-20" />
                <p>Your Playbook is empty. Add your first A+ setup.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {setups.map((setup) => {
                  const stats = getSetupStats(setup.name); 
                  return (
                    <div key={setup.id} className="bg-[#0e1117] border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05),0_8px_20px_-4px_rgba(0,0,0,0.5)] rounded-2xl overflow-hidden flex flex-col group hover:-translate-y-1 transition-all duration-300 hover:border-indigo-500/30 hover:shadow-[0_8px_30px_rgba(99,102,241,0.15)]">
                      <div className="h-40 w-full bg-[#050609] relative overflow-hidden cursor-pointer shrink-0" onClick={() => setup.image && setPreviewImage(setup.image)}>
                        {setup.image ? (
                          <><img src={setup.image} alt={setup.name} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" /><div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px]"><Maximize2 className="w-6 h-6 text-white drop-shadow-lg transform scale-90 group-hover:scale-100 transition-all" /></div></>
                        ) : (<div className="flex items-center justify-center w-full h-full text-gray-600"><ImageIcon className="w-8 h-8 opacity-20" /></div>)}
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0e1117] via-transparent to-transparent opacity-90 pointer-events-none"></div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 px-5 py-3 bg-[#0a0d14] border-y border-white/5 shrink-0">
                        <div className="flex flex-col"><span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Win Rate</span><span className={`text-sm font-bold ${stats.isProfitable === true ? 'text-emerald-400' : stats.isProfitable === false ? 'text-red-400' : 'text-gray-400'}`}>{stats.winRate}</span></div>
                        <div className="flex flex-col border-l border-white/5 pl-3"><span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Trades</span><span className="text-sm font-bold text-white">{stats.trades}</span></div>
                        <div className="flex flex-col border-l border-white/5 pl-3"><span className="text-[9px] text-gray-500 uppercase font-bold tracking-wider">Avg RR</span><span className="text-sm font-bold text-indigo-400">{stats.rr}</span></div>
                      </div>
                      <div className="p-5 flex-1 flex flex-col"><h3 className="text-lg font-bold text-white mb-2 tracking-wide">{setup.name}</h3><div className="text-xs text-gray-400 whitespace-pre-wrap flex-1 font-medium leading-relaxed line-clamp-3">{setup.rules}</div></div>
                      <div className="px-5 py-3 border-t border-white/5 bg-[#050609] flex justify-between items-center shrink-0">
                        <button onClick={() => setActiveAnalyticsSetup(setup)} className="flex items-center gap-2 text-xs font-bold text-indigo-400 hover:text-white transition-colors bg-indigo-500/10 hover:bg-indigo-500/20 px-3 py-1.5 rounded-lg border border-indigo-500/20"><BarChart2 className="w-3.5 h-3.5" /> View Analytics</button>
                        <div className="flex items-center gap-1">
                          <button onClick={() => openEditModal(setup)} className="p-1.5 text-gray-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-md transition-colors"><Edit3 className="w-4 h-4" /></button>
                          <button onClick={() => deleteSetup(setup.id)} className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-500/10 rounded-md transition-colors"><Trash2 className="w-4 h-4" /></button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. GLOBAL MODALS */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 p-4" onClick={() => setIsModalOpen(false)}>
          <div className="bg-[#0e1117] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.05)] rounded-2xl w-full max-w-lg flex flex-col" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-5 border-b border-white/5 bg-[#050609] rounded-t-2xl"><h2 className="text-lg font-bold text-white">{modalMode === "add" ? "Create New Setup" : "Edit Setup"}</h2><button onClick={() => setIsModalOpen(false)} className="p-1.5 bg-white/5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors"><X className="w-4 h-4" /></button></div>
            <form onSubmit={handleSaveSetup} className="p-6 flex flex-col gap-5">
              <div><label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Setup Name</label><input type="text" value={activeSetup.name} onChange={(e) => setActiveSetup({...activeSetup, name: e.target.value})} placeholder="e.g. Silver Bullet, CRT..." className="w-full bg-[#13161c] border border-white/5 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-indigo-500/50 transition-colors placeholder:text-gray-600" required /></div>
              <div><label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Rules & Confluences</label><textarea value={activeSetup.rules} onChange={(e) => setActiveSetup({...activeSetup, rules: e.target.value})} placeholder="Define the exact rules required to take this trade..." className="w-full h-32 bg-[#13161c] border border-white/5 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-indigo-500/50 transition-colors placeholder:text-gray-600 resize-none custom-scrollbar" /></div>
              <div>
                <label className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-1.5 block">Reference Chart</label>
                {!activeSetup.image ? (
                  <div onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }} onDragLeave={() => setIsDragging(false)} onDrop={handleDrop} onClick={() => fileInputRef.current?.click()} className={`w-full h-28 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 ${isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 bg-[#13161c] hover:border-white/30 hover:bg-[#1a1d24]'}`}><UploadCloud className={`w-6 h-6 mb-2 ${isDragging ? 'text-indigo-400' : 'text-gray-500'}`} /><p className="text-xs font-medium text-gray-400">Click or drag ideal setup image</p><input type="file" ref={fileInputRef} onChange={(e) => handleImageUpload(e.target.files[0])} className="hidden" accept="image/*" /></div>
                ) : (
                  <div className="relative rounded-xl overflow-hidden border border-white/10 h-32 group"><img src={activeSetup.image} alt="Preview" className="w-full h-full object-cover" /><div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm"><button type="button" onClick={() => setActiveSetup({...activeSetup, image: null})} className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-2"><Trash2 className="w-3.5 h-3.5" /> Remove Image</button></div></div>
                )}
              </div>
              <div className="flex justify-end gap-3 pt-2 mt-2">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white text-sm font-semibold rounded-xl transition-colors">Cancel</button>
                <button disabled={isSaving} type="submit" className="px-6 py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(99,102,241,0.3)]">
                  {isSaving ? "Encrypting..." : modalMode === "add" ? "Save Setup" : "Update Setup"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {previewImage && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-md p-4 animate-in fade-in duration-200" onClick={() => setPreviewImage(null)}>
          <div className="relative max-w-full max-h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}><img src={previewImage} alt="Enlarged Playbook Setup" className="max-w-full max-h-[90vh] object-contain rounded-xl border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200" /><button onClick={() => setPreviewImage(null)} className="absolute top-4 right-4 p-2.5 bg-black/50 hover:bg-red-500 border border-white/10 rounded-full text-white transition-colors backdrop-blur-md"><X className="w-5 h-5" /></button></div>
        </div>
      )}

    </div>
  );
}