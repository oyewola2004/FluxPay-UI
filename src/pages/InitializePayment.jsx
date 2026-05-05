import React, { useState } from 'react';
import { Send, CheckCircle2, Copy, ExternalLink, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';

const InitializePayment = () => {
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);
  const [formData, setFormData] = useState({
    amount: '',
    currency: 'NGN',
    email: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // 1. Match the C# InitializePaymentRequest properties exactly (PascalCase)
      const payload = {
        Amount: Number(formData.amount),
        CustomerEmail: formData.email.trim(),
        Currency: formData.currency,
        // MerchantId is removed because the Backend now pulls it from your JWT Token
      };

      // 2. Point to the V2 endpoint
      const res = await api.post('/v2/payment/initialize', payload);

      if (res.data && res.data.success) {
        setResponse({
          reference: res.data.data.reference,
          link: res.data.data.paymentLink, // Matches 'PaymentLink' in your Service response
          status: res.data.data.status
        });
        toast.success("Payment link generated!");
      } else {
        toast.error(res.data.message || "Failed to initialize");
      }
    } catch (err) {
      console.error("Frontend Sync Error:", err);
      toast.error(err.response?.data?.message || "Connection error to FluxPay API");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Initialize Payment</h1>
        <p className="text-slate-500 text-sm font-medium">Generate a secure payment link using the FluxPay V2 GUID protocol.</p>
      </header>

      <div className="bg-white border border-slate-200 rounded-[2.5rem] shadow-sm p-8">
        {!response ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Amount</label>
                <input 
                  type="number" 
                  step="0.01"
                  value={formData.amount}
                  onChange={(e) => setFormData({...formData, amount: e.target.value})}
                  placeholder="0.00"
                  required
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/5 font-bold text-lg"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Currency</label>
                <select 
                  value={formData.currency}
                  onChange={(e) => setFormData({...formData, currency: e.target.value})}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none font-bold"
                >
                  <option value="NGN">NGN (Naira)</option>
                  <option value="USD">USD (Dollar)</option>
                  <option value="EUR">EUR (Euro)</option>
                </select>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Customer Email</label>
              <input 
                type="email" 
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
                placeholder="customer@email.com"
                required
                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/5 font-medium"
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-100"
            >
              {loading ? <RefreshCw className="animate-spin" size={18} /> : <Send size={18} />}
              {loading ? 'Securing Transaction...' : 'Generate V2 Link'}
            </button>
          </form>
        ) : (
          <div className="text-center space-y-6 animate-in fade-in zoom-in duration-500">
            <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto border border-emerald-100 shadow-inner">
              <CheckCircle2 size={40} />
            </div>
            <div>
              <h3 className="text-xl font-black text-slate-900 tracking-tight">Payment Link Ready</h3>
              <p className="text-slate-500 text-sm">Send this URL to your customer to securely process the payment.</p>
            </div>
            
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
              <code className="text-[11px] text-indigo-600 font-mono truncate font-bold">{response.link}</code>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(response.link);
                  toast.info("Link copied!");
                }}
                className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl transition-all border border-transparent hover:border-slate-100"
              >
                <Copy size={20} />
              </button>
            </div>

            <div className="flex gap-4 pt-4">
              <button 
                className="flex-1 py-4 border border-slate-200 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all" 
                onClick={() => setResponse(null)}
              >
                Create New
              </button>
              <a 
                href={response.link} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex-1 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-slate-800 shadow-xl transition-all"
              >
                Open Checkout <ExternalLink size={14} />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default InitializePayment;