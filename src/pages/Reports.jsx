import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';

export default function Reports({ currency, language }) {
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);

  const t = {
    bn: { title: 'রিপোর্ট', totalSales: 'মোট বিক্রয়', totalPurchase: 'মোট ক্রয়', totalDue: 'মোট বাকি', salesReport: 'বিক্রয় রিপোর্ট', purchaseReport: 'ক্রয় রিপোর্ট', customer: 'কাস্টমার', amount: 'পরিমাণ', paid: 'পরিশোধিত', due: 'বাকি', status: 'স্ট্যাটাস', product: 'প্রোডাক্ট', supplier: 'সাপ্লায়ার', qty: 'পরিমাণ', totalCost: 'মোট খরচ' },
    en: { title: 'Reports', totalSales: 'Total Sales', totalPurchase: 'Total Purchase', totalDue: 'Total Due', salesReport: 'Sales Report', purchaseReport: 'Purchase Report', customer: 'Customer', amount: 'Amount', paid: 'Paid', due: 'Due', status: 'Status', product: 'Product', supplier: 'Supplier', qty: 'Quantity', totalCost: 'Total Cost' }
  }[language];

  useEffect(() => {
    async function fetchReports() {
      const { data: salesData } = await supabase.from('sales').select('*, customers(name)').order('id', { ascending: false });
      const { data: purchaseData } = await supabase.from('purchases').select('*, suppliers(name), products(name)').order('id', { ascending: false });
      setSales(salesData || []); setPurchases(purchaseData || []);
    }
    fetchReports();
  }, []);

  const totalSales = sales.reduce((sum, s) => sum + s.total_amount, 0);
  const totalPurchase = purchases.reduce((sum, p) => sum + p.total_cost, 0);
  const totalDue = sales.reduce((sum, s) => sum + (s.total_amount - s.paid_amount), 0);

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">{t.title}</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border"><p className="text-gray-500 text-sm">{t.totalSales}</p><h3 className="text-2xl font-bold mt-2 text-green-600">{currency.symbol} {totalSales.toLocaleString()}</h3></div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border"><p className="text-gray-500 text-sm">{t.totalPurchase}</p><h3 className="text-2xl font-bold mt-2 text-red-500">{currency.symbol} {totalPurchase.toLocaleString()}</h3></div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border"><p className="text-gray-500 text-sm">{t.totalDue}</p><h3 className="text-2xl font-bold mt-2 text-yellow-600">{currency.symbol} {totalDue.toLocaleString()}</h3></div>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border mb-6">
        <div className="p-4 border-b"><h3 className="font-bold">{t.salesReport}</h3></div>
        <table className="w-full text-left border-collapse">
          <thead><tr className="bg-gray-50 text-gray-500 text-sm"><th className="p-4">{t.customer}</th><th className="p-4">{t.amount}</th><th className="p-4">{t.paid}</th><th className="p-4">{t.due}</th><th className="p-4">{t.status}</th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {sales.map(s => (
              <tr key={s.id} className="hover:bg-gray-50">
                <td className="p-4">{s.customers?.name || 'Walk-in'}</td>
                <td className="p-4">{currency.symbol} {s.total_amount}</td>
                <td className="p-4">{currency.symbol} {s.paid_amount}</td>
                <td className="p-4 text-red-600">{currency.symbol} {s.total_amount - s.paid_amount}</td>
                <td className="p-4"><span className={`px-3 py-1 rounded-full text-xs font-semibold ${s.status === 'Paid' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>{s.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bg-white rounded-2xl shadow-sm border">
        <div className="p-4 border-b"><h3 className="font-bold">{t.purchaseReport}</h3></div>
        <table className="w-full text-left border-collapse">
          <thead><tr className="bg-gray-50 text-gray-500 text-sm"><th className="p-4">{t.product}</th><th className="p-4">{t.supplier}</th><th className="p-4">{t.qty}</th><th className="p-4">{t.totalCost}</th></tr></thead>
          <tbody className="divide-y divide-gray-100">
            {purchases.map(p => (
              <tr key={p.id} className="hover:bg-gray-50">
                <td className="p-4">{p.products?.name || 'N/A'}</td>
                <td className="p-4">{p.suppliers?.name || 'N/A'}</td>
                <td className="p-4">{p.quantity} pcs</td>
                <td className="p-4 font-semibold">{currency.symbol} {p.total_cost}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}