import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Building2, DollarSign, CheckCircle, Calendar, Clock, XCircle } from 'lucide-react';

export default function SuperAdmin({ currency, language }) {
  const [companies, setCompanies] = useState([]);
  const [pendingPayments, setPendingPayments] = useState([]);
  const [stats, setStats] = useState({ totalCompanies: 0, totalRevenue: 0, activeSubscriptions: 0, trialCount: 0 });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const t = {
    bn: {
      title: 'সুপার অ্যাডমিন প্যানেল', totalCompanies: 'মোট কোম্পানি', totalRevenue: 'মোট আয়',
      activeSubscriptions: 'সক্রিয় সাবস্ক্রিপশন', trialCount: 'ট্রায়ালে আছে',
      companyName: 'কোম্পানির নাম', plan: 'প্ল্যান', status: 'স্ট্যাটাস',
      trialEnds: 'ট্রায়াল শেষ', subscriptionEnds: 'সাবস্ক্রিপশন শেষ', noCompanies: 'কোনো কোম্পানি পাওয়া যায়নি।',
      pendingPayments: 'অপেক্ষমাণ পেমেন্ট', company: 'কোম্পানি', amount: 'পরিমাণ', method: 'মাধ্যম',
      transactionId: 'ট্রানজেকশন আইডি', action: 'অ্যাকশন', verify: 'ভেরিফাই', reject: 'বাতিল',
      noPending: 'কোনো অপেক্ষমাণ পেমেন্ট নেই।'
    },
    en: {
      title: 'Super Admin Panel', totalCompanies: 'Total Companies', totalRevenue: 'Total Revenue',
      activeSubscriptions: 'Active Subscriptions', trialCount: 'On Trial',
      companyName: 'Company Name', plan: 'Plan', status: 'Status',
      trialEnds: 'Trial Ends', subscriptionEnds: 'Subscription Ends', noCompanies: 'No companies found.',
      pendingPayments: 'Pending Payments', company: 'Company', amount: 'Amount', method: 'Method',
      transactionId: 'Transaction ID', action: 'Action', verify: 'Verify', reject: 'Reject',
      noPending: 'No pending payments.'
    }
  }[language];

  const fetchData = async () => {
    setLoading(true);
    // ১. সব কোম্পানি লোড (সাবস্ক্রিপশনসহ)
    const { data: companiesData } = await supabase
      .from('companies')
      .select('*, subscriptions(*)')
      .order('id', { ascending: false });

    // ২. অপেক্ষমাণ পেমেন্ট লোড
    const { data: paymentsData } = await supabase
      .from('payments')
      .select('*, companies(name)')
      .eq('status', 'pending')
      .order('id', { ascending: false });

    // ৩. স্ট্যাটস হিসাব
    let totalRevenue = 0;
    let activeSubscriptions = 0;
    let trialCount = 0;

    const enrichedCompanies = (companiesData || []).map(company => {
      const sub = company.subscriptions?.[0];
      if (sub) {
        if (sub.plan === 'basic') totalRevenue += 999;
        if (sub.plan === 'premium') totalRevenue += 1999;
        if (sub.status === 'active') activeSubscriptions++;
        if (sub.plan === 'free' && new Date(sub.trial_ends_at) > new Date()) trialCount++;
      }
      return { ...company, subscription: sub };
    });

    setCompanies(enrichedCompanies);
    setPendingPayments(paymentsData || []);
    setStats({
      totalCompanies: enrichedCompanies.length,
      totalRevenue,
      activeSubscriptions,
      trialCount,
    });
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, []);

  const handleVerifyPayment = async (paymentId, status) => {
    // ১. পেমেন্ট স্ট্যাটাস আপডেট
    const { error } = await supabase.from('payments').update({ status }).eq('id', paymentId);
    if (error) return alert(error.message);

    // ২. যদি ভেরিফাই হয়, সাবস্ক্রিপশন আপগ্রেড করুন
    if (status === 'verified') {
      const payment = pendingPayments.find(p => p.id === paymentId);
      if (payment) {
        await supabase.from('subscriptions').update({
          plan: payment.plan,
          status: 'active',
          subscription_ends_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        }).eq('company_id', payment.company_id);
      }
    }

    setToast({ 
      message: status === 'verified' ? 'Payment Verified! 🎉' : 'Payment Rejected!', 
      type: status === 'verified' ? 'success' : 'error' 
    });
    setTimeout(() => setToast(null), 3000);

    // ৩. রিফ্রেশ
    fetchData();
  };

  if (loading) return <div className="flex items-center justify-center h-64">Loading...</div>;

  return (
    <div>
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg ${toast.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'}`}>
          {toast.message}
        </div>
      )}

      <h2 className="text-2xl font-bold text-gray-800 mb-6">{t.title}</h2>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-indigo-600 mb-2"><Building2 className="w-5 h-5" /><span className="text-sm font-medium">{t.totalCompanies}</span></div>
          <h3 className="text-2xl font-bold">{stats.totalCompanies}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-green-600 mb-2"><DollarSign className="w-5 h-5" /><span className="text-sm font-medium">{t.totalRevenue}</span></div>
          <h3 className="text-2xl font-bold">{currency.symbol} {stats.totalRevenue.toLocaleString()}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-blue-600 mb-2"><CheckCircle className="w-5 h-5" /><span className="text-sm font-medium">{t.activeSubscriptions}</span></div>
          <h3 className="text-2xl font-bold">{stats.activeSubscriptions}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-yellow-600 mb-2"><Calendar className="w-5 h-5" /><span className="text-sm font-medium">{t.trialCount}</span></div>
          <h3 className="text-2xl font-bold">{stats.trialCount}</h3>
        </div>
      </div>

      {/* Companies Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold">{language === 'bn' ? 'সব কোম্পানি' : 'All Companies'}</h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              <th className="p-4 font-medium">{t.companyName}</th>
              <th className="p-4 font-medium">{t.plan}</th>
              <th className="p-4 font-medium">{t.status}</th>
              <th className="p-4 font-medium">{t.trialEnds}</th>
              <th className="p-4 font-medium">{t.subscriptionEnds}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {companies.length === 0 ? (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">{t.noCompanies}</td></tr>
            ) : (
              companies.map((company) => {
                const sub = company.subscription;
                const trialDays = sub?.trial_ends_at 
                  ? Math.max(0, Math.ceil((new Date(sub.trial_ends_at) - new Date()) / (1000 * 60 * 60 * 24)))
                  : 0;
                return (
                  <tr key={company.id} className="hover:bg-gray-50">
                    <td className="p-4 font-medium text-gray-800">{company.name}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        sub?.plan === 'premium' ? 'bg-purple-100 text-purple-700' :
                        sub?.plan === 'basic' ? 'bg-indigo-100 text-indigo-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {sub?.plan || 'free'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        sub?.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {sub?.status || 'N/A'}
                      </span>
                    </td>
                    <td className="p-4 text-gray-600">
                      {sub?.plan === 'free' ? `${trialDays} days` : '-'}
                    </td>
                    <td className="p-4 text-gray-600">
                      {sub?.subscription_ends_at ? new Date(sub.subscription_ends_at).toLocaleDateString() : '-'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pending Payments Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold flex items-center gap-2"><Clock className="w-5 h-5 text-yellow-600" /> {t.pendingPayments}</h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              <th className="p-4">{t.company}</th>
              <th className="p-4">{t.plan}</th>
              <th className="p-4">{t.amount}</th>
              <th className="p-4">{t.method}</th>
              <th className="p-4">{t.transactionId}</th>
              <th className="p-4">{t.action}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {pendingPayments.length === 0 ? (
              <tr><td colSpan="6" className="p-8 text-center text-gray-500">{t.noPending}</td></tr>
            ) : (
              pendingPayments.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="p-4 font-medium">{p.companies?.name || 'N/A'}</td>
                  <td className="p-4 capitalize">{p.plan}</td>
                  <td className="p-4 font-semibold">{currency.symbol} {p.amount}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 rounded text-xs font-semibold uppercase bg-indigo-50 text-indigo-700">{p.method}</span>
                  </td>
                  <td className="p-4 font-mono text-sm">{p.transaction_id || '-'}</td>
                  <td className="p-4 flex gap-2">
                    <button 
                      onClick={() => handleVerifyPayment(p.id, 'verified')} 
                      className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm flex items-center gap-1"
                    >
                      <CheckCircle className="w-4 h-4" /> {t.verify}
                    </button>
                    <button 
                      onClick={() => handleVerifyPayment(p.id, 'rejected')} 
                      className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm flex items-center gap-1"
                    >
                      <XCircle className="w-4 h-4" /> {t.reject}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}