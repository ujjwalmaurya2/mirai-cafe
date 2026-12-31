import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Minus,
  Plus,
  Trash2,
  Clock,
  Zap,
  Gift,
  CreditCard,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MapPin,
} from 'lucide-react';
import { useMirai } from '../store/MiraiContext';
import type { PaymentStatus } from '../types';

interface Props {
  open: boolean;
  onClose: () => void;
}

const TIME_SLOTS = [
  '03:30 PM',
  '04:00 PM',
  '04:30 PM',
  '05:00 PM',
  '05:30 PM',
  '06:00 PM',
  '06:30 PM',
];

export const CartDrawer: React.FC<Props> = ({ open, onClose }) => {
  const { state, updateCartQty, removeFromCart, placeOrder } = useMirai();
  const navigate = useNavigate();

  const [step, setStep] = useState<'cart' | 'payment' | 'processing'>('cart');
  const [scheduleType, setScheduleType] = useState<'now' | 'later'>('now');
  const [selectedSlot, setSelectedSlot] = useState(TIME_SLOTS[2]);
  const [useReward, setUseReward] = useState(false);
  const [usePass, setUsePass] = useState(false);
  const [simulatedOutcome, setSimulatedOutcome] = useState<PaymentStatus>('paid');
  const [paymentMethod, setPaymentMethod] = useState<'Demo UPI' | 'Demo Card'>('Demo UPI');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const location = state.locations.find((l) => l.id === state.customer.assignedLocationId);
  const hasDrinkInCart = useMemo(
    () =>
      state.cart.some((item) => {
        const p = state.products.find((prod) => prod.id === item.productId);
        return p && (p.category === 'hot' || p.category === 'chilled');
      }),
    [state.cart, state.products]
  );

  const firstDrinkBase = useMemo(() => {
    const item = state.cart.find((c) => {
      const p = state.products.find((prod) => prod.id === c.productId);
      return p && (p.category === 'hot' || p.category === 'chilled');
    });
    return item ? item.unitBasePrice : 0;
  }, [state.cart, state.products]);

  const subtotal = state.cart.reduce((s, item) => s + item.unitFinalPrice * item.quantity, 0);
  const canUseReward = state.customer.loyaltyRewardsAvailable > 0 && hasDrinkInCart;
  const canUsePass =
    Boolean(state.customer.subscription && state.customer.subscription.remainingDrinks > 0) &&
    hasDrinkInCart;

  const discount =
    useReward && canUseReward
      ? firstDrinkBase
      : usePass && canUsePass
        ? firstDrinkBase
        : 0;
  const total = Math.max(0, subtotal - discount);

  if (!open) return null;

  const handleConfirmPayment = () => {
    setErrorMsg(null);
    setStep('processing');
    window.setTimeout(() => {
      const resolvedMethod =
        total === 0 && useReward
          ? 'Loyalty Free Drink'
          : total === 0 && usePass
            ? 'Subscription Pass'
            : paymentMethod;

      const created = placeOrder({
        scheduleType,
        scheduledPickupTime: scheduleType === 'now' ? 'ASAP (~6 mins)' : selectedSlot,
        paymentMethod: resolvedMethod,
        simulatedOutcome,
        useSubscriptionCredit: usePass && !useReward && canUsePass,
        useLoyaltyReward: useReward && canUseReward,
      });

      if (simulatedOutcome === 'failed' || !created) {
        setStep('payment');
        setErrorMsg('Simulated payment failed. Switch outcome to Success or Pending to continue.');
        return;
      }

      setStep('cart');
      setUseReward(false);
      setUsePass(false);
      onClose();
      navigate(`/track/${created.id}`);
    }, 900);
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#1A1918]/55 backdrop-blur-xs flex justify-end"
      onClick={onClose}
    >
      <div
        className="bg-[#FBFAF6] w-full max-w-md h-full flex flex-col shadow-2xl border-l border-[#E6E2D6] animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E6E2D6] flex items-center justify-between bg-white">
          <div>
            <h2 className="font-display font-bold text-lg text-[#1A1918]">
              {step === 'cart' ? 'Your Order' : 'Demo Checkout'}
            </h2>
            {location && (
              <p className="text-xs text-[#5C5852] flex items-center gap-1 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#3656A1]" /> {location.name}
              </p>
            )}
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full hover:bg-[#F7F1D4] flex items-center justify-center cursor-pointer"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 'processing' && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <Loader2 className="w-10 h-10 text-[#3656A1] animate-spin mb-4" />
            <h3 className="font-display font-bold text-xl text-[#1A1918]">
              Processing demo payment…
            </h3>
            <p className="text-sm text-[#5C5852] mt-2">
              Sending order to {location?.name ?? 'your kiosk'} barista queue.
            </p>
          </div>
        )}

        {step === 'cart' && state.cart.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#F1E6AD] flex items-center justify-center mb-4">
              <Zap className="w-7 h-7 text-[#1A1918]" />
            </div>
            <h3 className="font-display font-bold text-xl text-[#1A1918]">Your cart is empty</h3>
            <p className="text-sm text-[#5C5852] mt-2 max-w-xs">
              Pick a freshly ground coffee or warm bakery bite to skip the workplace queue.
            </p>
            <button
              onClick={() => {
                onClose();
                navigate('/order');
              }}
              className="mt-6 bg-[#3656A1] hover:bg-[#2A4482] text-white font-semibold px-6 py-3 rounded-full transition cursor-pointer"
            >
              Browse Digital Menu
            </button>
          </div>
        )}

        {step === 'cart' && state.cart.length > 0 && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
              {/* Items */}
              <div className="space-y-3">
                {state.cart.map((item) => (
                  <div
                    key={item.cartItemId}
                    className="bg-white border border-[#E6E2D6] rounded-2xl p-3 flex gap-3"
                  >
                    <img
                      src={item.productImage}
                      alt={item.productName}
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="font-display font-bold text-sm text-[#1A1918] leading-snug">
                          {item.productName}
                        </h4>
                        <button
                          onClick={() => removeFromCart(item.cartItemId)}
                          className="text-[#5C5852] hover:text-[#DC2626] p-0.5 cursor-pointer"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[11px] text-[#5C5852] mt-0.5">
                        {[
                          item.customisation.size,
                          item.customisation.milk !== 'None' ? item.customisation.milk : null,
                          item.customisation.sugar,
                          item.customisation.extraShots > 0
                            ? `+${item.customisation.extraShots} shot`
                            : null,
                          ...item.addOnLabels,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-2 bg-[#FBFAF6] border border-[#E6E2D6] rounded-full px-1.5 py-0.5">
                          <button
                            onClick={() => updateCartQty(item.cartItemId, -1)}
                            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#F1E6AD]/60 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold tabular-nums w-4 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateCartQty(item.cartItemId, 1)}
                            className="w-6 h-6 rounded-full flex items-center justify-center hover:bg-[#F1E6AD]/60 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                        <span className="font-bold text-sm text-[#1A1918] tabular-nums">
                          ₹{item.unitFinalPrice * item.quantity}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Order Scheduling */}
              <div className="bg-white border border-[#E6E2D6] rounded-2xl p-4">
                <p className="font-display font-bold text-sm text-[#1A1918] mb-2.5">
                  When do you want your coffee?
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => setScheduleType('now')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      scheduleType === 'now'
                        ? 'bg-[#3656A1] text-white border-[#3656A1]'
                        : 'bg-[#FBFAF6] border-[#E6E2D6] text-[#1A1918]'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" /> Order Now
                  </button>
                  <button
                    onClick={() => setScheduleType('later')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      scheduleType === 'later'
                        ? 'bg-[#3656A1] text-white border-[#3656A1]'
                        : 'bg-[#FBFAF6] border-[#E6E2D6] text-[#1A1918]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" /> Schedule Later
                  </button>
                </div>
                {scheduleType === 'later' && (
                  <div className="mt-3">
                    <p className="text-[11px] font-medium text-[#5C5852] mb-2">
                      Select pickup slot at {location?.floor ?? 'kiosk'}:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {TIME_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          onClick={() => setSelectedSlot(slot)}
                          className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                            selectedSlot === slot
                              ? 'bg-[#F1E6AD] border-[#1A1918] text-[#1A1918]'
                              : 'bg-white border-[#E6E2D6] text-[#5C5852] hover:border-[#3656A1]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Offers / Pass / Loyalty */}
              <div className="space-y-2">
                {canUseReward && (
                  <button
                    onClick={() => {
                      setUseReward((v) => !v);
                      setUsePass(false);
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border flex items-center justify-between transition cursor-pointer ${
                      useReward
                        ? 'bg-[#F1E6AD] border-[#1A1918]'
                        : 'bg-white border-[#E6E2D6] hover:border-[#3656A1]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Gift className="w-5 h-5 text-[#3656A1]" />
                      <div>
                        <p className="text-xs font-bold text-[#1A1918]">
                          Redeem 10th Coffee Free Reward
                        </p>
                        <p className="text-[11px] text-[#5C5852]">
                          {state.customer.loyaltyRewardsAvailable} free drink unlocked
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#3656A1] tabular-nums">
                      -₹{firstDrinkBase}
                    </span>
                  </button>
                )}

                {canUsePass && (
                  <button
                    onClick={() => {
                      setUsePass((v) => !v);
                      setUseReward(false);
                    }}
                    className={`w-full text-left p-3.5 rounded-2xl border flex items-center justify-between transition cursor-pointer ${
                      usePass
                        ? 'bg-[#EBF0F9] border-[#3656A1]'
                        : 'bg-white border-[#E6E2D6] hover:border-[#3656A1]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <CreditCard className="w-5 h-5 text-[#3656A1]" />
                      <div>
                        <p className="text-xs font-bold text-[#1A1918]">
                          Use {state.customer.subscription?.planName}
                        </p>
                        <p className="text-[11px] text-[#5C5852]">
                          {state.customer.subscription?.remainingDrinks} of{' '}
                          {state.customer.subscription?.totalDrinks} coffees remaining
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#3656A1] tabular-nums">
                      -₹{firstDrinkBase}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Footer totals */}
            <div className="border-t border-[#E6E2D6] bg-white px-5 py-4 space-y-3 safe-bottom">
              <div className="space-y-1 text-sm">
                <div className="flex justify-between text-[#5C5852]">
                  <span>Subtotal</span>
                  <span className="tabular-nums">₹{subtotal}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-[#3656A1] font-semibold">
                    <span>{useReward ? 'Loyalty Free Drink' : 'Coffee Pass Credit'}</span>
                    <span className="tabular-nums">-₹{discount}</span>
                  </div>
                )}
                <div className="flex justify-between font-display font-bold text-base text-[#1A1918] pt-1 border-t border-[#E6E2D6]">
                  <span>Total Payable</span>
                  <span className="tabular-nums">₹{total}</span>
                </div>
              </div>
              <button
                onClick={() => setStep('payment')}
                className="w-full bg-[#3656A1] hover:bg-[#2A4482] text-white font-display font-bold py-3.5 rounded-full transition cursor-pointer"
              >
                Continue to Demo Payment · ₹{total}
              </button>
            </div>
          </>
        )}

        {step === 'payment' && (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
              <div className="bg-[#F7F1D4]/75 border border-[#E0D28B] rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-[#1A1918]">
                <ShieldCheck className="w-4 h-4 text-[#3656A1] shrink-0 mt-0.5" />
                <p>
                  <strong>Simulated Demo Payment:</strong> No real money is charged and no card details are ever collected or stored. Production builds plug directly into Razorpay/Stripe.
                </p>
              </div>

              <div className="bg-white border border-[#E6E2D6] rounded-2xl p-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#5C5852]">Pickup</span>
                  <span className="font-semibold text-[#1A1918]">
                    {scheduleType === 'now' ? 'ASAP (~6 mins)' : selectedSlot}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#5C5852]">Items</span>
                  <span className="font-semibold text-[#1A1918] tabular-nums">
                    {state.cart.reduce((s, i) => s + i.quantity, 0)} item(s)
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-[#E6E2D6]">
                  <span className="font-bold text-[#1A1918]">Amount</span>
                  <span className="font-display font-bold text-lg text-[#3656A1] tabular-nums">
                    ₹{total}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-[#1A1918] mb-2">Payment Method (Simulated)</p>
                <div className="grid grid-cols-2 gap-2">
                  {(['Demo UPI', 'Demo Card'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setPaymentMethod(m)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition cursor-pointer ${
                        paymentMethod === m
                          ? 'bg-[#3656A1] text-white border-[#3656A1]'
                          : 'bg-white border-[#E6E2D6] text-[#1A1918]'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-bold text-[#1A1918] mb-2">
                  Simulate Payment Outcome (for Demo Testing)
                </p>
                <div className="space-y-2">
                  {(
                    [
                      { value: 'paid', label: 'Successful Payment', desc: 'Creates live order & sends to Barista queue' },
                      { value: 'pending', label: 'Pending Payment', desc: 'Marks order as awaiting gateway confirmation' },
                      { value: 'failed', label: 'Failed Payment', desc: 'Shows error state without placing order' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => {
                        setSimulatedOutcome(opt.value);
                        setErrorMsg(null);
                      }}
                      className={`w-full text-left p-3 rounded-2xl border flex items-center justify-between transition cursor-pointer ${
                        simulatedOutcome === opt.value
                          ? 'bg-[#EBF0F9] border-[#3656A1]'
                          : 'bg-white border-[#E6E2D6]'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-[#1A1918]">{opt.label}</p>
                        <p className="text-[11px] text-[#5C5852]">{opt.desc}</p>
                      </div>
                      {opt.value === 'paid' && <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />}
                      {opt.value === 'pending' && <Clock className="w-4 h-4 text-[#B45309]" />}
                      {opt.value === 'failed' && <AlertCircle className="w-4 h-4 text-[#DC2626]" />}
                    </button>
                  ))}
                </div>
              </div>

              {errorMsg && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs rounded-2xl p-3 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>

            <div className="border-t border-[#E6E2D6] bg-white px-5 py-4 flex gap-2.5 safe-bottom">
              <button
                onClick={() => {
                  setStep('cart');
                  setErrorMsg(null);
                }}
                className="px-5 py-3.5 rounded-full border border-[#E6E2D6] font-semibold text-sm text-[#1A1918] hover:bg-[#F7F1D4] cursor-pointer"
              >
                Back
              </button>
              <button
                onClick={handleConfirmPayment}
                className="flex-1 bg-[#3656A1] hover:bg-[#2A4482] text-white font-display font-bold py-3.5 rounded-full transition cursor-pointer"
              >
                Confirm & Place Order
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
