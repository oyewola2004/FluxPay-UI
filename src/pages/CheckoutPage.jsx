import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, CreditCard, Landmark, Smartphone, Loader2 } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';

const CheckoutPage = () => {
  const { reference } = useParams();
  const navigate = useNavigate();
  const [payment, setPayment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [activeMethod, setActiveMethod] = useState('card');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        const res = await api.get(`/v2/payment/details/${reference}`);
        setPayment(res.data.data);
      } catch (err) {
        console.error("Invalid reference");
        toast.error("Invalid or expired payment link");
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [reference]);

  // NEW: Function to trigger the CompletePayment flow in the backend
 const handlePayment = async () => {
  setProcessing(true);
  try {
    // Notice the reference is in the URL and isSuccessful is a Query Param
   const response = await api.post(`/v1/payment/complete`, {
    reference: reference,
    isSuccessful: true
});
    if (response.data.success) {
      toast.success("Payment Successful!");
      navigate(`/payment-success/${reference}`);
    }
  } catch (err) {
    console.error(err);
    console.log(err.response.data)
    toast.error("404: Endpoint not found or Unauthorized");
  } finally {
    setProcessing(false);
  }
};

  if (loading) return <div className="h-screen flex items-center justify-center font-bold text-slate-400">Connecting to FluxPay...</div>;
  if (!payment) return <div className="h-screen flex items-center justify-center text-red-500 font-bold">Invalid Payment Link</div>;

  return (
    <div className="fixed inset-0 z-[9999] w-full min-h-screen bg-slate-100 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-[1.5rem] shadow-2xl flex flex-col md:flex-row overflow-hidden border border-slate-200">
        
        {/* Left Sidebar: Payment Methods */}
        <div className="w-full md:w-1/3 bg-slate-50 border-r border-slate-100 p-6 flex flex-col">
          <div className="mb-8">
            <p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-1">Paying</p>
            <p className="text-sm font-bold text-slate-900 truncate">{payment.businessName}</p>
            <p className="text-2xl font-black text-indigo-600 mt-2">
              <span className="text-sm font-medium mr-1">{payment.currency}</span>
              {payment.amount.toLocaleString()}
            </p>
          </div>

          <nav className="space-y-2">
            {[
              { id: 'card', label: 'Card', icon: <CreditCard size={18}/> },
              { id: 'transfer', label: 'Bank Transfer', icon: <Landmark size={18}/> },
              { id: 'ussd', label: 'USSD', icon: <Smartphone size={18}/> },
            ].map((method) => (
              <button
                key={method.id}
                disabled={processing}
                onClick={() => setActiveMethod(method.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold text-sm transition-all ${
                  activeMethod === method.id 
                  ? 'bg-white shadow-md text-indigo-600 border border-slate-200' 
                  : 'text-slate-400 hover:bg-slate-100'
                } ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {method.icon}
                {method.label}
              </button>
            ))}
          </nav>

          <div className="mt-auto pt-20 hidden md:block">
            <div className="flex items-center gap-2 opacity-40">
              <ShieldCheck size={12}/>
              <span className="text-[9px] font-bold uppercase tracking-tighter">Secured by FluxPay</span>
            </div>
          </div>
        </div>

        {/* Right Section: Payment Forms */}
        <div className="flex-1 p-8 md:p-12 relative bg-white flex flex-col justify-between">
          <div className="flex-1">
            {activeMethod === 'card' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <h3 className="text-lg font-bold text-slate-800">Enter your card details</h3>
                <div className="space-y-4">
                  <input type="text" placeholder="CARD NUMBER" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl font-mono text-sm outline-none focus:border-indigo-300 transition-colors" />
                  <div className="flex gap-4">
                    <input type="text" placeholder="MM / YY" className="w-1/2 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-300 transition-colors" />
                    <input type="text" placeholder="CVV" className="w-1/2 p-4 bg-slate-50 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-300 transition-colors" />
                  </div>
                </div>
              </div>
            )}

            {activeMethod === 'transfer' && (
              <div className="space-y-6 animate-in slide-in-from-right-4 duration-300 text-center">
                <h3 className="text-lg font-bold text-slate-800">Transfer to FluxPay</h3>
                <div className="bg-indigo-50 border border-indigo-100 p-6 rounded-2xl space-y-2">
                  <p className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest">Wema Bank</p>
                  <p className="text-3xl font-black text-indigo-900 tracking-tighter">0123456789</p>
                  <p className="text-xs text-indigo-600 font-medium tracking-tight">Expires in 10:00</p>
                </div>
                <p className="text-[11px] text-slate-400 px-4 leading-relaxed font-medium uppercase tracking-wide">
                  Transfer exactly <span className="font-bold text-slate-600">{payment.currency} {payment.amount}</span> to the account above.
                </p>
              </div>
            )}

            {activeMethod === 'ussd' && (
              <div className="space-y-6 text-center animate-in slide-in-from-bottom-4 duration-300">
                <h3 className="text-lg font-bold text-slate-800">Dial the code below</h3>
                <div className="p-6 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50">
                  <p className="text-2xl font-black text-slate-900 tracking-tight">*737*1*{payment.amount}#</p>
                </div>
                <p className="text-[11px] font-bold uppercase text-slate-400 tracking-widest">Choose your bank to get a specific USSD code.</p>
              </div>
            )}
          </div>

          <div className="mt-8">
            <button 
              onClick={handlePayment}
              disabled={processing}
              className={`w-full bg-indigo-600 text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 ${processing ? 'opacity-80 cursor-wait' : ''}`}
            >
              {processing ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Lock size={14} />
              )}
              {processing ? "Processing Transaction..." : `Complete Payment`}
            </button>
            <p className="text-center text-[9px] text-slate-400 font-bold uppercase tracking-[0.2em] mt-4">
              Your transaction is encrypted & secure
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;