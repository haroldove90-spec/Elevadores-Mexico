export type RoleId =
  | 'admin'
  | 'ventas'
  | 'almacen'
  | 'operaciones'
  | 'facturacion'
  | 'cliente';

export type ModuleId =
  | 'resumen'
  | 'clientes'
  | 'presupuestos'
  | 'stock'
  | 'proveedores'
  | 'facturacion'
  | 'operaciones'
  | 'portal_cliente'
  | 'manual';

export interface RoleDefinition {
  id: RoleId;
  name: string;
  defaultModule: ModuleId;
  allowedModules: ModuleId[];
}

export interface SystemUser {
  id: string;
  name: string;
  email: string;
  roleId: RoleId;
  active: boolean;
  isSample?: boolean;
}

export interface ClientLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  siteContact: string;
  phone: string;
}

export interface ElevatorUnit {
  id: string;
  clientId: string;
  locationId: string;
  brandModel: string;
  serialNumber: string;
  type: 'Pasajeros' | 'Montacargas' | 'Residencial' | 'Camillero' | 'Panorámico';
  capacityKg: number;
  passengers: number;
  stops: number;
  installDate: string;
  warrantyUntil: string;
  status: 'En fabricación' | 'En instalación' | 'Operativo' | 'En mantenimiento' | 'Fuera de servicio';
  isSample?: boolean;
}

export interface Client {
  id: string;
  razonSocial: string;
  commercialName: string;
  rfc: string;
  regimenFiscal: string;
  billingEmail: string;
  phone: string;
  stage: 'Prospecto' | 'Cotizado' | 'Proyecto Activo' | 'Cliente Póliza';
  locations: ClientLocation[];
  createdAt: string;
  isSample?: boolean;
}

export type QuoteStatus = 'Borrador' | 'Enviado' | 'En negociación' | 'Aprobado' | 'Rechazado';

export interface QuoteConceptItem {
  id: string;
  inventoryItemId?: string;
  category: 'Equipo a medida' | 'Kit de instalación' | 'Póliza de mantenimiento' | 'Refacción' | 'Mano de obra';
  description: string;
  quantity: number;
  unitCost: number;
}

export interface Quote {
  id: string;
  folio: string;
  clientId: string;
  locationId: string;
  projectTitle: string;
  serviceType: 'Elevador nuevo' | 'Modernización' | 'Mantenimiento';
  status: QuoteStatus;
  items: QuoteConceptItem[];
  laborCost: number;
  marginPercent: number;
  deliveryWeeks: number;
  validityDays: number;
  commercialTerms: string;
  requiresDirectorApproval: boolean;
  directorApproved: boolean;
  convertedOrderId?: string;
  createdAt: string;
  isSample?: boolean;
}

export type InventoryCategory = 'Materia prima' | 'Kit de instalación' | 'Refacción';

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: InventoryCategory;
  unit: string;
  available: number;
  reserved: number;
  inTransit: number;
  minStock: number;
  unitCost: number;
  preferredSupplierId: string;
  lotOrSerial: string;
  isSample?: boolean;
}

export interface KardexMovement {
  id: string;
  itemId: string;
  date: string;
  type: 'Entrada por compra' | 'Reserva para proyecto' | 'Salida por OT' | 'Salida postventa' | 'Merma' | 'Devolución';
  quantity: number;
  reference: string;
  lotOrSerial: string;
  userRole: string;
  notes: string;
  isSample?: boolean;
}

export interface SupplierPriceEntry {
  inventoryItemId: string;
  unitPrice: number;
}

export interface Supplier {
  id: string;
  name: string;
  rfc: string;
  leadTimeDays: number;
  creditDays: number;
  contactName: string;
  email: string;
  phone: string;
  catalogPrices: SupplierPriceEntry[];
  isSample?: boolean;
}

export interface PurchaseOrderLine {
  inventoryItemId: string;
  orderedQty: number;
  receivedQty: number;
  unitPrice: number;
}

export interface PurchaseOrder {
  id: string;
  folio: string;
  supplierId: string;
  linkedWorkOrderId?: string;
  status: 'Pendiente autorización' | 'Enviada a proveedor' | 'Recepción parcial' | 'Recibida total';
  lines: PurchaseOrderLine[];
  expectedDate: string;
  createdAt: string;
  isSample?: boolean;
}

export interface AccountPayable {
  id: string;
  supplierId: string;
  purchaseOrderId: string;
  supplierInvoiceRef: string;
  amount: number;
  paidAmount: number;
  dueDate: string;
  status: 'Pendiente' | 'Pago parcial' | 'Pagada' | 'Vencida';
  isSample?: boolean;
}

export type InvoiceDocumentType = 'CFDI 4.0' | 'Pre-factura' | 'Nota de crédito' | 'Complemento de pago';
export type InvoiceCollectionStatus = 'Pendiente' | 'Pago parcial' | 'Pagada' | 'Vencida';

export interface InvoicePaymentRecord {
  id: string;
  date: string;
  amount: number;
  method: 'Transferencia SPEI' | 'Cheque' | 'Tarjeta';
  reference: string;
}

export interface Invoice {
  id: string;
  folio: string;
  uuid: string;
  clientId: string;
  quoteId?: string;
  workOrderId?: string;
  documentType: InvoiceDocumentType;
  milestoneLabel: string;
  usoCfdi: string;
  isRecurringPolicy: boolean;
  recurringFrequency?: 'Mensual' | 'Trimestral';
  subtotal: number;
  iva: number;
  total: number;
  paidAmount: number;
  dueDate: string;
  issuedAt: string;
  status: InvoiceCollectionStatus;
  payments: InvoicePaymentRecord[];
  isSample?: boolean;
}

export interface WorkOrderMaterial {
  inventoryItemId: string;
  requiredQty: number;
  reservedQty: number;
  consumedQty: number;
}

export interface ChecklistItem {
  id: string;
  label: string;
  completed: boolean;
}

export interface WorkOrder {
  id: string;
  folio: string;
  clientId: string;
  locationId: string;
  quoteId?: string;
  title: string;
  phase: 'Fabricación' | 'Instalación' | 'Puesta en marcha' | 'Concluida';
  assignedTech: string;
  scheduledDate: string;
  materials: WorkOrderMaterial[];
  checklist: ChecklistItem[];
  photos: string[];
  clientSignature?: string;
  signedByName?: string;
  notes: string;
  createdAt: string;
  isSample?: boolean;
}

export type TicketPriority = 'Normal' | 'Urgente' | 'Paro total';

export interface UsedPartEntry {
  inventoryItemId: string;
  quantity: number;
}

export interface ServiceTicket {
  id: string;
  folio: string;
  clientId: string;
  elevatorId?: string;
  type: 'Falla' | 'Rescate' | 'Duda' | 'Mantenimiento preventivo';
  priority: TicketPriority;
  status: 'Abierto' | 'Técnico asignado' | 'En sitio' | 'Resuelto';
  description: string;
  assignedTech?: string;
  checklist: ChecklistItem[];
  photosBefore: string[];
  photosAfter: string[];
  partsUsed: UsedPartEntry[];
  clientSignature?: string;
  signedByName?: string;
  createdAt: string;
  resolvedAt?: string;
  isSample?: boolean;
}

export interface PreventiveSchedule {
  id: string;
  clientId: string;
  elevatorId: string;
  frequency: 'Mensual' | 'Trimestral';
  nextServiceDate: string;
  assignedTech: string;
  active: boolean;
  isSample?: boolean;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  tables: string[];
}
