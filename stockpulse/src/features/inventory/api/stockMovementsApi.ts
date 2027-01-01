
import { supabase } from '../../../lib/supabase';

export async function restockProduct(
  productId: string,
  quantity: number,
  unitCost: number
) {
  if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
    throw new Error('Invalid product or restock quantity.');
  }

  if (!Number.isFinite(unitCost) || unitCost < 0) {
    throw new Error('Invalid unit cost.');
  }

  const { data, error } = await supabase.rpc('restock_product', {
    p_product_id: productId,
    p_quantity: quantity,
    p_unit_cost: unitCost,
  });

  if (error) throw error;

  return data;
}

export async function adjustStock(
  productId: string,
  delta: number,
  reason: 'Damaged' | 'Expired' | 'Count Correction' | 'Internal Use'
) {
  const allowedReasons = [
  'Count Correction',
  'Damaged',
  'Expired',
  'Internal Use',
] as const;

  if (!productId || !Number.isInteger(delta) || delta === 0) {
    throw new Error('Invalid product or stock adjustment.');
  }

  if (!allowedReasons.includes(reason)) {
    throw new Error('Invalid adjustment reason.');
  }

  const { data, error } = await supabase.rpc('adjust_stock', {
    p_product_id: productId,
    p_delta: delta,
    p_reason: reason,
  });

  if (error) throw error;

  return data;
}
