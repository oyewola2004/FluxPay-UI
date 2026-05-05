import React, { useState, useEffect } from 'react';
import { Shield, Key, Copy, RefreshCw, Eye, EyeOff, Bell, User, Landmark, Check } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';

const Settings = () => {
  const [showKey, setShowKey] = useState(false);
  const [apiKey, setApiKey] = useState('');
  const [merchantData, setMerchantData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('API Keys');
  const [isRolling, setIsRolling] = useState(false);
  const [isSavingBank, setIsSavingBank] = useState(false);

  // Bank Details State
  const [bankDetails, setBankDetails] = useState({
    bankName: '',
    accountNumber: '',
    accountName: ''
  });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get('/v1/merchants/profile');
        if (response.data.success) {
          const data = response.data.data;
          setMerchantData(data);
          setApiKey(data.apiKey);
          // Sync bank details from profile
          setBankDetails({
            bankName: data.bankName || '',
            accountNumber: data.accountNumber || '',
            accountName: data.accountName || ''
          });
        }
      } catch (error) {
        console.error("Settings Load Error:", error);
        toast.error("Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleRollKey = async () => {
    if (!window.confirm("WARNING: Rolling your API key will invalidate the current one immediately. Proceed?")) return;
    setIsRolling(true);
    try {
      const response = await api.post('/v1/merchants/roll-key');
      if (response.data.success) {
        const newKey = response.data.data.apiKey;
        setApiKey(newKey);
        localStorage.setItem('fluxpay_api_key', newKey);
        toast.success("API Key rolled!");
      }
    } catch (error) {
      toast.error("Failed to roll key");
    } finally {
      setIsRolling(false);
    }
  };

  const handleSaveBank = async () => {
    setIsSavingBank(true);
    try {
      // Endpoint to update bank info
      const response = await api.put('/v1/merchants/bank-settings', bankDetails);
      if (response.data.success) {
        toast.success("Settlement account updated");
      }
    } catch (error) {
      toast.error("Failed to update bank details");
    } finally {
      setIsSavingBank(false);
    }
  };

  const copyKey = () => {
    navigator.clipboard.writeText(apiKey);
    toast.info('Copied to clipboard'); 
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-96 text-slate-500">
        <RefreshCw className="animate-spin mb-4 text-indigo-600" size={32} />
        <p className="font-bold uppercase tracking-widest text-[10px]">Securing Session...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Settings</h1>
        <p className="text-slate-500 text-sm">Configure your FluxPay environment and settlement preferences.</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Sidebar Nav */}
        <nav className="space-y-2">
          {[
            { name: 'API Keys', icon: Key },
            { name: 'Payouts', icon: Landmark },
            { name: 'Profile', icon: User },
            { name: 'Security', icon: Shield },
          ].map((item) => (
            <button
              key={item.name}
              onClick={() => setActiveTab(item.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition-all ${
                activeTab === item.name 
                ? 'bg-white shadow-sm border border-slate-200 text-indigo-600' 
                : 'text-slate-400 hover:bg-slate-100'
              }`}
            >
              <item.icon size={18} />
              {item.name}
            </button>
          ))}
        </nav>

        {/* Content */}
        <main className="md:col-span-2 space-y-6">
          {activeTab === 'API Keys' && (
            <div className="space-y-6 animate-in fade-in duration-500">
              <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                  <Key size={18} className="text-indigo-600" /> API Credentials
                </h3>
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <label className="text-[10px] uppercase font-black text-slate-400">Live Secret Key</label>
                  <div className="flex items-center gap-3">
                    <code className="flex-1 font-mono text-xs text-indigo-600 truncate bg-white p-2 rounded-lg border border-slate-100">
                      {showKey ? apiKey : '••••••••••••••••••••••••••••••••'}
                    </code>
                    <button onClick={() => setShowKey(!showKey)} className="p-2 text-slate-400 hover:text-indigo-600">
                      {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                    <button onClick={copyKey} className="p-2 text-slate-400 hover:text-indigo-600">
                      <Copy size={18} />
                    </button>
                  </div>
                </div>
                <button 
                  onClick={handleRollKey}
                  disabled={isRolling}
                  className="w-full mt-4 py-3 bg-slate-900 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-800 disabled:opacity-50 transition-all"
                >
                  {isRolling ? 'Rolling...' : 'Rotate API Key'}
                </button>
              </section>
            </div>
          )}

          {activeTab === 'Payouts' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm space-y-6 animate-in fade-in duration-500">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                  <Landmark size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">Settlement Account</h3>
                  <p className="text-xs text-slate-400">Where you receive your FluxPay withdrawals.</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black uppercase text-slate-400">Account Holder Name</label>
                  <input 
                    value={bankDetails.accountName}
                    onChange={(e) => setBankDetails({...bankDetails, accountName: e.target.value})}
                    placeholder="Enter full account name"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/5 outline-none font-medium" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400">Bank Name</label>
                    <input 
                      value={bankDetails.bankName}
                      onChange={(e) => setBankDetails({...bankDetails, bankName: e.target.value})}
                      placeholder="e.g. GTBank"
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/5 outline-none font-medium" 
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-black uppercase text-slate-400">Account Number</label>
                    <input 
                      value={bankDetails.accountNumber}
                      onChange={(e) => setBankDetails({...bankDetails, accountNumber: e.target.value})}
                      placeholder="0123456789"
                      maxLength={10}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-indigo-500/5 outline-none font-medium" 
                    />
                  </div>
                </div>
              </div>

              <button 
                onClick={handleSaveBank}
                disabled={isSavingBank}
                className="w-full bg-indigo-600 text-white py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2"
              >
                {isSavingBank ? <RefreshCw className="animate-spin" size={16} /> : <Check size={16} />}
                {isSavingBank ? 'Saving...' : 'Update Settlement Details'}
              </button>
            </div>
          )}

          {activeTab === 'Profile' && (
            <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm animate-in fade-in duration-500">
              <h3 className="font-bold text-slate-900 mb-6">Merchant Identity</h3>
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Business Name</p>
                  <p className="text-slate-900 font-bold text-lg mt-1">{merchantData?.businessName}</p>
                </div>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Compliance Status</p>
                  <span className="inline-flex items-center gap-1 mt-2 px-2 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-md uppercase border border-emerald-100">
                    Verified
                  </span>
                </div>
                <div className="col-span-2">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Login Email</p>
                  <p className="text-slate-600 font-medium">{merchantData?.email}</p>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Security' && (
            <div className="bg-rose-50 border border-rose-100 rounded-2xl p-6">
              <h3 className="font-bold text-rose-900 mb-1">Account Deactivation</h3>
              <p className="text-xs text-rose-700 mb-4 font-medium leading-relaxed">
                By deactivating your account, you will lose access to the FluxPay API and all pending settlements will be frozen.
              </p>
              <button className="px-5 py-2 bg-white border border-rose-200 text-rose-600 rounded-lg text-xs font-bold hover:bg-rose-600 hover:text-white transition-all">
                Deactivate Account
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Settings;