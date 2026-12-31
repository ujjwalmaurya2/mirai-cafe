import React, { useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  IndianRupee,
  ShoppingBag,
  Users,
  MapPin,
  TrendingUp,
  Award,
  AlertTriangle,
} from 'lucide-react';
import { useMirai } from '../../store/MiraiContext';
import { WEEKLY_SALES_SERIES } from '../../data/seedData';

export const AdminOverview: React.FC<{ onNavigate: (tab: string) => void }> = ({ onNavigate }) => {
  const { state } = useMirai();

  const metrics = useMemo(() => {
    const validOrders = state.orders.filter((o) => o.paymentStatus === 'paid' && o.status !== 'cancelled');
    const liveRevenue = validOrders.reduce((s, o) => s + o.totalAmount, 0);
    // Add realistic baseline weekly figures + live demo orders so numbers feel meaningful AND change immediately when orders complete!
    const totalRevenue = 114300 + liveRevenue;
    const totalOrders = 612 + validOrders.length;
    const avgOrderValue = Math.round(totalRevenue / Math.max(1, totalOrders));
    const activeLocations = state.locations.filter((l) => l.active).length;

    const drinkCounts = new Map<string, number>();
    validOrders.forEach((o) => {
      o.items.forEach((i) => {
        drinkCounts.set(i.productName, (drinkCounts.get(i.productName) ?? 0) + i.quantity);
      });
    });
    const bestSeller =
      [...drinkCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Spanish Latte';

    const locationPerf = state.locations.map((loc) => {
      const locOrders = validOrders.filter((o) => o.locationId === loc.id);
      const baseRev = loc.id === 'loc-groww' ? 48850 : loc.id === 'loc-euronext' ? 34100 : 31350;
      return {
        name: loc.name.split('–')[0].trim(),
        revenue: baseRev + locOrders.reduce((s, o) => s + o.totalAmount, 0),
        orders: (loc.id === 'loc-groww' ? 245 : loc.id === 'loc-euronext' ? 185 : 182) + locOrders.length,
      };
    });

    const popularDrinks = [...drinkCounts.entries()]
      .map(([name, qty]) => ({
        name: name.replace(' + Korean Bun', '').replace(' Cheesecake Latte', ''),
        cups: qty + 18,
      }))
      .sort((a, b) => b.cups - a.cups)
      .slice(0, 6);

    const lowStockAlerts = state.inventory.filter((inv) => {
      const ing = state.ingredients.find((i) => i.id === inv.ingredientId);
      return ing && inv.remaining <= ing.minThreshold;
    }).length;

    return {
      totalRevenue,
      totalOrders,
      avgOrderValue,
      activeLocations,
      bestSeller,
      locationPerf,
      popularDrinks,
      liveOrdersCount: validOrders.length,
      liveRevenue,
      lowStockAlerts,
    };
  }, [state]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
            Business Overview
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5852]">
            All figures combine seeded weekly baseline with live demo orders ({metrics.liveOrdersCount} live orders · ₹{metrics.liveRevenue.toLocaleString('en-IN')}).
          </p>
        </div>
        {metrics.lowStockAlerts > 0 && (
          <button
            onClick={() => onNavigate('inventory')}
            className="inline-flex items-center gap-1.5 bg-red-50 border border-red-200 text-red-700 text-xs font-bold px-3.5 py-2 rounded-full cursor-pointer"
          >
            <AlertTriangle className="w-4 h-4" />
            {metrics.lowStockAlerts} Low-Stock Alert{metrics.lowStockAlerts > 1 ? 's' : ''}
          </button>
        )}
      </div>

      {/* 6 KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { label: 'Total Revenue', value: `₹${metrics.totalRevenue.toLocaleString('en-IN')}`, icon: IndianRupee, accent: 'bg-[#3656A1] text-white' },
          { label: 'Total Orders', value: metrics.totalOrders.toLocaleString('en-IN'), icon: ShoppingBag, accent: 'bg-white text-[#1A1918] border border-[#E6E2D6]' },
          { label: 'Active Customers', value: '248', icon: Users, accent: 'bg-white text-[#1A1918] border border-[#E6E2D6]' },
          { label: 'Active Kiosks', value: String(metrics.activeLocations), icon: MapPin, accent: 'bg-white text-[#1A1918] border border-[#E6E2D6]' },
          { label: 'Avg Order Value', value: `₹${metrics.avgOrderValue}`, icon: TrendingUp, accent: 'bg-[#F1E6AD] text-[#1A1918]' },
          { label: 'Best-Selling Drink', value: metrics.bestSeller, icon: Award, accent: 'bg-white text-[#1A1918] border border-[#E6E2D6]' },
        ].map((kpi) => {
          const Icon = kpi.icon;
          const isBlue = kpi.accent.includes('#3656A1');
          return (
            <div key={kpi.label} className={`rounded-3xl p-5 flex flex-col justify-between gap-3 ${kpi.accent}`}>
              <div className="flex items-center justify-between gap-2">
                <span className={`text-xs font-semibold ${isBlue ? 'text-[#F1E6AD]' : 'text-[#5C5852]'}`}>
                  {kpi.label}
                </span>
                <Icon className={`w-4 h-4 shrink-0 ${isBlue ? 'text-[#F1E6AD]' : 'text-[#3656A1]'}`} />
              </div>
              <p className="font-display font-extrabold text-2xl sm:text-[26px] leading-tight tabular-nums">
                {kpi.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-[#E6E2D6] rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display font-bold text-base text-[#1A1918]">
                Weekly Revenue Trend (Demo)
              </h2>
              <p className="text-xs text-[#5C5852]">Combined revenue across all active corporate kiosks</p>
            </div>
            <span className="text-xs font-bold bg-[#EBF0F9] text-[#3656A1] px-2.5 py-1 rounded-full">
              +18.4% WoW
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={WEEKLY_SALES_SERIES}>
                <defs>
                  <linearGradient id="miraiCobalt" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3656A1" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#3656A1" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E2D6" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#5C5852' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#5C5852' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip
                  formatter={(v: unknown) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']}
                  contentStyle={{ borderRadius: 14, borderColor: '#E6E2D6', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="revenue" stroke="#3656A1" strokeWidth={2.5} fill="url(#miraiCobalt)" isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E6E2D6] rounded-3xl p-5 sm:p-6">
          <h2 className="font-display font-bold text-base text-[#1A1918]">
            Location-Wise Revenue
          </h2>
          <p className="text-xs text-[#5C5852] mb-4">Live updates included per kiosk</p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.locationPerf}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E2D6" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#5C5852' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#5C5852' }} axisLine={false} tickLine={false} tickFormatter={(v) => `₹${Math.round(v / 1000)}k`} />
                <Tooltip
                  formatter={(v: unknown) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']}
                  contentStyle={{ borderRadius: 14, borderColor: '#E6E2D6', fontSize: 12 }}
                />
                <Bar dataKey="revenue" fill="#3656A1" radius={[10, 10, 0, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2: Popular Drinks + Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white border border-[#E6E2D6] rounded-3xl p-5 sm:p-6">
          <h2 className="font-display font-bold text-base text-[#1A1918] mb-1">
            Popular Products
          </h2>
          <p className="text-xs text-[#5C5852] mb-4">Estimated cups & bites sold this week</p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={metrics.popularDrinks} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E6E2D6" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#5C5852' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" width={115} tick={{ fontSize: 11, fill: '#1A1918' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 14, borderColor: '#E6E2D6', fontSize: 12 }} />
                <Bar dataKey="cups" fill="#E0D28B" radius={[0, 8, 8, 0]} isAnimationActive={false} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white border border-[#E6E2D6] rounded-3xl p-5 sm:p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-base text-[#1A1918]">
              Recent Live Orders
            </h2>
            <button
              onClick={() => onNavigate('orders')}
              className="text-xs font-bold text-[#3656A1] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
            {state.orders.slice(0, 6).map((o) => {
              const loc = state.locations.find((l) => l.id === o.locationId);
              return (
                <div
                  key={o.id}
                  className="bg-[#FBFAF6] border border-[#E6E2D6] rounded-2xl px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#1A1918] tabular-nums">
                      {o.orderNumber} · {o.customerName}
                    </p>
                    <p className="text-[11px] text-[#5C5852] truncate">
                      {loc?.name.split('–')[0].trim()} · {o.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-extrabold text-[#3656A1] tabular-nums">
                      ₹{o.totalAmount}
                    </p>
                    <span className="text-[10px] font-bold uppercase text-[#5C5852]">
                      {o.status}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
