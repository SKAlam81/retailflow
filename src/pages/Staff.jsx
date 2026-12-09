import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Plus, Trash2, User } from 'lucide-react';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

export default function Staff({ language }) {
  const [staff, setStaff] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', role: 'Salesman' });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const t = {
    bn: { title: 'কর্মচারী', add: 'নতুন কর্মচারী', name: 'নাম', phone: 'ফোন', role: 'পদবি', cancel: 'বাতিল', save: 'সেভ', roles: ['Salesman', 'Manager', 'Cashier', 'Accountant', 'Other'], noData: 'কোনো কর্মচারী পাওয়া যায়নি।' },
    en: { title: 'Staff', add: 'Add Staff', name: 'Name', phone: 'Phone', role: 'Role', cancel: 'Cancel', save: 'Save', roles: ['Salesman', 'Manager', 'Cashier', 'Accountant', 'Other'], noData: 'No staff found.' }
  }[language];

  const fetchStaff = async () => {
    setLoading(true);
    const { data } = await supabase.from('staff').select('*').order('id', { ascending: false });
    setStaff(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchStaff(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('staff').insert([{ name: formData.name, phone: formData.phone, role: formData.role }]);
    if (error) setToast({ message: error.message, type: 'error' });
    else {
      setToast({ message: language === 'bn' ? 'কর্মচারী যোগ হয়েছে! 🎉' : 'Staff added! 🎉', type: 'success' });
      setIsModalOpen(false);
      setFormData({ name: '', phone: '', role: 'Salesman' });
      fetchStaff();
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure?')) return;
    const { error } = await supabase.from('staff').delete().eq('id', id);
    if (error) setToast({ message: error.message, type: 'error' });
    else {
      setToast({ message: language === 'bn' ? 'কর্মচারী ডিলিট হয়েছে!' : 'Staff deleted!', type: 'success' });
      fetchStaff();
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
          <thead><tr className="bg-gray-50 text-gray-500 text-sm"><th className="p-4">{t.name}</th><th className="p-4">{t.phone}</th><th className="p-4">{t.role}</th><th className="p-4">Action</th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="4" className="p-8 text-center"><div className="flex justify-center"><Spinner size="lg" /></div></td></tr>
            ) : staff.length === 0 ? (
              <tr><td colSpan="4" className="p-8 text-center text-gray-500">{t.noData}</td></tr>
            ) : (
              staff.map(s => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="p-4 flex items-center gap-2"><User className="w-4 h-4 text-gray-400" /> {s.name}</td>
                  <td className="p-4">{s.phone || '-'}</td>
                  <td className="p-4">{s.role}</td>
                  <td className="p-4"><button onClick={() => handleDelete(s.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button></td>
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
              <div><label className="block text-sm mb-1">{t.role}</label><select value={formData.role} onChange={(e) => setFormData({...formData, role: e.target.value})} className="w-full border rounded-lg px-3 py-2">{t.roles.map(r => <option key={r} value={r}>{r}</option>)}</select></div>
              <div className="flex justify-end gap-3"><button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600">{t.cancel}</button><button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">{t.save}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}