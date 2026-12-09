import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Dashboard({ currency, language }) {
  const [stats, setStats] = useState({ 
    totalSales: 0, 
    totalProfit: 0, 
    totalStockValue: 0, 
    totalExpense: 0 
  });
  const [chartData, setChartData] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);

  useEffect(() => {
    async function fetchStats() {
      // ১. স্টক ভ্যালু
      const { data: products } = await supabase.from('products').select('cost, stock');
      let stockValue = 0;
      if (products) products.forEach(p => stockValue += (p.cost * p.stock));

      // ২. মোট সেলস
      const { data: sales } = await supabase.from('sales').select('total_amount');
      let totalSales = 0;
      if (sales) sales.forEach(s => totalSales += s.total_amount);

      // ৩. মোট খরচ
      const { data: expenses } = await supabase.from('expenses').select('amount');
      let totalExpense = 0;
      if (expenses) expenses.forEach(e => totalExpense += e.amount);

      // ৪. প্রফিট = বিক্রি - খরচ
      let totalProfit = totalSales - totalExpense;

      // ৫. লো-স্টক প্রোডাক্ট
      const { data: lowStock } = await supabase.from('products').select('*').lte('stock', 5).gt('stock', 0);
      if (lowStock) setLowStockProducts(lowStock);

      // ৬. স্টেট আপডেট
      setStats({
        totalSales: totalSales.toLocaleString(),
        totalProfit: totalProfit.toLocaleString(),
        totalStockValue: stockValue.toLocaleString(),
        totalExpense: totalExpense.toLocaleString(),
      });

      // ৭. চার্টের ডেটা
      const { data: salesData } = await supabase.from('sales').select('total_amount, created_at');
      const { data: purchasesData } = await supabase.from('purchases').select('total_cost, created_at');

      const monthlyData = {};
      if (salesData) salesData.forEach(s => {
        const month = new Date(s.created_at).toLocaleString('default', { month: 'short' });
        if (!monthlyData[month]) monthlyData[month] = { name: month, sales: 0, purchase: 0 };
        monthlyData[month].sales += s.total_amount;
      });
      if (purchasesData) purchasesData.forEach(p => {
        const month = new Date(p.created_at).toLocaleString('default', { month: 'short' });
        if (!monthlyData[month]) monthlyData[month] = { name: month, sales: 0, purchase: 0 };
        monthlyData[month].purchase += p.total_cost;
      });
      setChartData(Object.values(monthlyData));
    }
    fetchStats();
  }, []);

  return (
    <div>
      {/* KPI Cards - ৫টি কার্ড */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-500 text-sm font-medium">{language === 'bn' ? 'বিক্রয় রাজস্ব' : 'Sales Revenue'}</p>
          <h3 className="text-2xl font-bold mt-2 text-green-600">{currency.symbol} {stats.totalSales}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-500 text-sm font-medium">{language === 'bn' ? 'খরচ (COGS)' : 'Cost (COGS)'}</p>
          <h3 className="text-2xl font-bold mt-2 text-red-500">{currency.symbol} 0.00</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-500 text-sm font-medium">{language === 'bn' ? 'লাভ' : 'Profit'}</p>
          <h3 className="text-2xl font-bold mt-2 text-indigo-600">{currency.symbol} {stats.totalProfit}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-500 text-sm font-medium">{language === 'bn' ? 'স্টক মূল্য' : 'Stock Value'}</p>
          <h3 className="text-2xl font-bold mt-2 text-purple-600">{currency.symbol} {stats.totalStockValue}</h3>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <p className="text-gray-500 text-sm font-medium">{language === 'bn' ? 'মোট খরচ' : 'Total Expense'}</p>
          <h3 className="text-2xl font-bold mt-2 text-red-600">{currency.symbol} {stats.totalExpense}</h3>
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-6">
        <h3 className="text-lg font-bold text-gray-800 mb-6">{language === 'bn' ? 'বিক্রয় বনাম ক্রয়' : 'Sales vs Purchase'}</h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip cursor={{fill: '#F3F4F6'}} />
              <Bar dataKey="sales" fill="#4F46E5" radius={[4, 4, 0, 0]} name={language === 'bn' ? 'বিক্রয়' : 'Sales'} />
              <Bar dataKey="purchase" fill="#E5E7EB" radius={[4, 4, 0, 0]} name={language === 'bn' ? 'ক্রয়' : 'Purchase'} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {chartData.length === 0 ? (
  <div className="h-72 w-full flex items-center justify-center bg-gray-50 rounded-xl">
    <p className="text-gray-500">{language === 'bn' ? 'কোনো ডেটা পাওয়া যায়নি' : 'No data available'}</p>
  </div>
) : (
  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      {/* ... চার্ট */}
    </ResponsiveContainer>
  </div>
)}

{chartData.length === 0 ? (
  <div className="h-72 w-full flex items-center justify-center bg-gray-50 rounded-xl">
    <p className="text-gray-500">{language === 'bn' ? 'কোনো ডেটা পাওয়া যায়নি' : 'No data available'}</p>
  </div>
) : (
  <div className="h-72 w-full">
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={chartData}>
        {/* ... আগের চার্ট */}
      </BarChart>
    </ResponsiveContainer>
  </div>
)}

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
          <h3 className="text-lg font-bold text-yellow-800 mb-4 flex items-center gap-2">
            ⚠️ {language === 'bn' ? 'কম স্টকের সতর্কবার্তা' : 'Low Stock Alerts'}
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockProducts.map((product) => (
              <div key={product.id} className="bg-white p-3 rounded-lg border border-yellow-200 flex justify-between items-center">
                <div>
                  <p className="font-medium text-gray-800">{product.name}</p>
                  <p className="text-xs text-gray-500">{product.category}</p>
                </div>
                <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-bold">
                  {product.stock} {language === 'bn' ? 'পিস' : 'pcs'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}