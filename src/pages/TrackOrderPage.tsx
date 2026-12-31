import React from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  Clock,
  Coffee,
  BellRing,
  PackageCheck,
  MapPin,
  ArrowRight,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useMirai } from '../store/MiraiContext';
import type { OrderStatus } from '../types';

const STAGES: { key: OrderStatus; label: string; desc: string; icon: React.ElementType }[] = [
  { key: 'placed', label: 'Order Placed', desc: 'Sent to kiosk queue', icon: Clock },
  { key: 'accepted', label: 'Accepted', desc: 'Barista confirmed ticket', icon: CheckCircle2 },
  { key: 'preparing', label: 'Under Preparation', desc: 'Grinding 18g beans fresh', icon: Coffee },
  { key: 'ready', label: 'Ready for Collection', desc: 'Waiting at the pickup counter', icon: BellRing },
  { key: 'completed', label: 'Completed', desc: 'Collected — enjoy your cup', icon: PackageCheck },
];

export const TrackOrderPage: React.FC = () => {
  const { orderId } = useParams();
  const { state, setActiveRole } = useMirai();

  const order = orderId
    ? state.orders.find((o) => o.id === orderId)
    : state.orders.find(
        (o) =>
          o.customerId === state.customer.id &&
          o.status !== 'completed' &&
          o.status !== 'cancelled'
      ) ?? state.orders.find((o) => o.customerId === state.customer.id);

  const myRecentOrders = state.orders
    .filter((o) => o.customerId === state.customer.id)
    .slice(0, 6);

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#E6E2D6] rounded-3xl p-10">
          <div className="w-16 h-16 rounded-full bg-[#F1E6AD] flex items-center justify-center mx-auto mb-4">
            <Coffee className="w-7 h-7 text-[#1A1918]" />
          </div>
          <h1 className="font-display font-extrabold text-2xl text-[#1A1918]">
            No active coffee orders
          </h1>
          <p className="text-sm text-[#5C5852] mt-2">
            Place an order to watch live brew status updates synced directly with the barista dashboard.
          </p>
          <Link
            to="/order"
            className="inline-flex items-center gap-2 mt-6 bg-[#3656A1] text-white font-display font-bold px-6 py-3 rounded-full text-sm"
          >
            Order Your Coffee <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const location = state.locations.find((l) => l.id === order.locationId);
  const currentIdx = STAGES.findIndex((s) => s.key === order.status);
  const isReady = order.status === 'ready';
  const isCancelled = order.status === 'cancelled';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      {/* Highlight Ready Banner */}
      {isReady && (
        <div className="bg-[#3656A1] text-white rounded-3xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xl animate-fade-up">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#F1E6AD] flex items-center justify-center shrink-0 animate-pulse-ring">
              <BellRing className="w-7 h-7 text-[#1A1918]" />
            </div>
            <div>
              <p className="text-xs font-bold text-[#F1E6AD]">Order {order.orderNumber}</p>
              <h2 className="font-display font-extrabold text-2xl text-white">
                Your coffee is ready! Come pick it up.
              </h2>
              <p className="text-xs text-white/80 mt-1">
                Head to {location?.floor ?? 'the kiosk counter'} and show #{order.orderNumber}.
              </p>
            </div>
          </div>
        </div>
      )}

      {isCancelled && (
        <div className="bg-red-50 border border-red-200 rounded-3xl p-5 flex items-center gap-3 text-red-800">
          <XCircle className="w-6 h-6 shrink-0" />
          <div>
            <p className="font-display font-bold text-base">Order {order.orderNumber} was cancelled</p>
            <p className="text-xs mt-0.5">Payment status: {order.paymentStatus}. Any deducted ingredients were restored.</p>
          </div>
        </div>
      )}

      {/* Main Live Tracker Card */}
      <div className="bg-white border border-[#E6E2D6] rounded-3xl overflow-hidden shadow-xs">
        <div className="bg-[#F7F1D4]/75 border-b border-[#E6E2D6] px-6 py-5 flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918] tabular-nums">
                {order.orderNumber}
              </h1>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full ${
                  order.paymentStatus === 'paid'
                    ? 'bg-emerald-100 text-emerald-800'
                    : order.paymentStatus === 'pending'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-red-100 text-red-800'
                }`}
              >
                {order.paymentStatus === 'paid'
                  ? 'Paid (Demo)'
                  : order.paymentStatus === 'pending'
                    ? 'Payment Pending'
                    : 'Refunded'}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[#5C5852] mt-1 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#3656A1]" />
              {location?.name ?? 'Mirai Cafe Kiosk'} · Pickup:{' '}
              <strong className="text-[#1A1918]">{order.scheduledPickupTime}</strong>
            </p>
          </div>

          <Link
            to="/barista"
            onClick={() => setActiveRole('barista')}
            className="inline-flex items-center gap-2 bg-[#1A1918] hover:bg-[#2c2a28] text-[#F1E6AD] text-xs font-bold px-4 py-2.5 rounded-full transition"
          >
            <UserCheck className="w-4 h-4" />
            Update as Barista (Demo)
          </Link>
        </div>

        {/* 5-step Visual Progress Tracker */}
        <div className="px-6 py-8">
          <div className="space-y-1">
            {STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isDone = !isCancelled && currentIdx > idx;
              const isCurrent = !isCancelled && currentIdx === idx;
              return (
                <div key={stage.key} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                        isCurrent
                          ? 'bg-[#3656A1] border-[#3656A1] text-[#F1E6AD] scale-105'
                          : isDone
                            ? 'bg-[#3656A1]/15 border-[#3656A1] text-[#3656A1]'
                            : 'bg-[#FBFAF6] border-[#E6E2D6] text-[#9A958A]'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    {idx < STAGES.length - 1 && (
                      <div
                        className={`w-0.5 h-8 my-1 transition-colors ${
                          isDone ? 'bg-[#3656A1]' : 'bg-[#E6E2D6]'
                        }`}
                      />
                    )}
                  </div>
                  <div className="pt-1.5 pb-4">
                    <p
                      className={`font-display font-bold text-sm sm:text-base ${
                        isCurrent
                          ? 'text-[#3656A1]'
                          : isDone
                            ? 'text-[#1A1918]'
                            : 'text-[#8B867C]'
                      }`}
                    >
                      {stage.label}
                      {isCurrent && (
                        <span className="ml-2 text-[11px] font-semibold bg-[#F1E6AD] text-[#1A1918] px-2 py-0.5 rounded-full">
                          Live
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-[#5C5852] mt-0.5">{stage.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Ordered Items Summary */}
        <div className="border-t border-[#E6E2D6] bg-[#FBFAF6] px-6 py-5">
          <h3 className="font-display font-bold text-sm text-[#1A1918] mb-3">Ordered Items</h3>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.cartItemId} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="w-12 h-12 rounded-xl object-cover border border-[#E6E2D6]"
                  />
                  <div>
                    <p className="text-sm font-bold text-[#1A1918]">
                      {item.quantity}× {item.productName}
                    </p>
                    <p className="text-xs text-[#5C5852]">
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
                  </div>
                </div>
                <span className="font-bold text-sm tabular-nums text-[#1A1918]">
                  ₹{item.unitFinalPrice * item.quantity}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-[#E6E2D6] flex flex-col gap-1 text-sm">
            {order.discountAmount > 0 && (
              <div className="flex justify-between text-[#3656A1] text-xs font-semibold">
                <span>{order.discountLabel}</span>
                <span className="tabular-nums">-₹{order.discountAmount}</span>
              </div>
            )}
            <div className="flex justify-between font-display font-bold text-base">
              <span>Total Paid ({order.paymentMethod})</span>
              <span className="tabular-nums">₹{order.totalAmount}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders switcher */}
      {myRecentOrders.length > 1 && (
        <div className="bg-white border border-[#E6E2D6] rounded-3xl p-5">
          <h3 className="font-display font-bold text-sm text-[#1A1918] mb-3">
            Your Recent Orders
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {myRecentOrders.map((o) => (
              <Link
                key={o.id}
                to={`/track/${o.id}`}
                className={`p-3 rounded-2xl border flex items-center justify-between transition ${
                  o.id === order.id
                    ? 'bg-[#EBF0F9] border-[#3656A1]'
                    : 'bg-[#FBFAF6] border-[#E6E2D6] hover:border-[#3656A1]/50'
                }`}
              >
                <div>
                  <p className="font-display font-bold text-sm tabular-nums">{o.orderNumber}</p>
                  <p className="text-[11px] text-[#5C5852]">
                    {o.items.map((i) => i.productName).join(', ')}
                  </p>
                </div>
                <span className="text-[11px] font-bold capitalize px-2.5 py-1 rounded-full bg-white border border-[#E6E2D6]">
                  {o.status}
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
