import React, { useState } from 'react';
import { CheckCircle2, Download, Plus, Wrench } from 'lucide-react';
import { InvoicePrintModal } from '../components/InvoicePrintModal';
import { useErpStore } from '../store/useErpStore';
import { Invoice, ServiceTicket, TicketPriority, WorkOrder } from '../types/erp';
import { formatMXN, formatShortDate } from '../utils/formatters';

export const PortalClienteView: React.FC = () => {
  const {
    clients,
    elevators,
    workOrders,
    invoices,
    tickets,
    activeClientPortalId,
    setActiveClientPortalId,
    createServiceTicket,
  } = useErpStore();

  const [printInvoice, setPrintInvoice] = useState<Invoice | null>(null);
  const [tkElevId, setTkElevId] = useState('');
  const [tkType, setTkType] = useState<ServiceTicket['type']>('Falla');
  const [tkPriority, setTkPriority] = useState<TicketPriority>('Urgente');
  const [tkDesc, setTkDesc] = useState('');
  const [tkSentMsg, setTkSentMsg] = useState('');

  const activeClient =
    clients.find((c) => c.id === activeClientPortalId) || clients[0];

  if (!activeClient) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
        <h2 className="text-lg font-semibold text-slate-900">Portal de Cliente sin cuentas activas</h2>
        <p className="text-sm text-slate-600">
          Los datos de muestra fueron eliminados. Registra un cliente en el módulo CRM para
          visualizar su portal.
        </p>
      </div>
    );
  }

  const clientElevators = elevators.filter((e) => e.clientId === activeClient.id);
  const clientWorkOrders = workOrders.filter((w) => w.clientId === activeClient.id);
  const clientInvoices = invoices.filter((i) => i.clientId === activeClient.id);
  const clientTickets = tickets.filter((t) => t.clientId === activeClient.id);

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tkDesc.trim()) return;
    const folio = createServiceTicket({
      clientId: activeClient.id,
      elevatorId: tkElevId || clientElevators[0]?.id,
      type: tkType,
      priority: tkPriority,
      status: 'Abierto',
      description: tkDesc.trim(),
    });
    setTkDesc('');
    setTkSentMsg(`Reporte ${folio} enviado a mesa de servicio. Un técnico será asignado.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Portal de Cliente</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            {activeClient.razonSocial} · RFC {activeClient.rfc}
          </p>
        </div>

        {clients.length > 1 && (
          <select
            value={activeClient.id}
            onChange={(e) => setActiveClientPortalId(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800"
          >
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                Vista cliente: {c.commercialName}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Installation & Project Status */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          Estatus de Proyectos e Instalaciones
        </h2>
        {clientWorkOrders.length === 0 ? (
          <p className="text-sm text-slate-500">Sin instalaciones activas en curso.</p>
        ) : (
          <div className="space-y-3">
            {clientWorkOrders.map((wo) => {
              const phases: WorkOrder['phase'][] = [
                'Fabricación',
                'Instalación',
                'Puesta en marcha',
                'Concluida',
              ];
              const currentIdx = phases.indexOf(wo.phase);
              return (
                <div key={wo.id} className="rounded-lg border border-slate-200 p-4 space-y-3">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div>
                      <span className="font-mono text-xs text-blue-700 font-semibold">
                        {wo.folio}
                      </span>
                      <div className="font-semibold text-slate-900">{wo.title}</div>
                    </div>
                    <span className="text-xs font-semibold text-slate-700">
                      Fase actual: {wo.phase}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {phases.map((p, idx) => (
                      <div
                        key={p}
                        className={`rounded-md p-2 text-center text-[11px] font-medium border ${
                          idx <= currentIdx
                            ? 'bg-blue-700 text-white border-blue-700'
                            : 'bg-slate-50 text-slate-500 border-slate-200'
                        }`}
                      >
                        {p}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Elevators & Maintenance History */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900">
            Mis Elevadores e Historial de Mantenimiento
          </h2>
          <div className="space-y-2.5">
            {clientElevators.map((e) => (
              <div key={e.id} className="rounded-lg border border-slate-200 p-3.5 text-xs space-y-1">
                <div className="flex justify-between font-semibold text-slate-900">
                  <span>{e.brandModel}</span>
                  <span className={e.status === 'Operativo' ? 'text-emerald-700' : 'text-amber-700'}>
                    {e.status}
                  </span>
                </div>
                <div className="font-mono text-slate-600">
                  Serie: {e.serialNumber} · {e.stops} paradas · {e.capacityKg} kg
                </div>
                <div className="text-slate-500">
                  Garantía vigente hasta: {formatShortDate(e.warrantyUntil)}
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-2">
            <h3 className="text-xs font-semibold text-slate-700">
              Historial de servicios y reportes ({clientTickets.length})
            </h3>
            {clientTickets.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between text-xs border border-slate-200 rounded-lg px-3 py-2"
              >
                <div>
                  <span className="font-mono font-semibold text-slate-900">{t.folio}</span>
                  <span className="text-slate-600 ml-2">{t.type}</span>
                </div>
                <span className="font-medium text-slate-700">{t.status}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Invoices Download + Submit Ticket */}
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-base font-semibold text-slate-900">Facturas y Recibos</h2>
            {clientInvoices.length === 0 ? (
              <p className="text-sm text-slate-500">Sin facturas emitidas.</p>
            ) : (
              <div className="divide-y divide-slate-100">
                {clientInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="py-2.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-mono font-semibold text-slate-900">
                        {inv.folio} · {inv.milestoneLabel}
                      </div>
                      <div className="text-slate-500 font-mono tabular-nums">
                        {formatMXN(inv.total)} · {inv.status}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setPrintInvoice(inv)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-800 hover:bg-slate-50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Descargar PDF</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-blue-700" />
              <h2 className="text-base font-semibold text-slate-900">
                Levantar Reporte de Falla o Servicio
              </h2>
            </div>

            {tkSentMsg && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>{tkSentMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmitTicket} className="space-y-3 text-sm">
              <select
                value={tkElevId}
                onChange={(e) => setTkElevId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
              >
                {clientElevators.length === 0 && <option value="">Equipo general</option>}
                {clientElevators.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.brandModel} ({e.serialNumber})
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={tkType}
                  onChange={(e) => setTkType(e.target.value as ServiceTicket['type'])}
                  className="rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
                >
                  <option value="Falla">Falla técnica</option>
                  <option value="Rescate">Rescate urgente</option>
                  <option value="Duda">Consulta / Duda</option>
                </select>
                <select
                  value={tkPriority}
                  onChange={(e) => setTkPriority(e.target.value as TicketPriority)}
                  className="rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
                >
                  <option value="Normal">Normal</option>
                  <option value="Urgente">Urgente</option>
                  <option value="Paro total">Paro total</option>
                </select>
              </div>
              <textarea
                required
                rows={3}
                value={tkDesc}
                onChange={(e) => setTkDesc(e.target.value)}
                placeholder="Describe el incidente o solicitud de mantenimiento..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-xs font-medium text-white hover:bg-blue-800"
              >
                <Plus className="w-4 h-4" />
                <span>Enviar reporte de servicio</span>
              </button>
            </form>
          </section>
        </div>
      </div>

      {printInvoice && (
        <InvoicePrintModal invoice={printInvoice} onClose={() => setPrintInvoice(null)} />
      )}
    </div>
  );
};
