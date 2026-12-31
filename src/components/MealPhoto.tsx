import React, { useState } from 'react';
import { Utensils } from 'lucide-react';
import { Recipe } from '../types/mercadillo';

const PHOTO_ARROZ_POLLO = '/src/assets/images/colombian_arroz_pollo_1798682690861.jpg';
const PHOTO_HUEVOS_AREPA = '/src/assets/images/colombian_huevos_arepa_1798682691877.jpg';
const PHOTO_LENTEJAS_MADURO = '/src/assets/images/colombian_lentejas_maduro_1798682692095.jpg';
const PHOTO_CARNE_CRIOLLA = '/src/assets/images/colombian_carne_criolla_1798682691722.jpg';
const PHOTO_PASTA_ATUN = '/src/assets/images/colombian_pasta_atun_1798682694294.jpg';
const PHOTO_SANDWICH_DESAYUNO = '/src/assets/images/colombian_sandwich_desayuno_1798682693517.jpg';

const PHOTO_BY_RECIPE_ID: Partial<Record<string, string>> = {
  alm_arroz_pollo_vegetales: PHOTO_ARROZ_POLLO,
  alm_arroz_atun_ensalada: PHOTO_ARROZ_POLLO,
  cen_ensalada_pollo_papa: PHOTO_ARROZ_POLLO,
  des_huevos_pericos_arepa: PHOTO_HUEVOS_AREPA,
  des_calentado_huevo_arepa: PHOTO_HUEVOS_AREPA,
  des_arepa_queso_aguapanela: PHOTO_HUEVOS_AREPA,
  des_tortilla_vegetales_arepa: PHOTO_HUEVOS_AREPA,
  des_huevos_jamon_pan: PHOTO_HUEVOS_AREPA,
  cen_arepa_rellena_atun: PHOTO_HUEVOS_AREPA,
  cen_arepa_queso_tomate: PHOTO_HUEVOS_AREPA,
  cen_tortilla_papa_cebolla: PHOTO_HUEVOS_AREPA,
  cen_maduro_queso_huevo: PHOTO_HUEVOS_AREPA,
  alm_lentejas_arroz_maduro: PHOTO_LENTEJAS_MADURO,
  alm_frijoles_arroz_tajadas: PHOTO_LENTEJAS_MADURO,
  cen_crema_zanahoria_papa: PHOTO_LENTEJAS_MADURO,
  cen_bowl_lentejas_ensalada: PHOTO_LENTEJAS_MADURO,
  alm_carne_criolla_papa_arroz: PHOTO_CARNE_CRIOLLA,
  alm_sudado_pollo_papa: PHOTO_CARNE_CRIOLLA,
  alm_tilapia_limon_papa: PHOTO_CARNE_CRIOLLA,
  alm_pasta_bolonesa_criolla: PHOTO_PASTA_ATUN,
  alm_pasta_vegetales_queso: PHOTO_PASTA_ATUN,
  cen_pasta_rapida_tomate_queso: PHOTO_PASTA_ATUN,
  cen_sandwich_jamon_queso: PHOTO_SANDWICH_DESAYUNO,
  des_tostadas_queso_tomate: PHOTO_SANDWICH_DESAYUNO,
  des_avena_banano_panela: PHOTO_SANDWICH_DESAYUNO,
  des_parfait_yogur_papaya: PHOTO_SANDWICH_DESAYUNO,
  des_batido_banano_leche_pan: PHOTO_SANDWICH_DESAYUNO,
};

const PHOTO_BY_KIND: Record<Recipe['ilustracion'], string> = {
  arroz_pollo: PHOTO_ARROZ_POLLO,
  ensalada: PHOTO_ARROZ_POLLO,
  huevos_arepa: PHOTO_HUEVOS_AREPA,
  arepa_queso: PHOTO_HUEVOS_AREPA,
  lentejas: PHOTO_LENTEJAS_MADURO,
  crema: PHOTO_LENTEJAS_MADURO,
  carne_papa: PHOTO_CARNE_CRIOLLA,
  tilapia: PHOTO_CARNE_CRIOLLA,
  pasta: PHOTO_PASTA_ATUN,
  sandwich: PHOTO_SANDWICH_DESAYUNO,
  avena_banano: PHOTO_SANDWICH_DESAYUNO,
  yogur_fruta: PHOTO_SANDWICH_DESAYUNO,
};

export function getRecipePhotoUrl(recipe: Recipe): string {
  return PHOTO_BY_RECIPE_ID[recipe.id] ?? PHOTO_BY_KIND[recipe.ilustracion] ?? PHOTO_ARROZ_POLLO;
}

interface MealPhotoProps {
  recipe: Recipe;
  className?: string;
  priority?: boolean;
}

export const MealPhoto: React.FC<MealPhotoProps> = ({
  recipe,
  className = 'w-full h-36 rounded-[20px]',
  priority = false,
}) => {
  const [hasError, setHasError] = useState(false);
  const src = getRecipePhotoUrl(recipe);

  if (hasError) {
    return (
      <div
        className={`${className} bg-[#141416]/8 flex flex-col items-center justify-center gap-1.5 text-[#141416]/60 p-3 text-center overflow-hidden`}
      >
        <Utensils className="w-5 h-5" />
        <span className="text-[11px] font-semibold line-clamp-1">{recipe.nombre}</span>
      </div>
    );
  }

  return (
    <div className={`${className} overflow-hidden bg-[#141416]/8 relative`}>
      <img
        src={src}
        alt={`Fotografía de ${recipe.nombre}`}
        referrerPolicy="no-referrer"
        loading={priority ? 'eager' : 'lazy'}
        onError={() => setHasError(true)}
        className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
};
