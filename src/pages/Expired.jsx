import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CreditCard, LogOut } from 'lucide-react';
import { supabase } from '../supabase';

export default function Expired({ language }) {
  const t = {
    bn: {
      title: 'আপনার সাবস্ক্রিপশন শেষ হয়েছে!',
      message: 'আপনার ট্রায়াল বা সাবস্ক্রিপশনের মেয়াদ শেষ হয়ে গেছে। সেবা চালিয়ে যেতে অনুগ্রহ করে প্ল্যান রিনিউ করুন।',
      renew: 'প্ল্যান রিনিউ করুন',
      logout: 'লগআউট'
    },
    en: {
      title: 'Your Subscription Has Expired!',
      message: 'Your trial or subscription has ended. Please renew your plan to continue using the service.',
      renew: 'Renew Plan',
      logout: 'Logout'
    }
  }[language];

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md text-center">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-10 h-10 text-red-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-800 mb-3">{t.title}</h1>
        <p className="text-gray-600 mb-8">{t.message}</p>
        
        <Link 
          to="/subscription" 
          className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition flex items-center justify-center gap-2 mb-3"
        >
          <CreditCard className="w-5 h-5" /> {t.renew}
        </Link>
        
        <button 
          onClick={handleLogout}
          className="w-full text-gray-500 hover:text-red-600 py-2 text-sm flex items-center justify-center gap-1"
        >
          <LogOut className="w-4 h-4" /> {t.logout}
        </button>
      </div>
    </div>
  );
}