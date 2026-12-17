import React, { useState } from 'react';
import { ArrowRightCircle, FileText, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { QuotePrintModal } from '../components/QuotePrintModal';
import { useErpStore } from '../store/useErpStore';
import { Quote, QuoteConceptItem, QuoteStatus } from '../types/erp';
import { computeQuoteFinancials, formatMXN, formatShortDate, generateId } from '../utils/formatters';

const STATUS_OPTIONS: QuoteStatus[] = [
  'Borrador',
  'Enviado',
  'En negociación',
  'Aprobado',
  'Rechazado',
];

export const PresupuestosView: React.FC = () => {
  const {
    activeRole,
    clients,
    inventory,
    quotes,
    addQuote,
    updateQuoteStatus,
    approveQuoteAsDirector,
    convertQuoteToWorkOrder,
    setActiveModule,
  } = useErpStore();

  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [printQuote, setPrintQuote] = useState<Quote | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [conversionFeedback, setConversionFeedback] = useState<string>('');

  // Form states
  const [clientId, setClientId] = useState(clients[0]?.id || '');
  const [locationId, setLocationId] = useState('');
  const [projectTitle, setProjectTitle] = useState('');
  const [serviceType, setServiceType] = useState<Quote['serviceType']>('Elevador nuevo');
  const [laborCost, setLaborCost] = useState(95000);
  const [marginPercent, setMarginPercent] = useState(25);
  const [deliveryWeeks, setDeliveryWeeks] = useState(8);
  const [validityDays, setValidityDays] = useState(30);
  const [commercialTerms, setCommercialTerms] = useState(
    '50% anticipo de fabricación, 30% entrega en obra, 20% puesta en marcha.'
  );
  const [items, setItems] = useState<QuoteConceptItem[]>([]);
  const [selectedCatalogInvId, setSelectedCatalogInvId] = useState(inventory[0]?.id || '');
  const [customDesc, setCustomDesc] = useState('');
  const [customQty, setCustomQty] = useState(1);
  const [customCost, setCustomCost] = useState(15000);
  const [customCategory, setCustomCategory] =
    useState<QuoteConceptItem['category']>('Equipo a medida');

  const selectedClient = clients.find((c) => c.id === clientId);
  const filteredQuotes = quotes.filter(
    (q) => statusFilter === 'Todos' || q.status === statusFilter
  );

  const liveCalc = computeQuoteFinancials(items, laborCost, marginPercent);

  const handleAddFromCatalog = () => {
    const inv = inventory.find((i) => i.id === selectedCatalogInvId);
    if (!inv) return;
    setItems((prev) => [
      ...prev,
      {
        id: generateId('qi'),
        inventoryItemId: inv.id,
        category:
          inv.category === 'Kit de instalación'
            ? 'Kit de instalación'
            : inv.category === 'Refacción'
              ? 'Refacción'
              : 'Equipo a medida',
        description: inv.name,
        quantity: 1,
        unitCost: inv.unitCost,
      },
    ]);
  };

  const handleAddCustomConcept = () => {
    if (!customDesc.trim()) return;
    setItems((prev) => [
      ...prev,
      {
        id: generateId('qi'),
        category: customCategory,
        description: customDesc.trim(),
        quantity: Math.max(1, customQty),
        unitCost: Math.max(0, customCost),
      },
    ]);
    setCustomDesc('');
  };

  const handleSaveQuote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId || !projectTitle.trim() || items.length === 0) return;
    const fin = computeQuoteFinancials(items, laborCost, marginPercent);
    addQuote({
      clientId,
      locationId: locationId || selectedClient?.locations[0]?.id || '',
      projectTitle: projectTitle.trim(),
      serviceType,
      status: 'Borrador',
      items,
      laborCost,
      marginPercent,
      deliveryWeeks,
      validityDays,
      commercialTerms,
      requiresDirectorApproval: fin.total >= 500000,
      directorApproved: fin.total < 500000,
    });
    setShowNewModal(false);
    setProjectTitle('');
    setItems([]);
  };

  const handleConvert = (quoteId: string) => {
    const res = convertQuoteToWorkOrder(quoteId);
    setConversionFeedback(
      `Proyecto convertido a Orden de Trabajo, stock apartado y pre-factura ${res.generatedInvoiceFolio} emitida${
        res.generatedPoCount > 0
          ? ` (+${res.generatedPoCount} orden(es) de compra por faltantes)`
          : ''
      }.`
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Presupuestos y Cotizaciones</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Cálculo automático de materiales, mano de obra, margen e IVA · Conversión a obra
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setClientId(clients[0]?.id || '');
            setSelectedCatalogInvId(inventory[0]?.id || '');
            setShowNewModal(true);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>Nueva cotización</span>
        </button>
      </div>

      {conversionFeedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-emerald-900">
          <span>{conversionFeedback}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveModule('operaciones')}
              className="font-semibold underline text-emerald-900"
            >
              Ver Orden de Trabajo
            </button>
            <button
              type="button"
              onClick={() => setConversionFeedback('')}
              className="text-emerald-700 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {['Todos', ...STATUS_OPTIONS].map((st) => (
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

      {quotes.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <FileText className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-base font-semibold text-slate-900">Sin presupuestos registrados</h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Crea una cotización seleccionando equipos del catálogo, mano de obra y margen de
            utilidad.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuotes.map((q) => {
            const client = clients.find((c) => c.id === q.clientId);
            const fin = computeQuoteFinancials(q.items, q.laborCost, q.marginPercent);
            const canConvert =
              q.status === 'Aprobado' && !q.convertedOrderId && (!q.requiresDirectorApproval || q.directorApproved);

            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900">{q.folio}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.serviceType}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(q.createdAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span>Entrega: {q.deliveryWeeks} sem.</span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900">{q.projectTitle}</h3>
                    <div className="text-xs text-slate-600">
                      Cliente: {client?.razonSocial || 'Cliente no encontrado'}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-left lg:text-right mr-2">
                      <div className="text-xs text-slate-500">Total (IVA incl.)</div>
                      <div className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                        {formatMXN(fin.total)}
                      </div>
                      <div className="text-[11px] font-mono text-emerald-700 tabular-nums">
                        Utilidad {q.marginPercent}%: {formatMXN(fin.marginAmount)}
                      </div>
                    </div>

                    <select
                      value={q.status}
                      onChange={(e) => updateQuoteStatus(q.id, e.target.value as QuoteStatus)}
                      className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 min-h-[40px]"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => setPrintQuote(q)}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 min-h-[40px]"
                    >
                      <FileText className="w-4 h-4" />
                      <span>PDF / Enviar</span>
                    </button>

                    {q.requiresDirectorApproval && !q.directorApproved && activeRole === 'admin' && (
                      <button
                        type="button"
                        onClick={() => approveQuoteAsDirector(q.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-xs font-medium text-white hover:bg-amber-700 min-h-[40px]"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Autorizar monto mayor</span>
                      </button>
                    )}

                    {canConvert && (
                      <button
                        type="button"
                        onClick={() => handleConvert(q.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 min-h-[40px]"
                      >
                        <ArrowRightCircle className="w-4 h-4" />
                        <span>Convertir a OT y reservar stock</span>
                      </button>
                    )}

                    {q.convertedOrderId && (
                      <span className="text-xs font-semibold text-emerald-700">
                        Convertida a obra
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {printQuote && <QuotePrintModal quote={printQuote} onClose={() => setPrintQuote(null)} />}

      {/* Modal New Quote */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveQuote}
            className="w-full max-w-3xl rounded-xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5 my-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="text-lg font-semibold text-slate-900">Crear Presupuesto / Cotización</h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Cliente *</label>
                <select
                  required
                  value={clientId}
                  onChange={(e) => {
                    setClientId(e.target.value);
                    setLocationId('');
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
                >
                  {clients.length === 0 && <option value="">Registra un cliente primero</option>}
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.commercialName} ({c.rfc})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tipo de servicio</label>
                <select
                  value={serviceType}
                  onChange={(e) => setServiceType(e.target.value as Quote['serviceType'])}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
                >
                  <option>Elevador nuevo</option>
                  <option>Modernización</option>
                  <option>Mantenimiento</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nombre del proyecto *
                </label>
                <input
                  required
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  placeholder="Ej. Suministro e instalación elevador panorámico 8 paradas"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                />
              </div>
            </div>

            {/* Catalog selector */}
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-800">
                Catálogo de equipos, kits y refacciones
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={selectedCatalogInvId}
                  onChange={(e) => setSelectedCatalogInvId(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {inventory.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.sku} — {i.name} ({formatMXN(i.unitCost)})
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddFromCatalog}
                  className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
                >
                  + Del catálogo
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
                <select
                  value={customCategory}
                  onChange={(e) =>
                    setCustomCategory(e.target.value as QuoteConceptItem['category'])
                  }
                  className="sm:col-span-3 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                >
                  <option>Equipo a medida</option>
                  <option>Kit de instalación</option>
                  <option>Póliza de mantenimiento</option>
                  <option>Refacción</option>
                </select>
                <input
                  value={customDesc}
                  onChange={(e) => setCustomDesc(e.target.value)}
                  placeholder="Concepto a medida..."
                  className="sm:col-span-5 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  value={customQty}
                  onChange={(e) => setCustomQty(Number(e.target.value))}
                  className="sm:col-span-1 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs font-mono"
                />
                <input
                  type="number"
                  min={0}
                  value={customCost}
                  onChange={(e) => setCustomCost(Number(e.target.value))}
                  className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-mono"
                />
                <button
                  type="button"
                  onClick={handleAddCustomConcept}
                  className="sm:col-span-1 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                >
                  +
                </button>
              </div>

              {items.length > 0 && (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg bg-white">
                  {items.map((it) => (
                    <div
                      key={it.id}
                      className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                    >
                      <div className="min-w-0">
                        <span className="font-medium text-slate-900">{it.description}</span>
                        <span className="text-slate-500 ml-2">
                          ({it.quantity} × {formatMXN(it.unitCost)})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
                        className="text-red-600 hover:text-red-800 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block font-medium text-slate-700 mb-1">Mano de obra (MXN)</label>
                <input
                  type="number"
                  min={0}
                  value={laborCost}
                  onChange={(e) => setLaborCost(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Margen utilidad (%)</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={marginPercent}
                  onChange={(e) => setMarginPercent(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Entrega (semanas)</label>
                <input
                  type="number"
                  min={1}
                  value={deliveryWeeks}
                  onChange={(e) => setDeliveryWeeks(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                />
              </div>
              <div>
                <label className="block font-medium text-slate-700 mb-1">Vigencia (días)</label>
                <input
                  type="number"
                  min={1}
                  value={validityDays}
                  onChange={(e) => setValidityDays(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
                />
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-medium text-slate-700 mb-1">Condiciones comerciales</label>
              <input
                value={commercialTerms}
                onChange={(e) => setCommercialTerms(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2"
              />
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-slate-200 pt-4">
              <div className="text-xs text-slate-600 font-mono space-y-0.5 tabular-nums">
                <div>
                  Materiales + M.O.: {formatMXN(liveCalc.directCost)} · Utilidad:{' '}
                  {formatMXN(liveCalc.marginAmount)}
                </div>
                <div className="text-sm font-bold text-slate-900">
                  Total con IVA (16%): {formatMXN(liveCalc.total)}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!clientId || items.length === 0}
                  className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50"
                >
                  Guardar cotización
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
