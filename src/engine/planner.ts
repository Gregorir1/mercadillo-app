import { CATEGORY_ORDER, INGREDIENTS_DATASET, STORE_LIST } from '../data/ingredients';
import { RECIPES_BY_ID, RECIPES_CATALOG } from '../data/recipes';
import {
  BlockPlan,
  Ingredient,
  MealType,
  PlannedDay,
  PlannedMeal,
  PlannedMealIngredient,
  Recipe,
  ShoppingItem,
  ShoppingItemStoreQuote,
  StoreComparison,
  StoreId,
  StorePrice,
  UserSettings,
} from '../types/mercadillo';
import { calcularPresupuestoBloque, getBlockDayRange } from '../utils/format';

function buildIngredientMap(catalog: Ingredient[]): Record<string, Ingredient> {
  return Object.fromEntries(catalog.map((item) => [item.id, item]));
}

function createEmptyStoreCounter(): Record<StoreId, number> {
  return {
    d1: 0,
    exito: 0,
    olimpica: 0,
    makro: 0,
    jumbo: 0,
    carulla: 0,
  };
}

/**
 * Devuelve las tiendas que realmente tienen precio válido para este ingrediente.
 * Prioriza las tiendas activas del usuario; si ninguna activa lo tiene (ej. un ingrediente
 * del JSON externo de Carulla/Jumbo/Olímpica/Makro cuando el usuario solo activó D1),
 * usa las tiendas reales disponibles del JSON para no perderlo ni mostrar $0.
 */
export function getAvailableStoresForIngredient(
  ingredient: Ingredient,
  preferredStores: StoreId[]
): StoreId[] {
  const stores = preferredStores.length > 0 ? preferredStores : STORE_LIST;
  const fromPreferred = stores.filter((s) => {
    const p = ingredient.precios[s];
    return Boolean(p && p.precio_regular > 0);
  });
  if (fromPreferred.length > 0) return fromPreferred;

  const fromAny = STORE_LIST.filter((s) => {
    const p = ingredient.precios[s];
    return Boolean(p && p.precio_regular > 0);
  });
  return fromAny.length > 0 ? fromAny : [stores[0]];
}

function getStorePriceOrFallback(ingredient: Ingredient, store: StoreId): StorePrice | undefined {
  const direct = ingredient.precios[store];
  if (direct && direct.precio_regular > 0) return direct;
  const fallbackStore = getAvailableStoresForIngredient(ingredient, STORE_LIST)[0];
  return ingredient.precios[fallbackStore];
}

/**
 * Precio efectivo (precio_oferta si existe y es > 0, si no precio_regular) de un ingrediente.
 */
export function getEffectivePrice(ingredient: Ingredient, store: StoreId): number {
  const p = getStorePriceOrFallback(ingredient, store);
  if (!p) return 0;
  if (p.precio_oferta !== null && p.precio_oferta > 0) {
    return p.precio_oferta;
  }
  return p.precio_regular;
}

/**
 * Costo por unidad base (g, ml o unidad) en una tienda específica.
 */
export function getUnitPrice(ingredient: Ingredient, store: StoreId): number {
  const p = getStorePriceOrFallback(ingredient, store);
  if (!p) return 0;
  return getEffectivePrice(ingredient, store) / Math.max(1, p.cantidad_base);
}

/**
 * Cantidad de empaques completos necesarios para cubrir totalNeeded en una tienda específica.
 */
export function getPackagesNeeded(
  ingredient: Ingredient,
  store: StoreId,
  totalNeeded: number
): number {
  const p = getStorePriceOrFallback(ingredient, store);
  const cantidadBase = Math.max(1, p?.cantidad_base ?? 1);
  return Math.max(1, Math.ceil(totalNeeded / cantidadBase));
}

/**
 * Encuentra la tienda más económica por precio_por_unidad (g, ml o unidad) entre las tiendas activas.
 */
export function getCheapestStore(
  ingredient: Ingredient,
  activeStores: StoreId[]
): { store: StoreId; unitPrice: number; packagePrice: number } {
  const stores = getAvailableStoresForIngredient(ingredient, activeStores);
  let bestStore: StoreId = stores[0];
  let bestUnitPrice = getUnitPrice(ingredient, bestStore);
  let bestPkgPrice = getEffectivePrice(ingredient, bestStore);

  for (const store of stores.slice(1)) {
    const uPrice = getUnitPrice(ingredient, store);
    const pPrice = getEffectivePrice(ingredient, store);
    if (uPrice < bestUnitPrice || (uPrice === bestUnitPrice && pPrice < bestPkgPrice)) {
      bestStore = store;
      bestUnitPrice = uPrice;
      bestPkgPrice = pPrice;
    }
  }

  return { store: bestStore, unitPrice: bestUnitPrice, packagePrice: bestPkgPrice };
}

/**
 * Encuentra la tienda más económica por costo REAL en caja (empaques completos a comprar)
 * para cubrir la cantidad necesaria del bloque.
 */
export function getCheapestStoreForPackages(
  ingredient: Ingredient,
  totalNeeded: number,
  activeStores: StoreId[]
): {
  store: StoreId;
  packages: number;
  packagePrice: number;
  checkoutTotal: number;
  unitPrice: number;
} {
  const stores = getAvailableStoresForIngredient(ingredient, activeStores);
  let bestStore: StoreId = stores[0];
  let bestPackages = getPackagesNeeded(ingredient, bestStore, totalNeeded);
  let bestPkgPrice = getEffectivePrice(ingredient, bestStore);
  let bestCheckout = bestPackages * bestPkgPrice;
  let bestUnitPrice = getUnitPrice(ingredient, bestStore);

  for (const store of stores.slice(1)) {
    const packages = getPackagesNeeded(ingredient, store, totalNeeded);
    const pkgPrice = getEffectivePrice(ingredient, store);
    const checkout = packages * pkgPrice;
    const unitPrice = getUnitPrice(ingredient, store);

    if (
      checkout < bestCheckout ||
      (checkout === bestCheckout && unitPrice < bestUnitPrice)
    ) {
      bestStore = store;
      bestPackages = packages;
      bestPkgPrice = pkgPrice;
      bestCheckout = checkout;
      bestUnitPrice = unitPrice;
    }
  }

  return {
    store: bestStore,
    packages: bestPackages,
    packagePrice: bestPkgPrice,
    checkoutTotal: bestCheckout,
    unitPrice: bestUnitPrice,
  };
}

function buildRealStoreQuotes(ingredient: Ingredient): ShoppingItemStoreQuote[] {
  const quotes: ShoppingItemStoreQuote[] = [];
  for (const store of STORE_LIST) {
    const p = ingredient.precios[store];
    if (!p || p.precio_regular <= 0) continue;
    const hasOffer = p.precio_oferta !== null && p.precio_oferta > 0;
    quotes.push({
      tienda: store,
      precio: hasOffer ? p.precio_oferta! : p.precio_regular,
      presentacion: p.presentacion,
      es_oferta: hasOffer,
    });
  }
  quotes.sort((a, b) => a.precio - b.precio);
  return quotes;
}

/**
 * Estima el costo proporcional de preparar una receta para N personas.
 */
export function estimateRecipeCost(
  recipe: Recipe,
  personas: number,
  activeStores: StoreId[],
  sobrantesSet: Set<string>,
  ingredientsById: Record<string, Ingredient>
): number {
  let total = 0;
  for (const item of recipe.ingredientes) {
    if (sobrantesSet.has(item.ingrediente_id)) continue;
    const ing = ingredientsById[item.ingrediente_id];
    if (!ing) continue;
    const needed = item.cantidad_por_persona * personas;
    const { unitPrice } = getCheapestStore(ing, activeStores);
    total += unitPrice * needed;
  }
  return Math.round(total);
}

function extractCustomPreferenceSets(settings: UserSettings): {
  prioritizedIds: Set<string>;
  avoidedIds: Set<string>;
  avoidPork: boolean;
  prioritizeRules: Array<{ texto: string; ids: Set<string> }>;
} {
  const custom = settings.preferenciasPersonalizadas ?? [];
  const prioritizedIds = new Set<string>();
  const avoidedIds = new Set<string>();
  let avoidPork = settings.preferencias.sinCerdo;
  const prioritizeRules: Array<{ texto: string; ids: Set<string> }> = [];

  for (const pref of custom) {
    if (pref.tipo === 'evitar') {
      if (pref.evitaCerdo) avoidPork = true;
      for (const id of pref.ingredientesRelacionados) {
        avoidedIds.add(id);
      }
    } else if (pref.tipo === 'priorizar' && pref.ingredientesRelacionados.length > 0) {
      const ruleSet = new Set(pref.ingredientesRelacionados);
      prioritizeRules.push({ texto: pref.texto, ids: ruleSet });
      for (const id of pref.ingredientesRelacionados) {
        prioritizedIds.add(id);
      }
    }
  }

  return { prioritizedIds, avoidedIds, avoidPork, prioritizeRules };
}

function getRecipePreferenceMatches(
  recipe: Recipe,
  prioritizeRules: Array<{ texto: string; ids: Set<string> }>
): string[] {
  if (prioritizeRules.length === 0) return [];
  const recipeIngIds = new Set(recipe.ingredientes.map((i) => i.ingrediente_id));
  const matches: string[] = [];
  for (const rule of prioritizeRules) {
    for (const id of rule.ids) {
      if (recipeIngIds.has(id)) {
        matches.push(rule.texto);
        break;
      }
    }
  }
  return matches;
}

/**
 * Filtra recetas según las preferencias rápidas y personalizadas del usuario
 * (con fallback seguro si un filtro deja < 3 opciones).
 */
export function getEligibleRecipes(tipo: MealType, settings: UserSettings): Recipe[] {
  const byType = RECIPES_CATALOG.filter((r) => r.tipo === tipo);
  const { avoidedIds, avoidPork } = extractCustomPreferenceSets(settings);

  let filtered = byType.filter((r) => {
    if (settings.preferencias.vegetariano && !r.es_vegetariano) return false;
    if (avoidPork && r.contiene_cerdo) return false;
    return true;
  });

  if (avoidedIds.size > 0) {
    const withoutAvoided = filtered.filter(
      (r) => !r.ingredientes.some((ing) => avoidedIds.has(ing.ingrediente_id))
    );
    if (withoutAvoided.length >= 3) {
      filtered = withoutAvoided;
    }
  }

  if (settings.preferencias.recetasRapidas) {
    const quick = filtered.filter((r) => r.tiempo_min <= 25);
    if (quick.length >= 3) {
      filtered = quick;
    }
  }

  if (filtered.length < 3) {
    return byType;
  }

  return filtered;
}

/**
 * Construye la lista de mercado, comparativa entre las tiendas y detalles de las 9 comidas
 * a partir de una selección de 3 desayunos, 3 almuerzos y 3 cenas, más los productos
 * específicos del catálogo (85 ingredientes) pedidos por el usuario que no aparecen en las recetas.
 */
export function buildPlanFromSelection(
  selection: { desayunos: Recipe[]; almuerzos: Recipe[]; cenas: Recipe[] },
  settings: UserSettings,
  planId?: string,
  catalog: Ingredient[] = INGREDIENTS_DATASET
): BlockPlan {
  const ingredientsById = buildIngredientMap(catalog);
  const activeStores = settings.tiendasActivas.length > 0 ? settings.tiendasActivas : STORE_LIST;
  const sobrantesSet = new Set(settings.sobrantesNevera);
  const blockBudget = calcularPresupuestoBloque(settings.presupuestoSemanal);
  const { start } = getBlockDayRange(settings.bloqueActual);

  // 1. Agregar cantidades totales necesarias por ingrediente para las 9 comidas
  const neededByIngredient = new Map<string, number>();
  const allRecipes = [...selection.desayunos, ...selection.almuerzos, ...selection.cenas];

  for (const recipe of allRecipes) {
    for (const ri of recipe.ingredientes) {
      const prev = neededByIngredient.get(ri.ingrediente_id) ?? 0;
      neededByIngredient.set(ri.ingrediente_id, prev + ri.cantidad_por_persona * settings.personas);
    }
  }

  // 1b. Detectar alimentos específicos del JSON (85 ingredientes) pedidos por el usuario
  // que NO aparecen en ninguna de las 9 recetas del bloque (ej. salmón, aguacate hass, café molido, fresas)
  const customCatalogItems = new Map<string, string>();
  for (const pref of settings.preferenciasPersonalizadas ?? []) {
    if (pref.tipo !== 'priorizar' || pref.esCategoria) continue;
    if (!pref.ingredientesRelacionados || pref.ingredientesRelacionados.length === 0) continue;

    // Si alguno de los ingredientes ya está en las recetas del bloque, no duplicar
    const alreadyInBlockRecipes = pref.ingredientesRelacionados.some((id) =>
      neededByIngredient.has(id)
    );
    if (alreadyInBlockRecipes) continue;

    for (const ingId of pref.ingredientesRelacionados) {
      if (ingredientsById[ingId] && !customCatalogItems.has(ingId)) {
        customCatalogItems.set(ingId, pref.texto);
        break;
      }
    }
  }

  // 2. Armar lista de compras con el precio REAL de empaques completos a pagar en caja
  const shoppingItems: ShoppingItem[] = [];
  const storeSpendCount = createEmptyStoreCounter();
  const chosenStoreByIng = new Map<string, { store: StoreId; unitPrice: number }>();

  for (const [ingId, totalNeeded] of neededByIngredient.entries()) {
    const ing = ingredientsById[ingId];
    if (!ing) continue;

    const {
      store: cheapestStore,
      packages: paquetes,
      packagePrice: effectivePkgPrice,
      checkoutTotal,
      unitPrice,
    } = getCheapestStoreForPackages(ing, totalNeeded, activeStores);

    chosenStoreByIng.set(ingId, { store: cheapestStore, unitPrice });
    const priceInfo = getStorePriceOrFallback(ing, cheapestStore);
    if (!priceInfo) continue;

    const enNevera = sobrantesSet.has(ingId);
    const subtotal = enNevera ? 0 : Math.round(checkoutTotal);
    const costoProporcional = enNevera ? 0 : Math.round(totalNeeded * unitPrice);

    if (!enNevera) {
      storeSpendCount[cheapestStore] += subtotal;
    }

    shoppingItems.push({
      ingrediente_id: ingId,
      nombre: ing.nombre,
      categoria: ing.categoria,
      unidad_base: ing.unidad_base,
      cantidad_necesaria: Math.round(totalNeeded * 10) / 10,
      paquetes_a_comprar: paquetes,
      presentacion: priceInfo.presentacion,
      marca: priceInfo.marca,
      tienda_recomendada: cheapestStore,
      precio_paquete: effectivePkgPrice,
      precio_regular_paquete: priceInfo.precio_regular,
      precio_por_unidad: unitPrice,
      es_oferta: priceInfo.precio_oferta !== null && priceInfo.precio_oferta > 0,
      subtotal,
      costo_proporcional: costoProporcional,
      en_nevera: enNevera,
    });
  }

  // 2b. Agregar los alimentos del catálogo de 85 ingredientes pedidos por el usuario directo a Mi Mercado
  for (const [ingId, prefTexto] of customCatalogItems.entries()) {
    const ing = ingredientsById[ingId];
    if (!ing) continue;

    // 1 empaque completo al mejor precio real disponible entre tiendas activas (o reales del JSON)
    const {
      store: cheapestStore,
      packagePrice: effectivePkgPrice,
      unitPrice,
    } = getCheapestStoreForPackages(ing, 1, activeStores);

    const priceInfo = getStorePriceOrFallback(ing, cheapestStore);
    if (!priceInfo) continue;

    const enNevera = sobrantesSet.has(ingId);
    const subtotal = enNevera ? 0 : Math.round(effectivePkgPrice);

    if (!enNevera) {
      storeSpendCount[cheapestStore] += subtotal;
    }

    shoppingItems.push({
      ingrediente_id: ingId,
      nombre: ing.nombre,
      categoria: ing.categoria,
      unidad_base: ing.unidad_base,
      cantidad_necesaria: priceInfo.cantidad_base,
      paquetes_a_comprar: 1,
      presentacion: priceInfo.presentacion,
      marca: priceInfo.marca,
      tienda_recomendada: cheapestStore,
      precio_paquete: effectivePkgPrice,
      precio_regular_paquete: priceInfo.precio_regular,
      precio_por_unidad: unitPrice,
      es_oferta: priceInfo.precio_oferta !== null && priceInfo.precio_oferta > 0,
      subtotal,
      costo_proporcional: subtotal,
      en_nevera: enNevera,
      es_agregado_personalizado: true,
      preferencia_origen: prefTexto,
      precios_tiendas: buildRealStoreQuotes(ing),
    });
  }

  shoppingItems.sort((a, b) => {
    const catDiff = CATEGORY_ORDER.indexOf(a.categoria) - CATEGORY_ORDER.indexOf(b.categoria);
    if (catDiff !== 0) return catDiff;
    return a.nombre.localeCompare(b.nombre, 'es');
  });

  const gastoMercadoEstimado = shoppingItems.reduce((sum, item) => sum + item.subtotal, 0);

  // 3. Comparar el costo REAL de comprar todos los empaques completos del bloque en cada tienda.
  // Si una tienda no maneja un producto nuevo del JSON externo, se suma el mejor precio real disponible
  // para mantener una comparación justa sin descuentos ficticios.
  const comparativaTiendas: StoreComparison[] = STORE_LIST.map((store) => {
    let totalStore = 0;
    for (const item of shoppingItems) {
      if (item.en_nevera) continue;
      const ing = ingredientsById[item.ingrediente_id];
      if (!ing) continue;
      const directStorePrice = ing.precios[store];
      if (directStorePrice && directStorePrice.precio_regular > 0) {
        const paquetesStore = item.es_agregado_personalizado
          ? 1
          : getPackagesNeeded(ing, store, item.cantidad_necesaria);
        const pkgPriceStore = getEffectivePrice(ing, store);
        totalStore += Math.round(paquetesStore * pkgPriceStore);
      } else {
        totalStore += item.subtotal;
      }
    }
    return {
      tienda: store,
      total: totalStore,
      activa: activeStores.includes(store),
      diferencia_vs_optimo: totalStore - gastoMercadoEstimado,
    };
  });

  const mostExpensive = [...comparativaTiendas].sort((a, b) => b.total - a.total)[0];
  const ahorroEstimado = Math.max(0, mostExpensive.total - gastoMercadoEstimado);

  const combinacionTiendas = STORE_LIST.filter((s) => storeSpendCount[s] > 0).sort(
    (a, b) => storeSpendCount[b] - storeSpendCount[a]
  );

  // 4. Construir los 3 días con el detalle de cada una de las 9 comidas
  let gastoConsumoEstimado = 0;
  const { prioritizeRules } = extractCustomPreferenceSets(settings);

  const buildPlannedMeal = (recipe: Recipe, diaIndex: number): PlannedMeal => {
    const mealStoreCount = createEmptyStoreCounter();
    const ingredientes: PlannedMealIngredient[] = [];
    let costoTotal = 0;

    for (const ri of recipe.ingredientes) {
      const ing = ingredientsById[ri.ingrediente_id];
      if (!ing) continue;
      const chosen =
        chosenStoreByIng.get(ri.ingrediente_id) ?? getCheapestStore(ing, activeStores);
      const { store, unitPrice } = chosen;
      const cantidadTotal = Math.round(ri.cantidad_por_persona * settings.personas * 10) / 10;
      const enNevera = sobrantesSet.has(ri.ingrediente_id);
      const costoProp = enNevera ? 0 : Math.round(unitPrice * cantidadTotal);

      costoTotal += costoProp;
      mealStoreCount[store] += costoProp || 1;

      ingredientes.push({
        ingrediente_id: ri.ingrediente_id,
        nombre: ing.nombre,
        cantidad_total: cantidadTotal,
        unidad_base: ing.unidad_base,
        nota: ri.nota,
        tienda_recomendada: store,
        costo_proporcional: costoProp,
        en_nevera: enNevera,
      });
    }

    gastoConsumoEstimado += costoTotal;

    const tiendasPrincipales = STORE_LIST.filter((s) => mealStoreCount[s] > 0)
      .sort((a, b) => mealStoreCount[b] - mealStoreCount[a])
      .slice(0, 2);

    const coincidencias = getRecipePreferenceMatches(recipe, prioritizeRules);

    return {
      dia_index: diaIndex,
      dia_numero: start + diaIndex,
      tipo: recipe.tipo,
      receta: recipe,
      porciones: settings.personas,
      costo_total: costoTotal,
      costo_por_porcion: Math.round(costoTotal / Math.max(1, settings.personas)),
      tiendas_principales: tiendasPrincipales.length > 0 ? tiendasPrincipales : [activeStores[0]],
      ingredientes,
      coincidencias_preferencia: coincidencias.length > 0 ? coincidencias : undefined,
    };
  };

  const dias: PlannedDay[] = [0, 1, 2].map((diaIndex) => ({
    dia_index: diaIndex,
    dia_numero: start + diaIndex,
    desayuno: buildPlannedMeal(selection.desayunos[diaIndex], diaIndex),
    almuerzo: buildPlannedMeal(selection.almuerzos[diaIndex], diaIndex),
    cena: buildPlannedMeal(selection.cenas[diaIndex], diaIndex),
  }));

  const porcentaje = blockBudget > 0 ? Math.round((gastoMercadoEstimado / blockBudget) * 100) : 100;

  return {
    id: planId ?? `bloque-${settings.bloqueActual}-${Date.now()}`,
    generado_en: new Date().toISOString(),
    bloque_numero: settings.bloqueActual,
    presupuesto_bloque: blockBudget,
    gasto_mercado_estimado: gastoMercadoEstimado,
    gasto_consumo_estimado: gastoConsumoEstimado,
    porcentaje_presupuesto: porcentaje,
    dentro_presupuesto: gastoMercadoEstimado <= blockBudget,
    ahorro_estimado: ahorroEstimado,
    tienda_mas_cara: mostExpensive.tienda,
    total_mas_caro: mostExpensive.total,
    combinacion_tiendas: combinacionTiendas.length > 0 ? combinacionTiendas : [activeStores[0]],
    dias,
    lista_compras: shoppingItems,
    comparativa_tiendas: comparativaTiendas,
  };
}

/**
 * Recalcula precios y comparativa de un plan existente con un nuevo catálogo de ingredientes
 * sin alterar las 9 comidas ya elegidas por el usuario.
 */
export function recalculatePlanWithCatalog(
  currentPlan: BlockPlan,
  settings: UserSettings,
  catalog: Ingredient[]
): BlockPlan {
  return buildPlanFromSelection(
    {
      desayunos: currentPlan.dias.map(
        (d) => RECIPES_BY_ID[d.desayuno.receta.id] ?? d.desayuno.receta
      ),
      almuerzos: currentPlan.dias.map(
        (d) => RECIPES_BY_ID[d.almuerzo.receta.id] ?? d.almuerzo.receta
      ),
      cenas: currentPlan.dias.map((d) => RECIPES_BY_ID[d.cena.receta.id] ?? d.cena.receta),
    },
    settings,
    currentPlan.id,
    catalog
  );
}

function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function calculateMarginalBasketCost(
  recipe: Recipe,
  currentNeeded: Map<string, number>,
  personas: number,
  activeStores: StoreId[],
  sobrantesSet: Set<string>,
  ingredientsById: Record<string, Ingredient>
): number {
  let delta = 0;
  for (const ri of recipe.ingredientes) {
    if (sobrantesSet.has(ri.ingrediente_id)) continue;
    const ing = ingredientsById[ri.ingrediente_id];
    if (!ing) continue;

    const prevAmount = currentNeeded.get(ri.ingrediente_id) ?? 0;
    const nextAmount = prevAmount + ri.cantidad_por_persona * personas;
    const prevCheckout =
      prevAmount > 0
        ? getCheapestStoreForPackages(ing, prevAmount, activeStores).checkoutTotal
        : 0;
    const nextCheckout = getCheapestStoreForPackages(ing, nextAmount, activeStores).checkoutTotal;
    delta += Math.max(0, Math.round(nextCheckout - prevCheckout));
  }
  return delta;
}

function addRecipeToNeeded(recipe: Recipe, needed: Map<string, number>, personas: number): void {
  for (const ri of recipe.ingredientes) {
    const prev = needed.get(ri.ingrediente_id) ?? 0;
    needed.set(ri.ingrediente_id, prev + ri.cantidad_por_persona * personas);
  }
}

function buildCohesiveSelection(
  seedLunch: Recipe,
  seedBreakfast: Recipe,
  breakfasts: Recipe[],
  lunches: Recipe[],
  dinners: Recipe[],
  personas: number,
  activeStores: StoreId[],
  sobrantesSet: Set<string>,
  prevSet: Set<string>,
  prioritizedIds: Set<string>,
  rng: () => number,
  randomness: number,
  ingredientsById: Record<string, Ingredient>
): { desayunos: Recipe[]; almuerzos: Recipe[]; cenas: Recipe[] } {
  const needed = new Map<string, number>();
  const chosenDes: Recipe[] = [seedBreakfast];
  const chosenAlm: Recipe[] = [seedLunch];
  const chosenCen: Recipe[] = [];

  addRecipeToNeeded(seedLunch, needed, personas);
  addRecipeToNeeded(seedBreakfast, needed, personas);

  const pickNextByMarginalCost = (pool: Recipe[], alreadyChosen: Recipe[]): Recipe => {
    const usedIds = new Set(alreadyChosen.map((r) => r.id));
    const candidates = pool.filter((r) => !usedIds.has(r.id));
    const scored = candidates.map((r) => {
      const marginal = calculateMarginalBasketCost(
        r,
        needed,
        personas,
        activeStores,
        sobrantesSet,
        ingredientsById
      );
      const noveltyBonus = prevSet.has(r.id) ? 1400 : 0;
      const priorityMatchCount =
        prioritizedIds.size > 0
          ? r.ingredientes.filter((ing) => prioritizedIds.has(ing.ingrediente_id)).length
          : 0;
      const priorityDiscount = priorityMatchCount > 0 ? -9500 * Math.min(2, priorityMatchCount) : 0;
      const jitter = rng() * randomness;
      return { recipe: r, cost: marginal + noveltyBonus + priorityDiscount + jitter };
    });
    scored.sort((a, b) => a.cost - b.cost);
    const chosen = scored[0].recipe;
    addRecipeToNeeded(chosen, needed, personas);
    return chosen;
  };

  chosenCen.push(pickNextByMarginalCost(dinners, chosenCen));
  chosenAlm.push(pickNextByMarginalCost(lunches, chosenAlm));
  chosenDes.push(pickNextByMarginalCost(breakfasts, chosenDes));
  chosenCen.push(pickNextByMarginalCost(dinners, chosenCen));
  chosenAlm.push(pickNextByMarginalCost(lunches, chosenAlm));
  chosenDes.push(pickNextByMarginalCost(breakfasts, chosenDes));
  chosenCen.push(pickNextByMarginalCost(dinners, chosenCen));

  return { desayunos: chosenDes, almuerzos: chosenAlm, cenas: chosenCen };
}

/**
 * Motor inteligente local de Mercadillo:
 * Explora combinaciones cohesionadas de 9 comidas (3 días sin repetir platos),
 * maximiza el aprovechamiento de ingredientes compartidos, prioriza preferencias personalizadas
 * y respeta el presupuesto asignado.
 */
export function generateSmartBlockPlan(
  settings: UserSettings,
  seed: number = Date.now(),
  previousRecipeIds: string[] = [],
  catalog: Ingredient[] = INGREDIENTS_DATASET
): BlockPlan {
  const ingredientsById = buildIngredientMap(catalog);
  const activeStores = settings.tiendasActivas.length > 0 ? settings.tiendasActivas : STORE_LIST;
  const sobrantesSet = new Set(settings.sobrantesNevera);
  const blockBudget = calcularPresupuestoBloque(settings.presupuestoSemanal);
  const { prioritizedIds } = extractCustomPreferenceSets(settings);

  const breakfasts = getEligibleRecipes('desayuno', settings);
  const lunches = getEligibleRecipes('almuerzo', settings);
  const dinners = getEligibleRecipes('cena', settings);

  const rng = createRng(seed);
  const prevSet = new Set(previousRecipeIds);

  const state: {
    bestWithinBudget: { plan: BlockPlan; score: number } | null;
    lowestCostPlan: BlockPlan | null;
  } = {
    bestWithinBudget: null,
    lowestCostPlan: null,
  };

  const evaluateSelection = (
    selection: { desayunos: Recipe[]; almuerzos: Recipe[]; cenas: Recipe[] },
    bonus = 0
  ) => {
    const plan = buildPlanFromSelection(selection, settings, undefined, catalog);
    const allRecipes = [...selection.desayunos, ...selection.almuerzos, ...selection.cenas];
    const priorityDishesCount =
      prioritizedIds.size > 0
        ? allRecipes.filter((r) =>
            r.ingredientes.some((ing) => prioritizedIds.has(ing.ingrediente_id))
          ).length
        : 0;

    if (
      !state.lowestCostPlan ||
      plan.gasto_mercado_estimado < state.lowestCostPlan.gasto_mercado_estimado
    ) {
      state.lowestCostPlan = plan;
    }

    if (plan.gasto_mercado_estimado <= blockBudget) {
      const utilization = plan.gasto_mercado_estimado / blockBudget;
      const utilScore = utilization <= 0.98 ? utilization * 45 : 42;
      const ids = allRecipes.map((r) => r.id);
      const noveltyCount = ids.filter((id) => !prevSet.has(id)).length;
      const noveltyScore = noveltyCount * 4.2;
      const itemsToBuy = plan.lista_compras.filter((i) => !i.en_nevera).length;
      const compactnessScore = Math.max(0, 20 - itemsToBuy) * 1.2;
      const priorityScore = priorityDishesCount * 32;
      const score =
        utilScore + noveltyScore + compactnessScore + priorityScore + bonus + rng() * 5;

      if (!state.bestWithinBudget || score > state.bestWithinBudget.score) {
        state.bestWithinBudget = { plan, score };
      }
    }
  };

  if (
    settings.bloqueActual === 1 &&
    previousRecipeIds.length === 0 &&
    !settings.preferencias.vegetariano &&
    prioritizedIds.size === 0
  ) {
    const heroLunch = lunches.find((r) => r.id === 'alm_arroz_pollo_vegetales');
    const heroBreakfast = breakfasts.find((r) => r.id === 'des_huevos_pericos_arepa');
    if (heroLunch && heroBreakfast) {
      const cohesiveHero = buildCohesiveSelection(
        heroLunch,
        heroBreakfast,
        breakfasts,
        lunches,
        dinners,
        settings.personas,
        activeStores,
        sobrantesSet,
        prevSet,
        prioritizedIds,
        rng,
        0,
        ingredientsById
      );
      evaluateSelection(cohesiveHero, 25);
    }
  }

  for (const seedLunch of lunches) {
    for (const seedBreakfast of breakfasts.slice(0, 5)) {
      const sel = buildCohesiveSelection(
        seedLunch,
        seedBreakfast,
        breakfasts,
        lunches,
        dinners,
        settings.personas,
        activeStores,
        sobrantesSet,
        prevSet,
        prioritizedIds,
        rng,
        0,
        ingredientsById
      );
      evaluateSelection(sel);
    }
  }

  for (let i = 0; i < 45; i++) {
    const seedLunch = lunches[Math.floor(rng() * lunches.length)];
    const seedBreakfast = breakfasts[Math.floor(rng() * breakfasts.length)];
    const sel = buildCohesiveSelection(
      seedLunch,
      seedBreakfast,
      breakfasts,
      lunches,
      dinners,
      settings.personas,
      activeStores,
      sobrantesSet,
      prevSet,
      prioritizedIds,
      rng,
      i < 25 ? 2200 : 5500,
      ingredientsById
    );
    evaluateSelection(sel);
  }

  return state.bestWithinBudget ? state.bestWithinBudget.plan : state.lowestCostPlan!;
}

/**
 * Reemplaza una única comida dentro del bloque actual por una receta específica elegida por el usuario.
 */
export function replaceMealWithRecipe(
  currentPlan: BlockPlan,
  diaIndex: number,
  tipo: MealType,
  recipeId: string,
  settings: UserSettings,
  catalog: Ingredient[] = INGREDIENTS_DATASET
): BlockPlan {
  const targetRecipe = RECIPES_BY_ID[recipeId];
  if (!targetRecipe || targetRecipe.tipo !== tipo) return currentPlan;

  const desayunos = currentPlan.dias.map((d) => d.desayuno.receta);
  const almuerzos = currentPlan.dias.map((d) => d.almuerzo.receta);
  const cenas = currentPlan.dias.map((d) => d.cena.receta);

  if (tipo === 'desayuno') desayunos[diaIndex] = targetRecipe;
  if (tipo === 'almuerzo') almuerzos[diaIndex] = targetRecipe;
  if (tipo === 'cena') cenas[diaIndex] = targetRecipe;

  return buildPlanFromSelection(
    { desayunos, almuerzos, cenas },
    settings,
    currentPlan.id,
    catalog
  );
}

/**
 * Reemplaza una única comida dentro del bloque actual manteniendo el resto del plan.
 * Si se pasan preferredRecipeIds, elige dentro de esas opciones filtradas por proteína/ingrediente.
 */
export function swapMealInBlock(
  currentPlan: BlockPlan,
  diaIndex: number,
  tipo: MealType,
  settings: UserSettings,
  catalog: Ingredient[] = INGREDIENTS_DATASET,
  preferredRecipeIds?: string[]
): BlockPlan {
  const currentRecipeId =
    tipo === 'desayuno'
      ? currentPlan.dias[diaIndex]?.desayuno.receta.id
      : tipo === 'almuerzo'
        ? currentPlan.dias[diaIndex]?.almuerzo.receta.id
        : currentPlan.dias[diaIndex]?.cena.receta.id;

  const usedIds = new Set(
    currentPlan.dias.map((d) =>
      tipo === 'desayuno'
        ? d.desayuno.receta.id
        : tipo === 'almuerzo'
          ? d.almuerzo.receta.id
          : d.cena.receta.id
    )
  );

  let alternatives: Recipe[];
  if (preferredRecipeIds && preferredRecipeIds.length > 0) {
    const preferred = preferredRecipeIds
      .map((id) => RECIPES_BY_ID[id])
      .filter((r): r is Recipe => Boolean(r && r.tipo === tipo && r.id !== currentRecipeId));
    const unusedPreferred = preferred.filter((r) => !usedIds.has(r.id));
    alternatives = unusedPreferred.length > 0 ? unusedPreferred : preferred;
  } else {
    const pool = getEligibleRecipes(tipo, settings);
    alternatives = pool.filter((r) => !usedIds.has(r.id));
  }

  if (alternatives.length === 0) return currentPlan;

  const desayunos = currentPlan.dias.map((d) => d.desayuno.receta);
  const almuerzos = currentPlan.dias.map((d) => d.almuerzo.receta);
  const cenas = currentPlan.dias.map((d) => d.cena.receta);

  let chosen: Recipe | null = null;
  let bestCandidatePlan: BlockPlan | null = null;

  for (const alt of alternatives) {
    const nextDes = [...desayunos];
    const nextAlm = [...almuerzos];
    const nextCen = [...cenas];
    if (tipo === 'desayuno') nextDes[diaIndex] = alt;
    if (tipo === 'almuerzo') nextAlm[diaIndex] = alt;
    if (tipo === 'cena') nextCen[diaIndex] = alt;

    const candidate = buildPlanFromSelection(
      { desayunos: nextDes, almuerzos: nextAlm, cenas: nextCen },
      settings,
      currentPlan.id,
      catalog
    );

    if (candidate.dentro_presupuesto) {
      chosen = alt;
      bestCandidatePlan = candidate;
      break;
    }
    if (
      !bestCandidatePlan ||
      candidate.gasto_mercado_estimado < bestCandidatePlan.gasto_mercado_estimado
    ) {
      chosen = alt;
      bestCandidatePlan = candidate;
    }
  }

  return chosen && bestCandidatePlan ? bestCandidatePlan : currentPlan;
}

/**
 * Sugiere ingredientes típicos que suelen quedar en la nevera después de un bloque de 3 días.
 */
export function getSuggestedLeftoverIngredients(
  plan: BlockPlan,
  catalog: Ingredient[] = INGREDIENTS_DATASET
): Ingredient[] {
  const ingredientsById = buildIngredientMap(catalog);
  const fromPlan = plan.lista_compras
    .filter((item) => {
      const ing = ingredientsById[item.ingrediente_id];
      if (!ing) return false;
      const storePrice = getStorePriceOrFallback(ing, item.tienda_recomendada);
      const boughtTotal =
        item.paquetes_a_comprar * Math.max(1, storePrice?.cantidad_base ?? 1);
      const leftoverRatio = (boughtTotal - item.cantidad_necesaria) / Math.max(1, boughtTotal);
      return leftoverRatio >= 0.2 || ing.categoria === 'Despensa' || ing.categoria === 'Granos';
    })
    .map((item) => ingredientsById[item.ingrediente_id])
    .filter(Boolean);

  if (fromPlan.length > 0) return fromPlan;
  return catalog.slice(0, 12);
}
