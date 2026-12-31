import React, { useEffect } from 'react';
import { CheckCircle2, Clock, RefreshCw, Store, Users, X } from 'lucide-react';
import { STORES } from '../data/ingredients';
import { PlannedMeal } from '../types/mercadillo';
import { formatCOP, formatQuantity } from '../utils/format';
import { MealPhoto } from './MealPhoto';

interface RecipeDetailModalProps {
  meal: PlannedMeal | null;
  onClose: () => void;
  onSwapMeal: (diaIndex: number, tipo: PlannedMeal['tipo']) => void;
}

const MEAL_THEME: Record<
  PlannedMeal['tipo'],
  { label: string; bg: string }
> = {
  desayuno: { label: 'Desayuno', bg: 'bg-[#C5DDFC]' },
  almuerzo: { label: 'Almuerzo', bg: 'bg-[#FFC764]' },
  cena: { label: 'Cena', bg: 'bg-[#F68CD9]' },
};

export const RecipeDetailModal: React.FC<RecipeDetailModalProps> = ({
  meal,
  onClose,
  onSwapMeal,
}) => {
  useEffect(() => {
    if (!meal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [meal, onClose]);

  if (!meal) return null;

  const theme = MEAL_THEME[meal.tipo];
  const storeLabels = meal.tiendas_principales
    .map((s) => STORES[s].nombreCorto)
    .join(' · ');

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#141416]/55 backdrop-blur-xs sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="recipe-modal-title"
    >
      <div
        className="w-full max-w-lg max-h-[90vh] bg-white rounded-t-[32px] sm:rounded-[32px] shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Hero Culinary Photograph */}
        <div className="relative h-52 sm:h-60 w-full shrink-0 overflow-hidden bg-[#141416]">
          <MealPhoto
            key={meal.receta.id}
            recipe={meal.receta}
            priority
            className="w-full h-full rounded-none"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-black/20"
            aria-hidden="true"
          />

          {/* Mobile drag handle over photo */}
          <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-10 h-1.5 rounded-full bg-white/60 sm:hidden" />

          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar receta"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white/90 hover:bg-white text-[#141416] flex items-center justify-center shadow-md transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Photo bottom caption */}
          <div className="absolute bottom-4 left-5 right-5 text-white">
            <div className="flex items-center flex-wrap gap-x-2 gap-y-1 text-xs font-semibold text-white/90 mb-1">
              <span>{theme.label}</span>
              <span aria-hidden="true">·</span>
              <span>Día {meal.dia_numero}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {meal.receta.tiempo_min} min
              </span>
            </div>
            <h2
              id="recipe-modal-title"
              className="font-display text-2xl font-bold text-white leading-tight text-balance"
            >
              {meal.receta.nombre}
            </h2>
          </div>
        </div>

        {/* Soft Pastel Info Strip */}
        <div className={`${theme.bg} px-6 py-3.5 shrink-0`}>
          <p className="text-xs sm:text-sm text-[#141416]/80 leading-snug">
            {meal.receta.descripcion}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-[#141416]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <Users className="w-4 h-4 opacity-70" />
              {meal.porciones} {meal.porciones === 1 ? 'porción' : 'porciones'}
            </span>
            <span className="font-extrabold tabular-nums">
              {formatCOP(meal.costo_por_porcion)} / porción
            </span>
            <span className="inline-flex items-center gap-1 font-semibold text-[#141416]/80">
              <Store className="w-3.5 h-3.5" />
              {storeLabels}
            </span>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {/* Ingredients */}
          <section>
            <div className="flex items-baseline justify-between mb-3">
              <h3 className="font-display text-base font-bold text-[#141416]">
                Ingredientes ({meal.ingredientes.length})
              </h3>
              <span className="text-xs font-medium text-[#141416]/60 tabular-nums">
                Total plato: {formatCOP(meal.costo_total, true)}
              </span>
            </div>

            <ul className="divide-y divide-[#141416]/6">
              {meal.ingredientes.map((ing) => (
                <li
                  key={ing.ingrediente_id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#141416]">
                        {ing.nombre}
                      </span>
                      {ing.en_nevera && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          En nevera
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#141416]/60">
                      {formatQuantity(ing.cantidad_total, ing.unidad_base)}
                      {ing.nota ? ` · ${ing.nota}` : ''} · {STORES[ing.tienda_recomendada].nombreCorto}
                    </p>
                  </div>
                  <span className="text-sm font-semibold text-[#141416] tabular-nums shrink-0">
                    {ing.en_nevera ? '$0' : formatCOP(ing.costo_proporcional)}
                  </span>
                </li>
              ))}
            </ul>
          </section>

          {/* Preparation Steps */}
          <section>
            <h3 className="font-display text-base font-bold text-[#141416] mb-3">
              Preparación paso a paso
            </h3>
            <ol className="space-y-3">
              {meal.receta.pasos.map((paso, idx) => (
                <li key={idx} className="flex items-start gap-3">
                  <span
                    className={`w-7 h-7 rounded-full ${theme.bg} text-[#141416] font-display font-bold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums`}
                  >
                    {idx + 1}
                  </span>
                  <p className="text-sm text-[#141416]/85 leading-relaxed">{paso}</p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Sticky Footer Actions */}
        <div className="px-6 py-4 border-t border-[#141416]/8 bg-white flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onSwapMeal(meal.dia_index, meal.tipo)}
            className="flex-1 min-h-[48px] rounded-full bg-[#F4F4F6] hover:bg-[#EAEAEF] text-[#141416] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap px-4"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Cambiar plato</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[48px] rounded-full bg-[#141416] hover:bg-[#27272B] text-white text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap px-4"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
};
