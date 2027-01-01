export type StoreId = 'd1' | 'exito' | 'olimpica' | 'makro' | 'jumbo' | 'carulla';

export type UnitBase = 'g' | 'ml' | 'unidad';

export type CategoryId =
  | 'Proteínas'
  | 'Carbohidratos'
  | 'Granos'
  | 'Verduras'
  | 'Frutas'
  | 'Lácteos'
  | 'Despensa';

export type MealType = 'desayuno' | 'almuerzo' | 'cena';

export type NavTab = 'inicio' | 'recetas' | 'compras' | 'ajustes';

export interface StorePrice {
  presentacion: string;
  cantidad_base: number;
  precio_regular: number;
  precio_oferta: number | null;
  marca: string;
}

export interface Ingredient {
  id: string;
  nombre: string;
  categoria: CategoryId;
  unidad_base: UnitBase;
  es_vegetariano: boolean;
  contiene_cerdo: boolean;
  origen?: 'local' | 'externo';
  precios: Partial<Record<StoreId, StorePrice>>;
}

export interface RecipeIngredient {
  ingrediente_id: string;
  /** Cantidad necesaria por 1 persona en la unidad_base del ingrediente */
  cantidad_por_persona: number;
  /** Nota corta de cocina (ej. "picado en cubos", "al gusto") */
  nota?: string;
}

export interface Recipe {
  id: string;
  nombre: string;
  tipo: MealType;
  tiempo_min: number;
  descripcion: string;
  imagen: string;
  ilustracion:
    | 'arroz_pollo'
    | 'huevos_arepa'
    | 'avena_banano'
    | 'pasta'
    | 'lentejas'
    | 'tilapia'
    | 'sandwich'
    | 'crema'
    | 'ensalada'
    | 'arepa_queso'
    | 'carne_papa'
    | 'yogur_fruta';
  es_vegetariano: boolean;
  contiene_cerdo: boolean;
  ingredientes: RecipeIngredient[];
  pasos: string[];
}

export type CustomPreferenceKind = 'priorizar' | 'evitar' | 'extra';

export interface CustomPreference {
  id: string;
  texto: string;
  tipo: CustomPreferenceKind;
  /** Ingredientes del catálogo que coinciden con esta preferencia */
  ingredientesRelacionados: string[];
  /** True cuando coincide con una categoría amplia (ej. "pescados", "verduras") en vez de un producto puntual */
  esCategoria?: boolean;
  /** Si la preferencia implica evitar cerdo */
  evitaCerdo?: boolean;
  /** Nombre limpio para el ítem extra cuando no existe en el catálogo de precios */
  nombreExtra?: string;
}

export interface CustomExtraState {
  precioManual: number | null;
  comprado: boolean;
}

export interface UserPreferences {
  sinCerdo: boolean;
  vegetariano: boolean;
  recetasRapidas: boolean;
}

export interface UserSettings {
  nombreUsuario: string;
  presupuestoSemanal: number;
  personas: number;
  tiendasActivas: StoreId[];
  preferencias: UserPreferences;
  preferenciasPersonalizadas: CustomPreference[];
  bloqueActual: number; // 1 = Días 1 al 3, 2 = Días 4 al 6, etc.
  sobrantesNevera: string[]; // ingredient IDs already available at home
}

export interface PlannedMealIngredient {
  ingrediente_id: string;
  nombre: string;
  cantidad_total: number;
  unidad_base: UnitBase;
  nota?: string;
  tienda_recomendada: StoreId;
  costo_proporcional: number;
  en_nevera: boolean;
}

export interface PlannedMeal {
  dia_index: number; // 0, 1, 2
  dia_numero: number; // e.g., 1, 2, 3 or 4, 5, 6
  tipo: MealType;
  receta: Recipe;
  porciones: number;
  costo_total: number;
  costo_por_porcion: number;
  tiendas_principales: StoreId[];
  ingredientes: PlannedMealIngredient[];
  /** Etiquetas de preferencias personalizadas que priorizaron este plato */
  coincidencias_preferencia?: string[];
}

export interface PlannedDay {
  dia_index: number;
  dia_numero: number;
  desayuno: PlannedMeal;
  almuerzo: PlannedMeal;
  cena: PlannedMeal;
}

export interface ShoppingItemStoreQuote {
  tienda: StoreId;
  precio: number;
  presentacion: string;
  es_oferta: boolean;
}

export interface ShoppingItem {
  ingrediente_id: string;
  nombre: string;
  categoria: CategoryId;
  unidad_base: UnitBase;
  cantidad_necesaria: number;
  paquetes_a_comprar: number;
  presentacion: string;
  marca: string;
  tienda_recomendada: StoreId;
  precio_paquete: number;
  precio_regular_paquete: number;
  precio_por_unidad: number;
  es_oferta: boolean;
  /** Precio real de compra en caja por los empaques completos necesarios (paquetes_a_comprar * precio_paquete) */
  subtotal: number;
  /** Costo proporcional usado en las recetas del bloque (cantidad_necesaria * precio_por_unidad) */
  costo_proporcional: number;
  en_nevera: boolean;
  /** True si fue agregado directamente desde una preferencia personalizada (no está en las recetas del bloque) */
  es_agregado_personalizado?: boolean;
  /** Texto original de la preferencia que agregó este producto */
  preferencia_origen?: string;
  /** Cotizaciones reales por tienda disponibles en el catálogo para este producto */
  precios_tiendas?: ShoppingItemStoreQuote[];
}

export interface StoreComparison {
  tienda: StoreId;
  total: number;
  activa: boolean;
  diferencia_vs_optimo: number;
}

export interface BlockPlan {
  id: string;
  generado_en: string;
  bloque_numero: number;
  presupuesto_bloque: number;
  gasto_mercado_estimado: number;
  gasto_consumo_estimado: number;
  porcentaje_presupuesto: number;
  dentro_presupuesto: boolean;
  ahorro_estimado: number;
  tienda_mas_cara: StoreId;
  total_mas_caro: number;
  combinacion_tiendas: StoreId[];
  dias: PlannedDay[];
  lista_compras: ShoppingItem[];
  comparativa_tiendas: StoreComparison[];
}

export interface StoreMeta {
  id: StoreId;
  nombre: string;
  nombreCorto: string;
  colorBg: string;
  colorText: string;
  colorDot: string;
}
