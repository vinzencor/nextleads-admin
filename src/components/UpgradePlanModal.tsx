import { useState } from 'react';
import { supabase, Company } from '../lib/supabase';
import { X, Check, Tag, Zap, Rocket, Crown, Star } from 'lucide-react';

interface UpgradePlanModalProps {
  company: Company;
  onClose: () => void;
  onUpgrade: () => void;
}

export const UpgradePlanModal = ({ company, onClose, onUpgrade }: UpgradePlanModalProps) => {
  const [selectedPlan, setSelectedPlan] = useState<string>(company.plan_type);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponError, setCouponError] = useState('');

  const plans = [
    {
      id: 'starter',
      name: 'Starter',
      icon: Zap,
      price: 1499,
      yearlyPrice: 15290,
      color: 'from-blue-500 to-cyan-500',
      staffLimit: 15,
      whatsappFree: 500,
      features: ['15 Staff Members', '500 Free WhatsApp', 'Email + Chat Support'],
    },
    {
      id: 'growth',
      name: 'Growth',
      icon: Rocket,
      price: 2999,
      yearlyPrice: 30590,
      color: 'from-purple-500 to-pink-500',
      staffLimit: 25,
      whatsappFree: 1500,
      popular: true,
      features: ['25 Staff Members', '1500 Free WhatsApp', 'Priority Support'],
    },
    {
      id: 'business',
      name: 'Business',
      icon: Crown,
      price: 5999,
      yearlyPrice: 61090,
      color: 'from-orange-500 to-red-500',
      staffLimit: 40,
      whatsappFree: 3000,
      features: ['40 Staff Members', '3000 Free WhatsApp', 'Dedicated Manager'],
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      icon: Star,
      price: 12000,
      yearlyPrice: 120000,
      color: 'from-indigo-500 to-purple-600',
      staffLimit: 999,
      whatsappFree: 99999,
      features: ['Unlimited Staff', 'Unlimited WhatsApp', '24/7 Support'],
    },
  ];

  const applyCoupon = async () => {
    setCouponError('');
    setAppliedCoupon(null);

    if (!couponCode.trim()) {
      setCouponError('Please enter a coupon code');
      return;
    }

    const { data, error } = await supabase
      .from('coupons')
      .select('*')
      .eq('code', couponCode.toUpperCase())
      .eq('is_active', true)
      .single();

    if (error || !data) {
      setCouponError('Invalid or expired coupon code');
      return;
    }

    // Check if coupon is valid for selected plan
    if (data.applicable_plans.length > 0 && !data.applicable_plans.includes(selectedPlan)) {
      setCouponError(`This coupon is not valid for the ${selectedPlan} plan`);
      return;
    }

    // Check if coupon is within valid date range
    const now = new Date();
    const validFrom = new Date(data.valid_from);
    const validUntil = new Date(data.valid_until);

    if (now < validFrom || now > validUntil) {
      setCouponError('This coupon has expired');
      return;
    }

    // Check if coupon has reached max uses
    if (data.used_count >= data.max_uses) {
      setCouponError('This coupon has reached its usage limit');
      return;
    }

    setAppliedCoupon(data);
  };

  const calculateDiscount = (price: number) => {
    if (!appliedCoupon) return 0;

    if (appliedCoupon.discount_type === 'percentage') {
      return (price * appliedCoupon.discount_value) / 100;
    } else {
      return appliedCoupon.discount_value;
    }
  };

  const handleUpgrade = async () => {
    const selectedPlanData = plans.find((p) => p.id === selectedPlan);
    if (!selectedPlanData) return;

    // Update company plan
    const { error: updateError } = await supabase
      .from('companies')
      .update({
        plan_type: selectedPlan,
        max_staff: selectedPlanData.staffLimit,
      })
      .eq('id', company.id);

    if (updateError) {
      alert(`Error upgrading plan: ${updateError.message}`);
      return;
    }

    // If coupon was applied, record usage
    if (appliedCoupon) {
      const discount = calculateDiscount(selectedPlanData.price);

      await supabase.from('coupon_usage').insert([
        {
          coupon_id: appliedCoupon.id,
          company_id: company.id,
          discount_amount: discount,
        },
      ]);

      // Increment coupon usage count
      await supabase
        .from('coupons')
        .update({ used_count: appliedCoupon.used_count + 1 })
        .eq('id', appliedCoupon.id);
    }

    alert('Plan upgraded successfully!');
    onUpgrade();
    onClose();
  };

  const selectedPlanData = plans.find((p) => p.id === selectedPlan);
  const discount = selectedPlanData ? calculateDiscount(selectedPlanData.price) : 0;
  const finalPrice = selectedPlanData ? selectedPlanData.price - discount : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Upgrade Plan</h2>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Current Plan: <span className="font-semibold">{company.plan_type.toUpperCase()}</span>
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-600 dark:text-gray-400" />
          </button>
        </div>

        {/* Plans Grid */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {plans.map((plan) => {
              const Icon = plan.icon;
              const isSelected = selectedPlan === plan.id;
              const isCurrent = company.plan_type === plan.id;

              return (
                <div
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`relative cursor-pointer rounded-xl p-6 border-2 transition-all ${
                    isSelected
                      ? 'border-blue-600 shadow-lg scale-105'
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-400'
                  } ${isCurrent ? 'opacity-50' : ''}`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                      <span className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                        POPULAR
                      </span>
                    </div>
                  )}

                  {isCurrent && (
                    <div className="absolute -top-3 right-4">
                      <span className="bg-green-600 text-white px-3 py-1 rounded-full text-xs font-bold">
                        CURRENT
                      </span>
                    </div>
                  )}

                  <div className={`w-12 h-12 rounded-lg bg-gradient-to-br ${plan.color} flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">{plan.name}</h3>
                  <div className="mb-4">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white">₹{plan.price.toLocaleString()}</span>
                    <span className="text-gray-600 dark:text-gray-400">/month</span>
                  </div>

                  <ul className="space-y-2 mb-4">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                        <Check className="w-4 h-4 text-green-600" />
                        {feature}
                      </li>
                    ))}
                  </ul>

                  {isSelected && (
                    <div className="absolute inset-0 border-2 border-blue-600 rounded-xl pointer-events-none"></div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Coupon Section */}
          <div className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <Tag className="w-5 h-5" />
              Have a Coupon Code?
            </h3>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                placeholder="Enter coupon code"
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-800 dark:text-white uppercase"
              />
              <button
                onClick={applyCoupon}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
              >
                Apply
              </button>
            </div>
            {couponError && <p className="text-red-600 text-sm mt-2">{couponError}</p>}
            {appliedCoupon && (
              <div className="mt-4 p-4 bg-green-100 dark:bg-green-900 rounded-lg">
                <p className="text-green-800 dark:text-green-200 font-semibold">
                  ✅ Coupon "{appliedCoupon.code}" applied! You save ₹{discount.toLocaleString()}
                </p>
              </div>
            )}
          </div>

          {/* Price Summary */}
          {selectedPlanData && (
            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Price Summary</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-gray-600 dark:text-gray-400">
                  <span>{selectedPlanData.name} Plan (Monthly)</span>
                  <span>₹{selectedPlanData.price.toLocaleString()}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-green-600 dark:text-green-400">
                    <span>Discount ({appliedCoupon.code})</span>
                    <span>-₹{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="border-t border-gray-200 dark:border-gray-700 pt-2 flex justify-between text-xl font-bold text-gray-900 dark:text-white">
                  <span>Total</span>
                  <span>₹{finalPrice.toLocaleString()}/month</span>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4">
            <button
              onClick={handleUpgrade}
              disabled={selectedPlan === company.plan_type}
              className={`flex-1 py-3 rounded-lg font-bold transition-all ${
                selectedPlan === company.plan_type
                  ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white transform hover:scale-105 shadow-lg'
              }`}
            >
              {selectedPlan === company.plan_type ? 'Current Plan' : 'Upgrade Now'}
            </button>
            <button
              onClick={onClose}
              className="px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-bold transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
