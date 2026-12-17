import React, { useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  PackageCheck,
  Receipt,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { useErpStore } from '../store/useErpStore';
import { RoleId } from '../types/erp';

interface RoleGuide {
  roleId: RoleId;
  roleName: string;
  icon: React.ComponentType<{ className?: string }>;
  summary: string;
  modules: string[];
  dailyTasks: { title: string; steps: string[] }[];
}

interface ModuleGuide {
  id: string;
  moduleName: string;
  rolesAllowed: string;
  purpose: string;
  functions: {
    name: string;
    howTo: string;
  }[];
}

const ROLE_GUIDES: RoleGuide[] = [
  {
    roleId: 'admin',
    roleName: 'Administrador / Dirección General',
    icon: ShieldCheck,
    summary:
      'Control total de la empresa: finanzas, rentabilidad, autorizaciones mayores, gestión de usuarios/permisos y limpieza de datos.',
    modules: [
      'Resumen',
      'Clientes (CRM)',
      'Presupuestos',
      'Stock e Inventario',
      'Proveedores y Compras',
      'Facturación y Cobranza',
      'Operaciones y Postventa',
    ],
    dailyTasks: [
      {
        title: 'Revisar rentabilidad e Ingresos vs. Egresos',
        steps: [
          'Entra al módulo Resumen.',
          'Consulta las tarjetas superiores (Facturación emitida, Utilidad bruta, Alertas de almacén y Tickets críticos).',
          'Revisa la gráfica comparativa de Ingresos vs. Egresos para medir flujo de efectivo.',
        ],
      },
      {
        title: 'Autorizar presupuestos mayores y órdenes de compra',
        steps: [
          'En Resumen (sección Autorizaciones pendientes) o dentro de Presupuestos / Proveedores.',
          'Haz clic en "Autorizar presupuesto" para montos >= $500,000 MXN o en "Autorizar OC" para compras mayores.',
        ],
      },
      {
        title: 'Administrar usuarios y permisos por rol',
        steps: [
          'En la parte inferior de Resumen, captura nombre, correo y rol del nuevo integrante.',
          'Usa la tabla de permisos para activar o desactivar el acceso de cada rol a los módulos.',
        ],
      },
    ],
  },
  {
    roleId: 'ventas',
    roleName: 'Ventas / Atención a Clientes',
    icon: Briefcase,
    summary:
      'Captación de clientes, elaboración y envío de presupuestos en PDF, y recepción de reportes de falla o servicio postventa.',
    modules: ['Resumen', 'Clientes (CRM)', 'Presupuestos', 'Operaciones (Bandeja Postventa)'],
    dailyTasks: [
      {
        title: 'Dar de alta un prospecto o cliente con su edificio',
        steps: [
          'Abre Clientes (CRM) y presiona "Nuevo cliente".',
          'Captura Razón Social, RFC, Régimen Fiscal, correo de facturación y la ubicación inicial de la obra.',
          'Si el cliente tiene más edificios, abre su ficha y presiona "Agregar sucursal".',
        ],
      },
      {
        title: 'Cotizar un elevador o póliza y enviarla',
        steps: [
          'Abre Presupuestos y haz clic en "Nueva cotización".',
          'Selecciona conceptos del catálogo o agrega conceptos a medida, define mano de obra y % de margen.',
          'Guarda la cotización, abre "PDF / Enviar" y compártela por WhatsApp, Correo o Imprimir PDF.',
        ],
      },
      {
        title: 'Registrar y canalizar un ticket de soporte',
        steps: [
          'Abre Operaciones y Postventa (se abrirá en la Bandeja Postventa).',
          'Presiona "Nuevo ticket / reporte", elige prioridad (Normal, Urgente o Paro total) y asigna un técnico.',
        ],
      },
    ],
  },
  {
    roleId: 'almacen',
    roleName: 'Almacén / Compras',
    icon: PackageCheck,
    summary:
      'Control de existencias reales, alertas de punto de reorden, comparativa de proveedores, órdenes de compra y recepción de mercancía.',
    modules: ['Resumen', 'Stock e Inventario', 'Proveedores y Compras', 'Operaciones (Despacho)'],
    dailyTasks: [
      {
        title: 'Atender alertas de stock mínimo',
        steps: [
          'Entra a Stock e Inventario y revisa el recuadro superior amarillo de "Alertas de punto de reorden".',
          'Haz clic en "Generar OC" junto al artículo faltante para crear su orden de compra automáticamente.',
        ],
      },
      {
        title: 'Comparar precios entre proveedores',
        steps: [
          'Abre Proveedores y Compras y selecciona la pestaña "Comparativa de Precios".',
          'Identifica el costo resaltado como "(Mejor)" antes de emitir una nueva orden de compra.',
        ],
      },
      {
        title: 'Recibir mercancía parcial o total',
        steps: [
          'En Proveedores y Compras → "Órdenes de Compra", pulsa "Recibir mercancía".',
          'Captura cuántas piezas llegaron (parcial o total) y el folio de remisión/factura del proveedor.',
          'El stock disponible, el Kardex y la Cuenta por Pagar se actualizan automáticamente.',
        ],
      },
    ],
  },
  {
    roleId: 'operaciones',
    roleName: 'Operaciones / Técnicos',
    icon: Wrench,
    summary:
      'Ejecución en planta y obra de órdenes de trabajo, solicitud de refacciones, carga de fotos, checklists técnicos y firma del cliente.',
    modules: ['Resumen', 'Operaciones y Postventa', 'Stock e Inventario'],
    dailyTasks: [
      {
        title: 'Ejecutar una orden de instalación o fabricación',
        steps: [
          'En Operaciones y Postventa → "Órdenes de Trabajo", abre "Ejecución, evidencias y firma".',
          'Marca cada punto del checklist técnico conforme avances y sube fotos desde cámara o galería.',
          'Al concluir la instalación, solicita la firma de conformidad del cliente en pantalla y cambia la fase a "Concluida" para consumir el material apartado.',
        ],
      },
      {
        title: 'Solicitar refacciones adicionales al almacén',
        steps: [
          'Dentro del detalle de la Orden de Trabajo, elige el artículo en la sección "Materiales apartados" y pulsa "Solicitar al almacén".',
        ],
      },
      {
        title: 'Cerrar un reporte de falla o mantenimiento preventivo',
        steps: [
          'Ve a "Bandeja Postventa" y pulsa "Reporte de servicio".',
          'Completa el checklist, sube fotos antes/después, agrega las refacciones utilizadas (se descontarán del stock al guardar) y recaba la firma del cliente.',
        ],
      },
    ],
  },
  {
    roleId: 'facturacion',
    roleName: 'Facturación / Administración',
    icon: Receipt,
    summary:
      'Emisión de CFDI 4.0 / pre-facturas, facturación por hitos, pólizas recurrentes, registro de pagos y cuentas por pagar.',
    modules: [
      'Resumen',
      'Facturación y Cobranza',
      'Proveedores (Cuentas por Pagar)',
      'Presupuestos',
      'Clientes (CRM)',
    ],
    dailyTasks: [
      {
        title: 'Emitir facturas por hito (50% / 30% / 20%) o notas',
        steps: [
          'Abre Facturación y Cobranza y presiona "Emitir factura / recibo".',
          'Elige el tipo (CFDI 4.0, Pre-factura, Nota de crédito o Complemento de pago), hito y subtotal.',
        ],
      },
      {
        title: 'Generar facturación mensual de pólizas de mantenimiento',
        steps: [
          'Haz clic en "Facturar pólizas del mes" en la parte superior de Facturación y Cobranza.',
          'El sistema genera automáticamente los comprobantes para todos los clientes en etapa "Cliente Póliza".',
        ],
      },
      {
        title: 'Registrar cobranza y liquidar pagos a proveedores',
        steps: [
          'En Facturación, pulsa "Registrar pago" en cualquier factura pendiente e indica SPEI, Cheque o Tarjeta.',
          'Para proveedores, entra a Proveedores y Compras (se abrirá en Cuentas por Pagar) y haz clic en "Liquidar".',
        ],
      },
    ],
  },
  {
    roleId: 'cliente',
    roleName: 'Cliente',
    icon: Building2,
    summary:
      'Consulta transparente de avances de obra, ficha técnica de elevadores, descarga de facturas en PDF y reporte directo de fallas.',
    modules: ['Portal de Cliente'],
    dailyTasks: [
      {
        title: 'Consultar avance de fabricación o instalación',
        steps: [
          'En la sección superior de Mi Portal visualiza la barra de progreso (Fabricación → Instalación → Puesta en marcha → Concluida).',
        ],
      },
      {
        title: 'Descargar facturas y revisar historial de mantenimientos',
        steps: [
          'En "Facturas y Recibos" presiona "Descargar PDF" junto al folio que necesites.',
          'En "Mis Elevadores" revisa las garantías vigentes y el historial de visitas técnicas.',
        ],
      },
      {
        title: 'Levantar un reporte de falla o rescate',
        steps: [
          'Llena el formulario "Levantar Reporte de Falla o Servicio" seleccionando tu elevador, prioridad y descripción.',
          'El ticket entra de inmediato a la bandeja de Ventas y Operaciones.',
        ],
      },
    ],
  },
];

const MODULE_GUIDES: ModuleGuide[] = [
  {
    id: 'resumen',
    moduleName: '01. Resumen Ejecutivo y Permisos',
    rolesAllowed: 'Administrador, Ventas, Almacén, Operaciones, Facturación',
    purpose: 'Vista panorámica del negocio, flujo End-to-End, gráfica Ingresos vs. Egresos y administración.',
    functions: [
      {
        name: 'Indicadores KPI y Flujo End-to-End',
        howTo: 'Haz clic en cualquiera de las 6 etapas del flujo (01 a 06) para saltar directamente al módulo correspondiente.',
      },
      {
        name: 'Autorizaciones pendientes de Dirección',
        howTo: 'Solo visible con botón activo para Administrador: aprueba cotizaciones mayores o compras que excedan el límite operativo.',
      },
      {
        name: 'Gestión de Usuarios y Permisos',
        howTo: 'Exclusivo de Administrador: registra cuentas y marca/desmarca casillas de módulos permitidos por rol.',
      },
    ],
  },
  {
    id: 'clientes',
    moduleName: '02. Clientes (CRM)',
    rolesAllowed: 'Administrador, Ventas, Facturación',
    purpose: 'Expediente fiscal CFDI 4.0, sucursales múltiples, fichas técnicas de elevadores e historial integral.',
    functions: [
      {
        name: 'Alta de Cliente y Sucursales',
        howTo: 'Usa "Nuevo cliente" para datos fiscales (RFC y Régimen) y "+ Agregar sucursal" dentro del detalle para múltiples edificios.',
      },
      {
        name: 'Ficha Técnica de Elevador',
        howTo: 'Pulsa "+ Registrar elevador" para guardar capacidad (kg), pasajeros, paradas, número de serie y vigencia de garantía.',
      },
      {
        name: 'Historial Unificado',
        howTo: 'En la parte inferior del cliente se listan automáticamente todas sus cotizaciones, facturas y tickets de servicio.',
      },
    ],
  },
  {
    id: 'presupuestos',
    moduleName: '03. Presupuestos y Cotizaciones',
    rolesAllowed: 'Administrador, Ventas, Facturación',
    purpose: 'Cotizador técnico-financiero con cálculo de margen, PDF compartible y conversión automática a proyecto.',
    functions: [
      {
        name: 'Cálculo automático (Materiales + M.O. + Margen + IVA)',
        howTo: 'Agrega artículos del catálogo o partidas a medida; ajusta mano de obra y % de utilidad para calcular el total con 16% de IVA en tiempo real.',
      },
      {
        name: 'Generación de PDF y envío por WhatsApp / Correo',
        howTo: 'Pulsa "PDF / Enviar" en cualquier cotización para previsualizar, imprimir/guardar PDF o abrir envío directo con texto precargado.',
      },
      {
        name: 'Convertir a OT y reservar stock (1 clic)',
        howTo: 'Cuando el estatus sea "Aprobado", haz clic en "Convertir a OT y reservar stock". Esto crea la Orden de Trabajo, aparta piezas en almacén, genera OC por faltantes y emite la pre-factura del 50% de anticipo.',
      },
    ],
  },
  {
    id: 'stock',
    moduleName: '04. Stock e Inventario',
    rolesAllowed: 'Administrador, Almacén, Operaciones',
    purpose: 'Control de materia prima, kits de instalación y refacciones con trazabilidad Kardex.',
    functions: [
      {
        name: 'Clasificación y estados en tiempo real',
        howTo: 'Filtra por Materia prima, Kit de instalación o Refacción. Consulta Disponible, Reservado para obra y En tránsito.',
      },
      {
        name: 'Alertas de punto de reorden',
        howTo: 'Cuando el disponible baja al stock mínimo aparece una alerta arriba con el botón directo "Generar OC".',
      },
      {
        name: 'Movimientos manuales y Kardex',
        howTo: 'Usa "Registrar movimiento" para mermas o devoluciones y pulsa "Historial" en cualquier fila para ver su Kardex por lote/serie.',
      },
    ],
  },
  {
    id: 'proveedores',
    moduleName: '05. Proveedores y Compras',
    rolesAllowed: 'Administrador, Almacén, Facturación',
    purpose: 'Gestión de proveedores, comparativa de precios, órdenes de compra y cuentas por pagar.',
    functions: [
      {
        name: 'Comparativa de precios por insumo',
        howTo: 'En la pestaña "Comparativa de Precios" identifica qué proveedor ofrece el mejor costo por componente.',
      },
      {
        name: 'Recepción parcial o total de mercancía',
        howTo: 'Pulsa "Recibir mercancía" en una OC para ingresar lo recibido; esto suma al stock disponible y crea la Cuenta por Pagar con fecha de vencimiento.',
      },
      {
        name: 'Control de Cuentas por Pagar',
        howTo: 'En la pestaña "Cuentas por Pagar" monitorea vencimientos y registra la liquidación al proveedor.',
      },
    ],
  },
  {
    id: 'facturacion',
    moduleName: '06. Facturación y Cobranza',
    rolesAllowed: 'Administrador, Facturación',
    purpose: 'Emisión de CFDI 4.0 / pre-facturas, cobranza por hitos, pólizas recurrentes y control de pagos.',
    functions: [
      {
        name: 'Emisión de CFDI, Notas de crédito y Complementos',
        howTo: 'Pulsa "Emitir factura / recibo", selecciona cliente, tipo de documento, hito (50%, 30%, 20%) y Uso CFDI.',
      },
      {
        name: 'Facturación recurrente de pólizas',
        howTo: 'Haz clic en "Facturar pólizas del mes" para generar en lote las mensualidades de mantenimiento.',
      },
      {
        name: 'Registro de pagos (SPEI / Cheque / Tarjeta)',
        howTo: 'Pulsa "Registrar pago" para abonar pagos parciales o totales y actualizar el estatus automáticamente.',
      },
    ],
  },
  {
    id: 'operaciones',
    moduleName: '07. Operaciones, Obra y Servicio Postventa',
    rolesAllowed: 'Administrador, Ventas (Postventa), Almacén (Despacho), Operaciones',
    purpose: 'Seguimiento de fabricación e instalación en sitio, tickets de falla, calendario preventivo y firma digital.',
    functions: [
      {
        name: 'Órdenes de Trabajo con fotos y firma',
        howTo: 'Abre "Ejecución, evidencias y firma" para marcar checklists, subir fotografías, pedir refacciones extra y capturar la firma del cliente en pantalla.',
      },
      {
        name: 'Bandeja de tickets y descuento automático de stock',
        howTo: 'En "Reporte de servicio", agrega las refacciones consumidas; al finalizar el servicio se descuentan automáticamente del inventario.',
      },
      {
        name: 'Calendario de Mantenimientos Preventivos',
        howTo: 'Programa visitas mensuales/trimestrales por equipo y genera su orden de servicio con un clic.',
      },
    ],
  },
  {
    id: 'sistema',
    moduleName: '08. App Instalable (PWA), Datos de Muestra y Supabase',
    rolesAllowed: 'Todos los roles (Configuración de datos en Administrador o barra lateral)',
    purpose: 'Instalación en dispositivos y limpieza permanente de registros de ejemplo.',
    functions: [
      {
        name: 'Instalar Elevadores México (PWA)',
        howTo: 'Presiona el botón azul "Instalar" en la cabecera superior. Funciona en Android, iOS Safari y computadoras.',
      },
      {
        name: 'Borrar datos de muestra de forma permanente',
        howTo: 'Abre "Datos y Supabase" y pulsa "Borrar datos de muestra". El navegador guarda el bloqueo para no volver a mostrar ejemplos al recargar. Si configuras tu URL y Anon Key de Supabase, también eliminará los registros remotos.',
      },
    ],
  },
];

const WORKFLOW_STEPS = [
  {
    num: '01',
    title: 'Captación y Alta de Cliente',
    actor: 'Ventas',
    detail: 'Registra al cliente en CRM con RFC, dirección del inmueble y requerimiento.',
  },
  {
    num: '02',
    title: 'Presupuesto en PDF',
    actor: 'Ventas',
    detail: 'Selecciona equipos/refacciones y mano de obra; envía el PDF por WhatsApp o Correo.',
  },
  {
    num: '03',
    title: 'Aprobación, Anticipo y Reserva',
    actor: 'Ventas / Dirección / Administración',
    detail: 'Al aprobar y convertir a OT, se aparta stock disponible, se genera OC por faltantes y se emite el 50% de anticipo.',
  },
  {
    num: '04',
    title: 'Recepción de Compras',
    actor: 'Almacén / Compras',
    detail: 'Al recibir mercancía del proveedor, se ingresa al inventario disponible y se registra la cuenta por pagar.',
  },
  {
    num: '05',
    title: 'Fabricación e Instalación',
    actor: 'Operaciones / Técnicos',
    detail: 'Ejecuta checklists, sube evidencias fotográficas, recaba firma en pantalla y concluye la obra consumiendo el stock.',
  },
  {
    num: '06',
    title: 'Finiquito y Postventa Recurrente',
    actor: 'Facturación / Operaciones / Cliente',
    detail: 'Se emite la factura final (20%), el elevador queda con garantía activa y se programan mantenimientos preventivos.',
  },
];

export const ManualView: React.FC = () => {
  const { activeRole } = useErpStore();
  const [viewMode, setViewMode] = useState<'roles' | 'modulos' | 'flujo'>('roles');
  const [search, setSearch] = useState('');

  const q = search.trim().toLowerCase();

  const filteredRoles = ROLE_GUIDES.filter(
    (r) =>
      !q ||
      r.roleName.toLowerCase().includes(q) ||
      r.summary.toLowerCase().includes(q) ||
      r.dailyTasks.some(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.steps.some((s) => s.toLowerCase().includes(q))
      )
  );

  const filteredModules = MODULE_GUIDES.filter(
    (m) =>
      !q ||
      m.moduleName.toLowerCase().includes(q) ||
      m.purpose.toLowerCase().includes(q) ||
      m.functions.some(
        (f) => f.name.toLowerCase().includes(q) || f.howTo.toLowerCase().includes(q)
      )
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manual del Usuario</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Guía práctica de operación: rol por rol, módulo por módulo y función por función
          </p>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col md:flex-row gap-3 justify-between">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
          <button
            type="button"
            onClick={() => setViewMode('roles')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'roles'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Guía Rol por Rol
          </button>
          <button
            type="button"
            onClick={() => setViewMode('modulos')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'modulos'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Módulo por Módulo y Funciones
          </button>
          <button
            type="button"
            onClick={() => setViewMode('flujo')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              viewMode === 'flujo'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Flujo Completo (Paso a Paso)
          </button>
        </div>

        {viewMode !== 'flujo' && (
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar rol, módulo o función..."
              className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-blue-700 focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* View 1: Role by Role */}
      {viewMode === 'roles' && (
        <div className="space-y-4">
          {filteredRoles.map((guide) => {
            const Icon = guide.icon;
            const isCurrent = activeRole === guide.roleId;
            return (
              <section
                key={guide.roleId}
                className={`rounded-xl border p-5 sm:p-6 space-y-4 ${
                  isCurrent
                    ? 'border-blue-700 bg-blue-50/30'
                    : 'border-slate-200 bg-white'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200/80 pb-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2.5 rounded-lg bg-slate-100 text-blue-700 shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-slate-900">{guide.roleName}</h2>
                        {isCurrent && (
                          <span className="text-xs font-semibold text-blue-700">
                            · Tu rol activo
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-600 mt-0.5">{guide.summary}</p>
                    </div>
                  </div>
                </div>

                <div className="text-xs text-slate-600">
                  <span className="font-semibold text-slate-900">Módulos habilitados: </span>
                  {guide.modules.join(' · ')}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {guide.dailyTasks.map((task) => (
                    <div
                      key={task.title}
                      className="rounded-lg border border-slate-200 bg-white p-4 space-y-2"
                    >
                      <h3 className="text-sm font-semibold text-slate-900">{task.title}</h3>
                      <ol className="space-y-1.5 text-xs text-slate-600 list-decimal list-inside">
                        {task.steps.map((step, i) => (
                          <li key={i} className="leading-relaxed">
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* View 2: Module by Module & Function by Function */}
      {viewMode === 'modulos' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredModules.map((mod) => (
            <section
              key={mod.id}
              className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-4"
            >
              <div className="border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-blue-700 shrink-0" />
                  <h2 className="text-base font-bold text-slate-900">{mod.moduleName}</h2>
                </div>
                <p className="text-xs text-slate-600 mt-1">{mod.purpose}</p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Roles con acceso: {mod.rolesAllowed}
                </p>
              </div>

              <div className="space-y-3">
                {mod.functions.map((fn) => (
                  <div key={fn.name} className="space-y-1">
                    <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span>{fn.name}</span>
                    </div>
                    <p className="text-xs text-slate-600 pl-5 leading-relaxed">{fn.howTo}</p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* View 3: End-to-End Workflow */}
      {viewMode === 'flujo' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 space-y-5">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Flujo Principal de Operación (End-to-End)
            </h2>
            <p className="text-sm text-slate-600 mt-0.5">
              Así se conectan todos los departamentos desde el primer contacto hasta la póliza
              mensual de mantenimiento
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {WORKFLOW_STEPS.map((st) => (
              <div
                key={st.num}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-2"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-bold text-blue-700">{st.num}</span>
                  <span className="font-medium text-slate-600">{st.actor}</span>
                </div>
                <h3 className="text-sm font-bold text-slate-900">{st.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{st.detail}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
