import React, { useState, useEffect } from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle, RefreshCcw, Search } from 'lucide-react';
import api from '../../services/api';
import { cn } from '../../utils/cn';

const FraudMonitoring = () => {
  const [suspiciousData, setSuspiciousData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetching from your Admin endpoint
    const fetchFraudData = async () => {
      try {
        const { data } = await api.get('/v1/payment/all-payments');
        // Filter for high risk scores (> 70)
        const suspicious = data.filter(tx => tx.riskScore > 70);
        setSuspiciousData(suspicious);
      } catch (err) {
        console.error("Failed to fetch fraud data");
      } finally {
        setLoading(false);
      }
    };
    fetchFraudData();
  }, []);

  const handleRetry = async (reference) => {
    try {
      await api.post('/v1/payment/retry-failed', { reference });
      alert(`Retry initiated for ${reference}`);
    } catch (err) {
      alert("Retry failed");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-3">
            <ShieldAlert className="text-rose-600" /> Fraud Radar
          </h1>
          <p className="text-slate-500">Monitoring high-risk transactions in real-time.</p>
        </div>
        <div className="bg-rose-50 border border-rose-100 px-4 py-2 rounded-xl text-rose-700 text-sm font-bold animate-pulse">
          Live Monitoring Active
        </div>
      </div>

      {/* Fraud Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Suspicious Count</p>
          <h3 className="text-3xl font-bold text-rose-600 mt-2">{suspiciousData.length}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Avg. Risk Score</p>
          <h3 className="text-3xl font-bold text-amber-500 mt-2">84%</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <p className="text-sm font-medium text-slate-500">Blocked Attempts</p>
          <h3 className="text-3xl font-bold text-emerald-600 mt-2">128</h3>
        </div>
      </div>

      {/* Fraud List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-50 border-b border-slate-200 font-bold text-slate-700">
          High Risk Flagged Transactions
        </div>
        <table className="w-full text-left">
          <thead className="bg-slate-50/50 text-slate-500 text-[11px] font-bold uppercase">
            <tr>
              <th className="px-6 py-4">Reference</th>
              <th className="px-6 py-4">Merchant</th>
              <th className="px-6 py-4">Risk Score</th>
              <th className="px-6 py-4">Reason</th>
              <th className="px-6 py-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {suspiciousData.map((tx) => (
              <tr key={tx.id} className="hover:bg-rose-50/30 transition-colors">
                <td className="px-6 py-4 font-mono text-sm font-bold text-slate-900">{tx.reference}</td>
                <td className="px-6 py-4 text-sm text-slate-600">Merchant_ID_{tx.merchantId}</td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 w-24 bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-rose-500" 
                        style={{ width: `${tx.riskScore}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-rose-600">{tx.riskScore}%</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                   <span className="text-xs font-medium text-slate-500 italic">IP Mismatch / Multiple Attempts</span>
                </td>
                <td className="px-6 py-4">
                  <button 
                    onClick={() => handleRetry(tx.reference)}
                    className="p-2 text-slate-400 hover:text-indigo-600 transition-colors"
                    title="Retry Transaction"
                  >
                    <RefreshCcw size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {suspiciousData.length === 0 && (
          <div className="p-20 text-center text-slate-400">
            <ShieldCheck size={48} className="mx-auto mb-4 opacity-20" />
            <p>No suspicious activities detected currently.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default FraudMonitoring;