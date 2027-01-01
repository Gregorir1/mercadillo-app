import { CategoryId, Ingredient, StoreId, StoreMeta, StorePrice } from '../types/mercadillo';

export const STORES: Record<StoreId, StoreMeta> = {
  d1: {
    id: 'd1',
    nombre: 'Tiendas D1',
    nombreCorto: 'D1',
    colorBg: '#FEE2E2',
    colorText: '#B91C1C',
    colorDot: '#DC2626',
  },
  exito: {
    id: 'exito',
    nombre: 'Éxito',
    nombreCorto: 'Éxito',
    colorBg: '#FEF3C7',
    colorText: '#92400E',
    colorDot: '#EAB308',
  },
  olimpica: {
    id: 'olimpica',
    nombre: 'Supertiendas Olímpica',
    nombreCorto: 'Olímpica',
    colorBg: '#FFE4E6',
    colorText: '#9F1239',
    colorDot: '#E11D48',
  },
  makro: {
    id: 'makro',
    nombre: 'Makro',
    nombreCorto: 'Makro',
    colorBg: '#DBEAFE',
    colorText: '#1E40AF',
    colorDot: '#2563EB',
  },
  jumbo: {
    id: 'jumbo',
    nombre: 'Jumbo',
    nombreCorto: 'Jumbo',
    colorBg: '#DCFCE7',
    colorText: '#166534',
    colorDot: '#16A34A',
  },
  carulla: {
    id: 'carulla',
    nombre: 'Carulla',
    nombreCorto: 'Carulla',
    colorBg: '#D1FAE5',
    colorText: '#065F46',
    colorDot: '#059669',
  },
};

export const STORE_LIST: StoreId[] = ['d1', 'exito', 'olimpica', 'makro', 'jumbo', 'carulla'];

export const CATEGORY_ORDER: CategoryId[] = [
  'Proteínas',
  'Carbohidratos',
  'Granos',
  'Verduras',
  'Frutas',
  'Lácteos',
  'Despensa',
];

type CoreStoreId = 'd1' | 'exito' | 'jumbo' | 'carulla';

interface BaseIngredient extends Omit<Ingredient, 'precios'> {
  precios: Record<CoreStoreId, StorePrice>;
}

/**
 * Canasta básica colombiana normalizada (35 ingredientes).
 * Precios referenciales de respaldo en COP para D1, Éxito, Olímpica, Makro, Jumbo y Carulla
 * (se actualizan automáticamente con el JSON diario externo cuando está disponible).
 */
const BASE_INGREDIENTS: BaseIngredient[] = [
  // ==================== PROTEÍNAS ====================
  {
    id: 'huevos_aa',
    nombre: 'Huevos AA',
    categoria: 'Proteínas',
    unidad_base: 'unidad',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '12 unidades', cantidad_base: 12, precio_regular: 6950, precio_oferta: 6490, marca: 'Huevos D1' },
      exito: { presentacion: '12 unidades', cantidad_base: 12, precio_regular: 7900, precio_oferta: 7300, marca: 'Kikes' },
      jumbo: { presentacion: '12 unidades', cantidad_base: 12, precio_regular: 8450, precio_oferta: null, marca: 'Huevos Oro' },
      carulla: { presentacion: '12 unidades', cantidad_base: 12, precio_regular: 9200, precio_oferta: null, marca: 'Santa Reyes' },
    },
  },
  {
    id: 'pechuga_pollo',
    nombre: 'Pechuga de pollo',
    categoria: 'Proteínas',
    unidad_base: 'g',
    es_vegetariano: false,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '500 g', cantidad_base: 500, precio_regular: 9490, precio_oferta: 8990, marca: 'Bransa' },
      exito: { presentacion: '500 g', cantidad_base: 500, precio_regular: 10900, precio_oferta: 9800, marca: 'Bucanero' },
      jumbo: { presentacion: '500 g', cantidad_base: 500, precio_regular: 11800, precio_oferta: null, marca: 'Mac Pollo' },
      carulla: { presentacion: '500 g', cantidad_base: 500, precio_regular: 12900, precio_oferta: null, marca: 'FreshMarket' },
    },
  },
  {
    id: 'carne_molida',
    nombre: 'Carne molida de res',
    categoria: 'Proteínas',
    unidad_base: 'g',
    es_vegetariano: false,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '500 g', cantidad_base: 500, precio_regular: 11490, precio_oferta: null, marca: 'Bransa' },
      exito: { presentacion: '500 g', cantidad_base: 500, precio_regular: 12900, precio_oferta: 11200, marca: 'Marca Éxito' },
      jumbo: { presentacion: '500 g', cantidad_base: 500, precio_regular: 13800, precio_oferta: null, marca: 'Cuisine & Co' },
      carulla: { presentacion: '500 g', cantidad_base: 500, precio_regular: 15200, precio_oferta: null, marca: 'Carulla Selección' },
    },
  },
  {
    id: 'atun_lata',
    nombre: 'Atún en lata',
    categoria: 'Proteínas',
    unidad_base: 'g',
    es_vegetariano: false,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '160 g (1 lata)', cantidad_base: 160, precio_regular: 4490, precio_oferta: 4190, marca: 'Carlo Forte' },
      exito: { presentacion: '160 g (1 lata)', cantidad_base: 160, precio_regular: 5900, precio_oferta: 4950, marca: 'Van Camp’s' },
      jumbo: { presentacion: '160 g (1 lata)', cantidad_base: 160, precio_regular: 6200, precio_oferta: null, marca: 'Van Camp’s' },
      carulla: { presentacion: '160 g (1 lata)', cantidad_base: 160, precio_regular: 6850, precio_oferta: null, marca: 'Isabel' },
    },
  },
  {
    id: 'jamon',
    nombre: 'Jamón de cerdo',
    categoria: 'Proteínas',
    unidad_base: 'g',
    es_vegetariano: false,
    contiene_cerdo: true,
    precios: {
      d1: { presentacion: '200 g', cantidad_base: 200, precio_regular: 4990, precio_oferta: null, marca: 'Zenu / Bransa' },
      exito: { presentacion: '200 g', cantidad_base: 200, precio_regular: 5950, precio_oferta: 5300, marca: 'Zenú' },
      jumbo: { presentacion: '200 g', cantidad_base: 200, precio_regular: 6400, precio_oferta: null, marca: 'Pietrán' },
      carulla: { presentacion: '200 g', cantidad_base: 200, precio_regular: 7200, precio_oferta: null, marca: 'Rica' },
    },
  },
  {
    id: 'lomo_cerdo',
    nombre: 'Lomo de cerdo',
    categoria: 'Proteínas',
    unidad_base: 'g',
    es_vegetariano: false,
    contiene_cerdo: true,
    precios: {
      d1: { presentacion: '500 g', cantidad_base: 500, precio_regular: 13990, precio_oferta: null, marca: 'Bransa' },
      exito: { presentacion: '500 g', cantidad_base: 500, precio_regular: 16500, precio_oferta: 14900, marca: 'Marca Éxito' },
      jumbo: { presentacion: '500 g', cantidad_base: 500, precio_regular: 17900, precio_oferta: null, marca: 'Cencosud' },
      carulla: { presentacion: '500 g', cantidad_base: 500, precio_regular: 23980, precio_oferta: null, marca: 'Carulla Selección' },
    },
  },
  {
    id: 'chuleta_cerdo',
    nombre: 'Chuleta de cerdo',
    categoria: 'Proteínas',
    unidad_base: 'g',
    es_vegetariano: false,
    contiene_cerdo: true,
    precios: {
      d1: { presentacion: '500 g', cantidad_base: 500, precio_regular: 9990, precio_oferta: null, marca: 'Bransa' },
      exito: { presentacion: '500 g', cantidad_base: 500, precio_regular: 11200, precio_oferta: 9800, marca: 'Frescampo' },
      jumbo: { presentacion: '500 g', cantidad_base: 500, precio_regular: 15980, precio_oferta: 11186, marca: 'Cencosud' },
      carulla: { presentacion: '500 g', cantidad_base: 500, precio_regular: 11450, precio_oferta: 9160, marca: 'Frescampo' },
    },
  },
  {
    id: 'tilapia',
    nombre: 'Filete de tilapia',
    categoria: 'Proteínas',
    unidad_base: 'g',
    es_vegetariano: false,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '400 g', cantidad_base: 400, precio_regular: 9990, precio_oferta: 9490, marca: 'Mar Azul' },
      exito: { presentacion: '400 g', cantidad_base: 400, precio_regular: 11900, precio_oferta: 10800, marca: 'Antillana' },
      jumbo: { presentacion: '400 g', cantidad_base: 400, precio_regular: 12600, precio_oferta: null, marca: 'Cuisine & Co' },
      carulla: { presentacion: '400 g', cantidad_base: 400, precio_regular: 13900, precio_oferta: null, marca: 'FreshMarket' },
    },
  },

  // ==================== CARBOHIDRATOS ====================
  {
    id: 'arroz_blanco',
    nombre: 'Arroz blanco',
    categoria: 'Carbohidratos',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2290, precio_oferta: null, marca: 'Arroz D1' },
      exito: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2550, precio_oferta: 2190, marca: 'Diana' },
      jumbo: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2790, precio_oferta: null, marca: 'Roa' },
      carulla: { presentacion: '500 g', cantidad_base: 500, precio_regular: 3100, precio_oferta: null, marca: 'Castellano' },
    },
  },
  {
    id: 'pasta',
    nombre: 'Pasta espagueti',
    categoria: 'Carbohidratos',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '250 g', cantidad_base: 250, precio_regular: 1690, precio_oferta: null, marca: 'La Muñeca / D1' },
      exito: { presentacion: '250 g', cantidad_base: 250, precio_regular: 2150, precio_oferta: 1850, marca: 'Doria' },
      jumbo: { presentacion: '250 g', cantidad_base: 250, precio_regular: 2350, precio_oferta: null, marca: 'Doria' },
      carulla: { presentacion: '250 g', cantidad_base: 250, precio_regular: 2950, precio_oferta: null, marca: 'Monticello' },
    },
  },
  {
    id: 'papa',
    nombre: 'Papa pastusa',
    categoria: 'Carbohidratos',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '1000 g (1 kg)', cantidad_base: 1000, precio_regular: 3190, precio_oferta: null, marca: 'Campo D1' },
      exito: { presentacion: '1000 g (1 kg)', cantidad_base: 1000, precio_regular: 3450, precio_oferta: 2990, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '1000 g (1 kg)', cantidad_base: 1000, precio_regular: 3890, precio_oferta: null, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '1000 g (1 kg)', cantidad_base: 1000, precio_regular: 4290, precio_oferta: null, marca: 'Pomona' },
    },
  },
  {
    id: 'platano_maduro',
    nombre: 'Plátano maduro',
    categoria: 'Carbohidratos',
    unidad_base: 'unidad',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '2 unidades', cantidad_base: 2, precio_regular: 3200, precio_oferta: null, marca: 'Campo D1' },
      exito: { presentacion: '2 unidades', cantidad_base: 2, precio_regular: 3500, precio_oferta: 2950, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '2 unidades', cantidad_base: 2, precio_regular: 3900, precio_oferta: null, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '2 unidades', cantidad_base: 2, precio_regular: 4400, precio_oferta: null, marca: 'FreshMarket' },
    },
  },
  {
    id: 'arepa',
    nombre: 'Arepa de maíz blanco',
    categoria: 'Carbohidratos',
    unidad_base: 'unidad',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '5 unidades', cantidad_base: 5, precio_regular: 2690, precio_oferta: null, marca: 'Doña Arepa D1' },
      exito: { presentacion: '5 unidades', cantidad_base: 5, precio_regular: 3350, precio_oferta: 2890, marca: 'Sary' },
      jumbo: { presentacion: '5 unidades', cantidad_base: 5, precio_regular: 3600, precio_oferta: null, marca: 'Don Maíz' },
      carulla: { presentacion: '5 unidades', cantidad_base: 5, precio_regular: 4100, precio_oferta: null, marca: 'Don Maíz' },
    },
  },
  {
    id: 'pan_tajado',
    nombre: 'Pan tajado blanco',
    categoria: 'Carbohidratos',
    unidad_base: 'unidad',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '14 tajadas', cantidad_base: 14, precio_regular: 3890, precio_oferta: null, marca: 'Hornitos D1' },
      exito: { presentacion: '14 tajadas', cantidad_base: 14, precio_regular: 4950, precio_oferta: 4390, marca: 'Bimbo' },
      jumbo: { presentacion: '14 tajadas', cantidad_base: 14, precio_regular: 5250, precio_oferta: null, marca: 'Bimbo' },
      carulla: { presentacion: '14 tajadas', cantidad_base: 14, precio_regular: 5890, precio_oferta: null, marca: 'Artesano' },
    },
  },
  {
    id: 'avena',
    nombre: 'Avena en hojuelas',
    categoria: 'Carbohidratos',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '400 g', cantidad_base: 400, precio_regular: 2790, precio_oferta: null, marca: 'Quicks' },
      exito: { presentacion: '400 g', cantidad_base: 400, precio_regular: 3900, precio_oferta: 3250, marca: 'Quaker' },
      jumbo: { presentacion: '400 g', cantidad_base: 400, precio_regular: 4250, precio_oferta: null, marca: 'Quaker' },
      carulla: { presentacion: '400 g', cantidad_base: 400, precio_regular: 4750, precio_oferta: null, marca: 'Tosh' },
    },
  },

  // ==================== GRANOS ====================
  {
    id: 'frijoles',
    nombre: 'Fríjoles bola roja',
    categoria: 'Granos',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '500 g', cantidad_base: 500, precio_regular: 4490, precio_oferta: null, marca: 'Grano D1' },
      exito: { presentacion: '500 g', cantidad_base: 500, precio_regular: 5150, precio_oferta: 4590, marca: 'Diana' },
      jumbo: { presentacion: '500 g', cantidad_base: 500, precio_regular: 5450, precio_oferta: null, marca: 'Aburra' },
      carulla: { presentacion: '500 g', cantidad_base: 500, precio_regular: 6100, precio_oferta: null, marca: 'Carulla' },
    },
  },
  {
    id: 'lentejas',
    nombre: 'Lentejas',
    categoria: 'Granos',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '500 g', cantidad_base: 500, precio_regular: 3490, precio_oferta: 3190, marca: 'Grano D1' },
      exito: { presentacion: '500 g', cantidad_base: 500, precio_regular: 4100, precio_oferta: null, marca: 'Diana' },
      jumbo: { presentacion: '500 g', cantidad_base: 500, precio_regular: 4350, precio_oferta: null, marca: 'Cuisine & Co' },
      carulla: { presentacion: '500 g', cantidad_base: 500, precio_regular: 4950, precio_oferta: null, marca: 'Carulla' },
    },
  },
  {
    id: 'arveja',
    nombre: 'Arveja verde',
    categoria: 'Granos',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '300 g (lata)', cantidad_base: 300, precio_regular: 2490, precio_oferta: null, marca: 'La Huerta D1' },
      exito: { presentacion: '300 g (lata)', cantidad_base: 300, precio_regular: 3150, precio_oferta: 2690, marca: 'Zenú' },
      jumbo: { presentacion: '300 g (lata)', cantidad_base: 300, precio_regular: 3390, precio_oferta: null, marca: 'Del Monte' },
      carulla: { presentacion: '300 g (lata)', cantidad_base: 300, precio_regular: 3750, precio_oferta: null, marca: 'La Constancia' },
    },
  },

  // ==================== VERDURAS ====================
  {
    id: 'tomate_chonto',
    nombre: 'Tomate chonto',
    categoria: 'Verduras',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2590, precio_oferta: null, marca: 'Fruver D1' },
      exito: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2790, precio_oferta: 2290, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '500 g', cantidad_base: 500, precio_regular: 3150, precio_oferta: null, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '500 g', cantidad_base: 500, precio_regular: 3650, precio_oferta: null, marca: 'Pomona' },
    },
  },
  {
    id: 'cebolla_larga',
    nombre: 'Cebolla larga',
    categoria: 'Verduras',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '250 g (atado)', cantidad_base: 250, precio_regular: 1590, precio_oferta: null, marca: 'Campo D1' },
      exito: { presentacion: '250 g (atado)', cantidad_base: 250, precio_regular: 1750, precio_oferta: 1450, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '250 g (atado)', cantidad_base: 250, precio_regular: 1990, precio_oferta: null, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '250 g (atado)', cantidad_base: 250, precio_regular: 2350, precio_oferta: null, marca: 'FreshMarket' },
    },
  },
  {
    id: 'cebolla_cabezona',
    nombre: 'Cebolla cabezona',
    categoria: 'Verduras',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '500 g', cantidad_base: 500, precio_regular: 1990, precio_oferta: null, marca: 'Campo D1' },
      exito: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2290, precio_oferta: 1890, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2550, precio_oferta: null, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2950, precio_oferta: null, marca: 'Pomona' },
    },
  },
  {
    id: 'zanahoria',
    nombre: 'Zanahoria',
    categoria: 'Verduras',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '500 g', cantidad_base: 500, precio_regular: 1890, precio_oferta: null, marca: 'Campo D1' },
      exito: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2100, precio_oferta: 1750, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2390, precio_oferta: null, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2790, precio_oferta: null, marca: 'FreshMarket' },
    },
  },
  {
    id: 'ajo',
    nombre: 'Ajo',
    categoria: 'Verduras',
    unidad_base: 'unidad',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '10 dientes (1 cabeza)', cantidad_base: 10, precio_regular: 1690, precio_oferta: null, marca: 'Campo D1' },
      exito: { presentacion: '10 dientes (1 cabeza)', cantidad_base: 10, precio_regular: 1990, precio_oferta: null, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '10 dientes (1 cabeza)', cantidad_base: 10, precio_regular: 2200, precio_oferta: 1850, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '10 dientes (1 cabeza)', cantidad_base: 10, precio_regular: 2650, precio_oferta: null, marca: 'Pomona' },
    },
  },
  {
    id: 'pimenton',
    nombre: 'Pimentón rojo',
    categoria: 'Verduras',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '250 g (1 und)', cantidad_base: 250, precio_regular: 2190, precio_oferta: null, marca: 'Campo D1' },
      exito: { presentacion: '250 g (1 und)', cantidad_base: 250, precio_regular: 2390, precio_oferta: 1950, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '250 g (1 und)', cantidad_base: 250, precio_regular: 2690, precio_oferta: null, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '250 g (1 und)', cantidad_base: 250, precio_regular: 3150, precio_oferta: null, marca: 'FreshMarket' },
    },
  },
  {
    id: 'cilantro',
    nombre: 'Cilantro fresco',
    categoria: 'Verduras',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '60 g (atado)', cantidad_base: 60, precio_regular: 1190, precio_oferta: null, marca: 'Campo D1' },
      exito: { presentacion: '60 g (atado)', cantidad_base: 60, precio_regular: 1290, precio_oferta: 990, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '60 g (atado)', cantidad_base: 60, precio_regular: 1490, precio_oferta: null, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '60 g (atado)', cantidad_base: 60, precio_regular: 1850, precio_oferta: null, marca: 'Pomona' },
    },
  },
  {
    id: 'lechuga',
    nombre: 'Lechuga batavia',
    categoria: 'Verduras',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '300 g (1 und)', cantidad_base: 300, precio_regular: 2290, precio_oferta: null, marca: 'Campo D1' },
      exito: { presentacion: '300 g (1 und)', cantidad_base: 300, precio_regular: 2490, precio_oferta: 2090, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '300 g (1 und)', cantidad_base: 300, precio_regular: 2790, precio_oferta: null, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '300 g (1 und)', cantidad_base: 300, precio_regular: 3250, precio_oferta: null, marca: 'FreshMarket' },
    },
  },

  // ==================== FRUTAS ====================
  {
    id: 'banano',
    nombre: 'Banano criollo',
    categoria: 'Frutas',
    unidad_base: 'unidad',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '5 unidades', cantidad_base: 5, precio_regular: 2490, precio_oferta: null, marca: 'Campo D1' },
      exito: { presentacion: '5 unidades', cantidad_base: 5, precio_regular: 2690, precio_oferta: 2290, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '5 unidades', cantidad_base: 5, precio_regular: 2990, precio_oferta: null, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '5 unidades', cantidad_base: 5, precio_regular: 3450, precio_oferta: null, marca: 'Pomona' },
    },
  },
  {
    id: 'limon',
    nombre: 'Limón tahití',
    categoria: 'Frutas',
    unidad_base: 'unidad',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '6 unidades', cantidad_base: 6, precio_regular: 2490, precio_oferta: null, marca: 'Campo D1' },
      exito: { presentacion: '6 unidades', cantidad_base: 6, precio_regular: 2790, precio_oferta: 2350, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '6 unidades', cantidad_base: 6, precio_regular: 3100, precio_oferta: null, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '6 unidades', cantidad_base: 6, precio_regular: 3590, precio_oferta: null, marca: 'FreshMarket' },
    },
  },
  {
    id: 'papaya',
    nombre: 'Papaya hawaiana',
    categoria: 'Frutas',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '800 g (1/2 und)', cantidad_base: 800, precio_regular: 3490, precio_oferta: null, marca: 'Campo D1' },
      exito: { presentacion: '800 g (1/2 und)', cantidad_base: 800, precio_regular: 3790, precio_oferta: 3250, marca: 'Fruver Éxito' },
      jumbo: { presentacion: '800 g (1/2 und)', cantidad_base: 800, precio_regular: 4200, precio_oferta: null, marca: 'Fruver Jumbo' },
      carulla: { presentacion: '800 g (1/2 und)', cantidad_base: 800, precio_regular: 4790, precio_oferta: null, marca: 'Pomona' },
    },
  },

  // ==================== LÁCTEOS ====================
  {
    id: 'queso_campesino',
    nombre: 'Queso campesino',
    categoria: 'Lácteos',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '250 g', cantidad_base: 250, precio_regular: 5290, precio_oferta: 4890, marca: 'Latti' },
      exito: { presentacion: '250 g', cantidad_base: 250, precio_regular: 6490, precio_oferta: 5890, marca: 'Colanta' },
      jumbo: { presentacion: '250 g', cantidad_base: 250, precio_regular: 6950, precio_oferta: null, marca: 'Alpina' },
      carulla: { presentacion: '250 g', cantidad_base: 250, precio_regular: 7850, precio_oferta: null, marca: 'Alpina' },
    },
  },
  {
    id: 'leche_entera',
    nombre: 'Leche entera',
    categoria: 'Lácteos',
    unidad_base: 'ml',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '900 ml (bolsa)', cantidad_base: 900, precio_regular: 3290, precio_oferta: null, marca: 'Latti' },
      exito: { presentacion: '900 ml (bolsa)', cantidad_base: 900, precio_regular: 3850, precio_oferta: 3490, marca: 'Alquería' },
      jumbo: { presentacion: '900 ml (bolsa)', cantidad_base: 900, precio_regular: 4100, precio_oferta: null, marca: 'Alquería' },
      carulla: { presentacion: '900 ml (bolsa)', cantidad_base: 900, precio_regular: 4490, precio_oferta: null, marca: 'Colanta' },
    },
  },
  {
    id: 'yogur_natural',
    nombre: 'Yogur natural',
    categoria: 'Lácteos',
    unidad_base: 'ml',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '500 ml', cantidad_base: 500, precio_regular: 4490, precio_oferta: null, marca: 'Latti' },
      exito: { presentacion: '500 ml', cantidad_base: 500, precio_regular: 5490, precio_oferta: 4890, marca: 'Alpina' },
      jumbo: { presentacion: '500 ml', cantidad_base: 500, precio_regular: 5890, precio_oferta: null, marca: 'Alpina' },
      carulla: { presentacion: '500 ml', cantidad_base: 500, precio_regular: 6590, precio_oferta: null, marca: 'Alquería' },
    },
  },
  {
    id: 'mantequilla',
    nombre: 'Mantequilla con sal',
    categoria: 'Lácteos',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '125 g', cantidad_base: 125, precio_regular: 3990, precio_oferta: null, marca: 'Latti' },
      exito: { presentacion: '125 g', cantidad_base: 125, precio_regular: 4890, precio_oferta: 4390, marca: 'Colanta' },
      jumbo: { presentacion: '125 g', cantidad_base: 125, precio_regular: 5250, precio_oferta: null, marca: 'Alpina' },
      carulla: { presentacion: '125 g', cantidad_base: 125, precio_regular: 5950, precio_oferta: null, marca: 'Alpina' },
    },
  },

  // ==================== DESPENSA ====================
  {
    id: 'aceite_vegetal',
    nombre: 'Aceite vegetal',
    categoria: 'Despensa',
    unidad_base: 'ml',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '500 ml', cantidad_base: 500, precio_regular: 3790, precio_oferta: null, marca: 'Girasol D1' },
      exito: { presentacion: '500 ml', cantidad_base: 500, precio_regular: 4490, precio_oferta: 3990, marca: 'Gourmet / Ekono' },
      jumbo: { presentacion: '500 ml', cantidad_base: 500, precio_regular: 4890, precio_oferta: null, marca: 'Premier' },
      carulla: { presentacion: '500 ml', cantidad_base: 500, precio_regular: 5490, precio_oferta: null, marca: 'Gourmet' },
    },
  },
  {
    id: 'sal',
    nombre: 'Sal refinada',
    categoria: 'Despensa',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '500 g', cantidad_base: 500, precio_regular: 1090, precio_oferta: null, marca: 'Brisa D1' },
      exito: { presentacion: '500 g', cantidad_base: 500, precio_regular: 1350, precio_oferta: null, marca: 'Refisal' },
      jumbo: { presentacion: '500 g', cantidad_base: 500, precio_regular: 1450, precio_oferta: null, marca: 'Refisal' },
      carulla: { presentacion: '500 g', cantidad_base: 500, precio_regular: 1690, precio_oferta: null, marca: 'Refisal' },
    },
  },
  {
    id: 'panela',
    nombre: 'Panela en bloque',
    categoria: 'Despensa',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '450 g (1 bloque)', cantidad_base: 450, precio_regular: 2590, precio_oferta: null, marca: 'Tradición D1' },
      exito: { presentacion: '450 g (1 bloque)', cantidad_base: 450, precio_regular: 2990, precio_oferta: 2650, marca: 'Doña Panela' },
      jumbo: { presentacion: '450 g (1 bloque)', cantidad_base: 450, precio_regular: 3250, precio_oferta: null, marca: 'Doña Panela' },
      carulla: { presentacion: '450 g (1 bloque)', cantidad_base: 450, precio_regular: 3690, precio_oferta: null, marca: 'El Trece' },
    },
  },
  {
    id: 'salsa_tomate',
    nombre: 'Salsa de tomate',
    categoria: 'Despensa',
    unidad_base: 'g',
    es_vegetariano: true,
    contiene_cerdo: false,
    precios: {
      d1: { presentacion: '200 g (doypack)', cantidad_base: 200, precio_regular: 2190, precio_oferta: null, marca: 'Zesty D1' },
      exito: { presentacion: '200 g (doypack)', cantidad_base: 200, precio_regular: 2890, precio_oferta: 2490, marca: 'Fruco' },
      jumbo: { presentacion: '200 g (doypack)', cantidad_base: 200, precio_regular: 3150, precio_oferta: null, marca: 'Fruco' },
      carulla: { presentacion: '200 g (doypack)', cantidad_base: 200, precio_regular: 3590, precio_oferta: null, marca: 'Heinz' },
    },
  },
];

const REGIONAL_STORE_FALLBACKS: Record<
  string,
  { olimpica: StorePrice; makro: StorePrice }
> = {
  huevos_aa: {
    olimpica: { presentacion: '12 unidades', cantidad_base: 12, precio_regular: 7600, precio_oferta: 6990, marca: 'Medalla de Oro' },
    makro: { presentacion: '12 unidades', cantidad_base: 12, precio_regular: 7150, precio_oferta: 6690, marca: 'Aro' },
  },
  pechuga_pollo: {
    olimpica: { presentacion: '500 g', cantidad_base: 500, precio_regular: 10200, precio_oferta: 9390, marca: 'Olímpica' },
    makro: { presentacion: '500 g', cantidad_base: 500, precio_regular: 9850, precio_oferta: null, marca: 'Makro' },
  },
  carne_molida: {
    olimpica: { presentacion: '500 g', cantidad_base: 500, precio_regular: 12300, precio_oferta: 11390, marca: 'Olímpica' },
    makro: { presentacion: '500 g', cantidad_base: 500, precio_regular: 11890, precio_oferta: null, marca: 'Makro' },
  },
  atun_lata: {
    olimpica: { presentacion: '160 g (1 lata)', cantidad_base: 160, precio_regular: 5490, precio_oferta: 4690, marca: 'Medalla de Oro' },
    makro: { presentacion: '160 g (1 lata)', cantidad_base: 160, precio_regular: 4890, precio_oferta: 4390, marca: 'Aro' },
  },
  jamon: {
    olimpica: { presentacion: '200 g', cantidad_base: 200, precio_regular: 5650, precio_oferta: 5090, marca: 'Zenú' },
    makro: { presentacion: '200 g', cantidad_base: 200, precio_regular: 5290, precio_oferta: null, marca: 'Aro' },
  },
  tilapia: {
    olimpica: { presentacion: '400 g', cantidad_base: 400, precio_regular: 11200, precio_oferta: 10190, marca: 'Olímpica' },
    makro: { presentacion: '400 g', cantidad_base: 400, precio_regular: 10490, precio_oferta: 9790, marca: 'Aro' },
  },
  arroz_blanco: {
    olimpica: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2450, precio_oferta: 2150, marca: 'Medalla de Oro' },
    makro: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2250, precio_oferta: null, marca: 'Aro' },
  },
  pasta: {
    olimpica: { presentacion: '250 g', cantidad_base: 250, precio_regular: 1990, precio_oferta: 1750, marca: 'Medalla de Oro' },
    makro: { presentacion: '250 g', cantidad_base: 250, precio_regular: 1790, precio_oferta: null, marca: 'Aro' },
  },
  papa: {
    olimpica: { presentacion: '1000 g (1 kg)', cantidad_base: 1000, precio_regular: 3290, precio_oferta: 2890, marca: 'Fruver Olímpica' },
    makro: { presentacion: '1000 g (1 kg)', cantidad_base: 1000, precio_regular: 3150, precio_oferta: null, marca: 'Fruver Makro' },
  },
  platano_maduro: {
    olimpica: { presentacion: '2 unidades', cantidad_base: 2, precio_regular: 3350, precio_oferta: 2890, marca: 'Fruver Olímpica' },
    makro: { presentacion: '2 unidades', cantidad_base: 2, precio_regular: 3290, precio_oferta: null, marca: 'Fruver Makro' },
  },
  arepa: {
    olimpica: { presentacion: '5 unidades', cantidad_base: 5, precio_regular: 3150, precio_oferta: 2790, marca: 'Medalla de Oro' },
    makro: { presentacion: '5 unidades', cantidad_base: 5, precio_regular: 2890, precio_oferta: null, marca: 'Aro' },
  },
  pan_tajado: {
    olimpica: { presentacion: '14 tajadas', cantidad_base: 14, precio_regular: 4690, precio_oferta: 4190, marca: 'Olímpica' },
    makro: { presentacion: '14 tajadas', cantidad_base: 14, precio_regular: 4290, precio_oferta: null, marca: 'Aro' },
  },
  avena: {
    olimpica: { presentacion: '400 g', cantidad_base: 400, precio_regular: 3590, precio_oferta: 3090, marca: 'Medalla de Oro' },
    makro: { presentacion: '400 g', cantidad_base: 400, precio_regular: 3150, precio_oferta: null, marca: 'Aro' },
  },
  frijoles: {
    olimpica: { presentacion: '500 g', cantidad_base: 500, precio_regular: 4890, precio_oferta: 4390, marca: 'Medalla de Oro' },
    makro: { presentacion: '500 g', cantidad_base: 500, precio_regular: 4590, precio_oferta: null, marca: 'Aro' },
  },
  lentejas: {
    olimpica: { presentacion: '500 g', cantidad_base: 500, precio_regular: 3890, precio_oferta: 3390, marca: 'Medalla de Oro' },
    makro: { presentacion: '500 g', cantidad_base: 500, precio_regular: 3550, precio_oferta: null, marca: 'Aro' },
  },
  arveja: {
    olimpica: { presentacion: '300 g (lata)', cantidad_base: 300, precio_regular: 2990, precio_oferta: 2590, marca: 'Medalla de Oro' },
    makro: { presentacion: '300 g (lata)', cantidad_base: 300, precio_regular: 2690, precio_oferta: null, marca: 'Aro' },
  },
  tomate_chonto: {
    olimpica: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2690, precio_oferta: 2250, marca: 'Fruver Olímpica' },
    makro: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2650, precio_oferta: null, marca: 'Fruver Makro' },
  },
  cebolla_larga: {
    olimpica: { presentacion: '250 g (atado)', cantidad_base: 250, precio_regular: 1650, precio_oferta: 1390, marca: 'Fruver Olímpica' },
    makro: { presentacion: '250 g (atado)', cantidad_base: 250, precio_regular: 1620, precio_oferta: null, marca: 'Fruver Makro' },
  },
  cebolla_cabezona: {
    olimpica: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2150, precio_oferta: 1850, marca: 'Fruver Olímpica' },
    makro: { presentacion: '500 g', cantidad_base: 500, precio_regular: 2050, precio_oferta: null, marca: 'Fruver Makro' },
  },
  zanahoria: {
    olimpica: { presentacion: '500 g', cantidad_base: 500, precio_regular: 1990, precio_oferta: 1690, marca: 'Fruver Olímpica' },
    makro: { presentacion: '500 g', cantidad_base: 500, precio_regular: 1920, precio_oferta: null, marca: 'Fruver Makro' },
  },
  ajo: {
    olimpica: { presentacion: '10 dientes (1 cabeza)', cantidad_base: 10, precio_regular: 1890, precio_oferta: null, marca: 'Fruver Olímpica' },
    makro: { presentacion: '10 dientes (1 cabeza)', cantidad_base: 10, precio_regular: 1790, precio_oferta: null, marca: 'Fruver Makro' },
  },
  pimenton: {
    olimpica: { presentacion: '250 g (1 und)', cantidad_base: 250, precio_regular: 2290, precio_oferta: 1890, marca: 'Fruver Olímpica' },
    makro: { presentacion: '250 g (1 und)', cantidad_base: 250, precio_regular: 2250, precio_oferta: null, marca: 'Fruver Makro' },
  },
  cilantro: {
    olimpica: { presentacion: '60 g (atado)', cantidad_base: 60, precio_regular: 1250, precio_oferta: 950, marca: 'Fruver Olímpica' },
    makro: { presentacion: '60 g (atado)', cantidad_base: 60, precio_regular: 1220, precio_oferta: null, marca: 'Fruver Makro' },
  },
  lechuga: {
    olimpica: { presentacion: '300 g (1 und)', cantidad_base: 300, precio_regular: 2390, precio_oferta: 1990, marca: 'Fruver Olímpica' },
    makro: { presentacion: '300 g (1 und)', cantidad_base: 300, precio_regular: 2350, precio_oferta: null, marca: 'Fruver Makro' },
  },
  banano: {
    olimpica: { presentacion: '5 unidades', cantidad_base: 5, precio_regular: 2550, precio_oferta: 2190, marca: 'Fruver Olímpica' },
    makro: { presentacion: '5 unidades', cantidad_base: 5, precio_regular: 2490, precio_oferta: null, marca: 'Fruver Makro' },
  },
  limon: {
    olimpica: { presentacion: '6 unidades', cantidad_base: 6, precio_regular: 2650, precio_oferta: 2250, marca: 'Fruver Olímpica' },
    makro: { presentacion: '6 unidades', cantidad_base: 6, precio_regular: 2550, precio_oferta: null, marca: 'Fruver Makro' },
  },
  papaya: {
    olimpica: { presentacion: '800 g (1/2 und)', cantidad_base: 800, precio_regular: 3590, precio_oferta: 3150, marca: 'Fruver Olímpica' },
    makro: { presentacion: '800 g (1/2 und)', cantidad_base: 800, precio_regular: 3550, precio_oferta: null, marca: 'Fruver Makro' },
  },
  queso_campesino: {
    olimpica: { presentacion: '250 g', cantidad_base: 250, precio_regular: 6150, precio_oferta: 5590, marca: 'Medalla de Oro' },
    makro: { presentacion: '250 g', cantidad_base: 250, precio_regular: 5690, precio_oferta: null, marca: 'Aro' },
  },
  leche_entera: {
    olimpica: { presentacion: '900 ml (bolsa)', cantidad_base: 900, precio_regular: 3690, precio_oferta: 3350, marca: 'Medalla de Oro' },
    makro: { presentacion: '900 ml (bolsa)', cantidad_base: 900, precio_regular: 3450, precio_oferta: null, marca: 'Aro' },
  },
  yogur_natural: {
    olimpica: { presentacion: '500 ml', cantidad_base: 500, precio_regular: 5190, precio_oferta: 4690, marca: 'Olímpica' },
    makro: { presentacion: '500 ml', cantidad_base: 500, precio_regular: 4790, precio_oferta: null, marca: 'Aro' },
  },
  mantequilla: {
    olimpica: { presentacion: '125 g', cantidad_base: 125, precio_regular: 4650, precio_oferta: 4190, marca: 'Colanta' },
    makro: { presentacion: '125 g', cantidad_base: 125, precio_regular: 4290, precio_oferta: null, marca: 'Aro' },
  },
  aceite_vegetal: {
    olimpica: { presentacion: '500 ml', cantidad_base: 500, precio_regular: 4290, precio_oferta: 3890, marca: 'Medalla de Oro' },
    makro: { presentacion: '500 ml', cantidad_base: 500, precio_regular: 3950, precio_oferta: 3690, marca: 'Aro' },
  },
  sal: {
    olimpica: { presentacion: '500 g', cantidad_base: 500, precio_regular: 1290, precio_oferta: null, marca: 'Refisal' },
    makro: { presentacion: '500 g', cantidad_base: 500, precio_regular: 1150, precio_oferta: null, marca: 'Aro' },
  },
  panela: {
    olimpica: { presentacion: '450 g (1 bloque)', cantidad_base: 450, precio_regular: 2850, precio_oferta: 2550, marca: 'Medalla de Oro' },
    makro: { presentacion: '450 g (1 bloque)', cantidad_base: 450, precio_regular: 2690, precio_oferta: null, marca: 'Aro' },
  },
  salsa_tomate: {
    olimpica: { presentacion: '200 g (doypack)', cantidad_base: 200, precio_regular: 2690, precio_oferta: 2350, marca: 'Medalla de Oro' },
    makro: { presentacion: '200 g (doypack)', cantidad_base: 200, precio_regular: 2390, precio_oferta: null, marca: 'Aro' },
  },
  lomo_cerdo: {
    olimpica: { presentacion: '500 g', cantidad_base: 500, precio_regular: 18500, precio_oferta: null, marca: 'Olímpica' },
    makro: { presentacion: '500 g', cantidad_base: 500, precio_regular: 15900, precio_oferta: null, marca: 'Aro' },
  },
  chuleta_cerdo: {
    olimpica: { presentacion: '500 g', cantidad_base: 500, precio_regular: 15700, precio_oferta: 10205, marca: 'Olímpica' },
    makro: { presentacion: '500 g', cantidad_base: 500, precio_regular: 10900, precio_oferta: null, marca: 'Aro' },
  },
};

export const INGREDIENTS_DATASET: Ingredient[] = BASE_INGREDIENTS.map((item) => {
  const regional = REGIONAL_STORE_FALLBACKS[item.id];
  return {
    ...item,
    precios: {
      ...item.precios,
      ...(regional
        ? {
            olimpica: regional.olimpica,
            makro: regional.makro,
          }
        : {}),
    },
  };
});

export const INGREDIENTS_BY_ID: Record<string, Ingredient> = Object.fromEntries(
  INGREDIENTS_DATASET.map((item) => [item.id, item])
);
