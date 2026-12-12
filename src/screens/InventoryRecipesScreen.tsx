import { useState } from 'react';
import { useOms } from '../context/OmsContext';

export function InventoryRecipesScreen() {
  const { ingredients, restockIngredient } = useOms();
  const [filterLowOnly, setFilterLowOnly] = useState(false);

  const displayed = filterLowOnly
    ? ingredients.filter((i) => i.stockQty < i.reorderLevel)
    : ingredients;

  const lowCount = ingredients.filter((i) => i.stockQty < i.reorderLevel).length;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <div className="rounded-lg bg-light-surface-container-lowest p-gutter-lg border border-light-outline-variant/60 flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-title text-title-lg text-light-on-surface">
            Pantry Stock &amp; Recipe Mapping
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant">
            {lowCount > 0
              ? `${lowCount} ingredients below minimum reorder threshold`
              : 'All ingredients stocked above reorder thresholds'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-md bg-light-surface-container-low">
          <button
            type="button"
            onClick={() => setFilterLowOnly(false)}
            className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors ${
              !filterLowOnly
                ? 'bg-light-primary text-light-on-primary shadow-sm'
                : 'text-light-on-surface-variant'
            }`}
          >
            All Ingredients ({ingredients.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterLowOnly(true)}
            className={`px-gutter-md py-gutter-xs rounded-sm font-label text-label-md transition-colors ${
              filterLowOnly
                ? 'bg-warning text-on-warning shadow-sm'
                : 'text-light-on-surface-variant'
            }`}
          >
            Low Stock ({lowCount})
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-gutter-lg items-stretch">
        {displayed.map((ing) => {
          const isLow = ing.stockQty < ing.reorderLevel;
          const fillPct = Math.min(100, Math.round((ing.stockQty / (ing.reorderLevel * 2)) * 100));
          return (
            <article
              key={ing.id}
              className="rounded-lg bg-light-surface-container-lowest p-gutter-xl border border-light-outline-variant/60 shadow-sm flex flex-col justify-between gap-gutter-md"
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      {ing.category}
                    </span>
                    <h3 className="font-title text-title-md text-light-on-surface">{ing.name}</h3>
                  </div>
                  <span
                    className={`px-gutter-md py-gutter-xs rounded-full font-label text-label-sm shrink-0 ${
                      isLow
                        ? 'bg-warning-container text-on-warning-container'
                        : 'bg-success-container text-on-success-container'
                    }`}
                  >
                    {isLow ? 'Low Stock' : 'Optimal'}
                  </span>
                </div>

                <div className="flex items-baseline justify-between mt-3 mb-1">
                  <span className="font-display text-headline-md text-light-on-surface tabular-nums">
                    {ing.stockQty} {ing.unit}
                  </span>
                  <span className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                    Min: {ing.reorderLevel} {ing.unit}
                  </span>
                </div>

                <div className="w-full h-2 rounded-full bg-light-surface-container overflow-hidden mb-4">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      isLow ? 'bg-warning' : 'bg-success'
                    }`}
                    style={{ width: `${fillPct}%` }}
                  />
                </div>

                <div className="text-body-sm text-light-on-surface-variant flex flex-col gap-1">
                  <p>
                    <strong className="font-semibold text-light-on-surface">Supplier:</strong>{' '}
                    {ing.supplier}
                  </p>
                  <p>
                    <strong className="font-semibold text-light-on-surface">Used in recipes:</strong>{' '}
                    {ing.usedIn.join(', ')}
                  </p>
                  <p>
                    <strong className="font-semibold text-light-on-surface">Last restocked:</strong>{' '}
                    {ing.lastRestocked}
                  </p>
                </div>
              </div>

              <div className="pt-gutter-md border-t border-light-outline-variant/40 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => restockIngredient(ing.id, 5)}
                  className="flex-1 py-gutter-sm px-gutter-md rounded-full bg-light-primary text-light-on-primary font-label text-label-md hover:bg-light-primary-container transition-colors"
                >
                  Restock +5 {ing.unit}
                </button>
                <button
                  type="button"
                  onClick={() => restockIngredient(ing.id, 10)}
                  className="py-gutter-sm px-gutter-md rounded-full border border-light-outline-variant font-label text-label-md text-light-on-surface hover:bg-light-surface-container-low"
                >
                  +10 {ing.unit}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
