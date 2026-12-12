import React, { useState } from 'react';
import { useOms } from '../context/OmsContext';
import { IMG_EVENT_CART } from '../data/seedData';
import { BulkInquiry } from '../types/oms';

export function BulkEventsScreen() {
  const {
    bulkInquiries,
    bulkPackages,
    organizedEvents,
    updateBulkInquiryStatus,
    addBulkInquiry,
    updateBulkPackagePrice,
    toggleBulkPackageActive,
    toggleEventPublished,
    addOrganizedEvent,
  } = useOms();

  const [tab, setTab] = useState<'inquiries' | 'packages' | 'events'>('inquiries');
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [showEventModal, setShowEventModal] = useState(false);

  // New inquiry form
  const [inqName, setInqName] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqType, setInqType] = useState('Birthday Party');
  const [inqTier, setInqTier] = useState('25–50 Guests');
  const [inqDate, setInqDate] = useState('2026-12-26');
  const [inqVenue, setInqVenue] = useState('');
  const [inqQuote, setInqQuote] = useState('6500');
  const [inqNotes, setInqNotes] = useState('');

  // New event form
  const [evtTitle, setEvtTitle] = useState('');
  const [evtSubtitle, setEvtSubtitle] = useState('');
  const [evtVenue, setEvtVenue] = useState('');
  const [evtGuests, setEvtGuests] = useState('100 Guests');
  const [evtTag, setEvtTag] = useState('Birthday Celebration');
  const [evtHighlights, setEvtHighlights] = useState('6 Gelato Flavours · Branded Balloon Arch');

  const NEXT_STATUS: Record<BulkInquiry['status'], BulkInquiry['status'] | null> = {
    'New Inquiry': 'Quoted',
    Quoted: 'Confirmed',
    Confirmed: 'Completed',
    Completed: null,
  };

  const handleCreateInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    addBulkInquiry({
      contactName: inqName.trim(),
      contactPhone: inqPhone.trim(),
      eventType: inqType,
      guestTier: inqTier,
      eventDate: inqDate,
      venue: inqVenue.trim() || 'Renukoot',
      menuMix: ['Ice Cream Tubs', 'Hot Pasta Bowls', 'Logo Balloon Setup'],
      notes: inqNotes.trim() || 'Requested custom bulk package quote.',
      estimatedQuote: Math.max(1000, Number(inqQuote) || 5000),
    });
    setInqName('');
    setInqPhone('');
    setInqVenue('');
    setInqNotes('');
    setShowInquiryModal(false);
  };

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    addOrganizedEvent({
      title: evtTitle.trim(),
      subtitle: evtSubtitle.trim() || 'Styled with One More Scoop logo signage & branded balloons',
      venue: evtVenue.trim() || 'Renukoot, Sonbhadra',
      guestCount: evtGuests.trim(),
      setupHighlights: evtHighlights.trim(),
      image: IMG_EVENT_CART,
      categoryTag: evtTag,
    });
    setEvtTitle('');
    setEvtSubtitle('');
    setEvtVenue('');
    setShowEventModal(false);
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Segmented Navigation */}
      <div className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container-low">
          <button
            type="button"
            onClick={() => setTab('inquiries')}
            className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
              tab === 'inquiries'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Bulk Bookings Inbox ({bulkInquiries.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('packages')}
            className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
              tab === 'packages'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Bulk &amp; Party Packages ({bulkPackages.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('events')}
            className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors whitespace-nowrap ${
              tab === 'events'
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            Events Gallery Reels ({organizedEvents.length})
          </button>
        </div>

        <div className="flex items-center gap-gutter-sm">
          {tab === 'events' ? (
            <button
              type="button"
              onClick={() => setShowEventModal(true)}
              className="inline-flex items-center gap-1 px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Add Event Reel</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowInquiryModal(true)}
              className="inline-flex items-center gap-1 px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Log Bulk Inquiry</span>
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: BULK INQUIRIES INBOX */}
      {tab === 'inquiries' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-gutter-lg">
          {bulkInquiries.map((inq) => {
            const nextStatus = NEXT_STATUS[inq.status];
            return (
              <article
                key={inq.id}
                className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm flex flex-col justify-between gap-gutter-md"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className="font-mono text-label-sm text-light-secondary">
                        {inq.id} · {inq.eventType} · {inq.createdAt}
                      </span>
                      <h3 className="font-title text-title-lg text-light-on-surface mt-0.5">
                        {inq.contactName}
                      </h3>
                    </div>
                    <span
                      className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm shrink-0 ${
                        inq.status === 'New Inquiry'
                          ? 'bg-warning-container text-on-warning-container'
                          : inq.status === 'Quoted'
                            ? 'bg-info-container text-on-info-container'
                            : 'bg-success-container text-on-success-container'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>

                  <p className="font-body text-body-sm text-light-on-surface-variant mb-3">
                    {inq.venue} · {inq.eventDate} · {inq.guestTier} · {inq.contactPhone}
                  </p>

                  <div className="rounded-md bg-light-surface-container-low p-gutter-md mb-3">
                    <p className="font-label text-label-sm text-light-on-surface mb-1">
                      Requested Menu Mix: {inq.menuMix.join(', ')}
                    </p>
                    <p className="font-body text-body-sm text-light-on-surface-variant">
                      {inq.notes}
                    </p>
                  </div>
                </div>

                <div className="pt-gutter-md border-t border-light-outline-variant/40 flex flex-wrap items-center justify-between gap-gutter-md">
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant block">
                      Estimated Quote
                    </span>
                    <span className="font-display text-headline-md text-light-primary tabular-nums">
                      ₹{inq.estimatedQuote.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {nextStatus && (
                    <button
                      type="button"
                      onClick={() => updateBulkInquiryStatus(inq.id, nextStatus)}
                      className="px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
                    >
                      Mark {nextStatus}
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 2: BULK PACKAGES */}
      {tab === 'packages' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-gutter-lg items-stretch">
          {bulkPackages.map((pkg) => (
            <article
              key={pkg.id}
              className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm flex flex-col justify-between gap-gutter-lg"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <span className="font-label text-label-sm text-light-secondary">
                    {pkg.savingsBadge}
                  </span>
                  <span
                    className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm ${
                      pkg.active
                        ? 'bg-success-container text-on-success-container'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}
                  >
                    {pkg.active ? 'Published' : 'Hidden'}
                  </span>
                </div>
                <h3 className="font-headline text-headline-md text-light-on-surface">
                  {pkg.title}
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant mt-1 mb-4">
                  {pkg.audience}
                </p>

                <ul className="flex flex-col gap-2 text-body-sm text-light-on-surface mb-4">
                  {pkg.includes.map((line) => (
                    <li key={line} className="flex items-start gap-2">
                      <span
                        className="material-symbols-outlined text-body-md text-success shrink-0 mt-0.5"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-gutter-md border-t border-light-outline-variant/40 flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between gap-2">
                  <label className="font-label text-label-md text-light-on-surface-variant">
                    Starting Price (₹)
                  </label>
                  <input
                    type="number"
                    min={500}
                    step={100}
                    value={pkg.startingPrice}
                    onChange={(e) => updateBulkPackagePrice(pkg.id, Number(e.target.value))}
                    className="w-28 px-gutter-sm py-1 rounded-md border border-light-outline-variant bg-light-surface-bright font-mono text-mono-md text-right tabular-nums"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => toggleBulkPackageActive(pkg.id)}
                  className="w-full py-gutter-sm rounded-full border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                >
                  {pkg.active ? 'Hide on Storefront (#offers)' : 'Publish on Storefront'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TAB 3: ORGANISED EVENTS GALLERY */}
      {tab === 'events' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
          {organizedEvents.map((evt) => (
            <article
              key={evt.id}
              className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="aspect-video w-full bg-light-surface-container-low relative overflow-hidden">
                  <img
                    src={evt.image}
                    alt={evt.title}
                    referrerPolicy="no-referrer"
                    className={`w-full h-full object-cover ${evt.published ? '' : 'opacity-45 grayscale'}`}
                  />
                  <span className="absolute top-3 left-3 px-gutter-md py-gutter-xs rounded-full bg-light-primary text-light-on-primary font-label text-label-sm">
                    {evt.categoryTag}
                  </span>
                </div>
                <div className="p-gutter-lg flex flex-col gap-1.5">
                  <h3 className="font-title text-title-md text-light-on-surface">{evt.title}</h3>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {evt.subtitle}
                  </p>
                  <p className="font-mono text-label-sm text-light-secondary mt-1">
                    {evt.venue} · {evt.guestCount}
                  </p>
                  <p className="font-body text-body-sm text-light-outline">{evt.setupHighlights}</p>
                </div>
              </div>

              <div className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant/40 flex items-center justify-between">
                <span
                  className={`font-label text-label-sm ${
                    evt.published ? 'text-success' : 'text-light-on-surface-variant'
                  }`}
                >
                  {evt.published ? 'Live on #events Reel' : 'Draft / Hidden'}
                </span>
                <button
                  type="button"
                  onClick={() => toggleEventPublished(evt.id)}
                  className="px-gutter-md py-gutter-xs rounded-full border border-light-outline-variant font-label text-label-sm text-light-on-surface hover:bg-light-surface-container"
                >
                  {evt.published ? 'Unpublish' : 'Publish'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Log Inquiry Modal */}
      {showInquiryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-on-surface/40" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-xl overflow-hidden">
            <div className="px-gutter-xl py-gutter-lg bg-light-surface-container-low border-b border-light-outline-variant/60 flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">Log Bulk Booking</h2>
              <button type="button" onClick={() => setShowInquiryModal(false)} aria-label="Close">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateInquiry} className="p-gutter-xl flex flex-col gap-gutter-md">
              <input
                type="text"
                required
                value={inqName}
                onChange={(e) => setInqName(e.target.value)}
                placeholder="Contact Name"
                className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
              />
              <input
                type="tel"
                required
                value={inqPhone}
                onChange={(e) => setInqPhone(e.target.value)}
                placeholder="Phone (+91 ...)"
                className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-mono text-body-sm"
              />
              <div className="grid grid-cols-2 gap-gutter-sm">
                <select
                  value={inqType}
                  onChange={(e) => setInqType(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
                >
                  <option>Birthday Party</option>
                  <option>Wedding / Reception</option>
                  <option>Office &amp; Corporate</option>
                  <option>Carnival &amp; School Fest</option>
                </select>
                <select
                  value={inqTier}
                  onChange={(e) => setInqTier(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
                >
                  <option>15–25 Guests</option>
                  <option>25–50 Guests</option>
                  <option>30–75 Guests</option>
                  <option>75–150 Guests</option>
                  <option>150+ Guests</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <input
                  type="date"
                  value={inqDate}
                  onChange={(e) => setInqDate(e.target.value)}
                  className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-mono text-body-sm"
                />
                <input
                  type="number"
                  value={inqQuote}
                  onChange={(e) => setInqQuote(e.target.value)}
                  placeholder="Est. Quote ₹"
                  className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-mono text-body-sm"
                />
              </div>
              <input
                type="text"
                value={inqVenue}
                onChange={(e) => setInqVenue(e.target.value)}
                placeholder="Venue (e.g. Hindalco Officer Club, Renukoot)"
                className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
              />
              <textarea
                rows={2}
                value={inqNotes}
                onChange={(e) => setInqNotes(e.target.value)}
                placeholder="Notes & menu requirements..."
                className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowInquiryModal(false)} className="px-4 py-2 font-label text-label-md">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md">
                  Save Inquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Event Reel Modal */}
      {showEventModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-on-surface/40" role="dialog" aria-modal="true">
          <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-xl overflow-hidden">
            <div className="px-gutter-xl py-gutter-lg bg-light-surface-container-low border-b border-light-outline-variant/60 flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">Add Organised Event Reel</h2>
              <button type="button" onClick={() => setShowEventModal(false)} aria-label="Close">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreateEvent} className="p-gutter-xl flex flex-col gap-gutter-md">
              <input
                type="text"
                required
                value={evtTitle}
                onChange={(e) => setEvtTitle(e.target.value)}
                placeholder="Event Title"
                className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
              />
              <input
                type="text"
                value={evtSubtitle}
                onChange={(e) => setEvtSubtitle(e.target.value)}
                placeholder="Subtitle / Setup description"
                className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
              />
              <div className="grid grid-cols-2 gap-gutter-sm">
                <input
                  type="text"
                  value={evtVenue}
                  onChange={(e) => setEvtVenue(e.target.value)}
                  placeholder="Venue"
                  className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
                />
                <input
                  type="text"
                  value={evtGuests}
                  onChange={(e) => setEvtGuests(e.target.value)}
                  placeholder="Guest Count"
                  className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
                />
              </div>
              <input
                type="text"
                value={evtTag}
                onChange={(e) => setEvtTag(e.target.value)}
                placeholder="Category Tag"
                className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
              />
              <input
                type="text"
                value={evtHighlights}
                onChange={(e) => setEvtHighlights(e.target.value)}
                placeholder="Setup Highlights"
                className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowEventModal(false)} className="px-4 py-2 font-label text-label-md">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-label-md">
                  Publish to Gallery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
