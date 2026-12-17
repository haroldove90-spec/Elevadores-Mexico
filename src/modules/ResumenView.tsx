import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useErpStore } from '../store/useErpStore';
import { ModuleId, RoleId } from '../types/erp';
import { computeQuoteFinancials, formatMXN } from '../utils/formatters';

interface ResumenViewProps {
  onOpenPurgeModal: () => void;
}

const MODULE_LABELS: Record<ModuleId, string> = {
  resumen: 'Resumen',
  clientes: 'Clientes (CRM)',
  presupuestos: 'Presupuestos',
  stock: 'Stock',
  proveedores: 'Proveedores',
  facturacion: 'Facturación',
  operaciones: 'Operaciones y Postventa',
  portal_cliente: 'Portal Cliente',
  manual: 'Manual',
};

export const ResumenView: React.FC<ResumenViewProps> = ({ onOpenPurgeModal }) => {
  const {
    activeRole,
    roles,
    users,
    clients,
    elevators,
    quotes,
    inventory,
    purchaseOrders,
    accountsPayable,
    invoices,
    workOrders,
    tickets,
    setActiveModule,
    approveQuoteAsDirector,
    authorizePurchaseOrder,
    addUser,
    toggleUserActive,
    toggleRoleModulePermission,
  } = useErpStore();

  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<RoleId>('ventas');

  const totalBilled = invoices.reduce((acc, inv) => acc + inv.total, 0);
  const totalCollected = invoices.reduce((acc, inv) => acc + inv.paidAmount, 0);
  const totalPayables = accountsPayable.reduce((acc, ap) => acc + ap.amount, 0);
  const lowStockItems = inventory.filter((i) => i.available <= i.minStock);
  const criticalTickets = tickets.filter(
    (t) => t.status !== 'Resuelto' && (t.priority === 'Paro total' || t.priority === 'Urgente')
  );
  const pendingDirectorQuotes = quotes.filter(
    (q) => q.requiresDirectorApproval && !q.directorApproved && q.status !== 'Rechazado'
  );
  const pendingAuthPOs = purchaseOrders.filter((po) => po.status === 'Pendiente autorización');

  const estimatedProfitability = quotes
    .filter((q) => q.status === 'Aprobado')
    .reduce((acc, q) => {
      const f = computeQuoteFinancials(q.items, q.laborCost, q.marginPercent);
      return acc + f.marginAmount;
    }, 0);

  const workflowStages = [
    {
      step: '01',
      title: 'Captación y CRM',
      metric: `${clients.length} clientes · ${elevators.length} equipos`,
      module: 'clientes' as ModuleId,
    },
    {
      step: '02',
      title: 'Presupuestos',
      metric: `${quotes.length} cotizaciones · ${quotes.filter((q) => q.status === 'Aprobado').length} aprobadas`,
      module: 'presupuestos' as ModuleId,
    },
    {
      step: '03',
      title: 'Stock y Compras',
      metric: `${lowStockItems.length} alertas stock · ${purchaseOrders.length} OC`,
      module: 'stock' as ModuleId,
    },
    {
      step: '04',
      title: 'Fabricación / Obra',
      metric: `${workOrders.filter((w) => w.phase !== 'Concluida').length} órdenes activas`,
      module: 'operaciones' as ModuleId,
    },
    {
      step: '05',
      title: 'Facturación',
      metric: `${formatMXN(totalCollected)} cobrado`,
      module: 'facturacion' as ModuleId,
    },
    {
      step: '06',
      title: 'Postventa',
      metric: `${tickets.filter((t) => t.status !== 'Resuelto').length} tickets abiertos`,
      module: 'operaciones' as ModuleId,
    },
  ];

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;
    addUser({
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      roleId: newUserRole,
      active: true,
    });
    setNewUserName('');
    setNewUserEmail('');
  };

  const maxBar = Math.max(totalBilled, totalPayables, 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Panel Operativo y Financiero</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Flujo integral desde prospección hasta mantenimiento preventivo
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenPurgeModal}
          className="inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-medium text-red-700 hover:bg-red-50 transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <Trash2 className="w-4 h-4" />
          <span>Borrar datos de muestra</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Facturación emitida</div>
          <div className="mt-2 font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {formatMXN(totalBilled)}
          </div>
          <div className="mt-1.5 text-xs text-slate-600 font-mono tabular-nums">
            Cobrado: {formatMXN(totalCollected)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Utilidad bruta proyectos aprobados</div>
          <div className="mt-2 font-mono text-2xl font-bold text-emerald-700 tabular-nums">
            {formatMXN(estimatedProfitability)}
          </div>
          <div className="mt-1.5 text-xs text-slate-600 font-mono tabular-nums">
            Egresos proveedores: {formatMXN(totalPayables)}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Alertas de almacén</div>
          <div className="mt-2 font-mono text-2xl font-bold text-amber-700 tabular-nums">
            {lowStockItems.length}
          </div>
          <div className="mt-1.5 text-xs text-slate-600">
            Insumos en o por debajo de stock mínimo
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs font-medium text-slate-500">Tickets críticos postventa</div>
          <div className="mt-2 font-mono text-2xl font-bold text-red-700 tabular-nums">
            {criticalTickets.length}
          </div>
          <div className="mt-1.5 text-xs text-slate-600">
            Paro total o atención urgente en campo
          </div>
        </div>
      </div>

      {/* End-to-End Workflow Pipeline */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">
          Flujo de Trabajo Principal (End-to-End)
        </h2>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {workflowStages.map((st) => (
            <button
              key={st.step}
              type="button"
              onClick={() => setActiveModule(st.module)}
              className="group rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 text-left hover:border-blue-700 hover:bg-blue-50/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-semibold text-blue-700">{st.step}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-700" />
              </div>
              <div className="mt-1.5 text-sm font-semibold text-slate-900">{st.title}</div>
              <div className="mt-1 text-xs text-slate-600 font-mono tabular-nums">
                {st.metric}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Income vs Expenses + Director Authorizations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Ingresos vs. Egresos (Facturación vs. Compras)
            </h2>
            <button
              type="button"
              onClick={() => setActiveModule('facturacion')}
              className="text-xs font-medium text-blue-700 hover:underline"
            >
              Ver detalle
            </button>
          </div>
          <div className="space-y-4 pt-2">
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-700">Facturación emitida a clientes</span>
                <span className="font-mono font-semibold text-slate-900 tabular-nums">
                  {formatMXN(totalBilled)}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-blue-700 rounded-full"
                  style={{ width: `${Math.round((totalBilled / maxBar) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-700">Cobranza efectivamente ingresada</span>
                <span className="font-mono font-semibold text-emerald-700 tabular-nums">
                  {formatMXN(totalCollected)}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-emerald-600 rounded-full"
                  style={{ width: `${Math.round((totalCollected / maxBar) * 100)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <span className="font-medium text-slate-700">Cuentas por pagar a proveedores</span>
                <span className="font-mono font-semibold text-amber-700 tabular-nums">
                  {formatMXN(totalPayables)}
                </span>
              </div>
              <div className="h-3 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-amber-600 rounded-full"
                  style={{ width: `${Math.round((totalPayables / maxBar) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Autorizaciones pendientes de Dirección
            </h2>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              {pendingDirectorQuotes.length + pendingAuthPOs.length} pendientes
            </span>
          </div>

          {pendingDirectorQuotes.length === 0 && pendingAuthPOs.length === 0 ? (
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Sin presupuestos mayores ni órdenes de compra pendientes de autorización.</span>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingDirectorQuotes.map((q) => {
                const fin = computeQuoteFinancials(q.items, q.laborCost, q.marginPercent);
                return (
                  <div
                    key={q.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-slate-200 p-3.5"
                  >
                    <div>
                      <div className="text-xs font-mono text-slate-500">
                        Presupuesto mayor · {q.folio}
                      </div>
                      <div className="text-sm font-semibold text-slate-900">{q.projectTitle}</div>
                      <div className="text-xs font-mono text-slate-700 tabular-nums">
                        Total: {formatMXN(fin.total)}
                      </div>
                    </div>
                    {activeRole === 'admin' ? (
                      <button
                        type="button"
                        onClick={() => approveQuoteAsDirector(q.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-2 text-xs font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0 min-h-[40px]"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Autorizar presupuesto</span>
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-amber-700">
                        Requiere Dirección General
                      </span>
                    )}
                  </div>
                );
              })}

              {pendingAuthPOs.map((po) => {
                const amount = po.lines.reduce((a, l) => a + l.orderedQty * l.unitPrice, 0);
                return (
                  <div
                    key={po.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-slate-200 p-3.5"
                  >
                    <div>
                      <div className="text-xs font-mono text-slate-500">
                        Orden de compra · {po.folio}
                      </div>
                      <div className="text-xs font-mono text-slate-700 tabular-nums">
                        Subtotal: {formatMXN(amount)}
                      </div>
                    </div>
                    {activeRole === 'admin' ? (
                      <button
                        type="button"
                        onClick={() => authorizePurchaseOrder(po.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap shrink-0 min-h-[40px]"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Autorizar OC</span>
                      </button>
                    ) : (
                      <span className="text-xs font-medium text-amber-700">
                        En espera de autorización
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {lowStockItems.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3.5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-amber-900">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  {lowStockItems.length} artículo(s) en punto de reorden:{' '}
                  {lowStockItems.map((i) => i.sku).join(', ')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('stock')}
                className="text-xs font-semibold text-amber-900 underline whitespace-nowrap"
              >
                Ir a Stock
              </button>
            </div>
          )}
        </section>
      </div>

      {/* Admin Only: Users & Permissions Management */}
      {activeRole === 'admin' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Gestión de Usuarios y Permisos por Rol
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Control exclusivo de Dirección General para habilitar accesos y cuentas operativas
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="space-y-4">
              <form onSubmit={handleAddUser} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Nombre completo"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                />
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="correo@empresa.mx"
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
                />
                <div className="flex gap-2">
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value as RoleId)}
                    className="flex-1 rounded-lg border border-slate-300 px-2.5 py-2 text-xs bg-white focus:border-blue-700 focus:outline-none"
                  >
                    {roles.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-lg bg-blue-700 px-3 py-2 text-white hover:bg-blue-800 min-h-[40px]"
                    title="Agregar usuario"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </form>

              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {users.length === 0 ? (
                  <div className="p-4 text-xs text-slate-500 text-center">
                    No hay usuarios registrados. Agrega el primero arriba.
                  </div>
                ) : (
                  users.map((u) => (
                    <div
                      key={u.id}
                      className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-slate-900 truncate">{u.name}</div>
                        <div className="text-xs text-slate-500 truncate">
                          {u.email} · {roles.find((r) => r.id === u.roleId)?.name}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleUserActive(u.id)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 ${
                          u.active
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600 border border-slate-200'
                        }`}
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>{u.active ? 'Activo' : 'Inactivo'}</span>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-left text-slate-600">
                    <th className="py-2.5 px-3 font-semibold">Rol</th>
                    {(['clientes', 'presupuestos', 'stock', 'proveedores', 'facturacion', 'operaciones'] as ModuleId[]).map(
                      (m) => (
                        <th key={m} className="py-2.5 px-2 text-center font-semibold">
                          {MODULE_LABELS[m].split(' ')[0]}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {roles
                    .filter((r) => r.id !== 'cliente')
                    .map((r) => (
                      <tr key={r.id}>
                        <td className="py-2.5 px-3 font-medium text-slate-900">{r.name}</td>
                        {(['clientes', 'presupuestos', 'stock', 'proveedores', 'facturacion', 'operaciones'] as ModuleId[]).map(
                          (m) => {
                            const checked = r.allowedModules.includes(m);
                            return (
                              <td key={m} className="py-2.5 px-2 text-center">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  disabled={r.id === 'admin'}
                                  onChange={() => toggleRoleModulePermission(r.id, m)}
                                  className="h-4 w-4 accent-blue-700 cursor-pointer"
                                  aria-label={`Permiso ${m} para ${r.name}`}
                                />
                              </td>
                            );
                          }
                        )}
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
