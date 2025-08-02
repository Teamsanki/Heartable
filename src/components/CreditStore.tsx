import React, { useState, useEffect } from 'react';
import { ShoppingCart, Check, Star, Zap, Crown, Gift } from 'lucide-react';
import { PAYMENT_PLANS, RazorpayService } from '../services/razorpay';
import { useCreditSystem } from '../hooks/useCreditSystem';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '../config/firebase';
import { toast } from '@/hooks/use-toast';

const CreditStore: React.FC = () => {
  const [user] = useAuthState(auth);
  const { credits, loadTransactions } = useCreditSystem();
  const [processingPlan, setProcessingPlan] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      checkPendingPayments();
    }
  }, [user]);

  const checkPendingPayments = async () => {
    if (!user) return;
    
    try {
      const pendingPayments = await RazorpayService.checkPendingPayments(user.uid);
      
      if (pendingPayments.length > 0) {
        toast({
          title: "Pending Payments Found",
          description: `You have ${pendingPayments.length} pending payment(s). Please complete them to get credits.`,
        });
      }
    } catch (error) {
      console.error('Error checking pending payments:', error);
    }
  };

  const handlePurchase = async (planId: string) => {
    if (!user) {
      toast({
        title: "Please login first",
        description: "You need to be logged in to purchase credits",
        variant: "destructive",
      });
      return;
    }

    const plan = PAYMENT_PLANS.find(p => p.id === planId);
    if (!plan) return;

    setProcessingPlan(planId);
    
    try {
      const paymentId = await RazorpayService.initiatePayment(plan, user.uid);
      
      toast({
        title: "Payment Link Opened 💳",
        description: `Complete payment to get ${plan.credits} credits. Payment ID: ${paymentId}`,
      });
      
      // Check payment status after 30 seconds
      setTimeout(async () => {
        const success = await RazorpayService.verifyPaymentAndAddCredits(
          paymentId,
          (creditsAdded) => {
            toast({
              title: "Payment Successful! 🎉",
              description: `${creditsAdded} credits added to your account!`,
            });
            loadTransactions();
          }
        );
        
        if (success) {
          window.location.reload(); // Refresh to update credits
        }
      }, 30000);
      
    } catch (error) {
      console.error('Payment error:', error);
      toast({
        title: "Payment Error",
        description: "Please try again later",
        variant: "destructive",
      });
    } finally {
      setProcessingPlan(null);
    }
  };

  const getPlanIcon = (planId: string) => {
    switch (planId) {
      case 'starter':
        return Gift;
      case 'premium':
        return Star;
      case 'pro':
        return Crown;
      default:
        return Zap;
    }
  };

  const getPlanGradient = (planId: string) => {
    switch (planId) {
      case 'starter':
        return 'from-green-500 to-blue-500';
      case 'premium':
        return 'from-purple-600 to-pink-600';
      case 'pro':
        return 'from-yellow-500 to-orange-600';
      default:
        return 'from-gray-500 to-gray-600';
    }
  };

  const getPlanFeatures = (planId: string) => {
    switch (planId) {
      case 'starter':
        return ['100 Credits', 'Basic Support', 'All Features Access'];
      case 'premium':
        return ['300 Credits', 'Priority Support', 'All Features Access', 'Best Value'];
      case 'pro':
        return ['1200 Credits', 'Premium Support', 'All Features Access', 'Bulk Generation'];
      default:
        return [];
    }
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-white mb-2 flex items-center">
          <ShoppingCart className="mr-3" size={32} />
          Credit Store
        </h1>
        <p className="text-gray-300">
          Secure payments powered by Razorpay 🔒
        </p>
        <div className="mt-4 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
          <div className="flex items-center text-blue-400">
            <Zap size={20} className="mr-2" />
            <span className="font-semibold">Current Credits: {credits}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PAYMENT_PLANS.map((plan) => {
          const Icon = getPlanIcon(plan.id);
          const isProcessing = processingPlan === plan.id;
          const features = getPlanFeatures(plan.id);
          
          return (
            <div
              key={plan.id}
              className={`relative bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-xl p-6 hover:bg-gray-800/70 transition-all ${
                plan.id === 'premium' ? 'border-purple-500/50 scale-105' : ''
              }`}
            >
              {plan.id === 'premium' && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <div className="bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-bold px-4 py-1 rounded-full">
                    MOST POPULAR
                  </div>
                </div>
              )}

              <div className={`w-16 h-16 bg-gradient-to-r ${getPlanGradient(plan.id)} rounded-xl flex items-center justify-center mb-6`}>
                <Icon className="text-white" size={32} />
              </div>

              <h3 className="text-white text-2xl font-bold mb-2">{plan.name}</h3>
              
              <div className="mb-4">
                <div className="flex items-baseline">
                  <span className="text-white text-4xl font-bold">₹{plan.price}</span>
                </div>
                <div className="text-purple-400 font-semibold text-lg">
                  {plan.credits} Credits
                </div>
                <div className="text-gray-400 text-sm">
                  ₹{(plan.price / plan.credits).toFixed(2)} per credit
                </div>
              </div>

              <ul className="space-y-3 mb-6">
                {features.map((feature, index) => (
                  <li key={index} className="flex items-center text-gray-300">
                    <Check className="text-green-400 mr-3 flex-shrink-0" size={16} />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <button
                onClick={() => handlePurchase(plan.id)}
                disabled={isProcessing}
                className={`w-full bg-gradient-to-r ${getPlanGradient(plan.id)} hover:opacity-90 disabled:opacity-50 text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center justify-center space-x-2`}
              >
                {isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <ShoppingCart size={20} />
                    <span>Buy Now</span>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="mt-8 p-6 bg-gradient-to-r from-green-500/20 to-blue-500/20 border border-green-500/30 rounded-xl">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-green-400 text-2xl">🔒</span>
          </div>
          <h3 className="text-white text-xl font-bold mb-2">Secure Payments</h3>
          <p className="text-gray-300 mb-4">
            सभी payments Razorpay के through secure हैं। Payment verification के बाद ही credits add होंगे।
          </p>
          <div className="flex items-center justify-center space-x-4 text-sm text-gray-400">
            <span>✓ SSL Encrypted</span>
            <span>✓ Bank Grade Security</span>
            <span>✓ Instant Credit Addition</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CreditStore;
