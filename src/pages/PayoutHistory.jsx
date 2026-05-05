import React, { useState, useEffect, useCallback } from 'react';
import { Landmark, Clock, CheckCircle, XCircle, RefreshCw, Filter } from 'lucide-react';
import api from "../services/api"; 
import { toast } from 'react-toastify';

const PayoutHistory = () => {
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchPayouts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/v1/payment/payout-history');
      if (res.data.success) {
        setPayouts(res.data.data);
      }
    } catch (err) {
      console.error("Payout History Sync Error:", err);
      toast.error("Unable to retrieve payout records");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayouts();
  }, [fetchPayouts]);

  const getStatusBadge = (status) => {
    const config = {
      'Completed': 'bg-emerald-50 text-emerald-700 border-emerald-100',
      'Processing': 'bg-blue-50 text-blue-700 border-blue-100',
      'Pending': 'bg-amber-50 text-amber-700 border-amber-100',
      'Failed': 'bg-rose-50 text-rose-700 border-rose-100',
    };
    const style = config[status] || 'bg-slate-50 text-slate-500 border-slate-200';
    
    return (
      <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-tighter border ${style}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-black text-slate-900 text-lg tracking-tight">Recent Payouts</h3>
          <p className="text-xs text-slate-400 font-medium">Tracking your fund migrations.</p>
        </div>
        <button 
          onClick={fetchPayouts}
          disabled={loading}
          className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-slate-50 rounded-xl transition-all"
        >
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] border-b border-slate-100">
              <th className="px-4 py-4">Reference</th>
              <th className="px-4 py-4">Amount</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4">Initiated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {loading ? (
               <tr>
                 <td colSpan="4" className="py-20 text-center">
                    <RefreshCw className="animate-spin mx-auto text-indigo-200 mb-2" size={24} />
                    <p className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Querying Ledger...</p>
                 </td>
               </tr>
            ) : payouts.length > 0 ? (
              payouts.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="px-4 py-5 font-mono text-[11px] text-indigo-600 font-bold group-hover:underline cursor-pointer">
                    {p.reference}
                  </td>
                  <td className="px-4 py-5 text-sm font-black text-slate-900">
                    {new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(p.amount)}
                  </td>
                  <td className="px-4 py-5">
                    {getStatusBadge(p.status)}
                  </td>
                  <td className="px-4 py-5 text-[11px] text-slate-500 font-bold">
                    {new Date(p.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="px-4 py-20 text-center">
                   <div className="inline-flex p-4 bg-slate-50 rounded-full mb-3 text-slate-200">
                      <Filter size={24} />
                   </div>
                   <p className="text-slate-400 font-bold text-sm italic">No withdrawal history found.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PayoutHistory;