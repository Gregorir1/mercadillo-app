import React from 'react';

export const APP_LOGO_URL = '/assets/aistudio/Icon_3561efb9.png';

export const AvatarIllustration: React.FC<{ name?: string; className?: string }> = ({
  className = 'w-11 h-11',
}) => {
  return (
    <div
      className={`${className} rounded-full overflow-hidden bg-[#BDA9FC] shrink-0 ring-2 ring-[#141416]/8 shadow-xs`}
    >
      <img
        src={APP_LOGO_URL}
        alt="Ícono oficial de Mercadillo"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover object-center"
      />
    </div>
  );
};
