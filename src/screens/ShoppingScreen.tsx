import React, { useState } from 'react';
import {
  Check,
  CheckCheck,
  Home,
  Plus,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { CATEGORY_ORDER, STORES, STORE_LIST } from '../data/ingredients';
import {
  BlockPlan,
  CategoryId,
  CustomExtraState,
  CustomPreference,
  ShoppingItem,
  StoreId,
} from '../types/mercadillo';
import { formatCOP, formatQuantity, getBlockDayRange } from '../utils/format';

interface ShoppingScreenProps {
  plan: BlockPlan;
  checkedIds: string[];
  customExtras: CustomPreference[];
  extrasState: Record<string, CustomExtraState>;
  onToggleItem: (ingredientId: string) => void;
  onTogglePantryItem: (ingredientId: string) => void;
  onToggleExtraBought: (prefId: string) => void;
  onUpdateExtraPrice: (prefId: string, price: number | null) => void;
  onRemoveExtra: (prefId: string) => void;
  onClearChecked: () => void;
  ultimaActualizacion: string | null;
}

export const ShoppingScreen: React.FC<ShoppingScreenProps> = ({
  plan,
  checkedIds,
  customExtras,
  extrasState,
  onToggleItem,
  onTogglePantryItem,
  onToggleExtraBought,
  onUpdateExtraPrice,
  onRemoveExtra,
  onClearChecked,
  ultimaActualizacion,
}) => {
  const [storeFilter, setStoreFilter] = useState<'all' | StoreId>('all');
  const checkedSet = new Set(checkedIds);
  const { start, end } = getBlockDayRange(plan.bloque_numero);

  const itemsToBuy = plan.lista_compras.filter((i) => !i.en_nevera);
  const itemsInFridge = plan.lista_compras.filter((i) => i.en_nevera);

  const filteredItems =
    storeFilter === 'all'
      ? itemsToBuy
      : itemsToBuy.filter((i) => i.tienda_recomendada === storeFilter);

  const checkedCatalogCount = itemsToBuy.filter((i) => checkedSet.has(i.ingrediente_id)).length;
  const checkedExtrasCount = customExtras.filter((e) => extrasState[e.id]?.comprado).length;
  const totalCheckableCount = itemsToBuy.length + customExtras.length;
  const checkedCount = checkedCatalogCount + checkedExtrasCount;
  const progressPct =
    totalCheckableCount > 0 ? Math.round((checkedCount / totalCheckableCount) * 100) : 100;

  const extrasManualTotal = customExtras.reduce((sum, extra) => {
    const p = extrasState[extra.id]?.precioManual;
    return sum + (p && p > 0 ? p : 0);
  }, 0);
  const extrasPendingPriceCount = customExtras.filter(
    (e) => !(extrasState[e.id]?.precioManual && (extrasState[e.id]?.precioManual ?? 0) > 0)
  ).length;

  const totalCheckoutWithExtras = plan.gasto_mercado_estimado + extrasManualTotal;

  // Agrupar ítems visibles por pasillo / categoría
  const grouped = CATEGORY_ORDER.map((cat) => ({
    category: cat as CategoryId,
    items: filteredItems.filter((item) => item.categoria === cat),
  })).filter((group) => group.items.length > 0);

  const minSingleStoreTotal = Math.min(...plan.comparativa_tiendas.map((c) => c.total));

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="flex items-start justify-between gap-3 pt-1">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#141416] tracking-tight">
            Mi Mercado
          </h1>
          <p className="text-xs sm:text-sm text-[#141416]/60 font-medium mt-0.5">
            Bloque {plan.bloque_numero} (Días {start} al {end}) · {itemsToBuy.length}{' '}
            {itemsToBuy.length === 1 ? 'empaque por comprar' : 'empaques por comprar'}
            {customExtras.length > 0
              ? ` · ${customExtras.length} ${customExtras.length === 1 ? 'extra' : 'extras'}`
              : ''}
          </p>
        </div>

        {checkedCount > 0 && (
          <button
            type="button"
            onClick={onClearChecked}
            className="min-h-[42px] px-3.5 rounded-full bg-[#F4F4F6] hover:bg-[#EAEAEF] text-[#141416] text-xs font-bold whitespace-nowrap cursor-pointer"
          >
            Desmarcar todo
          </button>
        )}
      </header>

      {/* Top Layout: Store Comparison (Real Full-Package Checkout) + Cart Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Store Comparison Card */}
        <section
          aria-label="Comparativa por supermercado"
          className="lg:col-span-7 rounded-[28px] bg-[#B5A6F8] p-5 text-[#141416]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#141416]/70">
                Total real en caja (empaques completos)
              </p>
              <p className="font-display text-2xl sm:text-[28px] font-extrabold tabular-nums mt-0.5">
                {formatCOP(totalCheckoutWithExtras, true)}
              </p>
              <p className="text-[11px] font-semibold text-[#141416]/70 mt-0.5 tabular-nums">
                Consumo en los 9 platos: {formatCOP(plan.gasto_consumo_estimado)} · El resto queda en despensa
              </p>
              {extrasManualTotal > 0 && (
                <p className="text-[11px] font-bold text-[#141416]/85 mt-0.5 tabular-nums">
                  Incluye {formatCOP(extrasManualTotal)} en extras manuales
                  {extrasPendingPriceCount > 0
                    ? ` (${extrasPendingPriceCount} sin precio aún)`
                    : ''}
                </p>
              )}
            </div>
            <div className="text-right shrink-0">
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/50 text-xs font-bold text-[#141416] tabular-nums">
                <Sparkles className="w-3.5 h-3.5" />
                Ahorras {formatCOP(plan.ahorro_estimado)}
              </span>
              <p className="text-[11px] font-medium text-[#141416]/70 mt-1">
                vs. {STORES[plan.tienda_mas_cara].nombreCorto}
              </p>
            </div>
          </div>

          {/* 6-Store Full-Package Comparison Grid */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
            {plan.comparativa_tiendas.map((comp) => {
              const isCheapestSingle = comp.total === minSingleStoreTotal;
              return (
                <div
                  key={comp.tienda}
                  className={`rounded-[20px] p-3 transition-colors ${
                    isCheapestSingle
                      ? 'bg-[#141416] text-white'
                      : 'bg-white/60 text-[#141416]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-bold">
                      {STORES[comp.tienda].nombreCorto}
                    </span>
                    {!comp.activa && (
                      <span className="text-[10px] opacity-60">Inactivo</span>
                    )}
                  </div>
                  <p className="font-display text-sm sm:text-base font-extrabold tabular-nums mt-1">
                    {formatCOP(comp.total)}
                  </p>
                  <p
                    className={`text-[10px] font-semibold tabular-nums mt-0.5 ${
                      isCheapestSingle ? 'text-[#FFC764]' : 'text-[#141416]/60'
                    }`}
                  >
                    {comp.diferencia_vs_optimo <= 0
                      ? 'Mejor precio'
                      : `+${formatCOP(comp.diferencia_vs_optimo)}`}
                  </p>
                </div>
              );
            })}
          </div>

          {ultimaActualizacion && (
            <p className="mt-3 text-[11px] font-medium text-[#141416]/65 tabular-nums">
              Precios actualizados: {ultimaActualizacion}
            </p>
          )}
        </section>

        {/* Cart Progress Card */}
        <section className="lg:col-span-5 rounded-[28px] bg-[#FBD2F0] p-5 flex flex-col justify-between text-[#141416]">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-[#141416]/70">Progreso de compra</p>
              <h2 className="font-display text-xl font-extrabold mt-0.5 tabular-nums">
                {checkedCount} de {totalCheckableCount} listos
              </h2>
            </div>
            <div className="w-11 h-11 rounded-full bg-white/65 flex items-center justify-center">
              <CheckCheck className="w-5 h-5 text-[#141416]" />
            </div>
          </div>

          <div className="mt-4">
            <div className="h-3 rounded-full bg-[#141416]/12 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#141416] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <p className="text-xs font-semibold text-[#141416]/70 mt-2">
              {progressPct === 100
                ? '¡Mercado completo! Todo listo para cocinar tus 3 días.'
                : 'Toca un producto para tacharlo o pulsa "Ya tengo" si ya está en tu despensa.'}
            </p>
          </div>
        </section>
      </div>

      {/* Store Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => setStoreFilter('all')}
          className={`min-h-[40px] px-4 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
            storeFilter === 'all'
              ? 'bg-[#141416] text-white'
              : 'bg-[#F4F4F6] text-[#141416]/75 hover:bg-[#EAEAEF]'
          }`}
        >
          Todas ({itemsToBuy.length})
        </button>

        {STORE_LIST.map((storeId) => {
          const count = itemsToBuy.filter((i) => i.tienda_recomendada === storeId).length;
          if (count === 0) return null;
          const active = storeFilter === storeId;
          return (
            <button
              key={storeId}
              type="button"
              onClick={() => setStoreFilter(storeId)}
              className={`min-h-[40px] px-4 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                active
                  ? 'bg-[#141416] text-white'
                  : 'bg-[#F4F4F6] text-[#141416]/75 hover:bg-[#EAEAEF]'
              }`}
            >
              {STORES[storeId].nombreCorto} ({count})
            </button>
          );
        })}
      </div>

      {/* Grouped Shopping List */}
      <div className="space-y-5">
        {grouped.length === 0 && customExtras.length === 0 && (
          <div className="rounded-[28px] bg-[#F7F7F9] p-6 text-center">
            <p className="font-display text-base font-bold text-[#141416]">
              No te falta ningún empaque por comprar
            </p>
            <p className="text-xs text-[#141416]/60 mt-1">
              Ya marcaste todos los ingredientes de este bloque como disponibles en casa.
            </p>
          </div>
        )}

        {grouped.map(({ category, items }) => (
          <section key={category} className="space-y-2.5">
            <div className="flex items-baseline justify-between px-1">
              <h3 className="font-display text-base font-bold text-[#141416]">
                {category}
              </h3>
              <span className="text-xs font-semibold text-[#141416]/50 tabular-nums">
                {items.length} {items.length === 1 ? 'producto' : 'productos'}
              </span>
            </div>

            <div className="rounded-[28px] bg-[#F7F7F9] p-2 divide-y divide-[#141416]/6">
              {items.map((item: ShoppingItem) => {
                const isChecked = checkedSet.has(item.ingrediente_id);
                const storeMeta = STORES[item.tienda_recomendada];
                const packagePrefix =
                  item.paquetes_a_comprar > 1
                    ? `${item.paquetes_a_comprar} × ${item.presentacion}`
                    : item.presentacion;
                const regularTotal = item.paquetes_a_comprar * item.precio_regular_paquete;

                return (
                  <div
                    key={item.ingrediente_id}
                    className="min-h-[72px] px-3 py-3 rounded-[20px] hover:bg-white/75 transition-colors flex items-start justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleItem(item.ingrediente_id)}
                      className="flex items-start gap-3 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <span
                        className={`mt-0.5 w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all ${
                          isChecked
                            ? 'bg-[#141416] text-white'
                            : 'bg-white border-2 border-[#141416]/20'
                        }`}
                        aria-hidden="true"
                      >
                        {isChecked && <Check className="w-4 h-4 stroke-[2.5]" />}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-sm font-bold leading-snug ${
                              isChecked
                                ? 'line-through text-[#141416]/40'
                                : 'text-[#141416]'
                            }`}
                          >
                            {item.nombre}
                          </span>
                          {item.es_agregado_personalizado && !isChecked && (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#B5A6F8]/35 text-[10px] font-extrabold text-[#141416]">
                              <Sparkles className="w-2.5 h-2.5" />
                              Agregado por ti
                            </span>
                          )}
                          {item.es_oferta && !isChecked && (
                            <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-emerald-700">
                              <Tag className="w-3 h-3" />
                              Oferta
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-semibold text-[#141416]/80 mt-0.5 leading-snug">
                          {packagePrefix}{' '}
                          <span className="font-medium text-[#141416]/60">
                            {item.es_agregado_personalizado
                              ? '· Incluido desde tus preferencias'
                              : `(necesitas ${formatQuantity(item.cantidad_necesaria, item.unidad_base)} para el bloque)`}
                          </span>
                        </p>
                        <p className="text-[11px] text-[#141416]/55 mt-0.5 truncate">
                          {item.marca} · {storeMeta.nombreCorto}
                        </p>
                        {item.es_agregado_personalizado &&
                          item.precios_tiendas &&
                          item.precios_tiendas.length > 1 && (
                            <div className="flex flex-wrap gap-1.5 mt-1.5">
                              {item.precios_tiendas.map((quote) => {
                                const isBest = quote.tienda === item.tienda_recomendada;
                                return (
                                  <span
                                    key={quote.tienda}
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                                      isBest
                                        ? 'bg-[#141416] text-white'
                                        : 'bg-white text-[#141416]/70 border border-[#141416]/10'
                                    }`}
                                  >
                                    <span>{STORES[quote.tienda].nombreCorto}</span>
                                    <span>{formatCOP(quote.precio)}</span>
                                  </span>
                                );
                              })}
                            </div>
                          )}
                      </div>
                    </button>

                    <div className="flex flex-col items-end gap-1.5 shrink-0">
                      <div className="text-right tabular-nums">
                        <p
                          className={`text-sm font-extrabold ${
                            isChecked ? 'line-through text-[#141416]/35' : 'text-[#141416]'
                          }`}
                        >
                          {formatCOP(item.subtotal, true)}
                        </p>
                        {item.es_oferta && regularTotal > item.subtotal && !isChecked && (
                          <p className="text-[10px] line-through text-[#141416]/45">
                            {formatCOP(regularTotal)}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onTogglePantryItem(item.ingrediente_id)}
                        className="min-h-[30px] px-2.5 rounded-full bg-white hover:bg-[#EEF7F0] border border-[#141416]/10 text-[11px] font-bold text-[#141416]/75 hover:text-emerald-800 inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                        title="Marcar que ya tienes este ingrediente en casa"
                      >
                        <Home className="w-3 h-3" />
                        <span>Ya tengo</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}

        {/* Custom Extras not yet in price JSON */}
        {customExtras.length > 0 && (
          <section className="space-y-2.5">
            <div className="flex items-baseline justify-between px-1">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#141416]" />
                <h3 className="font-display text-base font-bold text-[#141416]">
                  Extras por confirmar precio
                </h3>
              </div>
              <span className="text-xs font-semibold text-[#141416]/55 tabular-nums">
                {customExtras.length} {customExtras.length === 1 ? 'ítem' : 'ítems'}
              </span>
            </div>

            <div className="rounded-[28px] bg-[#FFF4DC] p-2.5 divide-y divide-[#141416]/8">
              {customExtras.map((extra) => {
                const state = extrasState[extra.id] ?? { precioManual: null, comprado: false };
                const displayName = extra.nombreExtra || extra.texto;

                return (
                  <div
                    key={extra.id}
                    className="px-3 py-3 rounded-[20px] flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleExtraBought(extra.id)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all ${
                          state.comprado
                            ? 'bg-[#141416] text-white'
                            : 'bg-white border-2 border-[#141416]/20'
                        }`}
                        aria-hidden="true"
                      >
                        {state.comprado && <Check className="w-4 h-4 stroke-[2.5]" />}
                      </span>

                      <div className="min-w-0">
                        <p
                          className={`text-sm font-bold leading-snug ${
                            state.comprado
                              ? 'line-through text-[#141416]/40'
                              : 'text-[#141416]'
                          }`}
                        >
                          {displayName}
                        </p>
                        <p className="text-[11px] text-[#141416]/60 mt-0.5">
                          Preferencia personalizada · aún no está en el catálogo de precios
                        </p>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                      <div className="relative w-32">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-[#141416]/55">
                          $
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          aria-label={`Precio manual para ${displayName}`}
                          placeholder="Precio COP"
                          value={state.precioManual ? String(state.precioManual) : ''}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, '').slice(0, 7);
                            onUpdateExtraPrice(
                              extra.id,
                              digits ? Number(digits) : null
                            );
                          }}
                          className="w-full min-h-[38px] pl-7 pr-2.5 rounded-full bg-white text-xs font-bold text-[#141416] placeholder:text-[#141416]/40 tabular-nums focus:outline-none focus:ring-2 focus:ring-[#141416]"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveExtra(extra.id)}
                        aria-label={`Quitar ${displayName}`}
                        className="w-9 h-9 rounded-full bg-white/75 hover:bg-white text-[#141416]/65 hover:text-[#141416] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Items already in pantry / fridge (excluded from purchase total) */}
        {itemsInFridge.length > 0 && (
          <section className="rounded-[28px] bg-[#EEF7F0] p-4 sm:p-5 space-y-3">
            <div>
              <h3 className="font-display text-sm font-bold text-[#141416]">
                Ya tienes en despensa ({itemsInFridge.length})
              </h3>
              <p className="text-xs text-[#141416]/65 mt-0.5">
                Estos empaques no se suman al total de compra. Toca cualquiera para devolverlo a la lista:
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {itemsInFridge.map((item) => (
                <button
                  key={item.ingrediente_id}
                  type="button"
                  onClick={() => onTogglePantryItem(item.ingrediente_id)}
                  className="min-h-[36px] px-3 rounded-full bg-white hover:bg-[#141416] hover:text-white text-[#141416] text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>{item.nombre}</span>
                  <Plus className="w-3.5 h-3.5 opacity-60" />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};
