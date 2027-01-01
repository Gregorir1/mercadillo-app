import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  RefreshCw,
  Search,
  Shuffle,
  Store,
  Users,
  X,
} from 'lucide-react';
import { INGREDIENTS_DATASET, STORES } from '../data/ingredients';
import { RECIPES_CATALOG } from '../data/recipes';
import { estimateRecipeCost } from '../engine/planner';
import {
  BlockPlan,
  Ingredient,
  MealType,
  PlannedMeal,
  Recipe,
  UserSettings,
} from '../types/mercadillo';
import { formatCOP, formatQuantity } from '../utils/format';
import { MealPhoto } from './MealPhoto';

interface RecipeDetailModalProps {
  meal: PlannedMeal | null;
  plan: BlockPlan;
  settings: UserSettings;
  catalog: Ingredient[];
  onClose: () => void;
  onSwapMeal: (diaIndex: number, tipo: MealType, preferredRecipeIds?: string[]) => void;
  onSelectReplacementMeal: (diaIndex: number, tipo: MealType, recipeId: string) => void;
}

const MEAL_THEME: Record<
  MealType,
  { label: string; bg: string }
> = {
  desayuno: { label: 'Desayuno', bg: 'bg-[#C5DDFC]' },
  almuerzo: { label: 'Almuerzo', bg: 'bg-[#FFC764]' },
  cena: { label: 'Cena', bg: 'bg-[#F68CD9]' },
};

type ProteinFilterId =
  | 'todos'
  | 'cerdo'
  | 'pollo'
  | 'res'
  | 'pescado'
  | 'huevo'
  | 'granos'
  | 'vegetariano';

interface ProteinFilterDef {
  id: ProteinFilterId;
  label: string;
  matches: (recipe: Recipe) => boolean;
}

const PROTEIN_FILTERS: ProteinFilterDef[] = [
  {
    id: 'todos',
    label: 'Todos',
    matches: () => true,
  },
  {
    id: 'cerdo',
    label: 'Cerdo',
    matches: (r) =>
      r.contiene_cerdo ||
      r.ingredientes.some((i) =>
        ['lomo_cerdo', 'chuleta_cerdo', 'jamon'].includes(i.ingrediente_id)
      ),
  },
  {
    id: 'pollo',
    label: 'Pollo',
    matches: (r) =>
      r.ingredientes.some((i) =>
        ['pechuga_pollo', 'muslos_pollo', 'alas_pollo'].includes(i.ingrediente_id)
      ),
  },
  {
    id: 'res',
    label: 'Res',
    matches: (r) =>
      r.ingredientes.some((i) =>
        ['carne_molida', 'lomo_res', 'sobrebarriga'].includes(i.ingrediente_id)
      ),
  },
  {
    id: 'pescado',
    label: 'Pescado / Atún',
    matches: (r) =>
      r.ingredientes.some((i) =>
        ['tilapia', 'atun_lata', 'salmon_filete', 'trucha_filete', 'robalo_filete'].includes(
          i.ingrediente_id
        )
      ),
  },
  {
    id: 'huevo',
    label: 'Huevo',
    matches: (r) => r.ingredientes.some((i) => i.ingrediente_id === 'huevos_aa'),
  },
  {
    id: 'granos',
    label: 'Granos',
    matches: (r) =>
      r.ingredientes.some((i) =>
        ['lentejas', 'frijoles', 'frijol_caraota', 'garbanzos', 'arveja'].includes(
          i.ingrediente_id
        )
      ),
  },
  {
    id: 'vegetariano',
    label: 'Vegetariano',
    matches: (r) => r.es_vegetariano,
  },
];

function normalizeSearch(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

export const RecipeDetailModal: React.FC<RecipeDetailModalProps> = ({
  meal,
  plan,
  settings,
  catalog,
  onClose,
  onSwapMeal,
  onSelectReplacementMeal,
}) => {
  const [isSwapMode, setIsSwapMode] = useState(false);
  const [proteinFilter, setProteinFilter] = useState<ProteinFilterId>('todos');
  const [ingredientQuery, setIngredientQuery] = useState('');

  // Resetear el selector al cambiar de plato o cerrar el modal
  useEffect(() => {
    setIsSwapMode(false);
    setProteinFilter('todos');
    setIngredientQuery('');
  }, [meal?.receta.id, meal?.dia_index, meal?.tipo]);

  useEffect(() => {
    if (!meal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isSwapMode) {
          setIsSwapMode(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [meal, isSwapMode, onClose]);

  const activeCatalog = catalog.length > 0 ? catalog : INGREDIENTS_DATASET;
  const ingredientsById = useMemo(
    () => Object.fromEntries(activeCatalog.map((i) => [i.id, i])),
    [activeCatalog]
  );

  const sobrantesSet = useMemo(
    () => new Set(settings.sobrantesNevera),
    [settings.sobrantesNevera]
  );

  // Recetas del mismo tipo de comida disponibles para reemplazar
  const sameTypeCandidates = useMemo(() => {
    if (!meal) return [];
    return RECIPES_CATALOG.filter(
      (r) => r.tipo === meal.tipo && r.id !== meal.receta.id
    );
  }, [meal]);

  // Chips de proteína que tienen al menos 1 preparación disponible para este tipo de comida
  const availableFilters = useMemo(() => {
    return PROTEIN_FILTERS.filter(
      (f) => f.id === 'todos' || sameTypeCandidates.some((r) => f.matches(r))
    );
  }, [sameTypeCandidates]);

  // Recetas ya usadas en otros días del mismo bloque para ese tipo de comida
  const usedInOtherDays = useMemo(() => {
    if (!meal) return new Set<string>();
    const ids = new Set<string>();
    for (const day of plan.dias) {
      if (day.dia_index === meal.dia_index) continue;
      const otherRecipeId =
        meal.tipo === 'desayuno'
          ? day.desayuno.receta.id
          : meal.tipo === 'almuerzo'
            ? day.almuerzo.receta.id
            : day.cena.receta.id;
      ids.add(otherRecipeId);
    }
    return ids;
  }, [meal, plan.dias]);

  // Lista filtrada por chip de proteína + búsqueda libre de ingrediente/plato
  const filteredCandidates = useMemo(() => {
    if (!meal) return [];
    const activeFilterDef =
      PROTEIN_FILTERS.find((f) => f.id === proteinFilter) ?? PROTEIN_FILTERS[0];
    const queryNorm = normalizeSearch(ingredientQuery);

    const matched = sameTypeCandidates.filter((recipe) => {
      if (!activeFilterDef.matches(recipe)) return false;
      if (!queryNorm) return true;

      const haystackParts: string[] = [
        recipe.nombre,
        recipe.descripcion,
        recipe.contiene_cerdo ? 'cerdo puerco' : '',
        recipe.es_vegetariano ? 'vegetariano sin carne' : '',
      ];
      for (const ri of recipe.ingredientes) {
        const ing = ingredientsById[ri.ingrediente_id];
        if (ing) haystackParts.push(ing.nombre, ing.categoria);
        haystackParts.push(ri.ingrediente_id.replace(/_/g, ' '));
      }

      const haystack = normalizeSearch(haystackParts.join(' '));
      return haystack.includes(queryNorm);
    });

    return matched
      .map((recipe) => {
        const totalCost = estimateRecipeCost(
          recipe,
          settings.personas,
          settings.tiendasActivas,
          sobrantesSet,
          ingredientsById
        );
        const perPortion = Math.round(totalCost / Math.max(1, settings.personas));
        const inOtherDay = usedInOtherDays.has(recipe.id);
        return { recipe, perPortion, inOtherDay };
      })
      .sort((a, b) => {
        if (a.inOtherDay !== b.inOtherDay) return a.inOtherDay ? 1 : -1;
        return a.perPortion - b.perPortion;
      });
  }, [
    meal,
    sameTypeCandidates,
    proteinFilter,
    ingredientQuery,
    ingredientsById,
    settings.personas,
    settings.tiendasActivas,
    sobrantesSet,
    usedInOtherDays,
  ]);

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
        {!isSwapMode ? (
          <>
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
                onClick={() => setIsSwapMode(true)}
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
          </>
        ) : (
          <>
            {/* Swap Picker Header */}
            <div className={`${theme.bg} px-5 pt-4 pb-4 shrink-0 space-y-3`}>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setIsSwapMode(false)}
                  className="min-h-[38px] px-3 rounded-full bg-white/75 hover:bg-white text-[#141416] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Volver</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Cerrar"
                  className="w-9 h-9 rounded-full bg-white/75 hover:bg-white text-[#141416] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <p className="text-xs font-bold text-[#141416]/70">
                  Cambiar {theme.label.toLowerCase()} · Día {meal.dia_numero}
                </p>
                <h2
                  id="recipe-modal-title"
                  className="font-display text-xl font-extrabold text-[#141416] mt-0.5 leading-tight"
                >
                  Elige proteína o ingrediente
                </h2>
                <p className="text-xs text-[#141416]/75 mt-0.5">
                  Toca una preparación para actualizar este plato y tu lista de Mi Mercado.
                </p>
              </div>

              {/* Search by ingredient or dish */}
              <div className="relative">
                <Search className="w-4 h-4 text-[#141416]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={ingredientQuery}
                  onChange={(e) => setIngredientQuery(e.target.value)}
                  placeholder="Buscar ingrediente o plato (ej. cerdo, chuleta, pasta, atún...)"
                  className="w-full min-h-[44px] pl-10 pr-9 rounded-full bg-white text-xs sm:text-sm font-medium text-[#141416] placeholder:text-[#141416]/45 focus:outline-none focus:ring-2 focus:ring-[#141416]"
                />
                {ingredientQuery && (
                  <button
                    type="button"
                    onClick={() => setIngredientQuery('')}
                    aria-label="Limpiar búsqueda"
                    className="w-7 h-7 rounded-full hover:bg-[#141416]/8 flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 text-[#141416]/60 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Protein / Preference Quick Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                {availableFilters.map((filter) => {
                  const active = proteinFilter === filter.id;
                  return (
                    <button
                      key={filter.id}
                      type="button"
                      onClick={() => setProteinFilter(filter.id)}
                      aria-pressed={active}
                      className={`min-h-[36px] px-3.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#141416] text-white'
                          : 'bg-white/75 text-[#141416] hover:bg-white'
                      }`}
                    >
                      {filter.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filtered Candidate Recipes List */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2.5 bg-white">
              {filteredCandidates.length === 0 ? (
                <div className="rounded-[24px] bg-[#F7F7F9] p-6 text-center space-y-2">
                  <p className="font-display text-sm font-bold text-[#141416]">
                    No encontramos preparaciones con ese filtro
                  </p>
                  <p className="text-xs text-[#141416]/60">
                    Prueba con otra proteína (cerdo, pollo, res, pescado, granos) o borra el texto de búsqueda.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setProteinFilter('todos');
                      setIngredientQuery('');
                    }}
                    className="mt-1 min-h-[38px] px-4 rounded-full bg-[#141416] text-white text-xs font-bold cursor-pointer"
                  >
                    Ver todas las opciones
                  </button>
                </div>
              ) : (
                filteredCandidates.map(({ recipe, perPortion, inOtherDay }) => {
                  const keyIngredients = recipe.ingredientes
                    .slice(0, 3)
                    .map((ri) => ingredientsById[ri.ingrediente_id]?.nombre)
                    .filter(Boolean)
                    .join(' · ');

                  return (
                    <button
                      key={recipe.id}
                      type="button"
                      onClick={() =>
                        onSelectReplacementMeal(meal.dia_index, meal.tipo, recipe.id)
                      }
                      className="w-full p-2.5 rounded-[22px] bg-[#F7F7F9] hover:bg-[#EFEFF4] active:scale-[0.99] transition-all flex items-center gap-3 text-left cursor-pointer"
                    >
                      <div className="w-20 h-20 rounded-[16px] overflow-hidden shrink-0 bg-[#E8E8EC]">
                        <MealPhoto
                          key={recipe.id}
                          recipe={recipe}
                          className="w-full h-full rounded-[16px]"
                        />
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-display text-sm font-bold text-[#141416] leading-snug line-clamp-2">
                            {recipe.nombre}
                          </h3>
                        </div>
                        <p className="text-[11px] text-[#141416]/60 truncate">
                          {keyIngredients}
                        </p>
                        <div className="flex items-center flex-wrap gap-x-2.5 gap-y-0.5 text-[11px] font-bold text-[#141416]">
                          <span className="tabular-nums">
                            {formatCOP(perPortion)} / porción
                          </span>
                          <span className="text-[#141416]/50 font-semibold inline-flex items-center gap-0.5">
                            <Clock className="w-3 h-3" />
                            {recipe.tiempo_min} min
                          </span>
                          {inOtherDay && (
                            <span className="text-[10px] font-semibold text-[#141416]/50">
                              · Ya en otro día
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            {/* Swap Picker Footer */}
            <div className="px-5 py-3.5 border-t border-[#141416]/8 bg-white flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                disabled={filteredCandidates.length === 0}
                onClick={() =>
                  onSwapMeal(
                    meal.dia_index,
                    meal.tipo,
                    filteredCandidates.map((c) => c.recipe.id)
                  )
                }
                className="flex-1 min-h-[46px] rounded-full bg-[#141416] hover:bg-[#27272B] disabled:opacity-35 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer px-4"
              >
                <Shuffle className="w-4 h-4" />
                <span>Elegir al azar</span>
              </button>
              <button
                type="button"
                onClick={() => setIsSwapMode(false)}
                className="min-h-[46px] px-5 rounded-full bg-[#F4F4F6] hover:bg-[#EAEAEF] text-[#141416] text-xs sm:text-sm font-bold transition-colors cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
