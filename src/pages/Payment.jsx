import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../supabase';
import { CreditCard, CheckCircle, Clock, XCircle } from 'lucide-react';

export default function Payment({ language, companyId }) {
  const [payments, setPayments] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [searchParams] = useSearchParams();

  const initialPlan = searchParams.get('plan') || 'basic';

  const [formData, setFormData] = useState({ 
    plan: initialPlan, 
    method: 'bkash', 
    transaction_id: '' 
  });

  // URL থেকে প্ল্যান প্যারামিটার আসলে সেটি সেট করুন
  useEffect(() => {
    const planFromUrl = searchParams.get('plan');
    if (planFromUrl) {
      setFormData(prev => ({ ...prev, plan: planFromUrl }));
      setIsModalOpen(true); // সরাসরি মডাল খুলে দিন
    }
  }, [searchParams]);

  const t = {
    bn: {
      title: 'পেমেন্ট', add: 'নতুন পেমেন্ট', plan: 'প্ল্যান', amount: 'পরিমাণ', method: 'মাধ্যম',
      transactionId: 'ট্রানজেকশন আইডি', status: 'স্ট্যাটাস', date: 'তারিখ', noPayments: 'কোনো পেমেন্ট পাওয়া যায়নি।',
      cancel: 'বাতিল', save: 'সাবমিট করুন', pending: 'অপেক্ষমাণ', verified: 'ভেরিফাইড', rejected: 'বাতিল'
    },
    en: {
      title: 'Payments', add: 'New Payment', plan: 'Plan', amount: 'Amount', method: 'Method',
      transactionId: 'Transaction ID', status: 'Status', date: 'Date', noPayments: 'No payments found.',
      cancel: 'Cancel', save: 'Submit', pending: 'Pending', verified: 'Verified', rejected: 'Rejected'
    }
  }[language];

  const plans = {
    basic: { name: 'Basic', amount: 999 },
    premium: { name: 'Premium', amount: 1999 },
  };

  const fetchPayments = async () => {
    if (!companyId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const { data } = await supabase.from('payments').select('*').eq('company_id', companyId).order('id', { ascending: false });
    setPayments(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchPayments();
  }, [companyId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!companyId) {
      return alert('Company not found. Please refresh the page.');
    }
    const { error } = await supabase.from('payments').insert([{
      company_id: companyId,
      amount: plans[formData.plan].amount,
      method: formData.method,
      transaction_id: formData.transaction_id,
      plan: formData.plan,
      status: 'pending',
    }]);

    if (error) setToast({ message: error.message, type: 'error' });
    else {
      setToast({ message: language === 'bn' ? 'পেমেন্ট সাবমিট হয়েছে! অ্যাডমিন ভেরিফাই করবেন।' : 'Payment submitted! Admin will verify.', type: 'success' });
      setIsModalOpen(false);
      setFormData({ plan: 'basic', method: 'bkash', transaction_id: '' });
      fetchPayments();
    }
  };

  const getStatusIcon = (status) => {
    if (status === 'verified') return <CheckCircle className="w-4 h-4 text-green-600" />;
    if (status === 'rejected') return <XCircle className="w-4 h-4 text-red-600" />;
    return <Clock className="w-4 h-4 text-yellow-600" />;
  };

  return (
    <div>
      {toast && (
        <div className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg ${toast.type === 'success' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'}`}>
          {toast.message}
        </div>
      )}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">{t.title}</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2">
          <CreditCard className="w-5 h-5" /> {t.add}
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              <th className="p-4">{t.plan}</th>
              <th className="p-4">{t.amount}</th>
              <th className="p-4">{t.method}</th>
              <th className="p-4">{t.transactionId}</th>
              <th className="p-4">{t.status}</th>
              <th className="p-4">{t.date}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="6" className="p-8 text-center">Loading...</td></tr>
            ) : payments.length === 0 ? (
              <tr><td colSpan="6" className="p-8 text-center text-gray-500">{t.noPayments}</td></tr>
            ) : (
              payments.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="p-4 capitalize">{p.plan}</td>
                  <td className="p-4">৳{p.amount}</td>
                  <td className="p-4 uppercase">{p.method}</td>
                  <td className="p-4 font-mono text-sm">{p.transaction_id || '-'}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(p.status)}
                      <span className="capitalize">{t[p.status] || p.status}</span>
                    </div>
                  </td>
                  <td className="p-4 text-sm text-gray-500">{new Date(p.created_at).toLocaleDateString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">{t.add}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm mb-1">{t.plan}</label>
                <select value={formData.plan} onChange={(e) => setFormData({...formData, plan: e.target.value})} className="w-full border rounded-lg px-3 py-2">
                  <option value="basic">Basic (৳999)</option>
                  <option value="premium">Premium (৳1999)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm mb-1">{t.method}</label>
                <select value={formData.method} onChange={(e) => setFormData({...formData, method: e.target.value})} className="w-full border rounded-lg px-3 py-2">
                  <optgroup label={language === 'bn' ? 'লোকাল পেমেন্ট' : 'Local Payments'}>
                    <option value="bkash">bKash</option>
                    <option value="nagad">Nagad</option>
                    <option value="rocket">Rocket</option>
                  </optgroup>
                  <optgroup label={language === 'bn' ? 'গ্লোবাল পেমেন্ট' : 'Global Payments'}>
                    <option value="payoneer">Payoneer</option>
                    <option value="binance">Binance (USDT)</option>
                    <option value="bank">Bank Transfer</option>
                    <option value="paypal" disabled>PayPal (Coming Soon)</option>
                    <option value="stripe" disabled>Stripe (Coming Soon)</option>
                  </optgroup>
                </select>
              </div>
              <div>
                <label className="block text-sm mb-1">{t.transactionId}</label>
                <input type="text" required value={formData.transaction_id} onChange={(e) => setFormData({...formData, transaction_id: e.target.value})} className="w-full border rounded-lg px-3 py-2" placeholder="e.g. 8N7A2X9B" />
              </div>
              <div className="flex justify-end gap-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600">{t.cancel}</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">{t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}