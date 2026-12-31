import React, { useMemo, useState } from 'react';
import {
  Plus,
  Building2,
  Power,
  Search,
  RotateCcw,
  FlaskConical,
  Edit3,
  Check,
  X,
} from 'lucide-react';
import { useMirai } from '../../store/MiraiContext';
import type { OrderStatus, Product, ProductCategory } from '../../types';

// ── LOCATIONS TAB ──
export const AdminLocations: React.FC = () => {
  const { state, addLocation, toggleLocationActive } = useMirai();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    building: '',
    floor: '',
    hours: '08:30 AM – 07:30 PM',
    capacityPerHour: 45,
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    addLocation({ ...form, active: true, assignedStaffIds: [] });
    setForm({ name: '', building: '', floor: '', hours: '08:30 AM – 07:30 PM', capacityPerHour: 45 });
    setShowAdd(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
            Kiosk Locations
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5852]">
            Manage restricted corporate workplaces, staffing, and active kiosk availability.
          </p>
        </div>
        <button
          onClick={() => setShowAdd((v) => !v)}
          className="bg-[#3656A1] hover:bg-[#2A4482] text-white text-sm font-bold px-4 py-2.5 rounded-full flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Location
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="bg-[#F7F1D4]/75 border border-[#E0D28B] rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end"
        >
          <input
            required
            placeholder="Office Name (e.g. Razorpay – Tower C)"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2.5 text-sm lg:col-span-2"
          />
          <input
            required
            placeholder="Building / Tech Park"
            value={form.building}
            onChange={(e) => setForm({ ...form, building: e.target.value })}
            className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2.5 text-sm"
          />
          <input
            required
            placeholder="Floor / Zone"
            value={form.floor}
            onChange={(e) => setForm({ ...form, floor: e.target.value })}
            className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2.5 text-sm"
          />
          <button
            type="submit"
            className="bg-[#3656A1] text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer"
          >
            Create Kiosk
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {state.locations.map((loc) => {
          const orders = state.orders.filter((o) => o.locationId === loc.id && o.status !== 'cancelled');
          const rev = orders.reduce((s, o) => s + o.totalAmount, 0);
          const staffList = state.staff.filter((s) => s.locationId === loc.id);
          const lowCount = state.inventory.filter((inv) => {
            if (inv.locationId !== loc.id) return false;
            const ing = state.ingredients.find((i) => i.id === inv.ingredientId);
            return ing && inv.remaining <= ing.minThreshold;
          }).length;

          return (
            <div
              key={loc.id}
              className="bg-white border border-[#E6E2D6] rounded-3xl p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="w-11 h-11 rounded-2xl bg-[#EBF0F9] flex items-center justify-center shrink-0">
                    <Building2 className="w-5 h-5 text-[#3656A1]" />
                  </div>
                  <button
                    onClick={() => toggleLocationActive(loc.id)}
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full cursor-pointer ${
                      loc.active
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-neutral-200 text-neutral-700'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    {loc.active ? 'Active' : 'Paused'}
                  </button>
                </div>

                <h2 className="font-display font-bold text-lg text-[#1A1918] mt-4">
                  {loc.name}
                </h2>
                <p className="text-xs text-[#5C5852] mt-1">
                  {loc.building} · {loc.floor}
                </p>
                <p className="text-xs text-[#5C5852] mt-0.5">{loc.hours}</p>

                <div className="grid grid-cols-3 gap-2 mt-5 text-center">
                  <div className="bg-[#FBFAF6] rounded-xl p-2.5 border border-[#E6E2D6]">
                    <p className="font-display font-extrabold text-base tabular-nums">{orders.length}</p>
                    <p className="text-[10px] text-[#5C5852]">Live Orders</p>
                  </div>
                  <div className="bg-[#FBFAF6] rounded-xl p-2.5 border border-[#E6E2D6]">
                    <p className="font-display font-extrabold text-base text-[#3656A1] tabular-nums">
                      ₹{rev}
                    </p>
                    <p className="text-[10px] text-[#5C5852]">Live Rev</p>
                  </div>
                  <div className={`rounded-xl p-2.5 border ${lowCount ? 'bg-red-50 border-red-200' : 'bg-[#FBFAF6] border-[#E6E2D6]'}`}>
                    <p className={`font-display font-extrabold text-base tabular-nums ${lowCount ? 'text-red-700' : ''}`}>
                      {lowCount}
                    </p>
                    <p className="text-[10px] text-[#5C5852]">Low Stock</p>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6E2D6] text-xs text-[#5C5852]">
                <strong className="text-[#1A1918]">Assigned Baristas:</strong>{' '}
                {staffList.length ? staffList.map((s) => s.name).join(', ') : 'Unassigned'}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// ── ORDERS TAB ──
export const AdminOrders: React.FC = () => {
  const { state, updateOrderStatus, cancelAndRefundOrder } = useMirai();
  const [locFilter, setLocFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return state.orders.filter((o) => {
      if (locFilter !== 'all' && o.locationId !== locFilter) return false;
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.items.some((i) => i.productName.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [state.orders, locFilter, statusFilter, search]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
          All Orders
        </h1>
        <p className="text-xs sm:text-sm text-[#5C5852]">
          Cross-location order management with cancellation & stock-restoration refund logic.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-[#5C5852] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order #, customer, drink…"
            className="w-full bg-white border border-[#E6E2D6] rounded-full pl-10 pr-4 py-2 text-sm"
          />
        </div>
        <select
          value={locFilter}
          onChange={(e) => setLocFilter(e.target.value)}
          className="bg-white border border-[#E6E2D6] rounded-full px-4 py-2 text-sm font-medium"
        >
          <option value="all">All Locations</option>
          {state.locations.map((l) => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-white border border-[#E6E2D6] rounded-full px-4 py-2 text-sm font-medium"
        >
          <option value="all">All Statuses</option>
          <option value="placed">Placed</option>
          <option value="accepted">Accepted</option>
          <option value="preparing">Preparing</option>
          <option value="ready">Ready</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white border border-[#E6E2D6] rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FBFAF6] text-xs font-bold text-[#5C5852] border-b border-[#E6E2D6]">
              <tr>
                <th className="px-5 py-3.5">Order</th>
                <th className="px-4 py-3.5">Customer & Kiosk</th>
                <th className="px-4 py-3.5">Items</th>
                <th className="px-4 py-3.5">Amount</th>
                <th className="px-4 py-3.5">Payment</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2D6]">
              {filtered.map((o) => {
                const loc = state.locations.find((l) => l.id === o.locationId);
                return (
                  <tr key={o.id}>
                    <td className="px-5 py-3.5">
                      <p className="font-display font-bold tabular-nums">{o.orderNumber}</p>
                      <p className="text-[11px] text-[#5C5852]">{o.scheduledPickupTime}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-[#1A1918]">{o.customerName}</p>
                      <p className="text-[11px] text-[#5C5852]">{loc?.name.split('–')[0]}</p>
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#5C5852] max-w-[240px]">
                      {o.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')}
                    </td>
                    <td className="px-4 py-3.5 font-extrabold text-[#3656A1] tabular-nums">
                      ₹{o.totalAmount}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#FBFAF6] border border-[#E6E2D6]">
                        {o.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={o.status}
                        onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                        className="text-xs font-bold border border-[#E6E2D6] rounded-lg px-2 py-1 bg-[#FBFAF6]"
                      >
                        <option value="placed">Placed</option>
                        <option value="accepted">Accepted</option>
                        <option value="preparing">Preparing</option>
                        <option value="ready">Ready</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    </td>
                    <td className="px-5 py-3.5">
                      {o.status !== 'cancelled' && (
                        <button
                          onClick={() => cancelAndRefundOrder(o.id)}
                          className="text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 px-2.5 py-1.5 rounded-lg inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" /> Refund
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ── MENU & RECIPES TAB ──
export const AdminMenu: React.FC = () => {
  const { state, toggleProductAvailability, addProduct, updateProduct } = useMirai();
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newProd, setNewProd] = useState({
    name: '',
    category: 'chilled' as ProductCategory,
    price: 199,
    description: '',
    volume: '500 ml',
    espressoG: 18,
    milkMl: 200,
    condensedG: 0,
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProd.name.trim()) return;
    const recipe: Product['recipe'] = [];
    if (newProd.espressoG > 0) recipe.push({ ingredientId: 'ing-espresso', quantity: newProd.espressoG });
    if (newProd.milkMl > 0) recipe.push({ ingredientId: 'ing-milk', quantity: newProd.milkMl });
    if (newProd.condensedG > 0) recipe.push({ ingredientId: 'ing-condensed', quantity: newProd.condensedG });

    addProduct({
      name: newProd.name.trim(),
      category: newProd.category,
      price: newProd.price,
      volume: newProd.volume,
      description: newProd.description || 'Freshly prepared signature drink from Mirai Cafe.',
      image: newProd.category === 'bakes' ? './images/bake-cakes.jpg' : newProd.category === 'hot' ? './images/drink-spanish-latte.jpg' : './images/iced-latte.jpg',
      available: true,
      hasSizeOption: newProd.category === 'hot',
      hasMilkOption: newProd.category !== 'bakes',
      hasSugarOption: newProd.category !== 'bakes',
      hasExtraShot: newProd.category !== 'bakes',
      recipe,
    });
    setShowAdd(false);
    setNewProd({ name: '', category: 'chilled', price: 199, description: '', volume: '500 ml', espressoG: 18, milkMl: 200, condensedG: 0 });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
            Menu & Recipes
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5852]">
            Changes reflect live in the Customer Ordering app & ingredient deduction engine.
          </p>
        </div>
        <button
          onClick={() => setShowAdd((v) => !v)}
          className="bg-[#3656A1] hover:bg-[#2A4482] text-white text-sm font-bold px-4 py-2.5 rounded-full flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Add Product
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="bg-[#F7F1D4]/75 border border-[#E0D28B] rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
        >
          <input
            required
            placeholder="Drink / Bake Name (e.g. Vanilla Matcha)"
            value={newProd.name}
            onChange={(e) => setNewProd({ ...newProd, name: e.target.value })}
            className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm lg:col-span-2"
          />
          <select
            value={newProd.category}
            onChange={(e) => setNewProd({ ...newProd, category: e.target.value as ProductCategory })}
            className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm"
          >
            <option value="chilled">Chilled 500 ml</option>
            <option value="hot">Hot 250 ml</option>
            <option value="bakes">Bakes & Bites</option>
          </select>
          <input
            type="number"
            min={20}
            value={newProd.price}
            onChange={(e) => setNewProd({ ...newProd, price: Number(e.target.value) })}
            placeholder="Price ₹"
            className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm tabular-nums"
          />
          <input
            placeholder="Short description"
            value={newProd.description}
            onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
            className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm lg:col-span-2"
          />
          <input
            type="number"
            min={0}
            value={newProd.espressoG}
            onChange={(e) => setNewProd({ ...newProd, espressoG: Number(e.target.value) })}
            placeholder="Espresso (g)"
            className="bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm tabular-nums"
          />
          <button
            type="submit"
            className="bg-[#3656A1] text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer"
          >
            Publish to Menu
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {state.products.map((prod) => (
          <div key={prod.id} className="bg-white border border-[#E6E2D6] rounded-3xl p-4 flex flex-col justify-between gap-3">
            <div className="flex gap-3">
              <img
                src={prod.image}
                alt={prod.name}
                className={`w-18 h-18 rounded-2xl object-cover shrink-0 ${!prod.available ? 'grayscale opacity-50' : ''}`}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-display font-bold text-sm text-[#1A1918] leading-snug">
                    {prod.name}
                  </h3>
                  {editingPriceId === prod.id ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={priceDraft}
                        onChange={(e) => setPriceDraft(e.target.value)}
                        className="w-14 border border-[#3656A1] rounded-lg px-1.5 py-0.5 text-xs tabular-nums"
                      />
                      <button
                        onClick={() => {
                          if (Number(priceDraft) > 0) updateProduct(prod.id, { price: Number(priceDraft) });
                          setEditingPriceId(null);
                        }}
                        className="text-emerald-700 cursor-pointer"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button onClick={() => setEditingPriceId(null)} className="text-[#5C5852] cursor-pointer">
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => {
                        setEditingPriceId(prod.id);
                        setPriceDraft(String(prod.price));
                      }}
                      className="font-display font-extrabold text-sm text-[#3656A1] tabular-nums inline-flex items-center gap-1 hover:underline cursor-pointer shrink-0"
                    >
                      ₹{prod.price} <Edit3 className="w-3 h-3 opacity-60" />
                    </button>
                  )}
                </div>
                <p className="text-[11px] uppercase font-bold text-[#5C5852] mt-0.5">
                  {prod.category} · {prod.volume}
                </p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {prod.recipe.map((rec) => {
                    const ing = state.ingredients.find((i) => i.id === rec.ingredientId);
                    return (
                      <span
                        key={rec.ingredientId}
                        className="inline-flex items-center gap-1 text-[10px] font-semibold bg-[#F7F1D4] text-[#1A1918] px-2 py-0.5 rounded-full"
                      >
                        <FlaskConical className="w-2.5 h-2.5 text-[#3656A1]" />
                        {ing?.name.split(' ')[0]} {rec.quantity}{ing?.unit}
                      </span>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[#E6E2D6]">
              <span className={`text-xs font-bold ${prod.available ? 'text-emerald-700' : 'text-red-600'}`}>
                {prod.available ? 'In Stock on Menu' : 'Hidden / Sold Out'}
              </span>
              <button
                onClick={() => toggleProductAvailability(prod.id)}
                className={`text-xs font-bold px-3 py-1 rounded-full cursor-pointer ${
                  prod.available
                    ? 'bg-[#FBFAF6] border border-[#E6E2D6] hover:bg-red-50 hover:text-red-700'
                    : 'bg-[#3656A1] text-white'
                }`}
              >
                {prod.available ? 'Mark Sold Out' : 'Enable'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
