import React, { useState } from 'react';
import { Minus, Plus, X, Check } from 'lucide-react';
import { useMirai } from '../store/MiraiContext';
import type { CartCustomisation, Product } from '../types';

interface Props {
  product: Product | null;
  onClose: () => void;
}

const MILK_OPTIONS: CartCustomisation['milk'][] = ['Full Cream', 'Toned', 'Oat Milk', 'Almond Milk'];
const SUGAR_OPTIONS: CartCustomisation['sugar'][] = ['No Sugar', 'Less Sugar', 'Regular', 'Extra Sweet'];

export const CustomiseModal: React.FC<Props> = ({ product, onClose }) => {
  const { state, addToCart } = useMirai();
  const [size, setSize] = useState<'Regular' | 'Large'>('Regular');
  const [milk, setMilk] = useState<CartCustomisation['milk']>(
    product?.hasMilkOption ? state.customer.savedPreferences.milk : 'None'
  );
  const [sugar, setSugar] = useState<CartCustomisation['sugar']>(
    product?.hasSugarOption ? state.customer.savedPreferences.sugar : 'Regular'
  );
  const [extraShots, setExtraShots] = useState(0);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);

  if (!product) return null;

  const isDrink = product.category === 'hot' || product.category === 'chilled';
  const availableAddOns = isDrink ? state.addOns.filter((a) => a.available) : [];

  const toggleAddOn = (id: string) => {
    setAddOnIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const sizeDelta = size === 'Large' && product.hasSizeOption ? 40 : 0;
  const shotDelta = extraShots * 40;
  const addOnDelta = availableAddOns
    .filter((a) => addOnIds.includes(a.id))
    .reduce((sum, a) => sum + a.price, 0);
  const unitTotal = product.price + sizeDelta + shotDelta + addOnDelta;
  const grandTotal = unitTotal * quantity;

  const handleAdd = () => {
    addToCart(
      product,
      {
        size,
        milk: product.hasMilkOption ? milk : 'None',
        sugar: product.hasSugarOption ? sugar : 'Regular',
        extraShots: product.hasExtraShot ? extraShots : 0,
        addOnIds,
      },
      quantity
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-[#1A1918]/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FBFAF6] w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-[#E6E2D6] animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top image */}
        <div className="relative h-52 sm:h-56 shrink-0 bg-[#F7F1D4]">
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-[#FBFAF6]/90 backdrop-blur-xs flex items-center justify-center text-[#1A1918] hover:bg-white shadow cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
          {product.volume && (
            <span className="absolute bottom-3 left-4 bg-[#1A1918]/80 text-[#FBFAF6] text-xs font-semibold px-3 py-1 rounded-full">
              {product.volume}
            </span>
          )}
        </div>

        {/* Scrollable options */}
        <div className="overflow-y-auto px-5 py-5 space-y-5 flex-1">
          <div>
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display font-bold text-2xl text-[#1A1918] leading-tight">
                {product.name}
              </h2>
              <span className="font-display font-bold text-xl text-[#3656A1] tabular-nums shrink-0">
                ₹{product.price}
              </span>
            </div>
            <p className="text-sm text-[#5C5852] mt-1.5 leading-relaxed">{product.description}</p>
            {isDrink && product.id !== 'prod-hot-chocolate' && (
              <p className="text-xs font-medium text-[#3656A1] mt-2 bg-[#EBF0F9] inline-block px-2.5 py-1 rounded-full">
                18g freshly ground Chikmagalur single-origin espresso
              </p>
            )}
          </div>

          {product.hasSizeOption && (
            <div>
              <p className="text-sm font-bold text-[#1A1918] mb-2">Cup size</p>
              <div className="grid grid-cols-2 gap-2.5">
                {(['Regular', 'Large'] as const).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setSize(opt)}
                    className={`px-4 py-2.5 rounded-2xl border text-sm font-semibold flex items-center justify-between transition cursor-pointer ${
                      size === opt
                        ? 'bg-[#3656A1] text-white border-[#3656A1]'
                        : 'bg-white text-[#1A1918] border-[#E6E2D6] hover:border-[#3656A1]/50'
                    }`}
                  >
                    <span>{opt}</span>
                    <span className={`text-xs tabular-nums ${size === opt ? 'text-[#F1E6AD]' : 'text-[#5C5852]'}`}>
                      {opt === 'Large' ? '+₹40' : 'Base'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.hasMilkOption && (
            <div>
              <p className="text-sm font-bold text-[#1A1918] mb-2">Milk preference</p>
              <div className="flex flex-wrap gap-2">
                {MILK_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setMilk(opt)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      milk === opt
                        ? 'bg-[#3656A1] text-white border-[#3656A1]'
                        : 'bg-white text-[#1A1918] border-[#E6E2D6] hover:border-[#3656A1]/50'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.hasSugarOption && (
            <div>
              <p className="text-sm font-bold text-[#1A1918] mb-2">Sugar level</p>
              <div className="flex flex-wrap gap-2">
                {SUGAR_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setSugar(opt)}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      sugar === opt
                        ? 'bg-[#3656A1] text-white border-[#3656A1]'
                        : 'bg-white text-[#1A1918] border-[#E6E2D6] hover:border-[#3656A1]/50'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.hasExtraShot && (
            <div className="flex items-center justify-between bg-[#F7F1D4]/65 rounded-2xl px-4 py-3 border border-[#E6E2D6]">
              <div>
                <p className="text-sm font-bold text-[#1A1918]">Extra Espresso Shot</p>
                <p className="text-xs text-[#5C5852]">+18g freshly pulled shot · ₹40 each</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setExtraShots((s) => Math.max(0, s - 1))}
                  className="w-8 h-8 rounded-full bg-white border border-[#E6E2D6] flex items-center justify-center hover:border-[#3656A1] cursor-pointer"
                  aria-label="Remove shot"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="font-bold text-sm w-4 text-center tabular-nums">{extraShots}</span>
                <button
                  onClick={() => setExtraShots((s) => Math.min(3, s + 1))}
                  className="w-8 h-8 rounded-full bg-[#3656A1] text-white flex items-center justify-center hover:bg-[#2A4482] cursor-pointer"
                  aria-label="Add shot"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {availableAddOns.length > 0 && (
            <div>
              <p className="text-sm font-bold text-[#1A1918] mb-2">Add-ons</p>
              <div className="space-y-2">
                {availableAddOns.map((addon) => {
                  const active = addOnIds.includes(addon.id);
                  return (
                    <button
                      key={addon.id}
                      onClick={() => toggleAddOn(addon.id)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-2xl border text-sm transition cursor-pointer ${
                        active
                          ? 'bg-[#EBF0F9] border-[#3656A1] text-[#1A1918]'
                          : 'bg-white border-[#E6E2D6] text-[#1A1918] hover:border-[#3656A1]/40'
                      }`}
                    >
                      <span className="flex items-center gap-2.5 font-medium">
                        <span
                          className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                            active ? 'bg-[#3656A1] border-[#3656A1] text-white' : 'border-[#D1CCC0]'
                          }`}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                        </span>
                        {addon.name}
                      </span>
                      <span className="font-semibold text-xs text-[#3656A1] tabular-nums">+₹{addon.price}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Bottom action bar */}
        <div className="border-t border-[#E6E2D6] bg-white px-5 py-4 flex items-center gap-3 safe-bottom">
          <div className="flex items-center gap-2 bg-[#FBFAF6] border border-[#E6E2D6] rounded-full px-2 py-1">
            <button
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F1E6AD]/60 cursor-pointer"
              aria-label="Decrease quantity"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="font-bold text-sm w-5 text-center tabular-nums">{quantity}</span>
            <button
              onClick={() => setQuantity((q) => q + 1)}
              className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-[#F1E6AD]/60 cursor-pointer"
              aria-label="Increase quantity"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <button
            onClick={handleAdd}
            className="flex-1 bg-[#3656A1] hover:bg-[#2A4482] text-white font-display font-bold text-sm py-3.5 px-5 rounded-full flex items-center justify-between transition cursor-pointer"
          >
            <span>Add to Order</span>
            <span className="tabular-nums text-[#F1E6AD]">₹{grandTotal}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
