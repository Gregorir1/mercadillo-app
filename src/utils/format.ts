import { UnitBase } from '../types/mercadillo';

export function formatCOP(amount: number, includeCurrency = false): string {
  const rounded = Math.round(amount);
  const formatted = new Intl.NumberFormat('es-CO', {
    maximumFractionDigits: 0,
  }).format(rounded);
  return includeCurrency ? `$${formatted} COP` : `$${formatted}`;
}

export function formatQuantity(amount: number, unit: UnitBase): string {
  if (unit === 'unidad') {
    const clean = Number.isInteger(amount) ? amount : Math.round(amount * 10) / 10;
    return `${clean} ${clean === 1 ? 'und' : 'unds'}`;
  }
  if (unit === 'g' && amount >= 1000) {
    const kg = Math.round((amount / 1000) * 100) / 100;
    return `${kg} kg`;
  }
  if (unit === 'ml' && amount >= 1000) {
    const l = Math.round((amount / 1000) * 100) / 100;
    return `${l} L`;
  }
  return `${Math.round(amount)} ${unit}`;
}

export function getBlockDayRange(blockNumber: number): { start: number; end: number } {
  const start = (blockNumber - 1) * 3 + 1;
  return { start, end: start + 2 };
}

export function calcularPresupuestoBloque(presupuestoSemanal: number): number {
  const raw = (presupuestoSemanal * 3) / 7;
  return Math.max(15000, Math.round(raw / 500) * 500);
}
