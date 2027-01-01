import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Minus,
  Plus,
  Sparkles,
  Store,
  User,
  Users,
  Wallet,
} from 'lucide-react';
import { APP_LOGO_URL } from '../components/BentoIllustrations';
import { CustomPreferencesEditor } from '../components/CustomPreferencesEditor';
import { STORES } from '../data/ingredients';
import { CustomPreference, Ingredient, StoreId } from '../types/mercadillo';
import {
  calcularPresupuestoBloque,
  evaluateWeeklyBudget,
  formatCOP,
} from '../utils/format';

export interface OnboardingResult {
  nombreUsuario: string;
  tiendasActivas: StoreId[];
  personas: number;
  presupuestoSemanal: number;
  preferenciasPersonalizadas: CustomPreference[];
}

interface OnboardingScreenProps {
  initialValues?: Partial<OnboardingResult>;
  catalog: Ingredient[];
  onComplete: (values: OnboardingResult) => void;
}

const ONBOARDING_STORE_ORDER: StoreId[] = [
  'carulla',
  'jumbo',
  'olimpica',
  'makro',
  'exito',
  'd1',
];

const BUDGET_PRESETS = [90000, 130000, 180000, 250000];

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({
  initialValues,
  catalog,
  onComplete,
}) => {
  const [nombreUsuario, setNombreUsuario] = useState(
    initialValues?.nombreUsuario ?? ''
  );
  const [tiendasActivas, setTiendasActivas] = useState<StoreId[]>(
    initialValues?.tiendasActivas && initialValues.tiendasActivas.length > 0
      ? initialValues.tiendasActivas
      : ['d1', 'exito', 'olimpica', 'makro', 'jumbo', 'carulla']
  );
  const [personas, setPersonas] = useState<number>(initialValues?.personas ?? 2);
  const [presupuestoSemanal, setPresupuestoSemanal] = useState<number>(
    initialValues?.presupuestoSemanal ?? 130000
  );
  const [budgetText, setBudgetText] = useState<string>(
    String(initialValues?.presupuestoSemanal ?? 130000)
  );
  const [preferenciasPersonalizadas, setPreferenciasPersonalizadas] = useState<
    CustomPreference[]
  >(initialValues?.preferenciasPersonalizadas ?? []);

  const parsedBudget = Number(budgetText.replace(/\D/g, ''));
  const effectiveBudget =
    budgetText.trim() !== '' && !Number.isNaN(parsedBudget) && parsedBudget > 0
      ? Math.min(3000000, parsedBudget)
      : presupuestoSemanal;

  const blockBudget = calcularPresupuestoBloque(Math.max(35000, effectiveBudget));
  const budgetEval = evaluateWeeklyBudget(effectiveBudget, personas);

  const toggleStore = (storeId: StoreId) => {
    setTiendasActivas((prev) => {
      const exists = prev.includes(storeId);
      if (exists && prev.length === 1) return prev;
      return exists ? prev.filter((id) => id !== storeId) : [...prev, storeId];
    });
  };

  const handlePersonas = (delta: number) => {
    setPersonas((prev) => Math.max(1, Math.min(10, prev + delta)));
  };

  const handleBudgetInput = (raw: string) => {
    const digitsOnly = raw.replace(/\D/g, '').slice(0, 7);
    setBudgetText(digitsOnly);
    const num = Number(digitsOnly);
    if (digitsOnly !== '' && num >= 20000 && num <= 3000000) {
      setPresupuestoSemanal(num);
    }
  };

  const handlePresetClick = (amount: number) => {
    setPresupuestoSemanal(amount);
    setBudgetText(String(amount));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalBudget = Math.max(35000, Math.min(3000000, effectiveBudget || 130000));
    onComplete({
      nombreUsuario: nombreUsuario.trim(),
      tiendasActivas: tiendasActivas.length > 0 ? tiendasActivas : ['d1', 'exito'],
      personas,
      presupuestoSemanal: finalBudget,
      preferenciasPersonalizadas,
    });
  };

  const feedbackStyle =
    budgetEval.tier === 'tight'
      ? {
          bg: 'bg-[#FFC764]',
          text: 'text-[#141416]',
          Icon: AlertTriangle,
        }
      : budgetEval.tier === 'balanced'
        ? {
            bg: 'bg-[#DCFCE7]',
            text: 'text-[#14532D]',
            Icon: CheckCircle2,
          }
        : {
            bg: 'bg-white/85',
            text: 'text-[#141416]',
            Icon: Sparkles,
          };

  const FeedbackIcon = feedbackStyle.Icon;

  return (
    <div className="min-h-screen bg-white text-[#141416] px-4 py-6 sm:py-10">
      <form
        onSubmit={handleSubmit}
        className="mx-auto w-full max-w-lg space-y-4"
      >
        {/* Brand Header */}
        <header className="text-center space-y-3 pb-1">
          <div className="mx-auto w-20 h-20 rounded-[24px] overflow-hidden bg-[#BDA9FC] shadow-sm ring-2 ring-[#141416]/6">
            <img
              src={APP_LOGO_URL}
              alt="Mercadillo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center"
            />
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-[30px] font-extrabold tracking-tight text-[#141416]">
              Bienvenido a Mercadillo
            </h1>
            <p className="text-xs sm:text-sm text-[#141416]/65 font-medium mt-1 max-w-sm mx-auto leading-relaxed">
              Configura tu perfil en 4 pasos rápidos para planear tu mercado de 3 días al mejor precio en Colombia.
            </p>
          </div>
        </header>

        {/* Step 1: Name / Nickname (Optional) */}
        <section className="rounded-[28px] bg-[#F7F7F9] p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#141416] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
              1
            </span>
            <div className="flex items-center gap-1.5">
              <User className="w-4 h-4 text-[#141416]/70" />
              <h2 className="font-display text-base font-bold text-[#141416]">
                ¿Cómo te llamamos?
              </h2>
            </div>
            <span className="ml-auto text-[11px] font-semibold text-[#141416]/45">
              Opcional
            </span>
          </div>

          <input
            type="text"
            maxLength={24}
            placeholder="Tu nombre o apodo (ej. Sandra)"
            value={nombreUsuario}
            onChange={(e) => setNombreUsuario(e.target.value)}
            className="w-full min-h-[48px] px-4 rounded-[18px] bg-white text-sm font-semibold text-[#141416] placeholder:text-[#141416]/35 focus:outline-none focus:ring-2 focus:ring-[#141416]"
          />
        </section>

        {/* Step 2: Favorite Supermarkets (6 Chains) */}
        <section className="rounded-[28px] bg-[#C5DDFC] p-5 space-y-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-full bg-[#141416] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
              2
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Store className="w-4 h-4 text-[#141416]/75" />
                <h2 className="font-display text-base font-bold text-[#141416]">
                  Supermercados donde mercas
                </h2>
              </div>
              <p className="text-xs text-[#141416]/70">
                Elige uno o varios para comparar empaques y ahorro
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ONBOARDING_STORE_ORDER.map((storeId) => {
              const active = tiendasActivas.includes(storeId);
              const meta = STORES[storeId];
              return (
                <button
                  key={storeId}
                  type="button"
                  onClick={() => toggleStore(storeId)}
                  aria-pressed={active}
                  className={`min-h-[46px] px-3.5 rounded-full text-xs sm:text-sm font-bold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                    active
                      ? 'bg-[#141416] text-white shadow-xs'
                      : 'bg-white/75 text-[#141416]/75 hover:bg-white'
                  }`}
                >
                  <span className="truncate">{meta.nombreCorto}</span>
                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${
                      active ? 'bg-white text-[#141416]' : 'bg-[#141416]/8'
                    }`}
                  >
                    {active && <Check className="w-3 h-3 stroke-[3]" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Step 3: Household Size (1 to 10) */}
        <section className="rounded-[28px] bg-[#FBD2F0] p-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#141416] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
              3
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Users className="w-4 h-4 text-[#141416]/75 shrink-0" />
                <h2 className="font-display text-base font-bold text-[#141416] truncate">
                  Personas en el hogar
                </h2>
              </div>
              <p className="text-xs text-[#141416]/70">De 1 a 10 personas</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handlePersonas(-1)}
              disabled={personas <= 1}
              aria-label="Disminuir personas"
              className="w-11 h-11 rounded-full bg-white text-[#141416] disabled:opacity-35 flex items-center justify-center shadow-xs cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>
            <span className="w-8 text-center font-display text-xl font-extrabold tabular-nums">
              {personas}
            </span>
            <button
              type="button"
              onClick={() => handlePersonas(1)}
              disabled={personas >= 10}
              aria-label="Aumentar personas"
              className="w-11 h-11 rounded-full bg-[#141416] text-white disabled:opacity-35 flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Step 4: Weekly Budget + Real-Time Validation */}
        <section className="rounded-[28px] bg-[#B5A6F8] p-5 space-y-4 text-[#141416]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#141416] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                4
              </span>
              <div className="flex items-center gap-1.5">
                <Wallet className="w-4 h-4" />
                <h2 className="font-display text-base font-bold">
                  Presupuesto semanal
                </h2>
              </div>
            </div>
            <span className="text-xs font-bold bg-white/45 px-3 py-1 rounded-full">
              COP
            </span>
          </div>

          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 font-display text-lg font-bold text-[#141416]/60">
              $
            </span>
            <input
              id="onboarding-budget-input"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              placeholder="Ej. 130000"
              value={budgetText}
              onChange={(e) => handleBudgetInput(e.target.value)}
              onBlur={() => {
                if (!budgetText.trim() || Number(budgetText) < 35000) {
                  const safe = Math.max(35000, effectiveBudget || 130000);
                  setPresupuestoSemanal(safe);
                  setBudgetText(String(safe));
                }
              }}
              className="w-full min-h-[52px] pl-9 pr-16 rounded-[20px] bg-white text-[#141416] font-display text-xl font-extrabold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#141416]"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-[#141416]/50">
              / sem
            </span>
          </div>

          {/* Quick Budget Presets */}
          <div className="grid grid-cols-4 gap-2">
            {BUDGET_PRESETS.map((amount) => {
              const active = effectiveBudget === amount;
              return (
                <button
                  key={amount}
                  type="button"
                  onClick={() => handlePresetClick(amount)}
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
            role="status"
            className={`rounded-[22px] ${feedbackStyle.bg} ${feedbackStyle.text} p-3.5 space-y-1.5 transition-colors`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold">
                <FeedbackIcon className="w-4 h-4 shrink-0" />
                {budgetEval.label}
              </span>
              <span className="text-[11px] font-extrabold tabular-nums opacity-85">
                {formatCOP(budgetEval.perPersonWeekly)} / pers. / sem
              </span>
            </div>
            <p className="text-xs font-medium leading-relaxed opacity-90">
              {budgetEval.message}
            </p>
          </div>

          {/* 3-Day Block Budget Preview */}
          <div className="rounded-[18px] bg-white/45 px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
            <span className="font-semibold text-[#141416]/75">
              Presupuesto estimado por bloque (3 días)
            </span>
            <span className="font-display text-sm font-extrabold text-[#141416] tabular-nums shrink-0">
              {formatCOP(blockBudget, true)}
            </span>
          </div>
        </section>

        {/* Optional Step: Preferencias personalizadas */}
        <section className="rounded-[28px] bg-[#F7F7F9] p-5">
          <CustomPreferencesEditor
            preferences={preferenciasPersonalizadas}
            catalog={catalog}
            onChange={setPreferenciasPersonalizadas}
            compact
          />
        </section>

        {/* Primary CTA */}
        <div className="pt-1 pb-6">
          <button
            type="submit"
            className="w-full min-h-[56px] rounded-full bg-[#141416] hover:bg-[#27272B] text-white font-display text-base font-bold inline-flex items-center justify-center gap-2 shadow-lg transition-transform active:scale-[0.985] cursor-pointer"
          >
            <span>Armar mi mercado</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </form>
    </div>
  );
};
