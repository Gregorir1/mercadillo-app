import React, { useState } from 'react';
import { ChevronRight, Clock, RefreshCw, Sparkles } from 'lucide-react';
import { STORES } from '../data/ingredients';
import { BlockPlan, MealType, PlannedMeal } from '../types/mercadillo';
import { formatCOP, getBlockDayRange } from '../utils/format';
import { MealPhoto } from '../components/MealPhoto';

interface RecipesScreenProps {
  plan: BlockPlan;
  onOpenMeal: (meal: PlannedMeal) => void;
  onRegenerateBlock: () => void;
}

const MEAL_STYLE: Record<MealType, { label: string; bg: string }> = {
  desayuno: { label: 'Desayuno', bg: 'bg-[#C5DDFC]' },
  almuerzo: { label: 'Almuerzo', bg: 'bg-[#FFC764]' },
  cena: { label: 'Cena', bg: 'bg-[#FBD2F0]' },
};

export const RecipesScreen: React.FC<RecipesScreenProps> = ({
  plan,
  onOpenMeal,
  onRegenerateBlock,
}) => {
  const [dayFilter, setDayFilter] = useState<'all' | number>('all');
  const { start, end } = getBlockDayRange(plan.bloque_numero);

  const visibleDays =
    dayFilter === 'all' ? plan.dias : plan.dias.filter((d) => d.dia_index === dayFilter);

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex items-start justify-between gap-3 pt-1">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#141416] tracking-tight">
            Recetas del bloque
          </h1>
          <p className="text-xs sm:text-sm text-[#141416]/60 font-medium mt-0.5">
            9 comidas · Bloque {plan.bloque_numero} (Días {start} al {end})
          </p>
        </div>

        <button
          type="button"
          onClick={onRegenerateBlock}
          className="min-h-[44px] px-4 rounded-full bg-[#F4F4F6] hover:bg-[#EAEAEF] text-[#141416] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Nuevo menú</span>
        </button>
      </header>

      {/* Day Filter Capsules */}
      <div
        role="tablist"
        aria-label="Filtrar recetas por día"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={dayFilter === 'all'}
          onClick={() => setDayFilter('all')}
          className={`min-h-[42px] px-4 rounded-full text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            dayFilter === 'all'
              ? 'bg-[#141416] text-white'
              : 'bg-[#F4F4F6] text-[#141416]/75 hover:bg-[#EAEAEF]'
          }`}
        >
          Todos (9)
        </button>

        {plan.dias.map((day) => {
          const active = dayFilter === day.dia_index;
          return (
            <button
              key={day.dia_numero}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setDayFilter(day.dia_index)}
              className={`min-h-[42px] px-4 rounded-full text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#141416] text-white'
                  : 'bg-[#F4F4F6] text-[#141416]/75 hover:bg-[#EAEAEF]'
              }`}
            >
              Día {day.dia_numero}
            </button>
          );
        })}
      </div>

      {/* Days & Meals Grid with Real Food Photography */}
      <div className="space-y-6">
        {visibleDays.map((day) => {
          const meals: PlannedMeal[] = [day.desayuno, day.almuerzo, day.cena];
          const dayTotal = meals.reduce((sum, m) => sum + m.costo_total, 0);

          return (
            <section key={day.dia_numero} className="space-y-3">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-lg font-bold text-[#141416]">
                  Día {day.dia_numero}
                </h2>
                <span className="text-xs font-semibold text-[#141416]/55 tabular-nums">
                  Consumo estimado: {formatCOP(dayTotal)}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {meals.map((meal) => {
                  const style = MEAL_STYLE[meal.tipo];
                  const stores = meal.tiendas_principales
                    .map((s) => STORES[s].nombreCorto)
                    .join(' · ');

                  return (
                    <button
                      key={`${day.dia_numero}-${meal.tipo}`}
                      type="button"
                      onClick={() => onOpenMeal(meal)}
                      className={`group ${style.bg} rounded-[28px] p-3.5 text-left flex flex-col justify-between transition-transform duration-200 active:scale-[0.985] cursor-pointer overflow-hidden`}
                    >
                      <div>
                        {/* Appetizing Top Food Photo */}
                        <MealPhoto
                          key={meal.receta.id}
                          recipe={meal.receta}
                          className="w-full aspect-[16/10] rounded-[20px] mb-3"
                        />

                        <div className="px-1">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-[#141416]/75 mb-1.5">
                            <span className="inline-flex items-center gap-1.5">
                              <span>{style.label}</span>
                              {meal.coincidencias_preferencia && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#141416] text-white text-[10px] font-bold">
                                  <Sparkles className="w-2.5 h-2.5" />
                                  Priorizado
                                </span>
                              )}
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock className="w-3.5 h-3.5" />
                              {meal.receta.tiempo_min} min
                            </span>
                          </div>

                          <h3 className="font-display text-base sm:text-lg font-bold text-[#141416] leading-snug">
                            {meal.receta.nombre}
                          </h3>
                          <p className="text-xs text-[#141416]/70 mt-1 line-clamp-2 leading-relaxed">
                            {meal.receta.descripcion}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 px-1 flex items-center justify-between gap-2">
                        <div className="text-xs tabular-nums">
                          <p className="font-extrabold text-[#141416]">
                            {formatCOP(meal.costo_por_porcion)} / porción
                          </p>
                          <p className="text-[#141416]/65 font-semibold mt-0.5">
                            {meal.porciones}{' '}
                            {meal.porciones === 1 ? 'porción' : 'porciones'} · {stores}
                          </p>
                        </div>

                        <span className="w-9 h-9 rounded-full bg-white/70 flex items-center justify-center text-[#141416] shrink-0">
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
