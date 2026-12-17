import React, { useState } from 'react';
import { CreditCard, FileText, Plus, Repeat, X } from 'lucide-react';
import { InvoicePrintModal } from '../components/InvoicePrintModal';
import { useErpStore } from '../store/useErpStore';
import { Invoice, InvoiceDocumentType, InvoicePaymentRecord } from '../types/erp';
import { formatMXN, formatShortDate } from '../utils/formatters';

export const FacturacionView: React.FC = () => {
  const {
    clients,
    invoices,
    accountsPayable,
    workOrders,
    createInvoice,
    registerInvoicePayment,
    generateRecurringPolicyInvoices,
  } = useErpStore();

  const [statusFilter, setStatusFilter] = useState<string>('Todas');
  const [printInvoice, setPrintInvoice] = useState<Invoice | null>(null);
  const [showNewInvoice, setShowNewInvoice] = useState(false);
  const [payTarget, setPayTarget] = useState<Invoice | null>(null);
  const [recurringMsg, setRecurringMsg] = useState('');

  // New Invoice Form
  const [clientId, setClientId] = useState(clients[0]?.id || '');
  const [workOrderId, setWorkOrderId] = useState('');
  const [docType, setDocType] = useState<InvoiceDocumentType>('CFDI 4.0');
  const [milestoneLabel, setMilestoneLabel] = useState('50% Anticipo de Fabricación');
  const [usoCfdi, setUsoCfdi] = useState('I04 - Equipo de transporte y maquinaria');
  const [subtotal, setSubtotal] = useState(120000);
  const [dueDate, setDueDate] = useState('2026-12-30');
  const [isRecurring, setIsRecurring] = useState(false);

  // Payment Modal
  const [payAmount, setPayAmount] = useState(0);
  const [payMethod, setPayMethod] = useState<InvoicePaymentRecord['method']>('Transferencia SPEI');
  const [payRef, setPayRef] = useState('');

  const filtered = invoices.filter(
    (inv) => statusFilter === 'Todas' || inv.status === statusFilter
  );

  const totalBilled = invoices.reduce((a, i) => a + i.total, 0);
  const totalCollected = invoices.reduce((a, i) => a + i.paidAmount, 0);
  const totalReceivable = Math.max(0, totalBilled - totalCollected);
  const totalExpenses = accountsPayable.reduce((a, ap) => a + ap.amount, 0);

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || subtotal <= 0) return;
    const sub = Number(subtotal);
    const iva = Number((sub * 0.16).toFixed(2));
    createInvoice({
      clientId,
      workOrderId: workOrderId || undefined,
      documentType: docType,
      milestoneLabel,
      usoCfdi,
      isRecurringPolicy: isRecurring,
      recurringFrequency: isRecurring ? 'Mensual' : undefined,
      subtotal: sub,
      iva,
      total: Number((sub + iva).toFixed(2)),
      dueDate,
    });
    setShowNewInvoice(false);
  };

  const handleOpenPay = (inv: Invoice) => {
    setPayTarget(inv);
    setPayAmount(Number(Math.max(0, inv.total - inv.paidAmount).toFixed(2)));
    setPayRef('');
  };

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payTarget || payAmount <= 0) return;
    registerInvoicePayment(payTarget.id, {
      date: new Date().toISOString().slice(0, 10),
      amount: Number(payAmount),
      method: payMethod,
      reference: payRef.trim() || 'PAGO-REG',
    });
    setPayTarget(null);
  };

  const handleRecurringBatch = () => {
    const count = generateRecurringPolicyInvoices();
    setRecurringMsg(
      count > 0
        ? `Se emitieron ${count} factura(s) recurrente(s) para clientes con póliza de mantenimiento.`
        : 'No hay clientes en etapa "Cliente Póliza" para facturación recurrente.'
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Facturación y Cobranza (CFDI 4.0)</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Facturación por hitos (50% / 30% / 20%), pólizas recurrentes y control de ingresos
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRecurringBatch}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 hover:bg-slate-50 min-h-[44px]"
          >
            <Repeat className="w-4 h-4" />
            <span>Facturar pólizas del mes</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setClientId(clients[0]?.id || '');
              setShowNewInvoice(true);
            }}
            disabled={clients.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50 min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Emitir factura / recibo</span>
          </button>
        </div>
      </div>

      {recurringMsg && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 flex items-center justify-between text-xs sm:text-sm text-blue-900">
          <span>{recurringMsg}</span>
          <button type="button" onClick={() => setRecurringMsg('')}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Income vs Expenses Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Total facturado (clientes)</div>
          <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
            {formatMXN(totalBilled)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Ingresos cobrados</div>
          <div className="mt-1 font-mono text-xl font-bold text-emerald-700 tabular-nums">
            {formatMXN(totalCollected)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Cuentas por cobrar</div>
          <div className="mt-1 font-mono text-xl font-bold text-amber-700 tabular-nums">
            {formatMXN(totalReceivable)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Egresos (compras proveedores)</div>
          <div className="mt-1 font-mono text-xl font-bold text-slate-900 tabular-nums">
            {formatMXN(totalExpenses)}
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {['Todas', 'Pendiente', 'Pago parcial', 'Pagada', 'Vencida'].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              statusFilter === st
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {invoices.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
          <FileText className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-base font-semibold text-slate-900">Sin comprobantes emitidos</h3>
          <p className="text-sm text-slate-600">
            Emite una pre-factura, CFDI 4.0 de anticipo, finiquito o póliza mensual.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-600">
                  <th className="py-3 px-4 font-semibold">Folio / Tipo</th>
                  <th className="py-3 px-4 font-semibold">Cliente y Concepto / Hito</th>
                  <th className="py-3 px-4 font-semibold">Vencimiento</th>
                  <th className="py-3 px-4 text-right font-semibold">Total</th>
                  <th className="py-3 px-4 text-right font-semibold">Por Cobrar</th>
                  <th className="py-3 px-4 font-semibold">Estatus</th>
                  <th className="py-3 px-4 text-right font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((inv) => {
                  const client = clients.find((c) => c.id === inv.clientId);
                  const pending = Math.max(0, inv.total - inv.paidAmount);
                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/60">
                      <td className="py-3 px-4">
                        <div className="font-mono font-semibold text-slate-900">{inv.folio}</div>
                        <div className="text-[11px] text-slate-500">{inv.documentType}</div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-medium text-slate-900">
                          {client?.commercialName || '—'}
                        </div>
                        <div className="text-xs text-slate-600">{inv.milestoneLabel}</div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600">
                        {formatShortDate(inv.dueDate)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono tabular-nums">
                        {formatMXN(inv.total)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-semibold tabular-nums">
                        {formatMXN(pending)}
                      </td>
                      <td className="py-3 px-4 text-xs font-semibold">
                        <span
                          className={
                            inv.status === 'Pagada'
                              ? 'text-emerald-700'
                              : inv.status === 'Vencida'
                                ? 'text-red-700'
                                : 'text-amber-700'
                          }
                        >
                          {inv.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setPrintInvoice(inv)}
                            className="text-xs font-medium text-slate-700 hover:text-slate-900 underline"
                          >
                            PDF
                          </button>
                          {pending > 0.01 && (
                            <button
                              type="button"
                              onClick={() => handleOpenPay(inv)}
                              className="inline-flex items-center gap-1 rounded-lg bg-blue-700 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-800"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>Registrar pago</span>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {printInvoice && (
        <InvoicePrintModal invoice={printInvoice} onClose={() => setPrintInvoice(null)} />
      )}

      {/* New Invoice Modal */}
      {showNewInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateInvoice}
            className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-5 space-y-3 text-sm"
          >
            <h3 className="text-base font-semibold text-slate-900">
              Emitir CFDI 4.0 / Pre-factura / Nota
            </h3>
            <select
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.razonSocial}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as InvoiceDocumentType)}
                className="rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
              >
                <option>CFDI 4.0</option>
                <option>Pre-factura</option>
                <option>Nota de crédito</option>
                <option>Complemento de pago</option>
              </select>
              <select
                value={milestoneLabel}
                onChange={(e) => setMilestoneLabel(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
              >
                <option>50% Anticipo de Fabricación</option>
                <option>30% Entrega en Obra</option>
                <option>20% Puesta en Marcha / Finiquito</option>
                <option>Póliza Mantenimiento Preventivo</option>
                <option>Refacciones / Servicio Correctivo</option>
              </select>
            </div>
            <select
              value={workOrderId}
              onChange={(e) => setWorkOrderId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
            >
              <option value="">Sin orden de trabajo vinculada</option>
              {workOrders.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.folio} — {w.title}
                </option>
              ))}
            </select>
            <input
              value={usoCfdi}
              onChange={(e) => setUsoCfdi(e.target.value)}
              placeholder="Uso CFDI"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-500">Subtotal MXN (antes de IVA)</label>
                <input
                  type="number"
                  min={1}
                  value={subtotal}
                  onChange={(e) => setSubtotal(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Fecha vencimiento</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isRecurring}
                onChange={(e) => setIsRecurring(e.target.checked)}
              />
              <span>Marcar como factura de póliza recurrente</span>
            </label>
            <div className="text-xs font-mono text-slate-700 pt-1">
              Total con IVA 16%: {formatMXN(subtotal * 1.16)}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewInvoice(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white"
              >
                Emitir documento
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Register Payment Modal */}
      {payTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleConfirmPayment}
            className="w-full max-w-sm rounded-xl bg-white border border-slate-200 p-5 space-y-3 text-sm"
          >
            <h3 className="text-base font-semibold text-slate-900">
              Registrar Pago — {payTarget.folio}
            </h3>
            <div>
              <label className="text-xs text-slate-600 block mb-1">Monto recibido (MXN)</label>
              <input
                type="number"
                step="0.01"
                min={1}
                max={payTarget.total - payTarget.paidAmount}
                value={payAmount}
                onChange={(e) => setPayAmount(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
              />
            </div>
            <div>
              <label className="text-xs text-slate-600 block mb-1">Forma de pago</label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as InvoicePaymentRecord['method'])}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
              >
                <option>Transferencia SPEI</option>
                <option>Cheque</option>
                <option>Tarjeta</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-600 block mb-1">Referencia bancaria</label>
              <input
                value={payRef}
                onChange={(e) => setPayRef(e.target.value)}
                placeholder="SPEI-123456"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPayTarget(null)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white"
              >
                Aplicar pago
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
