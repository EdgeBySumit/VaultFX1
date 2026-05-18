import { useState, useRef, useCallback } from "react";
import { X, UploadCloud, Image as ImageIcon, Trash2, CheckCircle2, AlertTriangle, Star, Maximize2, Download, Edit3, Save } from "lucide-react";
import { usePlaybooks } from "../hooks/usePlaybooks";
import { useUpdateTrade } from "../hooks/useTrades";

export default function TradeDetailsModal({ trade, onClose }) {
  // --- V2 REACT QUERY HOOKS ---
  const { data: setups = [] } = usePlaybooks();
  const { mutateAsync: updateTradeMutation, isPending: isSaving } = useUpdateTrade();

  // --- LOCAL UI & FORM STATE ---
  const [editedTrade, setEditedTrade] = useState({
    symbol: trade.symbol || "UNKNOWN",
    side: trade.side || "Long",
    pnl: trade.pnl || "$0.00",
    entry: trade.entry || "0.00",
    exit: trade.exit || "0.00", 
    setup: trade.setup || "Breakout",
    rr: trade.rr || "0R",
    emotion: trade.emotion || "Neutral"
  });

  // Deep Journal State
  const [preTrade, setPreTrade] = useState(trade.preTrade || "");
  const [postTrade, setPostTrade] = useState(trade.postTrade || "");
  const [lessons, setLessons] = useState(trade.lessons || "");
  const [rating, setRating] = useState(trade.rating || 5);
  const [selectedMistakes, setSelectedMistakes] = useState(trade.mistakes || []);
  const [images, setImages] = useState([]);
  
  // UI State
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewImage, setPreviewImage] = useState(null); 
  const fileInputRef = useRef(null);

  const isProfit = editedTrade.pnl.includes('+');
  const commonMistakes = ["Moved stop loss", "Revenge trade", "Overleveraged", "No setup", "FOMO", "Skipped journal"];
  
  const availableSetups = setups.map(s => s.name);
  const availableEmotions = ["Calm", "Patient", "Confident", "Anxious", "Revenge", "FOMO", "Neutral"];

  const toggleMistake = (mistake) => {
    setSelectedMistakes(prev => 
      prev.includes(mistake) ? prev.filter(m => m !== mistake) : [...prev, mistake]
    );
  };

  const handleTradeEdit = (field, value) => {
    setEditedTrade(prev => ({ ...prev, [field]: value }));
  };

  // --- SAVE CHANGES TO BACKEND ---
  const handleSaveChanges = async () => {
    // Find the Setup ID
    let setup_id = null;
    const currentSetupName = editedTrade.setup ? editedTrade.setup.trim() : "";
    
    if (currentSetupName && currentSetupName !== "No Setup") {
      const selectedSetupObj = setups.find(s => s.name.trim() === currentSetupName);
      if (selectedSetupObj) setup_id = selectedSetupObj.id;
    }

    // Clean the PnL string safely
    const rawPnl = parseFloat(editedTrade.pnl.replace(/[^0-9.-]+/g, "")) || 0;
    const finalPnl = editedTrade.pnl.includes('-') ? -Math.abs(rawPnl) : Math.abs(rawPnl);

    const updatedData = {
      symbol: editedTrade.symbol.trim().toUpperCase(),
      direction: editedTrade.side,
      entry_price: parseFloat(editedTrade.entry) || null,
      exit_price: parseFloat(editedTrade.exit) || null,
      profit: finalPnl,
      rr: editedTrade.rr,
      setup_id: setup_id, 
      emotion: editedTrade.emotion,
      rating: parseInt(rating),
      mistakes: selectedMistakes,
      pre_trade: preTrade,
      post_trade: postTrade,
      lessons: lessons
    };

    try {
      // Use the React Query mutation
      await updateTradeMutation({ ticket: trade.id, tradeData: updatedData });
      // Close the modal seamlessly
      onClose();
    } catch (error) {
      console.error("Failed to update trade:", error);
      alert("Failed to save changes. Please check your Python terminal.");
    }
  };

  // --- NATIVE IMAGE COMPRESSOR ---
  const compressAndAddImage = (file) => {
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target.result;
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        const MAX_WIDTH = 1200;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);
        
        const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.7);
        setImages((prev) => [...prev, compressedDataUrl]);
      };
    };
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    Array.from(e.dataTransfer.files).forEach(compressAndAddImage);
  }, []);

  const removeImage = (indexToRemove) => {
    setImages(images.filter((_, index) => index !== indexToRemove));
  };

  // --- DOWNLOAD IMAGE ---
  const downloadImage = (e, src) => {
    e.stopPropagation();
    const link = document.createElement('a');
    link.href = src;
    link.download = `VaultFX-Trade-${editedTrade.symbol}-${Date.now()}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <>
      <div 
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-200 p-4 lg:p-10"
        onClick={onClose}
      >
        
        <div 
          className="bg-[#0e1117] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.05)] rounded-2xl w-full max-w-6xl flex flex-col h-full max-h-[90vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          
          {/* HEADER */}
          <div className="flex items-center justify-between px-8 py-5 border-b border-white/5 bg-[#050609] shrink-0">
            <div className="flex items-center gap-4">
              {isEditingDetails ? (
                <>
                  <input 
                    type="text" value={editedTrade.symbol} onChange={(e) => handleTradeEdit('symbol', e.target.value.toUpperCase())}
                    className="w-24 bg-[#13161c] border border-indigo-500/50 rounded-lg px-3 py-1.5 text-white font-bold outline-none"
                  />
                  <select 
                    value={editedTrade.side} onChange={(e) => handleTradeEdit('side', e.target.value)}
                    className="bg-[#13161c] border border-indigo-500/50 rounded-lg px-2 py-1.5 text-xs text-white font-bold outline-none uppercase cursor-pointer"
                  >
                    <option value="Long">Long</option>
                    <option value="Short">Short</option>
                  </select>
                  <input 
                    type="text" value={editedTrade.pnl} onChange={(e) => handleTradeEdit('pnl', e.target.value)}
                    className="w-24 bg-[#13161c] border border-indigo-500/50 rounded-lg px-3 py-1.5 text-white font-bold outline-none"
                  />
                </>
              ) : (
                <>
                  <h2 className="text-2xl font-bold text-white">{editedTrade.symbol}</h2>
                  <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${editedTrade.side === 'Long' ? 'bg-[#10b981]/10 text-[#10b981] border border-[#10b981]/20' : 'bg-[#f43f5e]/10 text-[#f43f5e] border border-[#f43f5e]/20'}`}>
                    {editedTrade.side}
                  </span>
                  <span className={`text-lg font-bold ${isProfit ? 'text-emerald-400' : 'text-red-400'}`}>
                    {editedTrade.pnl}
                  </span>
                </>
              )}
            </div>

            <div className="flex items-center gap-4">
              <button 
                onClick={() => setIsEditingDetails(!isEditingDetails)} 
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-colors border ${isEditingDetails ? 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30' : 'bg-white/5 text-gray-300 border-transparent hover:bg-white/10 hover:text-white'}`}
              >
                {isEditingDetails ? <><Save className="w-4 h-4"/> Done</> : <><Edit3 className="w-4 h-4"/> Edit Stats</>}
              </button>
              <div className="h-6 w-px bg-white/10"></div>
              <button onClick={onClose} className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-gray-400 hover:text-white transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* SCROLLABLE CONTENT */}
          <div className="flex-1 overflow-y-auto custom-scrollbar p-8">
            
            {/* STATS BAR */}
            <div className="grid grid-cols-5 gap-4 mb-8 bg-[#13161c] border border-white/5 rounded-xl p-4 transition-all">
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Entry Price</p>
                {isEditingDetails ? (
                  <input type="text" value={editedTrade.entry} onChange={(e) => handleTradeEdit('entry', e.target.value)} className="w-full bg-[#0a0d14] border border-indigo-500/50 rounded-lg px-3 py-1.5 text-sm text-white outline-none" />
                ) : (
                  <p className="text-sm font-semibold text-white">{editedTrade.entry}</p>
                )}
              </div>
              
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Exit Price</p>
                {isEditingDetails ? (
                  <input type="text" value={editedTrade.exit} onChange={(e) => handleTradeEdit('exit', e.target.value)} className="w-full bg-[#0a0d14] border border-indigo-500/50 rounded-lg px-3 py-1.5 text-sm text-white outline-none" />
                ) : (
                  <p className="text-sm font-semibold text-white">{editedTrade.exit}</p>
                )}
              </div>

              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Setup</p>
                {isEditingDetails ? (
                  <select 
                    value={editedTrade.setup} 
                    onChange={(e) => handleTradeEdit('setup', e.target.value)} 
                    className="w-full bg-[#0a0d14] border border-indigo-500/50 rounded-lg px-3 py-1.5 text-sm text-white outline-none cursor-pointer"
                  >
                    <option value="No Setup">-- No Setup --</option>
                    {availableSetups.map(setup => <option key={setup} value={setup}>{setup}</option>)}
                  </select>
                ) : (
                  <p className="text-sm font-semibold text-white">{editedTrade.setup}</p>
                )}
              </div>

              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Risk / Reward</p>
                {isEditingDetails ? (
                  <input type="text" value={editedTrade.rr} onChange={(e) => handleTradeEdit('rr', e.target.value)} className="w-full bg-[#0a0d14] border border-indigo-500/50 rounded-lg px-3 py-1.5 text-sm text-white outline-none" />
                ) : (
                  <p className="text-sm font-semibold text-white">{editedTrade.rr}</p>
                )}
              </div>

              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1">Emotion</p>
                {isEditingDetails ? (
                  <select 
                    value={editedTrade.emotion} 
                    onChange={(e) => handleTradeEdit('emotion', e.target.value)} 
                    className="w-full bg-[#0a0d14] border border-indigo-500/50 rounded-lg px-3 py-1.5 text-sm text-white outline-none cursor-pointer"
                  >
                    {availableEmotions.map(emotion => <option key={emotion} value={emotion}>{emotion}</option>)}
                  </select>
                ) : (
                  <p className="text-sm font-semibold text-white">{editedTrade.emotion}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
              
              {/* LEFT COLUMN: Text Analysis */}
              <div className="flex flex-col gap-6">
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
                    <CheckCircle2 className="w-4 h-4" /> Pre-Trade Analysis
                  </label>
                  <textarea 
                    value={preTrade} onChange={(e) => setPreTrade(e.target.value)}
                    placeholder="What did you see? Thesis, levels, risk plan..."
                    className="w-full h-32 bg-[#13161c] border border-white/5 rounded-xl p-4 text-sm text-white outline-none focus:border-indigo-500/50 transition-colors resize-none custom-scrollbar"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
                    <CheckCircle2 className="w-4 h-4" /> Post-Trade Review
                  </label>
                  <textarea 
                    value={postTrade} onChange={(e) => setPostTrade(e.target.value)}
                    placeholder="What actually happened? Execution, slippage, mistakes..."
                    className="w-full h-32 bg-[#13161c] border border-white/5 rounded-xl p-4 text-sm text-white outline-none focus:border-indigo-500/50 transition-colors resize-none custom-scrollbar"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
                    <CheckCircle2 className="w-4 h-4" /> Lessons Learned
                  </label>
                  <textarea 
                    value={lessons} onChange={(e) => setLessons(e.target.value)}
                    placeholder="Key takeaways to repeat or avoid next time..."
                    className="w-full h-24 bg-[#13161c] border border-white/5 rounded-xl p-4 text-sm text-white outline-none focus:border-indigo-500/50 transition-colors resize-none custom-scrollbar"
                  />
                </div>
              </div>

              {/* RIGHT COLUMN: Checklists, Ratings & Images */}
              <div className="flex flex-col gap-8">
                
                {/* Rating Row */}
                <div>
                  <label className="flex items-center justify-between text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
                    <span className="flex items-center gap-2"><Star className="w-4 h-4" /> Trade Rating</span>
                    <span className="text-white bg-indigo-500/20 px-2 py-0.5 rounded text-[10px]">{rating}/10</span>
                  </label>
                  <div className="relative pt-2">
                    <input 
                      type="range" min="1" max="10" step="1"
                      value={rating} onChange={(e) => setRating(e.target.value)}
                      className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                    <div className="flex justify-between w-full px-1 mt-2">
                      {[1,2,3,4,5,6,7,8,9,10].map(num => (
                        <span key={num} className={`text-[10px] font-medium ${parseInt(rating) === num ? 'text-indigo-400' : 'text-gray-500'}`}>{num}</span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Mistakes Tracker */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-red-400 uppercase tracking-wider mb-3">
                    <AlertTriangle className="w-4 h-4" /> Execution Mistakes
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {commonMistakes.map(mistake => {
                      const isActive = selectedMistakes.includes(mistake);
                      return (
                        <button
                          key={mistake} onClick={() => toggleMistake(mistake)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors border ${isActive ? 'bg-red-500/10 text-red-400 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]' : 'bg-[#13161c] text-gray-400 border-white/5 hover:border-white/20 hover:text-gray-300'}`}
                        >
                          {mistake}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Screenshots */}
                <div>
                  <label className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider mb-2">
                    <ImageIcon className="w-4 h-4" /> Screenshots
                  </label>
                  
                  {/* DRAG & DROP ZONE */}
                  <div 
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`w-full h-24 border-2 border-dashed rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all duration-200 mb-4 ${isDragging ? 'border-indigo-500 bg-indigo-500/10' : 'border-white/10 bg-[#13161c] hover:border-white/30 hover:bg-[#1a1d24]'}`}
                  >
                    <UploadCloud className={`w-6 h-6 mb-1 ${isDragging ? 'text-indigo-400' : 'text-gray-500'}`} />
                    <p className="text-xs font-medium text-white">Click or drag images here</p>
                    <input type="file" ref={fileInputRef} onChange={(e) => Array.from(e.target.files).forEach(compressAndAddImage)} className="hidden" multiple accept="image/*" />
                  </div>

                  {/* IMAGE PREVIEWS */}
                  {images.length > 0 && (
                    <div className="grid grid-cols-2 gap-4">
                      {images.map((src, index) => (
                        <div key={index} className="relative group rounded-xl overflow-hidden border border-white/10 bg-black aspect-video flex items-center justify-center cursor-pointer" onClick={() => setPreviewImage(src)}>
                          <img src={src} alt="Trade" className="object-cover w-full h-full opacity-80 group-hover:opacity-100 transition-opacity" />
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 backdrop-blur-[2px]">
                            <button className="p-2 bg-indigo-500 hover:bg-indigo-600 rounded-full text-white transform scale-90 group-hover:scale-100 transition-all shadow-lg">
                              <Maximize2 className="w-4 h-4" />
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); removeImage(index); }} className="p-2 bg-red-500 hover:bg-red-600 rounded-full text-white transform scale-90 group-hover:scale-100 transition-all shadow-lg">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

              </div>
            </div>
          </div>

          {/* FOOTER ACTIONS */}
          <div className="px-8 py-5 border-t border-white/5 bg-[#050609] flex justify-between items-center shrink-0">
            <button 
              onClick={() => {
                if (window.confirm("Are you sure you want to delete this trade? (API route requires setup)")) {
                  alert("Delete logic ready to be connected to useDeleteTrade!");
                }
              }}
              className="flex items-center gap-2 px-4 py-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg text-sm font-semibold transition-colors"
            >
              <Trash2 className="w-4 h-4" /> Delete Trade
            </button>
            <div className="flex gap-3">
              <button onClick={onClose} className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white text-sm font-semibold rounded-xl transition-colors">
                Cancel
              </button>
              <button 
                onClick={handleSaveChanges}
                disabled={isSaving}
                className="px-6 py-2.5 bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] hover:opacity-90 disabled:opacity-50 text-white text-sm font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(139,92,246,0.3)]"
              >
                {isSaving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* FULLSCREEN IMAGE LIGHTBOX */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/95 backdrop-blur-md p-4" 
          onClick={() => setPreviewImage(null)}
        >
          <div className="relative max-w-full max-h-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img src={previewImage} alt="Enlarged Trade" className="max-w-full max-h-[90vh] object-contain rounded-xl border border-white/10 shadow-2xl animate-in zoom-in-95 duration-200" />
            
            <button 
              onClick={(e) => downloadImage(e, previewImage)} 
              className="absolute top-4 right-16 p-2.5 bg-black/50 hover:bg-indigo-500 border border-white/10 rounded-full text-white transition-colors backdrop-blur-md"
              title="Download Image"
            >
              <Download className="w-5 h-5" />
            </button>

            <button 
              onClick={() => setPreviewImage(null)} 
              className="absolute top-4 right-4 p-2.5 bg-black/50 hover:bg-red-500 border border-white/10 rounded-full text-white transition-colors backdrop-blur-md"
              title="Close Preview"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}