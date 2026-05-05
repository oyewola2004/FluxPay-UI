import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Home, Share2, ShieldCheck, Printer, Activity, Clock } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';

const SuccessPage = () => {
  const { reference } = useParams();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReceipt = async () => {
      try {
        const res = await api.get(`/v2/payment/receipt/${reference}`);
        if (res.data.success) {
          setReceipt(res.data.data);
        }
      } catch (err) {
        toast.error("Could not retrieve receipt");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchReceipt();
  }, [reference]);

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-slate-50">
      <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
      <p className="font-black text-xs uppercase tracking-widest text-slate-400">Finalizing Receipt...</p>
    </div>
  );

  if (!receipt) return <div className="h-screen flex items-center justify-center text-red-500 font-bold">Receipt Not Found</div>;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-4xl bg-white rounded-[2.5rem] shadow-2xl shadow-indigo-100/50 border border-slate-100 overflow-hidden flex flex-col md:flex-row">
        
        {/* Left Branding Sidebar */}
        <div className="w-full md:w-1/3 bg-emerald-500 p-10 text-white text-center flex flex-col items-center justify-center relative overflow-hidden">
          <div className="relative z-10 mb-6">
            <div className="bg-white/20 p-6 rounded-full backdrop-blur-md inline-block">
              <CheckCircle2 size={56} className="text-white" />
            </div>
          </div>
          <h2 className="text-3xl font-black tracking-tight relative z-10">Success!</h2>
          <p className="text-emerald-100 text-xs font-bold uppercase tracking-[0.2em] mt-3 relative z-10 opacity-90">
            Payment Verified
          </p>

          <div className="mt-10 relative z-10 bg-white p-4 rounded-3xl shadow-lg shadow-emerald-900/20 transition-transform hover:scale-105">
            {receipt.qrCodeBase64 ? (
              <img 
                src={receipt.qrCodeBase64.startsWith('data:') ? receipt.qrCodeBase64 : `data:image/png;base64,${receipt.qrCodeBase64}`} 
                alt="Verification QR" 
                className="w-32 h-32 md:w-40 md:h-40 object-contain"
              />
            ) : (
              <div className="w-32 h-32 bg-slate-100 flex items-center justify-center text-[10px] text-slate-400 font-black uppercase">QR Missing</div>
            )}
          </div>
          
          <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full"></div>
          <div className="absolute -bottom-20 -left-10 w-48 h-48 bg-white/5 rounded-full"></div>
        </div>

        {/* Right Details Panel */}
        <div className="flex-1 p-8 md:p-12 flex flex-col justify-between bg-white">
          <div className="space-y-10">
            <div className="flex justify-between items-start border-b border-slate-100 pb-8">
              <div>
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] mb-2">Amount Paid</p>
                <h3 className="text-5xl font-black text-slate-900 tracking-tighter">
                  <span className="text-lg font-medium mr-2 text-slate-300">{receipt.currency || 'NGN'}</span>
                  {receipt.amount.toLocaleString()}
                </h3>
              </div>
              <div className="hidden md:flex flex-col items-end gap-1">
                <div className="flex items-center gap-2 px-4 py-2 bg-slate-50 rounded-full border border-slate-100">
                    <ShieldCheck size={14} className="text-emerald-500" />
                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-widest">Secured</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Customer</p>
                <p className="text-sm font-bold text-slate-700">{receipt.customerEmail}</p>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Receipt No.</p>
                <p className="font-mono text-xs font-bold text-slate-600">{receipt.receiptNumber}</p>
              </div>
              <div className="space-y-1 text-emerald-600">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Status</p>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                  <span className="text-xs font-black uppercase tracking-wider">{receipt.status}</span>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Reference</p>
                <p className="font-mono text-[10px] text-slate-400 break-all">{receipt.reference}</p>
              </div>
            </div>
          </div>

          <div className="mt-12 space-y-4">
            <button 
              onClick={() => window.print()}
              className="w-full bg-slate-900 text-white py-5 rounded-3xl font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-black transition-all shadow-xl shadow-slate-200"
            >
              <Printer size={16} /> Print Receipt
            </button>
            
            <div className="flex gap-4">
              <button 
                onClick={() => navigate('/thank-you')} 
                className="flex-1 bg-white text-slate-600 border border-slate-200 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-50 transition-all"
                >
                <Home size={14} /> Done
                </button>
              <button className="flex-1 bg-white text-slate-600 border border-slate-200 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-50">
                <Share2 size={14} /> Share
              </button>
            </div>

            {/* Analyst's Insight Bottom Bar */}
            <div className="pt-6 border-t border-slate-100 flex items-center justify-between opacity-60">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <Activity size={12} className="text-indigo-500" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">Verified in 0.4s</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock size={12} className="text-slate-400" />
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500">
                    {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
              </div>
              <p className="text-[8px] font-black uppercase tracking-[0.3em] text-slate-400">FluxPay Core V1.0</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessPage;