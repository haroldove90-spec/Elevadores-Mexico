import React, { useState } from 'react';
import {
  BookOpen,
  Building2,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Database,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  Package,
  Receipt,
  Truck,
  UserCircle,
  Wrench,
  X,
} from 'lucide-react';
import { useErpStore } from '../store/useErpStore';
import { ModuleId } from '../types/erp';
import { BrandLogo } from './BrandLogo';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';
import { SupabaseConfigModal } from './SupabaseConfigModal';
import { ResumenView } from '../modules/ResumenView';
import { ClientesView } from '../modules/ClientesView';
import { PresupuestosView } from '../modules/PresupuestosView';
import { StockView } from '../modules/StockView';
import { ProveedoresView } from '../modules/ProveedoresView';
import { FacturacionView } from '../modules/FacturacionView';
import { OperacionesView } from '../modules/OperacionesView';
import { PortalClienteView } from '../modules/PortalClienteView';
import { ManualView } from '../modules/ManualView';

const NAV_ITEMS: {
  id: ModuleId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'resumen', label: 'Resumen', shortLabel: 'Inicio', icon: LayoutDashboard },
  { id: 'clientes', label: 'Clientes (CRM)', shortLabel: 'Clientes', icon: Building2 },
  { id: 'presupuestos', label: 'Presupuestos', shortLabel: 'Cotizar', icon: Calculator },
  { id: 'stock', label: 'Stock e Inventario', shortLabel: 'Stock', icon: Package },
  { id: 'proveedores', label: 'Proveedores y Compras', shortLabel: 'Compras', icon: Truck },
  { id: 'facturacion', label: 'Facturación y Cobranza', shortLabel: 'Facturas', icon: Receipt },
  { id: 'operaciones', label: 'Operaciones y Postventa', shortLabel: 'Obra', icon: Wrench },
  { id: 'portal_cliente', label: 'Portal de Cliente', shortLabel: 'Mi Portal', icon: UserCircle },
  { id: 'manual', label: 'Manual del Usuario', shortLabel: 'Manual', icon: BookOpen },
];

export const DashboardShell: React.FC = () => {
  const { activeRole, activeModule, roles, setActiveRole, setActiveModule } = useErpStore();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showPurgeModal, setShowPurgeModal] = useState(false);
  const [showMobileMore, setShowMobileMore] = useState(false);

  const currentRole = roles.find((r) => r.id === activeRole);
  const allowedItems = NAV_ITEMS.filter((item) =>
    currentRole?.allowedModules.includes(item.id)
  );

  // Mobile bottom bar holds up to 4 items + "Más" sheet trigger if > 4 items
  const needsMoreDrawer = allowedItems.length > 4;
  const mobileBarItems = needsMoreDrawer ? allowedItems.slice(0, 4) : allowedItems;
  const mobileMoreItems = needsMoreDrawer ? allowedItems.slice(4) : [];

  const renderModule = () => {
    switch (activeModule) {
      case 'resumen':
        return <ResumenView onOpenPurgeModal={() => setShowPurgeModal(true)} />;
      case 'clientes':
        return <ClientesView />;
      case 'presupuestos':
        return <PresupuestosView />;
      case 'stock':
        return <StockView />;
      case 'proveedores':
        return <ProveedoresView />;
      case 'facturacion':
        return <FacturacionView />;
      case 'operaciones':
        return <OperacionesView />;
      case 'portal_cliente':
        return <PortalClienteView />;
      case 'manual':
        return <ManualView />;
      default:
        return <ResumenView onOpenPurgeModal={() => setShowPurgeModal(true)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Cabecera Institucional Unificada */}
      <header className="no-print sticky top-0 z-30 h-14 sm:h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <BrandLogo size="sm" />
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            |
          </span>
          <span className="hidden sm:inline text-xs md:text-sm font-medium text-slate-600 truncate">
            {currentRole?.name}
          </span>
        </div>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <PWAInstallButton />
          <button
            type="button"
            onClick={() => setActiveRole(null)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <LogOut className="w-4 h-4 text-slate-600" />
            <span className="hidden sm:inline">Cerrar sesión</span>
            <span className="sm:hidden">Salir</span>
          </button>
        </div>
      </header>

      <div className="flex-1 flex">
        {/* Menú Lateral Desplegable en Escritorio */}
        <aside
          className={`no-print hidden lg:flex flex-col border-r border-slate-200 bg-white transition-all duration-150 shrink-0 ${
            sidebarCollapsed ? 'w-[76px]' : 'w-64'
          }`}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
            {!sidebarCollapsed && (
              <span className="text-xs font-semibold text-slate-500 truncate">Módulos</span>
            )}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((c) => !c)}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 ml-auto min-h-[36px] min-w-[36px] flex items-center justify-center"
              title={sidebarCollapsed ? 'Expandir menú' : 'Contraer menú'}
              aria-label={sidebarCollapsed ? 'Expandir menú' : 'Contraer menú'}
            >
              {sidebarCollapsed ? (
                <ChevronRight className="w-4 h-4" />
              ) : (
                <ChevronLeft className="w-4 h-4" />
              )}
            </button>
          </div>

          <nav className="flex-1 p-3 space-y-1">
            {allowedItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeModule === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveModule(item.id)}
                  title={item.label}
                  className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors min-h-[44px] ${
                    isActive
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>

          <div className="p-3 border-t border-slate-200 space-y-1">
            <button
              type="button"
              onClick={() => setShowPurgeModal(true)}
              title="Borrar datos de muestra y Supabase"
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors min-h-[40px] ${
                sidebarCollapsed ? 'justify-center px-2' : ''
              }`}
            >
              <Database className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span className="truncate">Datos y Supabase</span>}
            </button>
            <button
              type="button"
              onClick={() => setActiveRole(null)}
              title="Cerrar sesión"
              className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors min-h-[40px] ${
                sidebarCollapsed ? 'justify-center px-2' : ''
              }`}
            >
              <LogOut className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span className="truncate">Cambiar de rol</span>}
            </button>
          </div>
        </aside>

        {/* Main Content Viewport */}
        <main className="flex-1 min-w-0 px-4 py-5 sm:px-6 lg:px-8 pb-24 lg:pb-10">
          <div className="mb-4 sm:hidden text-xs font-medium text-slate-500">
            Rol activo: <span className="text-slate-900">{currentRole?.name}</span>
          </div>
          <div className="max-w-7xl mx-auto">{renderModule()}</div>
        </main>
      </div>

      {/* Navegación Móvil y Tablet (Fixed Bottom Bar) */}
      <nav
        aria-label="Navegación principal móvil"
        className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div
          className="grid items-center h-16"
          style={{
            gridTemplateColumns: `repeat(${
              mobileBarItems.length + (needsMoreDrawer ? 1 : 0)
            }, minmax(0, 1fr))`,
          }}
        >
          {mobileBarItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeModule === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveModule(item.id);
                  setShowMobileMore(false);
                }}
                className={`flex flex-col items-center justify-center min-h-[44px] py-1 px-1 transition-colors ${
                  isActive ? 'text-blue-700 font-semibold' : 'text-slate-600'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] leading-tight mt-1 truncate max-w-full">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}

          {needsMoreDrawer && (
            <button
              type="button"
              onClick={() => setShowMobileMore(true)}
              className={`flex flex-col items-center justify-center min-h-[44px] py-1 px-1 transition-colors ${
                mobileMoreItems.some((m) => m.id === activeModule)
                  ? 'text-blue-700 font-semibold'
                  : 'text-slate-600'
              }`}
            >
              <MoreHorizontal className="w-5 h-5" />
              <span className="text-[10px] leading-tight mt-1">Más</span>
            </button>
          )}
        </div>
      </nav>

      {/* Mobile "Más" Bottom Sheet */}
      {showMobileMore && (
        <div className="lg:hidden fixed inset-0 z-50 flex items-end bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full rounded-t-2xl bg-white border-t border-slate-200 p-5 pb-8 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-slate-900">Más módulos y ajustes</span>
              <button
                type="button"
                onClick={() => setShowMobileMore(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {mobileMoreItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeModule === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveModule(item.id);
                      setShowMobileMore(false);
                    }}
                    className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-medium min-h-[48px] ${
                      isActive
                        ? 'border-blue-700 bg-blue-50 text-blue-800'
                        : 'border-slate-200 bg-white text-slate-800'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setShowMobileMore(false);
                  setShowPurgeModal(true);
                }}
                className="flex items-center gap-2.5 rounded-xl border border-red-200 bg-red-50/60 p-3 text-left text-xs font-medium text-red-700 min-h-[48px]"
              >
                <Database className="w-4 h-4 shrink-0" />
                <span>Datos y Supabase</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showPurgeModal && <SupabaseConfigModal onClose={() => setShowPurgeModal(false)} />}
      <OfflineIndicator />
    </div>
  );
};
