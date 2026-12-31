import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Coffee,
  BellRing,
  Package,
  AlertTriangle,
  Gift,
  CreditCard,
  MapPin,
  ArrowLeft,
  CalendarClock,
} from 'lucide-react';
import { MiraiLogo } from '../components/MiraiLogo';
import { NotificationBell } from '../components/NotificationBell';
import { useMirai } from '../store/MiraiContext';
import type { Order, OrderStatus } from '../types';

type Tab = 'live' | 'scheduled' | 'completed' | 'stock';

export const BaristaDashboard: React.FC = () => {
  const { state, setBaristaLocation, updateOrderStatus } = useMirai();
  const [tab, setTab] = useState<Tab>('live');

  const locationId = state.activeBaristaLocationId;
  const currentLocation = state.locations.find((l) => l.id === locationId) ?? state.locations[0];

  const locationOrders = useMemo(
    () =>
      state.orders
        .filter((o) => o.locationId === locationId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [state.orders, locationId]
  );

  const counts = useMemo(() => {
    const today = locationOrders.length;
    const pending = locationOrders.filter((o) => o.status === 'placed' || o.status === 'accepted').length;
    const preparing = locationOrders.filter((o) => o.status === 'preparing').length;
    const ready = locationOrders.filter((o) => o.status === 'ready').length;
    const completed = locationOrders.filter((o) => o.status === 'completed').length;
    return { today, pending, preparing, ready, completed };
  }, [locationOrders]);

  const liveQueue = locationOrders.filter(
    (o) => o.status !== 'completed' && o.status !== 'cancelled' && o.scheduleType === 'now'
  );
  const scheduledQueue = locationOrders
    .filter((o) => o.status !== 'completed' && o.status !== 'cancelled' && o.scheduleType === 'later')
    .sort((a, b) => a.scheduledPickupTime.localeCompare(b.scheduledPickupTime));
  const completedOrders = locationOrders.filter((o) => o.status === 'completed');

  const locationInventory = state.inventory
    .filter((i) => i.locationId === locationId)
    .map((inv) => ({
      ...inv,
      ingredient: state.ingredients.find((ing) => ing.id === inv.ingredientId)!,
    }))
    .filter((x) => Boolean(x.ingredient));

  const lowStockCount = locationInventory.filter(
    (i) => i.remaining <= i.ingredient.minThreshold
  ).length;

  const nextActionFor = (
    status: OrderStatus
  ): { label: string; next: OrderStatus; color: string } | null => {
    switch (status) {
      case 'placed':
        return { label: 'Accept Order', next: 'accepted', color: 'bg-[#3656A1] hover:bg-[#2A4482] text-white' };
      case 'accepted':
        return { label: 'Start Preparing', next: 'preparing', color: 'bg-[#1A1918] hover:bg-[#2c2a28] text-[#F1E6AD]' };
      case 'preparing':
        return { label: 'Mark as Ready', next: 'ready', color: 'bg-[#F1E6AD] hover:bg-[#E0D28B] text-[#1A1918]' };
      case 'ready':
        return { label: 'Mark as Collected', next: 'completed', color: 'bg-emerald-600 hover:bg-emerald-700 text-white' };
      default:
        return null;
    }
  };

  const statusPill = (status: OrderStatus) => {
    const map: Record<OrderStatus, string> = {
      placed: 'bg-[#F1E6AD] text-[#1A1918]',
      accepted: 'bg-[#EBF0F9] text-[#3656A1]',
      preparing: 'bg-[#3656A1] text-white',
      ready: 'bg-emerald-100 text-emerald-800',
      completed: 'bg-neutral-100 text-neutral-700',
      cancelled: 'bg-red-100 text-red-700',
    };
    const labels: Record<OrderStatus, string> = {
      placed: 'New Order',
      accepted: 'Accepted',
      preparing: 'Preparing',
      ready: 'Ready for Pickup',
      completed: 'Collected',
      cancelled: 'Cancelled',
    };
    return (
      <span className={`text-xs font-bold px-3 py-1 rounded-full ${map[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const renderOrderCard = (order: Order) => {
    const action = nextActionFor(order.status);
    const isDemoCustomer = order.customerId === state.customer.id;
    const isScheduled = order.scheduleType === 'later';

    return (
      <article
        key={order.id}
        className={`rounded-3xl border p-5 flex flex-col justify-between gap-4 bg-white transition ${
          order.status === 'placed'
            ? 'border-[#3656A1] ring-2 ring-[#3656A1]/15'
            : isScheduled
              ? 'border-[#E0D28B] bg-[#F7F1D4]/30'
              : 'border-[#E6E2D6]'
        }`}
      >
        <div className="space-y-3.5">
          {/* Top row */}
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-display font-extrabold text-xl text-[#1A1918] tabular-nums">
                  {order.orderNumber}
                </h3>
                {statusPill(order.status)}
              </div>
              <p className="text-sm font-bold text-[#1A1918] mt-1">{order.customerName}</p>
            </div>
            <div className="text-right text-xs text-[#5C5852]">
              <p className="tabular-nums">
                {new Date(order.createdAt).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
              <span
                className={`inline-block mt-1 font-bold px-2 py-0.5 rounded-full text-[10px] ${
                  order.paymentStatus === 'paid'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                {order.paymentStatus === 'paid' ? 'PAID' : order.paymentStatus.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Pickup timing */}
          <div
            className={`flex items-center gap-2 text-xs font-bold px-3 py-2 rounded-xl ${
              isScheduled
                ? 'bg-[#F1E6AD] text-[#1A1918]'
                : 'bg-[#FBFAF6] text-[#1A1918] border border-[#E6E2D6]'
            }`}
          >
            {isScheduled ? (
              <CalendarClock className="w-4 h-4 text-[#3656A1]" />
            ) : (
              <Clock className="w-4 h-4 text-[#3656A1]" />
            )}
            <span>
              {isScheduled ? `Scheduled Pickup: ${order.scheduledPickupTime}` : `Pickup: ${order.scheduledPickupTime}`}
            </span>
          </div>

          {/* Loyalty / Pass Verification Badge */}
          {(order.usedLoyaltyReward || order.usedSubscriptionCredit || isDemoCustomer) && (
            <div className="flex flex-wrap gap-1.5">
              {order.usedLoyaltyReward && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#F1E6AD] text-[#1A1918] px-2.5 py-1 rounded-full border border-[#E0D28B]">
                  <Gift className="w-3.5 h-3.5 text-[#3656A1]" /> 10th Coffee Free Applied
                </span>
              )}
              {order.usedSubscriptionCredit && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#EBF0F9] text-[#3656A1] px-2.5 py-1 rounded-full">
                  <CreditCard className="w-3.5 h-3.5" /> Pass Credit Verified
                </span>
              )}
              {isDemoCustomer && !order.usedLoyaltyReward && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#FBFAF6] text-[#5C5852] px-2.5 py-1 rounded-full border border-[#E6E2D6]">
                  Loyalty: {state.customer.loyaltyStamps}/10
                  {state.customer.loyaltyRewardsAvailable > 0 && ' · Eligible!'}
                </span>
              )}
              {isDemoCustomer && state.customer.subscription && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-[#FBFAF6] text-[#5C5852] px-2.5 py-1 rounded-full border border-[#E6E2D6]">
                  Pass: {state.customer.subscription.remainingDrinks} left
                </span>
              )}
            </div>
          )}

          {/* Drinks & Customisations */}
          <div className="divide-y divide-[#E6E2D6] border-t border-[#E6E2D6] pt-2">
            {order.items.map((item) => (
              <div key={item.cartItemId} className="py-2">
                <p className="font-display font-bold text-sm text-[#1A1918]">
                  <span className="text-[#3656A1] tabular-nums">{item.quantity}×</span>{' '}
                  {item.productName}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  <span className="text-[11px] font-medium bg-[#FBFAF6] border border-[#E6E2D6] px-2 py-0.5 rounded-md">
                    {item.customisation.size}
                  </span>
                  {item.customisation.milk !== 'None' && (
                    <span className="text-[11px] font-medium bg-[#EBF0F9] text-[#3656A1] px-2 py-0.5 rounded-md">
                      {item.customisation.milk}
                    </span>
                  )}
                  <span className="text-[11px] font-medium bg-[#FBFAF6] border border-[#E6E2D6] px-2 py-0.5 rounded-md">
                    {item.customisation.sugar}
                  </span>
                  {item.customisation.extraShots > 0 && (
                    <span className="text-[11px] font-bold bg-[#F1E6AD] text-[#1A1918] px-2 py-0.5 rounded-md">
                      +{item.customisation.extraShots} Extra Shot
                    </span>
                  )}
                  {item.addOnLabels.map((a) => (
                    <span
                      key={a}
                      className="text-[11px] font-medium bg-[#F7F1D4] text-[#1A1918] px-2 py-0.5 rounded-md"
                    >
                      + {a}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* One-tap Action Button */}
        {action && (
          <button
            onClick={() => updateOrderStatus(order.id, action.next)}
            className={`w-full py-3.5 px-4 rounded-2xl font-display font-bold text-sm transition cursor-pointer ${action.color}`}
          >
            {action.label}
          </button>
        )}

        {order.status === 'completed' && (
          <div className="flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 rounded-xl px-3 py-2 font-semibold">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Collected & stock deducted
            </span>
            {order.inventoryDeducted && <span>Synced</span>}
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="min-h-screen bg-[#FBFAF6] flex flex-col">
      {/* Clean Operational Top Bar */}
      <header className="sticky top-0 z-40 bg-[#3656A1] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <Link to="/" className="text-white/80 hover:text-white flex items-center gap-1 text-xs font-semibold">
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Site</span>
            </Link>
            <MiraiLogo variant="light" size="sm" />
            <span className="hidden md:inline-block bg-white/15 text-[#F1E6AD] text-[11px] font-bold px-2.5 py-1 rounded-full">
              Barista Queue
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full px-3 py-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#F1E6AD] shrink-0" />
              <select
                value={locationId}
                onChange={(e) => setBaristaLocation(e.target.value)}
                className="bg-transparent text-white text-xs font-semibold outline-none cursor-pointer max-w-[160px] sm:max-w-none"
                aria-label="Select kiosk location"
              >
                {state.locations.map((loc) => (
                  <option key={loc.id} value={loc.id} className="text-[#1A1918]">
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
            <NotificationBell audience="barista" light />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 pb-24">
        {/* Kiosk greeting + 5 compact metrics */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
              {currentLocation?.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#5C5852]">
              {currentLocation?.floor} · Live operational queue (updates customer tracker instantly)
            </p>
          </div>
          {lowStockCount > 0 && (
            <button
              onClick={() => setTab('stock')}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-700 text-xs font-bold px-3.5 py-2 rounded-full cursor-pointer"
            >
              <AlertTriangle className="w-4 h-4" />
              {lowStockCount} low-stock alert{lowStockCount > 1 ? 's' : ''}
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {[
            { label: "Today's Orders", value: counts.today, color: 'bg-white border-[#E6E2D6] text-[#1A1918]' },
            { label: 'Pending', value: counts.pending, color: 'bg-[#F1E6AD] border-[#E0D28B] text-[#1A1918]' },
            { label: 'Preparing', value: counts.preparing, color: 'bg-[#3656A1] border-[#3656A1] text-white' },
            { label: 'Ready', value: counts.ready, color: 'bg-emerald-50 border-emerald-200 text-emerald-900' },
            { label: 'Completed', value: counts.completed, color: 'bg-white border-[#E6E2D6] text-[#5C5852]' },
          ].map((stat) => (
            <div key={stat.label} className={`rounded-2xl border p-4 ${stat.color}`}>
              <p className="font-display font-extrabold text-2xl sm:text-3xl tabular-nums">
                {stat.value}
              </p>
              <p className="text-xs font-semibold opacity-85 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Simple Operational Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-[#E6E2D6] pb-3">
          {(
            [
              { id: 'live', label: `Live Queue (${liveQueue.length})`, icon: Coffee },
              { id: 'scheduled', label: `Scheduled (${scheduledQueue.length})`, icon: CalendarClock },
              { id: 'completed', label: `Completed (${completedOrders.length})`, icon: CheckCircle2 },
              { id: 'stock', label: `Kiosk Stock${lowStockCount ? ` (${lowStockCount})` : ''}`, icon: Package },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-2.5 rounded-full text-xs sm:text-sm font-bold flex items-center gap-2 transition cursor-pointer ${
                tab === id
                  ? 'bg-[#3656A1] text-white'
                  : 'bg-white border border-[#E6E2D6] text-[#1A1918] hover:border-[#3656A1]/50'
              }`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Tab Contents */}
        {tab === 'live' && (
          <>
            {scheduledQueue.length > 0 && (
              <div className="bg-[#F7F1D4]/70 border border-[#E0D28B] rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
                <p className="text-xs sm:text-sm font-semibold text-[#1A1918] flex items-center gap-2">
                  <BellRing className="w-4 h-4 text-[#3656A1]" />
                  {scheduledQueue.length} upcoming scheduled order(s) queued for later today.
                </p>
                <button
                  onClick={() => setTab('scheduled')}
                  className="text-xs font-bold text-[#3656A1] hover:underline shrink-0 cursor-pointer"
                >
                  View Scheduled
                </button>
              </div>
            )}

            {liveQueue.length === 0 ? (
              <div className="bg-white border border-[#E6E2D6] rounded-3xl p-12 text-center">
                <Coffee className="w-10 h-10 text-[#E0D28B] mx-auto mb-3" />
                <h2 className="font-display font-bold text-xl text-[#1A1918]">Queue is clear</h2>
                <p className="text-sm text-[#5C5852] mt-1">
                  Switch to Customer View and place an order to see it pop in live right here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {liveQueue.map(renderOrderCard)}
              </div>
            )}
          </>
        )}

        {tab === 'scheduled' && (
          <>
            {scheduledQueue.length === 0 ? (
              <div className="bg-white border border-[#E6E2D6] rounded-3xl p-12 text-center">
                <CalendarClock className="w-10 h-10 text-[#E0D28B] mx-auto mb-3" />
                <h2 className="font-display font-bold text-xl text-[#1A1918]">
                  No upcoming scheduled orders
                </h2>
                <p className="text-sm text-[#5C5852] mt-1">
                  Orders placed with “Schedule Later” appear here organised by pickup time.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {scheduledQueue.map(renderOrderCard)}
              </div>
            )}
          </>
        )}

        {tab === 'completed' && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {completedOrders.length === 0 ? (
              <div className="col-span-full bg-white border border-[#E6E2D6] rounded-3xl p-12 text-center text-sm text-[#5C5852]">
                No completed orders at this kiosk yet today.
              </div>
            ) : (
              completedOrders.map(renderOrderCard)
            )}
          </div>
        )}

        {tab === 'stock' && (
          <div className="bg-white border border-[#E6E2D6] rounded-3xl overflow-hidden">
            <div className="px-5 py-4 border-b border-[#E6E2D6] flex items-center justify-between">
              <div>
                <h2 className="font-display font-bold text-base text-[#1A1918]">
                  Kiosk Ingredient Availability
                </h2>
                <p className="text-xs text-[#5C5852]">
                  Read-only operational stock view for {currentLocation?.name}. Financial data stays hidden from staff.
                </p>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#FBFAF6] text-xs font-bold text-[#5C5852] border-b border-[#E6E2D6]">
                  <tr>
                    <th className="px-5 py-3">Ingredient</th>
                    <th className="px-5 py-3">Remaining</th>
                    <th className="px-5 py-3">Threshold</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E2D6]">
                  {locationInventory.map((item) => {
                    const isLow = item.remaining <= item.ingredient.minThreshold;
                    return (
                      <tr key={item.ingredientId} className={isLow ? 'bg-red-50/45' : ''}>
                        <td className="px-5 py-3.5 font-semibold text-[#1A1918]">
                          {item.ingredient.name}
                        </td>
                        <td className="px-5 py-3.5 font-bold tabular-nums">
                          {item.remaining.toLocaleString()} {item.ingredient.unit}
                        </td>
                        <td className="px-5 py-3.5 text-[#5C5852] tabular-nums">
                          {item.ingredient.minThreshold.toLocaleString()} {item.ingredient.unit}
                        </td>
                        <td className="px-5 py-3.5">
                          {isLow ? (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-red-700 bg-red-100 px-2.5 py-1 rounded-full">
                              <AlertTriangle className="w-3.5 h-3.5" /> Low Stock
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Healthy
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
