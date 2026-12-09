import React, { useState } from 'react';
import { Save, Store, Upload, Plus, Trash2, MapPin } from 'lucide-react';

export default function Settings({ language }) {
  const [businessInfo, setBusinessInfo] = useState({ name: 'RetailFlow', phone: '+880 1700-000000', address: 'Dhaka, Bangladesh', logo: null });
  const [branches, setBranches] = useState([{ id: 1, name: 'Main Branch', address: 'Dhaka' }, { id: 2, name: 'Branch 2', address: 'Chittagong' }]);
  const [newBranch, setNewBranch] = useState({ name: '', address: '' });

  const t = {
    bn: { title: 'সেটিংস', business: 'ব্যবসার তথ্য', name: 'ব্যবসার নাম', phone: 'ফোন', address: 'ঠিকানা', upload: 'লোগো আপলোড', branch: 'ব্রাঞ্চ ম্যানেজমেন্ট', brName: 'ব্রাঞ্চের নাম', brAddress: 'ব্রাঞ্চের ঠিকানা', add: 'যোগ করুন', save: 'সেভ করুন', saved: 'সেভ হয়েছে!' },
    en: { title: 'Settings', business: 'Business Information', name: 'Business Name', phone: 'Phone', address: 'Address', upload: 'Upload Logo', branch: 'Branch Management', brName: 'Branch Name', brAddress: 'Branch Address', add: 'Add', save: 'Save Changes', saved: 'Saved successfully!' }
  }[language];

  const [saved, setSaved] = useState(false);

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setBusinessInfo({ ...businessInfo, logo: reader.result });
      reader.readAsDataURL(file);
    }
  };

  const addBranch = () => {
    if (!newBranch.name.trim()) return;
    setBranches([...branches, { id: Date.now(), ...newBranch }]);
    setNewBranch({ name: '', address: '' });
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="max-w-3xl space-y-6">
      <h2 className="text-2xl font-bold">{t.title}</h2>

      <div className="bg-white rounded-2xl shadow-sm border p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b"><Store className="w-6 h-6 text-indigo-600" /><h3 className="text-lg font-bold">{t.business}</h3></div>
        <form className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-xl bg-gray-100 border-2 border-dashed flex items-center justify-center overflow-hidden">
              {businessInfo.logo ? <img src={businessInfo.logo} alt="Logo" className="w-full h-full object-cover" /> : <Upload className="w-6 h-6 text-gray-400" />}
            </div>
            <label className="cursor-pointer bg-white border px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50">
              {t.upload}<input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>
          <div><label className="block text-sm font-medium mb-1">{t.name}</label><input type="text" value={businessInfo.name} onChange={(e) => setBusinessInfo({ ...businessInfo, name: e.target.value })} className="w-full border rounded-lg px-3 py-2" /></div>
          <div><label className="block text-sm font-medium mb-1">{t.phone}</label><input type="text" value={businessInfo.phone} onChange={(e) => setBusinessInfo({ ...businessInfo, phone: e.target.value })} className="w-full border rounded-lg px-3 py-2" /></div>
          <div><label className="block text-sm font-medium mb-1">{t.address}</label><textarea value={businessInfo.address} onChange={(e) => setBusinessInfo({ ...businessInfo, address: e.target.value })} className="w-full border rounded-lg px-3 py-2" rows="2"></textarea></div>
        </form>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border p-6">
        <div className="flex items-center gap-3 mb-6 pb-4 border-b"><MapPin className="w-6 h-6 text-indigo-600" /><h3 className="text-lg font-bold">{t.branch}</h3></div>
        <div className="space-y-3 mb-6">
          {branches.map(b => (
            <div key={b.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg border">
              <div><p className="font-medium">{b.name}</p><p className="text-sm text-gray-500">{b.address}</p></div>
              <button onClick={() => setBranches(branches.filter(x => x.id !== b.id))} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
        <div className="flex flex-col sm:flex-row gap-3 items-end bg-gray-50 p-4 rounded-xl border">
          <div className="flex-1 w-full"><label className="block text-xs font-medium mb-1">{t.brName}</label><input type="text" value={newBranch.name} onChange={(e) => setNewBranch({ ...newBranch, name: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
          <div className="flex-1 w-full"><label className="block text-xs font-medium mb-1">{t.brAddress}</label><input type="text" value={newBranch.address} onChange={(e) => setNewBranch({ ...newBranch, address: e.target.value })} className="w-full border rounded-lg px-3 py-2 text-sm" /></div>
          <button onClick={addBranch} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm h-10"><Plus className="w-4 h-4" /> {t.add}</button>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button onClick={handleSave} className="bg-indigo-600 text-white px-6 py-2 rounded-lg flex items-center gap-2"><Save className="w-4 h-4" /> {t.save}</button>
        {saved && <span className="text-green-600 text-sm font-medium">{t.saved}</span>}
      </div>
    </div>
  );
}