import React, { useState, useEffect, useCallback } from 'react';
import { Search, Filter, Download, MoreHorizontal, RefreshCw } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';

const StatusBadge = ({ statusValue }) => {
  const statusConfig = {
    "Pending": { 
      label: "Pending", 
      style: "bg-amber-50 text-amber-700 border-amber-100 shadow-[0_0_8px_rgba(245,158,11,0.1)]" 
    },
    "Successful": { 
      label: "Successful", 
      style: "bg-emerald-50 text-emerald-700 border-emerald-100 shadow-[0_0_8px_rgba(16,185,129,0.1)]" 
    },
    "Success": { 
      label: "Successful", 
      style: "bg-emerald-50 text-emerald-700 border-emerald-100" 
    },
    "Failed": { 
      label: "Failed", 
      style: "bg-rose-50 text-rose-700 border-rose-100 shadow-[0_0_8px_rgba(244,63,94,0.1)]" 
    },
    "Suspicious": { 
      label: "Suspicious", 
      style: "bg-purple-50 text-purple-700 border-purple-100 shadow-[0_0_8px_rgba(168,85,247,0.1)]" 
    },
  };

  const current = statusConfig[statusValue] || { 
    label: statusValue || "Unknown", 
    style: "bg-slate-50 text-slate-500 border-slate-200" 
  };
  
  // Dynamic color for the dot indicator
  const dotColor = current.style.split(' ')[1].replace('text-', 'bg-');

  return (
    <div className="flex items-center gap-2">
       <span className={`w-2 h-2 rounded-full ${dotColor} animate-pulse`}></span>
       <span className={`px-3 py-1 rounded-full text-[11px] font-bold border whitespace-nowrap transition-all duration-300 ${current.style}`}>
        {current.label}
      </span>
    </div>
  );
};

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState(''); 
  const [pagination, setPagination] = useState({ page: 1, total: 0, size: 10 });

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.get('/v1/payment/history', {
        params: {
          status: statusFilter || undefined,
          pageNumber: pagination.page,
          pageSize: pagination.size
        }
      });

      if (response.data.success) {
        setTransactions(response.data.data);
        setPagination(prev => ({ ...prev, total: response.data.pagination.total }));
      }
    } catch (error) {
      console.error("Fetch error:", error);
      toast.error("Unable to sync transactions");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, pagination.page, pagination.size]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const filteredTransactions = transactions.filter(tx => {
    const ref = tx.reference || tx.Reference || "";
    const email = tx.customerEmail || tx.CustomerEmail || "";
    return ref.toLowerCase().includes(search.toLowerCase()) || 
           email.toLowerCase().includes(search.toLowerCase());
  });

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Transactions</h1>
          <p className="text-slate-500 text-sm">View and manage your recent payment activity.</p>
        </div>
        <div className="flex gap-2">
           <button 
            onClick={fetchTransactions}
            disabled={loading}
            className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-xl border border-transparent hover:border-slate-200 transition-all active:scale-95 disabled:opacity-50"
           >
             <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
           </button>
           <button className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-800 shadow-lg shadow-slate-200 transition-all">
            <Download size={16} /> Export
          </button>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {/* Filters */}
        <div className="p-4 border-b border-slate-100 flex gap-4 bg-slate-50/30">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input 
              type="text" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by reference or email..." 
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl outline-none focus:ring-4 focus:ring-indigo-500/10 text-sm transition-all"
            />
          </div>
          <select 
            value={statusFilter}
            onChange={(e) => {
                setStatusFilter(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
            }}
            className="px-4 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold bg-white outline-none focus:ring-4 focus:ring-indigo-500/10 cursor-pointer transition-all"
          >
            <option value="">All Statuses</option>
            <option value="Successful">Successful</option>
            <option value="Pending">Pending</option>
            <option value="Failed">Failed</option>
            <option value="Suspicious">Suspicious</option>
          </select>
        </div>

        {/* Table */}
        <div className="overflow-x-auto min-h-[450px]">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-40 space-y-4">
               <div className="relative">
                  <RefreshCw className="animate-spin text-indigo-600" size={40} />
                  <div className="absolute inset-0 blur-lg bg-indigo-400/20 animate-pulse"></div>
               </div>
               <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">Reconciling Ledger...</p>
            </div>
          ) : (
            <table className="w-full text-left border-spacing-0">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-[10px] uppercase tracking-[0.1em] font-black border-b border-slate-100">
                  <th className="px-6 py-5">Reference</th>
                  <th className="px-6 py-5">Customer Email</th>
                  <th className="px-6 py-5">Amount</th>
                  <th className="px-6 py-5">Status</th>
                  <th className="px-6 py-5">Date</th>
                  <th className="px-6 py-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.length > 0 ? (
                  filteredTransactions.map((tx) => (
                    <tr key={tx.id || tx.Id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-6 py-4 font-mono text-xs text-indigo-600 font-bold">
                        {tx.reference || tx.Reference}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-700 font-medium">
                        {tx.customerEmail || tx.CustomerEmail}
                      </td>
                      <td className="px-6 py-4 text-sm font-black text-slate-900">
                        {new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN' }).format(tx.amount || tx.Amount)}
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge statusValue={tx.status !== undefined ? tx.status : tx.Status} />
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        {new Date(tx.createdAt || tx.CreatedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="text-slate-300 hover:text-slate-900 p-2 rounded-lg hover:bg-white transition-all">
                          <MoreHorizontal size={18} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="px-6 py-32 text-center">
                       <div className="inline-flex p-4 bg-slate-50 rounded-full mb-4">
                          <Filter size={32} className="text-slate-300" />
                       </div>
                       <p className="text-slate-500 font-bold">No payments found</p>
                       <p className="text-slate-400 text-sm">Try adjusting your filters or search terms.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/20 flex justify-between items-center">
           <p className="text-xs text-slate-400 font-medium">
             Page <span className="text-slate-900 font-bold">{pagination.page}</span> • {pagination.total} Records
           </p>
           <div className="flex gap-3">
              <button 
                disabled={pagination.page === 1 || loading}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 shadow-sm transition-all"
              >
                Prev
              </button>
              <button 
                disabled={pagination.page * pagination.size >= pagination.total || loading}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold bg-white text-slate-600 hover:bg-slate-50 disabled:opacity-40 shadow-sm transition-all"
              >
                Next
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};

export default TransactionHistory;