
export interface PaymentPlan {
  id: string;
  name: string;
  price: number;
  credits: number;
  razorpayLink: string;
}

export const PAYMENT_PLANS: PaymentPlan[] = [
  {
    id: 'starter',
    name: 'Heartable lite',
    price: 49,
    credits: 100,
    razorpayLink: 'https://rzp.io/rzp/heartable-lite'
  },
  {
    id: 'premium',
    name: 'Heartable pro',
    price: 199,
    credits: 300,
    razorpayLink: 'https://rzp.io/rzp/heartable-pro'
  },
  {
    id: 'pro',
    name: 'Heartable pro +',
    price: 499,
    credits: 1200,
    razorpayLink: 'https://rzp.io/rzp/heartable-proplus'
  }
];

export interface PaymentRecord {
  userId: string;
  planId: string;
  paymentId: string;
  amount: number;
  credits: number;
  status: 'pending' | 'completed' | 'failed';
  timestamp: number;
  razorpayOrderId?: string;
}

export class RazorpayService {
  static async initiatePayment(plan: PaymentPlan, userId: string) {
    try {
      // Generate unique payment ID
      const paymentId = `pay_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      
      // Store payment record in Firebase
      const { database } = await import('../config/firebase');
      const { ref, set } = await import('firebase/database');
      
      const paymentRecord: PaymentRecord = {
        userId,
        planId: plan.id,
        paymentId,
        amount: plan.price,
        credits: plan.credits,
        status: 'pending',
        timestamp: Date.now()
      };
      
      await set(ref(database, `payments/${paymentId}`), paymentRecord);
      
      // Open Razorpay payment link with payment ID
      const paymentUrl = `${plan.razorpayLink}?payment_id=${paymentId}&user_id=${userId}`;
      window.open(paymentUrl, '_blank', 'noopener,noreferrer');
      
      return paymentId;
    } catch (error) {
      console.error('Payment initiation failed:', error);
      throw error;
    }
  }

  static async verifyPaymentAndAddCredits(
    paymentId: string,
    onSuccess: (credits: number) => void
  ) {
    try {
      const { database } = await import('../config/firebase');
      const { ref, get, update, set, push } = await import('firebase/database');
      
      // Get payment record
      const paymentRef = ref(database, `payments/${paymentId}`);
      const snapshot = await get(paymentRef);
      
      if (!snapshot.exists()) {
        throw new Error('Payment record not found');
      }
      
      const paymentRecord = snapshot.val() as PaymentRecord;
      
      if (paymentRecord.status === 'completed') {
        console.log('Payment already processed');
        return true;
      }
      
      // Update payment status to completed
      await update(paymentRef, {
        status: 'completed',
        completedAt: Date.now()
      });
      
      // Add credits to user
      const userRef = ref(database, `users/${paymentRecord.userId}`);
      const userSnapshot = await get(userRef);
      const userData = userSnapshot.exists() ? userSnapshot.val() : {};
      
      const newCredits = (userData.credits || 0) + paymentRecord.credits;
      
      await update(userRef, {
        credits: newCredits,
        totalEarned: (userData.totalEarned || 0) + paymentRecord.credits
      });
      
      // Add transaction record
      const transactionRef = push(ref(database, `transactions/${paymentRecord.userId}`));
      await set(transactionRef, {
        type: 'earn',
        amount: paymentRecord.credits,
        reason: `Payment successful - ${PAYMENT_PLANS.find(p => p.id === paymentRecord.planId)?.name}`,
        timestamp: Date.now(),
        paymentId
      });
      
      console.log(`Payment verified - Added ${paymentRecord.credits} credits`);
      onSuccess(paymentRecord.credits);
      return true;
      
    } catch (error) {
      console.error('Payment verification failed:', error);
      return false;
    }
  }
  
  static async checkPendingPayments(userId: string) {
    try {
      const { database } = await import('../config/firebase');
      const { ref, get, query, orderByChild, equalTo } = await import('firebase/database');
      
      const paymentsRef = ref(database, 'payments');
      const userPaymentsQuery = query(paymentsRef, orderByChild('userId'), equalTo(userId));
      const snapshot = await get(userPaymentsQuery);
      
      if (snapshot.exists()) {
        const payments = snapshot.val();
        const pendingPayments = Object.entries(payments)
          .filter(([_, payment]: [string, any]) => payment.status === 'pending')
          .map(([paymentId, payment]) => ({ paymentId, ...payment as PaymentRecord }));
        
        return pendingPayments;
      }
      
      return [];
    } catch (error) {
      console.error('Error checking pending payments:', error);
      return [];
    }
  }
}
