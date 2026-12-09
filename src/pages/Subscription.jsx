import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabase';
import { CheckCircle, Crown, Zap, Shield } from 'lucide-react';

export default function Subscription({ language, companyId }) {
  const [subscription, setSubscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const t = {
    bn: {
      title: 'সাবস্ক্রিপশন', currentPlan: 'বর্তমান প্ল্যান', trialEnds: 'ট্রায়াল শেষ হবে', daysLeft: 'দিন বাকি',
      upgrade: 'আপগ্রেড করুন', free: 'ফ্রি', basic: 'বেসিক', premium: 'প্রিমিয়াম',
      freeFeatures: ['১ ব্রাঞ্চ', '১০০ প্রোডাক্ট', 'বেসিক রিপোর্ট'],
      basicFeatures: ['৩ ব্রাঞ্চ', 'আনলিমিটেড প্রোডাক্ট', 'অ্যাডভান্সড রিপোর্ট', 'বারকোড প্রিন্ট'],
      premiumFeatures: ['আনলিমিটেড ব্রাঞ্চ', 'আনলিমিটেড প্রোডাক্ট', 'কাস্টম রিপোর্ট', 'API অ্যাক্সেস', 'প্রায়োরিটি সাপোর্ট'],
      perMonth: '/মাস', choosePlan: 'প্ল্যান নির্বাচন করুন', active: 'সক্রিয়', expired: 'মেয়াদ শেষ', renew: 'রিনিউ করুন'
    },
    en: {
      title: 'Subscription', currentPlan: 'Current Plan', trialEnds: 'Trial Ends', daysLeft: 'days left',
      upgrade: 'Upgrade', free: 'Free', basic: 'Basic', premium: 'Premium',
      freeFeatures: ['1 Branch', '100 Products', 'Basic Reports'],
      basicFeatures: ['3 Branches', 'Unlimited Products', 'Advanced Reports', 'Barcode Print'],
      premiumFeatures: ['Unlimited Branches', 'Unlimited Products', 'Custom Reports', 'API Access', 'Priority Support'],
      perMonth: '/mo', choosePlan: 'Choose Plan', active: 'Active', expired: 'Expired', renew: 'Renew'
    }
  }[language];

  useEffect(() => {
    async function fetchSubscription() {
      if (!companyId) {
        setLoading(false);
        return;
      }
      const { data } = await supabase.from('subscriptions').select('*').eq('company_id', companyId).single();
      setSubscription(data);
      setLoading(false);
    }
    fetchSubscription();
  }, [companyId]);

  // আপগ্রেড বা রিনিউ বাটনে ক্লিক করলে Payment পেজে যায়
  const handleUpgradeClick = (plan) => {
    navigate(`/payment?plan=${plan}`);
  };

  if (loading) return <div className="flex items-center justify-center h-64">Loading...</div>;

  const daysLeft = subscription?.trial_ends_at 
    ? Math.max(0, Math.ceil((new Date(subscription.trial_ends_at) - new Date()) / (1000 * 60 * 60 * 24)))
    : 0;

  // একটি প্ল্যান সত্যিই সক্রিয় কিনা চেক
  const isPlanActive = (planName) => {
    if (!subscription || subscription.plan !== planName) return false;
    const now = new Date();
    if (planName === 'free') {
      return subscription.trial_ends_at ? new Date(subscription.trial_ends_at) > now : false;
    }
    return subscription.subscription_ends_at ? new Date(subscription.subscription_ends_at) > now : false;
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{t.title}</h2>

      {/* Current Plan Card */}
      {subscription && (
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-2xl mb-8">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm opacity-90">{t.currentPlan}</p>
              <h3 className="text-3xl font-bold capitalize">{subscription.plan}</h3>
            </div>
            <div className="text-right">
              <p className="text-sm opacity-90">{t.trialEnds}</p>
              <p className="text-2xl font-bold">{daysLeft} {t.daysLeft}</p>
            </div>
          </div>
        </div>
      )}

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Free */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
          <Zap className="w-10 h-10 text-indigo-600 mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">{t.free}</h3>
          <p className="text-3xl font-bold text-indigo-600 mb-4">৳0</p>
          <ul className="space-y-2 mb-6">
            {t.freeFeatures.map((f, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-600"><CheckCircle className="w-4 h-4 text-green-500" /> {f}</li>
            ))}
          </ul>
          <button className="w-full bg-gray-100 text-gray-600 py-2 rounded-lg font-semibold cursor-not-allowed">
            {isPlanActive('free') ? t.active : t.choosePlan}
          </button>
        </div>

        {/* Basic */}
        <div className="bg-white p-6 rounded-2xl shadow-lg border-2 border-indigo-600 relative">
          <span className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-indigo-600 text-white px-3 py-1 rounded-full text-xs font-semibold">{t.upgrade}</span>
          <Shield className="w-10 h-10 text-indigo-600 mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">{t.basic}</h3>
          <p className="text-3xl font-bold text-indigo-600 mb-4">৳999<span className="text-sm text-gray-500">{t.perMonth}</span></p>
          <ul className="space-y-2 mb-6">
            {t.basicFeatures.map((f, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-600"><CheckCircle className="w-4 h-4 text-green-500" /> {f}</li>
            ))}
          </ul>
          <button 
            onClick={() => handleUpgradeClick('basic')}
            className="w-full bg-indigo-600 text-white py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
          >
            {isPlanActive('basic') ? t.active : (subscription?.plan === 'basic' ? t.renew : t.upgrade)}
          </button>
        </div>

        {/* Premium */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
          <Crown className="w-10 h-10 text-yellow-500 mb-4" />
          <h3 className="text-xl font-bold text-gray-800 mb-2">{t.premium}</h3>
          <p className="text-3xl font-bold text-indigo-600 mb-4">৳1999<span className="text-sm text-gray-500">{t.perMonth}</span></p>
          <ul className="space-y-2 mb-6">
            {t.premiumFeatures.map((f, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-600"><CheckCircle className="w-4 h-4 text-green-500" /> {f}</li>
            ))}
          </ul>
          <button 
            onClick={() => handleUpgradeClick('premium')}
            className="w-full bg-gray-100 text-gray-800 py-2 rounded-lg font-semibold hover:bg-gray-200 transition"
          >
            {isPlanActive('premium') ? t.active : (subscription?.plan === 'premium' ? t.renew : t.upgrade)}
          </button>
        </div>
      </div>
    </div>
  );
}