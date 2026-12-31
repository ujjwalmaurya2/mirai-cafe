export type UserRole = 'customer' | 'barista' | 'admin';

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled';

export type PaymentStatus = 'paid' | 'pending' | 'failed' | 'refunded';

export type ProductCategory = 'chilled' | 'hot' | 'bakes';

export interface CustomisationOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface RecipeItem {
  ingredientId: string;
  quantity: number;
}

export interface Product {
  id: string;
  name: string;
  category: ProductCategory;
  description: string;
  price: number;
  volume?: string;
  image: string;
  featured?: boolean;
  bestseller?: boolean;
  tags?: string[];
  available: boolean;
  unavailableLocationIds?: string[];
  hasSizeOption?: boolean;
  hasMilkOption?: boolean;
  hasSugarOption?: boolean;
  hasExtraShot?: boolean;
  recipe: RecipeItem[];
}

export interface AddOn {
  id: string;
  name: string;
  price: number;
  available: boolean;
}

export interface Location {
  id: string;
  name: string;
  building: string;
  floor: string;
  hours: string;
  active: boolean;
  assignedStaffIds: string[];
  capacityPerHour: number;
}

export interface Ingredient {
  id: string;
  name: string;
  unit: 'g' | 'ml' | 'pcs' | 'shots';
  minThreshold: number;
  costPerUnit: number;
}

export interface LocationInventoryItem {
  ingredientId: string;
  locationId: string;
  openingStock: number;
  consumed: number;
  refilled: number;
  remaining: number;
}

export interface InventoryLog {
  id: string;
  timestamp: string;
  locationId: string;
  ingredientId: string;
  delta: number; // negative for consumption, positive for refill/restoration
  reason: 'order_completed' | 'order_cancelled_restore' | 'refill' | 'manual_adjustment';
  orderNumber?: string;
  note: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: 'Head Barista' | 'Barista' | 'Shift Lead';
  locationId: string;
  email: string;
  active: boolean;
  ordersHandledToday: number;
}

export interface CartCustomisation {
  size: 'Regular' | 'Large';
  milk: 'Full Cream' | 'Toned' | 'Oat Milk' | 'Almond Milk' | 'None';
  sugar: 'No Sugar' | 'Less Sugar' | 'Regular' | 'Extra Sweet';
  extraShots: number;
  addOnIds: string[];
  notes?: string;
}

export interface CartItem {
  cartItemId: string;
  productId: string;
  productName: string;
  productImage: string;
  unitBasePrice: number;
  unitFinalPrice: number;
  quantity: number;
  customisation: CartCustomisation;
  addOnLabels: string[];
}

export interface Order {
  id: string;
  orderNumber: string;
  locationId: string;
  customerId: string;
  customerName: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  discountLabel?: string;
  totalAmount: number;
  scheduleType: 'now' | 'later';
  scheduledPickupTime: string; // e.g., "ASAP (~6 mins)" or "04:30 PM"
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: 'Demo UPI' | 'Demo Card' | 'Subscription Pass' | 'Loyalty Free Drink';
  usedSubscriptionCredit: boolean;
  usedLoyaltyReward: boolean;
  inventoryDeducted: boolean;
  rewardCounted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  drinksCount: number;
  regularPrice: number;
  price: number;
  validityDays: number;
  description: string;
  active: boolean;
  perks: string[];
}

export interface CustomerSubscription {
  id: string;
  planId: string;
  planName: string;
  totalDrinks: number;
  consumedDrinks: number;
  remainingDrinks: number;
  validUntil: string;
  status: 'active' | 'expired' | 'exhausted';
  purchasedAt: string;
}

export interface LoyaltyRule {
  id: string;
  name: string;
  requiredPurchases: number;
  rewardQuantity: number;
  applicableCategories: ProductCategory[];
  validUntil: string;
  active: boolean;
  description: string;
}

export interface RewardRedemptionRecord {
  id: string;
  customerId: string;
  customerName: string;
  orderNumber: string;
  rewardName: string;
  locationId: string;
  redeemedAt: string;
}

export interface CustomerProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  assignedLocationId: string;
  locationSelected: boolean;
  loyaltyStamps: number; // 0..requiredPurchases
  loyaltyRewardsAvailable: number;
  totalLifetimeOrders: number;
  savedPreferences: {
    milk: CartCustomisation['milk'];
    sugar: CartCustomisation['sugar'];
    favouriteDrinkId: string;
  };
  subscription: CustomerSubscription | null;
}

export interface NotificationItem {
  id: string;
  audience: 'customer' | 'barista' | 'admin' | 'all';
  locationId?: string;
  title: string;
  message: string;
  type: 'order' | 'loyalty' | 'subscription' | 'inventory' | 'promo' | 'system';
  read: boolean;
  createdAt: string;
}

export interface NotificationSettings {
  orderUpdates: boolean;
  subscriptionAlerts: boolean;
  lowStockAlerts: boolean;
  promoAnnouncements: boolean;
  broadcastMessage: string;
}

export interface AppState {
  activeRole: UserRole;
  activeBaristaLocationId: string;
  customer: CustomerProfile;
  locations: Location[];
  products: Product[];
  addOns: AddOn[];
  ingredients: Ingredient[];
  inventory: LocationInventoryItem[];
  inventoryLogs: InventoryLog[];
  staff: StaffMember[];
  orders: Order[];
  cart: CartItem[];
  subscriptionPlans: SubscriptionPlan[];
  loyaltyRules: LoyaltyRule[];
  redemptions: RewardRedemptionRecord[];
  notifications: NotificationItem[];
  notificationSettings: NotificationSettings;
}
