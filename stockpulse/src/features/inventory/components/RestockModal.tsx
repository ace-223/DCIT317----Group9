
import { useState } from 'react';

type RestockModalProps = {
  productId: string;
  productName: string;
  onClose: () => void;
  onRestock: (productId: string, quantity: number, unitCost: number) => void;
};

export default function RestockModal({
  productId,
  productName,
  onClose,
  onRestock,
}: RestockModalProps) {
  const [quantity, setQuantity] = useState('');
  const [unitCost, setUnitCost] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const qty = Number(quantity);
    const cost = Number(unitCost);

    if (!Number.isInteger(qty) || qty <= 0 || cost < 0 || !Number.isFinite(cost)) {
      setError('Enter a valid quantity and unit cost.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onRestock(productId, qty, cost);
      onClose();
    } catch {
      setError('Restocking failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-xl bg-white p-6 shadow-xl"
      >
        <h2 className="text-xl font-semibold">Restock Product</h2>
        <p className="text-sm text-gray-600">{productName}</p>

        <label className="block text-sm font-medium">
          Quantity received
          <input
            type="number"
            min="1"
            step="1"
            required
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="mt-1 w-full rounded-lg border p-2"
          />
        </label>

        <label className="block text-sm font-medium">
          Cost per unit (GHS)
          <input
            type="number"
            min="0"
            step="0.01"
            required
            value={unitCost}
            onChange={(e) => setUnitCost(e.target.value)}
            className="mt-1 w-full rounded-lg border p-2"
          />
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2">
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-green-800 px-4 py-2 text-white disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Restock'}
          </button>
        </div>
      </form>
    </div>
  );
}
