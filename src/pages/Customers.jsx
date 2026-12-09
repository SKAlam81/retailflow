import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Plus, User, MessageSquare } from 'lucide-react';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

export default function Customers({ currency, language, companyId }) {
  const [customers, setCustomers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const t = {
    bn: { title: 'কাস্টমার', add: 'নতুন কাস্টমার', name: 'নাম', phone: 'ফোন', email: 'ইমেইল', due: 'বাকি', cancel: 'বাতিল', save: 'সেভ', noData: 'কোনো কাস্টমার পাওয়া যায়নি।', sendSms: 'SMS পাঠান' },
    en: { title: 'Customers', add: 'Add Customer', name: 'Name', phone: 'Phone', email: 'Email', due: 'Due Amount', cancel: 'Cancel', save: 'Save', noData: 'No customers found.', sendSms: 'Send SMS' }
  }[language];

  const fetchCustomers = async () => {
    setLoading(true);
    let query = supabase.from('customers').select('*').order('id', { ascending: false });
    if (companyId) query = query.eq('company_id', companyId);
    const { data } = await query;
    setCustomers(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchCustomers(); }, [companyId]);

  const sendReminderSMS = async (customer) => {
    if (!customer.phone) {
      alert(language === 'bn' ? 'কাস্টমারের ফোন নম্বর নেই!' : 'Customer phone number is missing!');
      return;
    }
    if (customer.due_amount <= 0) {
      alert(language === 'bn' ? 'এই কাস্টমারের কোনো বাকি নেই।' : 'This customer has no due amount.');
      return;
    }

    const message = language === 'bn' 
      ? `প্রিয় ${customer.name}, আপনার কাছে ৳${customer.due_amount} বাকি আছে। অনুগ্রহ করে পরিশোধ করুন। - RetailFlow`
      : `Dear ${customer.name}, you have a due amount of ৳${customer.due_amount}. Please pay soon. - RetailFlow`;

    // ডেমোর জন্য শুধু ডাটাবেসে লগ করছি (আসল SMS গেটওয়ে API এখানে কল করবেন)
    const { error } = await supabase.from('sms_logs').insert([{
      company_id: companyId,
      customer_id: customer.id,
      phone: customer.phone,
      message: message,
      status: 'sent',
    }]);

    if (error) {
      setToast({ message: 'Failed: ' + error.message, type: 'error' });
    } else {
      setToast({ message: language === 'bn' ? 'SMS পাঠানো হয়েছে! 📱' : 'SMS sent successfully! 📱', type: 'success' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('customers').insert([{ 
      name: formData.name, 
      phone: formData.phone, 
      email: formData.email, 
      due_amount: 0,
      company_id: companyId,
    }]);
    if (error) setToast({ message: error.message, type: 'error' });
    else {
      setToast({ message: language === 'bn' ? 'কাস্টমার যোগ হয়েছে! 🎉' : 'Customer added! 🎉', type: 'success' });
      setIsModalOpen(false);
      setFormData({ name: '', phone: '', email: '' });
      fetchCustomers();
    }
  };

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">{t.title}</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"><Plus className="w-5 h-5" /> {t.add}</button>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              <th className="p-4">{t.name}</th>
              <th className="p-4">{t.phone}</th>
              <th className="p-4">{t.email}</th>
              <th className="p-4">{t.due}</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center"><div className="flex justify-center"><Spinner size="lg" /></div></td></tr>
            ) : customers.length === 0 ? (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">{t.noData}</td></tr>
            ) : (
              customers.map(c => (
                <tr key={c.id} className="hover:bg-gray-50">
                  <td className="p-4 flex items-center gap-2"><User className="w-4 h-4 text-gray-400" /> {c.name}</td>
                  <td className="p-4">{c.phone || '-'}</td>
                  <td className="p-4">{c.email || '-'}</td>
                  <td className="p-4"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${c.due_amount > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{currency.symbol} {c.due_amount}</span></td>
                  <td className="p-4">
                    <button 
                      onClick={() => sendReminderSMS(c)}
                      className="bg-green-500 text-white px-3 py-1 rounded text-sm hover:bg-green-600 flex items-center gap-1"
                    >
                      <MessageSquare className="w-4 h-4" /> {t.sendSms}
                    </button>
                  </td>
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
              <div><label className="block text-sm mb-1">{t.name}</label><input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border rounded-lg px-3 py-2" /></div>
              <div><label className="block text-sm mb-1">{t.phone}</label><input type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full border rounded-lg px-3 py-2" /></div>
              <div><label className="block text-sm mb-1">{t.email}</label><input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full border rounded-lg px-3 py-2" /></div>
              <div className="flex justify-end gap-3"><button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600">{t.cancel}</button><button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">{t.save}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}