import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  RefreshCcw,
  History,
  FlaskConical,
} from 'lucide-react';
import { useMirai } from '../../store/MiraiContext';
import type { Ingredient } from '../../types';

export const AdminInventory: React.FC = () => {
  const { state, refillInventory, addIngredient, updateIngredientThreshold } = useMirai();
  const [selectedLocId, setSelectedLocId] = useState(state.locations[0]?.id ?? 'loc-groww');
  const [refillAmount, setRefillAmount] = useState<Record<string, string>>({});
  const [showAddForm, setShowAddForm] = useState(false);

  const [newIng, setNewIng] = useState<{
    name: string;
    unit: Ingredient['unit'];
    minThreshold: number;
    costPerUnit: number;
    opening: number;
  }>({
    name: '',
    unit: 'ml',
    minThreshold: 300,
    costPerUnit: 0.35,
    opening: 1200,
  });

  const rows = state.inventory
    .filter((inv) => inv.locationId === selectedLocId)
    .map((inv) => ({
      ...inv,
      ingredient: state.ingredients.find((i) => i.id === inv.ingredientId)!,
    }))
    .filter((x) => Boolean(x.ingredient));

  const logs = state.inventoryLogs.filter((l) => l.locationId === selectedLocId).slice(0, 20);

  const handleAddIngredient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIng.name.trim()) return;
    addIngredient(
      {
        name: newIng.name.trim(),
        unit: newIng.unit,
        minThreshold: newIng.minThreshold,
        costPerUnit: newIng.costPerUnit,
      },
      newIng.opening
    );
    setNewIng({ name: '', unit: 'ml', minThreshold: 300, costPerUnit: 0.35, opening: 1200 });
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#1A1918]">
            Ingredient Inventory
          </h1>
          <p className="text-xs sm:text-sm text-[#5C5852]">
            Automatic recipe-level consumption when orders complete (e.g., Spanish Latte deducts 18g Condensed Milk + 18g Espresso Beans once per cup).
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <select
            value={selectedLocId}
            onChange={(e) => setSelectedLocId(e.target.value)}
            className="bg-white border border-[#E6E2D6] rounded-full px-4 py-2 text-sm font-semibold text-[#1A1918]"
          >
            {state.locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="bg-[#3656A1] hover:bg-[#2A4482] text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-full flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Add Ingredient
          </button>
        </div>
      </div>

      {/* Add Ingredient Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddIngredient}
          className="bg-[#F7F1D4]/75 border border-[#E0D28B] rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-6 gap-3 items-end"
        >
          <div className="sm:col-span-2">
            <label className="text-xs font-bold block mb-1">Ingredient Name</label>
            <input
              required
              value={newIng.name}
              onChange={(e) => setNewIng({ ...newIng, name: e.target.value })}
              placeholder="e.g., Matcha Powder"
              className="w-full bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold block mb-1">Unit</label>
            <select
              value={newIng.unit}
              onChange={(e) => setNewIng({ ...newIng, unit: e.target.value as Ingredient['unit'] })}
              className="w-full bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm"
            >
              <option value="g">g</option>
              <option value="ml">ml</option>
              <option value="pcs">pcs</option>
              <option value="shots">shots</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-bold block mb-1">Opening Stock</label>
            <input
              type="number"
              min={1}
              value={newIng.opening}
              onChange={(e) => setNewIng({ ...newIng, opening: Number(e.target.value) })}
              className="w-full bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs font-bold block mb-1">Min Threshold</label>
            <input
              type="number"
              min={1}
              value={newIng.minThreshold}
              onChange={(e) => setNewIng({ ...newIng, minThreshold: Number(e.target.value) })}
              className="w-full bg-white border border-[#E6E2D6] rounded-xl px-3 py-2 text-sm tabular-nums"
            />
          </div>
          <button
            type="submit"
            className="bg-[#3656A1] text-white font-bold text-sm py-2.5 rounded-xl cursor-pointer"
          >
            Save
          </button>
        </form>
      )}

      {/* Demo Recipe Formula Banner */}
      <div className="bg-[#3656A1] text-white rounded-2xl px-5 py-3.5 flex items-center gap-3 text-xs sm:text-sm">
        <FlaskConical className="w-5 h-5 text-[#F1E6AD] shrink-0" />
        <p>
          <strong className="text-[#F1E6AD]">Demo Recipe Logic:</strong> 1 Spanish Latte = 18g Espresso Beans + 18g Condensed Milk + 180ml Milk. Complete 10 Spanish Lattes → <strong>180g Condensed Milk automatically deducted</strong> (guarded against double deduction).
        </p>
      </div>

      {/* Main Inventory Table */}
      <div className="bg-white border border-[#E6E2D6] rounded-3xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#FBFAF6] text-xs font-bold text-[#5C5852] border-b border-[#E6E2D6]">
              <tr>
                <th className="px-5 py-3.5">Ingredient</th>
                <th className="px-4 py-3.5">Opening</th>
                <th className="px-4 py-3.5">Consumed</th>
                <th className="px-4 py-3.5">Refilled</th>
                <th className="px-4 py-3.5">Remaining</th>
                <th className="px-4 py-3.5">Min Alert</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-5 py-3.5">Quick Refill</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E2D6]">
              {rows.map((r) => {
                const isLow = r.remaining <= r.ingredient.minThreshold;
                return (
                  <tr key={r.ingredientId} className={isLow ? 'bg-red-50/45' : ''}>
                    <td className="px-5 py-3.5 font-semibold text-[#1A1918]">
                      {r.ingredient.name}
                    </td>
                    <td className="px-4 py-3.5 text-[#5C5852] tabular-nums">
                      {r.openingStock.toLocaleString()} {r.ingredient.unit}
                    </td>
                    <td className="px-4 py-3.5 text-[#B45309] font-semibold tabular-nums">
                      -{r.consumed.toLocaleString()} {r.ingredient.unit}
                    </td>
                    <td className="px-4 py-3.5 text-emerald-700 font-semibold tabular-nums">
                      +{r.refilled.toLocaleString()} {r.ingredient.unit}
                    </td>
                    <td className="px-4 py-3.5 font-extrabold text-[#1A1918] tabular-nums">
                      {r.remaining.toLocaleString()} {r.ingredient.unit}
                    </td>
                    <td className="px-4 py-3.5">
                      <input
                        type="number"
                        defaultValue={r.ingredient.minThreshold}
                        onBlur={(e) => {
                          const v = Number(e.target.value);
                          if (v > 0) updateIngredientThreshold(r.ingredientId, v);
                        }}
                        className="w-20 border border-[#E6E2D6] rounded-lg px-2 py-1 text-xs tabular-nums bg-[#FBFAF6]"
                      />
                    </td>
                    <td className="px-4 py-3.5">
                      {isLow ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-red-100 text-red-700 px-2.5 py-1 rounded-full whitespace-nowrap">
                          <AlertTriangle className="w-3.5 h-3.5" /> Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-100 text-emerald-700 px-2.5 py-1 rounded-full whitespace-nowrap">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Healthy
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min={1}
                          placeholder={r.ingredient.unit === 'pcs' ? '12' : '500'}
                          value={refillAmount[r.ingredientId] ?? ''}
                          onChange={(e) =>
                            setRefillAmount({ ...refillAmount, [r.ingredientId]: e.target.value })
                          }
                          className="w-18 border border-[#E6E2D6] rounded-lg px-2 py-1.5 text-xs tabular-nums bg-white"
                        />
                        <button
                          onClick={() => {
                            const amt =
                              Number(refillAmount[r.ingredientId]) ||
                              (r.ingredient.unit === 'pcs' ? 12 : 500);
                            refillInventory(selectedLocId, r.ingredientId, amt, 'Admin stock refill');
                            setRefillAmount({ ...refillAmount, [r.ingredientId]: '' });
                          }}
                          className="bg-[#F1E6AD] hover:bg-[#E0D28B] text-[#1A1918] text-xs font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <RefreshCcw className="w-3 h-3" /> Refill
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Consumption Audit Log */}
      <div className="bg-white border border-[#E6E2D6] rounded-3xl p-5 sm:p-6">
        <h2 className="font-display font-bold text-base text-[#1A1918] flex items-center gap-2 mb-4">
          <History className="w-4 h-4 text-[#3656A1]" /> Consumption & Refill History
        </h2>
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {logs.length === 0 ? (
            <p className="text-sm text-[#5C5852]">
              No stock movements logged for this location yet. Complete an order in Barista Panel to watch auto-deduction fire!
            </p>
          ) : (
            logs.map((log) => {
              const ing = state.ingredients.find((i) => i.id === log.ingredientId);
              return (
                <div
                  key={log.id}
                  className="bg-[#FBFAF6] border border-[#E6E2D6] rounded-2xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#1A1918]">
                      {ing?.name ?? log.ingredientId}
                      {log.orderNumber && (
                        <span className="ml-2 text-[#3656A1] font-semibold">{log.orderNumber}</span>
                      )}
                    </p>
                    <p className="text-[#5C5852] mt-0.5">{log.note}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`font-extrabold tabular-nums ${
                        log.delta < 0 ? 'text-[#B45309]' : 'text-emerald-700'
                      }`}
                    >
                      {log.delta > 0 ? `+${log.delta}` : log.delta} {ing?.unit ?? ''}
                    </span>
                    <p className="text-[10px] text-[#5C5852] tabular-nums">
                      {new Date(log.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
