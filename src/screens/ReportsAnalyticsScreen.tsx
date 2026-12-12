import { useMemo } from 'react';
import { useOms } from '../context/OmsContext';

export function ReportsAnalyticsScreen() {
  const { outlets, selectedOutletId, orders, menuItems, settings, showToast } = useOms();

  const scopedOutlets = useMemo(
    () => (selectedOutletId === 'all' ? outlets : outlets.filter((o) => o.id === selectedOutletId)),
    [outlets, selectedOutletId]
  );

  const channelTotals = useMemo(() => {
    const app = scopedOutlets.reduce((s, o) => s + o.channelSplit.app, 0);
    const web = scopedOutlets.reduce((s, o) => s + o.channelSplit.web, 0);
    const pos = scopedOutlets.reduce((s, o) => s + o.channelSplit.pos, 0);
    const total = Math.max(1, app + web + pos);
    return {
      app,
      web,
      pos,
      total,
      appPct: Math.round((app / total) * 100),
      webPct: Math.round((web / total) * 100),
      posPct: Math.round((pos / total) * 100),
    };
  }, [scopedOutlets]);

  const totalRevenue = scopedOutlets.reduce((s, o) => s + o.baseSales, 0);
  const estimatedGst = Math.round((totalRevenue * settings.gstRatePercent) / (100 + settings.gstRatePercent));

  const peakHours = [
    { label: '12 PM', orders: 14 },
    { label: '2 PM', orders: 19 },
    { label: '4 PM', orders: 24 },
    { label: '6 PM', orders: 31 },
    { label: '8 PM', orders: 46 },
    { label: '10 PM', orders: 52 },
    { label: '12 AM', orders: 28 },
  ];
  const maxHour = Math.max(...peakHours.map((h) => h.orders));

  const handleExportCsv = () => {
    const rows = [
      ['Order ID', 'Channel', 'Customer', 'Items', 'Total (INR)', 'Status', 'Payment'],
      ...orders.map((o) => [
        o.id,
        o.channel,
        o.customerName,
        `"${o.itemsSummary.replace(/"/g, '""')}"`,
        String(o.total),
        o.status,
        o.paymentMethod,
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `one-more-scoop-sales-report.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Exported sales report CSV');
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-title text-title-lg text-light-on-surface">
            Sales, Channel &amp; GST Summary
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Real-time breakdown across app, web, and walk-in POS registers
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            download
          </span>
          <span>Download CSV Report</span>
        </button>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-stretch">
        <article className="lg:col-span-6 rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm flex flex-col justify-between gap-gutter-lg">
          <div>
            <h3 className="font-title text-title-lg text-light-on-surface mb-1">
              Channel Contribution
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant mb-4">
              {channelTotals.total} total orders across active selection
            </p>

            <div className="flex flex-col gap-gutter-md">
              <div>
                <div className="flex justify-between font-label text-label-md mb-1">
                  <span>Android App ({channelTotals.app} orders)</span>
                  <span className="tabular-nums">{channelTotals.appPct}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-light-surface-container">
                  <div
                    className="h-3 rounded-full bg-light-primary"
                    style={{ width: `${channelTotals.appPct}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between font-label text-label-md mb-1">
                  <span>Direct Website ({channelTotals.web} orders)</span>
                  <span className="tabular-nums">{channelTotals.webPct}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-light-surface-container">
                  <div
                    className="h-3 rounded-full bg-light-secondary"
                    style={{ width: `${channelTotals.webPct}%` }}
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between font-label text-label-md mb-1">
                  <span>Walk-in POS ({channelTotals.pos} orders)</span>
                  <span className="tabular-nums">{channelTotals.posPct}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-light-surface-container">
                  <div
                    className="h-3 rounded-full bg-brand-chocolate/65"
                    style={{ width: `${channelTotals.posPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md pt-gutter-md border-t border-light-outline-variant/40">
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">Gross Sales</p>
              <p className="font-display text-headline-md text-light-on-surface tabular-nums">
                ₹{totalRevenue.toLocaleString('en-IN')}
              </p>
            </div>
            <div>
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Included GST ({settings.gstRatePercent}%)
              </p>
              <p className="font-display text-headline-md text-light-primary tabular-nums">
                ₹{estimatedGst.toLocaleString('en-IN')}
              </p>
            </div>
          </div>
        </article>

        <article className="lg:col-span-6 rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm flex flex-col justify-between gap-gutter-lg">
          <div>
            <h3 className="font-title text-title-lg text-light-on-surface mb-1">
              Peak Scoop Hours
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Hourly order volume distribution (8 PM – 11 PM rush)
            </p>
          </div>

          <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4">
            {peakHours.map((slot) => {
              const heightPct = Math.round((slot.orders / maxHour) * 100);
              return (
                <div key={slot.label} className="flex flex-col items-center gap-2 h-full justify-end">
                  <span className="font-mono text-label-sm text-light-on-surface-variant tabular-nums">
                    {slot.orders}
                  </span>
                  <div className="w-full max-w-[36px] bg-light-surface-container rounded-t-md flex items-end h-32">
                    <div
                      className={`w-full rounded-t-md ${
                        slot.orders >= 45 ? 'bg-light-secondary' : 'bg-light-primary'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="font-label text-label-sm text-light-on-surface-variant">
                    {slot.label}
                  </span>
                </div>
              );
            })}
          </div>
        </article>
      </section>

      <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 overflow-x-auto">
        <div className="px-gutter-xl py-gutter-lg border-b border-light-outline-variant/50">
          <h3 className="font-title text-title-lg text-light-on-surface">Top Performing Menu Items</h3>
        </div>
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
            <tr>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                Item Name
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                Category
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                Unit Price
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                Est. Weekly Units
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant text-right">
                Est. Weekly Sales
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/40">
            {menuItems.slice(0, 5).map((item, idx) => {
              const estUnits = 165 - idx * 24;
              return (
                <tr key={item.id} className="hover:bg-light-surface-bright">
                  <td className="px-gutter-lg py-gutter-md font-title text-title-md text-light-on-surface">
                    {item.name}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant">
                    {item.category}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-mono text-mono-md tabular-nums">
                    ₹{item.price}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-mono text-mono-md tabular-nums">
                    {estUnits}
                  </td>
                  <td className="px-gutter-lg py-gutter-md font-mono text-title-md text-light-primary tabular-nums text-right">
                    ₹{(estUnits * item.price).toLocaleString('en-IN')}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>
    </div>
  );
}
