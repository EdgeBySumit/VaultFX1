import { X, User, Globe, Shield, LogOut, Info, Check, ChevronDown, Scale, Mail } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

// --- REUSABLE CUSTOM DROPDOWN COMPONENT ---
const CustomDropdown = ({ label, options, value, onChange, placeholder }) => {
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
    <div className="relative" ref={dropdownRef}>
      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">{label}</label>
      <button 
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-[#13161c] border border-white/5 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-indigo-500/50 flex justify-between items-center transition-colors hover:bg-[#1a1d24]"
      >
        <span className={value ? "text-white" : "text-gray-500"}>
          {value ? options.find(o => o.value === value)?.label : placeholder}
        </span>
        <ChevronDown className={`w-4 h-4 text-gray-500 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-2 bg-[#1a1d24] border border-white/10 rounded-xl shadow-2xl max-h-60 overflow-y-auto custom-scrollbar">
          {options.map((opt) => (
            <button
              key={opt.value}
              onClick={() => { onChange(opt.value); setIsOpen(false); }}
              className={`w-full text-left px-4 py-3 text-sm hover:bg-white/5 transition-colors flex justify-between items-center ${value === opt.value ? 'text-indigo-400 font-bold bg-indigo-500/10' : 'text-gray-300'}`}
            >
              {opt.label}
              {value === opt.value && <Check className="w-4 h-4" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default function SettingsModal({ onClose }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("rules");
  
  // --- REAL AUTH STATE ---
  const [userEmail, setUserEmail] = useState("Loading...");
  const [userName, setUserName] = useState("Trader");
  const [isSendingReset, setIsSendingReset] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserEmail(user.email);
        setUserName(user.user_metadata?.full_name || user.email.split('@')[0]);
      }
    };
    fetchUser();
  }, []);

  const userInitials = userName.substring(0, 2).toUpperCase();

  // Preferences State
  const [timezone, setTimezone] = useState("America/New_York");
  const [currency, setCurrency] = useState("USD");

  // Trading Rules State
  const [rr, setRr] = useState("1:3");
  const [sessions, setSessions] = useState(["London", "New York", "Asian"]);
  const [pairs, setPairs] = useState(["EUR/USD", "USD/CAD", "XAU/USD", "NAS100"]);

  const timezones = [
    { value: "America/New_York", label: "(UTC-05:00) Eastern Time - New York" },
    { value: "America/Chicago", label: "(UTC-06:00) Central Time - Chicago" },
    { value: "America/Los_Angeles", label: "(UTC-08:00) Pacific Time - LA" },
    { value: "Europe/London", label: "(UTC+00:00) GMT - London" },
    { value: "Europe/Berlin", label: "(UTC+01:00) Central European - Berlin" },
    { value: "Asia/Dubai", label: "(UTC+04:00) Gulf Standard - Dubai" },
    { value: "Asia/Kolkata", label: "(UTC+05:30) India Standard - Kolkata" },
    { value: "Asia/Tokyo", label: "(UTC+09:00) Japan Standard - Tokyo" },
    { value: "Australia/Sydney", label: "(UTC+10:00) AEST - Sydney" },
  ];

  const currencies = [
    { value: "USD", label: "USD ($) - US Dollar" },
    { value: "EUR", label: "EUR (€) - Euro" },
    { value: "GBP", label: "GBP (£) - British Pound" },
    { value: "JPY", label: "JPY (¥) - Japanese Yen" },
    { value: "AUD", label: "AUD ($) - Australian Dollar" },
  ];

  const availablePairs = ["EUR/USD", "GBP/USD", "USD/JPY", "AUD/USD", "USD/CAD", "NZD/USD", "USD/CHF", "EUR/GBP", "EUR/JPY", "GBP/JPY", "XAU/USD", "US30", "NAS100", "SPX500"];

  const toggleSession = (session) => {
    setSessions(prev => prev.includes(session) ? prev.filter(s => s !== session) : [...prev, session]);
  };

  const togglePair = (pair) => {
    if (pairs.includes(pair)) {
      setPairs(prev => prev.filter(p => p !== pair));
    } else if (pairs.length < 5) {
      setPairs(prev => [...prev, pair]);
    }
  };

  // --- ACTIONS ---
  const handleLogout = async () => {
    await supabase.auth.signOut();
    onClose();
    navigate('/');
  };

  const handlePasswordReset = async () => {
    setIsSendingReset(true);
    const { error } = await supabase.auth.resetPasswordForEmail(userEmail, {
      redirectTo: window.location.origin, // Sends them back to your app after resetting
    });
    
    if (error) {
      alert("Failed to send reset link: " + error.message);
    } else {
      alert("A secure reset link has been sent to your email!");
    }
    setIsSendingReset(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4" onClick={onClose}>
      
      {/* Modal Container */}
      <div className="bg-[#0e1117] border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.05)] rounded-2xl w-full max-w-4xl flex overflow-hidden h-[650px]" onClick={(e) => e.stopPropagation()}>

        {/* --- SIDEBAR --- */}
        <div className="w-56 bg-[#050609] border-r border-white/5 p-4 flex flex-col gap-2 shrink-0">
          <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-wider mb-2 px-2 mt-2">Settings</h3>
          
          <button onClick={() => setActiveTab('profile')} className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${activeTab === 'profile' ? 'bg-[#13161c] text-indigo-400' : 'text-gray-400 hover:text-white'}`}>
            <User className="w-4 h-4"/> Profile
          </button>

          <button onClick={() => setActiveTab('rules')} className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${activeTab === 'rules' ? 'bg-[#13161c] text-indigo-400' : 'text-gray-400 hover:text-white'}`}>
            <Scale className="w-4 h-4"/> Trading Rules
          </button>
          
          <button onClick={() => setActiveTab('preferences')} className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${activeTab === 'preferences' ? 'bg-[#13161c] text-indigo-400' : 'text-gray-400 hover:text-white'}`}>
            <Globe className="w-4 h-4"/> Preferences
          </button>
          
          <button onClick={() => setActiveTab('security')} className={`flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${activeTab === 'security' ? 'bg-[#13161c] text-indigo-400' : 'text-gray-400 hover:text-white'}`}>
            <Shield className="w-4 h-4"/> Security
          </button>

          {/* REAL LOGOUT BUTTON */}
          <div className="mt-auto pt-4 border-t border-white/5">
            <button onClick={handleLogout} className="flex items-center gap-3 px-3 py-2 text-sm font-semibold text-red-400 hover:text-red-300 transition-colors w-fit">
              <LogOut className="w-4 h-4"/> Logout
            </button>
          </div>
        </div>

        {/* --- MAIN CONTENT AREA --- */}
        <div className="flex-1 p-8 relative overflow-y-auto custom-scrollbar bg-[#0e1117]">
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-500 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-1.5 transition-colors z-10">
            <X className="w-4 h-4" />
          </button>

          {/* ================= TRADING RULES TAB ================= */}
          {activeTab === 'rules' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300 max-w-2xl">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-indigo-500/10 rounded-lg"><Scale className="w-6 h-6 text-indigo-400" /></div>
                <div>
                  <h2 className="text-xl font-bold text-white leading-none">Edit Trading Rules</h2>
                  <p className="text-sm text-gray-500 mt-1">Update your risk management settings</p>
                </div>
              </div>

              {/* Info Banner */}
              <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-4 flex gap-3 mb-8">
                <Info className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                <p className="text-sm text-gray-300">Trading rules can only be updated once per month to encourage discipline and consistency.</p>
              </div>
              
              <div className="grid grid-cols-2 gap-x-6 gap-y-6 mb-8">
                <div>
                  <label className="text-xs font-bold text-white mb-2 block">Max Risk Per Trade (%)</label>
                  <input type="number" defaultValue="1" className="w-full bg-[#13161c] border border-white/5 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-indigo-500/50 transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-bold text-white mb-2 block">Max Trades Per Day</label>
                  <input type="number" defaultValue="5" className="w-full bg-[#13161c] border border-white/5 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-indigo-500/50 transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-bold text-white mb-2 block">Max Daily Loss (%)</label>
                  <input type="number" defaultValue="1.5" className="w-full bg-[#13161c] border border-white/5 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-indigo-500/50 transition-colors" />
                </div>
                <div>
                  <label className="text-xs font-bold text-white mb-2 block">Max Losing Trades (consecutive)</label>
                  <input type="number" defaultValue="3" className="w-full bg-[#13161c] border border-white/5 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-indigo-500/50 transition-colors" />
                </div>
              </div>

              {/* Risk/Reward */}
              <div className="mb-8">
                <label className="text-xs font-bold text-white mb-3 block">Risk/Reward Ratio</label>
                <div className="flex flex-wrap gap-2">
                  {["1:1", "1:1.5", "1:2", "1:2.5", "1:3", "1:4", "1:5"].map(ratio => (
                    <button key={ratio} onClick={() => setRr(ratio)} className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all border ${rr === ratio ? 'bg-indigo-500 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.3)]' : 'bg-transparent border-white/10 text-gray-400 hover:border-white/30 hover:text-white'}`}>
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sessions */}
              <div className="mb-8">
                <label className="text-xs font-bold text-white mb-3 block">Preferred Trading Sessions</label>
                <div className="flex gap-3">
                  {["London", "New York", "Asian"].map(session => {
                    const isActive = sessions.includes(session);
                    return (
                      <button key={session} onClick={() => toggleSession(session)} className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition-all border ${isActive ? 'bg-indigo-500 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.3)]' : 'bg-[#13161c] border-white/5 text-gray-400 hover:border-white/20'}`}>
                        {session === "London" && <span className="text-xs">🇬🇧</span>}
                        {session === "New York" && <span className="text-xs">🇺🇸</span>}
                        {session === "Asian" && <span className="text-xs">🌏</span>}
                        {session}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pairs */}
              <div className="mb-8">
                <label className="text-xs font-bold text-white mb-3 block">Favorite Pairs (1-5)</label>
                <div className="flex flex-wrap gap-2">
                  {availablePairs.map(pair => {
                    const isActive = pairs.includes(pair);
                    const isDisabled = !isActive && pairs.length >= 5;
                    return (
                      <button 
                        key={pair} 
                        onClick={() => togglePair(pair)}
                        disabled={isDisabled}
                        className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${isActive ? 'bg-indigo-500 border-indigo-500 text-white shadow-[0_0_10px_rgba(99,102,241,0.3)]' : isDisabled ? 'bg-transparent border-white/5 text-gray-600 cursor-not-allowed' : 'bg-transparent border-white/10 text-gray-400 hover:border-white/30 hover:text-white'}`}
                      >
                        {pair}
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-gray-500 mt-3">Selected: {pairs.length}/5</p>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/5">
                <button className="px-6 py-2.5 bg-white/5 hover:bg-white/10 text-white text-sm font-semibold rounded-xl transition-colors">Cancel</button>
                <button className="px-6 py-2.5 bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] hover:opacity-90 text-white text-sm font-bold rounded-xl transition-colors shadow-[0_0_15px_rgba(139,92,246,0.3)]">Save Rules</button>
              </div>
            </div>
          )}

          {/* ================= PROFILE TAB ================= */}
          {activeTab === 'profile' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300 max-w-lg">
              <h2 className="text-xl font-bold text-white mb-6">Profile Settings</h2>
              
              <div className="flex items-center gap-5 mb-8">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-xl font-bold text-white shadow-lg border border-white/10">
                  {userInitials}
                </div>
                <div>
                  <button className="px-4 py-2 bg-[#13161c] hover:bg-[#1a1d24] text-white text-sm font-medium rounded-lg transition-colors border border-white/5">Upload Avatar</button>
                  <p className="text-[10px] text-gray-500 mt-2">JPG, GIF or PNG. Max size 2MB.</p>
                </div>
              </div>

              <div className="grid gap-5">
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Full Name</label>
                  <input type="text" defaultValue={userName} className="w-full bg-[#13161c] border border-white/5 text-white text-sm rounded-xl px-4 py-3 outline-none focus:border-indigo-500/50 transition-colors" />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1.5 block">Email Address</label>
                  <input type="email" value={userEmail} disabled className="w-full bg-[#13161c]/50 border border-white/5 text-gray-500 text-sm rounded-xl px-4 py-3 outline-none cursor-not-allowed" />
                  <p className="text-[10px] text-gray-500 mt-1.5">Contact support to change your email address.</p>
                </div>
              </div>
              
              <button className="mt-8 px-6 py-2.5 bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] hover:opacity-90 text-white text-sm font-semibold rounded-xl transition-all shadow-[0_0_20px_rgba(139,92,246,0.3)]">Save Profile</button>
            </div>
          )}

          {/* ================= PREFERENCES TAB ================= */}
          {activeTab === 'preferences' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300 max-w-lg">
              <h2 className="text-xl font-bold text-white mb-6">Trading Preferences</h2>
              
              <div className="grid gap-6">
                <CustomDropdown 
                  label="Timezone (For Analytics)" 
                  options={timezones} 
                  value={timezone} 
                  onChange={setTimezone} 
                  placeholder="Select a timezone..." 
                />
                
                <CustomDropdown 
                  label="Default Currency" 
                  options={currencies} 
                  value={currency} 
                  onChange={setCurrency} 
                  placeholder="Select a currency..." 
                />
              </div>
              
              <button className="mt-8 px-6 py-2.5 bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] hover:opacity-90 text-white text-sm font-semibold rounded-xl transition-all shadow-[0_0_20px_rgba(139,92,246,0.3)]">Save Preferences</button>
            </div>
          )}

          {/* ================= SECURITY TAB ================= */}
          {activeTab === 'security' && (
            <div className="animate-in fade-in slide-in-from-right-4 duration-300 flex flex-col h-full relative">
              <h2 className="text-xl font-bold text-white mb-6">Security</h2>
              
              {/* Perfectly aligned card box */}
              <div className="flex-1 flex flex-col pt-10">
                <div className="bg-[#13161c] border border-white/5 p-8 rounded-2xl flex flex-col items-center text-center w-full max-w-[400px]">
                  
                  {/* Dark Circular Icon Container */}
                  <div className="w-12 h-12 bg-[#1a1d24] border border-white/5 rounded-full flex items-center justify-center mb-5">
                    <Mail className="w-5 h-5 text-indigo-400" />
                  </div>
                  
                  <h3 className="text-white font-bold text-lg mb-2">Reset Password</h3>
                  <p className="text-gray-400 text-sm mb-6 leading-relaxed max-w-[280px]">
                    We will send a secure link to <br/>
                    <strong className="text-white">{userEmail}</strong> to reset your password.
                  </p>
                  
                  {/* REAL PASSWORD RESET ACTION */}
                  <button 
                    onClick={handlePasswordReset}
                    disabled={isSendingReset}
                    className="px-6 py-3.5 bg-white text-black text-sm font-bold rounded-xl hover:bg-gray-200 disabled:opacity-50 transition-colors w-full"
                  >
                    {isSendingReset ? "Sending Link..." : "Send Reset Link"}
                  </button>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}