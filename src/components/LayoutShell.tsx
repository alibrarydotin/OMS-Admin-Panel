import React, { useEffect, useRef, useState } from 'react';
import { useOms } from '../context/OmsContext';
import { STITCH_LOGO_URL } from '../data/seedData';
import { ModuleId } from '../types/oms';

interface NavItem {
  id: ModuleId;
  label: string;
  icon: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', icon: 'dashboard' },
  { id: 'orders', label: 'Orders & Kitchen', icon: 'receipt_long' },
  { id: 'products', label: 'Products & Pricing', icon: 'icecream' },
  { id: 'pos', label: 'Billing & POS', icon: 'point_of_sale' },
  { id: 'bulk-events', label: 'Bulk & Events', icon: 'celebration' },
  { id: 'top-picks-reviews', label: 'Top Picks & Reviews', icon: 'reviews' },
  { id: 'customers', label: 'Customers & Loyalty', icon: 'group' },
  { id: 'inventory', label: 'Inventory & Recipes', icon: 'inventory_2' },
  { id: 'marketing', label: 'Marketing & Promos', icon: 'campaign' },
  { id: 'reports', label: 'Reports & Analytics', icon: 'bar_chart' },
  { id: 'branches', label: 'Branches & Zones', icon: 'store' },
  { id: 'settings', label: 'Settings & Roles', icon: 'settings' },
];

const MODULE_TITLES: Record<ModuleId, string> = {
  overview: 'Overview Dashboard',
  orders: 'Orders & Kitchen Display',
  products: 'Products & Pricing (50 Items)',
  pos: 'Billing & Walk-in POS',
  'bulk-events': 'Bulk Bookings & Events Gallery',
  'top-picks-reviews': 'Top Picks & Local Reviews',
  customers: 'Customers & Loyalty',
  inventory: 'Inventory & Recipes',
  marketing: 'Marketing & Promo Codes',
  reports: 'Reports & Analytics',
  branches: 'Branches & Delivery Zones',
  settings: 'Settings & Storefront Sync',
};

export function LayoutShell({ children }: { children: React.ReactNode }) {
  const {
    activeModule,
    setActiveModule,
    outlets,
    selectedOutletId,
    setSelectedOutletId,
    pendingKitchenCount,
    pendingBulkCount,
    setIsCampaignModalOpen,
    toastMessage,
  } = useOms();

  const [logoError, setLogoError] = useState(false);
  const [outletMenuOpen, setOutletMenuOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOutletMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const currentOutletLabel =
    selectedOutletId === 'all'
      ? `All Outlets (${outlets.length})`
      : (() => {
          const found = outlets.find((o) => o.id === selectedOutletId) ?? outlets[0];
          return `${found.code}: ${found.name}`;
        })();

  const handleSelectNav = (id: ModuleId) => {
    setActiveModule(id);
    setMobileNavOpen(false);
  };

  const SidebarContent = (
    <div className="flex flex-col justify-between h-full">
      <div className="flex flex-col gap-gutter-xl">
        {/* Brand Identity */}
        <div className="flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-md min-w-0">
            <div className="w-16 h-12 rounded-md bg-light-surface-container-lowest p-1 flex items-center justify-center shrink-0 overflow-hidden">
              {!logoError ? (
                <img
                  src={STITCH_LOGO_URL}
                  alt="One More Scoop Official Logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoError(true)}
                  className="w-full h-full object-contain"
                />
              ) : (
                <svg viewBox="0 0 64 48" className="w-full h-full" aria-label="One More Scoop Emblem">
                  <path d="M22 28 L32 45 L42 28 Z" fill="#D7A16B" stroke="#411902" strokeWidth="1.5" />
                  <circle cx="32" cy="21" r="10" fill="#5C2E14" />
                  <circle cx="38" cy="15" r="7" fill="#E86A82" />
                  <circle cx="26" cy="16" r="6.5" fill="#FFF8F0" stroke="#5C2E14" strokeWidth="1" />
                </svg>
              )}
            </div>
            <div className="min-w-0">
              <span className="font-title text-title-md text-light-on-primary block truncate">
                OMS Admin
              </span>
              <span className="font-label text-label-sm text-light-on-primary-container block truncate">
                Renukoot Flagship Sync
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileNavOpen(false)}
            className="lg:hidden p-1.5 rounded-md text-light-on-primary-container hover:bg-light-primary-container"
            aria-label="Close navigation menu"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Navigation */}
        <nav aria-label="Admin Modules" className="flex flex-col gap-1">
          {NAV_ITEMS.map((item) => {
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectNav(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full text-left flex items-center justify-between px-gutter-md py-gutter-sm rounded-md font-label text-label-md transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary-container ${
                  isActive
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-sm'
                    : 'text-light-on-primary-container hover:bg-light-primary-container'
                }`}
              >
                <span className="flex items-center gap-gutter-md min-w-0">
                  <span
                    className={`material-symbols-outlined text-title-md shrink-0 ${
                      isActive ? 'material-symbols-filled' : ''
                    }`}
                    aria-hidden="true"
                  >
                    {item.icon}
                  </span>
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                </span>
                {item.id === 'orders' && (
                  <span className="px-2 py-0.5 rounded-full bg-light-secondary text-light-on-secondary text-label-sm tabular-nums shrink-0">
                    {pendingKitchenCount}
                  </span>
                )}
                {item.id === 'bulk-events' && pendingBulkCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-warning-container text-on-warning-container text-label-sm tabular-nums shrink-0">
                    {pendingBulkCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="pt-gutter-lg mt-gutter-xl border-t border-light-on-primary/15 flex items-center gap-gutter-sm">
        <div className="w-9 h-9 rounded-full bg-light-secondary text-light-on-secondary flex items-center justify-center font-label text-label-md shrink-0">
          PJ
        </div>
        <div className="min-w-0">
          <p className="font-label text-label-md text-light-on-primary truncate">
            Prabhat Kumar Jaiswal
          </p>
          <p className="font-body text-body-sm text-light-on-primary-container truncate">
            Store Owner · Renukoot
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-light-surface text-light-on-surface">
      {/* Desktop Persistent Chocolate-Brown Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 bg-light-primary text-light-on-primary min-h-screen flex-col justify-between p-gutter-lg sticky top-0 h-screen overflow-y-auto">
        {SidebarContent}
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-light-on-surface/40 backdrop-blur-[1px]"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-light-primary text-light-on-primary min-h-screen flex flex-col justify-between p-gutter-lg z-10 overflow-y-auto shadow-xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-light-surface-container-lowest border-b border-light-outline-variant/60 px-gutter-lg lg:px-gutter-xl py-gutter-md flex flex-wrap items-center justify-between gap-gutter-md sticky top-0 z-30">
          <div className="flex items-center gap-gutter-md min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-md text-light-primary hover:bg-light-surface-container-low"
              aria-label="Open navigation menu"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                menu
              </span>
            </button>
            <h1 className="font-headline text-headline-md text-light-on-surface truncate">
              {MODULE_TITLES[activeModule]}
            </h1>
            <span className="shrink-0 px-gutter-md py-gutter-xs rounded-full bg-warning-container text-on-warning-container font-label text-label-sm whitespace-nowrap">
              STOREFRONT SYNCED
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md">
            {/* Interactive Outlet Selector */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setOutletMenuOpen((v) => !v)}
                aria-expanded={outletMenuOpen}
                aria-haspopup="listbox"
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low border border-light-outline-variant/60 font-label text-label-md text-light-on-surface hover:bg-light-surface-container transition-colors duration-state-change whitespace-nowrap shrink-0"
              >
                <span
                  className="material-symbols-outlined text-body-md text-light-primary"
                  aria-hidden="true"
                >
                  storefront
                </span>
                <span>{currentOutletLabel}</span>
                <span
                  className="material-symbols-outlined text-body-md text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </button>

              {outletMenuOpen && (
                <div
                  role="listbox"
                  aria-label="Select Outlet"
                  className="absolute right-0 mt-2 w-72 rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-lg py-1 z-40"
                >
                  {outlets.map((outlet) => {
                    const selected = selectedOutletId === outlet.id;
                    return (
                      <button
                        key={outlet.id}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setSelectedOutletId(outlet.id);
                          setOutletMenuOpen(false);
                        }}
                        className={`w-full text-left px-gutter-lg py-gutter-sm flex items-center justify-between gap-2 hover:bg-light-surface-container-low transition-colors ${
                          selected ? 'bg-light-surface-container-low text-light-primary font-semibold' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-label text-label-md text-light-on-surface truncate">
                            {outlet.code}: {outlet.name}
                          </p>
                          <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                            Mgr: {outlet.manager}
                          </p>
                        </div>
                        {selected && (
                          <span
                            className="material-symbols-outlined text-title-md text-light-primary shrink-0"
                            aria-hidden="true"
                          >
                            check
                          </span>
                        )}
                      </button>
                    );
                  })}
                  <div className="my-1 border-t border-light-outline-variant/40" />
                  <button
                    type="button"
                    role="option"
                    aria-selected={selectedOutletId === 'all'}
                    onClick={() => {
                      setSelectedOutletId('all');
                      setOutletMenuOpen(false);
                    }}
                    className={`w-full text-left px-gutter-lg py-gutter-sm flex items-center justify-between hover:bg-light-surface-container-low transition-colors ${
                      selectedOutletId === 'all'
                        ? 'bg-light-surface-container-low text-light-primary font-semibold'
                        : ''
                    }`}
                  >
                    <span className="font-label text-label-md text-light-on-surface">
                      All Outlets ({outlets.length} Combined)
                    </span>
                    {selectedOutletId === 'all' && (
                      <span
                        className="material-symbols-outlined text-title-md text-light-primary"
                        aria-hidden="true"
                      >
                        check
                      </span>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={() => setIsCampaignModalOpen(true)}
              className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-md shadow-sm hover:bg-light-primary-container transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                campaign
              </span>
              <span>New Campaign</span>
            </button>
          </div>
        </header>

        {/* Main Screen Viewport */}
        <main className="flex-1 p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-xl">
          {children}
        </main>
      </div>

      {/* Live Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-lg bg-light-inverse-surface text-light-inverse-on-surface shadow-lg font-label text-label-md"
        >
          <span className="material-symbols-outlined text-title-md text-light-inverse-primary" aria-hidden="true">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
