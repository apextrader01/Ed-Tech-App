'use client';

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  CreditCard,
  QrCode,
  CheckCircle,
  X,
  ShieldCheck,
  Sparkles,
  Lock,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { api } from '../lib/api';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: { id: string; title: string; price: number };
  onSuccess: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({
  isOpen,
  onClose,
  course,
  onSuccess,
}) => {
  const { user } = useAuth();
  const [method, setMethod] = useState<'UPI' | 'CARD'>('UPI');
  const [loading, setLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSimulatePayment = async () => {
    setLoading(true);
    try {
      const orderRes = await api.createPaymentOrder(course.id);
      if (orderRes.success) {
        // Complete checkout verification
        const verifyRes = await api.verifyPayment({
          orderId: orderRes.order.orderId,
          paymentId: `pay_sim_${Date.now()}`,
          courseId: course.id,
        });

        if (verifyRes.success) {
          setIsSuccess(true);
          confetti({ particleCount: 100, spread: 60, origin: { y: 0.6 } });
          setTimeout(() => {
            onSuccess();
            onClose();
          }, 2000);
        }
      }
    } catch (e: any) {
      alert(e.message || 'Payment simulation failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Lock className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-white">Cashfree / Razorpay UPI Checkout</h3>
          </div>
          <button onClick={onClose} className="p-1 bg-slate-800 rounded-lg text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>

        {isSuccess ? (
          <div className="text-center py-6 space-y-3">
            <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto" />
            <h4 className="text-lg font-bold text-white">Course Unlocked!</h4>
            <p className="text-xs text-slate-400">
              Your payment has been verified. Full access to masterclasses, notes, and doubt rooms is active.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800">
              <div className="text-xs text-slate-400">Course Bundle:</div>
              <div className="text-sm font-bold text-white mt-0.5">{course.title}</div>
              <div className="text-lg font-extrabold text-emerald-400 mt-2">
                ₹{course.price || 499}{' '}
                <span className="text-xs text-slate-500 font-normal">One-time payment</span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMethod('UPI')}
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-2 transition ${
                  method === 'UPI'
                    ? 'bg-indigo-600/20 border-indigo-500 text-white'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400'
                }`}
              >
                <QrCode className="w-4 h-4" />
                <span>UPI / QR</span>
              </button>
              <button
                type="button"
                onClick={() => setMethod('CARD')}
                className={`p-3 rounded-xl border text-xs font-bold flex items-center justify-center space-x-2 transition ${
                  method === 'CARD'
                    ? 'bg-indigo-600/20 border-indigo-500 text-white'
                    : 'bg-slate-800/60 border-slate-700 text-slate-400'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Cards / NetBanking</span>
              </button>
            </div>

            <button
              disabled={loading}
              onClick={handleSimulatePayment}
              className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white py-3 rounded-xl font-bold text-xs shadow-lg shadow-emerald-600/30 transition disabled:opacity-50"
            >
              {loading ? 'Processing Gateway Signature...' : `Pay ₹${course.price || 499} & Instant Unlock`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
