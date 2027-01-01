import { INGREDIENTS_DATASET, STORE_LIST } from '../data/ingredients';
import { RECIPES_CATALOG } from '../data/recipes';
import { generateSmartBlockPlan } from '../engine/planner';
import {
  BlockPlan,
  CategoryId,
  Ingredient,
  StoreId,
  StorePrice,
  UnitBase,
  UserSettings,
} from '../types/mercadillo';

export const EXTERNAL_PRICES_URL =
  'https://raw.githubusercontent.com/Gregorir1/mercadillo-precios/main/precios_base.json';

const REMOTE_PRICES_CACHE_KEY = 'mercadillo_remote_prices_cache_v1';

export interface ExternalStorePriceRaw {
  presentacion: number;
  precio_regular: number;
  precio_oferta: number | null;
  precio_por_unidad?: number;
  marca?: string;
  producto?: string;
}

export interface ExternalIngredientRaw {
  id: string;
  nombre?: string;
  categoria?: string;
  unidad_base?: string;
  precios?: Partial<Record<StoreId, ExternalStorePriceRaw>>;
}

export interface ExternalPricesPayload {
  ultima_actualizacion: string;
  moneda?: string;
  tiendas?: string[];
  ingredientes: ExternalIngredientRaw[];
}

export interface MergedCatalogResult {
  ingredients: Ingredient[];
  ultimaActualizacion: string | null;
  source: 'remote' | 'cache' | 'local';
}

/**
 * Mapeo de IDs del JSON externo hacia los IDs internos usados por nuestras recetas.
 */
const EXTERNAL_ID_ALIASES: Record<string, string> = {
  jamon_pollo: 'jamon',
  tilapia_filete: 'tilapia',
  pasta_spaghetti: 'pasta',
  papa_pastusa: 'papa',
  arepa_blanca: 'arepa',
  frijol_cargamanto: 'frijoles',
  arveja_seca: 'arveja',
  avena_hojuelas: 'avena',
  sal_refinada: 'sal',
};

const EXTERNAL_CATEGORY_MAP: Record<string, CategoryId> = {
  proteinas: 'Proteínas',
  carbohidratos: 'Carbohidratos',
  granos: 'Granos',
  verduras: 'Verduras',
  frutas: 'Frutas',
  lacteos: 'Lácteos',
  despensa: 'Despensa',
};

function resolveLocalIngredientId(externalId: string): string {
  return EXTERNAL_ID_ALIASES[externalId] ?? externalId;
}

function mapExternalCategory(rawCategory?: string): CategoryId {
  const clean = (rawCategory ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
  return EXTERNAL_CATEGORY_MAP[clean] ?? 'Despensa';
}

function mapExternalUnit(rawUnit?: string): UnitBase {
  const clean = (rawUnit ?? '').trim().toLowerCase();
  if (clean === 'ml') return 'ml';
  if (clean === 'unidad' || clean === 'und') return 'unidad';
  return 'g';
}

function formatPresentationLabel(
  cantidadBase: number,
  localUnit: UnitBase,
  rawPresentation: number,
  rawUnit?: string,
  producto?: string
): string {
  if (localUnit === 'unidad') {
    const prodLower = (producto ?? '').toLowerCase();
    if (/\b1\s*und\b/.test(prodLower)) return '1 unidad';
    return cantidadBase === 1 ? '1 unidad' : `${cantidadBase} unidades`;
  }
  if (localUnit === 'g') {
    return `${rawPresentation > 0 ? Math.round(rawPresentation) : cantidadBase} g`;
  }
  if (localUnit === 'ml') {
    return `${rawPresentation > 0 ? Math.round(rawPresentation) : cantidadBase} ml`;
  }
  return `${rawPresentation} ${rawUnit ?? localUnit}`;
}

/**
 * Normaliza la cantidad base cuando el JSON externo reporta gramos pero el ingrediente
 * local se mide por unidad (ej. arepas, plátano, pan tajado, banano, limón, ajo),
 * o viceversa (ej. lechuga).
 */
function normalizeBaseQuantity(
  localIng: Ingredient,
  rawEntry: ExternalStorePriceRaw,
  rawUnit?: string
): number {
  const pres = Number(rawEntry.presentacion);
  if (!Number.isFinite(pres) || pres <= 0) {
    const fallbackStorePrice =
      localIng.precios.carulla ?? Object.values(localIng.precios)[0];
    return fallbackStorePrice?.cantidad_base ?? 1;
  }

  const prodLower = (rawEntry.producto ?? '').toLowerCase();

  // Caso especial: productos vendidos literalmente como "1 und" en Carulla
  if (localIng.unidad_base === 'unidad' && /\b1\s*und\b/.test(prodLower)) {
    return 1;
  }

  if (localIng.unidad_base === 'unidad') {
    if (rawUnit === 'unidad' && pres <= 60) {
      return Math.max(1, Math.round(pres));
    }
    // Conversión aproximada desde gramos a unidades para recetas por unidad
    const gramsPerUnit: Record<string, number> = {
      arepa: 90,
      platano_maduro: 250,
      pan_tajado: 28,
      banano: 120,
      limon: 95,
      ajo: 10,
      huevos_aa: 60,
    };
    const divisor = gramsPerUnit[localIng.id];
    if (divisor && pres > 40) {
      return Math.max(1, Math.round(pres / divisor));
    }
    return Math.max(1, Math.round(pres));
  }

  if (localIng.unidad_base === 'g' && rawUnit === 'unidad' && pres <= 10) {
    // Ej. lechuga batavia 1 und ≈ 300 g
    return Math.round(pres * 300);
  }

  return Math.max(1, Math.round(pres));
}

function normalizeBrand(rawBrand?: string, fallbackBrand?: string): string {
  const cleaned = (rawBrand ?? '').trim();
  if (
    !cleaned ||
    cleaned.toUpperCase() === 'SM' ||
    cleaned.toUpperCase() === 'SMN' ||
    cleaned.toLowerCase() === 'sin marca'
  ) {
    return fallbackBrand ?? 'Marca propia';
  }
  return cleaned
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function normalizeExternalStorePricesMap(
  rawPrecios?: Partial<Record<StoreId, ExternalStorePriceRaw>>
): Partial<Record<StoreId, ExternalStorePriceRaw>> {
  const normalized: Partial<Record<StoreId, ExternalStorePriceRaw>> = {};
  if (!rawPrecios) return normalized;

  for (const [rawKey, val] of Object.entries(rawPrecios)) {
    if (!val) continue;
    const cleanKey = rawKey
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') as StoreId;
    if (STORE_LIST.includes(cleanKey)) {
      normalized[cleanKey] = val;
    }
  }
  return normalized;
}

function buildStorePriceFromRaw(
  extStore: ExternalStorePriceRaw,
  unitBase: UnitBase,
  cantidadBase: number,
  rawUnit?: string,
  fallbackBrand?: string
): StorePrice | null {
  const reg = Number(extStore.precio_regular);
  if (!Number.isFinite(reg) || reg <= 0) return null;

  const rawOffer =
    extStore.precio_oferta !== null && extStore.precio_oferta !== undefined
      ? Number(extStore.precio_oferta)
      : null;
  const validOffer =
    rawOffer !== null && Number.isFinite(rawOffer) && rawOffer > 0 && rawOffer < reg
      ? Math.round(rawOffer)
      : null;

  const presentacion = formatPresentationLabel(
    cantidadBase,
    unitBase,
    Number(extStore.presentacion),
    rawUnit,
    extStore.producto
  );

  return {
    presentacion,
    cantidad_base: cantidadBase,
    precio_regular: Math.round(reg),
    precio_oferta: validOffer,
    marca: normalizeBrand(extStore.marca, fallbackBrand),
  };
}

/**
 * Convierte un ingrediente nuevo que viene en el JSON externo (los 50 adicionales
 * sobre los 35 base) en un Ingredient completo con sus precios reales de tienda.
 */
function buildExternalOnlyIngredient(ext: ExternalIngredientRaw): Ingredient | null {
  if (!ext.id || !ext.precios) return null;

  const normalizedExternalPrices = normalizeExternalStorePricesMap(ext.precios);
  const unitBase = mapExternalUnit(ext.unidad_base);
  const categoria = mapExternalCategory(ext.categoria);
  const precios: Partial<Record<StoreId, StorePrice>> = {};

  STORE_LIST.forEach((storeId) => {
    const extStore = normalizedExternalPrices[storeId];
    if (!extStore) return;

    const rawPres = Number(extStore.presentacion);
    const cantidadBase =
      Number.isFinite(rawPres) && rawPres > 0 ? Math.max(1, Math.round(rawPres)) : 1;

    const built = buildStorePriceFromRaw(
      extStore,
      unitBase,
      cantidadBase,
      ext.unidad_base,
      'Marca propia'
    );
    if (built) {
      precios[storeId] = built;
    }
  });

  if (Object.keys(precios).length === 0) return null;

  const idLower = ext.id.toLowerCase();
  const contieneCerdo =
    idLower.includes('cerdo') || idLower.includes('tocino') || idLower.includes('chuleta');
  const esVegetariano =
    categoria !== 'Proteínas' || idLower.includes('huevo') || idLower.includes('queso');

  return {
    id: ext.id,
    nombre: (ext.nombre ?? ext.id).trim(),
    categoria,
    unidad_base: unitBase,
    es_vegetariano: esVegetariano,
    contiene_cerdo: contieneCerdo,
    origen: 'externo',
    precios,
  };
}

/**
 * Fusiona los precios reales del JSON externo (Carulla, Jumbo, Olímpica, Makro)
 * sobre el dataset local de 35 ingredientes y agrega todos los ingredientes adicionales
 * del JSON externo (85 en total). Nunca deja un precio en $0.
 */
export function mergeExternalPrices(
  payload: ExternalPricesPayload | null,
  source: 'remote' | 'cache' | 'local'
): MergedCatalogResult {
  if (!payload || !Array.isArray(payload.ingredientes)) {
    return {
      ingredients: INGREDIENTS_DATASET,
      ultimaActualizacion: null,
      source: 'local',
    };
  }

  const externalByLocalId = new Map<string, ExternalIngredientRaw>();
  for (const extItem of payload.ingredientes) {
    if (!extItem?.id) continue;
    const localId = resolveLocalIngredientId(extItem.id);
    externalByLocalId.set(localId, extItem);
  }

  const handledLocalIds = new Set<string>();

  const mergedLocalIngredients: Ingredient[] = INGREDIENTS_DATASET.map((localIng) => {
    handledLocalIds.add(localIng.id);
    const ext = externalByLocalId.get(localIng.id);
    if (!ext || !ext.precios) return localIng;

    const nextPrecios: Partial<Record<StoreId, StorePrice>> = { ...localIng.precios };
    const normalizedExternalPrices = normalizeExternalStorePricesMap(ext.precios);

    STORE_LIST.forEach((storeId) => {
      const extStore = normalizedExternalPrices[storeId];
      if (!extStore) return;

      const cantidadBase = normalizeBaseQuantity(localIng, extStore, ext.unidad_base);
      const built = buildStorePriceFromRaw(
        extStore,
        localIng.unidad_base,
        cantidadBase,
        ext.unidad_base,
        localIng.precios[storeId]?.marca
      );
      if (built) {
        nextPrecios[storeId] = built;
      }
    });

    return {
      ...localIng,
      origen: 'local',
      precios: nextPrecios,
    };
  });

  // Incorporar los demás ingredientes del JSON externo (ej. salmón, aguacate hass, café molido, fresas...)
  const additionalExternalIngredients: Ingredient[] = [];
  for (const extItem of payload.ingredientes) {
    if (!extItem?.id) continue;
    const resolvedId = resolveLocalIngredientId(extItem.id);
    if (handledLocalIds.has(resolvedId)) continue;
    handledLocalIds.add(resolvedId);

    const builtExternal = buildExternalOnlyIngredient(extItem);
    if (builtExternal) {
      additionalExternalIngredients.push(builtExternal);
    }
  }

  return {
    ingredients: [...mergedLocalIngredients, ...additionalExternalIngredients],
    ultimaActualizacion: payload.ultima_actualizacion ?? null,
    source,
  };
}

export function loadCachedExternalPrices(): MergedCatalogResult {
  try {
    const raw = window.localStorage.getItem(REMOTE_PRICES_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ExternalPricesPayload;
      if (parsed && Array.isArray(parsed.ingredientes) && parsed.ingredientes.length > 0) {
        return mergeExternalPrices(parsed, 'cache');
      }
    }
  } catch {
    // Fallback al dataset local si localStorage falla
  }
  return {
    ingredients: INGREDIENTS_DATASET,
    ultimaActualizacion: null,
    source: 'local',
  };
}

export async function fetchDailyExternalPrices(
  url: string = EXTERNAL_PRICES_URL
): Promise<MergedCatalogResult> {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(`Error al consultar precios externos (${response.status})`);
  }
  const payload = (await response.json()) as ExternalPricesPayload;
  if (!payload || !Array.isArray(payload.ingredientes) || payload.ingredientes.length === 0) {
    throw new Error('Formato inválido en el JSON de precios externos');
  }

  try {
    window.localStorage.setItem(REMOTE_PRICES_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignorar si la cuota de almacenamiento está llena
  }

  return mergeExternalPrices(payload, 'remote');
}

export interface MercadilloDataProvider {
  source: 'local' | 'remote-json' | 'gemini-hybrid';
  getIngredients: () => Promise<Ingredient[]>;
  getRecipes: () => Promise<typeof RECIPES_CATALOG>;
  generateBlock: (
    settings: UserSettings,
    seed?: number,
    previousIds?: string[],
    ingredients?: Ingredient[]
  ) => Promise<BlockPlan>;
}

export const localDataProvider: MercadilloDataProvider = {
  source: 'remote-json',
  async getIngredients() {
    try {
      const result = await fetchDailyExternalPrices();
      return result.ingredients;
    } catch {
      return loadCachedExternalPrices().ingredients;
    }
  },
  async getRecipes() {
    return RECIPES_CATALOG;
  },
  async generateBlock(settings, seed, previousIds, ingredients) {
    return generateSmartBlockPlan(settings, seed, previousIds, ingredients);
  },
};
