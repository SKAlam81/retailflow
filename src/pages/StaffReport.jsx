import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { User, Calendar } from 'lucide-react';

export default function StaffReport({ currency, language }) {
  const [staffReports, setStaffReports] = useState([]);
  const [loading, setLoading] = useState(true);

  const t = {
    bn: {
      title: 'কর্মচারী রিপোর্ট', name: 'কর্মচারীর নাম', totalSales: 'মোট বিক্রি', totalPaid: 'মোট আদায়', totalDue: 'মোট বাকি',
      noData: 'এই মাসে কোনো ডেটা নেই।', filter: 'মাস', all: 'সব'
    },
    en: {
      title: 'Staff Report', name: 'Staff Name', totalSales: 'Total Sales', totalPaid: 'Total Collected', totalDue: 'Total Due',
      noData: 'No data for this month.', filter: 'Month', all: 'All'
    }
  }[language];

  useEffect(() => {
    async function fetchStaffReports() {
      // ১. সব স্টাফ লোড
      const { data: staffData } = await supabase.from('staff').select('*');
      if (!staffData) return setLoading(false);

      // ২. সব সেলস লোড
      const { data: salesData } = await supabase.from('sales').select('staff_id, total_amount, paid_amount');

      // ৩. প্রতিটি স্টাফের জন্য হিসাব
      const reports = staffData.map(staff => {
        const staffSales = salesData?.filter(s => s.staff_id === staff.id) || [];
        const totalSales = staffSales.reduce((sum, s) => sum + s.total_amount, 0);
        const totalPaid = staffSales.reduce((sum, s) => sum + s.paid_amount, 0);
        const totalDue = totalSales - totalPaid;
        return {
          id: staff.id,
          name: staff.name,
          totalSales,
          totalPaid,
          totalDue,
          count: staffSales.length
        };
      });

      setStaffReports(reports);
      setLoading(false);
    }
    fetchStaffReports();
  }, []);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{t.title}</h2>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 text-gray-500 text-sm">
              <th className="p-4 font-medium">{t.name}</th>
              <th className="p-4 font-medium">Sales Count</th>
              <th className="p-4 font-medium">{t.totalSales}</th>
              <th className="p-4 font-medium">{t.totalPaid}</th>
              <th className="p-4 font-medium">{t.totalDue}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {loading ? (
              <tr><td colSpan="5" className="p-4 text-center text-gray-500">Loading...</td></tr>
            ) : staffReports.length === 0 ? (
              <tr><td colSpan="5" className="p-4 text-center text-gray-500">{t.noData}</td></tr>
            ) : (
              staffReports.map((report) => (
                <tr key={report.id} className="hover:bg-gray-50 transition">
                  <td className="p-4 font-medium text-gray-800 flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400" /> {report.name}
                  </td>
                  <td className="p-4 text-gray-600">{report.count} sales</td>
                  <td className="p-4 font-semibold text-indigo-600">{currency.symbol} {report.totalSales}</td>
                  <td className="p-4 text-green-600">{currency.symbol} {report.totalPaid}</td>
                  <td className="p-4 text-red-600">{currency.symbol} {report.totalDue}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}