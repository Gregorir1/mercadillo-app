import React, { useState } from 'react';
import { Ban, Plus, ShoppingBag, ShoppingCart, Sparkles, X } from 'lucide-react';
import { INGREDIENTS_DATASET } from '../data/ingredients';
import { CustomPreference, Ingredient } from '../types/mercadillo';
import {
  hasRecipeIngredientMatch,
  parseCustomPreferencesInput,
} from '../utils/customPreferences';

interface CustomPreferencesEditorProps {
  preferences: CustomPreference[];
  onChange: (next: CustomPreference[]) => void;
  catalog?: Ingredient[];
  compact?: boolean;
}

export const CustomPreferencesEditor: React.FC<CustomPreferencesEditorProps> = ({
  preferences,
  onChange,
  catalog = INGREDIENTS_DATASET,
  compact = false,
}) => {
  const [draft, setDraft] = useState('');

  const handleAdd = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const newlyParsed = parseCustomPreferencesInput(trimmed, preferences, catalog);
    if (newlyParsed.length > 0) {
      onChange([...preferences, ...newlyParsed]);
    }
    setDraft('');
  };

  const handleRemove = (id: string) => {
    onChange(preferences.filter((p) => p.id !== id));
  };

  const getChipStyle = (pref: CustomPreference) => {
    if (pref.tipo === 'evitar') {
      return {
        wrapper: 'bg-[#FEE2E2] text-[#991B1B] border border-[#FECACA]',
        badge: 'Evitar',
        Icon: Ban,
      };
    }
    if (pref.tipo === 'priorizar') {
      const goesToMenu =
        pref.esCategoria || hasRecipeIngredientMatch(pref.ingredientesRelacionados);
      if (goesToMenu) {
        return {
          wrapper: 'bg-[#B5A6F8]/35 text-[#141416] border border-[#B5A6F8]/70',
          badge: 'Menú',
          Icon: Sparkles,
        };
      }
      return {
        wrapper: 'bg-[#DCFCE7] text-[#14532D] border border-[#86EFAC]',
        badge: 'Mi Mercado',
        Icon: ShoppingCart,
      };
    }
    return {
      wrapper: 'bg-[#FFF4DC] text-[#141416] border border-[#FFC764]',
      badge: 'Extra',
      Icon: ShoppingBag,
    };
  };

  return (
    <div className="space-y-3">
      <div>
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-base font-bold text-[#141416]">
            Preferencias personalizadas y alimentos
          </h3>
          {compact && (
            <span className="text-[11px] font-semibold text-[#141416]/45">
              Opcional
            </span>
          )}
        </div>
        <p className="text-xs text-[#141416]/60 mt-0.5 leading-snug">
          Buscamos en los {catalog.length} ingredientes del catálogo: priorizamos en el menú, sumamos directo a Mi Mercado con precios reales o enviamos lo nuevo a Extras.
        </p>
      </div>

      <div className="flex items-start gap-2">
        <textarea
          rows={2}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              handleAdd();
            }
          }}
          placeholder="Ej: Priorizar pescados, no me gusta el cerdo, incluir salmón, aguacate hass, café molido..."
          className="flex-1 min-h-[54px] px-3.5 py-2.5 rounded-[18px] bg-white text-xs sm:text-sm font-medium text-[#141416] placeholder:text-[#141416]/40 resize-none focus:outline-none focus:ring-2 focus:ring-[#141416]"
        />
        <button
          type="button"
          onClick={handleAdd}
          disabled={!draft.trim()}
          className="min-h-[54px] px-4 rounded-[18px] bg-[#141416] hover:bg-[#27272B] disabled:opacity-35 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar</span>
        </button>
      </div>

      {preferences.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-0.5">
          {preferences.map((pref) => {
            const { wrapper, badge, Icon } = getChipStyle(pref);
            return (
              <span
                key={pref.id}
                className={`inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full text-xs font-bold ${wrapper}`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" />
                <span className="max-w-[200px] truncate">{pref.texto}</span>
                <span className="text-[10px] font-extrabold opacity-70 px-1">
                  · {badge}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemove(pref.id)}
                  aria-label={`Quitar preferencia ${pref.texto}`}
                  className="w-5 h-5 rounded-full hover:bg-[#141416]/12 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
};
