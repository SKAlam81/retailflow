import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Plus, Trash2, Wallet } from 'lucide-react';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

export default function Expenses({ currency, language }) {
  const [expenses, setExpenses] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ title: '', amount: '', category: '' });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const t = {
    bn: { title: 'খরচ', add: 'নতুন খরচ যোগ করুন', expTitle: 'খরচের বিবরণ', amount: 'পরিমাণ', category: 'ক্যাটাগরি', date: 'তারিখ', cancel: 'বাতিল', save: 'সেভ', selectCat: 'ক্যাটাগরি বেছে নিন', categories: ['দোকান ভাড়া', 'বিদ্যুৎ বিল', 'কর্মচারী বেতন', 'পরিবহন', 'মার্কেটিং', 'অন্যান্য'], noData: 'কোনো খরচ পাওয়া যায়নি।', total: 'মোট খরচ' },
    en: { title: 'Expenses', add: 'Add Expense', expTitle: 'Expense Title', amount: 'Amount', category: 'Category', date: 'Date', cancel: 'Cancel', save: 'Save', selectCat: 'Select Category', categories: ['Shop Rent', 'Electricity Bill', 'Staff Salary', 'Transport', 'Marketing', 'Others'], noData: 'No expenses found.', total: 'Total Expenses' }
  }[language];

  const fetchExpenses = async () => {
    setLoading(true);
    const { data } = await supabase.from('expenses').select('*').order('id', { ascending: false });
    setExpenses(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchExpenses(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('expenses').insert([{ title: formData.title, amount: parseFloat(formData.amount) || 0, category: formData.category }]);
    if (error) setToast({ message: error.message, type: 'error' });
    else {
      setToast({ message: language === 'bn' ? 'খরচ যোগ হয়েছে! 🎉' : 'Expense added! 🎉', type: 'success' });
      setIsModalOpen(false);
      setFormData({ title: '', amount: '', category: '' });
      fetchExpenses();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    const { error } = await supabase.from('expenses').delete().eq('id', id);
    if (error) setToast({ message: error.message, type: 'error' });
    else {
      setToast({ message: language === 'bn' ? 'খরচ ডিলিট হয়েছে!' : 'Expense deleted!', type: 'success' });
      fetchExpenses();
    }
  };

  const totalExpense = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold">{t.title}</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2"><Plus className="w-5 h-5" /> {t.add}</button>
      </div>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
        <div className="flex items-center gap-3">
          <Wallet className="w-8 h-8 text-indigo-600" />
          <div><p className="text-gray-500 text-sm">{t.total}</p><h3 className="text-2xl font-bold text-indigo-600">{currency.symbol} {totalExpense.toLocaleString()}</h3></div>
        </div>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead><tr className="bg-gray-50 text-gray-500 text-sm"><th className="p-4">{t.expTitle}</th><th className="p-4">{t.category}</th><th className="p-4">{t.amount}</th><th className="p-4">{t.date}</th><th className="p-4">Action</th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="5" className="p-8 text-center"><div className="flex justify-center"><Spinner size="lg" /></div></td></tr>
            ) : expenses.length === 0 ? (
              <tr><td colSpan="5" className="p-8 text-center text-gray-500">{t.noData}</td></tr>
            ) : (
              expenses.map(exp => (
                <tr key={exp.id} className="hover:bg-gray-50">
                  <td className="p-4 font-medium">{exp.title}</td>
                  <td className="p-4">{exp.category || '-'}</td>
                  <td className="p-4 font-semibold text-red-600">{currency.symbol} {exp.amount}</td>
                  <td className="p-4 text-gray-500 text-sm">{new Date(exp.date).toLocaleDateString()}</td>
                  <td className="p-4"><button onClick={() => handleDelete(exp.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button></td>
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
              <div><label className="block text-sm mb-1">{t.expTitle}</label><input type="text" required value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full border rounded-lg px-3 py-2" /></div>
              <div><label className="block text-sm mb-1">{t.category}</label><select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})} className="w-full border rounded-lg px-3 py-2"><option value="">{t.selectCat}</option>{t.categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}</select></div>
              <div><label className="block text-sm mb-1">{t.amount}</label><input type="number" required value={formData.amount} onChange={(e) => setFormData({...formData, amount: e.target.value})} className="w-full border rounded-lg px-3 py-2" /></div>
              <div className="flex justify-end gap-3"><button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600">{t.cancel}</button><button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">{t.save}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}