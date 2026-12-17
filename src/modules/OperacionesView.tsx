import React, { useState } from 'react';
import {
  CalendarClock,
  Camera,
  CheckSquare,
  Plus,
  Wrench,
  X,
} from 'lucide-react';
import { SignaturePad } from '../components/SignaturePad';
import { useErpStore } from '../store/useErpStore';
import { ChecklistItem, ServiceTicket, TicketPriority, UsedPartEntry, WorkOrder } from '../types/erp';
import { formatShortDate } from '../utils/formatters';

export const OperacionesView: React.FC = () => {
  const {
    activeRole,
    clients,
    elevators,
    inventory,
    workOrders,
    tickets,
    preventiveSchedules,
    updateWorkOrderPhase,
    toggleWorkOrderChecklist,
    addWorkOrderPhoto,
    saveWorkOrderSignature,
    requestExtraSpareForWorkOrder,
    createServiceTicket,
    assignTicketTech,
    completeServiceTicket,
    addPreventiveSchedule,
    triggerPreventiveTicket,
  } = useErpStore();

  const [tab, setTab] = useState<'ot' | 'tickets' | 'calendario'>(
    activeRole === 'ventas' ? 'tickets' : 'ot'
  );
  const [selectedWo, setSelectedWo] = useState<WorkOrder | null>(null);
  const [woSignedName, setWoSignedName] = useState('');
  const [woSignatureData, setWoSignatureData] = useState('');
  const [extraSpareId, setExtraSpareId] = useState(inventory[0]?.id || '');
  const [extraSpareQty, setExtraSpareQty] = useState(1);

  // New Ticket Modal
  const [showNewTicket, setShowNewTicket] = useState(false);
  const [tkClientId, setTkClientId] = useState(clients[0]?.id || '');
  const [tkElevId, setTkElevId] = useState('');
  const [tkType, setTkType] = useState<ServiceTicket['type']>('Falla');
  const [tkPriority, setTkPriority] = useState<TicketPriority>('Urgente');
  const [tkDesc, setTkDesc] = useState('');

  // Digital Service Report Modal for Ticket
  const [reportTicket, setReportTicket] = useState<ServiceTicket | null>(null);
  const [repChecklist, setRepChecklist] = useState<ChecklistItem[]>([]);
  const [repBefore, setRepBefore] = useState<string[]>([]);
  const [repAfter, setRepAfter] = useState<string[]>([]);
  const [repParts, setRepParts] = useState<UsedPartEntry[]>([]);
  const [repPartId, setRepPartId] = useState(inventory[0]?.id || '');
  const [repPartQty, setRepPartQty] = useState(1);
  const [repSignature, setRepSignature] = useState('');
  const [repSignedBy, setRepSignedBy] = useState('');

  // New Preventive Schedule Modal
  const [showNewSchedule, setShowNewSchedule] = useState(false);
  const [schClientId, setSchClientId] = useState(clients[0]?.id || '');
  const [schElevId, setSchElevId] = useState('');
  const [schFreq, setSchFreq] = useState<'Mensual' | 'Trimestral'>('Mensual');
  const [schDate, setSchDate] = useState('2027-01-10');
  const [schTech, setSchTech] = useState('Ing. Luis Hernández');

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    cb: (dataUrl: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        cb(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const openTicketReport = (tk: ServiceTicket) => {
    setReportTicket(tk);
    setRepChecklist(tk.checklist);
    setRepBefore(tk.photosBefore);
    setRepAfter(tk.photosAfter);
    setRepParts(tk.partsUsed);
    setRepPartId(inventory[0]?.id || '');
    setRepPartQty(1);
    setRepSignature(tk.clientSignature || '');
    setRepSignedBy(tk.signedByName || '');
  };

  const handleCreateTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tkClientId || !tkDesc.trim()) return;
    createServiceTicket({
      clientId: tkClientId,
      elevatorId: tkElevId || undefined,
      type: tkType,
      priority: tkPriority,
      status: 'Abierto',
      description: tkDesc.trim(),
    });
    setShowNewTicket(false);
    setTkDesc('');
  };

  const handleSaveTicketReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTicket) return;
    completeServiceTicket({
      ticketId: reportTicket.id,
      checklist: repChecklist,
      photosBefore: repBefore,
      photosAfter: repAfter,
      partsUsed: repParts,
      signatureDataUrl: repSignature,
      signedByName: repSignedBy.trim() || 'Cliente en sitio',
    });
    setReportTicket(null);
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!schClientId || !schElevId) return;
    addPreventiveSchedule({
      clientId: schClientId,
      elevatorId: schElevId,
      frequency: schFreq,
      nextServiceDate: schDate,
      assignedTech: schTech,
      active: true,
    });
    setShowNewSchedule(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Operaciones, Obra y Servicio Postventa
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Órdenes de fabricación e instalación, tickets de fallas, evidencias y firma en pantalla
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setTkClientId(clients[0]?.id || '');
              setShowNewTicket(true);
            }}
            disabled={clients.length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 disabled:opacity-50 min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo ticket / reporte</span>
          </button>
        </div>
      </div>

      {/* Section selector */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        <button
          type="button"
          onClick={() => setTab('ot')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            tab === 'ot' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Órdenes de Trabajo ({workOrders.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('tickets')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            tab === 'tickets'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Bandeja Postventa ({tickets.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('calendario')}
          className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
            tab === 'calendario'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Mantenimientos Preventivos ({preventiveSchedules.length})
        </button>
      </div>

      {/* Work Orders Tab */}
      {tab === 'ot' && (
        <div className="space-y-4">
          {workOrders.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-2">
              <Wrench className="w-8 h-8 text-slate-400 mx-auto" />
              <h3 className="text-base font-semibold text-slate-900">Sin órdenes de trabajo</h3>
              <p className="text-sm text-slate-600">
                Convierte un presupuesto aprobado para generar automáticamente la orden de
                fabricación e instalación.
              </p>
            </div>
          ) : (
            workOrders.map((wo) => {
              const client = clients.find((c) => c.id === wo.clientId);
              const completedChecks = wo.checklist.filter((c) => c.completed).length;
              return (
                <div
                  key={wo.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-semibold text-slate-900">{wo.folio}</span>
                        <span aria-hidden="true">·</span>
                        <span>Técnico: {wo.assignedTech}</span>
                        <span aria-hidden="true">·</span>
                        <span>Programada: {formatShortDate(wo.scheduledDate)}</span>
                      </div>
                      <h3 className="text-base font-bold text-slate-900 mt-0.5">{wo.title}</h3>
                      <div className="text-xs text-slate-600">
                        Cliente: {client?.razonSocial || '—'} · Checklist: {completedChecks}/
                        {wo.checklist.length} · Fotos: {wo.photos.length}
                        {wo.signedByName ? ` · Firmado por ${wo.signedByName}` : ''}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={wo.phase}
                        onChange={(e) =>
                          updateWorkOrderPhase(wo.id, e.target.value as WorkOrder['phase'])
                        }
                        className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium min-h-[40px]"
                      >
                        <option value="Fabricación">Fabricación</option>
                        <option value="Instalación">Instalación</option>
                        <option value="Puesta en marcha">Puesta en marcha</option>
                        <option value="Concluida">Concluida (consumir stock)</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedWo(wo);
                          setWoSignedName(wo.signedByName || '');
                          setWoSignatureData(wo.clientSignature || '');
                        }}
                        className="rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 min-h-[40px]"
                      >
                        Ejecución, evidencias y firma
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Tickets Tab */}
      {tab === 'tickets' && (
        <div className="space-y-3">
          {tickets.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              No hay tickets de servicio postventa registrados.
            </div>
          ) : (
            tickets.map((tk) => {
              const client = clients.find((c) => c.id === tk.clientId);
              const elev = elevators.find((e) => e.id === tk.elevatorId);
              return (
                <div
                  key={tk.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 space-y-3"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-slate-900">{tk.folio}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-600">{tk.type}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={`font-semibold ${
                            tk.priority === 'Paro total'
                              ? 'text-red-700'
                              : tk.priority === 'Urgente'
                                ? 'text-amber-700'
                                : 'text-slate-700'
                          }`}
                        >
                          Prioridad: {tk.priority}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-500">{formatShortDate(tk.createdAt)}</span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 mt-1">
                        {client?.commercialName || 'Cliente'}
                        {elev ? ` — ${elev.brandModel} (${elev.serialNumber})` : ''}
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{tk.description}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <span
                        className={`text-xs font-semibold mr-2 ${
                          tk.status === 'Resuelto' ? 'text-emerald-700' : 'text-blue-700'
                        }`}
                      >
                        {tk.status}
                      </span>

                      {tk.status === 'Abierto' && (
                        <button
                          type="button"
                          onClick={() => assignTicketTech(tk.id, 'Ing. Luis Hernández')}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
                        >
                          Asignar técnico
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => openTicketReport(tk)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-medium text-white hover:bg-blue-800 min-h-[40px]"
                      >
                        <CheckSquare className="w-4 h-4" />
                        <span>
                          {tk.status === 'Resuelto' ? 'Ver reporte digital' : 'Reporte de servicio'}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Preventive Maintenance Calendar Tab */}
      {tab === 'calendario' && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setSchClientId(clients[0]?.id || '');
                setSchElevId(elevators[0]?.id || '');
                setShowNewSchedule(true);
              }}
              disabled={clients.length === 0 || elevators.length === 0}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50"
            >
              <CalendarClock className="w-4 h-4" />
              <span>Programar mantenimiento por contrato</span>
            </button>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-600">
                    <th className="py-3 px-4 font-semibold">Próxima Fecha</th>
                    <th className="py-3 px-4 font-semibold">Cliente / Equipo</th>
                    <th className="py-3 px-4 font-semibold">Frecuencia</th>
                    <th className="py-3 px-4 font-semibold">Técnico Asignado</th>
                    <th className="py-3 px-4 text-right font-semibold">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {preventiveSchedules.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-sm text-slate-500">
                        Sin mantenimientos preventivos programados.
                      </td>
                    </tr>
                  ) : (
                    preventiveSchedules.map((sch) => {
                      const client = clients.find((c) => c.id === sch.clientId);
                      const elev = elevators.find((e) => e.id === sch.elevatorId);
                      return (
                        <tr key={sch.id}>
                          <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-900">
                            {formatShortDate(sch.nextServiceDate)}
                          </td>
                          <td className="py-3 px-4">
                            <div className="font-medium text-slate-900">
                              {client?.commercialName || '—'}
                            </div>
                            <div className="text-xs text-slate-500">
                              {elev ? `${elev.brandModel} (${elev.serialNumber})` : '—'}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs">{sch.frequency}</td>
                          <td className="py-3 px-4 text-xs">{sch.assignedTech}</td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => triggerPreventiveTicket(sch.id)}
                              className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                            >
                              Generar orden de servicio
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Work Order Detail / Execution Modal */}
      {selectedWo && (() => {
        const liveWo = workOrders.find((w) => w.id === selectedWo.id) || selectedWo;
        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
            <div className="w-full max-w-2xl rounded-xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5 my-auto">
              <div className="flex items-start justify-between border-b border-slate-200 pb-3">
                <div>
                  <div className="font-mono text-xs text-blue-700 font-semibold">{liveWo.folio}</div>
                  <h3 className="text-lg font-semibold text-slate-900">{liveWo.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedWo(null)}
                  className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Checklist */}
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-slate-900">Checklist técnico de obra</h4>
                {liveWo.checklist.map((chk) => (
                  <label
                    key={chk.id}
                    className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={chk.completed}
                      onChange={() => toggleWorkOrderChecklist(liveWo.id, chk.id)}
                      className="h-4 w-4 accent-blue-700"
                    />
                    <span className={chk.completed ? 'line-through text-slate-400' : ''}>
                      {chk.label}
                    </span>
                  </label>
                ))}
              </div>

              {/* Materials & Extra Spare Request */}
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                <h4 className="text-xs font-semibold text-slate-900">
                  Materiales apartados y solicitud de refacciones al almacén
                </h4>
                <div className="space-y-1 text-xs">
                  {liveWo.materials.map((m) => {
                    const inv = inventory.find((i) => i.id === m.inventoryItemId);
                    return (
                      <div key={m.inventoryItemId} className="flex justify-between">
                        <span>{inv?.name || m.inventoryItemId}</span>
                        <span className="font-mono tabular-nums">
                          Reservado: {m.reservedQty}/{m.requiredQty} · Consumido: {m.consumedQty}
                        </span>
                      </div>
                    );
                  })}
                </div>
                {inventory.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-200">
                    <select
                      value={extraSpareId}
                      onChange={(e) => setExtraSpareId(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                    >
                      {inventory.map((i) => (
                        <option key={i.id} value={i.id}>
                          {i.sku} — {i.name} (Disp: {i.available})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      min={1}
                      value={extraSpareQty}
                      onChange={(e) => setExtraSpareQty(Number(e.target.value))}
                      className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-mono"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        requestExtraSpareForWorkOrder(liveWo.id, extraSpareId, extraSpareQty)
                      }
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white"
                    >
                      Solicitar al almacén
                    </button>
                  </div>
                )}
              </div>

              {/* Photo evidence */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-semibold text-slate-900">Evidencias fotográficas</h4>
                  <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 cursor-pointer hover:bg-slate-50">
                    <Camera className="w-4 h-4" />
                    <span>Subir foto</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e, (url) => addWorkOrderPhoto(liveWo.id, url))
                      }
                    />
                  </label>
                </div>
                {liveWo.photos.length > 0 && (
                  <div className="grid grid-cols-3 gap-2">
                    {liveWo.photos.map((src, idx) => (
                      <img
                        key={idx}
                        src={src}
                        alt={`Evidencia ${idx + 1}`}
                        className="h-24 w-full object-cover rounded-lg border border-slate-200"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Signature */}
              <div className="space-y-2 border-t border-slate-200 pt-3">
                <input
                  value={woSignedName}
                  onChange={(e) => setWoSignedName(e.target.value)}
                  placeholder="Nombre quien recibe de conformidad"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
                <SignaturePad
                  initialValue={woSignatureData}
                  onSave={(data) => setWoSignatureData(data)}
                />
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      saveWorkOrderSignature(
                        liveWo.id,
                        woSignatureData,
                        woSignedName.trim() || 'Cliente en obra'
                      );
                      setSelectedWo(null);
                    }}
                    className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white"
                  >
                    Guardar firma y evidencias
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Digital Service Report Modal (Tickets) */}
      {reportTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 overflow-y-auto">
          <form
            onSubmit={handleSaveTicketReport}
            className="w-full max-w-2xl rounded-xl bg-white border border-slate-200 p-5 sm:p-6 space-y-5 my-auto"
          >
            <div className="flex items-start justify-between border-b border-slate-200 pb-3">
              <div>
                <div className="font-mono text-xs text-blue-700 font-semibold">
                  Reporte Digital de Servicio · {reportTicket.folio}
                </div>
                <h3 className="text-lg font-semibold text-slate-900">{reportTicket.description}</h3>
              </div>
              <button
                type="button"
                onClick={() => setReportTicket(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <h4 className="text-sm font-semibold text-slate-900">Checklist técnico</h4>
              {repChecklist.map((chk) => (
                <label
                  key={chk.id}
                  className="flex items-center gap-2.5 text-sm text-slate-800 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={chk.completed}
                    onChange={() =>
                      setRepChecklist((prev) =>
                        prev.map((c) => (c.id === chk.id ? { ...c, completed: !c.completed } : c))
                      )
                    }
                    className="h-4 w-4 accent-blue-700"
                  />
                  <span>{chk.label}</span>
                </label>
              ))}
            </div>

            {/* Photos Before / After */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Fotos antes ({repBefore.length})</span>
                  <label className="text-blue-700 cursor-pointer underline">
                    + Subir
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e, (url) => setRepBefore((p) => [...p, url]))
                      }
                    />
                  </label>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {repBefore.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt="Antes"
                      className="h-16 w-16 object-cover rounded border border-slate-200"
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Fotos después ({repAfter.length})</span>
                  <label className="text-blue-700 cursor-pointer underline">
                    + Subir
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileUpload(e, (url) => setRepAfter((p) => [...p, url]))
                      }
                    />
                  </label>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {repAfter.map((src, i) => (
                    <img
                      key={i}
                      src={src}
                      alt="Después"
                      className="h-16 w-16 object-cover rounded border border-slate-200"
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Parts Used -> Auto Stock Deduction */}
            {reportTicket.status !== 'Resuelto' && inventory.length > 0 && (
              <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 space-y-2">
                <div className="text-xs font-semibold text-slate-900">
                  Refacciones utilizadas (se descuentan automáticamente del stock al cerrar)
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={repPartId}
                    onChange={(e) => setRepPartId(e.target.value)}
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    {inventory.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.sku} — {i.name} (Disp: {i.available})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={repPartQty}
                    onChange={(e) => setRepPartQty(Number(e.target.value))}
                    className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setRepParts((prev) => [
                        ...prev,
                        { inventoryItemId: repPartId, quantity: repPartQty },
                      ])
                    }
                    className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white"
                  >
                    Agregar pieza
                  </button>
                </div>
                {repParts.length > 0 && (
                  <div className="text-xs space-y-1 pt-1">
                    {repParts.map((p, idx) => {
                      const inv = inventory.find((i) => i.id === p.inventoryItemId);
                      return (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {inv?.sku} — {inv?.name}
                          </span>
                          <span className="font-mono">-{p.quantity}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2 border-t border-slate-200 pt-3">
              <input
                value={repSignedBy}
                onChange={(e) => setRepSignedBy(e.target.value)}
                placeholder="Nombre de quien firma de conformidad"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <SignaturePad initialValue={repSignature} onSave={(d) => setRepSignature(d)} />
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportTicket(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-medium text-slate-700"
              >
                Cerrar
              </button>
              {reportTicket.status !== 'Resuelto' && (
                <button
                  type="submit"
                  className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-medium text-white"
                >
                  Finalizar servicio y descontar refacciones
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* New Ticket Modal */}
      {showNewTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleCreateTicket}
            className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-5 space-y-3 text-sm"
          >
            <h3 className="text-base font-semibold text-slate-900">
              Levantar Ticket de Servicio / Falla
            </h3>
            <select
              value={tkClientId}
              onChange={(e) => {
                setTkClientId(e.target.value);
                setTkElevId('');
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.commercialName}
                </option>
              ))}
            </select>
            <select
              value={tkElevId}
              onChange={(e) => setTkElevId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
            >
              <option value="">Seleccionar elevador (opcional)</option>
              {elevators
                .filter((e) => e.clientId === tkClientId)
                .map((e) => (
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
                <option value="Falla">Falla</option>
                <option value="Rescate">Rescate</option>
                <option value="Duda">Duda</option>
                <option value="Mantenimiento preventivo">Mantenimiento preventivo</option>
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
              placeholder="Describe la falla, piso o situación reportada..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewTicket(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white"
              >
                Crear ticket
              </button>
            </div>
          </form>
        </div>
      )}

      {/* New Preventive Schedule Modal */}
      {showNewSchedule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleSaveSchedule}
            className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-5 space-y-3 text-sm"
          >
            <h3 className="text-base font-semibold text-slate-900">
              Programar Mantenimiento Preventivo
            </h3>
            <select
              value={schClientId}
              onChange={(e) => setSchClientId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
            >
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.commercialName}
                </option>
              ))}
            </select>
            <select
              value={schElevId}
              onChange={(e) => setSchElevId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
            >
              {elevators
                .filter((e) => e.clientId === schClientId)
                .map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.brandModel} ({e.serialNumber})
                  </option>
                ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <select
                value={schFreq}
                onChange={(e) => setSchFreq(e.target.value as 'Mensual' | 'Trimestral')}
                className="rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
              >
                <option>Mensual</option>
                <option>Trimestral</option>
              </select>
              <input
                type="date"
                value={schDate}
                onChange={(e) => setSchDate(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <input
              value={schTech}
              onChange={(e) => setSchTech(e.target.value)}
              placeholder="Técnico asignado"
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewSchedule(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white"
              >
                Guardar programa
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
