import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  DEFAULT_ROLES,
  SAMPLE_ACCOUNTS_PAYABLE,
  SAMPLE_CLIENTS,
  SAMPLE_ELEVATORS,
  SAMPLE_INVENTORY,
  SAMPLE_INVOICES,
  SAMPLE_KARDEX,
  SAMPLE_PREVENTIVE_SCHEDULES,
  SAMPLE_PURCHASE_ORDERS,
  SAMPLE_QUOTES,
  SAMPLE_SUPPLIERS,
  SAMPLE_TICKETS,
  SAMPLE_USERS,
  SAMPLE_WORK_ORDERS,
} from '../data/seedData';
import {
  AccountPayable,
  ChecklistItem,
  Client,
  ClientLocation,
  ElevatorUnit,
  InventoryItem,
  Invoice,
  InvoicePaymentRecord,
  KardexMovement,
  ModuleId,
  PreventiveSchedule,
  PurchaseOrder,
  Quote,
  QuoteStatus,
  RoleDefinition,
  RoleId,
  ServiceTicket,
  SupabaseConfig,
  Supplier,
  SystemUser,
  UsedPartEntry,
  WorkOrder,
} from '../types/erp';
import { computeQuoteFinancials, generateId } from '../utils/formatters';

const STORAGE_KEY = 'emx_erp_state_v1';
const SAMPLE_CLEARED_KEY = 'emx_sample_cleared';
const SUPABASE_CONFIG_KEY = 'emx_supabase_config';

export const DEFAULT_SUPABASE_TABLES = [
  'clients',
  'elevators',
  'quotes',
  'inventory_items',
  'kardex_movements',
  'suppliers',
  'purchase_orders',
  'accounts_payable',
  'invoices',
  'work_orders',
  'service_tickets',
  'preventive_schedules',
  'system_users',
];

interface PersistedState {
  roles: RoleDefinition[];
  users: SystemUser[];
  clients: Client[];
  elevators: ElevatorUnit[];
  quotes: Quote[];
  inventory: InventoryItem[];
  kardex: KardexMovement[];
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  accountsPayable: AccountPayable[];
  invoices: Invoice[];
  workOrders: WorkOrder[];
  tickets: ServiceTicket[];
  preventiveSchedules: PreventiveSchedule[];
}

function getInitialPersistedState(): PersistedState {
  const sampleCleared = localStorage.getItem(SAMPLE_CLEARED_KEY) === 'true';
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      const hydratedRoles = parsed.roles?.length
        ? parsed.roles.map((r) => ({
            ...r,
            allowedModules: r.allowedModules.includes('manual')
              ? r.allowedModules
              : [...r.allowedModules, 'manual' as ModuleId],
          }))
        : DEFAULT_ROLES;
      return {
        roles: hydratedRoles,
        users: parsed.users ?? (sampleCleared ? [] : SAMPLE_USERS),
        clients: parsed.clients ?? (sampleCleared ? [] : SAMPLE_CLIENTS),
        elevators: parsed.elevators ?? (sampleCleared ? [] : SAMPLE_ELEVATORS),
        quotes: parsed.quotes ?? (sampleCleared ? [] : SAMPLE_QUOTES),
        inventory: parsed.inventory ?? (sampleCleared ? [] : SAMPLE_INVENTORY),
        kardex: parsed.kardex ?? (sampleCleared ? [] : SAMPLE_KARDEX),
        suppliers: parsed.suppliers ?? (sampleCleared ? [] : SAMPLE_SUPPLIERS),
        purchaseOrders: parsed.purchaseOrders ?? (sampleCleared ? [] : SAMPLE_PURCHASE_ORDERS),
        accountsPayable: parsed.accountsPayable ?? (sampleCleared ? [] : SAMPLE_ACCOUNTS_PAYABLE),
        invoices: parsed.invoices ?? (sampleCleared ? [] : SAMPLE_INVOICES),
        workOrders: parsed.workOrders ?? (sampleCleared ? [] : SAMPLE_WORK_ORDERS),
        tickets: parsed.tickets ?? (sampleCleared ? [] : SAMPLE_TICKETS),
        preventiveSchedules:
          parsed.preventiveSchedules ?? (sampleCleared ? [] : SAMPLE_PREVENTIVE_SCHEDULES),
      };
    } catch {
      // Fallback below
    }
  }

  if (sampleCleared) {
    return {
      roles: DEFAULT_ROLES,
      users: [],
      clients: [],
      elevators: [],
      quotes: [],
      inventory: [],
      kardex: [],
      suppliers: [],
      purchaseOrders: [],
      accountsPayable: [],
      invoices: [],
      workOrders: [],
      tickets: [],
      preventiveSchedules: [],
    };
  }

  return {
    roles: DEFAULT_ROLES,
    users: SAMPLE_USERS,
    clients: SAMPLE_CLIENTS,
    elevators: SAMPLE_ELEVATORS,
    quotes: SAMPLE_QUOTES,
    inventory: SAMPLE_INVENTORY,
    kardex: SAMPLE_KARDEX,
    suppliers: SAMPLE_SUPPLIERS,
    purchaseOrders: SAMPLE_PURCHASE_ORDERS,
    accountsPayable: SAMPLE_ACCOUNTS_PAYABLE,
    invoices: SAMPLE_INVOICES,
    workOrders: SAMPLE_WORK_ORDERS,
    tickets: SAMPLE_TICKETS,
    preventiveSchedules: SAMPLE_PREVENTIVE_SCHEDULES,
  };
}

function getInitialSupabaseConfig(): SupabaseConfig {
  const envUrl = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_URL || '';
  const envKey = (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_ANON_KEY || '';
  const raw = localStorage.getItem(SUPABASE_CONFIG_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
      return {
        url: parsed.url || envUrl,
        anonKey: parsed.anonKey || envKey,
        tables: parsed.tables?.length ? parsed.tables : DEFAULT_SUPABASE_TABLES,
      };
    } catch {
      // Ignore parse error
    }
  }
  return {
    url: envUrl,
    anonKey: envKey,
    tables: DEFAULT_SUPABASE_TABLES,
  };
}

export interface PurgeResult {
  localCleared: boolean;
  supabaseAttempted: boolean;
  supabaseResults: { table: string; ok: boolean; status?: number; message: string }[];
}

interface ErpContextValue extends PersistedState {
  activeRole: RoleId | null;
  activeModule: ModuleId;
  activeClientPortalId: string;
  sampleCleared: boolean;
  supabaseConfig: SupabaseConfig;
  setActiveRole: (role: RoleId | null) => void;
  setActiveModule: (module: ModuleId) => void;
  setActiveClientPortalId: (clientId: string) => void;
  saveSupabaseConfig: (cfg: SupabaseConfig) => void;
  clearAllSampleData: (mode?: 'sample_only' | 'all_records') => Promise<PurgeResult>;
  restoreSampleData: () => void;

  // Admin / Users & Permissions
  addUser: (user: Omit<SystemUser, 'id'>) => void;
  toggleUserActive: (userId: string) => void;
  toggleRoleModulePermission: (roleId: RoleId, moduleId: ModuleId) => void;

  // CRM
  addClient: (client: Omit<Client, 'id' | 'createdAt'>) => string;
  addClientLocation: (clientId: string, location: Omit<ClientLocation, 'id'>) => void;
  addElevator: (elevator: Omit<ElevatorUnit, 'id'>) => void;

  // Quotes
  addQuote: (quote: Omit<Quote, 'id' | 'folio' | 'createdAt'>) => string;
  updateQuoteStatus: (quoteId: string, status: QuoteStatus) => void;
  approveQuoteAsDirector: (quoteId: string) => void;
  convertQuoteToWorkOrder: (quoteId: string) => {
    workOrderId: string;
    generatedPoCount: number;
    generatedInvoiceFolio: string;
  };

  // Stock & Kardex
  addInventoryItem: (item: Omit<InventoryItem, 'id'>) => void;
  registerStockMovement: (params: {
    itemId: string;
    type: KardexMovement['type'];
    quantity: number;
    reference: string;
    notes: string;
  }) => void;

  // Suppliers & Purchase Orders
  addSupplier: (supplier: Omit<Supplier, 'id'>) => void;
  createPurchaseOrder: (params: {
    supplierId: string;
    linkedWorkOrderId?: string;
    expectedDate: string;
    lines: { inventoryItemId: string; orderedQty: number; unitPrice: number }[];
  }) => string;
  authorizePurchaseOrder: (poId: string) => void;
  receivePurchaseOrder: (
    poId: string,
    receivedLines: { inventoryItemId: string; qtyNow: number }[],
    supplierInvoiceRef: string
  ) => void;
  payAccountPayable: (apId: string, amount: number) => void;

  // Billing & Collections
  createInvoice: (invoice: Omit<Invoice, 'id' | 'folio' | 'uuid' | 'issuedAt' | 'paidAmount' | 'status' | 'payments'>) => string;
  registerInvoicePayment: (invoiceId: string, payment: Omit<InvoicePaymentRecord, 'id'>) => void;
  generateRecurringPolicyInvoices: () => number;

  // Work Orders & Post-sales
  createWorkOrder: (wo: Omit<WorkOrder, 'id' | 'folio' | 'createdAt'>) => string;
  updateWorkOrderPhase: (woId: string, phase: WorkOrder['phase']) => void;
  toggleWorkOrderChecklist: (woId: string, checklistId: string) => void;
  addWorkOrderPhoto: (woId: string, dataUrl: string) => void;
  saveWorkOrderSignature: (woId: string, signatureDataUrl: string, signedByName: string) => void;
  requestExtraSpareForWorkOrder: (woId: string, inventoryItemId: string, qty: number) => void;

  createServiceTicket: (ticket: Omit<ServiceTicket, 'id' | 'folio' | 'createdAt' | 'checklist' | 'photosBefore' | 'photosAfter' | 'partsUsed'> & { checklist?: ChecklistItem[] }) => string;
  assignTicketTech: (ticketId: string, techName: string) => void;
  completeServiceTicket: (params: {
    ticketId: string;
    checklist: ChecklistItem[];
    photosBefore: string[];
    photosAfter: string[];
    partsUsed: UsedPartEntry[];
    signatureDataUrl?: string;
    signedByName?: string;
  }) => void;
  addPreventiveSchedule: (schedule: Omit<PreventiveSchedule, 'id'>) => void;
  triggerPreventiveTicket: (scheduleId: string) => void;
}

const ErpContext = createContext<ErpContextValue | null>(null);

export const ErpProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(getInitialPersistedState);
  const [activeRole, setActiveRoleState] = useState<RoleId | null>(null);
  const [activeModule, setActiveModule] = useState<ModuleId>('resumen');
  const [activeClientPortalId, setActiveClientPortalId] = useState<string>('');
  const [sampleCleared, setSampleCleared] = useState<boolean>(
    () => localStorage.getItem(SAMPLE_CLEARED_KEY) === 'true'
  );
  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseConfig>(getInitialSupabaseConfig);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  useEffect(() => {
    if (!activeClientPortalId && state.clients.length > 0) {
      setActiveClientPortalId(state.clients[0].id);
    }
  }, [activeClientPortalId, state.clients]);

  const setActiveRole = (role: RoleId | null) => {
    setActiveRoleState(role);
    if (role) {
      const def = state.roles.find((r) => r.id === role);
      setActiveModule(def ? def.defaultModule : 'resumen');
    }
  };

  const activeRoleName =
    state.roles.find((r) => r.id === activeRole)?.name || 'Sistema Elevadores México';

  const saveSupabaseConfig = (cfg: SupabaseConfig) => {
    setSupabaseConfig(cfg);
    localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify(cfg));
  };

  const clearAllSampleData = async (
    mode: 'sample_only' | 'all_records' = 'sample_only'
  ): Promise<PurgeResult> => {
    localStorage.setItem(SAMPLE_CLEARED_KEY, 'true');
    setSampleCleared(true);

    setState((prev) => {
      if (mode === 'all_records') {
        return {
          ...prev,
          users: [],
          clients: [],
          elevators: [],
          quotes: [],
          inventory: [],
          kardex: [],
          suppliers: [],
          purchaseOrders: [],
          accountsPayable: [],
          invoices: [],
          workOrders: [],
          tickets: [],
          preventiveSchedules: [],
        };
      }
      return {
        ...prev,
        users: prev.users.filter((u) => !u.isSample),
        clients: prev.clients.filter((c) => !c.isSample),
        elevators: prev.elevators.filter((e) => !e.isSample),
        quotes: prev.quotes.filter((q) => !q.isSample),
        inventory: prev.inventory.filter((i) => !i.isSample),
        kardex: prev.kardex.filter((k) => !k.isSample),
        suppliers: prev.suppliers.filter((s) => !s.isSample),
        purchaseOrders: prev.purchaseOrders.filter((p) => !p.isSample),
        accountsPayable: prev.accountsPayable.filter((a) => !a.isSample),
        invoices: prev.invoices.filter((f) => !f.isSample),
        workOrders: prev.workOrders.filter((w) => !w.isSample),
        tickets: prev.tickets.filter((t) => !t.isSample),
        preventiveSchedules: prev.preventiveSchedules.filter((p) => !p.isSample),
      };
    });

    const supabaseResults: PurgeResult['supabaseResults'] = [];
    const baseUrl = supabaseConfig.url.trim().replace(/\/+$/, '');
    const key = supabaseConfig.anonKey.trim();

    if (baseUrl && key) {
      for (const table of supabaseConfig.tables) {
        const filter = mode === 'all_records' ? 'id=not.is.null' : 'is_sample=eq.true';
        try {
          const resp = await fetch(`${baseUrl}/rest/v1/${table}?${filter}`, {
            method: 'DELETE',
            headers: {
              apikey: key,
              Authorization: `Bearer ${key}`,
              Prefer: 'return=minimal',
            },
          });
          supabaseResults.push({
            table,
            ok: resp.ok,
            status: resp.status,
            message: resp.ok
              ? 'Registros eliminados en Supabase'
              : `HTTP ${resp.status} — Verifica tabla o políticas RLS`,
          });
        } catch (err) {
          supabaseResults.push({
            table,
            ok: false,
            message: err instanceof Error ? err.message : 'Error de conexión',
          });
        }
      }
    }

    return {
      localCleared: true,
      supabaseAttempted: Boolean(baseUrl && key),
      supabaseResults,
    };
  };

  const restoreSampleData = () => {
    localStorage.setItem(SAMPLE_CLEARED_KEY, 'false');
    setSampleCleared(false);
    setState((prev) => ({
      ...prev,
      users: SAMPLE_USERS,
      clients: SAMPLE_CLIENTS,
      elevators: SAMPLE_ELEVATORS,
      quotes: SAMPLE_QUOTES,
      inventory: SAMPLE_INVENTORY,
      kardex: SAMPLE_KARDEX,
      suppliers: SAMPLE_SUPPLIERS,
      purchaseOrders: SAMPLE_PURCHASE_ORDERS,
      accountsPayable: SAMPLE_ACCOUNTS_PAYABLE,
      invoices: SAMPLE_INVOICES,
      workOrders: SAMPLE_WORK_ORDERS,
      tickets: SAMPLE_TICKETS,
      preventiveSchedules: SAMPLE_PREVENTIVE_SCHEDULES,
    }));
  };

  // Admin & Users
  const addUser = (user: Omit<SystemUser, 'id'>) => {
    setState((prev) => ({
      ...prev,
      users: [...prev.users, { ...user, id: generateId('usr'), isSample: false }],
    }));
  };

  const toggleUserActive = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === userId ? { ...u, active: !u.active } : u)),
    }));
  };

  const toggleRoleModulePermission = (roleId: RoleId, moduleId: ModuleId) => {
    setState((prev) => ({
      ...prev,
      roles: prev.roles.map((r) => {
        if (r.id !== roleId) return r;
        const exists = r.allowedModules.includes(moduleId);
        const next = exists
          ? r.allowedModules.filter((m) => m !== moduleId)
          : [...r.allowedModules, moduleId];
        return { ...r, allowedModules: next.length ? next : [r.defaultModule] };
      }),
    }));
  };

  // CRM
  const addClient = (client: Omit<Client, 'id' | 'createdAt'>): string => {
    const id = generateId('cli');
    const createdAt = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      clients: [{ ...client, id, createdAt, isSample: false }, ...prev.clients],
    }));
    return id;
  };

  const addClientLocation = (clientId: string, location: Omit<ClientLocation, 'id'>) => {
    setState((prev) => ({
      ...prev,
      clients: prev.clients.map((c) =>
        c.id === clientId
          ? { ...c, locations: [...c.locations, { ...location, id: generateId('loc') }] }
          : c
      ),
    }));
  };

  const addElevator = (elevator: Omit<ElevatorUnit, 'id'>) => {
    setState((prev) => ({
      ...prev,
      elevators: [{ ...elevator, id: generateId('elv'), isSample: false }, ...prev.elevators],
    }));
  };

  // Quotes
  const addQuote = (quote: Omit<Quote, 'id' | 'folio' | 'createdAt'>): string => {
    const id = generateId('quo');
    const folio = `COT-2026-${String(state.quotes.length + 122).padStart(3, '0')}`;
    const createdAt = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      quotes: [{ ...quote, id, folio, createdAt, isSample: false }, ...prev.quotes],
    }));
    return id;
  };

  const updateQuoteStatus = (quoteId: string, status: QuoteStatus) => {
    setState((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) => (q.id === quoteId ? { ...q, status } : q)),
    }));
  };

  const approveQuoteAsDirector = (quoteId: string) => {
    setState((prev) => ({
      ...prev,
      quotes: prev.quotes.map((q) =>
        q.id === quoteId ? { ...q, directorApproved: true, status: 'Aprobado' } : q
      ),
    }));
  };

  const convertQuoteToWorkOrder = (quoteId: string) => {
    const quote = state.quotes.find((q) => q.id === quoteId);
    if (!quote) {
      return { workOrderId: '', generatedPoCount: 0, generatedInvoiceFolio: '' };
    }
    const woId = generateId('wo');
    const woFolio = `OT-2026-${String(state.workOrders.length + 42).padStart(3, '0')}`;
    const today = new Date().toISOString().slice(0, 10);
    const fin = computeQuoteFinancials(quote.items, quote.laborCost, quote.marginPercent);

    // Reserve stock and detect shortages
    const updatedInventory = [...state.inventory];
    const newKardex: KardexMovement[] = [];
    const woMaterials: WorkOrder['materials'] = [];
    const shortageBySupplier: Record<
      string,
      { inventoryItemId: string; orderedQty: number; unitPrice: number }[]
    > = {};

    for (const item of quote.items) {
      if (!item.inventoryItemId) continue;
      const invIdx = updatedInventory.findIndex((i) => i.id === item.inventoryItemId);
      if (invIdx === -1) continue;
      const inv = updatedInventory[invIdx];
      const reserveQty = Math.min(inv.available, item.quantity);
      const shortageQty = item.quantity - reserveQty;

      if (reserveQty > 0) {
        updatedInventory[invIdx] = {
          ...inv,
          available: inv.available - reserveQty,
          reserved: inv.reserved + reserveQty,
        };
        newKardex.push({
          id: generateId('kar'),
          itemId: inv.id,
          date: today,
          type: 'Reserva para proyecto',
          quantity: reserveQty,
          reference: woFolio,
          lotOrSerial: inv.lotOrSerial,
          userRole: activeRoleName,
          notes: `Reserva automática al convertir ${quote.folio}`,
          isSample: false,
        });
      }

      if (shortageQty > 0) {
        const supId = inv.preferredSupplierId || state.suppliers[0]?.id || 'sup_1';
        if (!shortageBySupplier[supId]) shortageBySupplier[supId] = [];
        shortageBySupplier[supId].push({
          inventoryItemId: inv.id,
          orderedQty: shortageQty,
          unitPrice: inv.unitCost,
        });
        updatedInventory[invIdx] = {
          ...updatedInventory[invIdx],
          inTransit: updatedInventory[invIdx].inTransit + shortageQty,
        };
      }

      woMaterials.push({
        inventoryItemId: inv.id,
        requiredQty: item.quantity,
        reservedQty: reserveQty,
        consumedQty: 0,
      });
    }

    const newPOs: PurchaseOrder[] = Object.entries(shortageBySupplier).map(([supId, lines], i) => {
      const expected = new Date();
      expected.setDate(expected.getDate() + 10);
      return {
        id: generateId('po'),
        folio: `OC-2026-${String(state.purchaseOrders.length + 26 + i).padStart(3, '0')}`,
        supplierId: supId,
        linkedWorkOrderId: woId,
        status: 'Pendiente autorización',
        lines: lines.map((l) => ({ ...l, receivedQty: 0 })),
        expectedDate: expected.toISOString().slice(0, 10),
        createdAt: today,
        isSample: false,
      };
    });

    const newWorkOrder: WorkOrder = {
      id: woId,
      folio: woFolio,
      clientId: quote.clientId,
      locationId: quote.locationId,
      quoteId: quote.id,
      title: quote.projectTitle,
      phase: 'Fabricación',
      assignedTech: 'Ing. Luis Hernández',
      scheduledDate: today,
      materials: woMaterials,
      checklist: [
        { id: generateId('chk'), label: 'Revisión de plano de cubo y especificaciones', completed: false },
        { id: generateId('chk'), label: 'Fabricación e integración de cabina y chasis', completed: false },
        { id: generateId('chk'), label: 'Instalación mecánica y cableado de control', completed: false },
        { id: generateId('chk'), label: 'Pruebas finales de carga, nivelación y seguridad', completed: false },
      ],
      photos: [],
      notes: `Orden generada desde ${quote.folio}`,
      createdAt: today,
      isSample: false,
    };

    // Create 50% milestone advance invoice
    const advanceFolio = `F-${4030 + state.invoices.length}`;
    const advanceSub = Number((fin.subtotal * 0.5).toFixed(2));
    const advanceIva = Number((advanceSub * 0.16).toFixed(2));
    const advanceTotal = Number((advanceSub + advanceIva).toFixed(2));
    const due = new Date();
    due.setDate(due.getDate() + 7);

    const advanceInvoice: Invoice = {
      id: generateId('fac'),
      folio: advanceFolio,
      uuid: crypto.randomUUID ? crypto.randomUUID().toUpperCase() : `UUID-${Date.now()}`,
      clientId: quote.clientId,
      quoteId: quote.id,
      workOrderId: woId,
      documentType: 'Pre-factura',
      milestoneLabel: '50% Anticipo de Fabricación',
      usoCfdi: 'I04 - Equipo de transporte y maquinaria',
      isRecurringPolicy: false,
      subtotal: advanceSub,
      iva: advanceIva,
      total: advanceTotal,
      paidAmount: 0,
      dueDate: due.toISOString().slice(0, 10),
      issuedAt: today,
      status: 'Pendiente',
      payments: [],
      isSample: false,
    };

    setState((prev) => ({
      ...prev,
      inventory: updatedInventory,
      kardex: [...newKardex, ...prev.kardex],
      purchaseOrders: [...newPOs, ...prev.purchaseOrders],
      workOrders: [newWorkOrder, ...prev.workOrders],
      invoices: [advanceInvoice, ...prev.invoices],
      quotes: prev.quotes.map((q) =>
        q.id === quoteId ? { ...q, status: 'Aprobado', convertedOrderId: woId } : q
      ),
      clients: prev.clients.map((c) =>
        c.id === quote.clientId ? { ...c, stage: 'Proyecto Activo' } : c
      ),
    }));

    return {
      workOrderId: woId,
      generatedPoCount: newPOs.length,
      generatedInvoiceFolio: advanceFolio,
    };
  };

  // Stock
  const addInventoryItem = (item: Omit<InventoryItem, 'id'>) => {
    setState((prev) => ({
      ...prev,
      inventory: [{ ...item, id: generateId('inv'), isSample: false }, ...prev.inventory],
    }));
  };

  const registerStockMovement: ErpContextValue['registerStockMovement'] = ({
    itemId,
    type,
    quantity,
    reference,
    notes,
  }) => {
    if (quantity <= 0) return;
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const target = prev.inventory.find((i) => i.id === itemId);
      if (!target) return prev;
      const isEntry = type === 'Entrada por compra' || type === 'Devolución';
      const delta = isEntry ? quantity : -quantity;
      const nextAvailable = Math.max(0, target.available + delta);

      const kar: KardexMovement = {
        id: generateId('kar'),
        itemId,
        date: today,
        type,
        quantity,
        reference,
        lotOrSerial: target.lotOrSerial,
        userRole: activeRoleName,
        notes,
        isSample: false,
      };

      return {
        ...prev,
        inventory: prev.inventory.map((i) =>
          i.id === itemId ? { ...i, available: nextAvailable } : i
        ),
        kardex: [kar, ...prev.kardex],
      };
    });
  };

  // Suppliers & POs
  const addSupplier = (supplier: Omit<Supplier, 'id'>) => {
    setState((prev) => ({
      ...prev,
      suppliers: [{ ...supplier, id: generateId('sup'), isSample: false }, ...prev.suppliers],
    }));
  };

  const createPurchaseOrder: ErpContextValue['createPurchaseOrder'] = ({
    supplierId,
    linkedWorkOrderId,
    expectedDate,
    lines,
  }) => {
    const id = generateId('po');
    const folio = `OC-2026-${String(state.purchaseOrders.length + 26).padStart(3, '0')}`;
    const today = new Date().toISOString().slice(0, 10);
    const totalAmount = lines.reduce((acc, l) => acc + l.orderedQty * l.unitPrice, 0);

    const po: PurchaseOrder = {
      id,
      folio,
      supplierId,
      linkedWorkOrderId,
      status: totalAmount > 80000 && activeRole !== 'admin' ? 'Pendiente autorización' : 'Enviada a proveedor',
      lines: lines.map((l) => ({ ...l, receivedQty: 0 })),
      expectedDate,
      createdAt: today,
      isSample: false,
    };

    setState((prev) => ({
      ...prev,
      purchaseOrders: [po, ...prev.purchaseOrders],
      inventory: prev.inventory.map((inv) => {
        const line = lines.find((l) => l.inventoryItemId === inv.id);
        return line ? { ...inv, inTransit: inv.inTransit + line.orderedQty } : inv;
      }),
    }));
    return folio;
  };

  const authorizePurchaseOrder = (poId: string) => {
    setState((prev) => ({
      ...prev,
      purchaseOrders: prev.purchaseOrders.map((po) =>
        po.id === poId ? { ...po, status: 'Enviada a proveedor' } : po
      ),
    }));
  };

  const receivePurchaseOrder: ErpContextValue['receivePurchaseOrder'] = (
    poId,
    receivedLines,
    supplierInvoiceRef
  ) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const po = prev.purchaseOrders.find((p) => p.id === poId);
      if (!po) return prev;
      const supplier = prev.suppliers.find((s) => s.id === po.supplierId);

      const newKardex: KardexMovement[] = [];
      let receivedValueSubtotal = 0;

      const updatedLines = po.lines.map((line) => {
        const rec = receivedLines.find((r) => r.inventoryItemId === line.inventoryItemId);
        const qtyNow = rec ? Math.min(rec.qtyNow, line.orderedQty - line.receivedQty) : 0;
        if (qtyNow > 0) {
          receivedValueSubtotal += qtyNow * line.unitPrice;
          const invItem = prev.inventory.find((i) => i.id === line.inventoryItemId);
          newKardex.push({
            id: generateId('kar'),
            itemId: line.inventoryItemId,
            date: today,
            type: 'Entrada por compra',
            quantity: qtyNow,
            reference: po.folio,
            lotOrSerial: invItem?.lotOrSerial || 'LOTE-REC',
            userRole: activeRoleName,
            notes: `Recepción de mercancía (${supplierInvoiceRef || 'Sin remisión'})`,
            isSample: false,
          });
        }
        return { ...line, receivedQty: line.receivedQty + qtyNow };
      });

      const allReceived = updatedLines.every((l) => l.receivedQty >= l.orderedQty);
      const anyReceived = updatedLines.some((l) => l.receivedQty > 0);
      const nextStatus: PurchaseOrder['status'] = allReceived
        ? 'Recibida total'
        : anyReceived
          ? 'Recepción parcial'
          : po.status;

      const updatedInventory = prev.inventory.map((inv) => {
        const rec = receivedLines.find((r) => r.inventoryItemId === inv.id);
        const origLine = po.lines.find((l) => l.inventoryItemId === inv.id);
        if (!rec || !origLine) return inv;
        const qtyNow = Math.min(rec.qtyNow, origLine.orderedQty - origLine.receivedQty);
        if (qtyNow <= 0) return inv;
        return {
          ...inv,
          available: inv.available + qtyNow,
          inTransit: Math.max(0, inv.inTransit - qtyNow),
        };
      });

      const due = new Date();
      due.setDate(due.getDate() + (supplier?.creditDays || 30));

      const newAp: AccountPayable[] =
        receivedValueSubtotal > 0
          ? [
              {
                id: generateId('ap'),
                supplierId: po.supplierId,
                purchaseOrderId: po.id,
                supplierInvoiceRef: supplierInvoiceRef || `REM-${po.folio}`,
                amount: Number((receivedValueSubtotal * 1.16).toFixed(2)),
                paidAmount: 0,
                dueDate: due.toISOString().slice(0, 10),
                status: 'Pendiente',
                isSample: false,
              },
            ]
          : [];

      return {
        ...prev,
        purchaseOrders: prev.purchaseOrders.map((p) =>
          p.id === poId ? { ...p, lines: updatedLines, status: nextStatus } : p
        ),
        inventory: updatedInventory,
        kardex: [...newKardex, ...prev.kardex],
        accountsPayable: [...newAp, ...prev.accountsPayable],
      };
    });
  };

  const payAccountPayable = (apId: string, amount: number) => {
    setState((prev) => ({
      ...prev,
      accountsPayable: prev.accountsPayable.map((ap) => {
        if (ap.id !== apId) return ap;
        const paid = Math.min(ap.amount, ap.paidAmount + amount);
        return {
          ...ap,
          paidAmount: paid,
          status: paid >= ap.amount - 0.01 ? 'Pagada' : 'Pago parcial',
        };
      }),
    }));
  };

  // Billing
  const createInvoice: ErpContextValue['createInvoice'] = (invoice) => {
    const id = generateId('fac');
    const folio = `F-${4030 + state.invoices.length}`;
    const today = new Date().toISOString().slice(0, 10);
    const uuid = crypto.randomUUID ? crypto.randomUUID().toUpperCase() : `UUID-${Date.now()}`;
    setState((prev) => ({
      ...prev,
      invoices: [
        {
          ...invoice,
          id,
          folio,
          uuid,
          issuedAt: today,
          paidAmount: 0,
          status: 'Pendiente',
          payments: [],
          isSample: false,
        },
        ...prev.invoices,
      ],
    }));
    return folio;
  };

  const registerInvoicePayment = (
    invoiceId: string,
    payment: Omit<InvoicePaymentRecord, 'id'>
  ) => {
    setState((prev) => ({
      ...prev,
      invoices: prev.invoices.map((inv) => {
        if (inv.id !== invoiceId) return inv;
        const nextPaid = Math.min(inv.total, inv.paidAmount + payment.amount);
        const status =
          nextPaid >= inv.total - 0.01
            ? 'Pagada'
            : nextPaid > 0
              ? 'Pago parcial'
              : inv.status;
        return {
          ...inv,
          paidAmount: Number(nextPaid.toFixed(2)),
          status,
          payments: [...inv.payments, { ...payment, id: generateId('pay') }],
        };
      }),
    }));
  };

  const generateRecurringPolicyInvoices = (): number => {
    const policyClients = state.clients.filter((c) => c.stage === 'Cliente Póliza');
    if (policyClients.length === 0) return 0;
    const today = new Date().toISOString().slice(0, 10);
    const due = new Date();
    due.setDate(due.getDate() + 15);
    const newInvoices: Invoice[] = policyClients.map((client, idx) => {
      const units = state.elevators.filter((e) => e.clientId === client.id).length || 1;
      const subtotal = units * 9250;
      const iva = Number((subtotal * 0.16).toFixed(2));
      const total = Number((subtotal + iva).toFixed(2));
      return {
        id: generateId('fac'),
        folio: `F-${4030 + state.invoices.length + idx}`,
        uuid: crypto.randomUUID ? crypto.randomUUID().toUpperCase() : `UUID-${Date.now()}-${idx}`,
        clientId: client.id,
        documentType: 'CFDI 4.0',
        milestoneLabel: `Póliza Recurrente Mantenimiento (${units} equipo${units > 1 ? 's' : ''})`,
        usoCfdi: 'G03 - Gastos en general',
        isRecurringPolicy: true,
        recurringFrequency: 'Mensual',
        subtotal,
        iva,
        total,
        paidAmount: 0,
        dueDate: due.toISOString().slice(0, 10),
        issuedAt: today,
        status: 'Pendiente',
        payments: [],
        isSample: false,
      };
    });
    setState((prev) => ({
      ...prev,
      invoices: [...newInvoices, ...prev.invoices],
    }));
    return newInvoices.length;
  };

  // Work Orders & Post-sales
  const createWorkOrder: ErpContextValue['createWorkOrder'] = (wo) => {
    const id = generateId('wo');
    const folio = `OT-2026-${String(state.workOrders.length + 42).padStart(3, '0')}`;
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      workOrders: [{ ...wo, id, folio, createdAt: today, isSample: false }, ...prev.workOrders],
    }));
    return folio;
  };

  const updateWorkOrderPhase = (woId: string, phase: WorkOrder['phase']) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const wo = prev.workOrders.find((w) => w.id === woId);
      if (!wo) return prev;
      let updatedInv = prev.inventory;
      const newKardex: KardexMovement[] = [];
      let updatedMats = wo.materials;

      // Consume reserved materials upon completion
      if (phase === 'Concluida' && wo.phase !== 'Concluida') {
        updatedMats = wo.materials.map((m) => {
          const toConsume = Math.max(0, m.reservedQty - m.consumedQty);
          if (toConsume > 0) {
            const invItem = prev.inventory.find((i) => i.id === m.inventoryItemId);
            if (invItem) {
              newKardex.push({
                id: generateId('kar'),
                itemId: invItem.id,
                date: today,
                type: 'Salida por OT',
                quantity: toConsume,
                reference: wo.folio,
                lotOrSerial: invItem.lotOrSerial,
                userRole: activeRoleName,
                notes: `Consumo final de obra concluida (${wo.title})`,
                isSample: false,
              });
            }
          }
          return { ...m, consumedQty: m.reservedQty };
        });

        updatedInv = prev.inventory.map((inv) => {
          const mat = wo.materials.find((m) => m.inventoryItemId === inv.id);
          if (!mat) return inv;
          const release = Math.max(0, mat.reservedQty - mat.consumedQty);
          return { ...inv, reserved: Math.max(0, inv.reserved - release) };
        });
      }

      return {
        ...prev,
        inventory: updatedInv,
        kardex: [...newKardex, ...prev.kardex],
        workOrders: prev.workOrders.map((w) =>
          w.id === woId ? { ...w, phase, materials: updatedMats } : w
        ),
      };
    });
  };

  const toggleWorkOrderChecklist = (woId: string, checklistId: string) => {
    setState((prev) => ({
      ...prev,
      workOrders: prev.workOrders.map((w) =>
        w.id === woId
          ? {
              ...w,
              checklist: w.checklist.map((c) =>
                c.id === checklistId ? { ...c, completed: !c.completed } : c
              ),
            }
          : w
      ),
    }));
  };

  const addWorkOrderPhoto = (woId: string, dataUrl: string) => {
    setState((prev) => ({
      ...prev,
      workOrders: prev.workOrders.map((w) =>
        w.id === woId ? { ...w, photos: [...w.photos, dataUrl] } : w
      ),
    }));
  };

  const saveWorkOrderSignature = (
    woId: string,
    signatureDataUrl: string,
    signedByName: string
  ) => {
    setState((prev) => ({
      ...prev,
      workOrders: prev.workOrders.map((w) =>
        w.id === woId
          ? { ...w, clientSignature: signatureDataUrl, signedByName }
          : w
      ),
    }));
  };

  const requestExtraSpareForWorkOrder = (
    woId: string,
    inventoryItemId: string,
    qty: number
  ) => {
    if (qty <= 0) return;
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const wo = prev.workOrders.find((w) => w.id === woId);
      const inv = prev.inventory.find((i) => i.id === inventoryItemId);
      if (!wo || !inv) return prev;
      const take = Math.min(inv.available, qty);
      if (take <= 0) return prev;

      const existingMat = wo.materials.find((m) => m.inventoryItemId === inventoryItemId);
      const nextMats = existingMat
        ? wo.materials.map((m) =>
            m.inventoryItemId === inventoryItemId
              ? { ...m, requiredQty: m.requiredQty + take, reservedQty: m.reservedQty + take }
              : m
          )
        : [
            ...wo.materials,
            { inventoryItemId, requiredQty: take, reservedQty: take, consumedQty: 0 },
          ];

      const kar: KardexMovement = {
        id: generateId('kar'),
        itemId: inv.id,
        date: today,
        type: 'Reserva para proyecto',
        quantity: take,
        reference: wo.folio,
        lotOrSerial: inv.lotOrSerial,
        userRole: activeRoleName,
        notes: `Solicitud de refacción adicional desde campo`,
        isSample: false,
      };

      return {
        ...prev,
        inventory: prev.inventory.map((i) =>
          i.id === inventoryItemId
            ? { ...i, available: i.available - take, reserved: i.reserved + take }
            : i
        ),
        kardex: [kar, ...prev.kardex],
        workOrders: prev.workOrders.map((w) =>
          w.id === woId ? { ...w, materials: nextMats } : w
        ),
      };
    });
  };

  const createServiceTicket: ErpContextValue['createServiceTicket'] = (ticket) => {
    const id = generateId('tk');
    const folio = `TK-2026-${String(state.tickets.length + 92).padStart(3, '0')}`;
    const today = new Date().toISOString().slice(0, 10);
    const defaultChecklist: ChecklistItem[] = ticket.checklist || [
      { id: generateId('tchk'), label: 'Inspección de seguridad y bloqueo de cabina', completed: false },
      { id: generateId('tchk'), label: 'Diagnóstico de falla / revisión preventiva', completed: false },
      { id: generateId('tchk'), label: 'Prueba operativa de puertas y nivelación', completed: false },
    ];
    setState((prev) => ({
      ...prev,
      tickets: [
        {
          ...ticket,
          id,
          folio,
          createdAt: today,
          checklist: defaultChecklist,
          photosBefore: [],
          photosAfter: [],
          partsUsed: [],
          isSample: false,
        },
        ...prev.tickets,
      ],
    }));
    return folio;
  };

  const assignTicketTech = (ticketId: string, techName: string) => {
    setState((prev) => ({
      ...prev,
      tickets: prev.tickets.map((t) =>
        t.id === ticketId ? { ...t, assignedTech: techName, status: 'Técnico asignado' } : t
      ),
    }));
  };

  const completeServiceTicket: ErpContextValue['completeServiceTicket'] = ({
    ticketId,
    checklist,
    photosBefore,
    photosAfter,
    partsUsed,
    signatureDataUrl,
    signedByName,
  }) => {
    const today = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const ticket = prev.tickets.find((t) => t.id === ticketId);
      if (!ticket) return prev;

      const newKardex: KardexMovement[] = [];
      const updatedInventory = prev.inventory.map((inv) => {
        const used = partsUsed.find((p) => p.inventoryItemId === inv.id);
        if (!used || used.quantity <= 0) return inv;
        const deduct = Math.min(inv.available, used.quantity);
        if (deduct > 0) {
          newKardex.push({
            id: generateId('kar'),
            itemId: inv.id,
            date: today,
            type: 'Salida postventa',
            quantity: deduct,
            reference: ticket.folio,
            lotOrSerial: inv.lotOrSerial,
            userRole: activeRoleName,
            notes: `Refacción utilizada en reporte de servicio ${ticket.folio}`,
            isSample: false,
          });
        }
        return { ...inv, available: Math.max(0, inv.available - deduct) };
      });

      return {
        ...prev,
        inventory: updatedInventory,
        kardex: [...newKardex, ...prev.kardex],
        elevators: ticket.elevatorId
          ? prev.elevators.map((e) =>
              e.id === ticket.elevatorId ? { ...e, status: 'Operativo' } : e
            )
          : prev.elevators,
        tickets: prev.tickets.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status: 'Resuelto',
                checklist,
                photosBefore,
                photosAfter,
                partsUsed,
                clientSignature: signatureDataUrl || t.clientSignature,
                signedByName: signedByName || t.signedByName,
                resolvedAt: today,
              }
            : t
        ),
      };
    });
  };

  const addPreventiveSchedule = (schedule: Omit<PreventiveSchedule, 'id'>) => {
    setState((prev) => ({
      ...prev,
      preventiveSchedules: [
        { ...schedule, id: generateId('prv'), isSample: false },
        ...prev.preventiveSchedules,
      ],
    }));
  };

  const triggerPreventiveTicket = (scheduleId: string) => {
    const sched = state.preventiveSchedules.find((p) => p.id === scheduleId);
    if (!sched) return;
    const elev = state.elevators.find((e) => e.id === sched.elevatorId);
    createServiceTicket({
      clientId: sched.clientId,
      elevatorId: sched.elevatorId,
      type: 'Mantenimiento preventivo',
      priority: 'Normal',
      status: 'Técnico asignado',
      assignedTech: sched.assignedTech,
      description: `Mantenimiento preventivo ${sched.frequency.toLowerCase()} programado para ${
        elev ? `${elev.brandModel} (${elev.serialNumber})` : 'equipo'
      }.`,
    });

    // Advance next service date
    const nextDate = new Date(sched.nextServiceDate || Date.now());
    nextDate.setMonth(nextDate.getMonth() + (sched.frequency === 'Trimestral' ? 3 : 1));
    setState((prev) => ({
      ...prev,
      preventiveSchedules: prev.preventiveSchedules.map((p) =>
        p.id === scheduleId
          ? { ...p, nextServiceDate: nextDate.toISOString().slice(0, 10) }
          : p
      ),
    }));
  };

  return (
    <ErpContext.Provider
      value={{
        ...state,
        activeRole,
        activeModule,
        activeClientPortalId,
        sampleCleared,
        supabaseConfig,
        setActiveRole,
        setActiveModule,
        setActiveClientPortalId,
        saveSupabaseConfig,
        clearAllSampleData,
        restoreSampleData,
        addUser,
        toggleUserActive,
        toggleRoleModulePermission,
        addClient,
        addClientLocation,
        addElevator,
        addQuote,
        updateQuoteStatus,
        approveQuoteAsDirector,
        convertQuoteToWorkOrder,
        addInventoryItem,
        registerStockMovement,
        addSupplier,
        createPurchaseOrder,
        authorizePurchaseOrder,
        receivePurchaseOrder,
        payAccountPayable,
        createInvoice,
        registerInvoicePayment,
        generateRecurringPolicyInvoices,
        createWorkOrder,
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
      }}
    >
      {children}
    </ErpContext.Provider>
  );
};

export function useErpStore() {
  const ctx = useContext(ErpContext);
  if (!ctx) {
    throw new Error('useErpStore must be used within ErpProvider');
  }
  return ctx;
}
