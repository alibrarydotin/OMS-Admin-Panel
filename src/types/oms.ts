export type ModuleId =
  | 'overview'
  | 'orders'
  | 'products'
  | 'pos'
  | 'bulk-events'
  | 'top-picks-reviews'
  | 'customers'
  | 'inventory'
  | 'marketing'
  | 'reports'
  | 'branches'
  | 'settings';

export type OrderChannel = 'Android App' | 'Website' | 'Walk-in POS';

export type OrderStatus = 'Queued' | 'Preparing' | 'Ready' | 'Delivering' | 'Completed';

export type FulfillmentMode = 'delivery' | 'pickup';

export type MenuCategory =
  | 'Ice Cream'
  | 'Cold Coffee'
  | 'Pasta'
  | 'Cakes & Pastries'
  | 'Waffles & Brownies';

export type DietaryTag = 'Pure Veg' | 'Eggless' | 'Nut-Free' | 'Vegan';

export interface Outlet {
  id: string;
  code: string;
  name: string;
  address: string;
  manager: string;
  phone: string;
  hours: string;
  coordinates?: { lat: number; lng: number };
  mapsUrl?: string;
  onlineOrderingOpen: boolean;
  staffOnDuty: number;
  dailyTarget: number;
  baseSales: number;
  baseOrders: number;
  channelSplit: {
    app: number;
    web: number;
    pos: number;
  };
  avgPrepMins: number;
  weeklyRevenue: { day: string; revenue: number; orders: number }[];
}

export interface ServiceArea {
  id: string;
  name: string;
  active: boolean;
  deliveryEtaMins: number;
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  qty: number;
  unitPrice: number;
  notes?: string;
}

export interface Order {
  id: string;
  outletId: string;
  channel: OrderChannel;
  fulfillment: FulfillmentMode;
  customerName: string;
  customerPhone?: string;
  address?: string;
  itemsSummary: string;
  items: OrderItem[];
  promoCode?: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  prepMinutesElapsed: number;
  paymentMethod: 'UPI' | 'Card' | 'Cash' | 'Online Paid';
}

export interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  price: number;
  unitLabel: string;
  description: string;
  image?: string;
  artworkColor?: { from: string; to: string; accent: string; note: string };
  dietary: DietaryTag[];
  available: boolean;
  prepMins: number;
  popular: boolean;
  addons?: { name: string; price: number }[];
}

export interface Ingredient {
  id: string;
  name: string;
  category: string;
  stockQty: number;
  unit: string;
  reorderLevel: number;
  supplier: string;
  lastRestocked: string;
  usedIn: string[];
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  locality: string;
  tier: 'Gold Scoop' | 'Silver Cone' | 'Regular';
  points: number;
  visits: number;
  lifetimeSpend: number;
  favoriteItem: string;
  lastVisit: string;
}

export interface Campaign {
  id: string;
  title: string;
  channel: 'WhatsApp' | 'App Push' | 'Email & SMS';
  audience: string;
  offerCode: string;
  discountText: string;
  minSubtotal?: number;
  categoryScope?: string;
  status: 'Active' | 'Scheduled' | 'Paused';
  sentCount: number;
  redemptions: number;
  revenueGenerated: number;
  scheduledDate: string;
}

export interface BulkPackage {
  id: string;
  title: string;
  audience: string;
  savingsBadge: string;
  startingPrice: number;
  includes: string[];
  active: boolean;
}

export interface BulkInquiry {
  id: string;
  contactName: string;
  contactPhone: string;
  eventType: string;
  guestTier: string;
  eventDate: string;
  venue: string;
  menuMix: string[];
  notes: string;
  estimatedQuote: number;
  status: 'New Inquiry' | 'Quoted' | 'Confirmed' | 'Completed';
  createdAt: string;
}

export interface OrganizedEvent {
  id: string;
  title: string;
  subtitle: string;
  venue: string;
  guestCount: string;
  setupHighlights: string;
  image: string;
  categoryTag: string;
  published: boolean;
}

export interface LovedProductRank {
  rank: number;
  itemId: string;
  crownTitle: string;
  ordersThisMonth: number;
  reorderRate: string;
  rating: string;
  whyCustomersLoveIt: string;
  bestPairNote: string;
  popularityTag: string;
}

export interface LovedCombo {
  id: string;
  title: string;
  subtitle: string;
  itemIds: string[];
  comboTag: string;
  active: boolean;
}

export type ReviewTopic =
  | 'Ice Cream & Waffles'
  | 'Pasta & Cold Coffee'
  | 'Events & Bulk Orders'
  | 'Cakes & Gifting';

export interface CustomerReview {
  id: string;
  customerName: string;
  locality: string;
  occasionOrOrder: string;
  topic: ReviewTopic;
  rating: 5 | 4;
  quote: string;
  visitDate: string;
  featured: boolean;
  approved: boolean;
  ownerReply?: string;
}

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: 'Store Owner' | 'Outlet Manager' | 'Kitchen Lead' | 'POS Cashier';
  outletName: string;
  active: boolean;
}

export interface StoreSettings {
  gstRatePercent: number;
  kdsAlertMinutes: number;
  autoPrintPosReceipt: boolean;
  loyaltyPointsPer100: number;
  packagingFeeInr: number;
  heroHeadline: string;
  heroBannerActive: boolean;
  receiptFooter: string;
}
