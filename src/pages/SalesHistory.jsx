import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Eye } from 'lucide-react';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';

export default function SalesHistory({ currency, language }) {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSale, setSelectedSale] = useState(null);
  const [toast, setToast] = useState(null);

  const t = {
    bn: { title: 'বিক্রয়ের ইতিহাস', invoice: 'ইনভয়েস', customer: 'কাস্টমার', total: 'মোট', paid: 'পরিশোধিত', due: 'বাকি', status: 'স্ট্যাটাস', date: 'তারিখ', action: 'অ্যাকশন', view: 'দেখুন', noSales: 'কোনো বিক্রি পাওয়া যায়নি।', close: 'বন্ধ' },
    en: { title: 'Sales History', invoice: 'Invoice', customer: 'Customer', total: 'Total', paid: 'Paid', due: 'Due', status: 'Status', date: 'Date', action: 'Action', view: 'View', noSales: 'No sales found.', close: 'Close' }
  }[language];

  useEffect(() => {
    async function fetchSales() {
      const { data } = await supabase.from('sales').select('*, customers(name)').order('id', { ascending: false });
      setSales(data || []);
      setLoading(false);
    }
    fetchSales();
  }, []);

  return (
    <div>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <h2 className="text-2xl font-bold mb-6">{t.title}</h2>
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead><tr className="bg-gray-50 text-gray-500 text-sm"><th className="p-4">{t.invoice}</th><th className="p-4">{t.customer}</th><th className="p-4">{t.total}</th><th className="p-4">{t.paid}</th><th className="p-4">{t.due}</th><th className="p-4">{t.status}</th><th className="p-4">{t.date}</th><th className="p-4">{t.action}</th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="8" className="p-8 text-center"><div className="flex justify-center"><Spinner size="lg" /></div></td></tr>
            ) : sales.length === 0 ? (
              <tr><td colSpan="8" className="p-8 text-center text-gray-500">{t.noSales}</td></tr>
            ) : (
              sales.map(sale => (
                <tr key={sale.id} className="hover:bg-gray-50">
                  <td className="p-4 font-medium">#00{sale.id}</td>
                  <td className="p-4">{sale.customers?.name || 'Walk-in'}</td>
                  <td className="p-4 font-semibold">{currency.symbol} {sale.total_amount}</td>
                  <td className="p-4 text-green-600">{currency.symbol} {sale.paid_amount}</td>
                  <td className="p-4 text-red-600">{currency.symbol} {sale.total_amount - sale.paid_amount}</td>
                  <td className="p-4"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${sale.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{sale.status}</span></td>
                  <td className="p-4 text-gray-500 text-sm">{new Date(sale.created_at).toLocaleString()}</td>
                  <td className="p-4"><button onClick={() => setSelectedSale(sale)} className="text-indigo-600"><Eye className="w-4 h-4" /></button></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {selectedSale && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-xl font-bold mb-4">Invoice #00{selectedSale.id}</h3>
            <p className="text-gray-600 mb-2">Customer: {selectedSale.customers?.name || 'Walk-in'}</p>
            <p className="text-gray-600 mb-2">Total: {currency.symbol} {selectedSale.total_amount}</p>
            <p className="text-gray-600 mb-2">Paid: {currency.symbol} {selectedSale.paid_amount}</p>
            <p className="text-gray-600 mb-2">Due: {currency.symbol} {selectedSale.total_amount - selectedSale.paid_amount}</p>
            <p className="text-gray-600 mb-4">Status: {selectedSale.status}</p>
            <button onClick={() => setSelectedSale(null)} className="w-full bg-indigo-600 text-white py-2 rounded-lg">{t.close}</button>
          </div>
        </div>
      )}
    </div>
  );
}