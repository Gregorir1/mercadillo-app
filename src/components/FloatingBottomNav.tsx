import React from 'react';
import { BookOpen, Home, ShoppingCart, SlidersHorizontal } from 'lucide-react';
import { NavTab } from '../types/mercadillo';

interface FloatingBottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  pendingItemsCount: number;
}

const NAV_ITEMS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'inicio', label: 'Inicio', icon: Home },
  { id: 'recetas', label: 'Recetas', icon: BookOpen },
  { id: 'compras', label: 'Compras', icon: ShoppingCart },
  { id: 'ajustes', label: 'Ajustes', icon: SlidersHorizontal },
];

export const FloatingBottomNav: React.FC<FloatingBottomNavProps> = ({
  activeTab,
  onSelectTab,
  pendingItemsCount,
}) => {
  return (
    <nav
      aria-label="Navegación principal"
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-[360px]"
    >
      <div className="bg-[#141416] rounded-full p-2 shadow-[0_14px_34px_rgba(20,20,22,0.28)] flex items-center justify-between gap-1">
        {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              className={`relative flex items-center justify-center rounded-full transition-all duration-200 cursor-pointer min-w-[52px] min-h-[52px] flex-1 ${
                isActive
                  ? 'bg-white text-[#141416] shadow-xs'
                  : 'text-white/65 hover:text-white'
              }`}
            >
              <Icon className="w-[22px] h-[22px]" />
              {id === 'compras' && pendingItemsCount > 0 && !isActive && (
                <span className="absolute top-2.5 right-4 min-w-[16px] h-[16px] px-1 rounded-full bg-[#F68CD9] text-[#141416] text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {pendingItemsCount > 9 ? '9+' : pendingItemsCount}
                </span>
              )}
              <span className="sr-only">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
