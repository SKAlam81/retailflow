import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Plus, Truck } from 'lucide-react';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

export default function Suppliers({ currency, language }) {
  const [suppliers, setSuppliers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', email: '', address: '' });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const t = {
    bn: { title: 'সাপ্লায়ার', add: 'নতুন সাপ্লায়ার', name: 'নাম', phone: 'ফোন', email: 'ইমেইল', address: 'ঠিকানা', due: 'বাকি', cancel: 'বাতিল', save: 'সেভ', noData: 'কোনো সাপ্লায়ার পাওয়া যায়নি।' },
    en: { title: 'Suppliers', add: 'Add Supplier', name: 'Name', phone: 'Phone', email: 'Email', address: 'Address', due: 'Due Amount', cancel: 'Cancel', save: 'Save', noData: 'No suppliers found.' }
  }[language];

  const fetchSuppliers = async () => {
    setLoading(true);
    const { data } = await supabase.from('suppliers').select('*').order('id', { ascending: false });
    setSuppliers(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchSuppliers(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('suppliers').insert([{ name: formData.name, phone: formData.phone, email: formData.email, address: formData.address, due_amount: 0 }]);
    if (error) setToast({ message: error.message, type: 'error' });
    else {
      setToast({ message: language === 'bn' ? 'সাপ্লায়ার যোগ হয়েছে! 🎉' : 'Supplier added! 🎉', type: 'success' });
      setIsModalOpen(false);
      setFormData({ name: '', phone: '', email: '', address: '' });
      fetchSuppliers();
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
          <thead><tr className="bg-gray-50 text-gray-500 text-sm"><th className="p-4">{t.name}</th><th className="p-4">{t.phone}</th><th className="p-4">{t.email}</th><th className="p-4">{t.address}</th><th className="p-4">{t.due}</th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center"><div className="flex justify-center"><Spinner size="lg" /></div></td></tr>
            ) : suppliers.length === 0 ? (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">{t.noData}</td></tr>
            ) : (
              suppliers.map(s => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="p-4 flex items-center gap-2"><Truck className="w-4 h-4 text-gray-400" /> {s.name}</td>
                  <td className="p-4">{s.phone || '-'}</td>
                  <td className="p-4">{s.email || '-'}</td>
                  <td className="p-4">{s.address || '-'}</td>
                  <td className="p-4"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${s.due_amount > 0 ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>{currency.symbol} {s.due_amount}</span></td>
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
              <div><label className="block text-sm mb-1">{t.address}</label><textarea value={formData.address} onChange={(e) => setFormData({...formData, address: e.target.value})} className="w-full border rounded-lg px-3 py-2" rows="2"></textarea></div>
              <div className="flex justify-end gap-3"><button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600">{t.cancel}</button><button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">{t.save}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}