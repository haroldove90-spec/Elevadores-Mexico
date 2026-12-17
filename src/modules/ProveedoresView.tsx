import React, { useState } from 'react';
import { CheckCircle2, PackageCheck, Plus, ShoppingCart, Truck, X } from 'lucide-react';
import { useErpStore } from '../store/useErpStore';
import { PurchaseOrder } from '../types/erp';
import { formatMXN, formatShortDate } from '../utils/formatters';

export const ProveedoresView: React.FC = () => {
  const {
    activeRole,
    suppliers,
    inventory,
    purchaseOrders,
    accountsPayable,
    workOrders,
    addSupplier,
    createPurchaseOrder,
    authorizePurchaseOrder,
    receivePurchaseOrder,
    payAccountPayable,
  } = useErpStore();

  const [section, setSection] = useState<'ordenes' | 'directorio' | 'comparativa' | 'cxp'>(
    activeRole === 'facturacion' ? 'cxp' : 'ordenes'
  );
  const [showNewSupplier, setShowNewSupplier] = useState(false);
  const [showNewPo, setShowNewPo] = useState(false);
  const [receivingPo, setReceivingPo] = useState<PurchaseOrder | null>(null);

  // New Supplier Form
  const [supName, setSupName] = useState('');
  const [supRfc, setSupRfc] = useState('');
  const [supLead, setSupLead] = useState(7);
  const [supCredit, setSupCredit] = useState(30);
  const [supContact, setSupContact] = useState('');
  const [supEmail, setSupEmail] = useState('');
  const [supPhone, setSupPhone] = useState('');

  // New PO Form
  const [poSupplierId, setPoSupplierId] = useState(suppliers[0]?.id || '');
  const [poWorkOrderId, setPoWorkOrderId] = useState('');
  const [poExpected, setPoExpected] = useState('2026-12-28');
  const [poItemId, setPoItemId] = useState(inventory[0]?.id || '');
  const [poQty, setPoQty] = useState(2);

  // Reception Modal
  const [recQtys, setRecQtys] = useState<Record<string, number>>({});
  const [recInvoiceRef, setRecInvoiceRef] = useState('');

  const handleAddSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim()) return;
    addSupplier({
      name: supName.trim(),
      rfc: supRfc.trim().toUpperCase() || 'XAXX010101000',
      leadTimeDays: Number(supLead),
      creditDays: Number(supCredit),
      contactName: supContact.trim(),
      email: supEmail.trim(),
      phone: supPhone.trim(),
      catalogPrices: [],
    });
    setShowNewSupplier(false);
    setSupName('');
    setSupRfc('');
  };

  const handleCreatePo = (e: React.FormEvent) => {
    e.preventDefault();
    const item = inventory.find((i) => i.id === poItemId);
    const sup = suppliers.find((s) => s.id === poSupplierId);
    if (!item || !sup) return;
    const supPrice =
      sup.catalogPrices.find((p) => p.inventoryItemId === item.id)?.unitPrice || item.unitCost;

    createPurchaseOrder({
      supplierId: sup.id,
      linkedWorkOrderId: poWorkOrderId || undefined,
      expectedDate: poExpected,
      lines: [{ inventoryItemId: item.id, orderedQty: Number(poQty), unitPrice: supPrice }],
    });
    setShowNewPo(false);
  };

  const openReceiveModal = (po: PurchaseOrder) => {
    const initial: Record<string, number> = {};
    po.lines.forEach((l) => {
      initial[l.inventoryItemId] = Math.max(0, l.orderedQty - l.receivedQty);
    });
    setRecQtys(initial);
    setRecInvoiceRef('');
    setReceivingPo(po);
  };

  const handleConfirmReception = (e: React.FormEvent) => {
    e.preventDefault();
    if (!receivingPo) return;
    const lines = Object.entries(recQtys).map(([inventoryItemId, qtyNow]) => ({
      inventoryItemId,
      qtyNow: Number(qtyNow),
    }));
    receivePurchaseOrder(receivingPo.id, lines, recInvoiceRef.trim());
    setReceivingPo(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Proveedores y Compras</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Comparativa de precios, órdenes de compra, recepción a stock y cuentas por pagar
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setShowNewSupplier(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 hover:bg-slate-50 min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo proveedor</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setPoSupplierId(suppliers[0]?.id || '');
              setPoItemId(inventory[0]?.id || '');
              setShowNewPo(true);
            }}
            disabled={suppliers.length === 0 || inventory.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50 min-h-[44px]"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>Nueva orden de compra</span>
          </button>
        </div>
      </div>

      {/* Section Filter */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {[
          { id: 'ordenes', label: `Órdenes de Compra (${purchaseOrders.length})` },
          { id: 'directorio', label: `Directorio (${suppliers.length})` },
          { id: 'comparativa', label: 'Comparativa de Precios' },
          { id: 'cxp', label: `Cuentas por Pagar (${accountsPayable.length})` },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setSection(t.id as typeof section)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              section === t.id
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {section === 'ordenes' && (
        <div className="space-y-3">
          {purchaseOrders.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
              <Truck className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="text-base font-semibold text-slate-900">Sin órdenes de compra</h3>
              <p className="text-sm text-slate-600">
                Genera órdenes desde alertas de stock o directamente para un proyecto.
              </p>
            </div>
          ) : (
            purchaseOrders.map((po) => {
              const sup = suppliers.find((s) => s.id === po.supplierId);
              const wo = workOrders.find((w) => w.id === po.linkedWorkOrderId);
              const total = po.lines.reduce((a, l) => a + l.orderedQty * l.unitPrice, 0);
              return (
                <div
                  key={po.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-900">{po.folio}</span>
                        <span aria-hidden="true">·</span>
                        <span>Entrega estimada: {formatShortDate(po.expectedDate)}</span>
                        {wo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-blue-700 font-mono">Proyecto: {wo.folio}</span>
                          </>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-slate-900 mt-0.5">
                        {sup?.name || 'Proveedor'}
                      </h3>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-sm font-bold text-slate-900 tabular-nums mr-2">
                        {formatMXN(total)} + IVA
                      </span>
                      <span
                        className={`text-xs font-semibold ${
                          po.status === 'Recibida total'
                            ? 'text-emerald-700'
                            : po.status === 'Pendiente autorización'
                              ? 'text-amber-700'
                              : 'text-blue-700'
                        }`}
                      >
                        {po.status}
                      </span>

                      {po.status === 'Pendiente autorización' && activeRole === 'admin' && (
                        <button
                          type="button"
                          onClick={() => authorizePurchaseOrder(po.id)}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                        >
                          Autorizar OC
                        </button>
                      )}

                      {po.status !== 'Recibida total' &&
                        po.status !== 'Pendiente autorización' && (
                          <button
                            type="button"
                            onClick={() => openReceiveModal(po)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                          >
                            <PackageCheck className="w-4 h-4" />
                            <span>Recibir mercancía</span>
                          </button>
                        )}
                    </div>
                  </div>
                  <div className="border-t border-slate-100 pt-2.5 text-xs text-slate-600 space-y-1">
                    {po.lines.map((l) => {
                      const inv = inventory.find((i) => i.id === l.inventoryItemId);
                      return (
                        <div key={l.inventoryItemId} className="flex justify-between">
                          <span>
                            {inv?.sku} — {inv?.name}
                          </span>
                          <span className="font-mono tabular-nums">
                            Recibido: {l.receivedQty} / {l.orderedQty} ({formatMXN(l.unitPrice)} c/u)
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {section === 'directorio' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {suppliers.length === 0 ? (
            <div className="col-span-full rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Sin proveedores registrados.
            </div>
          ) : (
            suppliers.map((s) => (
              <div key={s.id} className="rounded-xl border border-slate-200 bg-white p-5 space-y-2">
                <div className="font-semibold text-slate-900">{s.name}</div>
                <div className="font-mono text-xs text-slate-500">RFC: {s.rfc}</div>
                <div className="text-xs text-slate-600">
                  Entrega: {s.leadTimeDays} días · Crédito: {s.creditDays} días
                </div>
                <div className="text-xs text-slate-600 pt-1 border-t border-slate-100">
                  {s.contactName} · {s.email} · {s.phone}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {section === 'comparativa' && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-600">
                  <th className="py-3 px-4 font-semibold">Insumo / Componente</th>
                  {suppliers.map((s) => (
                    <th key={s.id} className="py-3 px-4 text-right font-semibold">
                      {s.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inventory.map((inv) => {
                  const prices = suppliers.map(
                    (s) =>
                      s.catalogPrices.find((p) => p.inventoryItemId === inv.id)?.unitPrice ?? null
                  );
                  const validPrices = prices.filter((p): p is number => p !== null);
                  const minPrice = validPrices.length ? Math.min(...validPrices) : null;
                  return (
                    <tr key={inv.id}>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">{inv.name}</div>
                        <div className="font-mono text-xs text-slate-500">{inv.sku}</div>
                      </td>
                      {suppliers.map((s, idx) => {
                        const p = prices[idx];
                        const isBest = p !== null && p === minPrice;
                        return (
                          <td
                            key={s.id}
                            className={`py-3 px-4 text-right font-mono tabular-nums text-xs ${
                              isBest ? 'font-bold text-emerald-700' : 'text-slate-600'
                            }`}
                          >
                            {p !== null ? `${formatMXN(p)}${isBest ? ' (Mejor)' : ''}` : '—'}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'cxp' && (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-600">
                  <th className="py-3 px-4 font-semibold">Factura Proveedor</th>
                  <th className="py-3 px-4 font-semibold">Proveedor</th>
                  <th className="py-3 px-4 font-semibold">Vencimiento</th>
                  <th className="py-3 px-4 text-right font-semibold">Monto</th>
                  <th className="py-3 px-4 text-right font-semibold">Saldo</th>
                  <th className="py-3 px-4 font-semibold">Estatus</th>
                  <th className="py-3 px-4 text-right font-semibold">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {accountsPayable.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-sm text-slate-500">
                      Sin cuentas por pagar registradas.
                    </td>
                  </tr>
                ) : (
                  accountsPayable.map((ap) => {
                    const sup = suppliers.find((s) => s.id === ap.supplierId);
                    const balance = Math.max(0, ap.amount - ap.paidAmount);
                    return (
                      <tr key={ap.id}>
                        <td className="py-3 px-4 font-mono text-xs font-semibold">
                          {ap.supplierInvoiceRef}
                        </td>
                        <td className="py-3 px-4">{sup?.name || '—'}</td>
                        <td className="py-3 px-4 font-mono text-xs">
                          {formatShortDate(ap.dueDate)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {formatMXN(ap.amount)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                          {formatMXN(balance)}
                        </td>
                        <td className="py-3 px-4 text-xs font-semibold">{ap.status}</td>
                        <td className="py-3 px-4 text-right">
                          {balance > 0 ? (
                            <button
                              type="button"
                              onClick={() => payAccountPayable(ap.id, balance)}
                              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                            >
                              Liquidar
                            </button>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-xs text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Pagada
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Reception */}
      {receivingPo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleConfirmReception}
            className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-5 space-y-4 text-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Recepción de Mercancía — {receivingPo.folio}
              </h3>
              <button
                type="button"
                onClick={() => setReceivingPo(null)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600">
              Ingresa las cantidades recibidas (parcial o total). Se actualizará automáticamente el
              stock disponible, Kardex y cuenta por pagar.
            </p>
            <div className="space-y-2.5">
              {receivingPo.lines.map((l) => {
                const inv = inventory.find((i) => i.id === l.inventoryItemId);
                const pending = Math.max(0, l.orderedQty - l.receivedQty);
                return (
                  <div
                    key={l.inventoryItemId}
                    className="flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-medium text-slate-900">{inv?.name}</div>
                      <div className="text-slate-500">Pendiente por recibir: {pending}</div>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={pending}
                      value={recQtys[l.inventoryItemId] ?? 0}
                      onChange={(e) =>
                        setRecQtys((prev) => ({
                          ...prev,
                          [l.inventoryItemId]: Number(e.target.value),
                        }))
                      }
                      className="w-20 rounded-lg border border-slate-300 px-2.5 py-1.5 font-mono text-right"
                    />
                  </div>
                );
              })}
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Folio de factura o remisión del proveedor
              </label>
              <input
                value={recInvoiceRef}
                onChange={(e) => setRecInvoiceRef(e.target.value)}
                placeholder="Ej. FAC-PROV-2026-102"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReceivingPo(null)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white"
              >
                Confirmar ingreso a stock
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal New Supplier */}
      {showNewSupplier && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddSupplier}
            className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-5 space-y-3 text-sm"
          >
            <h3 className="text-base font-semibold text-slate-900">Alta de Proveedor</h3>
            <input
              required
              placeholder="Razón social del proveedor"
              value={supName}
              onChange={(e) => setSupName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              placeholder="RFC"
              value={supRfc}
              onChange={(e) => setSupRfc(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono uppercase"
            />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-500">Tiempo entrega (días)</label>
                <input
                  type="number"
                  value={supLead}
                  onChange={(e) => setSupLead(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Días de crédito</label>
                <input
                  type="number"
                  value={supCredit}
                  onChange={(e) => setSupCredit(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
                />
              </div>
            </div>
            <input
              placeholder="Nombre de contacto"
              value={supContact}
              onChange={(e) => setSupContact(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              type="email"
              placeholder="Correo de pedidos"
              value={supEmail}
              onChange={(e) => setSupEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              placeholder="Teléfono"
              value={supPhone}
              onChange={(e) => setSupPhone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewSupplier(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white"
              >
                Guardar proveedor
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal New PO */}
      {showNewPo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreatePo}
            className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-5 space-y-3 text-sm"
          >
            <h3 className="text-base font-semibold text-slate-900">Generar Orden de Compra</h3>
            <select
              value={poSupplierId}
              onChange={(e) => setPoSupplierId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
            >
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
            <select
              value={poItemId}
              onChange={(e) => setPoItemId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
            >
              {inventory.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.sku} — {i.name}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-500">Cantidad</label>
                <input
                  type="number"
                  min={1}
                  value={poQty}
                  onChange={(e) => setPoQty(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Fecha esperada</label>
                <input
                  type="date"
                  value={poExpected}
                  onChange={(e) => setPoExpected(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
            <select
              value={poWorkOrderId}
              onChange={(e) => setPoWorkOrderId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
            >
              <option value="">Reposición general de stock</option>
              {workOrders.map((w) => (
                <option key={w.id} value={w.id}>
                  Vincular a {w.folio} — {w.title}
                </option>
              ))}
            </select>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewPo(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white"
              >
                Emitir orden de compra
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
