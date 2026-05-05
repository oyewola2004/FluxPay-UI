import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, ArrowLeft, Globe, ShieldCheck } from 'lucide-react';

const ThankYou = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-[2.5rem] p-10 shadow-2xl shadow-slate-200 border border-slate-100 text-center">
        
        {/* Success Icon */}
        <div className="mb-8 flex justify-center">
          <div className="bg-emerald-50 p-6 rounded-full">
            <Heart size={48} className="text-emerald-500 fill-emerald-500/10" />
          </div>
        </div>

        {/* Messaging */}
        <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-3">You're all set!</h1>
        <p className="text-slate-500 text-sm leading-relaxed mb-10">
          Your payment has been processed and secured. A copy of your receipt has been sent to your email.
        </p>

        {/* Final Actions */}
        <div className="space-y-4">
          <button 
            onClick={() => window.location.href = 'https://your-main-site.com'} // Redirect to your main portfolio or landing page
            className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-black transition-all shadow-xl shadow-slate-200"
          >
            <Globe size={16} /> Visit our website
          </button>
          
          <button 
            onClick={() => window.close()} // Useful if the checkout opened in a new tab
            className="w-full bg-white text-slate-400 border border-slate-100 py-4 rounded-2xl font-bold text-[10px] uppercase tracking-widest hover:bg-slate-50 transition-all"
          >
            Close Window
          </button>
        </div>

        {/* Trust Footer */}
        <div className="mt-12 pt-8 border-t border-slate-50 flex items-center justify-center gap-2 opacity-40">
          <ShieldCheck size={14} />
          <span className="text-[9px] font-black uppercase tracking-widest">Powered by FluxPay</span>
        </div>
      </div>
    </div>
  );
};

export default ThankYou;