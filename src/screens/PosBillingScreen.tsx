import { useMemo, useState } from 'react';
import { MenuThumbnail } from '../components/MenuThumbnail';
import { useOms } from '../context/OmsContext';
import { MenuCategory, MenuItem } from '../types/oms';

interface CartLine {
  item: MenuItem;
  qty: number;
  addonName?: string;
  addonPrice: number;
}

const CATEGORIES: ('All' | MenuCategory)[] = [
  'All',
  'Ice Cream',
  'Cold Coffee',
  'Pasta',
  'Cakes & Pastries',
  'Waffles & Brownies',
];

export function PosBillingScreen() {
  const {
    menuItems,
    outlets,
    selectedOutletId,
    settings,
    createPosOrder,
    setActiveModule,
  } = useOms();

  const [category, setCategory] = useState<'All' | MenuCategory>('All');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartLine[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'Card' | 'Cash'>('UPI');
  const [discountPercent, setDiscountPercent] = useState<number>(0);

  const posOutletId = selectedOutletId === 'all' ? outlets[0].id : selectedOutletId;

  const visibleMenu = useMemo(() => {
    return menuItems.filter((m) => {
      if (category !== 'All' && m.category !== category) return false;
      if (search.trim()) {
        return m.name.toLowerCase().includes(search.toLowerCase());
      }
      return true;
    });
  }, [menuItems, category, search]);

  const addToCart = (item: MenuItem) => {
    if (!item.available) return;
    setCart((prev) => {
      const idx = prev.findIndex((c) => c.item.id === item.id && !c.addonName);
      if (idx >= 0) {
        return prev.map((c, i) => (i === idx ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { item, qty: 1, addonPrice: 0 }];
    });
  };

  const updateQty = (index: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((line, i) => (i === index ? { ...line, qty: line.qty + delta } : line))
        .filter((line) => line.qty > 0)
    );
  };

  const attachAddon = (index: number, addonName: string, addonPrice: number) => {
    setCart((prev) =>
      prev.map((line, i) =>
        i === index
          ? line.addonName === addonName
            ? { ...line, addonName: undefined, addonPrice: 0 }
            : { ...line, addonName, addonPrice }
          : line
      )
    );
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, l) => sum + (l.item.price + l.addonPrice) * l.qty, 0),
    [cart]
  );
  const discountAmount = Math.round((subtotal * discountPercent) / 100);
  const taxable = Math.max(0, subtotal - discountAmount);
  const gstAmount = Math.round((taxable * settings.gstRatePercent) / 100);
  const grandTotal = taxable + gstAmount;

  const handleCheckout = () => {
    if (cart.length === 0) return;
    createPosOrder({
      outletId: posOutletId,
      channel: 'Walk-in POS',
      fulfillment: 'pickup',
      customerName: customerName.trim() || 'Walk-in Guest',
      customerPhone: customerPhone.trim() || undefined,
      items: cart.map((l) => ({
        menuItemId: l.item.id,
        name: l.addonName ? `${l.item.name} + ${l.addonName}` : l.item.name,
        qty: l.qty,
        unitPrice: l.item.price + l.addonPrice,
      })),
      total: grandTotal,
      paymentMethod,
    });
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setDiscountPercent(0);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
      {/* Left: Quick-Tap Menu Pad */}
      <section className="lg:col-span-7 flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container-low border border-light-outline-variant/50">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                  category === cat
                    ? 'bg-light-primary text-light-on-primary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Quick search..."
            className="px-gutter-md py-gutter-xs rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md w-44 focus:outline-none focus:ring-2 focus:ring-light-primary"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          {visibleMenu.map((item) => (
            <button
              key={item.id}
              type="button"
              disabled={!item.available}
              onClick={() => addToCart(item)}
              className={`text-left rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 p-gutter-md flex items-center gap-gutter-md transition-all ${
                item.available
                  ? 'hover:border-light-primary hover:shadow-sm cursor-pointer active:scale-[0.99]'
                  : 'opacity-50 cursor-not-allowed'
              }`}
            >
              <div className="w-16 h-16 rounded-md overflow-hidden shrink-0 bg-light-surface-container-low">
                <MenuThumbnail item={item} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-title text-title-md text-light-on-surface truncate">{item.name}</p>
                <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                  {item.category}
                </p>
                <p className="font-mono text-mono-md text-light-primary tabular-nums mt-1">
                  ₹{item.price}
                </p>
              </div>
              <span
                className="material-symbols-outlined text-title-lg text-light-primary shrink-0"
                aria-hidden="true"
              >
                add_circle
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Right: Current POS Ticket */}
      <aside className="lg:col-span-5 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm p-gutter-xl flex flex-col gap-gutter-lg sticky top-20">
        <div className="flex items-center justify-between border-b border-light-outline-variant/50 pb-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">Current Walk-in Bill</h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {outlets.find((o) => o.id === posOutletId)?.name}
            </p>
          </div>
          {cart.length > 0 && (
            <button
              type="button"
              onClick={() => setCart([])}
              className="font-label text-label-sm text-light-error hover:underline"
            >
              Clear Bill
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          <input
            type="text"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Guest Name (optional)"
            className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
          />
          <input
            type="tel"
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            placeholder="Phone for Scoop Points"
            className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-mono text-body-sm"
          />
        </div>

        {cart.length === 0 ? (
          <div className="py-10 text-center rounded-md bg-light-surface-container-low border border-dashed border-light-outline-variant flex flex-col items-center gap-2">
            <span className="material-symbols-outlined text-headline-lg text-light-outline" aria-hidden="true">
              point_of_sale
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Tap items on the left (Ice Cream, Coffee, Pasta, Cakes, Waffles)
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-md max-h-72 overflow-y-auto pr-1">
            {cart.map((line, idx) => (
              <div
                key={`${line.item.id}-${idx}`}
                className="rounded-md bg-light-surface-container-low p-gutter-md flex flex-col gap-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-label text-label-md text-light-on-surface truncate">
                      {line.item.name}
                    </p>
                    <p className="font-mono text-body-sm text-light-on-surface-variant tabular-nums">
                      ₹{line.item.price + line.addonPrice} each
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(idx, -1)}
                      className="w-7 h-7 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center font-bold"
                      aria-label="Decrease quantity"
                    >
                      −
                    </button>
                    <span className="font-mono text-mono-md w-5 text-center tabular-nums">
                      {line.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(idx, 1)}
                      className="w-7 h-7 rounded-full bg-light-surface-container-lowest border border-light-outline-variant flex items-center justify-center font-bold"
                      aria-label="Increase quantity"
                    >
                      +
                    </button>
                  </div>
                </div>
                {line.item.addons && line.item.addons.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {line.item.addons.map((ad) => {
                      const active = line.addonName === ad.name;
                      return (
                        <button
                          key={ad.name}
                          type="button"
                          onClick={() => attachAddon(idx, ad.name, ad.price)}
                          className={`px-2 py-0.5 rounded-full font-label text-label-sm border transition-colors ${
                            active
                              ? 'bg-light-secondary-container text-light-on-secondary-container border-light-secondary'
                              : 'bg-light-surface-container-lowest text-light-on-surface-variant border-light-outline-variant/60'
                          }`}
                        >
                          + {ad.name} (₹{ad.price})
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Discount & Payment */}
        <div className="flex flex-col gap-gutter-md border-t border-light-outline-variant/50 pt-gutter-md">
          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Promo / Store Discount
            </span>
            <div className="flex items-center gap-1">
              {[0, 15, 20].map((pct) => (
                <button
                  key={pct}
                  type="button"
                  onClick={() => setDiscountPercent(pct)}
                  className={`px-2.5 py-1 rounded-sm font-label text-label-sm border ${
                    discountPercent === pct
                      ? 'bg-light-primary text-light-on-primary border-light-primary'
                      : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                  }`}
                >
                  {pct === 0 ? 'None' : pct === 20 ? 'SCOOP20' : 'BREW15'}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Payment Mode
            </span>
            <div className="flex items-center gap-1">
              {(['UPI', 'Card', 'Cash'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setPaymentMethod(mode)}
                  className={`px-3 py-1 rounded-sm font-label text-label-sm border ${
                    paymentMethod === mode
                      ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                      : 'bg-light-surface-container-low text-light-on-surface border-light-outline-variant'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1 text-body-md pt-1">
            <div className="flex justify-between text-light-on-surface-variant">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums">₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-success">
                <span>Discount ({discountPercent}%)</span>
                <span className="font-mono tabular-nums">-₹{discountAmount.toLocaleString('en-IN')}</span>
              </div>
            )}
            <div className="flex justify-between text-light-on-surface-variant">
              <span>GST ({settings.gstRatePercent}%)</span>
              <span className="font-mono tabular-nums">₹{gstAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between font-display text-headline-md text-light-on-surface pt-2 border-t border-light-outline-variant/40">
              <span>Grand Total</span>
              <span className="tabular-nums">₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={cart.length === 0}
            onClick={handleCheckout}
            className="w-full py-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-40 transition-colors"
          >
            Complete &amp; Send to Kitchen
          </button>

          <button
            type="button"
            onClick={() => setActiveModule('orders')}
            className="text-center font-label text-label-sm text-light-secondary hover:underline"
          >
            View Live Kitchen Display →
          </button>
        </div>
      </aside>
    </div>
  );
}
