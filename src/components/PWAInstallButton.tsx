import React, { useState } from 'react';
import { Download, Share, Smartphone, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { APP_LOGO_URL } from './BentoIllustrations';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#141416] text-white font-semibold transition-transform active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
          compact ? 'px-3.5 py-2 text-xs min-h-[40px]' : 'w-full px-5 py-3.5 text-sm min-h-[48px]'
        }`}
      >
        <Download className="w-4 h-4" />
        <span>Instalar Mercadillo</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowGuide(true)}
          className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#141416] text-white font-semibold transition-transform active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer ${
            compact ? 'px-3.5 py-2 text-xs min-h-[40px]' : 'w-full px-5 py-3.5 text-sm min-h-[48px]'
          }`}
        >
          <Smartphone className="w-4 h-4" />
          <span>Instalar en iPhone</span>
        </button>

        {showGuide && (
          <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#141416]/50 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-[28px] bg-white p-6 shadow-2xl">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-lg font-bold text-[#141416]">
                  Instalar en tu iPhone
                </h3>
                <button
                  type="button"
                  onClick={() => setShowGuide(false)}
                  aria-label="Cerrar"
                  className="w-10 h-10 rounded-full bg-[#F4F4F6] flex items-center justify-center text-[#141416] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-3 text-sm text-[#141416]/80">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#B5A6F8]/40 text-[#141416] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Toca el botón <strong className="text-[#141416]">Compartir</strong>{' '}
                    <Share className="w-3.5 h-3.5 inline-block mx-0.5" /> en la barra inferior de Safari.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#B5A6F8]/40 text-[#141416] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Desliza hacia abajo y selecciona{' '}
                    <strong className="text-[#141416]">Agregar a inicio</strong>.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="mt-5 w-full min-h-[46px] rounded-full bg-[#141416] text-white text-sm font-semibold cursor-pointer"
              >
                Entendido
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  // Fallback informativo discreto en Ajustes (cuando el navegador ya soporta menú o no disparó beforeinstallprompt aún)
  if (!compact) {
    return (
      <div className="rounded-[22px] bg-[#F6F6F8] p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <img
            src={APP_LOGO_URL}
            alt="Ícono de Mercadillo"
            referrerPolicy="no-referrer"
            className="w-11 h-11 rounded-2xl object-cover shrink-0 shadow-xs"
          />
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#141416]">Instala Mercadillo en tu celular</p>
            <p className="text-xs text-[#141416]/65 leading-snug">
              Desde el menú de tu navegador elige «Agregar a pantalla de inicio».
            </p>
          </div>
        </div>
      </div>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#141416] text-white px-4 py-2 text-xs font-medium shadow-lg whitespace-nowrap"
    >
      Modo sin conexión · Usando tus datos locales
    </div>
  );
};
