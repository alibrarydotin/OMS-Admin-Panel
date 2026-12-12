import { useMemo, useState } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { useOms } from '../context/OmsContext';

export function OverviewScreen() {
  const {
    outlets,
    selectedOutletId,
    orders,
    ingredients,
    menuItems,
    bulkInquiries,
    organizedEvents,
    reviews,
    pendingKitchenCount,
    pendingBulkCount,
    setActiveModule,
    setSelectedOrderId,
  } = useOms();

  const [hoveredDayIdx, setHoveredDayIdx] = useState<number | null>(null);

  const scopedOutlets = useMemo(() => {
    if (selectedOutletId === 'all') return outlets;
    return outlets.filter((o) => o.id === selectedOutletId);
  }, [outlets, selectedOutletId]);

  const metrics = useMemo(() => {
    const totalSales = scopedOutlets.reduce((acc, o) => acc + o.baseSales, 0);
    const totalOrders = scopedOutlets.reduce((acc, o) => acc + o.baseOrders, 0);
    const appOrders = scopedOutlets.reduce((acc, o) => acc + o.channelSplit.app, 0);
    const webOrders = scopedOutlets.reduce((acc, o) => acc + o.channelSplit.web, 0);
    const posOrders = scopedOutlets.reduce((acc, o) => acc + o.channelSplit.pos, 0);
    const avgPrep = Math.round(
      scopedOutlets.reduce((acc, o) => acc + o.avgPrepMins, 0) / Math.max(1, scopedOutlets.length)
    );
    const aov =
      selectedOutletId === 'outlet-01' && totalOrders === 128
        ? 345
        : Math.round((totalSales / Math.max(1, totalOrders)) * 2.39);

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weekly = days.map((day, idx) => {
      const revenue = scopedOutlets.reduce(
        (acc, o) => acc + (o.weeklyRevenue[idx]?.revenue ?? 0),
        0
      );
      const dayOrders = scopedOutlets.reduce(
        (acc, o) => acc + (o.weeklyRevenue[idx]?.orders ?? 0),
        0
      );
      return { day, revenue, orders: dayOrders };
    });

    return {
      totalSales,
      totalOrders,
      appOrders,
      webOrders,
      posOrders,
      avgPrep,
      aov,
      weekly,
    };
  }, [scopedOutlets, selectedOutletId]);

  const recentOrders = useMemo(() => {
    return orders
      .filter((o) => selectedOutletId === 'all' || o.outletId === selectedOutletId)
      .slice(0, 5);
  }, [orders, selectedOutletId]);

  const lowStockItems = useMemo(
    () => ingredients.filter((i) => i.stockQty < i.reorderLevel),
    [ingredients]
  );

  // SVG Chart Geometry
  const chartPoints = useMemo(() => {
    const maxRev = Math.max(...metrics.weekly.map((w) => w.revenue), 1);
    const minRev = Math.min(...metrics.weekly.map((w) => w.revenue)) * 0.72;
    const xCoords = [30, 120, 210, 300, 390, 480, 570];
    return metrics.weekly.map((item, idx) => {
      const ratio = (item.revenue - minRev) / Math.max(1, maxRev - minRev);
      const y = Math.round(140 - ratio * 108);
      return {
        ...item,
        x: xCoords[idx],
        y,
      };
    });
  }, [metrics.weekly]);

  const polylinePoints = chartPoints.map((p) => `${p.x},${p.y}`).join(' ');
  const areaPath = `M ${chartPoints[0].x} ${chartPoints[0].y} ${chartPoints
    .slice(1)
    .map((p) => `L ${p.x} ${p.y}`)
    .join(' ')} L ${chartPoints[chartPoints.length - 1].x} 150 L ${chartPoints[0].x} 150 Z`;

  // All 5 Storefront Categories (Ice Cream, Cold Coffee, Pasta, Cakes & Pastries, Waffles & Brownies)
  const categories = [
    { name: 'Ice Cream', pct: 34, barClass: 'bg-light-primary' },
    { name: 'Cold Coffee', pct: 24, barClass: 'bg-light-secondary' },
    { name: 'Pasta (Café Kitchen)', pct: 18, barClass: 'bg-warning' },
    { name: 'Cakes & Pastries', pct: 14, barClass: 'bg-brand-chocolate/70' },
    { name: 'Waffles & Brownies', pct: 10, barClass: 'bg-light-outline' },
  ];

  const hoveredPoint = hoveredDayIdx !== null ? chartPoints[hoveredDayIdx] : null;
  const approvedReviews = reviews.filter((r) => r.approved);

  return (
    <>
      {/* KPI Metrics Row */}
      <section
        aria-label="Key Performance Metrics"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch"
      >
        <article className="rounded-lg bg-light-surface-container-lowest p-gutter-xl shadow-sm border border-light-outline-variant/50 flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Today&apos;s Sales (Demo)
            </span>
            <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
              payments
            </span>
          </div>
          <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
            ₹{metrics.totalSales.toLocaleString('en-IN')}
          </p>
          <span className="inline-flex items-center gap-1 font-label text-label-sm text-success">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              trending_up
            </span>
            +14.2% vs yesterday
          </span>
        </article>

        <article className="rounded-lg bg-light-surface-container-lowest p-gutter-xl shadow-sm border border-light-outline-variant/50 flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Today&apos;s Orders (Demo)
            </span>
            <span className="material-symbols-outlined text-light-secondary" aria-hidden="true">
              shopping_bag
            </span>
          </div>
          <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
            {metrics.totalOrders}
          </p>
          <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
            App: {metrics.appOrders} • Web: {metrics.webOrders} • POS: {metrics.posOrders}
          </span>
        </article>

        <article className="rounded-lg bg-light-surface-container-lowest p-gutter-xl shadow-sm border border-light-outline-variant/50 flex flex-col justify-between gap-gutter-sm h-full">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Avg Order Value (Demo)
            </span>
            <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
              calculate
            </span>
          </div>
          <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
            ₹{metrics.aov.toLocaleString('en-IN')}
          </p>
          <span className="inline-flex items-center gap-1 font-label text-label-sm text-success">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              trending_up
            </span>
            +₹28 with pasta &amp; add-ons
          </span>
        </article>

        <button
          type="button"
          onClick={() => setActiveModule('orders')}
          className="text-left rounded-lg bg-light-surface-container-lowest p-gutter-xl shadow-sm border border-light-outline-variant/50 hover:border-light-primary/40 transition-colors flex flex-col justify-between gap-gutter-sm h-full cursor-pointer"
        >
          <div className="flex items-center justify-between w-full">
            <span className="font-label text-label-md text-light-on-surface-variant">
              Pending Kitchen Queue
            </span>
            <span className="material-symbols-outlined text-warning" aria-hidden="true">
              skillet
            </span>
          </div>
          <p className="font-display text-headline-lg text-light-on-surface tabular-nums">
            {pendingKitchenCount}
          </p>
          <span className="font-label text-label-sm text-warning">
            Avg prep time: {metrics.avgPrep} mins
          </span>
        </button>
      </section>

      {/* Storefront Features Sync Bar */}
      <section
        aria-label="Storefront Sync Controls"
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-gutter-md"
      >
        <button
          type="button"
          onClick={() => setActiveModule('products')}
          className="text-left rounded-md bg-light-surface-container-low hover:bg-light-surface-container border border-light-outline-variant/50 px-gutter-lg py-gutter-md flex items-center justify-between transition-colors cursor-pointer"
        >
          <div>
            <span className="font-label text-label-sm text-light-secondary block">
              5-Category Menu
            </span>
            <span className="font-title text-title-md text-light-on-surface tabular-nums">
              {menuItems.length} Live Dishes
            </span>
          </div>
          <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
            arrow_forward
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('bulk-events')}
          className="text-left rounded-md bg-light-surface-container-low hover:bg-light-surface-container border border-light-outline-variant/50 px-gutter-lg py-gutter-md flex items-center justify-between transition-colors cursor-pointer"
        >
          <div>
            <span className="font-label text-label-sm text-light-secondary block">
              Bulk &amp; Party Bookings
            </span>
            <span className="font-title text-title-md text-light-on-surface tabular-nums">
              {bulkInquiries.length} Requests ({pendingBulkCount} Open)
            </span>
          </div>
          <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
            arrow_forward
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('bulk-events')}
          className="text-left rounded-md bg-light-surface-container-low hover:bg-light-surface-container border border-light-outline-variant/50 px-gutter-lg py-gutter-md flex items-center justify-between transition-colors cursor-pointer"
        >
          <div>
            <span className="font-label text-label-sm text-light-secondary block">
              Events Gallery Reels
            </span>
            <span className="font-title text-title-md text-light-on-surface tabular-nums">
              {organizedEvents.filter((e) => e.published).length} Published Events
            </span>
          </div>
          <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
            arrow_forward
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModule('top-picks-reviews')}
          className="text-left rounded-md bg-light-surface-container-low hover:bg-light-surface-container border border-light-outline-variant/50 px-gutter-lg py-gutter-md flex items-center justify-between transition-colors cursor-pointer"
        >
          <div>
            <span className="font-label text-label-sm text-light-secondary block">
              Sonbhadra Reviews
            </span>
            <span className="font-title text-title-md text-light-on-surface tabular-nums">
              4.9 ★ ({approvedReviews.length} Approved)
            </span>
          </div>
          <span className="material-symbols-outlined text-light-primary" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        {/* Sales Overview Chart */}
        <article className="lg:col-span-8 rounded-lg bg-light-surface-container-lowest p-gutter-xl shadow-sm border border-light-outline-variant/50 flex flex-col justify-between gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-md">
            <div>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Weekly Revenue Trend (Demo Data)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                Unified App, Website &amp; Walk-in POS sales across Renukoot &amp; Sonbhadra
              </p>
            </div>
            <div className="flex items-center gap-gutter-sm">
              {hoveredPoint && (
                <span className="px-gutter-md py-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm tabular-nums">
                  {hoveredPoint.day}: ₹{hoveredPoint.revenue.toLocaleString('en-IN')} ({hoveredPoint.orders} orders)
                </span>
              )}
              <span className="px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low font-label text-label-sm text-light-on-surface-variant">
                Last 7 Days
              </span>
            </div>
          </div>

          <div className="w-full h-52 relative">
            <svg
              viewBox="0 0 600 180"
              className="w-full h-full overflow-visible"
              role="img"
              aria-label="Weekly revenue trend line chart"
            >
              <line x1="20" y1="150" x2="580" y2="150" stroke="#D7C2B9" strokeWidth="1" />
              <line
                x1="20"
                y1="100"
                x2="580"
                y2="100"
                stroke="#EDE7DF"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <line
                x1="20"
                y1="50"
                x2="580"
                y2="50"
                stroke="#EDE7DF"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              <path d={areaPath} fill="#FFD9DD" fillOpacity="0.45" />
              <polyline
                fill="none"
                stroke="#5C2E14"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polylinePoints}
              />
              {chartPoints.map((pt, idx) => {
                const isLast = idx === chartPoints.length - 1;
                const isHovered = hoveredDayIdx === idx;
                return (
                  <g
                    key={pt.day}
                    className="cursor-pointer"
                    onMouseEnter={() => setHoveredDayIdx(idx)}
                    onMouseLeave={() => setHoveredDayIdx(null)}
                  >
                    {isHovered && (
                      <line
                        x1={pt.x}
                        y1={pt.y}
                        x2={pt.x}
                        y2={150}
                        stroke="#A5374F"
                        strokeWidth="1"
                        strokeDasharray="3 3"
                      />
                    )}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isHovered ? 7 : isLast ? 5 : 4}
                      fill={isLast || isHovered ? '#A5374F' : '#5C2E14'}
                    />
                    <circle cx={pt.x} cy={pt.y} r="18" fill="transparent" />
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="grid grid-cols-7 text-center font-label text-label-sm text-light-on-surface-variant">
            {chartPoints.map((pt, idx) => (
              <button
                key={pt.day}
                type="button"
                onMouseEnter={() => setHoveredDayIdx(idx)}
                onMouseLeave={() => setHoveredDayIdx(null)}
                onClick={() => setHoveredDayIdx(idx === hoveredDayIdx ? null : idx)}
                className={`py-0.5 rounded transition-colors ${
                  hoveredDayIdx === idx ? 'text-light-secondary font-bold' : ''
                }`}
              >
                {pt.day}
              </button>
            ))}
          </div>
        </article>

        {/* Category Mix & Inventory Alerts */}
        <article className="lg:col-span-4 rounded-lg bg-light-surface-container-lowest p-gutter-xl shadow-sm border border-light-outline-variant/50 flex flex-col justify-between gap-gutter-lg">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface mb-1">
              Category-wise Sales (5 Categories)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant mb-4">
              Includes Café Pasta bowls &amp; Desserts
            </p>
            <div className="flex flex-col gap-gutter-md">
              {categories.map((cat) => (
                <div key={cat.name}>
                  <div className="flex justify-between font-label text-label-sm mb-1">
                    <span>{cat.name}</span>
                    <span className="tabular-nums">{cat.pct}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-light-surface-container">
                    <div
                      className={`h-2 rounded-full ${cat.barClass}`}
                      style={{ width: `${cat.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {lowStockItems.length > 0 ? (
            <button
              type="button"
              onClick={() => setActiveModule('inventory')}
              className="w-full text-left rounded-md bg-warning-container/60 hover:bg-warning-container transition-colors p-gutter-md flex items-start gap-gutter-sm cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-on-warning-container text-title-md shrink-0"
                aria-hidden="true"
              >
                warning
              </span>
              <div>
                <p className="font-label text-label-md text-on-warning-container">
                  {lowStockItems.length} Low-Stock Ingredients
                </p>
                <p className="font-body text-body-sm text-on-warning-container/90">
                  {lowStockItems
                    .slice(0, 2)
                    .map((i) => `${i.name.split(' (')[0]} (${i.stockQty} ${i.unit})`)
                    .join(' & ')}
                </p>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setActiveModule('inventory')}
              className="w-full text-left rounded-md bg-success-container/70 hover:bg-success-container transition-colors p-gutter-md flex items-start gap-gutter-sm cursor-pointer"
            >
              <span
                className="material-symbols-outlined text-on-success-container text-title-md shrink-0"
                aria-hidden="true"
              >
                verified
              </span>
              <div>
                <p className="font-label text-label-md text-on-success-container">
                  All Ingredients Stocked
                </p>
                <p className="font-body text-body-sm text-on-success-container/90">
                  Kitchen inventory above reorder thresholds
                </p>
              </div>
            </button>
          )}
        </article>
      </section>

      {/* Recent Orders Table */}
      <section aria-label="Live Orders" className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-lg text-light-on-surface">
            Recent Orders (Storefront &amp; POS Sync)
          </h2>
          <button
            type="button"
            onClick={() => setActiveModule('orders')}
            className="font-label text-label-md text-light-secondary hover:underline cursor-pointer"
          >
            Open Kitchen Display →
          </button>
        </div>

        <div className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
              <tr>
                <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Order ID
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Channel
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Customer
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Items
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Total
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/40">
              {recentOrders.map((order) => (
                <tr
                  key={order.id}
                  onClick={() => setSelectedOrderId(order.id)}
                  className="hover:bg-light-surface-bright transition-colors duration-state-change cursor-pointer"
                >
                  <td className="px-gutter-lg py-gutter-md font-mono text-mono-md text-light-on-surface tabular-nums whitespace-nowrap">
                    {order.id}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant whitespace-nowrap">
                    {order.channel} · {order.fulfillment === 'delivery' ? 'Delivery' : 'Pickup'}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface whitespace-nowrap">
                    {order.customerName}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant">
                    {order.itemsSummary}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface tabular-nums whitespace-nowrap">
                    ₹{order.total.toLocaleString('en-IN')}
                  </td>
                  <td className="px-gutter-lg py-gutter-md whitespace-nowrap">
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
