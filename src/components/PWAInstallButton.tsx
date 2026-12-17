import React, { useState } from 'react';
import { Download, Monitor, Share, Smartphone, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
    } else {
      setShowGuide(true);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
        title="Instalar Elevadores México como aplicación"
      >
        <Download className="w-4 h-4 shrink-0" />
        <span>Instalar</span>
      </button>

      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-lg font-semibold text-slate-900">
                Instalar Elevadores México
              </h3>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 min-h-[40px] min-w-[40px] flex items-center justify-center"
                aria-label="Cerrar"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-4 text-sm text-slate-600">
              {isIOS ? (
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <Share className="w-4 h-4 text-blue-700" />
                    <span>iPhone / iPad (Safari)</span>
                  </div>
                  <p>1. Toca el botón <strong>Compartir</strong> en la barra inferior de Safari.</p>
                  <p>2. Desplázate y selecciona <strong>Agregar a inicio</strong>.</p>
                  <p>3. Confirma tocando <strong>Agregar</strong> en la esquina superior.</p>
                </div>
              ) : (
                <>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <Smartphone className="w-4 h-4 text-blue-700" />
                      <span>Android (Chrome / Edge)</span>
                    </div>
                    <p>
                      Abre el menú del navegador (<strong>⋮</strong>) y selecciona{' '}
                      <strong>Instalar aplicación</strong> o <strong>Agregar a pantalla principal</strong>.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-1.5">
                    <div className="flex items-center gap-2 font-semibold text-slate-900">
                      <Monitor className="w-4 h-4 text-blue-700" />
                      <span>Computadora (Windows / Mac)</span>
                    </div>
                    <p>
                      Haz clic en el ícono de instalación en la barra de direcciones del navegador o abre el menú{' '}
                      <strong>Instalar Elevadores México</strong>.
                    </p>
                  </div>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full rounded-lg bg-slate-900 py-2.5 text-sm font-medium text-white hover:bg-slate-800 transition-colors min-h-[44px]"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div className="fixed bottom-20 lg:bottom-4 left-4 z-50 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-medium text-white shadow-md">
      Sin conexión — Trabajando con datos locales guardados
    </div>
  );
};
