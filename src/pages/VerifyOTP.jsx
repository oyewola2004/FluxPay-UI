import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Loader2, ArrowLeft } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';

const VerifyOTP = () => {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  
  // 1. Grab email from the 'state' passed during navigate('/verify-otp', {state: {email}})
  const email = location.state?.email;

  // 2. If someone tries to access this page directly without an email, kick them back
  useEffect(() => {
    if (!email) {
      navigate('/login');
    }
  }, [email, navigate]);

const handleVerify = async (e) => {
  e.preventDefault();
  setLoading(true);

  try {
    const response = await api.post('/v1/auth/verify-login', { 
      email: email, 
      code: otp 
    });

    // Extract tokens - handling both C# PascalCase and camelCase
    const token = response.data.accessToken || response.data.AccessToken;
    const refreshToken = response.data.refreshToken || response.data.RefreshToken;
    
    // Capture the Merchant API Key sent from your backend
    const apiKey = response.data.apiKey || response.data.ApiKey;

    if (token) {
      // 1. Store the JWT Token
      localStorage.setItem('fluxpay_token', token);
      
      // 2. Store the Refresh Token if present
      if (refreshToken) {
        localStorage.setItem('fluxpay_refresh_token', refreshToken);
      }

      // 3. CRITICAL: Store the API Key so the interceptor can find it
      // This changes 'API Key: false' to 'true' in your console logs
      if (apiKey) {
        localStorage.setItem('fluxpay_api_key', apiKey);
      }

      login(token); // Decodes the JWT and updates the global Auth state
      toast.success("Identity verified!");

      // Small delay to ensure localStorage is written before navigation
      setTimeout(() => {
        navigate('/', { replace: true });
      }, 100);
    }
  } catch (error) {
    const serverMessage = typeof error.response?.data === 'string' 
        ? error.response.data 
        : error.response?.data?.message || "Verification failed";
        
    toast.error(serverMessage);
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl border border-slate-200 p-10 text-center">
        <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl mx-auto mb-6 flex items-center justify-center">
          <ShieldCheck size={32} />
        </div>
        
        <h1 className="text-2xl font-black text-slate-900">Verify Identity</h1>
        <p className="text-slate-500 mt-2 mb-8 text-sm">
          We sent a 6-digit code to <br/>
          <span className="font-bold text-slate-900">{email}</span>
        </p>

        <form onSubmit={handleVerify} className="space-y-6">
          <input 
            type="text" 
            maxLength="6"
            placeholder="000000"
            required
            autoFocus
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
            className="w-full text-center text-3xl tracking-[0.75rem] font-black py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
          />

          <button 
            type="submit"
            disabled={loading || otp.length < 6}
            className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-100"
          >
            {loading ? <Loader2 className="animate-spin" /> : 'Authorize Login'}
          </button>
        </form>

        <button 
          onClick={() => navigate('/login')}
          className="mt-8 text-xs font-bold text-slate-400 hover:text-indigo-600 flex items-center justify-center gap-2 mx-auto uppercase tracking-widest"
        >
          <ArrowLeft size={14} /> Back to Login
        </button>
      </div>
    </div>
  );
};

export default VerifyOTP;