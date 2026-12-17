import React, { useState } from 'react';
import { AlertTriangle, ArrowLeftRight, History, Package, Plus, X } from 'lucide-react';
import { useErpStore } from '../store/useErpStore';
import { InventoryCategory, KardexMovement } from '../types/erp';
import { formatMXN, formatShortDate } from '../utils/formatters';

export const StockView: React.FC = () => {
  const {
    inventory,
    kardex,
    suppliers,
    addInventoryItem,
    registerStockMovement,
    createPurchaseOrder,
    setActiveModule,
  } = useErpStore();

  const [categoryFilter, setCategoryFilter] = useState<'Todas' | InventoryCategory>('Todas');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [showNewItem, setShowNewItem] = useState(false);
  const [showMovementModal, setShowMovementModal] = useState(false);
  const [poFeedback, setPoFeedback] = useState('');

  // New Item Form
  const [sku, setSku] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<InventoryCategory>('Refacción');
  const [unit, setUnit] = useState('Pieza');
  const [available, setAvailable] = useState(5);
  const [minStock, setMinStock] = useState(2);
  const [unitCost, setUnitCost] = useState(4500);
  const [lotOrSerial, setLotOrSerial] = useState('LOT-2026-01');
  const [preferredSupplierId, setPreferredSupplierId] = useState(suppliers[0]?.id || '');

  // Movement Form
  const [movItemId, setMovItemId] = useState(inventory[0]?.id || '');
  const [movType, setMovType] = useState<KardexMovement['type']>('Entrada por compra');
  const [movQty, setMovQty] = useState(1);
  const [movRef, setMovRef] = useState('');
  const [movNotes, setMovNotes] = useState('');

  const filtered = inventory.filter(
    (i) => categoryFilter === 'Todas' || i.category === categoryFilter
  );
  const lowStockItems = inventory.filter((i) => i.available <= i.minStock);
  const kardexItem = inventory.find((i) => i.id === selectedItemId);
  const itemKardex = kardex.filter((k) => k.itemId === selectedItemId);

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sku.trim() || !name.trim()) return;
    addInventoryItem({
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      category,
      unit,
      available: Number(available),
      reserved: 0,
      inTransit: 0,
      minStock: Number(minStock),
      unitCost: Number(unitCost),
      preferredSupplierId,
      lotOrSerial: lotOrSerial.trim() || 'S/N',
    });
    setShowNewItem(false);
    setSku('');
    setName('');
  };

  const handleRegisterMovement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!movItemId || movQty <= 0) return;
    registerStockMovement({
      itemId: movItemId,
      type: movType,
      quantity: Number(movQty),
      reference: movRef.trim() || 'AJUSTE-MANUAL',
      notes: movNotes.trim() || movType,
    });
    setShowMovementModal(false);
    setMovRef('');
    setMovNotes('');
  };

  const handleQuickReorder = (itemId: string) => {
    const item = inventory.find((i) => i.id === itemId);
    if (!item) return;
    const expected = new Date();
    expected.setDate(expected.getDate() + 7);
    const folio = createPurchaseOrder({
      supplierId: item.preferredSupplierId || suppliers[0]?.id || 'sup_1',
      expectedDate: expected.toISOString().slice(0, 10),
      lines: [
        {
          inventoryItemId: item.id,
          orderedQty: Math.max(item.minStock * 2 - item.available, 2),
          unitPrice: item.unitCost,
        },
      ],
    });
    setPoFeedback(`Orden de compra ${folio} generada para reabastecer ${item.sku}.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Stock e Inventario</h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Existencias en tiempo real (disponible, reservado y en tránsito) y Kardex por lote
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setMovItemId(inventory[0]?.id || '');
              setShowMovementModal(true);
            }}
            disabled={inventory.length === 0}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-50 min-h-[44px]"
          >
            <ArrowLeftRight className="w-4 h-4" />
            <span>Registrar movimiento</span>
          </button>
          <button
            type="button"
            onClick={() => setShowNewItem(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 min-h-[44px]"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo artículo</span>
          </button>
        </div>
      </div>

      {poFeedback && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 flex items-center justify-between gap-3 text-xs sm:text-sm text-blue-900">
          <span>{poFeedback}</span>
          <button
            type="button"
            onClick={() => setActiveModule('proveedores')}
            className="font-semibold underline whitespace-nowrap"
          >
            Ir a Proveedores
          </button>
        </div>
      )}

      {lowStockItems.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/80 p-4 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Alertas de punto de reorden ({lowStockItems.length})</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {lowStockItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-amber-200 bg-white px-3.5 py-2.5 text-xs"
              >
                <div>
                  <span className="font-mono font-semibold text-slate-900">{item.sku}</span>
                  <span className="text-slate-600 ml-2">{item.name}</span>
                  <div className="text-amber-800 font-mono mt-0.5 tabular-nums">
                    Disponible: {item.available} · Mínimo: {item.minStock} · En tránsito: {item.inTransit}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleQuickReorder(item.id)}
                  className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-700 whitespace-nowrap shrink-0"
                >
                  Generar OC
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        {(['Todas', 'Materia prima', 'Kit de instalación', 'Refacción'] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
              categoryFilter === cat
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {inventory.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center space-y-3">
          <Package className="w-8 h-8 text-slate-400 mx-auto" />
          <h3 className="text-base font-semibold text-slate-900">Inventario vacío</h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Agrega motores, cables, cabinas y refacciones para controlar existencias y reservas de
            obra.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-left text-xs text-slate-600">
                  <th className="py-3 px-4 font-semibold">SKU / Lote</th>
                  <th className="py-3 px-4 font-semibold">Artículo</th>
                  <th className="py-3 px-4 font-semibold">Tipo</th>
                  <th className="py-3 px-3 text-right font-semibold">Disponible</th>
                  <th className="py-3 px-3 text-right font-semibold">Reservado</th>
                  <th className="py-3 px-3 text-right font-semibold">En tránsito</th>
                  <th className="py-3 px-3 text-right font-semibold">Costo Unit.</th>
                  <th className="py-3 px-4 text-right font-semibold">Kardex</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((item) => {
                  const isLow = item.available <= item.minStock;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4">
                        <div className="font-mono text-xs font-semibold text-slate-900">
                          {item.sku}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {item.lotOrSerial}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-900">{item.name}</td>
                      <td className="py-3 px-4 text-xs text-slate-600">{item.category}</td>
                      <td
                        className={`py-3 px-3 text-right font-mono font-semibold tabular-nums ${
                          isLow ? 'text-amber-700' : 'text-slate-900'
                        }`}
                      >
                        {item.available} {item.unit}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-blue-700 tabular-nums">
                        {item.reserved}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-600 tabular-nums">
                        {item.inTransit}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-slate-800 tabular-nums">
                        {formatMXN(item.unitCost)}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setSelectedItemId(item.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 hover:underline"
                        >
                          <History className="w-3.5 h-3.5" />
                          <span>Historial</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Kardex Drawer / Modal */}
      {selectedItemId && kardexItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 overflow-y-auto">
          <div className="w-full max-w-2xl rounded-xl bg-white border border-slate-200 p-5 sm:p-6 space-y-4 my-auto">
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <div className="text-xs font-mono text-slate-500">{kardexItem.sku}</div>
                <h3 className="text-base font-semibold text-slate-900">
                  Kardex de movimientos — {kardexItem.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItemId(null)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {itemKardex.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">Sin movimientos registrados aún.</p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
                {itemKardex.map((k) => (
                  <div key={k.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                    <div>
                      <div className="font-semibold text-slate-900">
                        {k.type} · Ref: <span className="font-mono">{k.reference}</span>
                      </div>
                      <div className="text-slate-600 mt-0.5">{k.notes}</div>
                      <div className="text-slate-400 mt-0.5">
                        {formatShortDate(k.date)} · Lote: {k.lotOrSerial} · {k.userRole}
                      </div>
                    </div>
                    <div className="font-mono font-bold text-sm text-slate-900 tabular-nums shrink-0">
                      {k.type === 'Entrada por compra' || k.type === 'Devolución' ? '+' : '-'}
                      {k.quantity}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* New Item Modal */}
      {showNewItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleAddItem}
            className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-5 space-y-3 text-sm"
          >
            <h3 className="text-base font-semibold text-slate-900">Alta de Artículo en Stock</h3>
            <div className="grid grid-cols-2 gap-2">
              <input
                required
                placeholder="SKU (ej. REF-PLC-01)"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 font-mono uppercase"
              />
              <input
                placeholder="Lote / Serie"
                value={lotOrSerial}
                onChange={(e) => setLotOrSerial(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 font-mono"
              />
            </div>
            <input
              required
              placeholder="Descripción del artículo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as InventoryCategory)}
                className="rounded-lg border border-slate-300 px-3 py-2 bg-white"
              >
                <option>Materia prima</option>
                <option>Kit de instalación</option>
                <option>Refacción</option>
              </select>
              <input
                placeholder="Unidad (Pieza, Rollo, Kit)"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2"
              />
              <div>
                <label className="text-[11px] text-slate-500">Existencia inicial</label>
                <input
                  type="number"
                  min={0}
                  value={available}
                  onChange={(e) => setAvailable(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-500">Stock mínimo</label>
                <input
                  type="number"
                  min={0}
                  value={minStock}
                  onChange={(e) => setMinStock(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-1.5 font-mono"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] text-slate-500">Costo unitario (MXN)</label>
              <input
                type="number"
                min={0}
                value={unitCost}
                onChange={(e) => setUnitCost(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
              />
            </div>
            {suppliers.length > 0 && (
              <select
                value={preferredSupplierId}
                onChange={(e) => setPreferredSupplierId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    Proveedor preferente: {s.name}
                  </option>
                ))}
              </select>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewItem(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white"
              >
                Guardar artículo
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Movement Modal */}
      {showMovementModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <form
            onSubmit={handleRegisterMovement}
            className="w-full max-w-md rounded-xl bg-white border border-slate-200 p-5 space-y-3 text-sm"
          >
            <h3 className="text-base font-semibold text-slate-900">
              Movimiento de Almacén (Entrada / Salida / Ajuste)
            </h3>
            <select
              value={movItemId}
              onChange={(e) => setMovItemId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white text-xs"
            >
              {inventory.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.sku} — {i.name} (Disp: {i.available})
                </option>
              ))}
            </select>
            <select
              value={movType}
              onChange={(e) => setMovType(e.target.value as KardexMovement['type'])}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 bg-white"
            >
              <option value="Entrada por compra">Entrada por compra</option>
              <option value="Salida por OT">Salida por orden de trabajo</option>
              <option value="Merma">Ajuste por merma / daño</option>
              <option value="Devolución">Ajuste por devolución a almacén</option>
            </select>
            <input
              type="number"
              min={1}
              value={movQty}
              onChange={(e) => setMovQty(Number(e.target.value))}
              placeholder="Cantidad"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono"
            />
            <input
              placeholder="Referencia (OT, OC, Vale)"
              value={movRef}
              onChange={(e) => setMovRef(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
            <input
              placeholder="Observaciones"
              value={movNotes}
              onChange={(e) => setMovNotes(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowMovementModal(false)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-xs font-medium text-slate-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-medium text-white"
              >
                Aplicar movimiento
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
