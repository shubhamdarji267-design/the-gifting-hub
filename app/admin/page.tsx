
import { supabaseAdmin } from '@/lib/supabase';
import AdminOrders from '@/components/AdminOrders';
import AdminInventory from '@/components/AdminInventory';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export default async function Admin() {
  let orders: any[] = [];
  let error = '';
  let totalCount = 0;

  try {
    const supabase = supabaseAdmin();

    // Fetch all orders from Supabase
    const {
      data: allOrders,
      error: allOrdersError
    } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (allOrdersError) {
      throw allOrdersError;
    }

    orders = allOrders ?? [];
    totalCount = orders.length;

    console.log('ADMIN DATABASE COUNT:', totalCount);
    console.log(
      'ADMIN ORDER NUMBERS:',
      orders.map((order) => order.order_number)
    );

  } catch (err: unknown) {
    error = err instanceof Error
      ? err.message
      : 'Unknown database error';

    console.error('ADMIN ORDERS ERROR:', error);
  }

  // Dashboard calculations
  const pending = orders.filter((order) =>
    ['new', 'pending'].includes(
      String(order.order_status ?? '').toLowerCase()
    )
  ).length;

  const processing = orders.filter(
    (order) =>
      String(order.order_status ?? '').toLowerCase() === 'processing'
  ).length;

  const delivered = orders.filter(
    (order) =>
      String(order.order_status ?? '').toLowerCase() === 'delivered'
  ).length;

  const totalSales = orders.reduce(
    (sum, order) =>
      sum + Number(order.total_amount ?? order.total ?? 0),
    0
  );

  // Dashboard cards
  const cards = [
    {
      title: 'Total Orders',
      value: totalCount
    },
    {
      title: 'Pending Orders',
      value: pending
    },
    {
      title: 'Processing Orders',
      value: processing
    },
    {
      title: 'Delivered Orders',
      value: delivered
    },
    {
      title: 'Total Sales',
      value: `₹${totalSales.toLocaleString('en-IN')}`
    }
  ];

  return (
    <main className="wrap section">

      <a href="/">← Store</a>

      <h1>Admin Dashboard</h1>

      <p className="muted">
        Manage orders for The Gifting Hub.
      </p>

      {/* Dashboard Summary */}
      <h2>Dashboard Summary</h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns:
            'repeat(auto-fit, minmax(180px, 1fr))',
          gap: '16px',
          marginBottom: '24px'
        }}
      >
        {cards.map((card) => (
          <div
            key={card.title}
            className="card"
            style={{
              padding: '20px',
              border: '1px solid #b99a45',
              background: '#111',
              color: '#fff'
            }}
          >
            <p
              style={{
                color: '#c9a84c',
                marginBottom: '8px'
              }}
            >
              {card.title}
            </p>

            <h2
              style={{
                margin: 0,
                color: '#fff'
              }}
            >
              {card.value}
            </h2>
          </div>
        ))}
      </div>

      {/* Database Error */}
      {error && (
        <div className="card">
          <h3>Database Error</h3>
          <p>{error}</p>
        </div>
      )}

      {/* Orders Management */}
      <AdminOrders initialOrders={orders} />

      {/* Inventory Management */}
      <AdminInventory />

    </main>
  );
}
