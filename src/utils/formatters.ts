export function formatMXN(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatShortDate(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(d);
}

export function computeQuoteFinancials(
  items: { quantity: number; unitCost: number }[],
  laborCost: number,
  marginPercent: number
) {
  const materialsCost = items.reduce((acc, it) => acc + it.quantity * it.unitCost, 0);
  const directCost = materialsCost + laborCost;
  const marginAmount = directCost * (marginPercent / 100);
  const subtotal = directCost + marginAmount;
  const iva = subtotal * 0.16;
  const total = subtotal + iva;
  return {
    materialsCost,
    laborCost,
    directCost,
    marginAmount,
    subtotal,
    iva,
    total,
  };
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}
