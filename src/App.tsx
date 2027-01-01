import { useCallback, useEffect, useState } from 'react';
import { FloatingBottomNav } from './components/FloatingBottomNav';
import { OfflineIndicator } from './components/PWAInstallButton';
import { RecipeDetailModal } from './components/RecipeDetailModal';
import { STORE_LIST } from './data/ingredients';
import {
  generateSmartBlockPlan,
  recalculatePlanWithCatalog,
  replaceMealWithRecipe,
  swapMealInBlock,
} from './engine/planner';
import {
  fetchDailyExternalPrices,
  loadCachedExternalPrices,
  MergedCatalogResult,
} from './services/dataProvider';
import { HomeScreen } from './screens/HomeScreen';
import { OnboardingResult, OnboardingScreen } from './screens/OnboardingScreen';
import { RecipesScreen } from './screens/RecipesScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { ShoppingScreen } from './screens/ShoppingScreen';
import {
  BlockPlan,
  CustomExtraState,
  Ingredient,
  MealType,
  NavTab,
  PlannedMeal,
  StoreId,
  UserSettings,
} from './types/mercadillo';
import { reconcileCustomPreferencesWithCatalog } from './utils/customPreferences';

const STORAGE_KEY = 'mercadillo_state_v1';

const DEFAULT_SETTINGS: UserSettings = {
  nombreUsuario: '',
  presupuestoSemanal: 130000,
  personas: 2,
  tiendasActivas: ['d1', 'exito', 'olimpica', 'makro', 'jumbo', 'carulla'],
  preferencias: {
    sinCerdo: false,
    vegetariano: false,
    recetasRapidas: false,
  },
  preferenciasPersonalizadas: [],
  bloqueActual: 1,
  sobrantesNevera: [],
};

interface PersistedState {
  onboardingCompletado: boolean;
  settings: UserSettings;
  plan: BlockPlan;
  checkedIds: string[];
  extrasState: Record<string, CustomExtraState>;
  selectedDayIndex: number;
}

function loadInitialState(initialCatalog: Ingredient[]): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        parsed.settings &&
        parsed.plan &&
        Array.isArray(parsed.plan.dias) &&
        parsed.plan.dias.length === 3
      ) {
        const validStores = Array.isArray(parsed.settings.tiendasActivas)
          ? parsed.settings.tiendasActivas.filter((s): s is StoreId =>
              STORE_LIST.includes(s as StoreId)
            )
          : [];
        const mergedSettings: UserSettings = {
          ...DEFAULT_SETTINGS,
          ...parsed.settings,
          personas: Math.max(1, Math.min(10, Number(parsed.settings.personas) || 2)),
          tiendasActivas:
            validStores.length > 0 ? validStores : DEFAULT_SETTINGS.tiendasActivas,
          preferencias: {
            ...DEFAULT_SETTINGS.preferencias,
            ...(parsed.settings.preferencias ?? {}),
          },
          preferenciasPersonalizadas: Array.isArray(parsed.settings.preferenciasPersonalizadas)
            ? reconcileCustomPreferencesWithCatalog(
                parsed.settings.preferenciasPersonalizadas,
                initialCatalog
              )
            : [],
        };
        return {
          onboardingCompletado: parsed.onboardingCompletado === true,
          settings: mergedSettings,
          plan: recalculatePlanWithCatalog(parsed.plan, mergedSettings, initialCatalog),
          checkedIds: Array.isArray(parsed.checkedIds) ? parsed.checkedIds : [],
          extrasState:
            parsed.extrasState && typeof parsed.extrasState === 'object'
              ? parsed.extrasState
              : {},
          selectedDayIndex:
            typeof parsed.selectedDayIndex === 'number' &&
            parsed.selectedDayIndex >= 0 &&
            parsed.selectedDayIndex <= 2
              ? parsed.selectedDayIndex
              : 0,
        };
      }
    }
  } catch {
    // Fallback limpio si localStorage no está disponible o está corrupto
  }

  return {
    onboardingCompletado: false,
    settings: DEFAULT_SETTINGS,
    plan: generateSmartBlockPlan(DEFAULT_SETTINGS, 20260101, [], initialCatalog),
    checkedIds: [],
    extrasState: {},
    selectedDayIndex: 0,
  };
}

export default function App() {
  const [catalogState, setCatalogState] = useState<MergedCatalogResult>(() =>
    loadCachedExternalPrices()
  );
  const [state, setState] = useState<PersistedState>(() =>
    loadInitialState(catalogState.ingredients)
  );
  const [activeTab, setActiveTab] = useState<NavTab>('inicio');
  const [selectedMealRef, setSelectedMealRef] = useState<{
    diaIndex: number;
    tipo: MealType;
  } | null>(null);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Cargar precios actualizados diariamente desde GitHub al abrir la app
  useEffect(() => {
    let cancelled = false;
    fetchDailyExternalPrices()
      .then((freshCatalog) => {
        if (cancelled) return;
        setCatalogState(freshCatalog);
        setState((prev) => {
          const reconciledPrefs = reconcileCustomPreferencesWithCatalog(
            prev.settings.preferenciasPersonalizadas ?? [],
            freshCatalog.ingredients
          );
          const nextSettings: UserSettings = {
            ...prev.settings,
            preferenciasPersonalizadas: reconciledPrefs,
          };
          return {
            ...prev,
            settings: nextSettings,
            plan: recalculatePlanWithCatalog(
              prev.plan,
              nextSettings,
              freshCatalog.ingredients
            ),
          };
        });
      })
      .catch(() => {
        // Si no hay conexión, se mantiene automáticamente el respaldo en localStorage o dataset local
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Persistir automáticamente configuración, plan y checkboxes en localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignorar errores de cuota de almacenamiento
    }
  }, [state]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleRegenerateBlock = useCallback(() => {
    setIsRegenerating(true);
    window.setTimeout(() => {
      setState((prev) => {
        const previousIds = prev.plan.dias.flatMap((d) => [
          d.desayuno.receta.id,
          d.almuerzo.receta.id,
          d.cena.receta.id,
        ]);
        const nextPlan = generateSmartBlockPlan(
          prev.settings,
          Date.now() + Math.floor(Math.random() * 10000),
          previousIds,
          catalogState.ingredients
        );
        return {
          ...prev,
          plan: nextPlan,
          checkedIds: [],
        };
      });
      setIsRegenerating(false);
      showToast('Bloque regenerado dentro de tu presupuesto');
    }, 180);
  }, [catalogState.ingredients, showToast]);

  const handleUpdateSettings = useCallback(
    (nextSettings: UserSettings, regenerate = false) => {
      setState((prev) => {
        if (!regenerate) {
          return { ...prev, settings: nextSettings };
        }
        const nextPlan = generateSmartBlockPlan(
          nextSettings,
          Date.now() + nextSettings.presupuestoSemanal,
          [],
          catalogState.ingredients
        );
        return {
          ...prev,
          settings: nextSettings,
          plan: nextPlan,
          checkedIds: [],
        };
      });
    },
    [catalogState.ingredients]
  );

  const handleStartNextBlock = useCallback(
    (leftovers: string[]) => {
      setState((prev) => {
        const nextSettings: UserSettings = {
          ...prev.settings,
          bloqueActual: prev.settings.bloqueActual + 1,
          sobrantesNevera: leftovers,
        };
        const previousIds = prev.plan.dias.flatMap((d) => [
          d.desayuno.receta.id,
          d.almuerzo.receta.id,
          d.cena.receta.id,
        ]);
        const nextPlan = generateSmartBlockPlan(
          nextSettings,
          Date.now() + nextSettings.bloqueActual * 97,
          previousIds,
          catalogState.ingredients
        );
        return {
          onboardingCompletado: true,
          settings: nextSettings,
          plan: nextPlan,
          checkedIds: [],
          extrasState: prev.extrasState,
          selectedDayIndex: 0,
        };
      });
      setActiveTab('inicio');
      showToast('Nuevo bloque de 3 días listo');
    },
    [catalogState.ingredients, showToast]
  );

  const handleCompleteOnboarding = useCallback(
    (values: OnboardingResult) => {
      const nextSettings: UserSettings = {
        ...DEFAULT_SETTINGS,
        nombreUsuario: values.nombreUsuario,
        tiendasActivas: values.tiendasActivas,
        personas: values.personas,
        presupuestoSemanal: values.presupuestoSemanal,
        preferenciasPersonalizadas: values.preferenciasPersonalizadas,
        bloqueActual: 1,
        sobrantesNevera: [],
      };
      const firstPlan = generateSmartBlockPlan(
        nextSettings,
        Date.now() + values.presupuestoSemanal,
        [],
        catalogState.ingredients
      );
      setState({
        onboardingCompletado: true,
        settings: nextSettings,
        plan: firstPlan,
        checkedIds: [],
        extrasState: {},
        selectedDayIndex: 0,
      });
      setActiveTab('inicio');
      showToast('¡Tu mercado de 3 días está listo!');
    },
    [catalogState.ingredients, showToast]
  );

  const handleResetAll = useCallback(() => {
    const freshPlan = generateSmartBlockPlan(
      DEFAULT_SETTINGS,
      20260101,
      [],
      catalogState.ingredients
    );
    setState({
      onboardingCompletado: false,
      settings: DEFAULT_SETTINGS,
      plan: freshPlan,
      checkedIds: [],
      extrasState: {},
      selectedDayIndex: 0,
    });
    setActiveTab('inicio');
    showToast('Configuración reiniciada');
  }, [catalogState.ingredients, showToast]);

  const handleToggleShoppingItem = useCallback((ingredientId: string) => {
    setState((prev) => {
      const exists = prev.checkedIds.includes(ingredientId);
      const nextChecked = exists
        ? prev.checkedIds.filter((id) => id !== ingredientId)
        : [...prev.checkedIds, ingredientId];
      return { ...prev, checkedIds: nextChecked };
    });
  }, []);

  const handleClearChecked = useCallback(() => {
    setState((prev) => {
      const resetExtras: Record<string, CustomExtraState> = {};
      for (const [k, v] of Object.entries(prev.extrasState)) {
        resetExtras[k] = { ...v, comprado: false };
      }
      return { ...prev, checkedIds: [], extrasState: resetExtras };
    });
  }, []);

  const handleToggleExtraBought = useCallback((prefId: string) => {
    setState((prev) => {
      const current = prev.extrasState[prefId] ?? { precioManual: null, comprado: false };
      return {
        ...prev,
        extrasState: {
          ...prev.extrasState,
          [prefId]: { ...current, comprado: !current.comprado },
        },
      };
    });
  }, []);

  const handleUpdateExtraPrice = useCallback((prefId: string, precioManual: number | null) => {
    setState((prev) => {
      const current = prev.extrasState[prefId] ?? { precioManual: null, comprado: false };
      return {
        ...prev,
        extrasState: {
          ...prev.extrasState,
          [prefId]: { ...current, precioManual },
        },
      };
    });
  }, []);

  const handleRemoveExtraPreference = useCallback(
    (prefId: string) => {
      setState((prev) => {
        const nextPrefs = (prev.settings.preferenciasPersonalizadas ?? []).filter(
          (p) => p.id !== prefId
        );
        const nextExtras = { ...prev.extrasState };
        delete nextExtras[prefId];
        return {
          ...prev,
          settings: { ...prev.settings, preferenciasPersonalizadas: nextPrefs },
          extrasState: nextExtras,
        };
      });
      showToast('Extra eliminado de tu lista');
    },
    [showToast]
  );

  const handleTogglePantryItem = useCallback(
    (ingredientId: string) => {
      let addedToPantry = false;
      setState((prev) => {
        const exists = prev.settings.sobrantesNevera.includes(ingredientId);
        addedToPantry = !exists;
        const nextSobrantes = exists
          ? prev.settings.sobrantesNevera.filter((id) => id !== ingredientId)
          : [...prev.settings.sobrantesNevera, ingredientId];
        const nextSettings: UserSettings = {
          ...prev.settings,
          sobrantesNevera: nextSobrantes,
        };
        const updatedPlan = recalculatePlanWithCatalog(
          prev.plan,
          nextSettings,
          catalogState.ingredients
        );
        return {
          ...prev,
          settings: nextSettings,
          plan: updatedPlan,
          checkedIds: exists
            ? prev.checkedIds
            : prev.checkedIds.filter((id) => id !== ingredientId),
        };
      });
      showToast(
        addedToPantry
          ? 'Descontado del total: ya lo tienes en casa'
          : 'Agregado de nuevo a tu lista de compras'
      );
    },
    [catalogState.ingredients, showToast]
  );

  const handleOpenMeal = useCallback((meal: PlannedMeal) => {
    setSelectedMealRef({ diaIndex: meal.dia_index, tipo: meal.tipo });
  }, []);

  const handleSwapMeal = useCallback(
    (diaIndex: number, tipo: MealType, preferredRecipeIds?: string[]) => {
      setState((prev) => {
        const updatedPlan = swapMealInBlock(
          prev.plan,
          diaIndex,
          tipo,
          prev.settings,
          catalogState.ingredients,
          preferredRecipeIds
        );
        return { ...prev, plan: updatedPlan };
      });
      showToast('Plato cambiado y mercado actualizado');
    },
    [catalogState.ingredients, showToast]
  );

  const handleSelectReplacementMeal = useCallback(
    (diaIndex: number, tipo: MealType, recipeId: string) => {
      setState((prev) => {
        const updatedPlan = replaceMealWithRecipe(
          prev.plan,
          diaIndex,
          tipo,
          recipeId,
          prev.settings,
          catalogState.ingredients
        );
        return { ...prev, plan: updatedPlan };
      });
      showToast('Plato cambiado y mercado actualizado');
    },
    [catalogState.ingredients, showToast]
  );

  const selectedMeal: PlannedMeal | null = selectedMealRef
    ? state.plan.dias[selectedMealRef.diaIndex]?.[selectedMealRef.tipo] ?? null
    : null;

  const customExtras = (state.settings.preferenciasPersonalizadas ?? []).filter(
    (p) => p.tipo === 'extra'
  );
  const itemsToBuy = state.plan.lista_compras.filter((i) => !i.en_nevera);
  const pendingExtrasCount = customExtras.filter(
    (e) => !state.extrasState[e.id]?.comprado
  ).length;
  const pendingItemsCount =
    itemsToBuy.filter((i) => !state.checkedIds.includes(i.ingrediente_id)).length +
    pendingExtrasCount;

  if (!state.onboardingCompletado) {
    return (
      <>
        <OfflineIndicator />
        <OnboardingScreen
          initialValues={{
            nombreUsuario: state.settings.nombreUsuario,
            tiendasActivas: state.settings.tiendasActivas,
            personas: state.settings.personas,
            presupuestoSemanal: state.settings.presupuestoSemanal,
            preferenciasPersonalizadas: state.settings.preferenciasPersonalizadas,
          }}
          catalog={catalogState.ingredients}
          onComplete={handleCompleteOnboarding}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#141416]">
      <OfflineIndicator />

      {/* Responsive Container: Mobile-first PWA + Clean Multi-Column Desktop */}
      <main className="mx-auto w-full max-w-[1120px] px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-[100px]">
        {activeTab === 'inicio' && (
          <HomeScreen
            plan={state.plan}
            settings={state.settings}
            selectedDayIndex={state.selectedDayIndex}
            onSelectDayIndex={(idx) =>
              setState((prev) => ({ ...prev, selectedDayIndex: idx }))
            }
            onOpenMeal={handleOpenMeal}
            onRegenerateBlock={handleRegenerateBlock}
            onNavigate={setActiveTab}
            isRegenerating={isRegenerating}
            ultimaActualizacion={catalogState.ultimaActualizacion}
          />
        )}

        {activeTab === 'recetas' && (
          <RecipesScreen
            plan={state.plan}
            onOpenMeal={handleOpenMeal}
            onRegenerateBlock={handleRegenerateBlock}
          />
        )}

        {activeTab === 'compras' && (
          <ShoppingScreen
            plan={state.plan}
            checkedIds={state.checkedIds}
            customExtras={customExtras}
            extrasState={state.extrasState}
            onToggleItem={handleToggleShoppingItem}
            onTogglePantryItem={handleTogglePantryItem}
            onToggleExtraBought={handleToggleExtraBought}
            onUpdateExtraPrice={handleUpdateExtraPrice}
            onRemoveExtra={handleRemoveExtraPreference}
            onClearChecked={handleClearChecked}
            ultimaActualizacion={catalogState.ultimaActualizacion}
          />
        )}

        {activeTab === 'ajustes' && (
          <SettingsScreen
            settings={state.settings}
            plan={state.plan}
            catalog={catalogState.ingredients}
            onUpdateSettings={handleUpdateSettings}
            onStartNextBlock={handleStartNextBlock}
            onResetAll={handleResetAll}
          />
        )}
      </main>

      {/* Subtle Floating Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#141416] text-white px-4 py-2.5 text-xs font-semibold shadow-xl whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}

      {/* Floating Black Pill Bottom Navigation Bar */}
      <FloatingBottomNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingItemsCount={pendingItemsCount}
      />

      {/* Step-by-Step Recipe Detail Sheet / Modal */}
      <RecipeDetailModal
        meal={selectedMeal}
        plan={state.plan}
        settings={state.settings}
        catalog={catalogState.ingredients}
        onClose={() => setSelectedMealRef(null)}
        onSwapMeal={handleSwapMeal}
        onSelectReplacementMeal={handleSelectReplacementMeal}
      />
    </div>
  );
}
