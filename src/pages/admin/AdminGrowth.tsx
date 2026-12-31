import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  Plus,
  CreditCard,
  Gift,
  Users,
  Download,
  Bell,
  Send,
  Power,
  CheckCircle2,
} from 'lucide-react';
import { useMirai } from '../../store/MiraiContext';
import { WEEKLY_SALES_SERIES } from '../../data/seedData';
import type { NotificationItem } from '../../types';

// ── SUBSCRIPTIONS TAB ──
export const AdminSubscriptions: React.FC = () => {
  const { state, addSubscriptionPlan, toggleSubscriptionPlan } = useMirai();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    drinksCount: 15,
    regularPrice: 2235,
    price: 1899,
    validityDays: 30,
    description: 'Freshly brewed workplace coffee credits.',
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addSubscriptionPlan({
      ...form,
      active: true,
      perks: ['Valid across all Hot & Chilled drinks', 'Priority pickup queue'],
    });
    setShowAdd(false);
    setForm({ name: '', drinksCount: 15, regularPrice: 2235, price: 1899, validityDays: 30, description: 'Freshly brewed workplace coffee credits.' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
            Subscriptions & Passes
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5852]">
            Create plans, configure included drinks & validity, and inspect active member balances.
          </p>
        </div>
        <button
          onClick={() => setShowAdd((v) => !v)}
          className="bg-[#3656A1] text-white text-sm font-bold px-4 py-2.5 rounded-full flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> New Plan
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-[#F7F1D4]/75 border border-[#E0D28B] rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-3 items-end"
        >
          <input
            required
            placeholder="Plan Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm lg:col-span-2"
          />
          <input
            type="number"
            placeholder="Drinks"
            value={form.drinksCount}
            onChange={(e) => setForm({ ...form, drinksCount: Number(e.target.value) })}
            className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm tabular-nums"
          />
          <input
            type="number"
            placeholder="Price ₹"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
            className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm tabular-nums"
          />
          <input
            type="number"
            placeholder="Days"
            value={form.validityDays}
            onChange={(e) => setForm({ ...form, validityDays: Number(e.target.value) })}
            className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm tabular-nums"
          />
          <button type="submit" className="bg-[#3656A1] text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer">
            Create
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {state.subscriptionPlans.map((plan) => (
          <div key={plan.id} className="bg-white border border-[#E6E2D6] rounded-3xl p-6 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between">
                <CreditCard className="w-5 h-5 text-[#3656A1]" />
                <button
                  onClick={() => toggleSubscriptionPlan(plan.id)}
                  className={`text-xs font-bold px-2.5 py-1 rounded-full cursor-pointer ${
                    plan.active ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-700'
                  }`}
                >
                  {plan.active ? 'Active' : 'Disabled'}
                </button>
              </div>
              <h3 className="font-display font-bold text-lg text-[#1A1918] mt-3">{plan.name}</h3>
              <p className="text-xs text-[#5C5852] mt-1">{plan.description}</p>
              <p className="font-display font-extrabold text-2xl text-[#3656A1] mt-4 tabular-nums">
                ₹{plan.price.toLocaleString('en-IN')}{' '}
                <span className="text-xs font-normal line-through text-[#8B867C]">
                  ₹{plan.regularPrice.toLocaleString('en-IN')}
                </span>
              </p>
              <p className="text-xs font-semibold text-[#1A1918] mt-1">
                {plan.drinksCount} coffees · {plan.validityDays} days validity
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Demo Active Subscribers Table */}
      <div className="bg-white border border-[#E6E2D6] rounded-3xl p-5 sm:p-6">
        <h2 className="font-display font-bold text-base text-[#1A1918] mb-3">
          Member Subscription Balances (Demo)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FBFAF6] text-xs font-bold text-[#5C5852] border-b border-[#E6E2D6]">
              <tr>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Plan</th>
                <th className="px-4 py-3">Consumed / Total</th>
                <th className="px-4 py-3">Remaining</th>
                <th className="px-4 py-3">Valid Until</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2D6]">
              <tr>
                <td className="px-4 py-3 font-semibold">{state.customer.name} (Demo Live)</td>
                <td className="px-4 py-3">{state.customer.subscription?.planName ?? '—'}</td>
                <td className="px-4 py-3 tabular-nums">
                  {state.customer.subscription
                    ? `${state.customer.subscription.consumedDrinks} / ${state.customer.subscription.totalDrinks}`
                    : '—'}
                </td>
                <td className="px-4 py-3 font-bold text-[#3656A1] tabular-nums">
                  {state.customer.subscription?.remainingDrinks ?? 0}
                </td>
                <td className="px-4 py-3 text-xs tabular-nums">
                  {state.customer.subscription?.validUntil ?? '—'}
                </td>
                <td className="px-4 py-3">
                  <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full capitalize">
                    {state.customer.subscription?.status ?? 'none'}
                  </span>
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold">Vikram Rao</td>
                <td className="px-4 py-3">Mirai Monthly Pass</td>
                <td className="px-4 py-3 tabular-nums">12 / 20</td>
                <td className="px-4 py-3 font-bold text-[#3656A1] tabular-nums">8</td>
                <td className="px-4 py-3 text-xs tabular-nums">2027-01-22</td>
                <td className="px-4 py-3">
                  <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">active</span>
                </td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-semibold">Neha Kulkarni</td>
                <td className="px-4 py-3">Workweek Flex Pass</td>
                <td className="px-4 py-3 tabular-nums">10 / 10</td>
                <td className="px-4 py-3 font-bold text-red-700 tabular-nums">0</td>
                <td className="px-4 py-3 text-xs tabular-nums">2026-12-28</td>
                <td className="px-4 py-3">
                  <span className="text-xs font-bold bg-red-100 text-red-700 px-2.5 py-0.5 rounded-full">expired</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ── LOYALTY & OFFERS TAB ──
export const AdminLoyalty: React.FC = () => {
  const { state, updateLoyaltyRule } = useMirai();
  const rule = state.loyaltyRules[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
          Loyalty & Offers
        </h1>
        <p className="text-xs sm:text-sm text-[#5C5852]">
          Configure stamp card rules and track reward redemptions across every kiosk.
        </p>
      </div>

      {rule && (
        <div className="bg-[#3656A1] text-white rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="inline-flex items-center gap-1.5 bg-[#F1E6AD] text-[#1A1918] text-xs font-bold px-3 py-1 rounded-full">
              <Gift className="w-3.5 h-3.5" /> Active Programme
            </span>
            <h2 className="font-display font-extrabold text-2xl sm:text-3xl">{rule.name}</h2>
            <p className="text-sm text-white/80">{rule.description}</p>
            <p className="text-xs text-[#F1E6AD]">Valid until {rule.validUntil} · Applies to Hot & Chilled Drinks</p>
          </div>
          <div className="bg-white/10 rounded-2xl p-4 space-y-2 min-w-[210px]">
            <label className="text-xs font-bold text-[#F1E6AD] block">
              Eligible Purchases Required
            </label>
            <input
              type="number"
              min={3}
              max={15}
              value={rule.requiredPurchases}
              onChange={(e) =>
                updateLoyaltyRule(rule.id, {
                  requiredPurchases: Number(e.target.value) || 9,
                  name: `Buy ${Number(e.target.value) || 9} Coffees, Get the ${(Number(e.target.value) || 9) + 1}th Free`,
                })
              }
              className="w-full bg-white text-[#1A1918] font-bold rounded-xl px-3 py-2 text-sm tabular-nums"
            />
          </div>
        </div>
      )}

      <div className="bg-white border border-[#E6E2D6] rounded-3xl p-5 sm:p-6">
        <h2 className="font-display font-bold text-base text-[#1A1918] mb-3">
          Reward Redemption Records
        </h2>
        <div className="space-y-2.5">
          {state.redemptions.map((red) => {
            const loc = state.locations.find((l) => l.id === red.locationId);
            return (
              <div
                key={red.id}
                className="bg-[#FBFAF6] border border-[#E6E2D6] rounded-2xl px-4 py-3 flex items-center justify-between gap-3 text-sm"
              >
                <div>
                  <p className="font-bold text-[#1A1918]">
                    {red.customerName} <span className="text-[#3656A1] tabular-nums">({red.orderNumber})</span>
                  </p>
                  <p className="text-xs text-[#5C5852]">
                    {red.rewardName} · {loc?.name}
                  </p>
                </div>
                <span className="text-xs text-[#5C5852] tabular-nums shrink-0">
                  {new Date(red.redeemedAt).toLocaleDateString()}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// ── STAFF MANAGEMENT TAB ──
export const AdminStaff: React.FC = () => {
  const { state, addStaff, toggleStaffActive } = useMirai();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    role: 'Barista' as 'Head Barista' | 'Barista' | 'Shift Lead',
    locationId: state.locations[0]?.id ?? 'loc-groww',
    email: '',
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addStaff({ ...form, email: form.email || `${form.name.toLowerCase().replace(/\s+/g, '.')}@mirai-demo.local`, active: true });
    setShowAdd(false);
    setForm({ name: '', role: 'Barista', locationId: state.locations[0]?.id ?? 'loc-groww', email: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
            Staff & Baristas
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5852]">
            Assign baristas to specific corporate kiosks and monitor daily cup throughput.
          </p>
        </div>
        <button
          onClick={() => setShowAdd((v) => !v)}
          className="bg-[#3656A1] text-white text-sm font-bold px-4 py-2.5 rounded-full flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Staff
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleAdd} className="bg-[#F7F1D4]/75 border border-[#E0D28B] rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <input required placeholder="Full Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2.5 text-sm" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as typeof form.role })} className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2.5 text-sm">
            <option>Barista</option>
            <option>Head Barista</option>
            <option>Shift Lead</option>
          </select>
          <select value={form.locationId} onChange={(e) => setForm({ ...form, locationId: e.target.value })} className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2.5 text-sm">
            {state.locations.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          <button type="submit" className="bg-[#3656A1] text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer">
            Assign Staff
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {state.staff.map((m) => {
          const loc = state.locations.find((l) => l.id === m.locationId);
          return (
            <div key={m.id} className="bg-white border border-[#E6E2D6] rounded-3xl p-5 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF0F9] flex items-center justify-center shrink-0">
                  <Users className="w-5 h-5 text-[#3656A1]" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-[#1A1918]">{m.name}</h3>
                  <p className="text-xs text-[#5C5852]">{m.role} · {loc?.name.split('–')[0]}</p>
                  <p className="text-[11px] font-semibold text-[#3656A1] mt-0.5 tabular-nums">
                    {m.ordersHandledToday} drinks prepared today
                  </p>
                </div>
              </div>
              <button
                onClick={() => toggleStaffActive(m.id)}
                className={`text-xs font-bold px-3 py-1.5 rounded-full inline-flex items-center gap-1 cursor-pointer ${
                  m.active ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-700'
                }`}
              >
                <Power className="w-3.5 h-3.5" /> {m.active ? 'Active' : 'Inactive'}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── REPORTS & ANALYTICS TAB ──
export const AdminReports: React.FC = () => {
  const { state, pushToast } = useMirai();

  const downloadCSV = (filename: string, rows: string[][]) => {
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
    pushToast('Report exported', `Downloaded ${filename} (demo CSV).`, 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
          Reports & Analytics
        </h1>
        <p className="text-xs sm:text-sm text-[#5C5852]">
          Visual performance breakdowns and downloadable CSV reports (demo dataset).
        </p>
      </div>

      <div className="bg-white border border-[#E6E2D6] rounded-3xl p-6">
        <h2 className="font-display font-bold text-base text-[#1A1918] mb-4">
          Daily Orders Across Kiosks
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={WEEKLY_SALES_SERIES}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E6E2D6" vertical={false} />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#5C5852' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#5C5852' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 14, borderColor: '#E6E2D6', fontSize: 12 }} />
              <Bar dataKey="groww" stackId="a" fill="#3656A1" name="Groww" isAnimationActive={false} />
              <Bar dataKey="euronext" stackId="a" fill="#6B85C4" name="Euronext" isAnimationActive={false} />
              <Bar dataKey="wework" stackId="a" fill="#E0D28B" name="WeWork" radius={[8, 8, 0, 0]} isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            title: 'Daily Sales Report',
            desc: 'All live orders, payment modes, discounts & totals.',
            onDownload: () =>
              downloadCSV('mirai-sales-demo.csv', [
                ['Order', 'Location', 'Customer', 'Status', 'Payment', 'Total INR'],
                ...state.orders.map((o) => [
                  o.orderNumber,
                  o.locationId,
                  o.customerName,
                  o.status,
                  o.paymentStatus,
                  String(o.totalAmount),
                ]),
              ]),
          },
          {
            title: 'Inventory Consumption',
            desc: 'Opening stock, consumed quantities & low-stock flags.',
            onDownload: () =>
              downloadCSV('mirai-inventory-demo.csv', [
                ['Location', 'Ingredient', 'Opening', 'Consumed', 'Refilled', 'Remaining'],
                ...state.inventory.map((i) => [
                  i.locationId,
                  state.ingredients.find((x) => x.id === i.ingredientId)?.name ?? i.ingredientId,
                  String(i.openingStock),
                  String(i.consumed),
                  String(i.refilled),
                  String(i.remaining),
                ]),
              ]),
          },
          {
            title: 'Loyalty Redemptions',
            desc: 'Free coffee rewards issued & customer redemption log.',
            onDownload: () =>
              downloadCSV('mirai-loyalty-demo.csv', [
                ['Customer', 'Order', 'Reward', 'Location', 'Redeemed At'],
                ...state.redemptions.map((r) => [r.customerName, r.orderNumber, r.rewardName, r.locationId, r.redeemedAt]),
              ]),
          },
        ].map((rep) => (
          <div key={rep.title} className="bg-white border border-[#E6E2D6] rounded-3xl p-5 flex flex-col justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-base text-[#1A1918]">{rep.title}</h3>
              <p className="text-xs text-[#5C5852] mt-1">{rep.desc}</p>
            </div>
            <button
              onClick={rep.onDownload}
              className="w-full bg-[#F1E6AD] hover:bg-[#E0D28B] text-[#1A1918] text-xs font-bold py-2.5 rounded-full inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" /> Export CSV (Demo)
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ── NOTIFICATIONS TAB ──
export const AdminNotifications: React.FC = () => {
  const { state, updateNotificationSettings, sendBroadcastNotification } = useMirai();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [audience, setAudience] = useState<NotificationItem['audience']>('customer');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    sendBroadcastNotification(title.trim(), message.trim(), audience);
    setTitle('');
    setMessage('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
          Notifications Control
        </h1>
        <p className="text-xs sm:text-sm text-[#5C5852]">
          Toggle automated alerts and send simulated in-app announcements across panels.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-[#E6E2D6] rounded-3xl p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-[#1A1918] flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#3656A1]" /> Automated Alert Rules
          </h2>
          {(
            [
              { key: 'orderUpdates', label: 'Live Order Status Notifications' },
              { key: 'subscriptionAlerts', label: 'Subscription Low / Expiry Alerts' },
              { key: 'lowStockAlerts', label: 'Low Inventory Operational Alerts' },
              { key: 'promoAnnouncements', label: 'Promotional Offers & Announcements' },
            ] as const
          ).map((item) => {
            const on = state.notificationSettings[item.key];
            return (
              <button
                key={item.key}
                onClick={() => updateNotificationSettings({ [item.key]: !on })}
                className="w-full flex items-center justify-between py-2.5 border-b border-[#E6E2D6] last:border-b-0 cursor-pointer"
              >
                <span className="text-sm font-medium text-[#1A1918]">{item.label}</span>
                <span className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full ${on ? 'bg-emerald-100 text-emerald-800' : 'bg-neutral-200 text-neutral-700'}`}>
                  <CheckCircle2 className="w-3.5 h-3.5" /> {on ? 'Enabled' : 'Muted'}
                </span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSend} className="bg-white border border-[#E6E2D6] rounded-3xl p-6 space-y-4">
          <h2 className="font-display font-bold text-base text-[#1A1918] flex items-center gap-2">
            <Send className="w-4 h-4 text-[#3656A1]" /> Send Demo Announcement
          </h2>
          <select
            value={audience}
            onChange={(e) => setAudience(e.target.value as NotificationItem['audience'])}
            className="w-full bg-[#FBFAF6] border border-[#E6E2D6] rounded-xl px-3.5 py-2.5 text-sm"
          >
            <option value="customer">All Workplace Customers</option>
            <option value="barista">All Baristas</option>
            <option value="all">Everyone</option>
          </select>
          <input
            required
            placeholder="Headline (e.g. Fresh Paneer Fatayer landed!)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-[#FBFAF6] border border-[#E6E2D6] rounded-xl px-3.5 py-2.5 text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Short in-app alert message…"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full bg-[#FBFAF6] border border-[#E6E2D6] rounded-xl px-3.5 py-2.5 text-sm"
          />
          <button type="submit" className="w-full bg-[#3656A1] hover:bg-[#2A4482] text-white font-display font-bold py-3 rounded-full text-sm cursor-pointer">
            Send In-App Alert (Demo)
          </button>
        </form>
      </div>
    </div>
  );
};
