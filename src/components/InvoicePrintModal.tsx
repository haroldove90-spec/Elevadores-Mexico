import React from 'react';
import { Printer, X } from 'lucide-react';
import { useErpStore } from '../store/useErpStore';
import { Invoice } from '../types/erp';
import { formatMXN, formatShortDate } from '../utils/formatters';
import { BrandLogo } from './BrandLogo';

interface InvoicePrintModalProps {
  invoice: Invoice;
  onClose: () => void;
}

export const InvoicePrintModal: React.FC<InvoicePrintModalProps> = ({ invoice, onClose }) => {
  const { clients } = useErpStore();
  const client = clients.find((c) => c.id === invoice.clientId);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-2xl rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="no-print flex items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <span className="text-sm font-semibold text-slate-900">
            Comprobante Fiscal / Recibo — {invoice.folio}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 min-h-[40px]"
            >
              <Printer className="w-4 h-4" />
              <span>Descargar / Imprimir PDF</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-200 min-h-[40px] min-w-[40px] flex items-center justify-center"
              aria-label="Cerrar"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-6 sm:p-8 space-y-6 bg-white text-slate-900">
          <div className="flex flex-col sm:flex-row justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <BrandLogo size="sm" />
              <p className="mt-1.5 text-xs text-slate-500">
                Elevadores México S.A. de C.V. · RFC: EMX1405129B1
              </p>
            </div>
            <div className="sm:text-right">
              <div className="text-xs font-semibold text-blue-700">{invoice.documentType}</div>
              <div className="font-mono text-lg font-bold">{invoice.folio}</div>
              <div className="text-[11px] font-mono text-slate-500">UUID: {invoice.uuid}</div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs text-slate-500">Receptor</div>
              <div className="font-semibold">{client?.razonSocial || '—'}</div>
              <div className="font-mono text-xs text-slate-600">RFC: {client?.rfc || '—'}</div>
              <div className="text-xs text-slate-600">Uso CFDI: {invoice.usoCfdi}</div>
            </div>
            <div className="sm:text-right">
              <div className="text-xs text-slate-500">Emisión y Vencimiento</div>
              <div className="text-xs text-slate-700">Emitida: {formatShortDate(invoice.issuedAt)}</div>
              <div className="text-xs text-slate-700">Vence: {formatShortDate(invoice.dueDate)}</div>
              <div className="text-xs font-semibold text-slate-900 mt-1">Estatus: {invoice.status}</div>
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 p-4">
            <div className="text-xs text-slate-500">Concepto facturado</div>
            <div className="mt-1 font-semibold text-slate-900">{invoice.milestoneLabel}</div>
          </div>

          <div className="flex justify-end">
            <div className="w-full sm:w-64 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatMXN(invoice.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>IVA (16%)</span>
                <span className="font-mono tabular-nums">{formatMXN(invoice.iva)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 font-bold text-slate-900">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatMXN(invoice.total)}</span>
              </div>
              <div className="flex justify-between text-xs text-emerald-700">
                <span>Pagado</span>
                <span className="font-mono tabular-nums">{formatMXN(invoice.paidAmount)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-700 font-semibold">
                <span>Saldo pendiente</span>
                <span className="font-mono tabular-nums">
                  {formatMXN(Math.max(0, invoice.total - invoice.paidAmount))}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
