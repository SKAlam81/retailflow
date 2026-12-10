import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingCart, Package, Users, Truck, PieChart, Settings as SettingsIcon, Bell, DollarSign, Wallet, History, User, BarChart, LogOut, Menu, X, Crown, Shield, CreditCard } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import POS from './pages/POS';
import Customers from './pages/Customers';
import Purchases from './pages/Purchases';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import Expenses from './pages/Expenses';
import SalesHistory from './pages/SalesHistory';
import Staff from './pages/Staff';
import StaffReport from './pages/StaffReport';
import Suppliers from './pages/Suppliers';
import AdvancedReports from './pages/AdvancedReports';
import Login from './pages/Login';
import Shop from './pages/Shop';
import Landing from './pages/Landing';
import Subscription from './pages/Subscription';
import SuperAdmin from './pages/SuperAdmin';
import Payment from './pages/Payment';
import Expired from './pages/Expired';
import { supabase } from './supabase';
import ResetPassword from './pages/ResetPassword'; 

export default function App() {
  const [currency, setCurrency] = useState({ symbol: '৳', code: 'BDT' });
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [language, setLanguage] = useState('bn');
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [userRole, setUserRole] = useState('admin');
  const [companyId, setCompanyId] = useState(null);
  const [subscriptionStatus, setSubscriptionStatus] = useState(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  // Auth সেশন
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);

  // কোম্পানি ও সাবস্ক্রিপশন লোড
  useEffect(() => {
    if (session) {
      async function fetchCompany() {
        const { data } = await supabase.from('companies').select('id').eq('owner_id', session.user.id).limit(1);
        if (data && data.length > 0) setCompanyId(data[0].id);
      }
      fetchCompany();
    }
  }, [session]);

  useEffect(() => {
    if (companyId) {
      async function fetchSubscription() {
        const { data } = await supabase.from('subscriptions').select('*').eq('company_id', companyId).single();
        setSubscriptionStatus(data);
      }
      fetchSubscription();
    }
  }, [companyId]);

  // ব্রাঞ্চ লোড
  useEffect(() => {
    if (session) {
      async function fetchBranches() {
        const { data } = await supabase.from('branches').select('*').order('id');
        if (data) {
          setBranches(data);
          if (data.length > 0) setSelectedBranch(data[0].name);
        }
      }
      fetchBranches();
    }
  }, [session]);

  const handleCurrencyChange = (e) => {
    const code = e.target.value;
    const currencyMap = {
      BDT: { symbol: '৳', code: 'BDT' },
      USD: { symbol: '$', code: 'USD' },
      EUR: { symbol: '€', code: 'EUR' },
      GBP: { symbol: '£', code: 'GBP' },
      INR: { symbol: '₹', code: 'INR' },
      SAR: { symbol: '﷼', code: 'SAR' },
      AED: { symbol: 'د.إ', code: 'AED' },
      MYR: { symbol: 'RM', code: 'MYR' },
    };
    setCurrency(currencyMap[code] || { symbol: '৳', code: 'BDT' });
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const navItems = [
    { name: language === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard', path: '/', icon: <LayoutDashboard className="w-5 h-5" />, roles: ['admin', 'manager'] },
    { name: language === 'bn' ? 'বিক্রয় / POS' : 'POS / Sales', path: '/pos', icon: <ShoppingCart className="w-5 h-5" />, roles: ['admin', 'manager', 'cashier'] },
    { name: language === 'bn' ? 'বিক্রয়ের ইতিহাস' : 'Sales History', path: '/sales-history', icon: <History className="w-5 h-5" />, roles: ['admin', 'manager', 'cashier'] },
    { name: language === 'bn' ? 'প্রোডাক্ট' : 'Products', path: '/products', icon: <Package className="w-5 h-5" />, roles: ['admin', 'manager'] },
    { name: language === 'bn' ? 'ক্রয়' : 'Purchases', path: '/purchases', icon: <Truck className="w-5 h-5" />, roles: ['admin', 'manager'] },
    { name: language === 'bn' ? 'কাস্টমার' : 'Customers', path: '/customers', icon: <Users className="w-5 h-5" />, roles: ['admin', 'manager'] },
    { name: language === 'bn' ? 'সাপ্লায়ার' : 'Suppliers', path: '/suppliers', icon: <Truck className="w-5 h-5" />, roles: ['admin', 'manager'] },
    { name: language === 'bn' ? 'কর্মচারী' : 'Staff', path: '/staff', icon: <User className="w-5 h-5" />, roles: ['admin'] },
    { name: language === 'bn' ? 'কর্মচারী রিপোর্ট' : 'Staff Report', path: '/staff-report', icon: <BarChart className="w-5 h-5" />, roles: ['admin', 'manager'] },
    { name: language === 'bn' ? 'খরচ' : 'Expenses', path: '/expenses', icon: <Wallet className="w-5 h-5" />, roles: ['admin', 'manager'] },
    { name: language === 'bn' ? 'রিপোর্ট' : 'Reports', path: '/reports', icon: <PieChart className="w-5 h-5" />, roles: ['admin', 'manager'] },
    { name: language === 'bn' ? 'উন্নত রিপোর্ট' : 'Advanced Reports', path: '/advanced-reports', icon: <BarChart className="w-5 h-5" />, roles: ['admin', 'manager'] },
    { name: language === 'bn' ? 'সাবস্ক্রিপশন' : 'Subscription', path: '/subscription', icon: <Crown className="w-5 h-5" />, roles: ['admin'] },
    { name: language === 'bn' ? 'সুপার অ্যাডমিন' : 'Super Admin', path: '/super-admin', icon: <Shield className="w-5 h-5" />, roles: ['admin'] },
    { name: language === 'bn' ? 'পেমেন্ট' : 'Payment', path: '/payment', icon: <CreditCard className="w-5 h-5" />, roles: ['admin', 'manager'] }
  ];

  // Auth লোডিং
  if (authLoading) return <div className="flex items-center justify-center h-screen">Loading...</div>;

  // ল্যান্ডিং পেজ
  if (location.pathname === '/landing') {
    return <Landing />;
  }

  // লগইন পেজ (সেশন ছাড়া)
  if (!session) {
    return <Login language={language} />;
  }

  // সাবস্ক্রিপশন চেক
const isSubscriptionValid = () => {
  if (!subscriptionStatus) return true;
  const now = new Date();
  if (subscriptionStatus.plan === 'free') {
    return subscriptionStatus.trial_ends_at ? new Date(subscriptionStatus.trial_ends_at) > now : false;
  }
  return subscriptionStatus.subscription_ends_at ? new Date(subscriptionStatus.subscription_ends_at) > now : false;
};

// Expired পেজে রিডাইরেক্ট করুন, তবে কিছু পেজ বাদে
if (!isSubscriptionValid() && !['/subscription', '/payment', '/super-admin'].includes(location.pathname)) {
  return <Expired language={language} />;
}

  // মূল অ্যাপ (সেশন থাকলে)
  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      {/* সাইডবার */}
      <aside className={`fixed md:relative z-50 w-64 bg-white border-r border-gray-200 h-full transition-transform duration-300 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100">
          <h1 className="text-xl font-bold text-indigo-600 flex items-center gap-2">
            <Package className="w-6 h-6" /> RetailFlow
          </h1>
          <button onClick={() => setIsSidebarOpen(false)} className="md:hidden p-1 text-gray-600">
            <X className="w-5 h-5" />
          </button>
        </div>
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto h-[calc(100vh-4rem)]">
          {navItems.filter(item => item.roles.includes(userRole)).map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsSidebarOpen(false)}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition ${
                location.pathname === item.path
                  ? 'bg-indigo-50 text-indigo-600 font-medium'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              {item.icon} {item.name}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <Link to="/settings" onClick={() => setIsSidebarOpen(false)} className="flex items-center gap-3 text-gray-600 hover:bg-gray-50 px-4 py-3 rounded-xl transition mb-2">
            <SettingsIcon className="w-5 h-5" /> {language === 'bn' ? 'সেটিংস' : 'Settings'}
          </Link>
          <button onClick={handleLogout} className="flex items-center gap-3 text-red-600 hover:bg-red-50 px-4 py-3 rounded-xl transition w-full text-left">
            <LogOut className="w-5 h-5" /> {language === 'bn' ? 'লগআউট' : 'Logout'}
          </button>
        </div>
      </aside>

      {/* ওভারলে (মোবাইলে) */}
      {isSidebarOpen && (
        <div onClick={() => setIsSidebarOpen(false)} className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"></div>
      )}

      {/* মূল কন্টেন্ট */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsSidebarOpen(true)} className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-lg font-semibold text-gray-800 capitalize">
              {location.pathname === '/' ? (language === 'bn' ? 'ড্যাশবোর্ড' : 'Dashboard') : location.pathname.replace('/', '')}
            </h2>
            <select 
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              className="bg-gray-50 border border-gray-200 text-sm rounded-lg px-3 py-1.5 focus:outline-none hidden sm:block"
            >
              {branches.map(b => (
                <option key={b.id} value={b.name}>{b.name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex bg-gray-100 rounded-lg p-1">
              <button onClick={() => setLanguage('bn')} className={`px-3 py-1 rounded-md text-sm ${language === 'bn' ? 'bg-white shadow font-semibold' : 'text-gray-500'}`}>বাংলা</button>
              <button onClick={() => setLanguage('en')} className={`px-3 py-1 rounded-md text-sm ${language === 'en' ? 'bg-white shadow font-semibold' : 'text-gray-500'}`}>English</button>
            </div>
            <div className="flex items-center gap-1 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">
              <DollarSign className="w-4 h-4 text-gray-500" />
              <select onChange={handleCurrencyChange} className="bg-transparent text-sm focus:outline-none font-medium text-gray-700 cursor-pointer">
                <option value="BDT">BDT (৳)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="INR">INR (₹)</option>
                <option value="SAR">SAR (﷼)</option>
                <option value="AED">AED (د.إ)</option>
                <option value="MYR">MYR (RM)</option>
              </select>
            </div>
            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-full">
              <Bell className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
              {session?.user?.email?.[0].toUpperCase() || 'U'}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <Routes>
            <Route path="/" element={<Dashboard currency={currency} language={language} companyId={companyId} />} />
            <Route path="/products" element={<Products currency={currency} language={language} companyId={companyId} />} />
            <Route path="/pos" element={<POS currency={currency} language={language} companyId={companyId} />} />
            <Route path="/sales-history" element={<SalesHistory currency={currency} language={language} companyId={companyId} />} />
            <Route path="/customers" element={<Customers currency={currency} language={language} companyId={companyId} />} />
            <Route path="/purchases" element={<Purchases currency={currency} language={language} companyId={companyId} />} />
            <Route path="/suppliers" element={<Suppliers currency={currency} language={language} companyId={companyId} />} />
            <Route path="/staff" element={<Staff language={language} companyId={companyId} />} />
            <Route path="/staff-report" element={<StaffReport currency={currency} language={language} companyId={companyId} />} />
            <Route path="/expenses" element={<Expenses currency={currency} language={language} companyId={companyId} />} />
            <Route path="/reports" element={<Reports currency={currency} language={language} companyId={companyId} />} />
            <Route path="/advanced-reports" element={<AdvancedReports currency={currency} language={language} companyId={companyId} />} />
            <Route path="/settings" element={<Settings language={language} companyId={companyId} />} />
            <Route path="/shop" element={<Shop currency={currency} />} />
            <Route path="/subscription" element={<Subscription language={language} companyId={companyId} />} />
            <Route path="/super-admin" element={<SuperAdmin currency={currency} language={language} />} />
            <Route path="/payment" element={<Payment language={language} companyId={companyId} />} />
            <Route path="/reset-password" element={<ResetPassword language={language} />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}