import React, { useState, useEffect } from 'react';
import { supabase } from '../supabase';
import { ShoppingBag, Search, ShoppingCart, Trash2, User, Phone, MapPin, CheckCircle } from 'lucide-react';

export default function Shop({ currency }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '', address: '' });
  const [orderSuccess, setOrderSuccess] = useState(false);

  useEffect(() => {
    async function fetchProducts() {
      const { data } = await supabase.from('products').select('*').gt('stock', 0).order('name');
      setProducts(data || []);
      setLoading(false);
    }
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    (p.category && p.category.toLowerCase().includes(search.toLowerCase()))
  );

  // কার্টে যোগ করা
  const addToCart = (product) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      if (existing.quantity < product.stock) {
        setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
      } else {
        alert('Stock limit reached!');
      }
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  // কার্ট থেকে বাদ দেওয়া
  const removeFromCart = (id) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // চেকআউট
  const handleCheckout = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    // ১. কাস্টমার তৈরি বা খুঁজে বের করা
    let customerId = null;
    const { data: existingCustomer } = await supabase
      .from('customers')
      .select('id')
      .eq('phone', customerInfo.phone)
      .limit(1);

    if (existingCustomer && existingCustomer.length > 0) {
      customerId = existingCustomer[0].id;
    } else {
      const { data: newCustomer } = await supabase
        .from('customers')
        .insert([{ name: customerInfo.name, phone: customerInfo.phone }])
        .select();
      if (newCustomer) customerId = newCustomer[0].id;
    }

    // ২. সেলস টেবিলে অর্ডার সেভ
    const { error: saleError } = await supabase.from('sales').insert([{
      total_amount: total,
      paid_amount: 0,
      status: 'Pending',
      customer_id: customerId,
    }]);

    if (saleError) return alert('Order failed: ' + saleError.message);

    // ৩. স্টক কমানো
    for (const item of cart) {
      await supabase.from('products').update({ stock: item.stock - item.quantity }).eq('id', item.id);
    }

    setOrderSuccess(true);
    setCart([]);
    setCustomerInfo({ name: '', phone: '', address: '' });
    setIsCheckoutOpen(false);

    setTimeout(() => setOrderSuccess(false), 5000);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Store Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-indigo-600 flex items-center gap-2">
            <ShoppingBag className="w-7 h-7" /> RetailFlow Store
          </h1>
          <div className="flex items-center gap-4">
            <div className="relative">
              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm w-48 sm:w-64 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button 
              onClick={() => setIsCheckoutOpen(true)}
              className="relative bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="hidden sm:inline">Cart</span>
              {cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs w-6 h-6 rounded-full flex items-center justify-center font-bold">
                  {cart.reduce((sum, item) => sum + item.quantity, 0)}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Success Message */}
      {orderSuccess && (
        <div className="fixed top-20 right-4 z-50 bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-xl shadow-lg flex items-center gap-3">
          <CheckCircle className="w-6 h-6" />
          <div>
            <p className="font-bold">Order Placed Successfully! 🎉</p>
            <p className="text-sm">We will contact you soon.</p>
          </div>
        </div>
      )}

      {/* Products Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <p className="text-center text-gray-500">Loading products...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-center text-gray-500">No products found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition">
                <div className="h-48 bg-gray-100 flex items-center justify-center">
                  <ShoppingBag className="w-16 h-16 text-gray-300" />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-800 truncate">{product.name}</h3>
                  <p className="text-sm text-gray-500">{product.category} {product.sub_category ? `> ${product.sub_category}` : ''}</p>
                  {product.variant_name && <p className="text-xs text-indigo-500">{product.variant_name}</p>}
                  <div className="flex justify-between items-center mt-3">
                    <span className="text-lg font-bold text-indigo-600">{currency.symbol} {product.price}</span>
                    <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">Stock: {product.stock}</span>
                  </div>
                  <button 
                    onClick={() => addToCart(product)}
                    className="w-full mt-3 bg-indigo-600 text-white py-2 rounded-lg hover:bg-indigo-700 transition"
                  >
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Cart / Checkout Modal */}
      {isCheckoutOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <ShoppingCart className="w-5 h-5" /> Your Cart
              </h3>
              <button onClick={() => setIsCheckoutOpen(false)} className="text-gray-400 hover:text-gray-600">✕</button>
            </div>

            <div className="p-4 space-y-3">
              {cart.length === 0 ? (
                <p className="text-center text-gray-500 py-8">Cart is empty.</p>
              ) : (
                cart.map(item => (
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
                ))
              )}
            </div>

            {cart.length > 0 && (
              <>
                <div className="p-4 border-t border-gray-100">
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-semibold">Total:</span>
                    <span className="text-2xl font-bold text-indigo-600">{currency.symbol} {total}</span>
                  </div>
                  <form onSubmit={handleCheckout} className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
                      <input type="text" required value={customerInfo.name} onChange={(e) => setCustomerInfo({...customerInfo, name: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                      <input type="tel" required value={customerInfo.phone} onChange={(e) => setCustomerInfo({...customerInfo, phone: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                      <textarea value={customerInfo.address} onChange={(e) => setCustomerInfo({...customerInfo, address: e.target.value})} className="w-full border rounded-lg px-3 py-2 text-sm" rows="2"></textarea>
                    </div>
                    <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">
                      Place Order
                    </button>
                  </form>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}