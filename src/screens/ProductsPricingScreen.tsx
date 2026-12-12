import React, { useMemo, useState } from 'react';
import { MenuThumbnail } from '../components/MenuThumbnail';
import { useOms } from '../context/OmsContext';
import { IMG_CAKE, IMG_COFFEE, IMG_PASTA, IMG_TRUFFLE, IMG_WAFFLE } from '../data/seedData';
import { DietaryTag, MenuCategory, MenuItem } from '../types/oms';

const CATEGORIES: ('All' | MenuCategory)[] = [
  'All',
  'Ice Cream',
  'Cold Coffee',
  'Pasta',
  'Cakes & Pastries',
  'Waffles & Brownies',
];

const DIETARY_FILTERS: ('All' | DietaryTag)[] = ['All', 'Pure Veg', 'Eggless', 'Nut-Free', 'Vegan'];

export function ProductsPricingScreen() {
  const {
    menuItems,
    toggleMenuItemAvailability,
    toggleMenuItemBestSeller,
    updateMenuItem,
    addMenuItem,
  } = useOms();
  const [category, setCategory] = useState<'All' | MenuCategory>('All');
  const [dietaryFilter, setDietaryFilter] = useState<'All' | DietaryTag>('All');
  const [search, setSearch] = useState('');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<MenuCategory>('Ice Cream');
  const [formPrice, setFormPrice] = useState('250');
  const [formUnit, setFormUnit] = useState('Single / Double / 500ml');
  const [formDesc, setFormDesc] = useState('');

  const filtered = useMemo(() => {
    return menuItems.filter((item) => {
      if (category !== 'All' && item.category !== category) return false;
      if (dietaryFilter !== 'All' && !item.dietary.includes(dietaryFilter)) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return item.name.toLowerCase().includes(q) || item.description.toLowerCase().includes(q);
      }
      return true;
    });
  }, [menuItems, category, dietaryFilter, search]);

  const openEdit = (item: MenuItem) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormPrice(String(item.price));
    setFormUnit(item.unitLabel);
    setFormDesc(item.description);
    setIsAdding(false);
  };

  const openAdd = () => {
    setEditingItem(null);
    setFormName('');
    setFormCategory('Pasta');
    setFormPrice('290');
    setFormUnit('300g / Baked / 500g');
    setFormDesc('');
    setIsAdding(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Math.max(20, Number(formPrice) || 200);
    if (isAdding) {
      const defaultImageByCat: Record<MenuCategory, string> = {
        'Ice Cream': IMG_TRUFFLE,
        'Cold Coffee': IMG_COFFEE,
        Pasta: IMG_PASTA,
        'Cakes & Pastries': IMG_CAKE,
        'Waffles & Brownies': IMG_WAFFLE,
      };
      addMenuItem({
        name: formName.trim(),
        category: formCategory,
        price: numericPrice,
        unitLabel: formUnit.trim() || 'Serving',
        description: formDesc.trim() || 'Handcrafted artisanal dish prepared fresh to order.',
        image: defaultImageByCat[formCategory],
        dietary: ['Pure Veg', 'Eggless'],
        available: true,
        prepMins: 5,
        popular: false,
      });
      setIsAdding(false);
    } else if (editingItem) {
      updateMenuItem({
        ...editingItem,
        name: formName.trim(),
        category: formCategory,
        price: numericPrice,
        unitLabel: formUnit.trim(),
        description: formDesc.trim(),
      });
      setEditingItem(null);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Category Summary Strip */}
      <section className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-md">
        {CATEGORIES.filter((c): c is MenuCategory => c !== 'All').map((cat) => {
          const count = menuItems.filter((m) => m.category === cat).length;
          const active = category === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(active ? 'All' : cat)}
              className={`text-left rounded-lg p-gutter-md border transition-colors cursor-pointer ${
                active
                  ? 'bg-light-primary text-light-on-primary border-light-primary'
                  : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant/60 hover:bg-light-surface-container-low'
              }`}
            >
              <p
                className={`font-label text-label-sm ${
                  active ? 'text-light-on-primary-container' : 'text-light-on-surface-variant'
                }`}
              >
                {cat}
              </p>
              <p className="font-display text-headline-md tabular-nums mt-0.5">{count} Items</p>
            </button>
          );
        })}
      </section>

      {/* Filter & Action Toolbar */}
      <div className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-md">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-md bg-light-surface-container-low">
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

          <select
            value={dietaryFilter}
            onChange={(e) => setDietaryFilter(e.target.value as 'All' | DietaryTag)}
            aria-label="Filter by dietary tag"
            className="px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-label text-label-md text-light-on-surface"
          >
            {DIETARY_FILTERS.map((tag) => (
              <option key={tag} value={tag}>
                {tag === 'All' ? 'All Dietary Tags' : tag}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-md">
          <div className="relative">
            <span
              className="material-symbols-outlined text-title-md text-light-outline absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search 50 dishes..."
              className="pl-9 pr-3 py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md text-light-on-surface w-56 focus:outline-none focus:ring-2 focus:ring-light-primary"
            />
          </div>

          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            <span>Add Menu Item</span>
          </button>
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-gutter-lg items-stretch">
        {filtered.map((item) => (
          <article
            key={item.id}
            className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-sm overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="aspect-[4/3] w-full bg-light-surface-container-low relative overflow-hidden">
                <MenuThumbnail item={item} />
                {!item.available && (
                  <span className="absolute top-3 left-3 px-gutter-md py-gutter-xs rounded-full bg-light-error text-light-on-error font-label text-label-sm">
                    Sold Out
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => toggleMenuItemBestSeller(item.id)}
                  title="Toggle Home Page Best Seller spotlight"
                  className={`absolute top-3 right-3 px-gutter-md py-gutter-xs rounded-full font-label text-label-sm shadow-sm transition-colors ${
                    item.popular
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'bg-light-surface-container-lowest/90 text-light-on-surface-variant hover:text-light-primary'
                  }`}
                >
                  {item.popular ? '★ Best Seller' : '☆ Feature'}
                </button>
              </div>

              <div className="p-gutter-lg flex flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-title text-title-md text-light-on-surface leading-snug">
                    {item.name}
                  </h3>
                  <span className="font-mono text-title-md text-light-primary tabular-nums shrink-0">
                    ₹{item.price}
                  </span>
                </div>
                <p className="font-label text-label-sm text-light-secondary">
                  {item.category} · {item.unitLabel}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant line-clamp-2">
                  {item.description}
                </p>
                <p className="font-body text-body-sm text-light-outline mt-0.5">
                  {item.dietary.join(' · ')}
                </p>
              </div>
            </div>

            <div className="px-gutter-lg py-gutter-md bg-light-surface-container-low border-t border-light-outline-variant/40 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => toggleMenuItemAvailability(item.id)}
                className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm transition-colors ${
                  item.available
                    ? 'bg-success-container text-on-success-container hover:opacity-90'
                    : 'bg-light-error-container text-light-on-error-container hover:opacity-90'
                }`}
              >
                {item.available ? 'In Stock' : 'Mark Available'}
              </button>

              <button
                type="button"
                onClick={() => openEdit(item)}
                className="inline-flex items-center gap-1 font-label text-label-md text-light-primary hover:underline"
              >
                <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                  edit
                </span>
                <span>Edit Price</span>
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Add / Edit Menu Modal */}
      {(editingItem || isAdding) && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-light-on-surface/40"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-lg bg-light-surface-container-lowest border border-light-outline-variant/60 shadow-xl overflow-hidden">
            <div className="px-gutter-xl py-gutter-lg bg-light-surface-container-low border-b border-light-outline-variant/60 flex items-center justify-between">
              <h2 className="font-headline text-headline-md text-light-on-surface">
                {isAdding ? 'Add Menu Item' : 'Edit Menu Item'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditingItem(null);
                  setIsAdding(false);
                }}
                className="p-1.5 rounded-md text-light-on-surface-variant hover:bg-light-surface-container"
                aria-label="Close modal"
              >
                <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <form onSubmit={handleSave} className="p-gutter-xl flex flex-col gap-gutter-md">
              <div>
                <label className="block font-label text-label-md mb-1">Item Name</label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
                />
              </div>
              <div className="grid grid-cols-2 gap-gutter-md">
                <div>
                  <label className="block font-label text-label-md mb-1">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as MenuCategory)}
                    className="w-full px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
                  >
                    {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-label text-label-md mb-1">Price (₹)</label>
                  <input
                    type="number"
                    required
                    min={20}
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="w-full px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-mono text-mono-md tabular-nums"
                  />
                </div>
              </div>
              <div>
                <label className="block font-label text-label-md mb-1">Portion / Variants</label>
                <input
                  type="text"
                  value={formUnit}
                  onChange={(e) => setFormUnit(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
                />
              </div>
              <div>
                <label className="block font-label text-label-md mb-1">Description</label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  className="w-full px-gutter-md py-gutter-sm rounded-md border border-light-outline-variant bg-light-surface-bright font-body text-body-md"
                />
              </div>
              <div className="flex justify-end gap-gutter-md pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setEditingItem(null);
                    setIsAdding(false);
                  }}
                  className="px-gutter-lg py-gutter-sm rounded-full font-label text-label-md text-light-on-surface-variant"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-gutter-xl py-gutter-sm rounded-full bg-light-primary text-light-on-primary font-label text-label-md"
                >
                  Save Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
