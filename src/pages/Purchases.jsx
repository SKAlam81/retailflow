import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Plus } from 'lucide-react';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

const defaultCategories = {
  "Women's Fashion": ["Cloths", "Shoes", "Cosmetics", "Bags", "Jewelry"],
  "Men's Fashion": ["Shirts", "Pants", "Shoes", "Watches", "Accessories"],
  "Electronics": ["Mobile", "Laptop", "Gadgets", "Home Appliances"],
  "Grocery": ["Rice", "Oil", "Vegetables", "Fruits", "Snacks"],
};

export default function Purchases({ currency, language, companyId }) {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ supplier_id: '', product_id: '', category: '', sub_category: '', size: '', color: '', quantity: '', cost_price: '' });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const t = {
    bn: { title: 'ক্রয়', add: 'নতুন ক্রয়', supplier: 'সাপ্লায়ার', product: 'প্রোডাক্ট', category: 'ক্যাটাগরি', subCategory: 'সাব-ক্যাটাগরি', size: 'সাইজ', color: 'কালার', qty: 'পরিমাণ', cost: 'ক্রয়মূল্য', total: 'মোট খরচ', cancel: 'বাতিল', save: 'সেভ', selectCat: 'ক্যাটাগরি বেছে নিন', selectSub: 'সাব-ক্যাটাগরি বেছে নিন', selectProduct: 'প্রোডাক্ট বেছে নিন', noData: 'কোনো ক্রয় পাওয়া যায়নি।' },
    en: { title: 'Purchases', add: 'Add Purchase', supplier: 'Supplier', product: 'Product', category: 'Category', subCategory: 'Sub-Category', size: 'Size', color: 'Color', qty: 'Quantity', cost: 'Cost Price', total: 'Total Cost', cancel: 'Cancel', save: 'Save', selectCat: 'Select Category', selectSub: 'Select Sub-Category', selectProduct: 'Select Product', noData: 'No purchases found.' }
  }[language];

  const fetchData = async () => {
    setLoading(true);
    let purchaseQuery = supabase.from('purchases').select('*, suppliers(name), products(name)').order('id', { ascending: false });
    let supplierQuery = supabase.from('suppliers').select('*');
    let productQuery = supabase.from('products').select('*');
    if (companyId) {
      purchaseQuery = purchaseQuery.eq('company_id', companyId);
      supplierQuery = supplierQuery.eq('company_id', companyId);
      productQuery = productQuery.eq('company_id', companyId);
    }
    const { data: purchaseData } = await purchaseQuery;
    const { data: supplierData } = await supplierQuery;
    const { data: productData } = await productQuery;
    setPurchases(purchaseData || []);
    setSuppliers(supplierData || []);
    setProducts(productData || []);
    setLoading(false);
  };

  useEffect(() => {
  if (companyId) {
    fetchData();
  } else {
    setLoading(false); // companyId না থাকলে লোডিং বন্ধ
  }
}, [companyId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const qty = parseInt(formData.quantity) || 0;
    const cost = parseFloat(formData.cost_price) || 0;
    const { error } = await supabase.from('purchases').insert([{
      supplier_id: formData.supplier_id || null,
      product_id: formData.product_id,
      category: formData.category,
      sub_category: formData.sub_category,
      size: formData.size,
      color: formData.color,
      quantity: qty,
      cost_price: cost,
      total_cost: qty * cost,
      company_id: companyId,
    }]);
    if (error) return setToast({ message: error.message, type: 'error' });
    const product = products.find(p => p.id.toString() === formData.product_id);
    if (product) await supabase.from('products').update({ stock: product.stock + qty }).eq('id', product.id);
    setToast({ message: language === 'bn' ? 'ক্রয় সফলভাবে রেকর্ড হয়েছে! 🎉' : 'Purchase recorded! 🎉', type: 'success' });
    setIsModalOpen(false);
    setFormData({ supplier_id: '', product_id: '', category: '', sub_category: '', size: '', color: '', quantity: '', cost_price: '' });
    fetchData();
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
          <thead><tr className="bg-gray-50 text-gray-500 text-sm"><th className="p-4">{t.product}</th><th className="p-4">{t.category}</th><th className="p-4">{t.supplier}</th><th className="p-4">{t.qty}</th><th className="p-4">{t.cost}</th><th className="p-4">{t.total}</th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="6" className="p-8 text-center"><div className="flex justify-center"><Spinner size="lg" /></div></td></tr>
            ) : purchases.length === 0 ? (
              <tr><td colSpan="6" className="p-8 text-center text-gray-500">{t.noData}</td></tr>
            ) : (
              purchases.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="p-4 font-medium">{p.products?.name || 'N/A'} {p.size && <span className="text-xs bg-gray-200 px-1 rounded ml-1">Size: {p.size}</span>} {p.color && <span className="text-xs bg-gray-200 px-1 rounded ml-1">Color: {p.color}</span>}</td>
                  <td className="p-4">{p.category || '-'}</td>
                  <td className="p-4">{p.suppliers?.name || 'N/A'}</td>
                  <td className="p-4">{p.quantity} pcs</td>
                  <td className="p-4">{currency.symbol} {p.cost_price}</td>
                  <td className="p-4 font-semibold">{currency.symbol} {p.total_cost}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">{t.add}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div><label className="block text-sm mb-1">{t.supplier}</label><select required value={formData.supplier_id} onChange={(e) => setFormData({...formData, supplier_id: e.target.value})} className="w-full border rounded-lg px-3 py-2"><option value="">Select</option>{suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select></div>
              <div><label className="block text-sm mb-1">{t.product}</label><select required value={formData.product_id} onChange={(e) => setFormData({...formData, product_id: e.target.value})} className="w-full border rounded-lg px-3 py-2"><option value="">{t.selectProduct}</option>{products.map(p => <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>)}</select></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm mb-1">{t.category}</label><select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value, sub_category: ''})} className="w-full border rounded-lg px-3 py-2"><option value="">{t.selectCat}</option>{Object.keys(defaultCategories).map(cat => <option key={cat} value={cat}>{cat}</option>)}</select></div>
                <div><label className="block text-sm mb-1">{t.subCategory}</label><select value={formData.sub_category} onChange={(e) => setFormData({...formData, sub_category: e.target.value})} disabled={!formData.category} className="w-full border rounded-lg px-3 py-2"><option value="">{t.selectSub}</option>{formData.category && defaultCategories[formData.category]?.map(sub => <option key={sub} value={sub}>{sub}</option>)}</select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm mb-1">{t.size} (Optional)</label><input type="text" value={formData.size} onChange={(e) => setFormData({...formData, size: e.target.value})} className="w-full border rounded-lg px-3 py-2" /></div>
                <div><label className="block text-sm mb-1">{t.color} (Optional)</label><input type="text" value={formData.color} onChange={(e) => setFormData({...formData, color: e.target.value})} className="w-full border rounded-lg px-3 py-2" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm mb-1">{t.qty}</label><input type="number" required value={formData.quantity} onChange={(e) => setFormData({...formData, quantity: e.target.value})} className="w-full border rounded-lg px-3 py-2" /></div>
                <div><label className="block text-sm mb-1">{t.cost}</label><input type="number" required value={formData.cost_price} onChange={(e) => setFormData({...formData, cost_price: e.target.value})} className="w-full border rounded-lg px-3 py-2" /></div>
              </div>
              <div className="flex justify-end gap-3"><button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600">{t.cancel}</button><button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg">{t.save}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}