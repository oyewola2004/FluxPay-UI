import React, { useEffect, useState, useCallback } from 'react';
import { 
  DollarSign, CheckCircle, Clock, AlertCircle, RefreshCw, TrendingUp, AlertTriangle, Activity
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, 
  Tooltip, ResponsiveContainer 
} from 'recharts';
import api from '../services/api';
import { toast } from 'react-toastify';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [dashboardRes, trendsRes] = await Promise.all([
        api.get('/v1/payment/dashboard-stats'),
        api.get('/v1/payment/monthly-trends')
      ]);

      if (dashboardRes.data.success) {
        setStats(dashboardRes.data.data);
      }

      if (trendsRes.data.success) {
        setTrends(trendsRes.data.data);
      }
    } catch (err) {
      console.error("Dashboard Sync Error:", err);
      if (err.response?.status === 404 && err.config.url.includes('monthly-trends')) {
         setTrends([]); 
      } else {
         setError(true);
         toast.error(err.response?.data?.message || "Connection to FluxPay failed");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // NEW: Handle Withdrawal Logic
  const handleWithdraw = async () => {
    const available = stats?.availableBalance || 0;
    
    if (available <= 0) {
      return toast.warning("You don't have any funds available for withdrawal.");
    }

    const amountStr = prompt(`Enter amount to withdraw (Available: ₦${available.toLocaleString()}):`);
    if (!amountStr) return;

    const amount = parseFloat(amountStr);

    if (isNaN(amount) || amount <= 0) {
      return toast.error("Please enter a valid positive amount.");
    }

    if (amount > available) {
      return toast.error("Insufficient funds for this withdrawal.");
    }

    setIsWithdrawing(true);
    try {
      // Body is passed as a raw decimal/number to match the [FromBody] decimal amount in backend
      const response = await api.post('/v1/payouts/withdraw', amount);
      
      if (response.data.success) {
        toast.success(`Withdrawal request ${response.data.reference} submitted!`);
        fetchDashboardData(); // Refresh to show updated balance
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Withdrawal failed. Check your bank settings.");
    } finally {
      setIsWithdrawing(false);
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="relative">
           <RefreshCw className="animate-spin text-indigo-600" size={40} />
           <div className="absolute inset-0 blur-xl bg-indigo-400/20 animate-pulse"></div>
        </div>
        <p className="text-slate-500 font-bold tracking-widest text-xs uppercase animate-pulse">Syncing Intelligence...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-4">
        <div className="bg-rose-50 p-6 rounded-full text-rose-600 shadow-inner">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Connection Interrupted</h2>
        <button 
          onClick={fetchDashboardData}
          className="mt-2 px-8 py-3 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all shadow-lg"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const kpiCards = [
    { 
      label: 'Total Revenue', 
      val: `₦${stats?.totalVolume?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}`, 
      icon: DollarSign, 
      color: 'text-blue-600', 
      bg: 'bg-blue-50',
      sub: 'Successful volume'
    },
    { 
      label: 'Transactions', 
      val: stats?.totalTransactions || 0, 
      icon: Activity, 
      color: 'text-indigo-600', 
      bg: 'bg-indigo-50',
      sub: 'All attempts'
    },
    { 
      label: 'Success Rate', 
      val: `${stats?.successRate || 0}%`, 
      icon: CheckCircle, 
      color: 'text-emerald-600', 
      bg: 'bg-emerald-50',
      sub: 'Reliability'
    },
    { 
      label: 'Payouts', 
      val: `₦${stats?.availableBalance?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}`, 
      icon: TrendingUp, 
      color: 'text-amber-600', 
      bg: 'bg-amber-50',
      sub: 'Ready to withdraw'
    }
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Overview</h1>
          <p className="text-slate-400 text-sm font-medium">Real-time business performance.</p>
        </div>
        <button onClick={fetchDashboardData} className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-400">
          <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
            <div className={`w-12 h-12 ${card.bg} ${card.color} rounded-2xl flex items-center justify-center mb-4 group-hover:rotate-12 transition-transform`}>
              <card.icon size={22} />
            </div>
            <p className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em]">{card.label}</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">{card.val}</h3>
            <p className="text-[10px] text-slate-400 mt-1 font-bold">{card.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
          <div className="flex justify-between items-start mb-8">
            <div>
              <h3 className="font-black text-xl text-slate-900">Revenue Trends</h3>
              <p className="text-sm text-slate-400 font-medium tracking-tight">Performance for the current period</p>
            </div>
            <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-wider">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Live Ledger
            </div>
          </div>
          
          <div className="h-80 w-full">
            {trends.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trends}>
                  <defs>
                    <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.15}/>
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12, fontWeight: 700}} dy={15} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11, fontWeight: 700}} tickFormatter={(value) => value >= 1000 ? `₦${(value / 1000)}k` : `₦${value}`} />
                  <Tooltip content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-white p-4 rounded-2xl shadow-2xl border border-slate-50">
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{payload[0].payload.month}</p>
                          <p className="text-lg font-black text-indigo-600">₦{payload[0].value.toLocaleString()}</p>
                        </div>
                      );
                    }
                    return null;
                  }} />
                  <Area type="monotone" dataKey="totalAmount" stroke="#4f46e5" strokeWidth={4} fillOpacity={1} fill="url(#colorRev)" animationDuration={1500} />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                  <TrendingUp className="text-slate-300 mb-2" size={32} />
                  <p className="text-slate-400 font-bold text-sm">Waiting for more transaction data...</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-2xl shadow-indigo-200 flex flex-col justify-between relative overflow-hidden group">
          <div className="relative z-10">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold tracking-tight">Payout Account</h3>
              <div className="p-2 bg-white/10 rounded-xl backdrop-blur-md">
                <DollarSign size={20} />
              </div>
            </div>
            
            <div className="space-y-6">
              <div className="bg-white/10 p-5 rounded-[1.8rem] backdrop-blur-xl border border-white/20 shadow-inner">
                <p className="text-[10px] font-black text-indigo-200 uppercase tracking-[0.2em] mb-2">Available Balance</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-bold text-indigo-200">₦</span>
                  <span className="text-4xl font-black tracking-tighter">
                    {stats?.availableBalance?.toLocaleString(undefined, { minimumFractionDigits: 2 }) || '0.00'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3 text-indigo-100 bg-black/10 p-3 rounded-xl border border-white/5">
                <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
                <p className="text-[10px] font-bold uppercase tracking-wider">Settlements active</p>
              </div>
            </div>
          </div>
          
          <button 
            onClick={handleWithdraw}
            disabled={isWithdrawing}
            className="w-full bg-white text-indigo-600 py-4 rounded-2xl font-black text-sm mt-12 hover:bg-indigo-50 transition-all shadow-xl active:scale-[0.98] relative z-10 uppercase tracking-widest disabled:opacity-70"
          >
            {isWithdrawing ? 'Processing...' : 'Withdraw Funds'}
          </button>
          
          <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-3xl group-hover:bg-white/20 transition-colors duration-500"></div>
          <div className="absolute top-10 -left-10 w-32 h-32 bg-indigo-400/20 rounded-full blur-2xl"></div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;