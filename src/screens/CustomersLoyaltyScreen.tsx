import { useMemo, useState } from 'react';
import { useOms } from '../context/OmsContext';
import { Customer } from '../types/oms';

export function CustomersLoyaltyScreen() {
  const { customers, adjustCustomerPoints } = useOms();
  const [tierFilter, setTierFilter] = useState<'All' | Customer['tier']>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    return customers.filter((c) => {
      if (tierFilter !== 'All' && c.tier !== tierFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          c.locality.toLowerCase().includes(q) ||
          c.favoriteItem.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [customers, tierFilter, search]);

  const totalPoints = customers.reduce((s, c) => s + c.points, 0);
  const goldMembers = customers.filter((c) => c.tier === 'Gold Scoop').length;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
        <article className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm">
          <p className="font-label text-label-md text-light-on-surface-variant">
            Scoop Club Loyalty Members
          </p>
          <p className="font-display text-headline-lg text-light-on-surface tabular-nums mt-2">
            {customers.length}
          </p>
        </article>
        <article className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm">
          <p className="font-label text-label-md text-light-on-surface-variant">Gold Scoop VIPs</p>
          <p className="font-display text-headline-lg text-light-primary tabular-nums mt-2">
            {goldMembers}
          </p>
        </article>
        <article className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm">
          <p className="font-label text-label-md text-light-on-surface-variant">
            Active Scoop Points Balance
          </p>
          <p className="font-display text-headline-lg text-light-secondary tabular-nums mt-2">
            {totalPoints.toLocaleString('en-IN')} pts
          </p>
        </article>
      </section>

      <div className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container-low">
          {(['All', 'Gold Scoop', 'Silver Cone', 'Regular'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors whitespace-nowrap shrink-0 ${
                tierFilter === tier
                  ? 'bg-light-primary text-light-on-primary shadow-sm'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search guest, phone, locality..."
          className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md w-64 focus:outline-none focus:ring-2 focus:ring-light-primary"
        />
      </div>

      <div className="w-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-light-surface-container-low border-b border-light-outline-variant/60">
            <tr>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                Customer &amp; Locality
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                Tier
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                Favorite Treat
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                Visits &amp; Spend
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant">
                Scoop Points
              </th>
              <th className="px-gutter-lg py-gutter-md font-label text-label-md text-light-on-surface-variant text-right">
                Loyalty Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-light-outline-variant/40">
            {filtered.map((cust) => (
              <tr key={cust.id} className="hover:bg-light-surface-bright transition-colors">
                <td className="px-gutter-lg py-gutter-md">
                  <p className="font-title text-title-md text-light-on-surface">{cust.name}</p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {cust.locality} · <span className="font-mono tabular-nums">{cust.phone}</span>
                  </p>
                </td>
                <td className="px-gutter-lg py-gutter-md whitespace-nowrap">
                  <span
                    className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm ${
                      cust.tier === 'Gold Scoop'
                        ? 'bg-warning-container text-on-warning-container'
                        : cust.tier === 'Silver Cone'
                          ? 'bg-light-secondary-container text-light-on-secondary-container'
                          : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {cust.tier}
                  </span>
                </td>
                <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface-variant">
                  {cust.favoriteItem}
                </td>
                <td className="px-gutter-lg py-gutter-md font-body text-body-md text-light-on-surface tabular-nums whitespace-nowrap">
                  {cust.visits} visits · ₹{cust.lifetimeSpend.toLocaleString('en-IN')}
                </td>
                <td className="px-gutter-lg py-gutter-md font-mono text-title-md text-light-primary tabular-nums whitespace-nowrap">
                  {cust.points} pts
                </td>
                <td className="px-gutter-lg py-gutter-md text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-gutter-xs">
                    <button
                      type="button"
                      onClick={() => adjustCustomerPoints(cust.id, 50)}
                      className="px-gutter-md py-gutter-xs rounded-full bg-success-container text-on-success-container font-label text-label-sm hover:opacity-90"
                    >
                      +50 Bonus
                    </button>
                    <button
                      type="button"
                      disabled={cust.points < 100}
                      onClick={() => adjustCustomerPoints(cust.id, -100)}
                      className="px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface disabled:opacity-40 hover:bg-light-surface-container-low"
                    >
                      Redeem 100
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
