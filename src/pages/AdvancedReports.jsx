import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { Calendar, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdvancedReports({ currency, language }) {
  const [dateRange, setDateRange] = useState({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
    to: new Date().toISOString().split('T')[0],
  });
  const [reportData, setReportData] = useState({
    totalSales: 0,
    totalPurchase: 0,
    totalExpense: 0,
    totalProfit: 0,
    salesData: [],
    topProducts: [],
  });
  const [loading, setLoading] = useState(false);

  const t = {
    bn: {
      title: 'উন্নত রিপোর্ট', from: 'শুরুর তারিখ', to: 'শেষ তারিখ', apply: 'রিপোর্ট দেখুন',
      totalSales: 'মোট বিক্রি', totalPurchase: 'মোট ক্রয়', totalExpense: 'মোট খরচ', totalProfit: 'মোট লাভ',
      salesChart: 'দৈনিক বিক্রি', topProducts: 'সর্বাধিক বিক্রিত প্রোডাক্ট', product: 'প্রোডাক্ট', qty: 'পরিমাণ', amount: 'পরিমাণ (৳)'
    },
    en: {
      title: 'Advanced Reports', from: 'From Date', to: 'To Date', apply: 'Generate Report',
      totalSales: 'Total Sales', totalPurchase: 'Total Purchase', totalExpense: 'Total Expense', totalProfit: 'Total Profit',
      salesChart: 'Daily Sales', topProducts: 'Top Selling Products', product: 'Product', qty: 'Qty', amount: 'Amount'
    }
  }[language];

  const fetchReport = async () => {
    setLoading(true);
    const from = dateRange.from;
    const to = dateRange.to + 'T23:59:59';

    // ১. সেলস ডেটা (তারিখ অনুযায়ী)
    const { data: sales } = await supabase
      .from('sales')
      .select('total_amount, created_at')
      .gte('created_at', from)
      .lte('created_at', to);

    // ২. পারচেজ ডেটা
    const { data: purchases } = await supabase
      .from('purchases')
      .select('total_cost, created_at')
      .gte('created_at', from)
      .lte('created_at', to);

    // ৩. এক্সপেন্স ডেটা
    const { data: expenses } = await supabase
      .from('expenses')
      .select('amount, date')
      .gte('date', from)
      .lte('date', to);

    // ৪. টপ প্রোডাক্ট (সেলস আইটেম থেকে)
    const { data: saleItems } = await supabase
      .from('sale_items')
      .select('*, products(name)')
      .gte('created_at', from)
      .lte('created_at', to);

    const totalSales = sales?.reduce((sum, s) => sum + s.total_amount, 0) || 0;
    const totalPurchase = purchases?.reduce((sum, p) => sum + p.total_cost, 0) || 0;
    const totalExpense = expenses?.reduce((sum, e) => sum + e.amount, 0) || 0;
    const totalProfit = totalSales - totalPurchase - totalExpense;

    // দৈনিক বিক্রির চার্ট
    const dailySales = {};
    sales?.forEach(s => {
      const date = new Date(s.created_at).toLocaleDateString();
      if (!dailySales[date]) dailySales[date] = { name: date, sales: 0 };
      dailySales[date].sales += s.total_amount;
    });

    // টপ প্রোডাক্ট
    const productMap = {};
    saleItems?.forEach(item => {
      const productName = item.products?.name || 'Unknown';
      if (!productMap[productName]) productMap[productName] = { name: productName, quantity: 0, amount: 0 };
      productMap[productName].quantity += item.quantity;
      productMap[productName].amount += item.price * item.quantity;
    });

    setReportData({
      totalSales,
      totalPurchase,
      totalExpense,
      totalProfit,
      salesData: Object.values(dailySales),
      topProducts: Object.values(productMap).sort((a, b) => b.quantity - a.quantity).slice(0, 10),
    });
    setLoading(false);
  };

  useEffect(() => {
    fetchReport();
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{t.title}</h2>

      {/* Date Filter */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.from}</label>
            <input type="date" value={dateRange.from} onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.to}</label>
            <input type="date" value={dateRange.to} onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })} className="border border-gray-300 rounded-lg px-3 py-2" />
          </div>
          <button onClick={fetchReport} className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700 flex items-center gap-2">
            <Calendar className="w-4 h-4" /> {t.apply}
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-green-600 mb-2"><TrendingUp className="w-5 h-5" /><span className="text-sm font-medium">{t.totalSales}</span></div>
          <h3 className="text-2xl font-bold">{currency.symbol} {reportData.totalSales.toLocaleString()}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-red-500 mb-2"><TrendingDown className="w-5 h-5" /><span className="text-sm font-medium">{t.totalPurchase}</span></div>
          <h3 className="text-2xl font-bold">{currency.symbol} {reportData.totalPurchase.toLocaleString()}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-red-500 mb-2"><DollarSign className="w-5 h-5" /><span className="text-sm font-medium">{t.totalExpense}</span></div>
          <h3 className="text-2xl font-bold">{currency.symbol} {reportData.totalExpense.toLocaleString()}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center gap-2 text-indigo-600 mb-2"><TrendingUp className="w-5 h-5" /><span className="text-sm font-medium">{t.totalProfit}</span></div>
          <h3 className="text-2xl font-bold">{currency.symbol} {reportData.totalProfit.toLocaleString()}</h3>
        </div>
      </div>

      {/* Sales Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-4">{t.salesChart}</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reportData.salesData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip cursor={{fill: '#F3F4F6'}} />
              <Bar dataKey="sales" fill="#4F46E5" radius={[4, 4, 0, 0]} name={t.totalSales} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Top Products */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100">
          <h3 className="text-lg font-bold text-gray-800">{t.topProducts}</h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              <th className="p-4 font-medium">{t.product}</th>
              <th className="p-4 font-medium">{t.qty}</th>
              <th className="p-4 font-medium">{t.amount}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {reportData.topProducts.map((product, index) => (
              <tr key={index} className="hover:bg-gray-50">
                <td className="p-4 font-medium text-gray-800">{product.name}</td>
                <td className="p-4 text-gray-600">{product.quantity}</td>
                <td className="p-4 font-semibold text-indigo-600">{currency.symbol} {product.amount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}