import { MenuCategory, MenuItem } from '../types/oms';

interface MenuThumbnailProps {
  item: MenuItem;
  className?: string;
}

const CATEGORY_ICONS: Record<MenuCategory, string> = {
  'Ice Cream': 'icecream',
  'Cold Coffee': 'local_cafe',
  Pasta: 'ramen_dining',
  'Cakes & Pastries': 'cake',
  'Waffles & Brownies': 'bakery_dining',
};

export function MenuThumbnail({ item, className = 'w-full h-full' }: MenuThumbnailProps) {
  if (item.image) {
    return (
      <img
        src={item.image}
        alt={item.name}
        referrerPolicy="no-referrer"
        className={`${className} object-cover ${item.available ? 'opacity-100' : 'opacity-45 grayscale'}`}
      />
    );
  }

  const from = item.artworkColor?.from ?? '#FFF7E8';
  const to = item.artworkColor?.to ?? '#F3E1C8';
  const accent = item.artworkColor?.accent ?? '#5C2E14';
  const note = item.artworkColor?.note ?? item.category;
  const icon = CATEGORY_ICONS[item.category];

  return (
    <div
      className={`${className} flex flex-col items-center justify-center p-3 text-center select-none ${
        item.available ? '' : 'opacity-45 grayscale'
      }`}
      style={{
        background: `linear-gradient(135deg, ${from} 0%, ${to} 100%)`,
      }}
    >
      <div
        className="w-12 h-12 rounded-full flex items-center justify-center mb-2 shadow-sm"
        style={{ backgroundColor: '#FFFFFFCC', color: accent }}
      >
        <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
          {icon}
        </span>
      </div>
      <span
        className="font-label text-label-sm tracking-wide leading-tight px-2"
        style={{ color: accent }}
      >
        {note}
      </span>
    </div>
  );
}
