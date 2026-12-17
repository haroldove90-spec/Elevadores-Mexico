import React from 'react';
import { Mail, MessageCircle, Printer, X } from 'lucide-react';
import { useErpStore } from '../store/useErpStore';
import { Quote } from '../types/erp';
import { computeQuoteFinancials, formatMXN, formatShortDate } from '../utils/formatters';
import { BrandLogo } from './BrandLogo';

interface QuotePrintModalProps {
  quote: Quote;
  onClose: () => void;
}

export const QuotePrintModal: React.FC<QuotePrintModalProps> = ({ quote, onClose }) => {
  const { clients } = useErpStore();
  const client = clients.find((c) => c.id === quote.clientId);
  const location = client?.locations.find((l) => l.id === quote.locationId);
  const fin = computeQuoteFinancials(quote.items, quote.laborCost, quote.marginPercent);

  const whatsappText = encodeURIComponent(
    `Hola ${client?.commercialName || ''}, compartimos el presupuesto ${quote.folio} (${quote.projectTitle}) por un total de ${formatMXN(fin.total)} IVA incluido. Tiempo de entrega: ${quote.deliveryWeeks} semanas.`
  );
  const mailSubject = encodeURIComponent(`Presupuesto ${quote.folio} - Elevadores México`);
  const mailBody = encodeURIComponent(
    `Estimado cliente ${client?.razonSocial || ''},\n\nAdjuntamos los detalles de la cotización ${quote.folio} para "${quote.projectTitle}".\nSubtotal: ${formatMXN(fin.subtotal)}\nIVA (16%): ${formatMXN(fin.iva)}\nTotal: ${formatMXN(fin.total)}\nTiempo de entrega: ${quote.deliveryWeeks} semanas\nVigencia: ${quote.validityDays} días\n\nCondiciones comerciales: ${quote.commercialTerms}\n\nAtentamente,\nElevadores México`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-3xl rounded-xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3.5">
          <span className="text-sm font-semibold text-slate-900">
            Vista previa PDF — {quote.folio}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`https://wa.me/?text=${whatsappText}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 min-h-[40px]"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              <span>WhatsApp</span>
            </a>
            <a
              href={`mailto:${client?.billingEmail || ''}?subject=${mailSubject}&body=${mailBody}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 min-h-[40px]"
            >
              <Mail className="w-4 h-4 text-blue-700" />
              <span>Correo</span>
            </a>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 min-h-[40px]"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / Guardar PDF</span>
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

        <div className="p-6 sm:p-8 space-y-6 text-slate-900 bg-white">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <BrandLogo size="md" />
              <p className="mt-2 text-xs text-slate-500">
                Ingeniería, Fabricación e Instalación Vertical · RFC EMX1405129B1
              </p>
            </div>
            <div className="sm:text-right">
              <div className="font-mono text-lg font-bold text-slate-900">{quote.folio}</div>
              <div className="text-xs text-slate-500">
                Fecha: {formatShortDate(quote.createdAt)} · Vigencia: {quote.validityDays} días
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-xs font-semibold text-slate-500">Cliente / Razón Social</div>
              <div className="font-semibold text-slate-900">{client?.razonSocial || '—'}</div>
              <div className="text-xs text-slate-600 font-mono">RFC: {client?.rfc || '—'}</div>
              <div className="text-xs text-slate-600">{client?.billingEmail || '—'}</div>
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-500">Proyecto y Ubicación</div>
              <div className="font-semibold text-slate-900">{quote.projectTitle}</div>
              <div className="text-xs text-slate-600">
                {location ? `${location.name} — ${location.address}, ${location.city}` : '—'}
              </div>
              <div className="text-xs text-slate-600">
                Tiempo estimado de entrega: {quote.deliveryWeeks} semanas
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-left text-xs text-slate-500">
                  <th className="py-2 pr-3 font-medium">Concepto</th>
                  <th className="py-2 px-3 font-medium">Categoría</th>
                  <th className="py-2 px-3 text-right font-medium">Cant.</th>
                  <th className="py-2 pl-3 text-right font-medium">Costo Directo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quote.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-2.5 pr-3 font-medium text-slate-900">{item.description}</td>
                    <td className="py-2.5 px-3 text-xs text-slate-600">{item.category}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">{item.quantity}</td>
                    <td className="py-2.5 pl-3 text-right font-mono tabular-nums">
                      {formatMXN(item.quantity * item.unitCost)}
                    </td>
                  </tr>
                ))}
                <tr>
                  <td className="py-2.5 pr-3 font-medium text-slate-900">
                    Ingeniería, fabricación y mano de obra especializada
                  </td>
                  <td className="py-2.5 px-3 text-xs text-slate-600">Mano de obra</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums">1</td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums">
                    {formatMXN(quote.laborCost)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="flex flex-col sm:flex-row justify-between gap-6 border-t border-slate-200 pt-5">
            <div className="sm:max-w-sm text-xs text-slate-600 space-y-1.5">
              <div className="font-semibold text-slate-900">Condiciones comerciales</div>
              <p>{quote.commercialTerms}</p>
            </div>
            <div className="w-full sm:w-64 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal (incluye margen {quote.marginPercent}%)</span>
                <span className="font-mono tabular-nums">{formatMXN(fin.subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>IVA (16%)</span>
                <span className="font-mono tabular-nums">{formatMXN(fin.iva)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900">
                <span>Total MXN</span>
                <span className="font-mono tabular-nums">{formatMXN(fin.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
