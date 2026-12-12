import { useOms } from '../context/OmsContext';

export function MarketingScreen() {
  const { campaigns, toggleCampaignStatus, setIsCampaignModalOpen } = useOms();

  const totalRedemptions = campaigns.reduce((s, c) => s + c.redemptions, 0);
  const totalRevenue = campaigns.reduce((s, c) => s + c.revenueGenerated, 0);

  return (
    <div className="flex flex-col gap-gutter-xl">
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
        <article className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm">
          <p className="font-label text-label-md text-light-on-surface-variant">Active Campaigns</p>
          <p className="font-display text-headline-lg text-light-on-surface tabular-nums mt-2">
            {campaigns.filter((c) => c.status === 'Active').length}
          </p>
        </article>
        <article className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm">
          <p className="font-label text-label-md text-light-on-surface-variant">Offer Redemptions</p>
          <p className="font-display text-headline-lg text-light-secondary tabular-nums mt-2">
            {totalRedemptions.toLocaleString('en-IN')}
          </p>
        </article>
        <article className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm">
          <p className="font-label text-label-md text-light-on-surface-variant">Attributed Revenue</p>
          <p className="font-display text-headline-lg text-success tabular-nums mt-2">
            ₹{totalRevenue.toLocaleString('en-IN')}
          </p>
        </article>
      </section>

      <div className="flex items-center justify-between">
        <h2 className="font-title text-title-lg text-light-on-surface">
          Automated &amp; Scheduled Campaigns
        </h2>
        <button
          type="button"
          onClick={() => setIsCampaignModalOpen(true)}
          className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          <span>Create Campaign</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
        {campaigns.map((camp) => (
          <article
            key={camp.id}
            className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm flex flex-col justify-between gap-gutter-md"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-label text-label-sm text-light-secondary">
                    {camp.channel} · {camp.scheduledDate}
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface mt-0.5">
                    {camp.title}
                  </h3>
                </div>
                <span
                  className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm shrink-0 ${
                    camp.status === 'Active'
                      ? 'bg-success-container text-on-success-container'
                      : camp.status === 'Scheduled'
                        ? 'bg-info-container text-on-info-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                  }`}
                >
                  {camp.status}
                </span>
              </div>

              <p className="font-body text-body-md text-light-on-surface-variant mt-2">
                {camp.discountText}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-gutter-md font-body text-body-sm text-light-on-surface-variant">
                <span>Audience: {camp.audience}</span>
                <span>·</span>
                <span className="font-mono font-semibold text-light-primary">
                  Code: {camp.offerCode}
                </span>
              </div>
            </div>

            <div className="pt-gutter-md border-t border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-lg font-mono text-body-sm text-light-on-surface tabular-nums">
                <span>Sent: {camp.sentCount.toLocaleString('en-IN')}</span>
                <span>Redeemed: {camp.redemptions}</span>
                <span>Rev: ₹{camp.revenueGenerated.toLocaleString('en-IN')}</span>
              </div>

              <button
                type="button"
                onClick={() => toggleCampaignStatus(camp.id)}
                className="px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container-low"
              >
                {camp.status === 'Active' ? 'Pause' : 'Activate'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
