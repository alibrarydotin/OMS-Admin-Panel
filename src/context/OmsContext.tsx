import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BULK_INQUIRIES,
  INITIAL_BULK_PACKAGES,
  INITIAL_CAMPAIGNS,
  INITIAL_CUSTOMERS,
  INITIAL_INGREDIENTS,
  INITIAL_LOVED_COMBOS,
  INITIAL_MENU_ITEMS,
  INITIAL_MOST_LOVED,
  INITIAL_ORDERS,
  INITIAL_ORGANIZED_EVENTS,
  INITIAL_OUTLETS,
  INITIAL_REVIEWS,
  INITIAL_SERVICE_AREAS,
  INITIAL_SETTINGS,
  INITIAL_STAFF,
} from '../data/seedData';
import {
  BulkInquiry,
  BulkPackage,
  Campaign,
  Customer,
  CustomerReview,
  FulfillmentMode,
  Ingredient,
  LovedCombo,
  LovedProductRank,
  MenuItem,
  ModuleId,
  Order,
  OrderChannel,
  OrderItem,
  OrderStatus,
  OrganizedEvent,
  Outlet,
  ServiceArea,
  StaffMember,
  StoreSettings,
} from '../types/oms';

interface PersistedData {
  outlets: Outlet[];
  serviceAreas: ServiceArea[];
  menuItems: MenuItem[];
  orders: Order[];
  ingredients: Ingredient[];
  customers: Customer[];
  campaigns: Campaign[];
  bulkPackages: BulkPackage[];
  bulkInquiries: BulkInquiry[];
  organizedEvents: OrganizedEvent[];
  mostLoved: LovedProductRank[];
  lovedCombos: LovedCombo[];
  reviews: CustomerReview[];
  staff: StaffMember[];
  settings: StoreSettings;
  nextOrderSeq: number;
}

const STORAGE_KEY = 'oms_admin_state_v2';

function loadInitialData(): PersistedData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedData>;
      if (parsed.outlets && parsed.menuItems && parsed.orders) {
        return {
          outlets: parsed.outlets,
          serviceAreas: parsed.serviceAreas ?? INITIAL_SERVICE_AREAS,
          menuItems: parsed.menuItems,
          orders: parsed.orders,
          ingredients: parsed.ingredients ?? INITIAL_INGREDIENTS,
          customers: parsed.customers ?? INITIAL_CUSTOMERS,
          campaigns: parsed.campaigns ?? INITIAL_CAMPAIGNS,
          bulkPackages: parsed.bulkPackages ?? INITIAL_BULK_PACKAGES,
          bulkInquiries: parsed.bulkInquiries ?? INITIAL_BULK_INQUIRIES,
          organizedEvents: parsed.organizedEvents ?? INITIAL_ORGANIZED_EVENTS,
          mostLoved: parsed.mostLoved ?? INITIAL_MOST_LOVED,
          lovedCombos: parsed.lovedCombos ?? INITIAL_LOVED_COMBOS,
          reviews: parsed.reviews ?? INITIAL_REVIEWS,
          staff: parsed.staff ?? INITIAL_STAFF,
          settings: parsed.settings ?? INITIAL_SETTINGS,
          nextOrderSeq: parsed.nextOrderSeq ?? 4822,
        };
      }
    }
  } catch {
    // fallback to defaults
  }
  return {
    outlets: INITIAL_OUTLETS,
    serviceAreas: INITIAL_SERVICE_AREAS,
    menuItems: INITIAL_MENU_ITEMS,
    orders: INITIAL_ORDERS,
    ingredients: INITIAL_INGREDIENTS,
    customers: INITIAL_CUSTOMERS,
    campaigns: INITIAL_CAMPAIGNS,
    bulkPackages: INITIAL_BULK_PACKAGES,
    bulkInquiries: INITIAL_BULK_INQUIRIES,
    organizedEvents: INITIAL_ORGANIZED_EVENTS,
    mostLoved: INITIAL_MOST_LOVED,
    lovedCombos: INITIAL_LOVED_COMBOS,
    reviews: INITIAL_REVIEWS,
    staff: INITIAL_STAFF,
    settings: INITIAL_SETTINGS,
    nextOrderSeq: 4822,
  };
}

interface OmsContextValue {
  activeModule: ModuleId;
  setActiveModule: (module: ModuleId) => void;
  selectedOutletId: string;
  setSelectedOutletId: (id: string) => void;
  outlets: Outlet[];
  activeOutlet: Outlet | null;
  serviceAreas: ServiceArea[];
  menuItems: MenuItem[];
  orders: Order[];
  ingredients: Ingredient[];
  customers: Customer[];
  campaigns: Campaign[];
  bulkPackages: BulkPackage[];
  bulkInquiries: BulkInquiry[];
  organizedEvents: OrganizedEvent[];
  mostLoved: LovedProductRank[];
  lovedCombos: LovedCombo[];
  reviews: CustomerReview[];
  staff: StaffMember[];
  settings: StoreSettings;
  pendingKitchenCount: number;
  pendingBulkCount: number;
  lowStockCount: number;
  isCampaignModalOpen: boolean;
  setIsCampaignModalOpen: (open: boolean) => void;
  selectedOrderId: string | null;
  setSelectedOrderId: (id: string | null) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  advanceOrderStatus: (orderId: string, targetStatus?: OrderStatus) => void;
  createPosOrder: (payload: {
    outletId: string;
    channel: OrderChannel;
    fulfillment?: FulfillmentMode;
    customerName: string;
    customerPhone?: string;
    items: OrderItem[];
    total: number;
    paymentMethod: 'UPI' | 'Card' | 'Cash' | 'Online Paid';
  }) => Order;
  toggleMenuItemAvailability: (id: string) => void;
  toggleMenuItemBestSeller: (id: string) => void;
  updateMenuItem: (item: MenuItem) => void;
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  restockIngredient: (id: string, addedQty: number) => void;
  createCampaign: (campaign: Omit<Campaign, 'id' | 'sentCount' | 'redemptions' | 'revenueGenerated'>) => void;
  toggleCampaignStatus: (id: string) => void;
  adjustCustomerPoints: (id: string, delta: number) => void;
  toggleBranchOrdering: (outletId: string) => void;
  toggleServiceArea: (areaId: string) => void;
  updateBulkPackagePrice: (id: string, price: number) => void;
  toggleBulkPackageActive: (id: string) => void;
  updateBulkInquiryStatus: (id: string, status: BulkInquiry['status'], quote?: number) => void;
  addBulkInquiry: (inquiry: Omit<BulkInquiry, 'id' | 'createdAt' | 'status'>) => void;
  toggleEventPublished: (id: string) => void;
  addOrganizedEvent: (evt: Omit<OrganizedEvent, 'id' | 'published'>) => void;
  updateLovedOrderCount: (itemId: string, ordersThisMonth: number) => void;
  toggleComboActive: (comboId: string) => void;
  toggleReviewApproved: (reviewId: string) => void;
  toggleReviewFeatured: (reviewId: string) => void;
  replyToReview: (reviewId: string, reply: string) => void;
  updateStaffRole: (staffId: string, role: StaffMember['role']) => void;
  toggleStaffActive: (staffId: string) => void;
  updateSettings: (next: StoreSettings) => void;
  resetDemoData: () => void;
}

const OmsContext = createContext<OmsContextValue | null>(null);

const STATUS_FLOW: Record<OrderStatus, OrderStatus> = {
  Queued: 'Preparing',
  Preparing: 'Ready',
  Ready: 'Delivering',
  Delivering: 'Completed',
  Completed: 'Completed',
};

export function OmsProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PersistedData>(loadInitialData);
  const [activeModule, setActiveModule] = useState<ModuleId>('overview');
  const [selectedOutletId, setSelectedOutletId] = useState<string>('outlet-01');
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // ignore quota errors
    }
  }, [data]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(t);
  }, [toastMessage]);

  const activeOutlet = useMemo(() => {
    if (selectedOutletId === 'all') return null;
    return data.outlets.find((o) => o.id === selectedOutletId) ?? data.outlets[0];
  }, [data.outlets, selectedOutletId]);

  const pendingKitchenCount = useMemo(() => {
    const baseQueueOffset = selectedOutletId === 'outlet-01' ? 9 : selectedOutletId === 'all' ? 14 : 4;
    const activeOrdersInQueue = data.orders.filter(
      (o) =>
        (selectedOutletId === 'all' || o.outletId === selectedOutletId) &&
        (o.status === 'Queued' || o.status === 'Preparing' || o.status === 'Ready')
    ).length;
    return baseQueueOffset + activeOrdersInQueue;
  }, [data.orders, selectedOutletId]);

  const pendingBulkCount = useMemo(
    () => data.bulkInquiries.filter((b) => b.status === 'New Inquiry' || b.status === 'Quoted').length,
    [data.bulkInquiries]
  );

  const lowStockCount = useMemo(
    () => data.ingredients.filter((i) => i.stockQty < i.reorderLevel).length,
    [data.ingredients]
  );

  const advanceOrderStatus = (orderId: string, targetStatus?: OrderStatus) => {
    setData((prev) => ({
      ...prev,
      orders: prev.orders.map((o) =>
        o.id === orderId ? { ...o, status: targetStatus ?? STATUS_FLOW[o.status] } : o
      ),
    }));
    showToast(`Order ${orderId} status updated`);
  };

  const createPosOrder: OmsContextValue['createPosOrder'] = (payload) => {
    const newId = `#OMS-${data.nextOrderSeq}`;
    const summary = payload.items.map((it) => (it.qty > 1 ? `${it.name} (${it.qty})` : it.name)).join(', ');
    const newOrder: Order = {
      id: newId,
      outletId: payload.outletId,
      channel: payload.channel,
      fulfillment: payload.fulfillment ?? 'pickup',
      customerName: payload.customerName || 'Walk-in Guest',
      customerPhone: payload.customerPhone,
      itemsSummary: summary,
      items: payload.items,
      total: payload.total,
      status: 'Preparing',
      createdAt: 'Just now',
      prepMinutesElapsed: 1,
      paymentMethod: payload.paymentMethod,
    };

    setData((prev) => ({
      ...prev,
      nextOrderSeq: prev.nextOrderSeq + 1,
      orders: [newOrder, ...prev.orders],
      outlets: prev.outlets.map((o) => {
        if (o.id !== payload.outletId) return o;
        const nextChannelSplit = { ...o.channelSplit };
        if (payload.channel === 'Android App') nextChannelSplit.app += 1;
        else if (payload.channel === 'Website') nextChannelSplit.web += 1;
        else nextChannelSplit.pos += 1;
        const nextWeekly = o.weeklyRevenue.map((w, idx) =>
          idx === o.weeklyRevenue.length - 1
            ? { ...w, revenue: w.revenue + payload.total, orders: w.orders + 1 }
            : w
        );
        return {
          ...o,
          baseSales: o.baseSales + payload.total,
          baseOrders: o.baseOrders + 1,
          channelSplit: nextChannelSplit,
          weeklyRevenue: nextWeekly,
        };
      }),
    }));
    showToast(`Created ${newId} (₹${payload.total.toLocaleString('en-IN')}) & sent to kitchen`);
    return newOrder;
  };

  const toggleMenuItemAvailability = (id: string) => {
    setData((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((m) => (m.id === id ? { ...m, available: !m.available } : m)),
    }));
    showToast('Menu availability updated');
  };

  const toggleMenuItemBestSeller = (id: string) => {
    setData((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((m) => (m.id === id ? { ...m, popular: !m.popular } : m)),
    }));
    showToast('Home Page Best Seller spotlight updated');
  };

  const updateMenuItem = (item: MenuItem) => {
    setData((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((m) => (m.id === item.id ? item : m)),
    }));
    showToast(`Saved changes to ${item.name}`);
  };

  const addMenuItem = (item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: `menu-${Date.now()}`,
    };
    setData((prev) => ({
      ...prev,
      menuItems: [newItem, ...prev.menuItems],
    }));
    showToast(`Added ${item.name} to menu catalog`);
  };

  const restockIngredient = (id: string, addedQty: number) => {
    setData((prev) => ({
      ...prev,
      ingredients: prev.ingredients.map((ing) =>
        ing.id === id
          ? {
              ...ing,
              stockQty: Number((ing.stockQty + addedQty).toFixed(1)),
              lastRestocked: 'Just now',
            }
          : ing
      ),
    }));
    showToast(`Restocked +${addedQty} units`);
  };

  const createCampaign: OmsContextValue['createCampaign'] = (camp) => {
    const created: Campaign = {
      ...camp,
      id: `camp-${Date.now()}`,
      sentCount: camp.status === 'Active' ? 420 : 0,
      redemptions: 0,
      revenueGenerated: 0,
    };
    setData((prev) => ({
      ...prev,
      campaigns: [created, ...prev.campaigns],
    }));
    showToast(`Campaign "${camp.title}" launched`);
  };

  const toggleCampaignStatus = (id: string) => {
    setData((prev) => ({
      ...prev,
      campaigns: prev.campaigns.map((c) =>
        c.id === id ? { ...c, status: c.status === 'Active' ? 'Paused' : 'Active' } : c
      ),
    }));
    showToast('Campaign status updated');
  };

  const adjustCustomerPoints = (id: string, delta: number) => {
    setData((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === id ? { ...c, points: Math.max(0, c.points + delta) } : c
      ),
    }));
    showToast(delta >= 0 ? `Awarded +${delta} Scoop Points` : `Redeemed ${Math.abs(delta)} Scoop Points`);
  };

  const toggleBranchOrdering = (outletId: string) => {
    setData((prev) => ({
      ...prev,
      outlets: prev.outlets.map((o) =>
        o.id === outletId ? { ...o, onlineOrderingOpen: !o.onlineOrderingOpen } : o
      ),
    }));
    showToast('Branch online ordering state updated');
  };

  const toggleServiceArea = (areaId: string) => {
    setData((prev) => ({
      ...prev,
      serviceAreas: prev.serviceAreas.map((a) =>
        a.id === areaId ? { ...a, active: !a.active } : a
      ),
    }));
    showToast('Delivery zone status updated');
  };

  const updateBulkPackagePrice = (id: string, price: number) => {
    setData((prev) => ({
      ...prev,
      bulkPackages: prev.bulkPackages.map((b) =>
        b.id === id ? { ...b, startingPrice: Math.max(500, price) } : b
      ),
    }));
    showToast('Bulk package pricing saved');
  };

  const toggleBulkPackageActive = (id: string) => {
    setData((prev) => ({
      ...prev,
      bulkPackages: prev.bulkPackages.map((b) => (b.id === id ? { ...b, active: !b.active } : b)),
    }));
    showToast('Bulk package visibility updated');
  };

  const updateBulkInquiryStatus = (id: string, status: BulkInquiry['status'], quote?: number) => {
    setData((prev) => ({
      ...prev,
      bulkInquiries: prev.bulkInquiries.map((inq) =>
        inq.id === id
          ? {
              ...inq,
              status,
              estimatedQuote: quote !== undefined ? quote : inq.estimatedQuote,
            }
          : inq
      ),
    }));
    showToast(`Bulk inquiry ${id} marked as ${status}`);
  };

  const addBulkInquiry: OmsContextValue['addBulkInquiry'] = (inquiry) => {
    const created: BulkInquiry = {
      ...inquiry,
      id: `BLK-${Math.floor(905 + Math.random() * 90)}`,
      status: 'New Inquiry',
      createdAt: 'Just now',
    };
    setData((prev) => ({
      ...prev,
      bulkInquiries: [created, ...prev.bulkInquiries],
    }));
    showToast(`Logged new bulk inquiry ${created.id}`);
  };

  const toggleEventPublished = (id: string) => {
    setData((prev) => ({
      ...prev,
      organizedEvents: prev.organizedEvents.map((e) =>
        e.id === id ? { ...e, published: !e.published } : e
      ),
    }));
    showToast('Events gallery visibility updated');
  };

  const addOrganizedEvent: OmsContextValue['addOrganizedEvent'] = (evt) => {
    const created: OrganizedEvent = {
      ...evt,
      id: `evt-${Date.now()}`,
      published: true,
    };
    setData((prev) => ({
      ...prev,
      organizedEvents: [created, ...prev.organizedEvents],
    }));
    showToast(`Added "${evt.title}" to Events Gallery`);
  };

  const updateLovedOrderCount = (itemId: string, ordersThisMonth: number) => {
    setData((prev) => ({
      ...prev,
      mostLoved: prev.mostLoved.map((m) =>
        m.itemId === itemId ? { ...m, ordersThisMonth: Math.max(0, ordersThisMonth) } : m
      ),
    }));
    showToast('Top Picks leaderboard stats updated');
  };

  const toggleComboActive = (comboId: string) => {
    setData((prev) => ({
      ...prev,
      lovedCombos: prev.lovedCombos.map((c) =>
        c.id === comboId ? { ...c, active: !c.active } : c
      ),
    }));
    showToast('Guest Combo visibility updated');
  };

  const toggleReviewApproved = (reviewId: string) => {
    setData((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) =>
        r.id === reviewId ? { ...r, approved: !r.approved } : r
      ),
    }));
    showToast('Review moderation status updated');
  };

  const toggleReviewFeatured = (reviewId: string) => {
    setData((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) =>
        r.id === reviewId ? { ...r, featured: !r.featured } : r
      ),
    }));
    showToast('Featured storefront spotlight updated');
  };

  const replyToReview = (reviewId: string, reply: string) => {
    setData((prev) => ({
      ...prev,
      reviews: prev.reviews.map((r) =>
        r.id === reviewId ? { ...r, ownerReply: reply.trim() } : r
      ),
    }));
    showToast('Published owner reply to guest review');
  };

  const updateStaffRole = (staffId: string, role: StaffMember['role']) => {
    setData((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, role } : s)),
    }));
    showToast('Staff role permissions updated');
  };

  const toggleStaffActive = (staffId: string) => {
    setData((prev) => ({
      ...prev,
      staff: prev.staff.map((s) => (s.id === staffId ? { ...s, active: !s.active } : s)),
    }));
    showToast('Staff access updated');
  };

  const updateSettings = (next: StoreSettings) => {
    setData((prev) => ({
      ...prev,
      settings: next,
    }));
    showToast('Store & storefront settings saved');
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setData({
      outlets: INITIAL_OUTLETS,
      serviceAreas: INITIAL_SERVICE_AREAS,
      menuItems: INITIAL_MENU_ITEMS,
      orders: INITIAL_ORDERS,
      ingredients: INITIAL_INGREDIENTS,
      customers: INITIAL_CUSTOMERS,
      campaigns: INITIAL_CAMPAIGNS,
      bulkPackages: INITIAL_BULK_PACKAGES,
      bulkInquiries: INITIAL_BULK_INQUIRIES,
      organizedEvents: INITIAL_ORGANIZED_EVENTS,
      mostLoved: INITIAL_MOST_LOVED,
      lovedCombos: INITIAL_LOVED_COMBOS,
      reviews: INITIAL_REVIEWS,
      staff: INITIAL_STAFF,
      settings: INITIAL_SETTINGS,
      nextOrderSeq: 4822,
    });
    setSelectedOutletId('outlet-01');
    showToast('Demo data restored to storefront baseline');
  };

  return (
    <OmsContext.Provider
      value={{
        activeModule,
        setActiveModule,
        selectedOutletId,
        setSelectedOutletId,
        outlets: data.outlets,
        activeOutlet,
        serviceAreas: data.serviceAreas,
        menuItems: data.menuItems,
        orders: data.orders,
        ingredients: data.ingredients,
        customers: data.customers,
        campaigns: data.campaigns,
        bulkPackages: data.bulkPackages,
        bulkInquiries: data.bulkInquiries,
        organizedEvents: data.organizedEvents,
        mostLoved: data.mostLoved,
        lovedCombos: data.lovedCombos,
        reviews: data.reviews,
        staff: data.staff,
        settings: data.settings,
        pendingKitchenCount,
        pendingBulkCount,
        lowStockCount,
        isCampaignModalOpen,
        setIsCampaignModalOpen,
        selectedOrderId,
        setSelectedOrderId,
        toastMessage,
        showToast,
        advanceOrderStatus,
        createPosOrder,
        toggleMenuItemAvailability,
        toggleMenuItemBestSeller,
        updateMenuItem,
        addMenuItem,
        restockIngredient,
        createCampaign,
        toggleCampaignStatus,
        adjustCustomerPoints,
        toggleBranchOrdering,
        toggleServiceArea,
        updateBulkPackagePrice,
        toggleBulkPackageActive,
        updateBulkInquiryStatus,
        addBulkInquiry,
        toggleEventPublished,
        addOrganizedEvent,
        updateLovedOrderCount,
        toggleComboActive,
        toggleReviewApproved,
        toggleReviewFeatured,
        replyToReview,
        updateStaffRole,
        toggleStaffActive,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </OmsContext.Provider>
  );
}

export function useOms() {
  const ctx = useContext(OmsContext);
  if (!ctx) throw new Error('useOms must be used within OmsProvider');
  return ctx;
}
