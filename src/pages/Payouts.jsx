import React from 'react';
// FIXED: Path changed from '../components/PayoutHistory' to './PayoutHistory' 
// because they are in the same folder.
import PayoutHistory from './PayoutHistory'; 
import { Landmark, ShieldCheck, Zap, ArrowRightLeft } from 'lucide-react';

const Payouts = () => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Payouts</h1>
          <p className="text-slate-500 text-sm font-medium">Manage your settlements and track fund transfers.</p>
        </div>
        <div className="flex items-center gap-2 bg-indigo-50 text-indigo-600 px-4 py-2 rounded-xl border border-indigo-100">
           <Zap size={16} className="fill-current" />
           <span className="text-[10px] font-black uppercase tracking-widest">Automatic Settlement</span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Sidebar: Payout Configuration */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white shadow-2xl shadow-slate-200 relative overflow-hidden group">
            <div className="relative z-10">
              <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] mb-6">Settlement Method</h3>
              <div className="flex items-center gap-4 mb-8">
                <div className="p-3 bg-white/10 rounded-2xl backdrop-blur-md border border-white/10">
                  <Landmark size={24} className="text-indigo-400" />
                </div>
                <div>
                  <p className="font-bold text-lg leading-tight">Bank Transfer</p>
                  <p className="text-indigo-300 text-xs font-medium italic">Instant Processing</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">Payout Frequency</p>
                  <p className="text-sm font-bold flex items-center gap-2">
                    <ArrowRightLeft size={14} className="text-indigo-400" /> 
                    On-Demand
                  </p>
                </div>
              </div>
            </div>
            
            {/* Background design element */}
            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-all duration-500"></div>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm border-l-4 border-l-emerald-500">
            <div className="flex gap-4 items-start">
              <ShieldCheck className="text-emerald-600 shrink-0" size={24} />
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-1">Security Guarantee</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-medium">
                  Your funds are protected. Transfers typically arrive within <span className="text-slate-900 font-bold">24 hours</span> to your verified account.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Content: The Payout History Component */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm overflow-hidden">
             <PayoutHistory />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payouts;