
import { useState } from 'react';

type QuickAdjustPopoverProps = {
  productId: string;
  productName: string;
  currentStock: number;
  onClose: () => void;
  onAdjust: (productId: string, delta: number, reason: string) => Promise<void>;
};

const REASONS = [
  { value: 'Damaged', label: 'Damaged goods' },
  { value: 'Expired', label: 'Expired goods' },
  { value: 'Count Correction', label: 'Stock count correction' },
  { value: 'Internal Use', label: 'Internal use' },
];

export default function QuickAdjustPopover({
  productId,
  productName,
  currentStock,
  onClose,
  onAdjust,
}: QuickAdjustPopoverProps) {
  const [delta, setDelta] = useState('');
  const [reason, setReason] = useState('count_correction');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const adjustment = Number(delta);

    if (!Number.isInteger(adjustment) || adjustment === 0) {
      setError('Enter a non-zero whole number.');
      return;
    }

    if (currentStock + adjustment < 0) {
      setError('Stock cannot be less than zero.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      await onAdjust(productId, adjustment, reason);
      onClose();
    } catch {
      setError('Stock adjustment failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative z-40 w-80 rounded-xl border bg-white p-4 shadow-xl">
      <h3 className="text-lg font-semibold">Adjust Stock</h3>
      <p className="mt-1 text-sm text-gray-600">{productName}</p>
      <p className="mt-1 text-sm">
        Current stock: <strong>{currentStock}</strong>
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <label className="block text-sm font-medium">
          Quantity change (+ or -)
          <input
            type="number"
            step="1"
            required
            value={delta}
            onChange={(e) => setDelta(e.target.value)}
            placeholder="e.g. 5 or -2"
            className="mt-1 w-full rounded-lg border p-2"
          />
        </label>

        <label className="block text-sm font-medium">
          Reason
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="mt-1 w-full rounded-lg border p-2"
          >
            {REASONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </label>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border px-3 py-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-green-800 px-3 py-2 text-white disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save adjustment'}
          </button>
        </div>
      </form>
    </div>
  );
}
