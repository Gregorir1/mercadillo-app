import React from 'react';

export const APP_LOGO_URL =
  '/assets/aistudio/Gemini_Generated_Image_481e75a6e4b0062c_7f509a53.jpeg';

export const AvatarIllustration: React.FC<{ name?: string; className?: string }> = ({
  className = 'w-11 h-11',
}) => {
  return (
    <div
      className={`${className} rounded-full overflow-hidden bg-[#B5A6F8] shrink-0 ring-2 ring-[#141416]/8 shadow-xs`}
    >
      <img
        src={APP_LOGO_URL}
        alt="Logo de Mercadillo"
        referrerPolicy="no-referrer"
        className="w-full h-full object-cover scale-110"
      />
    </div>
  );
};
