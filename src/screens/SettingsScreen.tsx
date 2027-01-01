import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Minus,
  Plus,
  Refrigerator,
  RotateCcw,
  Sparkles,
  Store,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { INGREDIENTS_DATASET, STORES } from '../data/ingredients';
import { getSuggestedLeftoverIngredients } from '../engine/planner';
import { BlockPlan, Ingredient, StoreId, UserSettings } from '../types/mercadillo';
import {
  calcularPresupuestoBloque,
  evaluateWeeklyBudget,
  formatCOP,
  getBlockDayRange,
} from '../utils/format';
import { CustomPreferencesEditor } from '../components/CustomPreferencesEditor';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface SettingsScreenProps {
  settings: UserSettings;
  plan: BlockPlan;
  catalog: Ingredient[];
  onUpdateSettings: (next: UserSettings, regenerate?: boolean) => void;
  onStartNextBlock: (leftovers: string[]) => void;
  onResetAll: () => void;
}

const WEEKLY_PRESETS = [90000, 130000, 180000, 250000];
const SETTINGS_STORE_ORDER: StoreId[] = [
  'carulla',
  'jumbo',
  'olimpica',
  'makro',
  'exito',
  'd1',
];

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  plan,
  catalog,
  onUpdateSettings,
  onStartNextBlock,
  onResetAll,
}) => {
  const [showNextBlockModal, setShowNextBlockModal] = useState(false);
  const [selectedLeftovers, setSelectedLeftovers] = useState<string[]>(
    settings.sobrantesNevera
  );
  const [showAllCatalog, setShowAllCatalog] = useState(false);
  const [budgetText, setBudgetText] = useState<string>(
    String(settings.presupuestoSemanal)
  );
  const [isEditingBudget, setIsEditingBudget] = useState(false);

  useEffect(() => {
    if (!isEditingBudget) {
      setBudgetText(String(settings.presupuestoSemanal));
    }
  }, [settings.presupuestoSemanal, isEditingBudget]);

  const parsedTypedBudget = Number(budgetText.replace(/\D/g, ''));
  const previewWeeklyBudget =
    budgetText.trim() !== '' && !Number.isNaN(parsedTypedBudget) && parsedTypedBudget >= 35000
      ? Math.min(3000000, parsedTypedBudget)
      : settings.presupuestoSemanal;

  const blockBudget = calcularPresupuestoBloque(previewWeeklyBudget);
  const budgetEval = evaluateWeeklyBudget(previewWeeklyBudget, settings.personas);
  const nextRange = getBlockDayRange(settings.bloqueActual + 1);
  const activeCatalog = catalog.length > 0 ? catalog : INGREDIENTS_DATASET;
  const suggestedLeftovers = getSuggestedLeftoverIngredients(plan, activeCatalog);

  const toggleStore = (storeId: StoreId) => {
    const exists = settings.tiendasActivas.includes(storeId);
    if (exists && settings.tiendasActivas.length === 1) return; // Mantener al menos 1 tienda
    const nextStores = exists
      ? settings.tiendasActivas.filter((s) => s !== storeId)
      : [...settings.tiendasActivas, storeId];
    onUpdateSettings({ ...settings, tiendasActivas: nextStores }, true);
  };

  const togglePreference = (key: keyof UserSettings['preferencias']) => {
    onUpdateSettings(
      {
        ...settings,
        preferencias: {
          ...settings.preferencias,
          [key]: !settings.preferencias[key],
        },
      },
      true
    );
  };

  const applyWeeklyBudget = (value: number) => {
    const safe = Number.isNaN(value) ? 130000 : Math.max(35000, Math.min(3000000, value));
    setBudgetText(String(safe));
    if (safe !== settings.presupuestoSemanal) {
      onUpdateSettings({ ...settings, presupuestoSemanal: safe }, true);
    }
  };

  const handleBudgetInputChange = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 7);
    setBudgetText(digitsOnly);
    const num = Number(digitsOnly);
    if (digitsOnly !== '' && num >= 35000 && num <= 3000000) {
      onUpdateSettings({ ...settings, presupuestoSemanal: num }, true);
    }
  };

  const commitBudgetInput = () => {
    setIsEditingBudget(false);
    const num = Number(budgetText.replace(/\D/g, ''));
    if (budgetText.trim() === '' || Number.isNaN(num)) {
      setBudgetText(String(settings.presupuestoSemanal));
      return;
    }
    applyWeeklyBudget(num);
  };

  const handlePersonas = (delta: number) => {
    const next = Math.max(1, Math.min(10, settings.personas + delta));
    if (next === settings.personas) return;
    onUpdateSettings({ ...settings, personas: next }, true);
  };

  const toggleLeftoverChoice = (id: string) => {
    setSelectedLeftovers((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const openNextBlockFlow = () => {
    setSelectedLeftovers(settings.sobrantesNevera);
    setShowAllCatalog(false);
    setShowNextBlockModal(true);
  };

  const confirmNextBlock = () => {
    onStartNextBlock(selectedLeftovers);
    setShowNextBlockModal(false);
  };

  const leftoversDisplayList = showAllCatalog ? activeCatalog : suggestedLeftovers;

  return (
    <div className="space-y-5">
      {/* Header */}
      <header className="pt-1">
        <h1 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#141416] tracking-tight">
          Ajustes del plan
        </h1>
        <p className="text-xs sm:text-sm text-[#141416]/60 font-medium mt-0.5">
          Ajusta tu presupuesto, personas y supermercados favoritos
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Budget + People + Name */}
        <div className="lg:col-span-6 space-y-4">
          {/* Weekly Budget Card */}
          <section className="rounded-[28px] bg-[#B5A6F8] p-5 text-[#141416] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Wallet className="w-5 h-5" />
                <h2 className="font-display text-lg font-bold">Presupuesto semanal</h2>
              </div>
              <span className="text-xs font-bold bg-white/45 px-3 py-1 rounded-full tabular-nums">
                COP
              </span>
            </div>

            <div>
              <label htmlFor="weekly-budget-input" className="sr-only">
                Presupuesto semanal en pesos colombianos
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display text-lg font-bold text-[#141416]/60">
                  $
                </span>
                <input
                  id="weekly-budget-input"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  placeholder="Ej. 150000"
                  value={budgetText}
                  onFocus={() => setIsEditingBudget(true)}
                  onChange={(e) => handleBudgetInputChange(e.target.value)}
                  onBlur={commitBudgetInput}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    }
                  }}
                  className="w-full min-h-[52px] pl-9 pr-14 rounded-[20px] bg-white text-[#141416] font-display text-xl font-extrabold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#141416]"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#141416]/50">
                  / sem
                </span>
              </div>
              {isEditingBudget && budgetText !== '' && parsedTypedBudget < 35000 && (
                <p className="mt-1.5 text-xs font-semibold text-[#141416]/80">
                  Escribe un monto desde $35.000 COP (ej. 120000).
                </p>
              )}
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-4 gap-2">
              {WEEKLY_PRESETS.map((amount) => {
                const active = settings.presupuestoSemanal === amount;
                return (
                  <button
                    key={amount}
                    type="button"
                    onClick={() => {
                      setIsEditingBudget(false);
                      applyWeeklyBudget(amount);
                    }}
                    className={`min-h-[40px] rounded-full text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#141416] text-white'
                        : 'bg-white/55 text-[#141416] hover:bg-white/80'
                    }`}
                  >
                    ${amount / 1000}k
                  </button>
                );
              })}
            </div>

            {/* Real-time Per-Person Validation Banner */}
            <div
              className={`rounded-[20px] p-3.5 space-y-1 transition-colors ${
                budgetEval.tier === 'tight'
                  ? 'bg-[#FFC764] text-[#141416]'
                  : budgetEval.tier === 'balanced'
                    ? 'bg-[#DCFCE7] text-[#14532D]'
                    : 'bg-white/80 text-[#141416]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                  {budgetEval.tier === 'tight' ? (
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  ) : budgetEval.tier === 'balanced' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  )}
                  {budgetEval.label}
                </span>
                <span className="text-[11px] font-extrabold tabular-nums opacity-85">
                  {formatCOP(budgetEval.perPersonWeekly)} / pers. / sem
                </span>
              </div>
              <p className="text-[11px] font-medium leading-relaxed opacity-90">
                {budgetEval.message}
              </p>
            </div>

            {/* Automatic 3-Day Division Preview */}
            <div className="rounded-[20px] bg-white/50 px-4 py-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#141416]/75">
                  Presupuesto por bloque (3 días)
                </p>
                <p className="text-[11px] text-[#141416]/55">
                  Calculado automáticamente (3/7 semanal)
                </p>
              </div>
              <span className="font-display text-lg font-extrabold text-[#141416] tabular-nums shrink-0">
                {formatCOP(blockBudget, true)}
              </span>
            </div>
          </section>

          {/* Personas & Greeting Name */}
          <section className="rounded-[28px] bg-[#F7F7F9] p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-full bg-[#C5DDFC] flex items-center justify-center">
                  <Users className="w-5 h-5 text-[#141416]" />
                </span>
                <div>
                  <h2 className="font-display text-base font-bold text-[#141416]">
                    Número de personas
                  </h2>
                  <p className="text-xs text-[#141416]/60">
                    Ajusta porciones y cantidades del mercado
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handlePersonas(-1)}
                  disabled={settings.personas <= 1}
                  aria-label="Disminuir personas"
                  className="w-11 h-11 rounded-full bg-white text-[#141416] disabled:opacity-35 flex items-center justify-center shadow-xs cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-7 text-center font-display text-lg font-extrabold tabular-nums">
                  {settings.personas}
                </span>
                <button
                  type="button"
                  onClick={() => handlePersonas(1)}
                  disabled={settings.personas >= 10}
                  aria-label="Aumentar personas"
                  className="w-11 h-11 rounded-full bg-[#141416] text-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-[#141416]/8">
              <label
                htmlFor="user-name-input"
                className="block text-xs font-bold text-[#141416]/70 mb-1.5"
              >
                Tu nombre para el saludo (opcional)
              </label>
              <input
                id="user-name-input"
                type="text"
                maxLength={24}
                placeholder="Ej. Sandra"
                value={settings.nombreUsuario}
                onChange={(e) =>
                  onUpdateSettings({ ...settings, nombreUsuario: e.target.value }, false)
                }
                className="w-full min-h-[44px] px-4 rounded-[18px] bg-white text-sm font-semibold text-[#141416] placeholder:text-[#141416]/35 focus:outline-none focus:ring-2 focus:ring-[#141416]"
              />
            </div>
          </section>
        </div>

        {/* Right Column: Stores, Preferences, Next Block & PWA */}
        <div className="lg:col-span-6 space-y-4">
          {/* Active Supermarkets */}
          <section className="rounded-[28px] bg-[#F7F7F9] p-5 space-y-3.5">
            <div className="flex items-center gap-2">
              <Store className="w-4 h-4 text-[#141416]" />
              <h2 className="font-display text-base font-bold text-[#141416]">
                Supermercados activos
              </h2>
            </div>
            <p className="text-xs text-[#141416]/60 -mt-2">
              Mercadillo compara precios solo en las tiendas que selecciones.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {SETTINGS_STORE_ORDER.map((storeId) => {
                const active = settings.tiendasActivas.includes(storeId);
                const meta = STORES[storeId];
                return (
                  <button
                    key={storeId}
                    type="button"
                    onClick={() => toggleStore(storeId)}
                    aria-pressed={active}
                    className={`min-h-[50px] px-3.5 rounded-[20px] flex items-center justify-between gap-2 font-bold text-sm transition-all cursor-pointer ${
                      active
                        ? 'bg-[#141416] text-white'
                        : 'bg-white text-[#141416]/65 hover:text-[#141416]'
                    }`}
                  >
                    <span className="truncate">{meta.nombreCorto}</span>
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                        active ? 'bg-white text-[#141416]' : 'bg-[#F4F4F6]'
                      }`}
                    >
                      {active && <Check className="w-3.5 h-3.5 stroke-[2.8]" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Quick Preferences + Custom Preferences */}
          <section className="rounded-[28px] bg-[#F7F7F9] p-5 space-y-4">
            <div className="space-y-3">
              <h2 className="font-display text-base font-bold text-[#141416]">
                Preferencias rápidas
              </h2>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { key: 'sinCerdo', label: 'Sin cerdo' },
                    { key: 'vegetariano', label: 'Vegetariano' },
                    { key: 'recetasRapidas', label: 'Recetas rápidas (≤ 25 min)' },
                  ] as const
                ).map(({ key, label }) => {
                  const active = settings.preferencias[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => togglePreference(key)}
                      aria-pressed={active}
                      className={`min-h-[42px] px-4 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#FFC764] text-[#141416]'
                          : 'bg-white text-[#141416]/75 hover:bg-[#EFEFF2]'
                      }`}
                    >
                      {active ? `✓ ${label}` : label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-[#141416]/8">
              <CustomPreferencesEditor
                preferences={settings.preferenciasPersonalizadas ?? []}
                catalog={activeCatalog}
                onChange={(nextCustom) =>
                  onUpdateSettings(
                    { ...settings, preferenciasPersonalizadas: nextCustom },
                    true
                  )
                }
              />
            </div>
          </section>

          {/* Next Block Card (Days 4 to 6, etc.) */}
          <section className="rounded-[28px] bg-[#FFC764] p-5 text-[#141416] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold text-[#141416]/70">
                  Avanzar planificación
                </p>
                <h2 className="font-display text-lg font-extrabold mt-0.5">
                  Siguiente bloque (Días {nextRange.start} al {nextRange.end})
                </h2>
                <p className="text-xs text-[#141416]/75 mt-1 leading-snug">
                  Marca los ingredientes que sobraron en tu nevera para no volverlos a comprar.
                </p>
              </div>
              <span className="w-10 h-10 rounded-full bg-white/55 flex items-center justify-center shrink-0">
                <Refrigerator className="w-5 h-5 text-[#141416]" />
              </span>
            </div>

            <button
              type="button"
              onClick={openNextBlockFlow}
              className="w-full min-h-[48px] rounded-full bg-[#141416] hover:bg-[#27272B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-transform active:scale-[0.985] cursor-pointer"
            >
              <span>
                Iniciar Bloque {settings.bloqueActual + 1} (Días {nextRange.start} al {nextRange.end})
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </section>

          {/* PWA Install & Reset */}
          <div className="space-y-3">
            <PWAInstallButton />

            <button
              type="button"
              onClick={onResetAll}
              className="w-full min-h-[44px] rounded-full bg-[#F4F4F6] hover:bg-[#EAEAEF] text-[#141416]/75 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar al Bloque 1 y valores iniciales</span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal: Mark Leftovers before Starting Next Block */}
      {showNextBlockModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#141416]/55 backdrop-blur-xs sm:p-4"
          onClick={() => setShowNextBlockModal(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="leftovers-modal-title"
        >
          <div
            className="w-full max-w-lg max-h-[88vh] bg-white rounded-t-[32px] sm:rounded-[32px] shadow-2xl flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#C5DDFC] px-6 pt-5 pb-5 flex items-start justify-between gap-3 shrink-0">
              <div>
                <p className="text-xs font-bold text-[#141416]/70">
                  Bloque {settings.bloqueActual + 1}: Días {nextRange.start} al {nextRange.end}
                </p>
                <h3
                  id="leftovers-modal-title"
                  className="font-display text-xl font-extrabold text-[#141416] mt-0.5"
                >
                  ¿Qué sobró en tu nevera?
                </h3>
                <p className="text-xs text-[#141416]/75 mt-1">
                  Los ingredientes que marques se descontarán del costo del próximo mercado.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowNextBlockModal(false)}
                aria-label="Cerrar"
                className="w-10 h-10 rounded-full bg-white/75 flex items-center justify-center text-[#141416] shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#141416]/60">
                  {selectedLeftovers.length} marcados en casa
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllCatalog((v) => !v)}
                  className="text-xs font-bold text-[#141416] underline underline-offset-2 cursor-pointer"
                >
                  {showAllCatalog
                    ? 'Ver solo sugeridos'
                    : `Ver los ${activeCatalog.length} ingredientes`}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {leftoversDisplayList.map((ing) => {
                  const isSelected = selectedLeftovers.includes(ing.id);
                  return (
                    <button
                      key={ing.id}
                      type="button"
                      onClick={() => toggleLeftoverChoice(ing.id)}
                      className={`min-h-[46px] px-3.5 py-2 rounded-[18px] text-left text-xs font-bold flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#141416] text-white'
                          : 'bg-[#F4F4F6] text-[#141416] hover:bg-[#EAEAEF]'
                      }`}
                    >
                      <span className="truncate">{ing.nombre}</span>
                      {isSelected && <Check className="w-3.5 h-3.5 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="px-6 py-4 border-t border-[#141416]/8 bg-white flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setSelectedLeftovers([])}
                className="min-h-[46px] px-4 rounded-full bg-[#F4F4F6] text-[#141416] text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                Limpiar
              </button>
              <button
                type="button"
                onClick={confirmNextBlock}
                className="flex-1 min-h-[46px] px-5 rounded-full bg-[#141416] text-white text-sm font-bold cursor-pointer"
              >
                Generar Días {nextRange.start} al {nextRange.end}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
