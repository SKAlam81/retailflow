import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Package, BarChart, Users, Shield, Zap, CheckCircle, ArrowRight } from 'lucide-react';

export default function Landing() {
  return (
    <div className="min-h-screen bg-white font-sans">
      {/* Navbar */}
      <nav className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-indigo-600 flex items-center gap-2">
            <Package className="w-7 h-7" /> RetailFlow
          </h1>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-gray-600 hover:text-indigo-600 font-medium">Login</Link>
            <Link to="/login" className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition font-medium">
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-indigo-50 to-purple-50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-gray-800 mb-6">
            Manage Your Business <br />
            <span className="text-indigo-600">Smarter, Not Harder</span>
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            The complete POS, inventory, and accounting solution for growing businesses. 
            Track sales, manage stock, and grow your business—all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login" className="bg-indigo-600 text-white px-8 py-3 rounded-lg hover:bg-indigo-700 transition font-semibold text-lg flex items-center justify-center gap-2">
              Start Free Trial <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/shop" className="bg-white text-indigo-600 px-8 py-3 rounded-lg hover:bg-gray-50 transition font-semibold text-lg border-2 border-indigo-600">
              View Demo Store
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-12">Everything You Need to Succeed</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <ShoppingCart className="w-10 h-10 text-indigo-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">Fast POS</h3>
              <p className="text-gray-600">Lightning-fast checkout with barcode scanning, split payments, and printed invoices.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <Package className="w-10 h-10 text-indigo-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">Inventory Management</h3>
              <p className="text-gray-600">Real-time stock tracking, low-stock alerts, and multi-branch support.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <BarChart className="w-10 h-10 text-indigo-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">Advanced Reports</h3>
              <p className="text-gray-600">Daily sales, profit/loss, and customer reports at your fingertips.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <Users className="w-10 h-10 text-indigo-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">Customer Management</h3>
              <p className="text-gray-600">Track customer dues, purchase history, and send reminders.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <Shield className="w-10 h-10 text-indigo-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">Secure & Reliable</h3>
              <p className="text-gray-600">Bank-level security with automatic backups. Your data is safe with us.</p>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition">
              <Zap className="w-10 h-10 text-indigo-600 mb-4" />
              <h3 className="text-xl font-bold text-gray-800 mb-2">Multi-Currency</h3>
              <p className="text-gray-600">Support for BDT, USD, EUR, GBP, and more—grow globally.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-4">Simple, Transparent Pricing</h2>
          <p className="text-center text-gray-600 mb-12">Start with a 30-day free trial. No credit card required.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Free Plan */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
              <h3 className="text-xl font-bold text-gray-800 mb-2">Starter</h3>
              <p className="text-4xl font-bold text-indigo-600 mb-6">Free</p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> 1 Branch</li>
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> 100 Products</li>
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> Basic Reports</li>
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> Email Support</li>
              </ul>
              <Link to="/login" className="block text-center bg-gray-100 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-200 transition">Get Started</Link>
            </div>
            {/* Basic Plan */}
            <div className="bg-white p-8 rounded-2xl shadow-lg border-2 border-indigo-600 relative">
              <span className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-indigo-600 text-white px-3 py-1 rounded-full text-sm font-semibold">Most Popular</span>
              <h3 className="text-xl font-bold text-gray-800 mb-2">Growth</h3>
              <p className="text-4xl font-bold text-indigo-600 mb-6">৳999<span className="text-lg text-gray-500">/mo</span></p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> 3 Branches</li>
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> Unlimited Products</li>
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> Advanced Reports</li>
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> Barcode Print</li>
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> Priority Support</li>
              </ul>
              <Link to="/login" className="block text-center bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition">Start Free Trial</Link>
            </div>
            {/* Pro Plan */}
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
              <h3 className="text-xl font-bold text-gray-800 mb-2">Enterprise</h3>
              <p className="text-4xl font-bold text-indigo-600 mb-6">৳1999<span className="text-lg text-gray-500">/mo</span></p>
              <ul className="space-y-3 mb-8">
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> Unlimited Branches</li>
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> Unlimited Products</li>
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> Custom Reports</li>
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> API Access</li>
                <li className="flex items-center gap-2 text-gray-600"><CheckCircle className="w-5 h-5 text-green-500" /> Dedicated Support</li>
              </ul>
              <Link to="/login" className="block text-center bg-gray-100 text-gray-800 py-3 rounded-lg font-semibold hover:bg-gray-200 transition">Contact Sales</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-800 text-gray-300 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; {new Date().getFullYear()} RetailFlow. All rights reserved.</p>
          <div className="flex justify-center gap-4 mt-2 text-sm">
            <a href="#" className="hover:text-white transition">Privacy Policy</a>
            <a href="#" className="hover:text-white transition">Terms of Service</a>
            <a href="#" className="hover:text-white transition">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}