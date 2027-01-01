import React from 'react';
import {
  ChefHat,
  ChevronRight,
  RefreshCw,
  ShoppingBasket,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { STORES } from '../data/ingredients';
import { BlockPlan, NavTab, PlannedMeal, UserSettings } from '../types/mercadillo';
import { formatCOP, getBlockDayRange } from '../utils/format';
import { APP_LOGO_URL, AvatarIllustration } from '../components/BentoIllustrations';
import { MealPhoto } from '../components/MealPhoto';

interface HomeScreenProps {
  plan: BlockPlan;
  settings: UserSettings;
  selectedDayIndex: number;
  onSelectDayIndex: (index: number) => void;
  onOpenMeal: (meal: PlannedMeal) => void;
  onRegenerateBlock: () => void;
  onNavigate: (tab: NavTab) => void;
  isRegenerating: boolean;
  ultimaActualizacion: string | null;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  plan,
  settings,
  selectedDayIndex,
  onSelectDayIndex,
  onOpenMeal,
  onRegenerateBlock,
  onNavigate,
  isRegenerating,
  ultimaActualizacion,
}) => {
  const { start, end } = getBlockDayRange(plan.bloque_numero);
  const currentDay = plan.dias[selectedDayIndex] ?? plan.dias[0];
  const progressClamped = Math.min(100, Math.max(4, plan.porcentaje_presupuesto));
  const itemsToBuy = plan.lista_compras.filter((i) => !i.en_nevera);

  const superComboText = plan.combinacion_tiendas
    .slice(0, 2)
    .map((s) => STORES[s].nombreCorto)
    .join(' + ');

  const greeting = settings.nombreUsuario.trim()
    ? `Hola, ${settings.nombreUsuario.trim()}`
    : 'Hola';

  const lunchStores = currentDay.almuerzo.tiendas_principales
    .map((s) => STORES[s].nombreCorto)
    .join(' · ');

  const dinnerStores = currentDay.cena.tiendas_principales
    .map((s) => STORES[s].nombreCorto)
    .join(' · ');

  return (
    <div className="space-y-5">
      {/* Minimalist Top Header */}
      <header className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={() => onNavigate('ajustes')}
          className="flex items-center gap-3 min-w-0 text-left group cursor-pointer"
        >
          <AvatarIllustration name={settings.nombreUsuario} className="w-11 h-11" />
          <div className="min-w-0">
            <h1 className="font-display text-[17px] font-bold text-[#141416] leading-tight truncate">
              {greeting}
            </h1>
            <p className="text-xs text-[#141416]/60 font-medium truncate">
              Bloque {plan.bloque_numero}: Días {start} al {end}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('compras')}
            aria-label="Ir a lista de compras"
            className="w-11 h-11 rounded-full border border-[#141416]/12 bg-white hover:bg-[#F6F6F8] flex items-center justify-center text-[#141416] transition-colors cursor-pointer"
          >
            <ShoppingBasket className="w-[18px] h-[18px]" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('ajustes')}
            className="min-h-[44px] px-4 rounded-full border border-[#141416]/12 bg-white hover:bg-[#F6F6F8] text-[#141416] text-xs sm:text-sm font-bold tabular-nums whitespace-nowrap transition-colors cursor-pointer"
          >
            {formatCOP(plan.presupuesto_bloque, true)}
          </button>
        </div>
      </header>

      {/* Main Responsive Soft Bento Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left Column: Hero Budget Card (Lavender) */}
        <div className="lg:col-span-5 space-y-4">
          <section
            aria-label="Presupuesto del bloque"
            className="rounded-[28px] bg-[#B5A6F8] p-5 sm:p-6 text-[#141416] relative overflow-hidden"
          >
            <div
              className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-white/20 blur-2xl"
              aria-hidden="true"
            />

            <div className="flex items-start justify-between gap-3 relative z-10">
              <div className="min-w-0 flex-1">
                <h2 className="font-display text-[26px] sm:text-[28px] font-extrabold leading-[1.08] tracking-tight text-balance">
                  Presupuesto del bloque
                </h2>
                <p className="mt-2.5 text-sm sm:text-[15px] tabular-nums">
                  <span className="font-extrabold text-[#141416]">
                    {formatCOP(plan.gasto_mercado_estimado)}
                  </span>{' '}
                  <span className="text-[#141416]/65 font-medium">
                    / {formatCOP(plan.presupuesto_bloque, true)}
                  </span>
                </p>
              </div>

              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-[22px] overflow-hidden bg-[#BDA9FC] shrink-0 -mr-1 -mt-1 shadow-xs ring-2 ring-white/40">
                <img
                  src={APP_LOGO_URL}
                  alt="Mercadillo"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4 flex items-center gap-3 relative z-10">
              <div className="flex-1 h-2.5 rounded-full bg-[#141416]/12 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    plan.dentro_presupuesto ? 'bg-white' : 'bg-[#141416]'
                  }`}
                  style={{ width: `${progressClamped}%` }}
                />
              </div>
              <span className="text-xs font-bold tabular-nums text-[#141416] shrink-0">
                {plan.porcentaje_presupuesto}%
              </span>
            </div>

            {!plan.dentro_presupuesto && (
              <p className="mt-2 text-xs font-semibold text-[#141416]/85">
                Presupuesto muy ajustado para {settings.personas}{' '}
                {settings.personas === 1 ? 'persona' : 'personas'}. Mostrando el menú más económico posible.
              </p>
            )}

            {/* Store Combination & Savings Row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 relative z-10">
              <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-white/45 text-xs font-bold text-[#141416] whitespace-nowrap">
                Súper: {superComboText}
              </span>
              <span className="text-xs font-medium text-[#141416]/85 tabular-nums">
                Ahorro estimado:{' '}
                <strong className="font-extrabold text-[#141416]">
                  {formatCOP(plan.ahorro_estimado, true)}
                </strong>
              </span>
            </div>

            {/* Regenerate Block CTA */}
            <div className="mt-4 pt-3.5 border-t border-[#141416]/10 flex items-center justify-between gap-3 relative z-10">
              <div className="min-w-0">
                <p className="text-xs font-medium text-[#141416]/80 tabular-nums">
                  9 comidas ({formatCOP(plan.gasto_consumo_estimado)} en platos) · {settings.personas}{' '}
                  {settings.personas === 1 ? 'persona' : 'personas'}
                </p>
                {ultimaActualizacion && (
                  <p className="text-[11px] text-[#141416]/60 mt-0.5 tabular-nums truncate">
                    Precios actualizados: {ultimaActualizacion}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onRegenerateBlock}
                disabled={isRegenerating}
                className="min-h-[40px] px-4 rounded-full bg-[#141416] hover:bg-[#27272B] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-transform active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRegenerating ? 'animate-spin' : ''}`} />
                <span>Regenerar bloque</span>
              </button>
            </div>
          </section>

          {/* Desktop Quick Store Comparison Snapshot */}
          <div className="hidden lg:block rounded-[28px] bg-[#F7F7F9] p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-sm font-bold text-[#141416]">
                Comparativa rápida del bloque
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('compras')}
                className="text-xs font-semibold text-[#141416]/70 hover:text-[#141416] inline-flex items-center gap-0.5 cursor-pointer"
              >
                Ver detalle
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {plan.comparativa_tiendas.map((comp) => (
                <div
                  key={comp.tienda}
                  className="rounded-2xl bg-white px-3.5 py-2.5 flex items-center justify-between"
                >
                  <span className="text-xs font-semibold text-[#141416]/75">
                    {STORES[comp.tienda].nombreCorto}
                  </span>
                  <span className="text-xs font-bold text-[#141416] tabular-nums">
                    {formatCOP(comp.total)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Day Selector + "Tu plan de hoy" Soft Bento Grid */}
        <div className="lg:col-span-7 space-y-5">
          {/* Horizontal 3-Day Capsule Selector */}
          <div
            role="tablist"
            aria-label="Días del bloque actual"
            className="grid grid-cols-3 gap-2.5"
          >
            {plan.dias.map((day, idx) => {
              const isSelected = idx === selectedDayIndex;
              return (
                <button
                  key={day.dia_numero}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => onSelectDayIndex(idx)}
                  className={`min-h-[44px] px-3 rounded-full text-sm font-bold transition-all duration-200 inline-flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer ${
                    isSelected
                      ? 'bg-[#141416] text-white shadow-sm'
                      : 'bg-[#F4F4F6] text-[#141416]/75 hover:bg-[#EAEAEF] hover:text-[#141416]'
                  }`}
                >
                  {isSelected && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
                  )}
                  <span>Día {day.dia_numero}</span>
                </button>
              );
            })}
          </div>

          {/* Section: Tu plan de hoy */}
          <section aria-label="Tu plan de hoy">
            <div className="flex items-baseline justify-between mb-3.5">
              <h2 className="font-display text-xl font-bold text-[#141416]">
                Tu plan de hoy
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('recetas')}
                className="text-xs font-semibold text-[#141416]/60 hover:text-[#141416] inline-flex items-center gap-0.5 cursor-pointer"
              >
                Ver 9 comidas
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* 2-Column Signature Bento Grid with Real Colombian Food Photography */}
            <div className="grid grid-cols-2 gap-3.5 items-stretch">
              {/* LEFT TALL CARD (AMBER): ALMUERZO */}
              <button
                type="button"
                onClick={() => onOpenMeal(currentDay.almuerzo)}
                className="group row-span-2 rounded-[28px] bg-[#FFC764] p-3 sm:p-4 text-left flex flex-col justify-between transition-transform duration-200 active:scale-[0.985] cursor-pointer overflow-hidden"
              >
                <div className="space-y-3">
                  {/* Real Appetizing Panoramic Photo */}
                  <MealPhoto
                    key={currentDay.almuerzo.receta.id}
                    recipe={currentDay.almuerzo.receta}
                    priority
                    className="w-full aspect-[4/3] rounded-[20px]"
                  />

                  <div className="px-1">
                    <div className="flex items-center flex-wrap gap-1.5 text-[11px] font-bold text-[#141416]/75 mb-1.5">
                      <span>Almuerzo</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {currentDay.almuerzo.receta.tiempo_min} min
                      </span>
                      {currentDay.almuerzo.coincidencias_preferencia && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#141416] text-white text-[10px] font-bold">
                          <Sparkles className="w-2.5 h-2.5" />
                          Priorizado
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-[17px] sm:text-[20px] font-bold text-[#141416] leading-[1.16] text-balance">
                      {currentDay.almuerzo.receta.nombre}
                    </h3>

                    <p className="mt-1.5 text-xs sm:text-sm font-medium text-[#141416]/75 leading-snug tabular-nums">
                      {currentDay.almuerzo.porciones}{' '}
                      {currentDay.almuerzo.porciones === 1 ? 'porción' : 'porciones'} ·{' '}
                      <span className="font-bold text-[#141416]">
                        {formatCOP(currentDay.almuerzo.costo_por_porcion)} / porción
                      </span>
                    </p>
                  </div>
                </div>

                {/* Bottom Store + Recipe CTA */}
                <div className="mt-4 px-1 space-y-2">
                  <div className="text-[11px] font-bold text-[#141416]/80 truncate">
                    Súper: {lunchStores}
                  </div>

                  <div className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/65 text-[11px] sm:text-xs font-bold text-[#141416] w-fit">
                    <ChefHat className="w-3.5 h-3.5 shrink-0" />
                    <span className="whitespace-nowrap">Receta paso a paso</span>
                  </div>
                </div>
              </button>

              {/* RIGHT TOP CARD (SKY BLUE): DESAYUNO */}
              <button
                type="button"
                onClick={() => onOpenMeal(currentDay.desayuno)}
                className="group rounded-[28px] bg-[#C5DDFC] p-3 sm:p-4 text-left flex flex-col justify-between transition-transform duration-200 active:scale-[0.985] cursor-pointer overflow-hidden"
              >
                <div className="space-y-2.5">
                  <MealPhoto
                    key={currentDay.desayuno.receta.id}
                    recipe={currentDay.desayuno.receta}
                    priority
                    className="w-full aspect-[16/10] rounded-[18px]"
                  />

                  <div className="px-0.5">
                    <div className="flex items-center flex-wrap gap-1.5 text-[11px] font-bold text-[#141416]/75 mb-1">
                      <span>Desayuno</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {currentDay.desayuno.receta.tiempo_min} min
                      </span>
                      {currentDay.desayuno.coincidencias_preferencia && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#141416] text-white text-[10px] font-bold">
                          <Sparkles className="w-2.5 h-2.5" />
                          Tu gusto
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-[14px] sm:text-[16px] font-bold text-[#141416] leading-tight line-clamp-2">
                      {currentDay.desayuno.receta.nombre}
                    </h3>
                  </div>
                </div>

                <div className="mt-2.5 px-0.5 flex items-center justify-between gap-1 text-xs text-[#141416]/75 font-medium tabular-nums">
                  <span>
                    {currentDay.desayuno.porciones}{' '}
                    {currentDay.desayuno.porciones === 1 ? 'porción' : 'porciones'}
                  </span>
                  <span className="font-extrabold text-[#141416]">
                    {formatCOP(currentDay.desayuno.costo_total)}
                  </span>
                </div>
              </button>

              {/* RIGHT BOTTOM CARD (SOFT PASTEL PINK): CENA */}
              <button
                type="button"
                onClick={() => onOpenMeal(currentDay.cena)}
                className="group rounded-[28px] bg-[#FBD2F0] p-3 sm:p-4 text-left flex flex-col justify-between transition-transform duration-200 active:scale-[0.985] cursor-pointer overflow-hidden"
              >
                <div className="space-y-2.5">
                  <MealPhoto
                    key={currentDay.cena.receta.id}
                    recipe={currentDay.cena.receta}
                    priority
                    className="w-full aspect-[16/10] rounded-[18px]"
                  />

                  <div className="px-0.5">
                    <div className="flex items-center flex-wrap gap-1.5 text-[11px] font-bold text-[#141416]/75 mb-1">
                      <span>Cena</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {currentDay.cena.receta.tiempo_min} min
                      </span>
                      {currentDay.cena.coincidencias_preferencia && (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-[#141416] text-white text-[10px] font-bold">
                          <Sparkles className="w-2.5 h-2.5" />
                          Tu gusto
                        </span>
                      )}
                    </div>

                    <h3 className="font-display text-[14px] sm:text-[16px] font-bold text-[#141416] leading-tight line-clamp-2">
                      {currentDay.cena.receta.nombre}
                    </h3>
                  </div>
                </div>

                <div className="mt-2.5 px-0.5 flex items-center justify-between gap-1 text-xs text-[#141416]/75 font-medium tabular-nums">
                  <span className="truncate">{dinnerStores}</span>
                  <span className="font-extrabold text-[#141416] shrink-0">
                    {formatCOP(currentDay.cena.costo_total)}
                  </span>
                </div>
              </button>
            </div>

            {/* FULL-WIDTH LISTA DE COMPRAS CARD (PASTEL PINK) BELOW */}
            <button
              type="button"
              onClick={() => onNavigate('compras')}
              className="mt-3.5 w-full rounded-[28px] bg-[#F68CD9] hover:brightness-[0.98] p-4 sm:p-5 text-left flex items-center justify-between gap-3.5 transition-all duration-200 active:scale-[0.99] cursor-pointer"
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <span className="w-12 h-12 rounded-2xl bg-white/55 flex items-center justify-center shrink-0 text-[#141416]">
                  <ShoppingCart className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-bold text-[#141416]/75">
                    Lista de compras
                  </p>
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#141416] leading-tight truncate">
                    Mercado del bloque
                  </h3>
                  <p className="text-xs font-medium text-[#141416]/75 mt-0.5 tabular-nums truncate">
                    {itemsToBuy.length} productos · Súper: {superComboText}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <div className="text-right tabular-nums">
                  <p className="font-display text-base sm:text-lg font-extrabold text-[#141416]">
                    {formatCOP(plan.gasto_mercado_estimado)}
                  </p>
                  <p className="text-[10px] font-bold text-[#141416]/65">COP est.</p>
                </div>
                <span className="w-9 h-9 rounded-full bg-[#141416] text-white flex items-center justify-center shrink-0">
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          </section>
        </div>
      </div>
    </div>
  );
};
