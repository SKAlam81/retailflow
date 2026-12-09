import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../supabase';
import { ShoppingCart, Trash2, CheckCircle, UserCircle, Printer, X } from 'lucide-react';


export default function POS({ currency, language }) {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState('');
  const [selectedStaff, setSelectedStaff] = useState(''); // <-- নতুন
  const [staff, setStaff] = useState([]);
  const [lastSale, setLastSale] = useState(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [loading, setLoading] = useState(true);
  const [barcodeInput, setBarcodeInput] = useState('');
  const barcodeRef = useRef(null);
  const handleBarcodeSubmit = (e) => {
  e.preventDefault();
  if (!barcodeInput) return;
  const product = products.find(p => p.barcode === barcodeInput);
  if (product) {
    addToCart(product);
    setBarcodeInput('');
  } else {
    alert('Product not found!');
  }
  barcodeRef.current?.focus();
};

  // পেমেন্ট মেথড স্টেট
  const [payments, setPayments] = useState({
    cash: 0,
    bkash: 0,
    nagad: 0,
    rocket: 0,
    card: 0,
    payoneer: 0,
    bank: 0,
  });
  const [showGlobalPayments, setShowGlobalPayments] = useState(false);

  const t = {
    bn: { title: 'প্রোডাক্ট', cart: 'বর্তমান অর্ডার', empty: 'কার্ট খালি। প্রোডাক্টে ক্লিক করুন।', total: 'মোট', customer: 'কাস্টমার (ঐচ্ছিক)', walkin: 'ওয়াক-ইন কাস্টমার', staff: 'কর্মচারী', selectStaff: 'কর্মচারী সিলেক্ট করুন', paid: 'পরিশোধিত', due: 'বাকি', checkout: 'চেকআউট এবং পেমেন্ট', print: 'প্রিন্ট', close: 'বন্ধ', invTitle: 'ইনভয়েস', item: 'আইটেম', qty: 'পরিমাণ', price: 'দাম', payment: 'পেমেন্ট মাধ্যম', localPay: 'লোকাল পেমেন্ট', globalPay: 'গ্লোবাল পেমেন্ট', addMore: 'আরও পেমেন্ট যোগ করুন', hideMore: 'লুকান' },
    en: { title: 'Products', cart: 'Current Order', empty: 'Cart is empty. Click on a product.', total: 'Total', customer: 'Customer (Optional)', walkin: 'Walk-in Customer', staff: 'Staff', selectStaff: 'Select Staff', paid: 'Paid Amount', due: 'Due', checkout: 'Checkout & Pay', print: 'Print', close: 'Close', invTitle: 'Invoice', item: 'Item', qty: 'Qty', price: 'Price', payment: 'Payment Method', localPay: 'Local Payments', globalPay: 'Global Payments', addMore: 'Add More Payments', hideMore: 'Hide' }
  }[language];

  useEffect(() => {
    async function fetchData() {
      const { data: productData } = await supabase.from('products').select('*').gt('stock', 0);
      setProducts(productData || []);
      const { data: customerData } = await supabase.from('customers').select('*');
      setCustomers(customerData || []);
      const { data: staffData } = await supabase.from('staff').select('*');
      if (staffData) setStaff(staffData);
      setLoading(false);
    }
    fetchData();
  }, []);

  const addToCart = (product) => {
    const existing = cart.find(i => i.id === product.id);
    if (existing) {
      if (existing.quantity < product.stock) setCart(cart.map(i => i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i));
      else alert('Not enough stock!');
    } else setCart([...cart, { ...product, quantity: 1 }]);
  };

  const removeFromCart = (id) => setCart(cart.filter(i => i.id !== id));
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // মোট পেমেন্ট ও বাকি হিসাব
  const totalPaid = Object.values(payments).reduce((sum, val) => sum + Number(val || 0), 0);
  const dueAmount = total - totalPaid;

  const handlePaymentChange = (method, value) => {
    setPayments(prev => ({ ...prev, [method]: Number(value) || 0 }));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    if (totalPaid < 0) return alert('Invalid payment amount');

    // ১. সেলস টেবিলে ডেটা ইনসার্ট
    const { data: saleData, error } = await supabase.from('sales').insert([{
      total_amount: total,
      paid_amount: totalPaid,
      status: dueAmount > 0 ? 'Due' : 'Paid',
      customer_id: selectedCustomer || null,
      staff_id: selectedStaff || null, // নতুন
      paid_cash: payments.cash,
      paid_bkash: payments.bkash + payments.nagad + payments.rocket,
      paid_card: payments.card,
      paid_payoneer: payments.payoneer,
      paid_bank: payments.bank,
    }]).select();

    if (error) return alert('Error: ' + error.message);

    // ২. কাস্টমারের Due আপডেট
    if (selectedCustomer && dueAmount > 0) {
      const customer = customers.find(c => c.id.toString() === selectedCustomer);
      if (customer) await supabase.from('customers').update({ due_amount: (customer.due_amount || 0) + dueAmount }).eq('id', selectedCustomer);
    }

    // ৩. স্টক কমানো
    for (const item of cart) {
      await supabase.from('products').update({ stock: item.stock - item.quantity }).eq('id', item.id);
    }

    // ৪. ইনভয়েস তৈরি
    const customerName = selectedCustomer ? customers.find(c => c.id.toString() === selectedCustomer)?.name : t.walkin;
    setLastSale({
      id: saleData[0].id,
      date: new Date().toLocaleString(),
      customer: customerName,
      items: [...cart],
      total,
      paid: totalPaid,
      due: dueAmount,
      payments: { ...payments }
    });
    setShowInvoice(true);

    // ৫. রিসেট
    setCart([]);
    setPayments({ cash: 0, bkash: 0, nagad: 0, rocket: 0, card: 0, payoneer: 0, bank: 0 });
    setSelectedCustomer('');
    setSelectedStaff(''); // নতুন
    const { data } = await supabase.from('products').select('*').gt('stock', 0);
    setProducts(data);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 h-full">
      <div className="mb-4">
  <form onSubmit={handleBarcodeSubmit} className="flex gap-2">
    <input
      ref={barcodeRef}
      type="text"
      value={barcodeInput}
      onChange={(e) => setBarcodeInput(e.target.value)}
      placeholder="Scan barcode and press Enter..."
      className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
      autoFocus
    />
    <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700">
      Add
    </button>
  </form>
</div>
      {/* বাম দিক: প্রোডাক্ট লিস্ট */}
      <div className="flex-1">
        <h2 className="text-2xl font-bold mb-4">{t.title}</h2>
        {loading ? <p>Loading...</p> : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {products.map(p => (
              <div key={p.id} onClick={() => addToCart(p)} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 cursor-pointer hover:shadow-md transition">
                <p className="font-semibold">{p.name}</p>
                <p className="text-sm text-gray-500">{p.category} {p.sub_category ? `> ${p.sub_category}` : ''}</p>
                {p.variant_name && <p className="text-xs text-indigo-500">{p.variant_name}</p>}
                {p.size && <span className="text-xs bg-gray-200 px-1 rounded mr-1">Size: {p.size}</span>}
                {p.color && <span className="text-xs bg-gray-200 px-1 rounded">Color: {p.color}</span>}
                <div className="flex justify-between items-center mt-3">
                  <span className="text-lg font-bold text-indigo-600">{currency.symbol} {p.price}</span>
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded">Stock: {p.stock}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ডান দিক: কার্ট */}
      <div className="w-full lg:w-96 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <ShoppingCart className="w-5 h-5 text-indigo-600" />
          <h3 className="font-bold">{t.cart}</h3>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? <p className="text-center text-gray-500 mt-10">{t.empty}</p> : cart.map(item => (
            <div key={item.id} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
              <div>
                <p className="font-medium text-sm">{item.name}</p>
                <p className="text-xs text-gray-500">{currency.symbol} {item.price} x {item.quantity}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-sm">{currency.symbol} {item.price * item.quantity}</span>
                <button onClick={() => removeFromCart(item.id)} className="text-red-500"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <div className="flex justify-between items-center mb-4">
            <span className="font-semibold">{t.total}:</span>
            <span className="text-2xl font-bold text-indigo-600">{currency.symbol} {total}</span>
          </div>

          {/* কাস্টমার */}
          <div className="mb-3">
            <label className="block text-sm mb-1 flex items-center gap-1"><UserCircle className="w-4 h-4" /> {t.customer}</label>
            <select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm">
              <option value="">{t.walkin}</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name} (Due: {c.due_amount})</option>)}
            </select>
          </div>

          {/* স্টাফ */}
          <div className="mb-3">
            <label className="block text-sm mb-1 flex items-center gap-1">👤 {t.staff}</label>
            <select value={selectedStaff} onChange={(e) => setSelectedStaff(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm">
              <option value="">{t.selectStaff}</option>
              {staff.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>

          {/* পেমেন্ট মেথড */}
          <div className="mb-3">
            <p className="text-sm font-medium mb-2">{t.payment}</p>

            {/* লোকাল পেমেন্ট */}
            <p className="text-xs text-gray-500 mb-1">{t.localPay}</p>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <div>
                <label className="block text-xs text-gray-600 mb-1">💵 Cash</label>
                <input type="number" value={payments.cash} onChange={(e) => handlePaymentChange('cash', e.target.value)} className="w-full border rounded-lg px-2 py-1.5 text-sm" placeholder="0" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">📱 bKash</label>
                <input type="number" value={payments.bkash} onChange={(e) => handlePaymentChange('bkash', e.target.value)} className="w-full border rounded-lg px-2 py-1.5 text-sm" placeholder="0" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">📱 Nagad</label>
                <input type="number" value={payments.nagad} onChange={(e) => handlePaymentChange('nagad', e.target.value)} className="w-full border rounded-lg px-2 py-1.5 text-sm" placeholder="0" />
              </div>
              <div>
                <label className="block text-xs text-gray-600 mb-1">📱 Rocket</label>
                <input type="number" value={payments.rocket} onChange={(e) => handlePaymentChange('rocket', e.target.value)} className="w-full border rounded-lg px-2 py-1.5 text-sm" placeholder="0" />
              </div>
            </div>

            {/* গ্লোবাল পেমেন্ট */}
            <button onClick={() => setShowGlobalPayments(!showGlobalPayments)} className="text-xs text-indigo-600 hover:underline mb-2">
              {showGlobalPayments ? t.hideMore : t.addMore}
            </button>
            {showGlobalPayments && (
              <>
                <p className="text-xs text-gray-500 mb-1">{t.globalPay}</p>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">💳 Card</label>
                    <input type="number" value={payments.card} onChange={(e) => handlePaymentChange('card', e.target.value)} className="w-full border rounded-lg px-2 py-1.5 text-sm" placeholder="0" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">🌐 Payoneer</label>
                    <input type="number" value={payments.payoneer} onChange={(e) => handlePaymentChange('payoneer', e.target.value)} className="w-full border rounded-lg px-2 py-1.5 text-sm" placeholder="0" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs text-gray-600 mb-1">🏦 Bank Transfer</label>
                    <input type="number" value={payments.bank} onChange={(e) => handlePaymentChange('bank', e.target.value)} className="w-full border rounded-lg px-2 py-1.5 text-sm" placeholder="0" />
                  </div>
                </div>
              </>
            )}

            {/* পেমেন্ট সামারি */}
            <div className="flex justify-between text-sm mt-2 pt-2 border-t">
              <span className="text-gray-600">{t.paid}: {currency.symbol} {totalPaid}</span>
              {dueAmount > 0 && <span className="text-red-500 font-medium">{t.due}: {currency.symbol} {dueAmount}</span>}
            </div>
          </div>

          <button onClick={handleCheckout} disabled={cart.length === 0} className={`w-full py-3 rounded-xl flex items-center justify-center gap-2 font-semibold text-white ${cart.length === 0 ? 'bg-gray-300' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
            <CheckCircle className="w-5 h-5" /> {t.checkout}
          </button>
        </div>
      </div>

      {/* Invoice Modal */}
      {showInvoice && lastSale && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="bg-indigo-600 text-white p-6 text-center">
              <h2 className="text-2xl font-bold">RetailFlow</h2>
              <p className="text-sm opacity-90">Invoice #00{lastSale.id}</p>
              <p className="text-xs opacity-75 mt-1">{lastSale.date}</p>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-500">{t.customer}:</p>
              <p className="font-semibold mb-4">{lastSale.customer}</p>
              <table className="w-full text-sm mb-4">
                <thead><tr className="border-b text-gray-500"><th className="text-left py-2">{t.item}</th><th className="text-center py-2">{t.qty}</th><th className="text-right py-2">{t.price}</th></tr></thead>
                <tbody>
                  {lastSale.items.map((item, i) => (
                    <tr key={i} className="border-b"><td className="py-2">{item.name}</td><td className="text-center py-2">{item.quantity}</td><td className="text-right py-2">{currency.symbol} {item.price * item.quantity}</td></tr>
                  ))}
                </tbody>
              </table>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between font-bold"><span>{t.total}:</span><span>{currency.symbol} {lastSale.total}</span></div>
                <div className="flex justify-between text-gray-600"><span>{t.paid}:</span><span>{currency.symbol} {lastSale.paid}</span></div>
                {lastSale.due > 0 && <div className="flex justify-between text-red-600"><span>{t.due}:</span><span>{currency.symbol} {lastSale.due}</span></div>}
              </div>
              <div className="mt-4 pt-4 border-t text-xs text-gray-500">
                <p className="font-medium mb-1">{t.payment}:</p>
                {lastSale.payments.cash > 0 && <p>Cash: {currency.symbol} {lastSale.payments.cash}</p>}
                {lastSale.payments.bkash > 0 && <p>bKash: {currency.symbol} {lastSale.payments.bkash}</p>}
                {lastSale.payments.nagad > 0 && <p>Nagad: {currency.symbol} {lastSale.payments.nagad}</p>}
                {lastSale.payments.rocket > 0 && <p>Rocket: {currency.symbol} {lastSale.payments.rocket}</p>}
                {lastSale.payments.card > 0 && <p>Card: {currency.symbol} {lastSale.payments.card}</p>}
                {lastSale.payments.payoneer > 0 && <p>Payoneer: {currency.symbol} {lastSale.payments.payoneer}</p>}
                {lastSale.payments.bank > 0 && <p>Bank: {currency.symbol} {lastSale.payments.bank}</p>}
              </div>
            </div>
            <div className="p-4 bg-gray-50 border-t flex gap-3">
              <button onClick={() => window.print()} className="flex-1 bg-indigo-600 text-white py-2 rounded-lg flex items-center justify-center gap-2"><Printer className="w-4 h-4" /> {t.print}</button>
              <button onClick={() => setShowInvoice(false)} className="flex-1 bg-white border py-2 rounded-lg flex items-center justify-center gap-2"><X className="w-4 h-4" /> {t.close}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}