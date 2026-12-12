import { useOms } from '../context/OmsContext';

export function BranchesScreen() {
  const {
    outlets,
    serviceAreas,
    selectedOutletId,
    setSelectedOutletId,
    toggleBranchOrdering,
    toggleServiceArea,
    setActiveModule,
  } = useOms();

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
        {outlets.map((outlet) => {
          const isFocused = selectedOutletId === outlet.id;
          const targetPct = Math.min(
            100,
            Math.round((outlet.baseSales / outlet.dailyTarget) * 100)
          );
          return (
            <article
              key={outlet.id}
              className={`rounded-lg bg-light-surface-container-lowest p-gutter-xl border shadow-sm flex flex-col justify-between gap-gutter-lg ${
                isFocused
                  ? 'border-light-primary ring-1 ring-light-primary/20'
                  : 'border-light-outline-variant/60'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="font-mono text-label-sm text-light-secondary">{outlet.code}</span>
                    <h2 className="font-headline text-headline-md text-light-on-surface">
                      {outlet.name}
                    </h2>
                  </div>
                  <span
                    className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm shrink-0 ${
                      outlet.onlineOrderingOpen
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-error-container text-light-on-error-container'
                    }`}
                  >
                    {outlet.onlineOrderingOpen ? 'Accepting Orders' : 'Paused'}
                  </span>
                </div>

                <p className="font-body text-body-sm text-light-on-surface-variant mb-4">
                  {outlet.address}
                </p>

                <div className="rounded-md bg-light-surface-container-low p-gutter-md flex flex-col gap-2 mb-4">
                  <div className="flex items-baseline justify-between">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      Today&apos;s Target Progress
                    </span>
                    <span className="font-mono text-label-md text-light-primary tabular-nums">
                      {targetPct}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-light-surface-container">
                    <div
                      className="h-2.5 rounded-full bg-light-primary"
                      style={{ width: `${targetPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between font-mono text-body-sm text-light-on-surface-variant tabular-nums">
                    <span>₹{outlet.baseSales.toLocaleString('en-IN')}</span>
                    <span>Target: ₹{outlet.dailyTarget.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-y-2 text-body-sm">
                  <dt className="text-light-on-surface-variant">Outlet Manager</dt>
                  <dd className="font-semibold text-light-on-surface text-right">{outlet.manager}</dd>
                  <dt className="text-light-on-surface-variant">Phone</dt>
                  <dd className="font-mono text-light-on-surface text-right">{outlet.phone}</dd>
                  <dt className="text-light-on-surface-variant">Hours</dt>
                  <dd className="font-mono text-light-on-surface text-right">{outlet.hours}</dd>
                  <dt className="text-light-on-surface-variant">Staff On Duty</dt>
                  <dd className="font-mono text-light-on-surface text-right tabular-nums">
                    {outlet.staffOnDuty} active
                  </dd>
                </dl>
              </div>

              <div className="pt-gutter-md border-t border-light-outline-variant/40 flex flex-wrap items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedOutletId(outlet.id);
                    setActiveModule('overview');
                  }}
                  className="flex-1 py-gutter-sm px-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
                >
                  Open Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => toggleBranchOrdering(outlet.id)}
                  className="py-gutter-sm px-gutter-md rounded-full border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                >
                  {outlet.onlineOrderingOpen ? 'Pause Online' : 'Resume Online'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Sonbhadra & Singrauli Local Delivery Zones */}
      <section className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div>
            <h2 className="font-title text-title-lg text-light-on-surface">
              Local Delivery &amp; Dry-Ice Service Areas ({serviceAreas.filter((a) => a.active).length}/{serviceAreas.length} Active)
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Synced with One More Scoop Storefront delivery zones across Renukoot, Sonbhadra &amp; Singrauli (Pin: 231217)
            </p>
          </div>
          <span className="font-mono text-label-sm px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface-variant">
            GPS: 24.2146° N, 83.0365° E
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-gutter-md">
          {serviceAreas.map((area) => (
            <button
              key={area.id}
              type="button"
              onClick={() => toggleServiceArea(area.id)}
              className={`text-left rounded-md p-gutter-md border transition-colors cursor-pointer flex flex-col justify-between gap-2 ${
                area.active
                  ? 'bg-light-surface-container-low border-light-primary/30'
                  : 'bg-light-surface-container/40 border-light-outline-variant/50 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-label text-label-md text-light-on-surface leading-snug">
                  {area.name}
                </span>
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 mt-1 ${
                    area.active ? 'bg-success' : 'bg-light-outline'
                  }`}
                />
              </div>
              <span className="font-mono text-body-sm text-light-on-surface-variant tabular-nums">
                ETA ~{area.deliveryEtaMins} mins · {area.active ? 'Serving' : 'Paused'}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
