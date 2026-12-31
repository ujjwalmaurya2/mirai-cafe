import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { CREATE_INITIAL_STATE } from '../data/seedData';
import type {
  AppState,
  CartCustomisation,
  CartItem,
  Ingredient,
  Location,
  LoyaltyRule,
  NotificationItem,
  NotificationSettings,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  StaffMember,
  SubscriptionPlan,
  UserRole,
} from '../types';

const STORAGE_KEY = 'mirai_cafe_ecosystem_v2';

export interface ToastMessage {
  id: string;
  title: string;
  body: string;
  tone?: 'cobalt' | 'success' | 'warning' | 'error';
}

interface PlaceOrderInput {
  scheduleType: 'now' | 'later';
  scheduledPickupTime: string;
  paymentMethod: Order['paymentMethod'];
  simulatedOutcome: PaymentStatus;
  useSubscriptionCredit: boolean;
  useLoyaltyReward: boolean;
}

interface MiraiContextValue {
  state: AppState;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, body: string, tone?: ToastMessage['tone']) => void;
  setActiveRole: (role: UserRole) => void;
  setBaristaLocation: (locationId: string) => void;
  selectCustomerLocation: (locationId: string) => void;
  updateCustomerProfile: (patch: Partial<AppState['customer']>) => void;
  addToCart: (product: Product, customisation: CartCustomisation, quantity: number) => void;
  updateCartQty: (cartItemId: string, delta: number) => void;
  removeFromCart: (cartItemId: string) => void;
  clearCart: () => void;
  placeOrder: (input: PlaceOrderInput) => Order | null;
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  cancelAndRefundOrder: (orderId: string) => void;
  purchaseSubscriptionPlan: (planId: string) => void;
  markNotificationsRead: (audience?: NotificationItem['audience']) => void;
  // Admin CRUD
  addLocation: (loc: Omit<Location, 'id'>) => void;
  toggleLocationActive: (locationId: string) => void;
  updateLocation: (locationId: string, patch: Partial<Location>) => void;
  addProduct: (prod: Omit<Product, 'id'>) => void;
  updateProduct: (productId: string, patch: Partial<Product>) => void;
  toggleProductAvailability: (productId: string) => void;
  addIngredient: (ing: Omit<Ingredient, 'id'>, openingPerLocation: number) => void;
  refillInventory: (locationId: string, ingredientId: string, amount: number, note?: string) => void;
  updateIngredientThreshold: (ingredientId: string, minThreshold: number) => void;
  addSubscriptionPlan: (plan: Omit<SubscriptionPlan, 'id'>) => void;
  toggleSubscriptionPlan: (planId: string) => void;
  updateLoyaltyRule: (ruleId: string, patch: Partial<LoyaltyRule>) => void;
  addStaff: (member: Omit<StaffMember, 'id' | 'ordersHandledToday'>) => void;
  toggleStaffActive: (staffId: string) => void;
  updateNotificationSettings: (patch: Partial<NotificationSettings>) => void;
  sendBroadcastNotification: (title: string, message: string, audience: NotificationItem['audience']) => void;
  resetDemoData: () => void;
}

const MiraiContext = createContext<MiraiContextValue | null>(null);

function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return CREATE_INITIAL_STATE();
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.orders) || !Array.isArray(parsed.products)) {
      return CREATE_INITIAL_STATE();
    }
    return parsed;
  } catch {
    return CREATE_INITIAL_STATE();
  }
}

export const MiraiProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, body: string, tone: ToastMessage['tone'] = 'cobalt') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, body, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors in demo mode
    }
  }, [state]);

  // Cross-tab live sync!
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue));
        } catch {
          // ignore malformed sync payload
        }
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const addNotification = (
    draft: AppState,
    audience: NotificationItem['audience'],
    title: string,
    message: string,
    type: NotificationItem['type'],
    locationId?: string
  ): NotificationItem[] => {
    const item: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      audience,
      locationId,
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString(),
    };
    return [item, ...draft.notifications].slice(0, 60);
  };

  const setActiveRole = useCallback((role: UserRole) => {
    setState((prev) => ({ ...prev, activeRole: role }));
  }, []);

  const setBaristaLocation = useCallback((locationId: string) => {
    setState((prev) => ({ ...prev, activeBaristaLocationId: locationId }));
  }, []);

  const selectCustomerLocation = useCallback(
    (locationId: string) => {
      setState((prev) => ({
        ...prev,
        activeBaristaLocationId: locationId,
        customer: {
          ...prev.customer,
          assignedLocationId: locationId,
          locationSelected: true,
        },
        cart: prev.customer.assignedLocationId !== locationId ? [] : prev.cart,
      }));
      const loc = state.locations.find((l) => l.id === locationId);
      if (loc) {
        pushToast('Workplace kiosk updated', `You are now ordering from ${loc.name}.`, 'cobalt');
      }
    },
    [pushToast, state.locations]
  );

  const updateCustomerProfile = useCallback(
    (patch: Partial<AppState['customer']>) => {
      setState((prev) => ({
        ...prev,
        customer: { ...prev.customer, ...patch },
      }));
      pushToast('Profile saved', 'Your preferences have been updated.', 'success');
    },
    [pushToast]
  );

  const addToCart = useCallback(
    (product: Product, customisation: CartCustomisation, quantity: number) => {
      setState((prev) => {
        const sizeDelta = customisation.size === 'Large' && product.hasSizeOption ? 40 : 0;
        const shotDelta = (customisation.extraShots || 0) * 40;
        const addOnObjects = prev.addOns.filter((a) => customisation.addOnIds.includes(a.id));
        const addOnDelta = addOnObjects.reduce((sum, a) => sum + a.price, 0);
        const unitFinalPrice = product.price + sizeDelta + shotDelta + addOnDelta;

        const key = JSON.stringify({
          productId: product.id,
          size: customisation.size,
          milk: customisation.milk,
          sugar: customisation.sugar,
          extraShots: customisation.extraShots,
          addOnIds: [...customisation.addOnIds].sort(),
        });

        const existingIdx = prev.cart.findIndex(
          (item) =>
            JSON.stringify({
              productId: item.productId,
              size: item.customisation.size,
              milk: item.customisation.milk,
              sugar: item.customisation.sugar,
              extraShots: item.customisation.extraShots,
              addOnIds: [...item.customisation.addOnIds].sort(),
            }) === key
        );

        if (existingIdx >= 0) {
          const updated = [...prev.cart];
          updated[existingIdx] = {
            ...updated[existingIdx],
            quantity: updated[existingIdx].quantity + quantity,
          };
          return { ...prev, cart: updated };
        }

        const newItem: CartItem = {
          cartItemId: `ci-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          productId: product.id,
          productName: product.name,
          productImage: product.image,
          unitBasePrice: product.price,
          unitFinalPrice,
          quantity,
          customisation,
          addOnLabels: addOnObjects.map((a) => a.name),
        };
        return { ...prev, cart: [...prev.cart, newItem] };
      });
      pushToast('Added to order', `${quantity}× ${product.name} added to your cart.`, 'success');
    },
    [pushToast]
  );

  const updateCartQty = useCallback((cartItemId: string, delta: number) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart
        .map((c) => (c.cartItemId === cartItemId ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0),
    }));
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter((c) => c.cartItemId !== cartItemId),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const placeOrder = useCallback(
    (input: PlaceOrderInput): Order | null => {
      let createdOrder: Order | null = null;
      setState((prev) => {
        if (prev.cart.length === 0) return prev;

        const subtotal = prev.cart.reduce((s, item) => s + item.unitFinalPrice * item.quantity, 0);
        const firstDrink = prev.cart.find((item) => {
          const prod = prev.products.find((p) => p.id === item.productId);
          return prod && (prod.category === 'hot' || prod.category === 'chilled');
        });

        let discountAmount = 0;
        let discountLabel: string | undefined;
        let usedSubscriptionCredit = false;
        let usedLoyaltyReward = false;

        let nextCustomer = { ...prev.customer };
        let nextRedemptions = [...prev.redemptions];

        if (
          input.simulatedOutcome === 'paid' &&
          input.useLoyaltyReward &&
          prev.customer.loyaltyRewardsAvailable > 0 &&
          firstDrink
        ) {
          discountAmount = firstDrink.unitBasePrice;
          discountLabel = 'Loyalty Reward (10th Coffee Free)';
          usedLoyaltyReward = true;
          nextCustomer = {
            ...nextCustomer,
            loyaltyRewardsAvailable: Math.max(0, nextCustomer.loyaltyRewardsAvailable - 1),
            loyaltyStamps: 0,
          };
        } else if (
          input.simulatedOutcome === 'paid' &&
          input.useSubscriptionCredit &&
          prev.customer.subscription &&
          prev.customer.subscription.remainingDrinks > 0 &&
          firstDrink
        ) {
          discountAmount = firstDrink.unitBasePrice;
          discountLabel = `${prev.customer.subscription.planName} (1 credit)`;
          usedSubscriptionCredit = true;
          const newConsumed = prev.customer.subscription.consumedDrinks + 1;
          const newRemaining = Math.max(0, prev.customer.subscription.totalDrinks - newConsumed);
          nextCustomer = {
            ...nextCustomer,
            subscription: {
              ...prev.customer.subscription,
              consumedDrinks: newConsumed,
              remainingDrinks: newRemaining,
              status: newRemaining === 0 ? 'exhausted' : 'active',
            },
          };
        }

        const totalAmount = Math.max(0, subtotal - discountAmount);
        const maxNum = prev.orders.reduce((max, o) => {
          const n = parseInt(o.orderNumber.replace('MC-', ''), 10);
          return isNaN(n) ? max : Math.max(max, n);
        }, 1041);
        const orderNumber = `MC-${maxNum + 1}`;
        const now = new Date().toISOString();

        const order: Order = {
          id: `ord-${Date.now()}`,
          orderNumber,
          locationId: prev.customer.assignedLocationId,
          customerId: prev.customer.id,
          customerName: prev.customer.name,
          items: prev.cart,
          subtotal,
          discountAmount,
          discountLabel,
          totalAmount,
          scheduleType: input.scheduleType,
          scheduledPickupTime: input.scheduledPickupTime,
          status: input.simulatedOutcome === 'paid' ? 'placed' : 'placed',
          paymentStatus: input.simulatedOutcome,
          paymentMethod: input.paymentMethod,
          usedSubscriptionCredit,
          usedLoyaltyReward,
          inventoryDeducted: false,
          rewardCounted: false,
          createdAt: now,
          updatedAt: now,
        };

        createdOrder = order;

        if (input.simulatedOutcome === 'failed') {
          return prev;
        }

        if (usedLoyaltyReward) {
          nextRedemptions = [
            {
              id: `red-${Date.now()}`,
              customerId: prev.customer.id,
              customerName: prev.customer.name,
              orderNumber,
              rewardName: '10th Coffee Free (Buy 9 Get 1)',
              locationId: order.locationId,
              redeemedAt: now,
            },
            ...nextRedemptions,
          ];
        }

        let nextNotifications = addNotification(
          prev,
          'customer',
          input.simulatedOutcome === 'paid' ? `Order ${orderNumber} confirmed` : `Order ${orderNumber} pending payment`,
          input.simulatedOutcome === 'paid'
            ? `Sent to ${prev.locations.find((l) => l.id === order.locationId)?.name ?? 'your kiosk'}. Pickup: ${order.scheduledPickupTime}.`
            : 'Simulated payment is pending confirmation.',
          'order'
        );

        nextNotifications = addNotification(
          { ...prev, notifications: nextNotifications },
          'barista',
          `New order ${orderNumber}`,
          `${order.customerName} ordered ${order.items.reduce((s, i) => s + i.quantity, 0)} item(s) · ${order.scheduledPickupTime}${usedLoyaltyReward ? ' · FREE REWARD' : usedSubscriptionCredit ? ' · PASS CREDIT' : ''}`,
          'order',
          order.locationId
        );

        if (nextCustomer.subscription && usedSubscriptionCredit) {
          if (nextCustomer.subscription.remainingDrinks === 0) {
            nextNotifications = addNotification(
              { ...prev, notifications: nextNotifications },
              'customer',
              'Coffee pass exhausted',
              'Your coffee pass has ended. Renew your subscription to continue enjoying your favourite coffee.',
              'subscription'
            );
          } else if (nextCustomer.subscription.remainingDrinks <= 3) {
            nextNotifications = addNotification(
              { ...prev, notifications: nextNotifications },
              'customer',
              'Monthly pass running low',
              `Only ${nextCustomer.subscription.remainingDrinks} coffee(s) remaining on your pass.`,
              'subscription'
            );
          }
        }

        return {
          ...prev,
          customer: nextCustomer,
          orders: [order, ...prev.orders],
          cart: input.simulatedOutcome === 'paid' ? [] : prev.cart,
          redemptions: nextRedemptions,
          notifications: nextNotifications,
        };
      });

      if (input.simulatedOutcome === 'paid') {
        pushToast('Order placed!', 'Your order is now live in the barista queue.', 'success');
      } else if (input.simulatedOutcome === 'pending') {
        pushToast('Payment pending', 'Demo order recorded with pending status.', 'warning');
      } else {
        pushToast('Payment failed (Demo)', 'Simulated payment failed. No order was charged.', 'error');
      }

      return createdOrder;
    },
    [pushToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, nextStatus: OrderStatus) => {
      let toastPayload: { title: string; body: string; tone: ToastMessage['tone'] } | null = null;

      setState((prev) => {
        const idx = prev.orders.findIndex((o) => o.id === orderId);
        if (idx < 0) return prev;
        const order = prev.orders[idx];
        if (order.status === nextStatus) return prev;

        const now = new Date().toISOString();
        let updatedOrder: Order = { ...order, status: nextStatus, updatedAt: now };
        let nextInventory = [...prev.inventory];
        let nextLogs = [...prev.inventoryLogs];
        let nextCustomer = { ...prev.customer };
        let nextNotifications = [...prev.notifications];

        // Deduct inventory EXACTLY ONCE when completed
        if (nextStatus === 'completed' && !order.inventoryDeducted && order.paymentStatus === 'paid') {
          const deductionMap = new Map<string, number>();

          order.items.forEach((item) => {
            const product = prev.products.find((p) => p.id === item.productId);
            if (!product) return;
            product.recipe.forEach((rec) => {
              let ingId = rec.ingredientId;
              // Swap full cream milk to oat milk if customer selected Oat Milk
              if (ingId === 'ing-milk' && item.customisation.milk === 'Oat Milk') {
                ingId = 'ing-oat-milk';
              }
              deductionMap.set(ingId, (deductionMap.get(ingId) ?? 0) + rec.quantity * item.quantity);
            });
            // Extra shots add 18g espresso beans per shot
            if (item.customisation.extraShots > 0) {
              deductionMap.set(
                'ing-espresso',
                (deductionMap.get('ing-espresso') ?? 0) + item.customisation.extraShots * 18 * item.quantity
              );
            }
          });

          nextInventory = nextInventory.map((inv) => {
            if (inv.locationId !== order.locationId) return inv;
            const amt = deductionMap.get(inv.ingredientId);
            if (!amt) return inv;
            const remaining = Math.max(0, inv.remaining - amt);
            const ing = prev.ingredients.find((i) => i.id === inv.ingredientId);

            nextLogs.unshift({
              id: `log-${Date.now()}-${inv.ingredientId}`,
              timestamp: now,
              locationId: order.locationId,
              ingredientId: inv.ingredientId,
              delta: -amt,
              reason: 'order_completed',
              orderNumber: order.orderNumber,
              note: `Auto-deducted for ${order.orderNumber} (${order.items.map((i) => `${i.quantity}× ${i.productName}`).join(', ')})`,
            });

            if (ing && remaining <= ing.minThreshold) {
              nextNotifications = addNotification(
                { ...prev, notifications: nextNotifications },
                'admin',
                `Low stock: ${ing.name}`,
                `${remaining} ${ing.unit} left at ${prev.locations.find((l) => l.id === order.locationId)?.name ?? 'kiosk'}.`,
                'inventory',
                order.locationId
              );
            }

            return {
              ...inv,
              consumed: inv.consumed + amt,
              remaining,
            };
          });

          updatedOrder.inventoryDeducted = true;
        }

        // Award loyalty stamp EXACTLY ONCE when customer's eligible order completes
        if (
          nextStatus === 'completed' &&
          !order.rewardCounted &&
          !order.usedLoyaltyReward &&
          order.customerId === prev.customer.id
        ) {
          const rule = prev.loyaltyRules.find((r) => r.active);
          const required = rule?.requiredPurchases ?? 9;
          const eligibleCups = order.items.reduce((sum, item) => {
            const p = prev.products.find((prod) => prod.id === item.productId);
            if (p && (p.category === 'hot' || p.category === 'chilled')) {
              return sum + item.quantity;
            }
            return sum;
          }, 0);

          if (eligibleCups > 0) {
            let stamps = nextCustomer.loyaltyStamps + eligibleCups;
            let rewards = nextCustomer.loyaltyRewardsAvailable;
            if (stamps >= required) {
              const earned = Math.floor(stamps / required);
              rewards += earned;
              stamps = required; // show full card until redeemed
              nextNotifications = addNotification(
                { ...prev, notifications: nextNotifications },
                'customer',
                'Congratulations! Your next coffee is on us.',
                `You reached ${required} stamps and unlocked a free handcrafted drink.`,
                'loyalty'
              );
            }
            nextCustomer = {
              ...nextCustomer,
              loyaltyStamps: stamps,
              loyaltyRewardsAvailable: rewards,
              totalLifetimeOrders: nextCustomer.totalLifetimeOrders + 1,
            };
          }
          updatedOrder.rewardCounted = true;
        }

        const statusCopy: Record<OrderStatus, { title: string; msg: string }> = {
          placed: { title: `Order ${order.orderNumber} placed`, msg: 'Waiting for barista confirmation.' },
          accepted: { title: `Order ${order.orderNumber} accepted`, msg: 'The barista has accepted your order.' },
          preparing: { title: `Brewing ${order.orderNumber}`, msg: 'Your coffee is being freshly ground and prepared.' },
          ready: { title: `Order ${order.orderNumber} is ready!`, msg: 'Your coffee is ready! Come pick it up.' },
          completed: { title: `Order ${order.orderNumber} collected`, msg: 'Enjoy your Mirai Cafe brew! Inventory updated.' },
          cancelled: { title: `Order ${order.orderNumber} cancelled`, msg: 'Order has been cancelled.' },
        };

        nextNotifications = addNotification(
          { ...prev, notifications: nextNotifications },
          'customer',
          statusCopy[nextStatus].title,
          statusCopy[nextStatus].msg,
          'order'
        );

        const nextOrders = [...prev.orders];
        nextOrders[idx] = updatedOrder;

        toastPayload = {
          title: statusCopy[nextStatus].title,
          body: statusCopy[nextStatus].msg,
          tone: nextStatus === 'ready' || nextStatus === 'completed' ? 'success' : 'cobalt',
        };

        return {
          ...prev,
          orders: nextOrders,
          inventory: nextInventory,
          inventoryLogs: nextLogs.slice(0, 120),
          customer: nextCustomer,
          notifications: nextNotifications,
        };
      });

      if (toastPayload) {
        const tp = toastPayload as { title: string; body: string; tone: ToastMessage['tone'] };
        pushToast(tp.title, tp.body, tp.tone);
      }
    },
    [pushToast]
  );

  const cancelAndRefundOrder = useCallback(
    (orderId: string) => {
      setState((prev) => {
        const idx = prev.orders.findIndex((o) => o.id === orderId);
        if (idx < 0) return prev;
        const order = prev.orders[idx];
        const now = new Date().toISOString();
        let nextInventory = [...prev.inventory];
        let nextLogs = [...prev.inventoryLogs];

        // Restore inventory if it was already deducted
        if (order.inventoryDeducted) {
          const restoreMap = new Map<string, number>();
          order.items.forEach((item) => {
            const product = prev.products.find((p) => p.id === item.productId);
            if (!product) return;
            product.recipe.forEach((rec) => {
              const ingId =
                rec.ingredientId === 'ing-milk' && item.customisation.milk === 'Oat Milk'
                  ? 'ing-oat-milk'
                  : rec.ingredientId;
              restoreMap.set(ingId, (restoreMap.get(ingId) ?? 0) + rec.quantity * item.quantity);
            });
          });
          nextInventory = nextInventory.map((inv) => {
            if (inv.locationId !== order.locationId) return inv;
            const amt = restoreMap.get(inv.ingredientId);
            if (!amt) return inv;
            nextLogs.unshift({
              id: `log-restore-${Date.now()}-${inv.ingredientId}`,
              timestamp: now,
              locationId: order.locationId,
              ingredientId: inv.ingredientId,
              delta: amt,
              reason: 'order_cancelled_restore',
              orderNumber: order.orderNumber,
              note: `Restored stock after cancelling ${order.orderNumber}`,
            });
            return {
              ...inv,
              consumed: Math.max(0, inv.consumed - amt),
              remaining: inv.remaining + amt,
            };
          });
        }

        const nextOrders = [...prev.orders];
        nextOrders[idx] = {
          ...order,
          status: 'cancelled',
          paymentStatus: 'refunded',
          inventoryDeducted: false,
          updatedAt: now,
        };

        return {
          ...prev,
          orders: nextOrders,
          inventory: nextInventory,
          inventoryLogs: nextLogs.slice(0, 120),
          notifications: addNotification(
            prev,
            'admin',
            `Order ${order.orderNumber} refunded`,
            order.inventoryDeducted
              ? 'Demo refund issued and recipe ingredients restored to kiosk stock.'
              : 'Demo refund issued. No stock had been deducted yet.',
            'order'
          ),
        };
      });
      pushToast('Order cancelled & refunded', 'Inventory adjusted per refund rule.', 'warning');
    },
    [pushToast]
  );

  const purchaseSubscriptionPlan = useCallback(
    (planId: string) => {
      setState((prev) => {
        const plan = prev.subscriptionPlans.find((p) => p.id === planId);
        if (!plan) return prev;
        const validUntil = new Date(Date.now() + plan.validityDays * 86_400_000).toISOString().slice(0, 10);
        return {
          ...prev,
          customer: {
            ...prev.customer,
            subscription: {
              id: `sub-${Date.now()}`,
              planId: plan.id,
              planName: plan.name,
              totalDrinks: plan.drinksCount,
              consumedDrinks: 0,
              remainingDrinks: plan.drinksCount,
              validUntil,
              status: 'active',
              purchasedAt: new Date().toISOString().slice(0, 10),
            },
          },
          notifications: addNotification(
            prev,
            'customer',
            `${plan.name} activated`,
            `You now have ${plan.drinksCount} coffees ready to redeem until ${validUntil}.`,
            'subscription'
          ),
        };
      });
      pushToast('Coffee pass activated!', 'Demo subscription credits added to your account.', 'success');
    },
    [pushToast]
  );

  const markNotificationsRead = useCallback((audience?: NotificationItem['audience']) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        !audience || n.audience === audience || n.audience === 'all' ? { ...n, read: true } : n
      ),
    }));
  }, []);

  // Admin CRUD
  const addLocation = useCallback(
    (loc: Omit<Location, 'id'>) => {
      setState((prev) => {
        const id = `loc-${Date.now()}`;
        const newInv = prev.ingredients.map((ing) => ({
          ingredientId: ing.id,
          locationId: id,
          openingStock: ing.unit === 'pcs' ? 20 : 1500,
          consumed: 0,
          refilled: 0,
          remaining: ing.unit === 'pcs' ? 20 : 1500,
        }));
        return {
          ...prev,
          locations: [...prev.locations, { ...loc, id }],
          inventory: [...prev.inventory, ...newInv],
        };
      });
      pushToast('Location added', `${loc.name} is now live with starter inventory.`, 'success');
    },
    [pushToast]
  );

  const toggleLocationActive = useCallback((locationId: string) => {
    setState((prev) => ({
      ...prev,
      locations: prev.locations.map((l) => (l.id === locationId ? { ...l, active: !l.active } : l)),
    }));
  }, []);

  const updateLocation = useCallback(
    (locationId: string, patch: Partial<Location>) => {
      setState((prev) => ({
        ...prev,
        locations: prev.locations.map((l) => (l.id === locationId ? { ...l, ...patch } : l)),
      }));
      pushToast('Location updated', 'Saved changes to kiosk location.', 'success');
    },
    [pushToast]
  );

  const addProduct = useCallback(
    (prod: Omit<Product, 'id'>) => {
      setState((prev) => ({
        ...prev,
        products: [{ ...prod, id: `prod-${Date.now()}` }, ...prev.products],
      }));
      pushToast('Product created', `${prod.name} added to digital menu.`, 'success');
    },
    [pushToast]
  );

  const updateProduct = useCallback(
    (productId: string, patch: Partial<Product>) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? { ...p, ...patch } : p)),
      }));
      pushToast('Menu updated', 'Product details and recipe saved.', 'success');
    },
    [pushToast]
  );

  const toggleProductAvailability = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, available: !p.available } : p)),
    }));
  }, []);

  const addIngredient = useCallback(
    (ing: Omit<Ingredient, 'id'>, openingPerLocation: number) => {
      setState((prev) => {
        const id = `ing-${Date.now()}`;
        const newEntries = prev.locations.map((l) => ({
          ingredientId: id,
          locationId: l.id,
          openingStock: openingPerLocation,
          consumed: 0,
          refilled: 0,
          remaining: openingPerLocation,
        }));
        return {
          ...prev,
          ingredients: [...prev.ingredients, { ...ing, id }],
          inventory: [...prev.inventory, ...newEntries],
        };
      });
      pushToast('Ingredient added', `${ing.name} added across all kiosks.`, 'success');
    },
    [pushToast]
  );

  const refillInventory = useCallback(
    (locationId: string, ingredientId: string, amount: number, note = 'Manual refill') => {
      setState((prev) => {
        const now = new Date().toISOString();
        const nextInventory = prev.inventory.map((inv) =>
          inv.locationId === locationId && inv.ingredientId === ingredientId
            ? { ...inv, refilled: inv.refilled + amount, remaining: inv.remaining + amount }
            : inv
        );
        const log = {
          id: `log-refill-${Date.now()}`,
          timestamp: now,
          locationId,
          ingredientId,
          delta: amount,
          reason: 'refill' as const,
          note,
        };
        return {
          ...prev,
          inventory: nextInventory,
          inventoryLogs: [log, ...prev.inventoryLogs].slice(0, 120),
        };
      });
      pushToast('Stock refilled', `Added +${amount} units to kiosk inventory.`, 'success');
    },
    [pushToast]
  );

  const updateIngredientThreshold = useCallback((ingredientId: string, minThreshold: number) => {
    setState((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((i) => (i.id === ingredientId ? { ...i, minThreshold } : i)),
    }));
  }, []);

  const addSubscriptionPlan = useCallback(
    (plan: Omit<SubscriptionPlan, 'id'>) => {
      setState((prev) => ({
        ...prev,
        subscriptionPlans: [...prev.subscriptionPlans, { ...plan, id: `plan-${Date.now()}` }],
      }));
      pushToast('Plan created', `${plan.name} is now available for customers.`, 'success');
    },
    [pushToast]
  );

  const toggleSubscriptionPlan = useCallback((planId: string) => {
    setState((prev) => ({
      ...prev,
      subscriptionPlans: prev.subscriptionPlans.map((p) => (p.id === planId ? { ...p, active: !p.active } : p)),
    }));
  }, []);

  const updateLoyaltyRule = useCallback(
    (ruleId: string, patch: Partial<LoyaltyRule>) => {
      setState((prev) => ({
        ...prev,
        loyaltyRules: prev.loyaltyRules.map((r) => (r.id === ruleId ? { ...r, ...patch } : r)),
      }));
      pushToast('Loyalty rule updated', 'Changes reflect across customer and barista views.', 'success');
    },
    [pushToast]
  );

  const addStaff = useCallback(
    (member: Omit<StaffMember, 'id' | 'ordersHandledToday'>) => {
      setState((prev) => ({
        ...prev,
        staff: [...prev.staff, { ...member, id: `staff-${Date.now()}`, ordersHandledToday: 0 }],
      }));
      pushToast('Staff added', `${member.name} assigned successfully.`, 'success');
    },
    [pushToast]
  );

  const toggleStaffActive = useCallback((staffId: string) => {
    setState((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, active: !s.active } : s)),
    }));
  }, []);

  const updateNotificationSettings = useCallback((patch: Partial<NotificationSettings>) => {
    setState((prev) => ({
      ...prev,
      notificationSettings: { ...prev.notificationSettings, ...patch },
    }));
  }, []);

  const sendBroadcastNotification = useCallback(
    (title: string, message: string, audience: NotificationItem['audience']) => {
      setState((prev) => ({
        ...prev,
        notifications: addNotification(prev, audience, title, message, 'promo'),
      }));
      pushToast('Announcement sent (Demo)', `Broadcast delivered in-app to ${audience}.`, 'success');
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(CREATE_INITIAL_STATE());
    pushToast('Demo reset', 'Sample orders, inventory, and rewards restored.', 'cobalt');
  }, [pushToast]);

  return (
    <MiraiContext.Provider
      value={{
        state,
        toasts,
        dismissToast,
        pushToast,
        setActiveRole,
        setBaristaLocation,
        selectCustomerLocation,
        updateCustomerProfile,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        placeOrder,
        updateOrderStatus,
        cancelAndRefundOrder,
        purchaseSubscriptionPlan,
        markNotificationsRead,
        addLocation,
        toggleLocationActive,
        updateLocation,
        addProduct,
        updateProduct,
        toggleProductAvailability,
        addIngredient,
        refillInventory,
        updateIngredientThreshold,
        addSubscriptionPlan,
        toggleSubscriptionPlan,
        updateLoyaltyRule,
        addStaff,
        toggleStaffActive,
        updateNotificationSettings,
        sendBroadcastNotification,
        resetDemoData,
      }}
    >
      {children}
    </MiraiContext.Provider>
  );
};

export function useMirai() {
  const ctx = useContext(MiraiContext);
  if (!ctx) throw new Error('useMirai must be used inside MiraiProvider');
  return ctx;
}
