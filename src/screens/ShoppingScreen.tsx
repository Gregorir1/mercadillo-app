import React, { useState } from 'react';
import { Check, CheckCheck, Home, Plus, Sparkles, Tag } from 'lucide-react';
import { CATEGORY_ORDER, STORES, STORE_LIST } from '../data/ingredients';
import { BlockPlan, CategoryId, ShoppingItem, StoreId } from '../types/mercadillo';
import { formatCOP, formatQuantity, getBlockDayRange } from '../utils/format';

interface ShoppingScreenProps {
  plan: BlockPlan;
  checkedIds: string[];
  onToggleItem: (ingredientId: string) => void;
  onTogglePantryItem: (ingredientId: string) => void;
  onClearChecked: () => void;
  ultimaActualizacion: string | null;
}

export const ShoppingScreen: React.FC<ShoppingScreenProps> = ({
  plan,
  checkedIds,
  onToggleItem,
  onTogglePantryItem,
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

  const checkedCount = itemsToBuy.filter((i) => checkedSet.has(i.ingrediente_id)).length;
  const progressPct =
    itemsToBuy.length > 0 ? Math.round((checkedCount / itemsToBuy.length) * 100) : 100;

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
                {formatCOP(plan.gasto_mercado_estimado, true)}
              </p>
              <p className="text-[11px] font-semibold text-[#141416]/70 mt-0.5 tabular-nums">
                Consumo en los 9 platos: {formatCOP(plan.gasto_consumo_estimado)} · El resto queda en despensa
              </p>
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

          {/* 4-Store Full-Package Comparison Grid */}
          <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2">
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
                {checkedCount} de {itemsToBuy.length} listos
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
        {grouped.length === 0 && (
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
                            (necesitas {formatQuantity(item.cantidad_necesaria, item.unidad_base)} para el bloque)
                          </span>
                        </p>
                        <p className="text-[11px] text-[#141416]/55 mt-0.5 truncate">
                          {item.marca} · {storeMeta.nombreCorto}
                        </p>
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
