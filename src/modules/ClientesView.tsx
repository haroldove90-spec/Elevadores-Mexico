import React, { useState } from 'react';
import { Building2, ChevronRight, MapPin, Plus, Search, X } from 'lucide-react';
import { useErpStore } from '../store/useErpStore';
import { Client, ElevatorUnit } from '../types/erp';
import { computeQuoteFinancials, formatMXN, formatShortDate } from '../utils/formatters';

export const ClientesView: React.FC = () => {
  const {
    clients,
    elevators,
    quotes,
    invoices,
    tickets,
    addClient,
    addClientLocation,
    addElevator,
  } = useErpStore();

  const [search, setSearch] = useState('');
  const [stageFilter, setStageFilter] = useState<string>('Todos');
  const [selectedClientId, setSelectedClientId] = useState<string>(clients[0]?.id || '');
  const [showNewClient, setShowNewClient] = useState(false);
  const [showNewLocation, setShowNewLocation] = useState(false);
  const [showNewElevator, setShowNewElevator] = useState(false);

  // New Client Form
  const [razonSocial, setRazonSocial] = useState('');
  const [commercialName, setCommercialName] = useState('');
  const [rfc, setRfc] = useState('');
  const [regimenFiscal, setRegimenFiscal] = useState('601 - General de Ley Personas Morales');
  const [billingEmail, setBillingEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [stage, setStage] = useState<Client['stage']>('Prospecto');
  const [locName, setLocName] = useState('');
  const [locAddress, setLocAddress] = useState('');
  const [locCity, setLocCity] = useState('');
  const [locContact, setLocContact] = useState('');

  // Extra Location Form
  const [extraLocName, setExtraLocName] = useState('');
  const [extraLocAddr, setExtraLocAddr] = useState('');
  const [extraLocCity, setExtraLocCity] = useState('');
  const [extraLocContact, setExtraLocContact] = useState('');
  const [extraLocPhone, setExtraLocPhone] = useState('');

  // New Elevator Form
  const [elvLocationId, setElvLocationId] = useState('');
  const [elvBrandModel, setElvBrandModel] = useState('EMX-Tracción Gearless 10P');
  const [elvSerial, setElvSerial] = useState('');
  const [elvType, setElvType] = useState<ElevatorUnit['type']>('Pasajeros');
  const [elvCapKg, setElvCapKg] = useState(800);
  const [elvPassengers, setElvPassengers] = useState(10);
  const [elvStops, setElvStops] = useState(8);
  const [elvInstallDate, setElvInstallDate] = useState(new Date().toISOString().slice(0, 10));
  const [elvWarranty, setElvWarranty] = useState('2028-12-17');

  const filteredClients = clients.filter((c) => {
    const matchesStage = stageFilter === 'Todos' || c.stage === stageFilter;
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      c.razonSocial.toLowerCase().includes(q) ||
      c.commercialName.toLowerCase().includes(q) ||
      c.rfc.toLowerCase().includes(q);
    return matchesStage && matchesSearch;
  });

  const activeClient = clients.find((c) => c.id === selectedClientId) || filteredClients[0];
  const clientElevators = elevators.filter((e) => e.clientId === activeClient?.id);
  const clientQuotes = quotes.filter((q) => q.clientId === activeClient?.id);
  const clientInvoices = invoices.filter((i) => i.clientId === activeClient?.id);
  const clientTickets = tickets.filter((t) => t.clientId === activeClient?.id);

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!razonSocial.trim() || !rfc.trim()) return;
    const id = addClient({
      razonSocial: razonSocial.trim(),
      commercialName: commercialName.trim() || razonSocial.trim(),
      rfc: rfc.trim().toUpperCase(),
      regimenFiscal,
      billingEmail: billingEmail.trim(),
      phone: phone.trim(),
      stage,
      locations: locName.trim()
        ? [
            {
              id: `loc_${Date.now()}`,
              name: locName.trim(),
              address: locAddress.trim(),
              city: locCity.trim(),
              siteContact: locContact.trim(),
              phone: phone.trim(),
            },
          ]
        : [],
    });
    setSelectedClientId(id);
    setShowNewClient(false);
    setRazonSocial('');
    setCommercialName('');
    setRfc('');
    setBillingEmail('');
    setPhone('');
    setLocName('');
    setLocAddress('');
    setLocCity('');
    setLocContact('');
  };

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClient || !extraLocName.trim()) return;
    addClientLocation(activeClient.id, {
      name: extraLocName.trim(),
      address: extraLocAddr.trim(),
      city: extraLocCity.trim(),
      siteContact: extraLocContact.trim(),
      phone: extraLocPhone.trim(),
    });
    setShowNewLocation(false);
    setExtraLocName('');
    setExtraLocAddr('');
    setExtraLocCity('');
    setExtraLocContact('');
    setExtraLocPhone('');
  };

  const handleAddElevator = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeClient || !elvSerial.trim()) return;
    addElevator({
      clientId: activeClient.id,
      locationId: elvLocationId || activeClient.locations[0]?.id || '',
      brandModel: elvBrandModel.trim(),
      serialNumber: elvSerial.trim().toUpperCase(),
      type: elvType,
      capacityKg: Number(elvCapKg),
      passengers: Number(elvPassengers),
      stops: Number(elvStops),
      installDate: elvInstallDate,
      warrantyUntil: elvWarranty,
      status: 'Operativo',
    });
    setShowNewElevator(false);
    setElvSerial('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Clientes y Expediente Técnico (CRM)</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Datos fiscales CFDI 4.0, múltiples inmuebles y ficha técnica por elevador
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewClient(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-800 whitespace-nowrap shrink-0 min-h-[44px]"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo cliente</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por razón social, proyecto o RFC..."
            className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {['Todos', 'Prospecto', 'Cotizado', 'Proyecto Activo', 'Cliente Póliza'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStageFilter(st)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                stageFilter === st
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {clients.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <Building2 className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-base font-semibold text-slate-900">Sin clientes registrados</h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Da de alta tu primer cliente o prospecto con sus datos fiscales e inmuebles para
            iniciar cotizaciones.
          </p>
          <button
            type="button"
            onClick={() => setShowNewClient(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
          >
            <Plus className="w-4 h-4" />
            <span>Registrar primer cliente</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Client List */}
          <div className="lg:col-span-5 space-y-2.5">
            {filteredClients.map((client) => {
              const isSelected = activeClient?.id === client.id;
              const unitCount = elevators.filter((e) => e.clientId === client.id).length;
              return (
                <button
                  key={client.id}
                  type="button"
                  onClick={() => setSelectedClientId(client.id)}
                  className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer ${
                    isSelected
                      ? 'border-blue-700 bg-blue-50/40'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-900 truncate">
                        {client.commercialName}
                      </div>
                      <div className="text-xs text-slate-600 truncate mt-0.5">
                        {client.razonSocial}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono">{client.rfc}</span>
                    <span aria-hidden="true">·</span>
                    <span>{client.stage}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {client.locations.length} sede(s) · {unitCount} elevador(es)
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Client Detail */}
          {activeClient && (
            <div className="lg:col-span-7 space-y-5">
              <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <div className="text-xs font-medium text-blue-700">{activeClient.stage}</div>
                    <h2 className="text-lg font-bold text-slate-900">{activeClient.razonSocial}</h2>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {activeClient.regimenFiscal}
                    </div>
                  </div>
                  <div className="text-xs sm:text-right space-y-0.5">
                    <div className="font-mono font-semibold text-slate-900">
                      RFC: {activeClient.rfc}
                    </div>
                    <div className="text-slate-600">{activeClient.billingEmail}</div>
                    <div className="text-slate-600 font-mono">{activeClient.phone}</div>
                  </div>
                </div>

                {/* Locations */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Ubicaciones / Inmuebles ({activeClient.locations.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setShowNewLocation(true)}
                      className="text-xs font-medium text-blue-700 hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Agregar sucursal</span>
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {activeClient.locations.map((loc) => (
                      <div
                        key={loc.id}
                        className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 text-xs space-y-1"
                      >
                        <div className="flex items-center gap-1.5 font-semibold text-slate-900">
                          <MapPin className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                          <span>{loc.name}</span>
                        </div>
                        <div className="text-slate-600">{loc.address}</div>
                        <div className="text-slate-500">
                          {loc.city} · Contacto: {loc.siteContact}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technical datasheets */}
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-sm font-semibold text-slate-900">
                      Fichas Técnicas de Elevadores ({clientElevators.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setElvLocationId(activeClient.locations[0]?.id || '');
                        setShowNewElevator(true);
                      }}
                      className="text-xs font-medium text-blue-700 hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Registrar elevador</span>
                    </button>
                  </div>
                  {clientElevators.length === 0 ? (
                    <div className="text-xs text-slate-500 py-2">
                      Aún no hay fichas técnicas registradas para este cliente.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {clientElevators.map((elv) => {
                        const loc = activeClient.locations.find((l) => l.id === elv.locationId);
                        return (
                          <div
                            key={elv.id}
                            className="rounded-lg border border-slate-200 p-3.5 text-xs space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="font-semibold text-sm text-slate-900">
                                {elv.brandModel}
                              </span>
                              <span
                                className={`font-semibold ${
                                  elv.status === 'Operativo'
                                    ? 'text-emerald-700'
                                    : elv.status === 'Fuera de servicio'
                                      ? 'text-red-700'
                                      : 'text-amber-700'
                                }`}
                              >
                                {elv.status}
                              </span>
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-slate-600">
                              <div>
                                <span className="text-slate-400 block">Serie</span>
                                <span className="font-mono text-slate-900">{elv.serialNumber}</span>
                              </div>
                              <div>
                                <span className="text-slate-400 block">Capacidad</span>
                                <span className="font-mono text-slate-900">
                                  {elv.capacityKg} kg / {elv.passengers} p.
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-400 block">Paradas / Tipo</span>
                                <span className="text-slate-900">
                                  {elv.stops} paradas · {elv.type}
                                </span>
                              </div>
                              <div>
                                <span className="text-slate-400 block">Garantía vigente</span>
                                <span className="font-mono text-slate-900">
                                  {formatShortDate(elv.warrantyUntil)}
                                </span>
                              </div>
                            </div>
                            {loc && (
                              <div className="text-[11px] text-slate-500">
                                Inmueble: {loc.name} · Instalación: {formatShortDate(elv.installDate)}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* History */}
                <div className="border-t border-slate-100 pt-4">
                  <h3 className="text-sm font-semibold text-slate-900 mb-2.5">
                    Historial comercial, fiscal y de servicio
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="rounded-lg border border-slate-200 p-3">
                      <div className="text-slate-500">Cotizaciones ({clientQuotes.length})</div>
                      <div className="mt-1.5 space-y-1">
                        {clientQuotes.map((q) => {
                          const f = computeQuoteFinancials(q.items, q.laborCost, q.marginPercent);
                          return (
                            <div key={q.id} className="flex justify-between gap-2">
                              <span className="font-mono text-slate-800">{q.folio}</span>
                              <span className="font-mono tabular-nums">{formatMXN(f.total)}</span>
                            </div>
                          );
                        })}
                        {clientQuotes.length === 0 && <span className="text-slate-400">Sin registros</span>}
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-200 p-3">
                      <div className="text-slate-500">Facturas ({clientInvoices.length})</div>
                      <div className="mt-1.5 space-y-1">
                        {clientInvoices.map((inv) => (
                          <div key={inv.id} className="flex justify-between gap-2">
                            <span className="font-mono text-slate-800">{inv.folio}</span>
                            <span className="font-mono tabular-nums">{inv.status}</span>
                          </div>
                        ))}
                        {clientInvoices.length === 0 && <span className="text-slate-400">Sin registros</span>}
                      </div>
                    </div>

                    <div className="rounded-lg border border-slate-200 p-3">
                      <div className="text-slate-500">Servicios ({clientTickets.length})</div>
                      <div className="mt-1.5 space-y-1">
                        {clientTickets.map((tk) => (
                          <div key={tk.id} className="flex justify-between gap-2">
                            <span className="font-mono text-slate-800">{tk.folio}</span>
                            <span>{tk.status}</span>
                          </div>
                        ))}
                        {clientTickets.length === 0 && <span className="text-slate-400">Sin registros</span>}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modal New Client */}
      {showNewClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <form
            onSubmit={handleCreateClient}
            className="w-full max-w-lg rounded-xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4 my-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slate-900">Alta de Cliente / Prospecto</h3>
              <button
                type="button"
                onClick={() => setShowNewClient(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Razón Social *</label>
                <input
                  required
                  value={razonSocial}
                  onChange={(e) => setRazonSocial(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  placeholder="Ej. Constructora Vertical del Centro S.A. de C.V."
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Nombre comercial / Proyecto</label>
                <input
                  value={commercialName}
                  onChange={(e) => setCommercialName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">RFC *</label>
                <input
                  required
                  value={rfc}
                  onChange={(e) => setRfc(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono uppercase"
                  placeholder="CVC210508ABC"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Régimen Fiscal</label>
                <select
                  value={regimenFiscal}
                  onChange={(e) => setRegimenFiscal(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option>601 - General de Ley Personas Morales</option>
                  <option>612 - Personas Físicas con Actividades Empresariales</option>
                  <option>626 - Régimen Simplificado de Confianza (RESICO)</option>
                  <option>603 - Personas Morales con Fines no Lucrativos</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Correo de facturación</label>
                <input
                  type="email"
                  value={billingEmail}
                  onChange={(e) => setBillingEmail(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Teléfono</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Etapa CRM</label>
                <select
                  value={stage}
                  onChange={(e) => setStage(e.target.value as Client['stage'])}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="Prospecto">Prospecto</option>
                  <option value="Cotizado">Cotizado</option>
                  <option value="Proyecto Activo">Proyecto Activo</option>
                  <option value="Cliente Póliza">Cliente Póliza</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Edificio / Sucursal inicial</label>
                <input
                  value={locName}
                  onChange={(e) => setLocName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  placeholder="Torre Principal"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Dirección de obra</label>
                <input
                  value={locAddress}
                  onChange={(e) => setLocAddress(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Ciudad / Estado</label>
                <input
                  value={locCity}
                  onChange={(e) => setLocCity(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 mb-1">Contacto en sitio</label>
                <input
                  value={locContact}
                  onChange={(e) => setLocContact(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewClient(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
              >
                Guardar cliente
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal New Location */}
      {showNewLocation && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddLocation}
            className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-5 space-y-3"
          >
            <h3 className="text-base font-semibold text-slate-900">Agregar Ubicación / Sucursal</h3>
            <input
              required
              placeholder="Nombre del edificio o sucursal"
              value={extraLocName}
              onChange={(e) => setExtraLocName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Dirección completa"
              value={extraLocAddr}
              onChange={(e) => setExtraLocAddr(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Ciudad y estado"
              value={extraLocCity}
              onChange={(e) => setExtraLocCity(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Contacto en sitio"
              value={extraLocContact}
              onChange={(e) => setExtraLocContact(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Teléfono"
              value={extraLocPhone}
              onChange={(e) => setExtraLocPhone(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewLocation(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white"
              >
                Guardar ubicación
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal New Elevator Datasheet */}
      {showNewElevator && activeClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddElevator}
            className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-5 space-y-3"
          >
            <h3 className="text-base font-semibold text-slate-900">Nueva Ficha Técnica de Elevador</h3>
            <select
              value={elvLocationId}
              onChange={(e) => setElvLocationId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              {activeClient.locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Marca / Modelo (ej. EMX-Gearless 10P)"
              value={elvBrandModel}
              onChange={(e) => setElvBrandModel(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              required
              placeholder="Número de serie (ej. EMX-2026-0910)"
              value={elvSerial}
              onChange={(e) => setElvSerial(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono uppercase"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={elvType}
                onChange={(e) => setElvType(e.target.value as ElevatorUnit['type'])}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option>Pasajeros</option>
                <option>Montacargas</option>
                <option>Residencial</option>
                <option>Camillero</option>
                <option>Panorámico</option>
              </select>
              <input
                type="number"
                placeholder="Paradas"
                value={elvStops}
                onChange={(e) => setElvStops(Number(e.target.value))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Capacidad kg"
                value={elvCapKg}
                onChange={(e) => setElvCapKg(Number(e.target.value))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Pasajeros"
                value={elvPassengers}
                onChange={(e) => setElvPassengers(Number(e.target.value))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <div>
                <label className="text-[11px] text-slate-500">Instalación</label>
                <input
                  type="date"
                  value={elvInstallDate}
                  onChange={(e) => setElvInstallDate(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Vigencia garantía</label>
                <input
                  type="date"
                  value={elvWarranty}
                  onChange={(e) => setElvWarranty(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewElevator(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white"
              >
                Guardar ficha
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
