import React, { useEffect, useState } from 'react';
import { Utensils } from 'lucide-react';
import { RECIPES_BY_ID } from '../data/recipes';
import { MealType, Recipe } from '../types/mercadillo';

const PASTEL_FALLBACK_BY_MEAL: Record<
  MealType,
  { container: string; iconBg: string; text: string }
> = {
  desayuno: {
    container: 'bg-gradient-to-br from-[#B4D4FB] to-[#9DC5FA]',
    iconBg: 'bg-white/60 text-[#141416]/75',
    text: 'text-[#141416]/75',
  },
  almuerzo: {
    container: 'bg-gradient-to-br from-[#F7BA4E] to-[#EEAA35]',
    iconBg: 'bg-white/55 text-[#141416]/75',
    text: 'text-[#141416]/80',
  },
  cena: {
    container: 'bg-gradient-to-br from-[#F4B4E4] to-[#EE97D8]',
    iconBg: 'bg-white/60 text-[#141416]/75',
    text: 'text-[#141416]/75',
  },
};

export function getRecipePhotoUrl(recipe: Recipe): string {
  return RECIPES_BY_ID[recipe.id]?.imagen ?? recipe.imagen ?? '';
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
  const src = getRecipePhotoUrl(recipe);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [recipe.id, src]);

  const pastel = PASTEL_FALLBACK_BY_MEAL[recipe.tipo] ?? PASTEL_FALLBACK_BY_MEAL.almuerzo;

  if (!src || hasError) {
    return (
      <div
        role="img"
        aria-label={`Plato: ${recipe.nombre}`}
        className={`${className} ${pastel.container} flex flex-col items-center justify-center gap-2 p-3 text-center overflow-hidden`}
      >
        <span
          className={`w-10 h-10 rounded-full ${pastel.iconBg} flex items-center justify-center shrink-0`}
        >
          <Utensils className="w-4 h-4" />
        </span>
        <span className={`text-[11px] font-bold leading-tight line-clamp-2 ${pastel.text}`}>
          {recipe.nombre}
        </span>
      </div>
    );
  }

  return (
    <div className={`${className} ${pastel.container} overflow-hidden relative`}>
      <img
        key={`${recipe.id}-${src}`}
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
