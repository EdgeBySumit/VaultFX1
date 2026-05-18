import { useState, useEffect } from "react";
import { Routes, Route, Navigate, NavLink, Outlet, useNavigate } from "react-router-dom";
import { supabase } from "./lib/supabase";
import { 
  LayoutDashboard, 
  BookOpen, 
  BarChart2, 
  Bookmark, 
  CreditCard, 
  LogOut, 
  Settings, 
  HelpCircle,
  Sparkles
} from "lucide-react";

// --- BRAND ASSET ---
import logo from './assets/vaultfx-logo.png';

// Components
import Landing from "./components/Landing";
import Dashboard from "./components/Dashboard";
import Journal from "./components/Journal";
import Analytics from "./components/Analytics";
import Playbook from "./components/Playbook"; 
import SettingsModal from "./components/SettingsModal";
import Login from "./components/Login"; 
import Signup from "./components/Signup"; 

// --- MAIN LAYOUT COMPONENT ---
const MainLayout = ({ session }) => {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const navigate = useNavigate();

  // Extract user details dynamically from Supabase session
  const userEmail = session?.user?.email || "";
  const userName = session?.user?.user_metadata?.full_name || userEmail.split('@')[0] || "Trader";
  const userInitials = userName.substring(0, 2).toUpperCase();

  // --- STYLING CLASSES ---
  const activeNavClass = "flex items-center gap-3 px-3 py-2.5 w-full rounded-xl bg-gradient-to-r from-indigo-500/10 to-transparent border border-indigo-500/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] text-white transition-all duration-200";
  const inactiveNavClass = "flex items-center gap-3 px-3 py-2.5 w-full rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-colors border border-transparent duration-200";

  const handleSignOut = async (e) => {
    e.stopPropagation();
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="flex h-screen bg-[#0a0d14] text-white font-sans overflow-hidden selection:bg-indigo-500/30">
      
      {/* ================= SIDEBAR ================= */}
      <aside className="w-[260px] bg-[#050609] border-r border-white/5 flex flex-col h-full shrink-0 z-20">
        
        {/* TOP SECTION: Primary App Navigation */}
        <div className="flex flex-col">
          
          {/* BRAND LOGO INJECTION */}
          <div className="flex items-center gap-3 px-6 py-8 select-none">
            <img 
              src={logo} 
              alt="VaultFX Logo" 
              className="h-9 w-auto drop-shadow-[0_0_15px_rgba(139,92,246,0.2)]" 
            />
            {/* If your PNG already includes the text "VaultFX", delete the span below */}
            <span className="text-xl font-bold tracking-wide">VaultFX</span>
          </div>

          <nav className="flex flex-col gap-1.5 px-4">
            <NavLink to="/dashboard" className={({ isActive }) => isActive ? activeNavClass : inactiveNavClass}>
              <LayoutDashboard className="w-5 h-5" />
              <span className="font-medium text-sm">Dashboard</span>
            </NavLink>

            <NavLink to="/journal" className={({ isActive }) => isActive ? activeNavClass : inactiveNavClass}>
              <BookOpen className="w-5 h-5" />
              <span className="font-medium text-sm">Journal</span>
            </NavLink>

            <NavLink to="/analytics" className={({ isActive }) => isActive ? activeNavClass : inactiveNavClass}>
              <BarChart2 className="w-5 h-5" />
              <span className="font-medium text-sm">Analytics</span>
            </NavLink>

            <NavLink to="/playbook" className={({ isActive }) => isActive ? activeNavClass : inactiveNavClass}>
              <Bookmark className="w-5 h-5" />
              <span className="font-medium text-sm">Playbook</span>
            </NavLink>
          </nav>
        </div>

        {/* ================= BOTTOM SECTION: Premium SaaS Order ================= */}
        <div className="mt-auto p-4 flex flex-col gap-2">
          
          <button 
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center gap-3 px-3 py-2 w-full rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-200"
          >
            <Settings className="w-4 h-4" />
            <span className="font-medium text-sm">Settings</span>
          </button>

          <button className="flex items-center gap-3 px-3 py-2 w-full rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-200">
            <HelpCircle className="w-4 h-4" />
            <span className="font-medium text-sm">Help & Support</span>
          </button>

          <NavLink 
            to="/pricing"
            className={({ isActive }) => `flex items-center gap-3 px-3 py-2 w-full rounded-xl transition-all duration-200 border border-transparent ${
              isActive 
                ? "bg-indigo-500/10 text-indigo-400 shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] border-indigo-500/20" 
                : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >
            <CreditCard className="w-4 h-4" />
            <span className="font-medium text-sm">Pricing & Plans</span>
          </NavLink>

          <div className="border-t border-white/5 my-2 h-px w-full" />

          <div className="bg-[#11141a] border border-white/5 rounded-xl p-4 shadow-[inset_0_1px_1px_rgba(255,255,255,0.02)] hover:bg-[#151921] transition-colors duration-300">
            <p className="text-xs text-gray-400 mb-1">Plan Status</p>
            <p className="text-sm font-semibold mb-3 flex justify-between items-center">
              Free Tier <span className="text-gray-500 font-normal">12/20 trades</span>
            </p>
            <div className="w-full bg-black/50 rounded-full h-1.5 mb-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-[#8b5cf6] to-[#3b82f6] h-1.5 rounded-full transition-all duration-1000" 
                style={{ width: '60%' }}
              ></div>
            </div>
            <NavLink to="/pricing" className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors flex items-center gap-1 w-max">
              Upgrade to Pro <Sparkles className="w-3 h-3" />
            </NavLink>
          </div>

          {/* DYNAMIC PROFILE BUTTON */}
          <div 
            onClick={() => setIsSettingsOpen(true)}
            className="flex items-center justify-between px-2 py-2 cursor-pointer hover:bg-white/5 rounded-xl transition-all group duration-200"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-sm font-bold shadow-lg border border-white/10 group-hover:scale-105 transition-transform">
                {userInitials}
              </div>
              <div className="max-w-[120px] overflow-hidden">
                <p className="text-sm font-medium leading-none text-gray-200 group-hover:text-white transition-colors truncate">
                  {userName}
                </p>
                <p className="text-xs text-gray-500 mt-1 truncate">{userEmail}</p>
              </div>
            </div>
            <div 
              onClick={handleSignOut}
              className="p-2 hover:bg-red-500/10 rounded-lg group/logout transition-colors"
            >
              <LogOut className="w-4 h-4 text-gray-500 group-hover/logout:text-red-400 transition-colors" />
            </div>
          </div>
          
        </div>
      </aside>

      {/* ================= MAIN CONTENT AREA ================= */}
      <main className="flex-1 bg-[#0a0d14] overflow-y-auto relative p-6 lg:p-10 scroll-smooth">
        <div className="max-w-[1300px] mx-auto w-full h-full">
          <div className="animate-in fade-in slide-in-from-bottom-2 duration-500">
            <Outlet />
          </div>
        </div>
      </main>

      {/* RENDER THE SETTINGS MODAL */}
      {isSettingsOpen && (
        <SettingsModal onClose={() => setIsSettingsOpen(false)} />
      )}

    </div>
  );
};

// --- APP ENTRY COMPONENT ---
export default function App() {
  const [session, setSession] = useState(null);
  const [currentView, setCurrentView] = useState('landing');
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setIsCheckingAuth(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-[#050609] flex flex-col items-center justify-center gap-4">
        <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
        <p className="text-indigo-400 text-sm font-medium animate-pulse">Initializing Vault...</p>
      </div>
    );
  }

  if (!session) {
    if (currentView === 'login') {
      return <Login onSwitch={() => setCurrentView('signup')} />;
    }
    if (currentView === 'signup') {
      return <Signup onSwitch={() => setCurrentView('login')} />;
    }
    // Default to Landing Page for unauthenticated users
    return <Landing 
             onLoginClick={() => setCurrentView('login')} 
             onSignupClick={() => setCurrentView('signup')} 
           />;
  }

  return (
    <Routes>
      <Route element={<MainLayout session={session} />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/playbook" element={<Playbook />} />
        <Route path="/pricing" element={
          <div className="flex items-center justify-center h-full text-gray-500 text-xl font-medium">
            Pricing Page Content Coming Next
          </div>
        } />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  );
}