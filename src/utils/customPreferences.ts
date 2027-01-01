import { INGREDIENTS_DATASET } from '../data/ingredients';
import { RECIPES_CATALOG } from '../data/recipes';
import { CustomPreference, Ingredient } from '../types/mercadillo';

function normalizeText(raw: string): string {
  return raw
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const RECIPE_INGREDIENT_IDS = new Set<string>(
  RECIPES_CATALOG.flatMap((recipe) => recipe.ingredientes.map((i) => i.ingrediente_id))
);

/**
 * Indica si al menos uno de los ingredientes relacionados con la preferencia
 * participa en las recetas del menú (true) o si es un producto de catálogo que
 * se agrega directamente a Mi Mercado (false).
 */
export function hasRecipeIngredientMatch(ingredientIds: string[]): boolean {
  return ingredientIds.some((id) => RECIPE_INGREDIENT_IDS.has(id));
}

const NEGATION_PATTERNS: RegExp[] = [
  /\bno\s+me\s+gusta\b/,
  /\bno\s+me\s+gustan\b/,
  /\bno\s+como\b/,
  /\bno\s+quiero\b/,
  /\bno\s+incluir\b/,
  /\bno\s+consumo\b/,
  /\bsin\b/,
  /\bevitar\b/,
  /\bevito\b/,
  /\balergi[ac]/,
  /\bintoleran/,
  /\bnada\s+de\b/,
  /\bquitar\b/,
  /\bmenos\b/,
  /\bexcluir\b/,
];

/**
 * Productos compuestos específicos que NO están en los 85 ingredientes del JSON
 * y no deben hacer falso positivo contra palabras genéricas ("leche", "pan", "aceite", "queso", etc.).
 */
const NON_CATALOG_COMPOUNDS: RegExp[] = [
  /\bleche\s+de\s+(almendra|almendras|coco|soya|soja|avena|arroz)\b/,
  /\bpan\s+(integral|frances|de\s+bono|artesanal|de\s+yuca|alinado|dulce|blando|pita|arabe|masa\s+madre)\b/,
  /\baceite\s+de\s+(coco|aguacate|ajonjoli|sesamo|girasol\s+organico)\b/,
  /\bqueso\s+(parmesano|cheddar|azul|brie|camembert|crema|cotija|feta|manchego|gouda|provolone|ricotta)\b/,
  /\bsalsa\s+(de\s+soya|soya|bbq|barbecue|teriyaki|inglesa|picante|pesto|rosada|tartara)\b/,
  /\bvinagre\s+(balsamico|de\s+manzana|de\s+arroz)\b/,
  /\bmantequilla\s+de\s+(mani|almendra|almendras|cacahuate|marañon|maranon)\b/,
  /\bharina\s+de\s+(trigo|almendra|almendras|avena|coco|garbanzo)\b/,
  /\byogur(?:t)?\s+griego\b/,
  /\bchocolate\s+(amargo|blanco|en\s+barra|de\s+leche)\b/,
];

interface KeywordRule {
  keywords: string[];
  ids: string[];
  porkFlag?: boolean;
  /** Si coincide, evitar que reglas más genéricas sobrescriban/agreguen (ej. "arroz integral" vs "arroz") */
  blockGenericTokens?: string[];
}

/**
 * Reglas específicas ordenadas de más específicas a más generales para cubrir los 85 ingredientes
 * del catálogo externo y sus sinónimos cotidianos en Colombia.
 */
const SPECIFIC_KEYWORD_RULES: KeywordRule[] = [
  // Multi-palabra / cortes específicos (primero para evitar colisión con genéricos)
  { keywords: ['arroz integral'], ids: ['arroz_integral'], blockGenericTokens: ['arroz'] },
  {
    keywords: ['pasta de tomate'],
    ids: ['pasta_tomate'],
    blockGenericTokens: ['pasta', 'tomate'],
  },
  {
    keywords: ['salsa de tomate', 'ketchup'],
    ids: ['salsa_tomate'],
    blockGenericTokens: ['tomate'],
  },
  {
    keywords: ['pasta corta', 'tornillos', 'penne', 'macarrones', 'coditos'],
    ids: ['pasta_corta'],
    blockGenericTokens: ['pasta'],
  },
  {
    keywords: ['papa criolla', 'papas criollas', 'criollas'],
    ids: ['papa_criolla'],
    blockGenericTokens: ['papa'],
  },
  {
    keywords: ['platano verde', 'platanos verdes', 'patacon', 'patacones'],
    ids: ['platano_verde'],
    blockGenericTokens: ['platano'],
  },
  {
    keywords: ['platano maduro', 'platanos maduros', 'tajada', 'tajadas'],
    ids: ['platano_maduro'],
    blockGenericTokens: ['platano'],
  },
  {
    keywords: ['frijol negro', 'frijoles negros', 'caraota', 'caraotas'],
    ids: ['frijol_caraota'],
    blockGenericTokens: ['frijol'],
  },
  {
    keywords: ['frijol cargamanto', 'frijoles cargamanto', 'cargamanto'],
    ids: ['frijoles'],
    blockGenericTokens: ['frijol'],
  },
  {
    keywords: ['cebolla roja', 'cebolla morada', 'cebolla cabezona roja'],
    ids: ['cebolla_roja'],
    blockGenericTokens: ['cebolla'],
  },
  {
    keywords: ['cebolla larga', 'cebollin', 'cebolla junca'],
    ids: ['cebolla_larga'],
    blockGenericTokens: ['cebolla'],
  },
  {
    keywords: ['cebolla cabezona blanca', 'cebolla cabezona', 'cebolla blanca'],
    ids: ['cebolla_cabezona'],
    blockGenericTokens: ['cebolla'],
  },
  {
    keywords: ['crema de leche'],
    ids: ['crema_leche'],
    blockGenericTokens: ['leche'],
  },
  {
    keywords: ['leche deslactosada', 'deslactosada'],
    ids: ['leche_deslactosada'],
    blockGenericTokens: ['leche'],
  },
  {
    keywords: ['queso doble crema', 'doble crema'],
    ids: ['queso_doble_crema'],
    blockGenericTokens: ['queso'],
  },
  {
    keywords: ['queso mozzarella', 'mozzarella', 'mozarela'],
    ids: ['queso_mozzarella'],
    blockGenericTokens: ['queso'],
  },
  {
    keywords: ['queso campesino', 'campesino'],
    ids: ['queso_campesino'],
    blockGenericTokens: ['queso'],
  },
  {
    keywords: ['aceite de oliva', 'aceite oliva', 'oliva'],
    ids: ['aceite_oliva'],
    blockGenericTokens: ['aceite'],
  },
  {
    keywords: ['harina de maiz', 'harina pan', 'promasa', 'masarepa'],
    ids: ['harina_maiz'],
    blockGenericTokens: ['maiz'],
  },
  {
    keywords: ['maiz tierno', 'maicitos', 'maiz dulce', 'maiz en lata'],
    ids: ['maiz_tierno'],
    blockGenericTokens: ['maiz'],
  },
  {
    keywords: ['lomo de cerdo'],
    ids: ['lomo_cerdo'],
    porkFlag: true,
    blockGenericTokens: ['cerdo', 'lomo'],
  },
  {
    keywords: ['chuleta de cerdo', 'chuleta', 'chuletas'],
    ids: ['chuleta_cerdo'],
    porkFlag: true,
    blockGenericTokens: ['cerdo'],
  },
  {
    keywords: ['lomo de res', 'chatas', 'chata', 'bistec', 'lomo'],
    ids: ['lomo_res'],
    blockGenericTokens: ['carne', 'res'],
  },
  {
    keywords: ['sobrebarriga'],
    ids: ['sobrebarriga'],
    blockGenericTokens: ['carne', 'res'],
  },
  {
    keywords: ['carne molida', 'molida', 'bolonesa'],
    ids: ['carne_molida'],
    blockGenericTokens: ['carne', 'res'],
  },
  {
    keywords: ['muslo', 'muslos', 'pernil', 'perniles', 'contramuslo', 'contramuslos'],
    ids: ['muslos_pollo'],
    blockGenericTokens: ['pollo'],
  },
  {
    keywords: ['ala de pollo', 'alas de pollo', 'alas', 'alitas'],
    ids: ['alas_pollo'],
    blockGenericTokens: ['pollo'],
  },
  {
    keywords: ['pechuga de pollo', 'pechuga', 'pechugas'],
    ids: ['pechuga_pollo'],
    blockGenericTokens: ['pollo'],
  },

  // Pescados y mariscos específicos
  { keywords: ['salmon', 'filete de salmon'], ids: ['salmon_filete'] },
  { keywords: ['trucha', 'trucha arcoiris'], ids: ['trucha_filete'] },
  { keywords: ['robalo', 'filete de robalo'], ids: ['robalo_filete'] },
  { keywords: ['camaron', 'camarones', 'langostino', 'langostinos'], ids: ['camaron'] },
  { keywords: ['sardina', 'sardinas'], ids: ['sardinas_lata'] },
  { keywords: ['tilapia', 'filete de tilapia', 'mojarra'], ids: ['tilapia'] },
  { keywords: ['atun'], ids: ['atun_lata'] },

  // Proteínas genéricas / específicas
  { keywords: ['pollo'], ids: ['pechuga_pollo'] },
  { keywords: ['carne de res', 'carne', 'res'], ids: ['carne_molida'] },
  { keywords: ['jamon', 'embutido', 'embutidos'], ids: ['jamon'], porkFlag: true },
  { keywords: ['cerdo', 'puerco', 'cochino'], ids: ['jamon', 'lomo_cerdo', 'chuleta_cerdo'], porkFlag: true },
  { keywords: ['huevo', 'huevos', 'pericos'], ids: ['huevos_aa'] },

  // Carbohidratos y granos
  { keywords: ['arroz blanco', 'arroz'], ids: ['arroz_blanco'] },
  { keywords: ['spaghetti', 'espagueti', 'pasta', 'pastas'], ids: ['pasta'] },
  { keywords: ['papa pastusa', 'papa', 'papas'], ids: ['papa'] },
  { keywords: ['yuca'], ids: ['yuca'] },
  { keywords: ['platano', 'platanos'], ids: ['platano_maduro'] },
  { keywords: ['arepa', 'arepas'], ids: ['arepa'] },
  { keywords: ['pan tajado', 'pan blanco', 'sandwich', 'tostada', 'tostadas'], ids: ['pan_tajado'] },
  { keywords: ['lenteja', 'lentejas'], ids: ['lentejas'] },
  { keywords: ['frijol', 'frijoles'], ids: ['frijoles'] },
  { keywords: ['garbanzo', 'garbanzos'], ids: ['garbanzos'] },
  { keywords: ['arveja', 'arvejas'], ids: ['arveja'] },
  { keywords: ['avena', 'avena en hojuelas'], ids: ['avena'] },

  // Verduras
  { keywords: ['aguacate hass', 'aguacate', 'aguacates'], ids: ['aguacate_hass'] },
  { keywords: ['espinaca', 'espinacas'], ids: ['espinaca'] },
  { keywords: ['brocoli'], ids: ['brocoli'] },
  { keywords: ['coliflor'], ids: ['coliflor'] },
  { keywords: ['pepino', 'pepino cohombro', 'cohombro'], ids: ['pepino'] },
  { keywords: ['calabacin', 'zucchini', 'zuccini'], ids: ['calabacin'] },
  { keywords: ['habichuela', 'habichuelas'], ids: ['habichuela'] },
  { keywords: ['ahuyama', 'auyama', 'zapallo'], ids: ['ahuyama'] },
  { keywords: ['champinon', 'champinones', 'hongos'], ids: ['champinones'] },
  { keywords: ['tomate chonto', 'tomate', 'tomates', 'hogao'], ids: ['tomate_chonto'] },
  { keywords: ['cebolla', 'cebollas'], ids: ['cebolla_cabezona'] },
  { keywords: ['zanahoria', 'zanahorias'], ids: ['zanahoria'] },
  { keywords: ['ajo', 'ajos'], ids: ['ajo'] },
  { keywords: ['pimenton', 'pimentones'], ids: ['pimenton'] },
  { keywords: ['cilantro'], ids: ['cilantro'] },
  { keywords: ['lechuga', 'lechuga batavia'], ids: ['lechuga'] },

  // Frutas
  { keywords: ['banano', 'bananos', 'banana'], ids: ['banano'] },
  { keywords: ['limon', 'limones', 'limon tahiti'], ids: ['limon'] },
  { keywords: ['papaya'], ids: ['papaya'] },
  { keywords: ['mango', 'mangos', 'mango tommy'], ids: ['mango_tommy'] },
  { keywords: ['pina', 'pinas'], ids: ['pina'] },
  { keywords: ['fresa', 'fresas'], ids: ['fresas'] },
  { keywords: ['manzana', 'manzanas', 'manzana roja'], ids: ['manzana_roja'] },
  { keywords: ['naranja', 'naranjas'], ids: ['naranja'] },
  { keywords: ['maracuya'], ids: ['maracuya'] },
  { keywords: ['lulo', 'lulos'], ids: ['lulo'] },
  { keywords: ['mora', 'moras'], ids: ['mora'] },

  // Lácteos
  { keywords: ['suero costeno', 'suero'], ids: ['suero_costeno'] },
  { keywords: ['leche entera', 'leche'], ids: ['leche_entera'] },
  { keywords: ['queso', 'quesos'], ids: ['queso_campesino'] },
  { keywords: ['yogur', 'yogurt', 'yogur natural'], ids: ['yogur_natural'] },
  { keywords: ['mantequilla'], ids: ['mantequilla'] },

  // Despensa
  { keywords: ['cafe molido', 'cafe', 'tinto'], ids: ['cafe_molido'] },
  { keywords: ['chocolate de mesa', 'chocolate'], ids: ['chocolate_mesa'] },
  { keywords: ['mayonesa'], ids: ['mayonesa'] },
  { keywords: ['vinagre blanco', 'vinagre'], ids: ['vinagre_blanco'] },
  { keywords: ['azucar', 'azucar blanca', 'azucar morena'], ids: ['azucar'] },
  { keywords: ['panela', 'aguapanela'], ids: ['panela'] },
  { keywords: ['aceite vegetal', 'aceite'], ids: ['aceite_vegetal'] },
  { keywords: ['sal refinada'], ids: ['sal'] },
];

/**
 * Categorías amplias: priorizan recetas del menú que contengan esos ingredientes
 * sin inyectar paquetes individuales aleatorios a Mi Mercado.
 */
const CATEGORY_KEYWORD_RULES: Array<{ keywords: string[]; ids: string[]; porkFlag?: boolean }> = [
  {
    keywords: ['pescado', 'pescados', 'pez'],
    ids: ['tilapia', 'atun_lata', 'salmon_filete', 'trucha_filete', 'robalo_filete', 'sardinas_lata'],
  },
  {
    keywords: ['marisco', 'mariscos', 'frutos del mar'],
    ids: ['camaron', 'tilapia', 'atun_lata'],
  },
  {
    keywords: ['aves'],
    ids: ['pechuga_pollo', 'muslos_pollo', 'alas_pollo'],
  },
  {
    keywords: ['grano', 'granos', 'legumbre', 'legumbres'],
    ids: ['lentejas', 'frijoles', 'frijol_caraota', 'garbanzos', 'arveja'],
  },
  {
    keywords: ['lacteo', 'lacteos'],
    ids: [
      'queso_campesino',
      'queso_doble_crema',
      'queso_mozzarella',
      'leche_entera',
      'leche_deslactosada',
      'yogur_natural',
      'mantequilla',
      'crema_leche',
      'suero_costeno',
    ],
  },
  {
    keywords: ['fruta', 'frutas'],
    ids: [
      'banano',
      'papaya',
      'limon',
      'mango_tommy',
      'pina',
      'fresas',
      'manzana_roja',
      'naranja',
      'maracuya',
      'lulo',
      'mora',
    ],
  },
  {
    keywords: ['verdura', 'verduras', 'vegetal', 'vegetales', 'ensalada', 'ensaladas'],
    ids: [
      'tomate_chonto',
      'lechuga',
      'zanahoria',
      'pimenton',
      'cebolla_larga',
      'cebolla_cabezona',
      'cebolla_roja',
      'cilantro',
      'espinaca',
      'brocoli',
      'coliflor',
      'pepino',
      'calabacin',
      'habichuela',
      'ahuyama',
      'champinones',
      'aguacate_hass',
    ],
  },
];

function containsKeyword(normalizedText: string, keyword: string): boolean {
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(`(?:^|\\b)${escaped}(?:\\b|$)`).test(normalizedText);
}

function cleanExtraDisplayName(raw: string): string {
  const stripped = raw
    .trim()
    .replace(
      /^(incluir|agregar|anadir|añadir|comprar|sumar|poner|quiero|necesito|traer|priorizar|mas|más|con)\s+/i,
      ''
    )
    .replace(/^(un|una|unos|unas|el|la|los|las)\s+/i, '')
    .trim();

  const target = stripped || raw.trim();
  return target.charAt(0).toUpperCase() + target.slice(1);
}

function stripActionPrefix(normalizedText: string): string {
  return normalizedText
    .replace(
      /^(incluir|agregar|anadir|comprar|sumar|poner|quiero|necesito|traer|priorizar|mas|con)\s+/,
      ''
    )
    .replace(/^(un|una|unos|unas|el|la|los|las)\s+/, '')
    .trim();
}

/**
 * Coincidencia dinámica contra los nombres de TODOS los ingredientes presentes en el catálogo
 * (cubre automáticamente los 85 ingredientes actuales y cualquier ingrediente futuro que se agregue al JSON).
 */
function findDirectCatalogMatches(normPhrase: string, catalog: Ingredient[]): string[] {
  const core = stripActionPrefix(normPhrase);
  const exactMatches: string[] = [];

  for (const ing of catalog) {
    const ingNorm = normalizeText(ing.nombre);
    // Dividir nombres con "/" o paréntesis (ej. "Ahuyama / zapallo", "Pasta corta (tornillos/penne)")
    const variants = ingNorm
      .replace(/[()]/g, '/')
      .split('/')
      .map((v) => v.trim())
      .filter((v) => v.length >= 3);

    if (
      containsKeyword(normPhrase, ingNorm) ||
      (core.length >= 3 && ingNorm === core) ||
      variants.some((v) => containsKeyword(normPhrase, v) || (core.length >= 3 && v === core))
    ) {
      exactMatches.push(ing.id);
    }
  }

  return exactMatches;
}

/**
 * Analiza una frase libre de preferencia escrita por el usuario contra el catálogo activo (85 ingredientes):
 * - 'priorizar' (esCategoria: true): categoría amplia que prioriza recetas en el menú.
 * - 'priorizar' (esCategoria: false): ingrediente puntual del catálogo; prioriza recetas si existe en ellas
 *   o se agrega directamente a "Mi Mercado" con sus precios reales de Carulla/Jumbo/Olímpica/Makro.
 * - 'evitar': expresión negativa (ej. "no me gusta el cerdo", "sin atún").
 * - 'extra': alimento que NO existe en ninguno de los ingredientes del catálogo (va a "Extras por confirmar precio").
 */
export function parseSingleCustomPreference(
  rawPhrase: string,
  catalog: Ingredient[] = INGREDIENTS_DATASET,
  existingId?: string
): CustomPreference | null {
  const cleaned = rawPhrase.trim();
  if (!cleaned) return null;

  const catalogIds = new Set(catalog.map((item) => item.id));
  const norm = normalizeText(cleaned);
  const isNegation = NEGATION_PATTERNS.some((rx) => rx.test(norm));
  const isNonCatalogCompound = NON_CATALOG_COMPOUNDS.some((rx) => rx.test(norm));

  const specificMatchedIds = new Set<string>();
  const categoryMatchedIds = new Set<string>();
  const blockedGenericTokens = new Set<string>();
  let evitaCerdo = false;

  if (!isNonCatalogCompound) {
    // 1. Coincidencia directa contra los 85 nombres del catálogo activo
    for (const id of findDirectCatalogMatches(norm, catalog)) {
      if (catalogIds.has(id)) {
        specificMatchedIds.add(id);
      }
    }

    // 2. Coincidencia por sinónimos específicos (más específicos primero)
    for (const rule of SPECIFIC_KEYWORD_RULES) {
      const matchedKeyword = rule.keywords.find((kw) => {
        if (blockedGenericTokens.has(kw)) return false;
        return containsKeyword(norm, kw);
      });
      if (!matchedKeyword) continue;

      if (rule.porkFlag && isNegation) {
        evitaCerdo = true;
      }

      const validIds = rule.ids.filter((id) => catalogIds.has(id));
      if (validIds.length > 0) {
        validIds.forEach((id) => specificMatchedIds.add(id));
        rule.blockGenericTokens?.forEach((tok) => blockedGenericTokens.add(tok));
      }
    }

    // Caso especial: "pan" solo si no es un tipo de pan fuera del catálogo
    if (
      specificMatchedIds.size === 0 &&
      containsKeyword(norm, 'pan') &&
      catalogIds.has('pan_tajado')
    ) {
      specificMatchedIds.add('pan_tajado');
    }

    // 3. Si no coincidió ningún producto específico, evaluar categorías amplias
    if (specificMatchedIds.size === 0) {
      for (const rule of CATEGORY_KEYWORD_RULES) {
        if (rule.keywords.some((kw) => containsKeyword(norm, kw))) {
          if (rule.porkFlag && isNegation) {
            evitaCerdo = true;
          }
          rule.ids
            .filter((id) => catalogIds.has(id))
            .forEach((id) => categoryMatchedIds.add(id));
        }
      }
    }
  }

  const isCategoryMatch = specificMatchedIds.size === 0 && categoryMatchedIds.size > 0;
  const ingredientesRelacionados = Array.from(
    specificMatchedIds.size > 0 ? specificMatchedIds : categoryMatchedIds
  );
  const id = existingId ?? `pref-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  if (isNegation) {
    return {
      id,
      texto: cleaned,
      tipo: 'evitar',
      ingredientesRelacionados,
      esCategoria: isCategoryMatch || undefined,
      evitaCerdo,
    };
  }

  if (ingredientesRelacionados.length > 0) {
    return {
      id,
      texto: cleaned,
      tipo: 'priorizar',
      ingredientesRelacionados,
      esCategoria: isCategoryMatch,
    };
  }

  return {
    id,
    texto: cleaned,
    tipo: 'extra',
    ingredientesRelacionados: [],
    nombreExtra: cleanExtraDisplayName(cleaned),
  };
}

/**
 * Permite ingresar una o varias preferencias separadas por coma, punto y coma o salto de línea.
 */
export function parseCustomPreferencesInput(
  rawInput: string,
  existing: CustomPreference[],
  catalog: Ingredient[] = INGREDIENTS_DATASET
): CustomPreference[] {
  const existingNorm = new Set(existing.map((p) => normalizeText(p.texto)));
  const parts = rawInput
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 2);

  const created: CustomPreference[] = [];
  for (const part of parts) {
    const norm = normalizeText(part);
    if (existingNorm.has(norm)) continue;
    const parsed = parseSingleCustomPreference(part, catalog);
    if (parsed) {
      existingNorm.add(norm);
      created.push(parsed);
    }
  }
  return created;
}

/**
 * Re-evalúa preferencias ya guardadas en localStorage cuando se carga el catálogo completo
 * de 85 ingredientes desde GitHub (por ejemplo, promueve "café molido" o "salmón"
 * de "extra" a producto del catálogo con precios reales en Mi Mercado).
 */
export function reconcileCustomPreferencesWithCatalog(
  existing: CustomPreference[],
  catalog: Ingredient[]
): CustomPreference[] {
  if (!Array.isArray(existing) || existing.length === 0) return existing;
  return existing.map((pref) => {
    const reparsed = parseSingleCustomPreference(pref.texto, catalog, pref.id);
    return reparsed ?? pref;
  });
}
