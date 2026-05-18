import { ArrowRight, BarChart2, Zap, BrainCircuit, Activity, CheckCircle2, BookOpen } from "lucide-react";
import logo from '../assets/vaultfx-logo.png';

export default function Landing({ onLoginClick, onSignupClick }) {
  return (
    <div className="min-h-screen bg-[#050609] text-white font-sans selection:bg-indigo-500/30 overflow-x-hidden">
      
      {/* ================= NAVBAR ================= */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[#050609]/60 backdrop-blur-md border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 select-none">
            <img src={logo} alt="VaultFX" className="h-6 w-auto" />
            <span className="text-lg font-bold tracking-wide">VaultFX</span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
          </div>

          <div className="flex items-center gap-4 text-sm font-medium">
            <button onClick={onLoginClick} className="text-gray-300 hover:text-white transition-colors">
              Login
            </button>
            <button onClick={onSignupClick} className="bg-white text-black px-4 py-2 rounded-full hover:bg-gray-200 transition-colors">
              Get Started
            </button>
          </div>
        </div>
      </nav>

      {/* ================= HERO SECTION ================= */}
      <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-6 flex flex-col items-center text-center">
        {/* Abstract Glowing Backgrounds */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-indigo-600/20 blur-[120px] rounded-[100%] pointer-events-none"></div>
        
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-8 backdrop-blur-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse"></span>
          <span className="text-[10px] font-bold text-gray-300 tracking-wider uppercase">VaultFX is Live</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 max-w-4xl animate-in fade-in slide-in-from-bottom-5 duration-700">
          Stop Guessing. <br className="hidden md:block" />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Start Trading Smarter.</span>
        </h1>
        
        <p className="text-lg text-gray-400 max-w-2xl mb-10 animate-in fade-in slide-in-from-bottom-6 duration-700 delay-100">
          Sync your trades, journal every setup, backtest ideas, and let AI analyze your blind spots. The only journal built to make you profitable.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-4 animate-in fade-in slide-in-from-bottom-7 duration-700 delay-200">
          <button onClick={onSignupClick} className="px-8 py-3.5 bg-white text-black font-bold rounded-full hover:scale-105 transition-transform flex items-center gap-2">
            Start Journaling for Free <ArrowRight className="w-4 h-4" />
          </button>
          <button className="px-8 py-3.5 bg-white/5 border border-white/10 text-white font-medium rounded-full hover:bg-white/10 transition-colors">
            View Live Demo
          </button>
        </div>

        {/* Dashboard Mockup - Floating over the hero */}
        <div className="relative w-full max-w-6xl mx-auto mt-20 md:mt-32 rounded-2xl md:rounded-3xl border border-white/10 shadow-[0_0_100px_rgba(99,102,241,0.15)] overflow-hidden bg-[#0e1117] aspect-[16/9] animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-300">
          <div className="absolute inset-0 flex items-center justify-center text-gray-600 font-medium">
             {/* You will replace this text with your actual <img src="/dashboard-dark.png" /> once you take a screenshot of your new V2 dashboard! */}
             [ V2 Dashboard Screenshot Goes Here ]
          </div>
        </div>
      </section>

      {/* ================= BENTO GRID FEATURES ================= */}
      <section id="features" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Everything you need to find your edge.</h2>
          <p className="text-gray-400">Built by traders, for traders. No unnecessary fluff.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 auto-rows-[300px]">
          
          {/* Card 1: MT5 Sync (Wide) */}
          <div className="md:col-span-2 bg-[#0e1117] border border-white/5 rounded-3xl p-8 relative overflow-hidden group hover:border-white/10 transition-colors">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <Zap className="w-8 h-8 text-indigo-400 mb-6" />
            <h3 className="text-2xl font-bold mb-2">Real-Time Sync</h3>
            <p className="text-gray-400 max-w-md">Connect your MT4/MT5 accounts. Your trades import automatically the second you close them. No more manual entry.</p>
          </div>

          {/* Card 2: AI Reports (Tall) */}
          <div className="md:col-span-1 md:row-span-2 bg-[#0e1117] border border-white/5 rounded-3xl p-8 relative overflow-hidden group hover:border-white/10 transition-colors">
             <div className="absolute inset-0 bg-gradient-to-b from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
             <BrainCircuit className="w-8 h-8 text-purple-400 mb-6" />
             <h3 className="text-2xl font-bold mb-2">AI Trade Reports</h3>
             <p className="text-gray-400 mb-8">Our AI analyzes your entire history to detect blind spots, revenge trading patterns, and optimal execution windows.</p>
             <div className="w-full h-48 bg-[#13161c] rounded-xl border border-white/5 flex items-center justify-center">
                <span className="text-xs text-gray-600">[ AI Graphic ]</span>
             </div>
          </div>

          {/* Card 3: Deep Journaling */}
          <div className="md:col-span-1 bg-[#0e1117] border border-white/5 rounded-3xl p-8 relative overflow-hidden group hover:border-white/10 transition-colors">
            <div className="absolute inset-0 bg-gradient-to-tr from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <BookOpen className="w-8 h-8 text-emerald-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Deep Journaling</h3>
            <p className="text-sm text-gray-400">Tag setups, track emotions, and attach chart screenshots to every single trade.</p>
          </div>

          {/* Card 4: Analytics */}
          <div className="md:col-span-1 bg-[#0e1117] border border-white/5 rounded-3xl p-8 relative overflow-hidden group hover:border-white/10 transition-colors">
            <div className="absolute inset-0 bg-gradient-to-tl from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <BarChart2 className="w-8 h-8 text-blue-400 mb-4" />
            <h3 className="text-xl font-bold mb-2">Advanced Analytics</h3>
            <p className="text-sm text-gray-400">Interactive equity curves, win/loss heatmaps, and session-by-session breakdowns.</p>
          </div>

        </div>
      </section>

      {/* ================= PRICING ================= */}
      <section id="pricing" className="py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Simple, transparent pricing.</h2>
          <p className="text-gray-400">Start for free, upgrade when you need to scale.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {/* Free Tier */}
          <div className="bg-[#0e1117] border border-white/5 rounded-3xl p-8 flex flex-col">
            <h3 className="text-xl font-bold text-gray-300 mb-2">Free</h3>
            <div className="text-4xl font-bold mb-6">$0<span className="text-lg text-gray-500 font-normal">/mo</span></div>
            <ul className="flex flex-col gap-4 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-gray-300"><CheckCircle2 className="w-4 h-4 text-gray-500" /> 15 trades per month</li>
              <li className="flex items-center gap-3 text-sm text-gray-300"><CheckCircle2 className="w-4 h-4 text-gray-500" /> Manual trade entry</li>
              <li className="flex items-center gap-3 text-sm text-gray-300"><CheckCircle2 className="w-4 h-4 text-gray-500" /> Basic analytics</li>
            </ul>
            <button onClick={onSignupClick} className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full font-medium transition-colors">Start Free</button>
          </div>

          {/* Pro Tier (Highlighted) */}
          <div className="bg-[#13161c] border border-indigo-500/30 shadow-[0_0_40px_rgba(99,102,241,0.1)] rounded-3xl p-8 flex flex-col relative scale-105 z-10">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-indigo-500 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">Most Popular</div>
            <h3 className="text-xl font-bold text-indigo-400 mb-2">Pro</h3>
            <div className="text-4xl font-bold mb-6">$19<span className="text-lg text-gray-500 font-normal">/mo</span></div>
            <ul className="flex flex-col gap-4 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-gray-100"><CheckCircle2 className="w-4 h-4 text-indigo-400" /> Unlimited trades</li>
              <li className="flex items-center gap-3 text-sm text-gray-100"><CheckCircle2 className="w-4 h-4 text-indigo-400" /> MT4/MT5 Auto-Sync</li>
              <li className="flex items-center gap-3 text-sm text-gray-100"><CheckCircle2 className="w-4 h-4 text-indigo-400" /> AI Trade Reports</li>
              <li className="flex items-center gap-3 text-sm text-gray-100"><CheckCircle2 className="w-4 h-4 text-indigo-400" /> Full analytics suite</li>
            </ul>
            <button onClick={onSignupClick} className="w-full py-3 bg-white text-black hover:bg-gray-200 rounded-full font-bold transition-colors">Get Pro</button>
          </div>

          {/* Elite Tier */}
          <div className="bg-[#0e1117] border border-white/5 rounded-3xl p-8 flex flex-col">
            <h3 className="text-xl font-bold text-gray-300 mb-2">Elite</h3>
            <div className="text-4xl font-bold mb-6">$39<span className="text-lg text-gray-500 font-normal">/mo</span></div>
            <ul className="flex flex-col gap-4 mb-8 flex-1">
              <li className="flex items-center gap-3 text-sm text-gray-300"><CheckCircle2 className="w-4 h-4 text-gray-500" /> Everything in Pro</li>
              <li className="flex items-center gap-3 text-sm text-gray-300"><CheckCircle2 className="w-4 h-4 text-gray-500" /> Unlimited API syncs</li>
              <li className="flex items-center gap-3 text-sm text-gray-300"><CheckCircle2 className="w-4 h-4 text-gray-500" /> Advanced Backtesting Engine</li>
            </ul>
            <button onClick={onSignupClick} className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-full font-medium transition-colors">Go Elite</button>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-white/5 py-12 px-6 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2 opacity-50">
            <img src={logo} alt="VaultFX" className="h-5 w-auto grayscale" />
            <span className="font-bold tracking-wide">VaultFX</span>
          </div>
          <div className="text-sm text-gray-600">
            &copy; {new Date().getFullYear()} VaultFX. Built for Traders.
          </div>
          <div className="flex gap-6 text-sm text-gray-500">
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
          </div>
        </div>
      </footer>

    </div>
  );
}