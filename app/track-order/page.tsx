'use client';

import { useState } from 'react';

type Order = {
  order_number: string;
  customer_name: string;
  items: { name: string; price: number; message?: string }[];
  total_amount: number;
  payment_status: string;
  order_status: string;
  created_at: string;
};

export default function TrackOrderPage() {
  const [orderNumber, setOrderNumber] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function trackOrder(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    setOrder(null);

    try {
      const response = await fetch('/api/track-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          order_number: orderNumber.trim(),
          phone: phone.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Order not found');
      }

      setOrder(result.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  const steps = ['NEW', 'ACCEPTED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
  const currentStep = steps.indexOf(order?.order_status || '');

  return (
    <main className="min-h-screen bg-black px-4 py-12 text-white">
      <div className="mx-auto max-w-xl">
        <h1 className="mb-2 text-center text-3xl font-bold text-yellow-400">
          THE GIFTING HUB
        </h1>
        <h2 className="mb-8 text-center text-xl">Track Your Order</h2>

        <form onSubmit={trackOrder} className="space-y-4 rounded-xl border border-yellow-600/40 bg-zinc-900 p-6">
          <div>
            <label className="mb-2 block text-sm">Order ID</label>
            <input
              required
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value)}
              placeholder="Example: TGH-12345678"
              className="w-full rounded-lg border border-zinc-700 bg-black p-3 text-white"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm">Mobile Number</label>
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Enter your order mobile number"
              className="w-full rounded-lg border border-zinc-700 bg-black p-3 text-white"
            />
          </div>

          <button
            disabled={loading}
            className="w-full rounded-lg bg-yellow-500 p-3 font-bold text-black disabled:opacity-50"
          >
            {loading ? 'Checking Order...' : 'Track Order'}
          </button>

          {error && <p className="text-sm text-red-400">{error}</p>}
        </form>

        {order && (
          <section className="mt-6 rounded-xl border border-yellow-600/40 bg-zinc-900 p-6">
            <h3 className="mb-4 text-xl font-bold text-yellow-400">
              Order Details
            </h3>

            <p>Order ID: {order.order_number}</p>
            <p>Customer: {order.customer_name}</p>
            <p>
              Date: {new Date(order.created_at).toLocaleDateString('en-IN')}
            </p>
            <p>Status: <strong className="text-yellow-400">{order.order_status}</strong></p>
            <p>Payment: {order.payment_status}</p>

            <div className="my-5 border-t border-zinc-700 pt-4">
              <h4 className="mb-3 font-semibold">Order Progress</h4>

              {order.order_status === 'CANCELLED' ? (
                <p className="font-bold text-red-400">Order Cancelled</p>
              ) : (
                <div className="space-y-3">
                  {steps.map((step, index) => (
                    <div key={step} className="flex items-center gap-3">
                      <span className={index <= currentStep ? 'text-yellow-400' : 'text-zinc-600'}>
                        {index <= currentStep ? '●' : '○'}
                      </span>
                      <span className={index <= currentStep ? 'text-white' : 'text-zinc-500'}>
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-zinc-700 pt-4">
              <h4 className="mb-2 font-semibold">Products</h4>
              {order.items.map((item, index) => (
                <div key={index} className="flex justify-between gap-3 py-2">
                  <span>{item.name}</span>
                  <span>₹{item.price}</span>
                </div>
              ))}
              <p className="mt-3 text-right text-lg font-bold text-yellow-400">
                Total: ₹{order.total_amount.toLocaleString('en-IN')}
              </p>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}