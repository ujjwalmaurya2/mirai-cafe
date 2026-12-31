import React from 'react';
import { Link } from 'react-router-dom';
import {
  User,
  MapPin,
  Gift,
  CreditCard,
  CheckCircle2,
  Clock,
  Sparkles,
  RotateCcw,
  Coffee,
  Mail,
  Phone,
} from 'lucide-react';
import { useMirai } from '../store/MiraiContext';
import { MiraiArrowheads } from '../components/MiraiLogo';

export const AccountPage: React.FC = () => {
  const {
    state,
    purchaseSubscriptionPlan,
    updateCustomerProfile,
    addToCart,
  } = useMirai();

  const { customer, subscriptionPlans, loyaltyRules } = state;
  const activeRule = loyaltyRules.find((r) => r.active) ?? loyaltyRules[0];
  const requiredStamps = activeRule?.requiredPurchases ?? 9;
  const currentLoc = state.locations.find((l) => l.id === customer.assignedLocationId);
  const pass = customer.subscription;
  const myOrders = state.orders.filter((o) => o.customerId === customer.id);

  const handleQuickReorder = (productId: string) => {
    const prod = state.products.find((p) => p.id === productId);
    if (!prod) return;
    addToCart(
      prod,
      {
        size: 'Regular',
        milk: prod.hasMilkOption ? customer.savedPreferences.milk : 'None',
        sugar: prod.hasSugarOption ? customer.savedPreferences.sugar : 'Regular',
        extraShots: 0,
        addOnIds: [],
      },
      1
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Profile Header */}
      <div className="bg-white border border-[#E6E2D6] rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-[#3656A1] flex items-center justify-center shrink-0">
            <User className="w-8 h-8 text-[#F1E6AD]" />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
              {customer.name}
            </h1>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-xs sm:text-sm text-[#5C5852]">
              <span className="flex items-center gap-1.5">
                <Mail className="w-4 h-4 text-[#3656A1]" /> {customer.email}
              </span>
              <span className="flex items-center gap-1.5">
                <Phone className="w-4 h-4 text-[#3656A1]" /> {customer.phone}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#3656A1]" />{' '}
                <strong className="text-[#1A1918]">{currentLoc?.name}</strong>
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <div className="bg-[#F7F1D4] rounded-2xl px-4 py-2.5 text-center">
            <p className="font-display font-extrabold text-xl text-[#1A1918] tabular-nums">
              {customer.totalLifetimeOrders}
            </p>
            <p className="text-[11px] text-[#5C5852] font-medium">Total Cups</p>
          </div>
          <div className="bg-[#EBF0F9] rounded-2xl px-4 py-2.5 text-center">
            <p className="font-display font-extrabold text-xl text-[#3656A1] tabular-nums">
              {customer.loyaltyRewardsAvailable}
            </p>
            <p className="text-[11px] text-[#5C5852] font-medium">Free Rewards</p>
          </div>
        </div>
      </div>

      {/* Loyalty Card + Active Monthly Pass */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Digital Loyalty Stamp Card (Directly inspired by real Mirai stamp card photo!) */}
        <section className="bg-[#3656A1] text-white rounded-3xl p-6 sm:p-7 relative overflow-hidden flex flex-col justify-between gap-6">
          <MiraiArrowheads
            className="absolute -right-12 -bottom-12 w-56 h-56 opacity-10 pointer-events-none"
            color="#F1E6AD"
          />

          <div className="relative z-10">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-[#F1E6AD]" />
                <h2 className="font-display font-extrabold text-xl">
                  Mirai Loyalty Card
                </h2>
              </div>
              <span className="bg-[#F1E6AD] text-[#1A1918] text-xs font-extrabold px-3 py-1 rounded-full tabular-nums">
                {customer.loyaltyStamps} / {requiredStamps + 1}
              </span>
            </div>
            <p className="text-sm text-white/80 mt-2">
              {activeRule?.description ?? 'Buy 9 coffees, get the 10th free.'}
            </p>

            {/* 10 Stamp Grid */}
            <div className="grid grid-cols-5 gap-2.5 mt-6">
              {Array.from({ length: requiredStamps + 1 }).map((_, idx) => {
                const isFreeSlot = idx === requiredStamps;
                const isStamped = !isFreeSlot && idx < customer.loyaltyStamps;
                const isFreeUnlocked = isFreeSlot && customer.loyaltyRewardsAvailable > 0;

                return (
                  <div
                    key={idx}
                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center border-2 transition ${
                      isFreeUnlocked
                        ? 'bg-[#F1E6AD] border-[#F1E6AD] text-[#1A1918] animate-pulse-ring'
                        : isStamped
                          ? 'bg-[#F1E6AD]/95 border-[#F1E6AD] text-[#1A1918]'
                          : isFreeSlot
                            ? 'bg-white/10 border-dashed border-[#F1E6AD]/70 text-[#F1E6AD]'
                            : 'bg-white/10 border-white/20 text-white/60'
                    }`}
                  >
                    {isFreeSlot ? (
                      <>
                        <Gift className="w-4 h-4" />
                        <span className="text-[10px] font-extrabold mt-0.5">FREE</span>
                      </>
                    ) : isStamped ? (
                      <Coffee className="w-5 h-5 text-[#3656A1]" />
                    ) : (
                      <span className="text-xs font-bold tabular-nums">{idx + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="relative z-10">
            {customer.loyaltyRewardsAvailable > 0 ? (
              <div className="bg-[#F1E6AD] text-[#1A1918] rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="font-display font-extrabold text-sm">
                    Congratulations! Your next coffee is on us.
                  </p>
                  <p className="text-xs text-[#1A1918]/75 mt-0.5">
                    Visible to your barista too. Redeem right inside checkout.
                  </p>
                </div>
                <Link
                  to="/order"
                  className="bg-[#3656A1] text-white text-xs font-bold px-3.5 py-2 rounded-full shrink-0"
                >
                  Redeem
                </Link>
              </div>
            ) : (
              <p className="text-xs text-[#F1E6AD] font-semibold">
                {Math.max(0, requiredStamps - customer.loyaltyStamps)} more coffee(s) to unlock your free cup.
              </p>
            )}
          </div>
        </section>

        {/* Active Coffee Subscription Card */}
        <section className="bg-white border border-[#E6E2D6] rounded-3xl p-6 sm:p-7 flex flex-col justify-between gap-6">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#3656A1]" />
                <h2 className="font-display font-extrabold text-xl text-[#1A1918]">
                  Active Coffee Pass
                </h2>
              </div>
              {pass && (
                <span
                  className={`text-xs font-bold px-3 py-1 rounded-full ${
                    pass.remainingDrinks > 0
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-red-100 text-red-800'
                  }`}
                >
                  {pass.remainingDrinks > 0 ? 'Active' : 'Exhausted'}
                </span>
              )}
            </div>

            {pass ? (
              <div className="mt-5 space-y-5">
                <div className="bg-[#F7F1D4]/75 rounded-2xl p-5 border border-[#E0D28B]/70">
                  <p className="font-display font-bold text-lg text-[#1A1918]">
                    {pass.planName}
                  </p>
                  <p className="text-xs text-[#5C5852] mt-0.5 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> Valid until {pass.validUntil}
                  </p>

                  <div className="mt-4">
                    <div className="flex justify-between text-sm font-bold text-[#1A1918] mb-2 tabular-nums">
                      <span>
                        {pass.consumedDrinks} of {pass.totalDrinks} coffees consumed
                      </span>
                      <span className="text-[#3656A1]">
                        {pass.remainingDrinks} remaining
                      </span>
                    </div>
                    <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-[#E6E2D6]">
                      <div
                        className="h-full bg-[#3656A1] rounded-full transition-all duration-500"
                        style={{
                          width: `${Math.min(100, (pass.consumedDrinks / pass.totalDrinks) * 100)}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>

                {pass.remainingDrinks === 0 ? (
                  <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-sm text-red-800">
                    Your coffee pass has ended. Renew your subscription to continue enjoying your favourite coffee.
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="bg-[#FBFAF6] border border-[#E6E2D6] rounded-2xl p-3">
                      <p className="font-display font-extrabold text-xl text-[#1A1918] tabular-nums">
                        {pass.totalDrinks}
                      </p>
                      <p className="text-[11px] text-[#5C5852]">Allocated</p>
                    </div>
                    <div className="bg-[#FBFAF6] border border-[#E6E2D6] rounded-2xl p-3">
                      <p className="font-display font-extrabold text-xl text-[#1A1918] tabular-nums">
                        {pass.consumedDrinks}
                      </p>
                      <p className="text-[11px] text-[#5C5852]">Consumed</p>
                    </div>
                    <div className="bg-[#EBF0F9] border border-[#3656A1]/25 rounded-2xl p-3">
                      <p className="font-display font-extrabold text-xl text-[#3656A1] tabular-nums">
                        {pass.remainingDrinks}
                      </p>
                      <p className="text-[11px] text-[#5C5852]">Remaining</p>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-sm text-[#5C5852] mt-4">
                No active pass yet. Pick a plan below to save up to ₹1,200 on your daily coffee habit.
              </p>
            )}
          </div>

          <button
            onClick={() => purchaseSubscriptionPlan('plan-monthly-20')}
            className="w-full bg-[#3656A1] hover:bg-[#2A4482] text-white font-display font-bold py-3 rounded-full text-sm transition cursor-pointer"
          >
            {pass && pass.remainingDrinks > 0 ? 'Renew / Top-up Monthly Pass (Demo)' : 'Activate Monthly Pass · ₹2,300'}
          </button>
        </section>
      </div>

      {/* Subscription Plans */}
      <section id="passes" className="scroll-mt-24">
        <div className="mb-5">
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
            Coffee Passes & Subscriptions
          </h2>
          <p className="text-sm text-[#5C5852] mt-1">
            All subscription rules and pricing are configurable live from the Super Admin dashboard.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {subscriptionPlans
            .filter((p) => p.active)
            .map((plan, i) => (
              <div
                key={plan.id}
                className={`rounded-3xl p-6 border flex flex-col justify-between gap-6 ${
                  i === 0
                    ? 'bg-[#3656A1] text-white border-[#3656A1]'
                    : 'bg-white text-[#1A1918] border-[#E6E2D6]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display font-bold text-lg">{plan.name}</h3>
                    {i === 0 && (
                      <span className="bg-[#F1E6AD] text-[#1A1918] text-[10px] font-bold px-2.5 py-1 rounded-full">
                        Most Popular
                      </span>
                    )}
                  </div>
                  <p className={`text-xs mt-1.5 ${i === 0 ? 'text-white/80' : 'text-[#5C5852]'}`}>
                    {plan.description}
                  </p>

                  <div className="mt-5 flex items-baseline gap-2">
                    <span className="font-display font-extrabold text-3xl tabular-nums">
                      ₹{plan.price.toLocaleString('en-IN')}
                    </span>
                    <span className={`text-sm line-through tabular-nums ${i === 0 ? 'text-white/55' : 'text-[#9A958A]'}`}>
                      ₹{plan.regularPrice.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className={`text-xs font-semibold mt-1 ${i === 0 ? 'text-[#F1E6AD]' : 'text-[#3656A1]'}`}>
                    {plan.drinksCount} coffees · valid {plan.validityDays} days
                  </p>

                  <ul className="mt-5 space-y-2 text-xs">
                    {plan.perks.map((perk) => (
                      <li key={perk} className="flex items-center gap-2">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${i === 0 ? 'text-[#F1E6AD]' : 'text-[#3656A1]'}`}
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={() => purchaseSubscriptionPlan(plan.id)}
                  className={`w-full py-3 rounded-full font-display font-bold text-sm transition cursor-pointer ${
                    i === 0
                      ? 'bg-[#F1E6AD] hover:bg-[#E0D28B] text-[#1A1918]'
                      : 'bg-[#3656A1] hover:bg-[#2A4482] text-white'
                  }`}
                >
                  Choose Plan (Demo)
                </button>
              </div>
            ))}
        </div>
      </section>

      {/* Saved Preferences & Order History */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-[#E6E2D6] rounded-3xl p-6 space-y-4">
          <h2 className="font-display font-extrabold text-lg text-[#1A1918] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#3656A1]" /> Saved Drink Preferences
          </h2>

          <div>
            <label className="text-xs font-bold text-[#5C5852] block mb-1.5">Default Milk</label>
            <select
              value={customer.savedPreferences.milk}
              onChange={(e) =>
                updateCustomerProfile({
                  savedPreferences: {
                    ...customer.savedPreferences,
                    milk: e.target.value as typeof customer.savedPreferences.milk,
                  },
                })
              }
              className="w-full border border-[#E6E2D6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FBFAF6]"
            >
              <option>Full Cream</option>
              <option>Toned</option>
              <option>Oat Milk</option>
              <option>Almond Milk</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-[#5C5852] block mb-1.5">Default Sugar</label>
            <select
              value={customer.savedPreferences.sugar}
              onChange={(e) =>
                updateCustomerProfile({
                  savedPreferences: {
                    ...customer.savedPreferences,
                    sugar: e.target.value as typeof customer.savedPreferences.sugar,
                  },
                })
              }
              className="w-full border border-[#E6E2D6] rounded-xl px-3.5 py-2.5 text-sm bg-[#FBFAF6]"
            >
              <option>No Sugar</option>
              <option>Less Sugar</option>
              <option>Regular</option>
              <option>Extra Sweet</option>
            </select>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E6E2D6] rounded-3xl p-6">
          <h2 className="font-display font-extrabold text-lg text-[#1A1918] mb-4">
            Order History
          </h2>
          {myOrders.length === 0 ? (
            <p className="text-sm text-[#5C5852]">No orders yet — place your first coffee order today!</p>
          ) : (
            <div className="space-y-3">
              {myOrders.slice(0, 6).map((o) => (
                <div
                  key={o.id}
                  className="bg-[#FBFAF6] border border-[#E6E2D6] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display font-bold text-sm tabular-nums">
                        {o.orderNumber}
                      </span>
                      <span className="text-[11px] font-semibold capitalize px-2 py-0.5 rounded-full bg-white border border-[#E6E2D6]">
                        {o.status}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C5852] mt-1">
                      {o.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
                    </p>
                    <p className="text-[11px] text-[#5C5852] mt-0.5">
                      {new Date(o.createdAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      · ₹{o.totalAmount}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/track/${o.id}`}
                      className="text-xs font-bold text-[#3656A1] hover:underline px-2 py-1"
                    >
                      Track
                    </Link>
                    <button
                      onClick={() => handleQuickReorder(o.items[0].productId)}
                      className="bg-[#F1E6AD] hover:bg-[#E0D28B] text-[#1A1918] text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reorder
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
