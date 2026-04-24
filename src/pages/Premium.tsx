import React from 'react';
import { useAuth } from '../context/AuthContext';
import { doc, updateDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { motion } from 'motion/react';
import { Check, Star, Zap, Shield, Crown, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

const plans = [
  { id: 'starter', name: 'Starter', price: 1, type: 'monthly', features: ['10 AI Summaries/day', 'OCR Basic', '100 Notes', 'Basic Tags'] },
  { id: 'pro', name: 'Pro', price: 7, type: 'monthly', features: ['Unlimited AI', 'Full OCR', 'End-to-End Encryption', 'Priority Support', 'No Ads'] },
  { id: 'lifetime', name: 'Lifetime', price: 25, type: 'once', features: ['All Pro Features', 'One-time Payment', 'Cloud Backup', 'Knowledge Graph View'] }
];

export const Premium = () => {
  const { profile, user } = useAuth();

  const handlePayment = (plan: typeof plans[0]) => {
    if (!user) return;
    
    const options = {
      key: "rzp_live_SYf5fuunceFVsu",
      amount: plan.price * 100,
      currency: "USD",
      name: "AI Secure Notes",
      description: `${plan.name} Plan Subscription`,
      handler: async (response: any) => {
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            premium: true,
            planType: plan.id,
            planStatus: 'active'
          });
          
          await addDoc(collection(db, 'payments'), {
            userId: user.uid,
            razorpayPaymentId: response.razorpay_payment_id,
            amount: plan.price,
            planType: plan.id,
            status: 'success',
            createdAt: serverTimestamp()
          });

          toast.success(`Welcome to ${plan.name} Premium!`);
        } catch (error) {
          toast.error("Error updating subscription");
        }
      },
      prefill: {
        name: profile?.name,
        email: profile?.email
      },
      theme: { color: "#6366f1" }
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  };

  return (
    <div className="p-6">
      <div className="text-center mb-10">
        <motion.div 
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="inline-block p-4 rounded-full bg-indigo-500/20 mb-4"
        >
          <Crown className="text-indigo-500" size={32} />
        </motion.div>
        <h1 className="text-2xl font-bold mb-2">Upgrade to Premium</h1>
        <p className="text-sm text-gray-400">Unlock the full power of your Second Brain</p>
      </div>

      {profile?.premium && (
        <div className="mb-8 p-4 bg-green-500/10 border border-green-500/20 rounded-2xl flex items-center gap-3">
          <Star className="text-green-500" />
          <div>
            <p className="text-sm font-bold text-green-500">Premium Active</p>
            <p className="text-xs text-green-400">You are currently on the {profile.planType} plan.</p>
          </div>
        </div>
      )}

      <div className="space-y-6">
        {plans.map((plan) => (
          <div 
            key={plan.id}
            className={`relative p-6 rounded-3xl border transition-all ${
              plan.id === 'pro' 
                ? 'bg-gradient-to-br from-indigo-600/10 to-purple-600/10 border-indigo-500/50 shadow-xl shadow-indigo-500/10' 
                : 'bg-white/5 border-white/10'
            }`}
          >
            {plan.id === 'pro' && (
              <span className="absolute -top-3 left-6 px-3 py-1 bg-indigo-600 text-[10px] font-bold rounded-full uppercase tracking-widest">
                Most Popular
              </span>
            )}
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-bold">{plan.name}</h3>
                <p className="text-3xl font-black mt-2">${plan.price}<span className="text-sm font-normal text-gray-500">/{plan.type === 'once' ? 'lifetime' : 'mo'}</span></p>
              </div>
              <Sparkles className={plan.id === 'pro' ? 'text-indigo-400' : 'text-gray-600'} />
            </div>
            
            <ul className="space-y-3 mb-8">
              {plan.features.map(f => (
                <li key={f} className="flex items-center gap-3 text-sm text-gray-300">
                  <Check size={16} className="text-indigo-500" />
                  {f}
                </li>
              ))}
            </ul>

            <button
              onClick={() => handlePayment(plan)}
              disabled={profile?.planType === plan.id}
              className={`w-full py-4 rounded-xl font-bold transition active:scale-95 ${
                plan.id === 'pro' 
                  ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg' 
                  : 'bg-white/10 hover:bg-white/20 text-white'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {profile?.planType === plan.id ? 'Current Plan' : `Get ${plan.name}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
