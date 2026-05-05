import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { AuthProvider } from './context/AuthContext.jsx';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import Dashboard from './pages/Dashboard.jsx';
import TransactionHistory from './pages/TransactionHistory.jsx';
import InitializePayment from './pages/InitializePayment.jsx';
import Payouts from './pages/Payouts.jsx'; 
import Analytics from './pages/Analytics.jsx';
import Settings from './pages/Settings.jsx';
import Login from './pages/Login.jsx';
import FraudMonitoring from './pages/admin/FraudMonitoring.jsx';
import VerifyOTP from './pages/VerifyOTP.jsx';
import CheckoutPage from './pages/CheckoutPage';
import SuccessPage from './pages/SuccessPage';
import ThankYou from './pages/ThankYou';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />
        <Routes>
          {/* 1. PUBLIC ROUTES (No Sidebar, No Protection) */}
          <Route path="/login" element={<Login />} />
          <Route path="/verify-otp" element={<VerifyOTP />} />
          
          {/* MOVE THIS HERE: Independent of any layout or auth check */}
          <Route path="/pay/:reference" element={<CheckoutPage />} /> 
          <Route path="/payment-success/:reference" element={<SuccessPage />} />
          <Route path="/thank-you" element={<ThankYou />} />

          {/* 2. PROTECTED ROUTES (Requires Login & Shows Sidebar) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/payments" element={<InitializePayment />} />
              <Route path="/history" element={<TransactionHistory />} />
              <Route path="/payouts" element={<Payouts />} /> 
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/admin/fraud" element={<FraudMonitoring />} />
            </Route>
          </Route>

          {/* 3. FALLBACKS */}
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;