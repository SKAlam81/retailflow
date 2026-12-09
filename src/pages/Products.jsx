import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Plus, Printer, Barcode } from 'lucide-react';
import BarcodeComponent from 'react-barcode';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

const defaultCategories = {
  "Women's Fashion": ["Cloths", "Shoes", "Cosmetics", "Bags", "Jewelry"],
  "Men's Fashion": ["Shirts", "Pants", "Shoes", "Watches", "Accessories"],
  "Electronics": ["Mobile", "Laptop", "Gadgets", "Home Appliances"],
  "Grocery": ["Rice", "Oil", "Vegetables", "Fruits", "Snacks"],
};

export default function Products({ currency, language, companyId }) {
  const [products, setProducts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isBarcodeModalOpen, setIsBarcodeModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [barcodeCount, setBarcodeCount] = useState(1);
  const [formData, setFormData] = useState({ name: '', category: '', sub_category: '', size: '', color: '', variant_name: '', price: '', cost: '', stock: '', barcode: '' });
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const t = {
    bn: {
      title: 'প্রোডাক্ট', add: 'নতুন প্রোডাক্ট যোগ করুন', name: 'প্রোডাক্টের নাম', category: 'ক্যাটাগরি', subCategory: 'সাব-ক্যাটাগরি',
      size: 'সাইজ (ঐচ্ছিক)', color: 'কালার (ঐচ্ছিক)', variant: 'ভ্যারিয়েন্টের নাম (ঐচ্ছিক)', cost: 'ক্রয়মূল্য', price: 'বিক্রয়মূল্য', stock: 'স্টক পরিমাণ',
      barcode: 'বারকোড', cancel: 'বাতিল', save: 'সেভ করুন', selectCat: 'ক্যাটাগরি বেছে নিন', selectSub: 'সাব-ক্যাটাগরি বেছে নিন',
      generateBarcode: 'বারকোড তৈরি', print: 'প্রিন্ট', close: 'বন্ধ', count: 'কতটি বারকোড প্রিন্ট করবেন?', noData: 'কোনো প্রোডাক্ট পাওয়া যায়নি।'
    },
    en: {
      title: 'Products', add: 'Add Product', name: 'Product Name', category: 'Category', subCategory: 'Sub-Category',
      size: 'Size (Optional)', color: 'Color (Optional)', variant: 'Variant Name (Optional)', cost: 'Cost Price', price: 'Selling Price', stock: 'Stock Quantity',
      barcode: 'Barcode', cancel: 'Cancel', save: 'Save Product', selectCat: 'Select Category', selectSub: 'Select Sub-Category',
      generateBarcode: 'Generate Barcode', print: 'Print', close: 'Close', count: 'How many barcodes to print?', noData: 'No products found.'
    }
  }[language];

  const fetchProducts = async () => {
    setLoading(true);
    let query = supabase.from('products').select('*').order('id', { ascending: false });
    if (companyId) query = query.eq('company_id', companyId);
    const { data } = await query;
    setProducts(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchProducts(); }, [companyId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('products').insert([{
      name: formData.name,
      category: formData.category,
      sub_category: formData.sub_category,
      size: formData.size,
      color: formData.color,
      variant_name: formData.variant_name,
      price: parseFloat(formData.price) || 0,
      cost: parseFloat(formData.cost) || 0,
      stock: parseInt(formData.stock) || 0,
      barcode: formData.barcode || `PRD${Date.now()}`,
      company_id: companyId,
    }]);

    if (error) setToast({ message: error.message, type: 'error' });
    else {
      setToast({ message: language === 'bn' ? 'প্রোডাক্ট যোগ হয়েছে! 🎉' : 'Product added! 🎉', type: 'success' });
      setIsModalOpen(false);
      setFormData({ name: '', category: '', sub_category: '', size: '', color: '', variant_name: '', price: '', cost: '', stock: '', barcode: '' });
      fetchProducts();
    }
  };

  const openBarcodeModal = (product) => {
    setSelectedProduct(product);
    setBarcodeCount(1);
    setIsBarcodeModalOpen(true);
  };

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800">{t.title}</h2>
        <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition">
          <Plus className="w-5 h-5" /> {t.add}
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              <th className="p-4 font-medium">{t.name}</th>
              <th className="p-4 font-medium">{t.category}</th>
              <th className="p-4 font-medium">{t.barcode}</th>
              <th className="p-4 font-medium">{t.cost}</th>
              <th className="p-4 font-medium">{t.price}</th>
              <th className="p-4 font-medium">{t.stock}</th>
              <th className="p-4 font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="7" className="p-8 text-center"><div className="flex justify-center"><Spinner size="lg" /></div></td></tr>
            ) : products.length === 0 ? (
              <tr><td colSpan="7" className="p-8 text-center text-gray-500">{t.noData}</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-gray-50 transition">
                  <td className="p-4 font-medium text-gray-800">{p.name}</td>
                  <td className="p-4 text-gray-600">{p.category || '-'}</td>
                  <td className="p-4 text-gray-600 font-mono text-sm">{p.barcode || '-'}</td>
                  <td className="p-4 text-gray-600">{currency.symbol} {p.cost}</td>
                  <td className="p-4 font-semibold text-gray-800">{currency.symbol} {p.price}</td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${p.stock > 5 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>{p.stock} pcs</span>
                  </td>
                  <td className="p-4">
                    <button onClick={() => openBarcodeModal(p)} className="text-indigo-600 hover:text-indigo-800 flex items-center gap-1 text-sm">
                      <Barcode className="w-4 h-4" /> {t.generateBarcode}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Product Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-800 mb-4">{t.add}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.name}</label>
                <input type="text" required value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.category}</label>
                  <select value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value, sub_category: ''})} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">{t.selectCat}</option>
                    {Object.keys(defaultCategories).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.subCategory}</label>
                  <select value={formData.sub_category} onChange={(e) => setFormData({...formData, sub_category: e.target.value})} disabled={!formData.category} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                    <option value="">{t.selectSub}</option>
                    {formData.category && defaultCategories[formData.category]?.map(sub => <option key={sub} value={sub}>{sub}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.size}</label>
                  <input type="text" value={formData.size} onChange={(e) => setFormData({...formData, size: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.color}</label>
                  <input type="text" value={formData.color} onChange={(e) => setFormData({...formData, color: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.variant}</label>
                <input type="text" value={formData.variant_name} onChange={(e) => setFormData({...formData, variant_name: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.barcode}</label>
                <input type="text" value={formData.barcode} onChange={(e) => setFormData({...formData, barcode: e.target.value})} placeholder="Scan or type barcode (optional)" className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.cost}</label>
                  <input type="number" value={formData.cost} onChange={(e) => setFormData({...formData, cost: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{t.price}</label>
                  <input type="number" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">{t.stock}</label>
                <input type="number" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">{t.cancel}</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">{t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Barcode Modal */}
      {isBarcodeModalOpen && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-md text-center max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-800 mb-4">{selectedProduct.name}</h3>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.count}</label>
              <input type="number" value={barcodeCount} onChange={(e) => setBarcodeCount(Math.max(1, Math.min(2000, Number(e.target.value))))} min="1" max="2000" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-center focus:outline-none focus:ring-2 focus:ring-indigo-500" />
              <p className="text-xs text-gray-500 mt-1">Max: 2000</p>
            </div>
            <div className="mb-4 space-y-2 max-h-60 overflow-y-auto">
              {Array.from({ length: Math.min(barcodeCount, 3) }).map((_, i) => (
                <div key={i} className="p-1 border border-gray-200 rounded">
                  <p className="text-xs font-medium">{selectedProduct.name}</p>
                  <BarcodeComponent value={selectedProduct.barcode || `PRD${selectedProduct.id}`} width={1.5} height={50} fontSize={12} />
                  <p className="text-xs font-bold text-indigo-600">{currency.symbol} {selectedProduct.price}</p>
                </div>
              ))}
              {barcodeCount > 3 && <p className="text-sm text-gray-500">...and {barcodeCount - 3} more</p>}
            </div>
            <div className="flex justify-center gap-3">
              <button onClick={() => window.print()} className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700">
                <Printer className="w-4 h-4" /> {t.print} ({barcodeCount})
              </button>
              <button onClick={() => setIsBarcodeModalOpen(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-300">
                {t.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden Print Section */}
      <div className="hidden print:block" id="print-section">
        {isBarcodeModalOpen && selectedProduct && (
          <div className="flex flex-wrap gap-2 p-2">
            {Array.from({ length: barcodeCount }).map((_, i) => (
              <div key={i} className="w-1/3 p-1 border border-gray-300 text-center">
                <p className="text-xs font-medium truncate">{selectedProduct.name}</p>
                <BarcodeComponent value={selectedProduct.barcode || `PRD${selectedProduct.id}`} width={1.2} height={40} fontSize={10} />
                <p className="text-xs font-bold">৳ {selectedProduct.price}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}