import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, Database, RotateCcw, Trash2, X } from 'lucide-react';
import { DEFAULT_SUPABASE_TABLES, PurgeResult, useErpStore } from '../store/useErpStore';

interface SupabaseConfigModalProps {
  onClose: () => void;
}

export const SupabaseConfigModal: React.FC<SupabaseConfigModalProps> = ({ onClose }) => {
  const {
    supabaseConfig,
    saveSupabaseConfig,
    clearAllSampleData,
    restoreSampleData,
    sampleCleared,
  } = useErpStore();

  const [url, setUrl] = useState(supabaseConfig.url);
  const [anonKey, setAnonKey] = useState(supabaseConfig.anonKey);
  const [tablesText, setTablesText] = useState(
    (supabaseConfig.tables || DEFAULT_SUPABASE_TABLES).join(', ')
  );
  const [purgeMode, setPurgeMode] = useState<'sample_only' | 'all_records'>('sample_only');
  const [confirmStep, setConfirmStep] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PurgeResult | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSaveConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const tables = tablesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    saveSupabaseConfig({
      url: url.trim(),
      anonKey: anonKey.trim(),
      tables: tables.length ? tables : DEFAULT_SUPABASE_TABLES,
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const handleExecutePurge = async () => {
    setLoading(true);
    const tables = tablesText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    saveSupabaseConfig({
      url: url.trim(),
      anonKey: anonKey.trim(),
      tables: tables.length ? tables : DEFAULT_SUPABASE_TABLES,
    });
    const res = await clearAllSampleData(purgeMode);
    setResult(res);
    setConfirmStep(false);
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden my-auto">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-blue-700" />
            <h3 className="text-base font-semibold text-slate-900">
              Gestión de Datos de Muestra y Supabase
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 min-h-[40px] min-w-[40px] flex items-center justify-center"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-6">
          <div className="rounded-lg border border-red-200 bg-red-50/70 p-4 space-y-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
              <div className="text-sm text-slate-800 space-y-1">
                <div className="font-semibold text-red-900">
                  Borrar datos de muestra de todo el sistema
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Al confirmar, el navegador recordará que los datos de muestra fueron eliminados y no
                  volverá a mostrarlos al recargar. Si configuras Supabase abajo, también ejecutará{' '}
                  <span className="font-mono">DELETE</span> en tus tablas remotas.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="purgeMode"
                  checked={purgeMode === 'sample_only'}
                  onChange={() => setPurgeMode('sample_only')}
                />
                <span>Solo datos de muestra (is_sample = true)</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="purgeMode"
                  checked={purgeMode === 'all_records'}
                  onChange={() => setPurgeMode('all_records')}
                />
                <span>Vaciar todos los registros del sistema</span>
              </label>
            </div>

            {!confirmStep ? (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setConfirmStep(true)}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-red-700 min-h-[40px]"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Borrar datos de muestra</span>
                </button>

                {sampleCleared && (
                  <button
                    type="button"
                    onClick={() => {
                      restoreSampleData();
                      setResult(null);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 min-h-[40px]"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restaurar datos demo</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={loading}
                  onClick={handleExecutePurge}
                  className="inline-flex items-center gap-2 rounded-lg bg-red-700 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50 min-h-[40px]"
                >
                  {loading ? 'Eliminando...' : 'Confirmar eliminación permanente'}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmStep(false)}
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 min-h-[40px]"
                >
                  Cancelar
                </button>
              </div>
            )}
          </div>

          {result && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-xs space-y-2">
              <div className="flex items-center gap-2 font-semibold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>
                  Navegador limpiado y bloqueado contra recarga automática de datos de muestra.
                </span>
              </div>
              {result.supabaseAttempted ? (
                <div className="max-h-32 overflow-y-auto space-y-1 font-mono text-[11px]">
                  {result.supabaseResults.map((r) => (
                    <div
                      key={r.table}
                      className={r.ok ? 'text-emerald-800' : 'text-amber-800'}
                    >
                      {r.table}: {r.message}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-emerald-800">
                  Supabase aún no está configurado; cuando agregues tu URL y Anon Key podrás borrar
                  también los registros remotos desde aquí.
                </p>
              )}
            </div>
          )}

          <form onSubmit={handleSaveConfig} className="space-y-3 border-t border-slate-200 pt-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-900">
                Conexión Supabase (Opcional / Futura)
              </h4>
              {savedNotice && (
                <span className="text-xs font-medium text-emerald-700">Configuración guardada</span>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Supabase Project URL
              </label>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://tu-proyecto.supabase.co"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Supabase Anon / Service Key
              </label>
              <input
                type="password"
                value={anonKey}
                onChange={(e) => setAnonKey(e.target.value)}
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono focus:border-blue-700 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Tablas a limpiar en Supabase (separadas por coma)
              </label>
              <input
                type="text"
                value={tablesText}
                onChange={(e) => setTablesText(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs font-mono focus:border-blue-700 focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 min-h-[40px]"
              >
                Guardar configuración Supabase
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
