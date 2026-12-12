import { useMemo, useState } from 'react';
import { MenuThumbnail } from '../components/MenuThumbnail';
import { useOms } from '../context/OmsContext';
import { ReviewTopic } from '../types/oms';

const TOPICS: ('All' | ReviewTopic)[] = [
  'All',
  'Ice Cream & Waffles',
  'Pasta & Cold Coffee',
  'Events & Bulk Orders',
  'Cakes & Gifting',
];

export function TopPicksReviewsScreen() {
  const {
    mostLoved,
    lovedCombos,
    menuItems,
    reviews,
    updateLovedOrderCount,
    toggleComboActive,
    toggleReviewApproved,
    toggleReviewFeatured,
    replyToReview,
  } = useOms();

  const [tab, setTab] = useState<'reviews' | 'top-picks'>('reviews');
  const [topicFilter, setTopicFilter] = useState<'All' | ReviewTopic>('All');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const filteredReviews = useMemo(() => {
    return reviews.filter((r) => (topicFilter === 'All' ? true : r.topic === topicFilter));
  }, [reviews, topicFilter]);

  const approvedCount = reviews.filter((r) => r.approved).length;
  const featuredCount = reviews.filter((r) => r.featured).length;

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header Switch */}
      <div className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-1 p-1 rounded-md bg-light-surface-container-low">
          <button
            type="button"
            onClick={() => setTab('reviews')}
            className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
              tab === 'reviews'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Sonbhadra Reviews ({reviews.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('top-picks')}
            className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
              tab === 'top-picks'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Top Picks #1–#6 &amp; Combos
          </button>
        </div>

        <div className="flex items-center gap-gutter-lg font-mono text-body-sm text-light-on-surface-variant tabular-nums">
          <span>Score: 4.9 ★</span>
          <span>Approved: {approvedCount}/{reviews.length}</span>
          <span>Spotlight: {featuredCount}</span>
        </div>
      </div>

      {/* TAB 1: LOCAL REVIEWS MODERATION */}
      {tab === 'reviews' && (
        <div className="flex flex-col gap-gutter-lg">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container-low w-fit">
            {TOPICS.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTopicFilter(t)}
                className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-sm transition-colors whitespace-nowrap ${
                  topicFilter === t
                    ? 'bg-light-secondary text-light-on-secondary shadow-sm'
                    : 'text-light-on-surface-variant hover:text-light-on-surface'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
            {filteredReviews.map((rev) => (
              <article
                key={rev.id}
                className={`rounded-lg bg-light-surface-container-lowest p-gutter-xl border shadow-sm flex flex-col justify-between gap-gutter-md ${
                  rev.featured
                    ? 'border-light-secondary ring-1 ring-light-secondary/20'
                    : 'border-light-outline-variant/60'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="font-label text-label-sm text-light-secondary">
                        {rev.topic} · {rev.visitDate}
                      </span>
                      <h3 className="font-title text-title-md text-light-on-surface">
                        {rev.customerName}
                      </h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {rev.locality} · {rev.occasionOrOrder}
                      </p>
                    </div>
                    <span className="font-mono text-label-md text-warning shrink-0 tabular-nums">
                      {'★'.repeat(rev.rating)}
                    </span>
                  </div>

                  <p className="font-body text-body-md text-light-on-surface leading-relaxed mt-3 italic">
                    &ldquo;{rev.quote}&rdquo;
                  </p>

                  {rev.ownerReply && (
                    <div className="mt-3 rounded-md bg-light-surface-container-low p-gutter-md border border-light-outline-variant/40">
                      <span className="font-label text-label-sm text-light-primary block">
                        Owner Reply (One More Scoop)
                      </span>
                      <p className="font-body text-body-sm text-light-on-surface mt-0.5">
                        {rev.ownerReply}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-gutter-md border-t border-light-outline-variant/40 flex flex-col gap-gutter-sm">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={replyDrafts[rev.id] ?? ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [rev.id]: e.target.value }))
                      }
                      placeholder="Write an owner reply..."
                      className="flex-1 px-gutter-md py-1.5 rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-sm"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const txt = replyDrafts[rev.id] ?? '';
                        if (!txt.trim()) return;
                        replyToReview(rev.id, txt);
                        setReplyDrafts((prev) => ({ ...prev, [rev.id]: '' }));
                      }}
                      className="px-gutter-md py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-primary-container"
                    >
                      Reply
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleReviewFeatured(rev.id)}
                      className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm border ${
                        rev.featured
                          ? 'bg-light-secondary text-light-on-secondary border-light-secondary'
                          : 'border-light-outline-variant text-light-on-surface-variant hover:text-light-on-surface'
                      }`}
                    >
                      {rev.featured ? '★ Featured Spotlight' : '☆ Set Featured'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleReviewApproved(rev.id)}
                      className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm ${
                        rev.approved
                          ? 'bg-success-container text-on-success-container'
                          : 'bg-light-error-container text-light-on-error-container'
                      }`}
                    >
                      {rev.approved ? 'Approved on #reviews' : 'Hidden'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: TOP PICKS LEADERBOARD & COMBOS */}
      {tab === 'top-picks' && (
        <div className="flex flex-col gap-gutter-xl">
          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-light-on-surface">
              #1 – #6 Most Loved Products Leaderboard (#top-picks)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg">
              {mostLoved.map((entry) => {
                const dish = menuItems.find((m) => m.id === entry.itemId) ?? menuItems[0];
                return (
                  <article
                    key={entry.itemId}
                    className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm flex flex-col justify-between gap-gutter-md"
                  >
                    <div>
                      <div className="flex items-center gap-gutter-md mb-3">
                        <div className="w-16 h-16 rounded-md overflow-hidden shrink-0">
                          <MenuThumbnail item={dish} />
                        </div>
                        <div className="min-w-0">
                          <span className="font-mono text-label-sm text-light-secondary block">
                            #{entry.rank} · {entry.popularityTag}
                          </span>
                          <h3 className="font-title text-title-md text-light-on-surface truncate">
                            {dish.name}
                          </h3>
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {entry.crownTitle}
                          </p>
                        </div>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant leading-relaxed">
                        {entry.whyCustomersLoveIt}
                      </p>
                    </div>

                    <div className="pt-gutter-md border-t border-light-outline-variant/40 flex items-center justify-between gap-2">
                      <div className="font-mono text-body-sm text-light-on-surface tabular-nums">
                        <span>{entry.reorderRate} repeat</span> · <span>★ {entry.rating}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <label className="font-label text-label-sm text-light-on-surface-variant">
                          Orders/mo
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={entry.ordersThisMonth}
                          onChange={(e) =>
                            updateLovedOrderCount(entry.itemId, Number(e.target.value))
                          }
                          className="w-20 px-2 py-1 rounded-md border border-light-outline-variant bg-light-surface-bright font-mono text-body-sm text-right tabular-nums"
                        />
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-lg text-light-on-surface">
              Curated 1-Click Guest Combos
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg">
              {lovedCombos.map((combo) => (
                <article
                  key={combo.id}
                  className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm flex flex-col justify-between gap-gutter-md"
                >
                  <div>
                    <span className="font-label text-label-sm text-light-secondary">
                      {combo.comboTag}
                    </span>
                    <h3 className="font-headline text-headline-md text-light-on-surface mt-1">
                      {combo.title}
                    </h3>
                    <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
                      {combo.subtitle}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleComboActive(combo.id)}
                    className={`w-full py-gutter-sm rounded-full font-label text-label-md transition-colors ${
                      combo.active
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {combo.active ? 'Active on #top-picks' : 'Hidden'}
                  </button>
                </article>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
