
'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

const statuses = [
  'NEW',
  'ACCEPTED',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED'
];

type Order = any;

function escapeHtml(value: any) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char] || char));
}

function createInvoice(order: Order) {
  const items = Array.isArray(order.items) ? order.items : [];

  const itemRows = items.map((item: any, index: number) => `
    <tr>
      <td>${index + 1}</td>
      <td>
        <strong>${escapeHtml(item.name || item.slug || 'Product')}</strong>
        ${item.message ? `<br><small>Message: ${escapeHtml(item.message)}</small>` : ''}
      </td>
      <td>1</td>
      <td>₹${Number(item.price || 0).toFixed(2)}</td>
    </tr>
  `).join('');

  const invoiceDate = order.created_at
    ? new Date(order.created_at).toLocaleDateString('en-IN')
    : new Date().toLocaleDateString('en-IN');

  const invoiceWindow = window.open('', '_blank', 'width=900,height=750');

  if (!invoiceWindow) {
    alert('Please allow pop-ups to print the invoice.');
    return;
  }

  invoiceWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice - ${escapeHtml(order.order_number)}</title>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        * { box-sizing: border-box; }
        body {
          font-family: Arial, sans-serif;
          color: #222;
          margin: 0;
          padding: 35px;
          background: #fff;
        }
        .invoice {
          max-width: 800px;
          margin: auto;
          border: 1px solid #ddd;
          padding: 35px;
        }
        .header {
          background: #111;
          color: #d6b46a;
          padding: 25px;
          text-align: center;
        }
        .brand {
          font-size: 27px;
          font-weight: bold;
          letter-spacing: 3px;
        }
        .tagline {
          font-size: 11px;
          color: #fff;
          margin-top: 8px;
          letter-spacing: 2px;
        }
        h2 { margin-top: 28px; }
        .gold-line {
          height: 3px;
          background: #c7a45b;
          margin: 20px 0;
        }
        .details {
          display: flex;
          justify-content: space-between;
          gap: 20px;
          margin: 25px 0;
        }
        .details div { width: 50%; }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 25px;
        }
        th {
          background: #171717;
          color: #e0bd72;
          text-align: left;
        }
        th, td {
          padding: 12px 10px;
          border: 1px solid #ddd;
          font-size: 13px;
        }
        .total {
          text-align: right;
          margin-top: 25px;
          font-size: 20px;
          font-weight: bold;
        }
        .footer {
          text-align: center;
          margin-top: 55px;
          border-top: 1px solid #ddd;
          padding-top: 20px;
          color: #777;
          font-size: 12px;
        }
        small { color: #666; }
        @media print {
          body { padding: 0; }
          .invoice { border: none; }
        }
      </style>
    </head>
    <body>
      <div class="invoice">
        <div class="header">
          <div class="brand">THE GIFTING HUB</div>
          <div class="tagline">PERSONALISED GIFTS • MADE WITH LOVE</div>
        </div>

        <h2>INVOICE</h2>
        <div class="gold-line"></div>

        <div class="details">
          <div>
            <strong>Bill To:</strong><br><br>
            ${escapeHtml(order.customer_name)}<br>
            ${escapeHtml(order.customer_phone)}<br>
            ${escapeHtml(order.customer_email)}<br>
            ${escapeHtml(order.shipping_address)}<br>
            ${escapeHtml(order.city)} - ${escapeHtml(order.pincode)}
          </div>
          <div>
            <strong>Invoice No:</strong> ${escapeHtml(order.order_number)}<br><br>
            <strong>Invoice Date:</strong> ${escapeHtml(invoiceDate)}<br><br>
            <strong>Payment Method:</strong> ${escapeHtml(order.payment_method)}<br><br>
            <strong>Payment Status:</strong> ${escapeHtml(order.payment_status)}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>Product Description</th>
              <th>Qty</th>
              <th>Price</th>
            </tr>
          </thead>
          <tbody>${itemRows}</tbody>
        </table>

        <div class="total">
          Grand Total: ₹${Number(order.total_amount || 0).toFixed(2)}
        </div>

        <div class="footer">
          <strong>Thank You For Shopping With Us!</strong><br><br>
          THE GIFTING HUB<br>
          Personalised Gifts • Made With Love
        </div>
      </div>
      <script>
        window.onload = function() {
          window.print();
        };
      <\/script>
    </body>
    </html>
  `);

  invoiceWindow.document.close();
}

function sendWhatsApp(order: Order) {
  let phone = String(order.customer_phone || '').replace(/\D/g, '');

  if (phone.length === 10) {
    phone = '91' + phone;
  }

  if (phone.length < 10 || phone.length > 15) {
    alert('Customer mobile number is not valid.');
    return;
  }

  const products = Array.isArray(order.items)
    ? order.items.map((item: any) => item.name || item.slug || 'Product').join(', ')
    : 'Order Products';

  const message = `Hello ${order.customer_name || 'Customer'}!

Thank you for shopping with THE GIFTING HUB.

Your order has been received successfully.

Order Number: ${order.order_number || '-'}
Products: ${products}
Total Amount: ₹${Number(order.total_amount || 0).toLocaleString('en-IN')}
Order Status: ${order.order_status || 'NEW'}

Thank you!
THE GIFTING HUB
Personalised Gifts • Made With Love`;

  window.open(
    'https://wa.me/' + phone + '?text=' + encodeURIComponent(message),
    '_blank'
  );
}

function sendStatusWhatsApp(order: Order, newStatus: string) {
  let phone = String(order.customer_phone || '').replace(/\D/g, '');

  if (phone.length === 10) {
    phone = '91' + phone;
  }

  if (phone.length < 10 || phone.length > 15) {
    alert('Order updated, but customer mobile number is not valid.');
    return;
  }

  const statusMessages: Record<string, string> = {
    NEW: 'Your order has been received successfully.',
    ACCEPTED: 'Your order has been confirmed successfully.',
    PROCESSING: 'Your order is now being prepared.',
    SHIPPED: 'Great news! Your order has been dispatched.',
    DELIVERED: 'Your order has been delivered successfully. Thank you!',
    CANCELLED: 'Your order has been cancelled.'
  };

  const statusMessage =
    statusMessages[newStatus] || 'Your order status has been updated.';

  const message = `Hello ${order.customer_name || 'Customer'}!

${statusMessage}

Order Number: ${order.order_number || '-'}
Order Status: ${newStatus}
Total Amount: ₹${Number(order.total_amount || 0).toLocaleString('en-IN')}

Thank you for shopping with THE GIFTING HUB.

Personalised Gifts • Made With Love`;

  window.open(
    'https://wa.me/' + phone + '?text=' + encodeURIComponent(message),
    '_blank'
  );
}

export default function AdminOrders({
  initialOrders
}: {
  initialOrders: Order[];
}) {
  const router = useRouter();

  const [orders, setOrders] = useState(initialOrders);
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [notificationEnabled, setNotificationEnabled] = useState(false);
  const [newOrderAlert, setNewOrderAlert] = useState('');

  // Existing orders are remembered so they do not trigger alerts on page load.
  const knownOrders = useRef(
    new Set(initialOrders.map((order) => order.id))
  );

  // Refresh dashboard automatically every 15 seconds.
  useEffect(() => {
    const timer = setInterval(() => {
      router.refresh();
    }, 15000);

    return () => clearInterval(timer);
  }, [router]);

  // Detect newly received orders.
  useEffect(() => {
    const newOrders = initialOrders.filter(
      (order) => !knownOrders.current.has(order.id)
    );

    if (newOrders.length > 0) {
      newOrders.forEach((order) => {
        knownOrders.current.add(order.id);
      });

      const latest = newOrders[0];

      setNewOrderAlert(
        `New order received: ${latest.order_number || latest.id}`
      );

      // Browser notification.
      try {
        if (
          'Notification' in window &&
          Notification.permission === 'granted'
        ) {
          new Notification('THE GIFTING HUB - New Order', {
            body: `Order ${latest.order_number || ''} received successfully.`
          });
        }
      } catch (error) {
        console.log('Browser notification unavailable.');
      }

      // Beep sound.
      try {
        const audio = new AudioContext();
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();

        oscillator.connect(gain);
        gain.connect(audio.destination);

        oscillator.frequency.value = 880;
        gain.gain.value = 0.15;

        oscillator.start();

        setTimeout(() => {
          oscillator.stop();
          void audio.close();
        }, 500);
      } catch (error) {
        console.log('Notification sound unavailable.');
      }
    }

    initialOrders.forEach((order) => {
      knownOrders.current.add(order.id);
    });

    setOrders(initialOrders);
  }, [initialOrders]);

  async function enableNotifications() {
    if (!('Notification' in window)) {
      setMessage('Browser notifications are not supported.');
      return;
    }

    try {
      const permission = await Notification.requestPermission();

      if (permission === 'granted') {
        setNotificationEnabled(true);
        setMessage('New order notifications enabled!');
      } else {
        setMessage('Please allow notifications in your browser settings.');
      }
    } catch (error) {
      setMessage('Could not enable browser notifications.');
    }
  }

  const filteredOrders = orders.filter((o) => {
    const searchText = search.toLowerCase().trim();

    const matchesSearch =
      !searchText ||
      String(o.order_number || '').toLowerCase().includes(searchText) ||
      String(o.id || '').toLowerCase().includes(searchText) ||
      String(o.customer_name || '').toLowerCase().includes(searchText) ||
      String(o.customer_phone || '').toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === 'ALL' ||
      String(o.order_status || '').toUpperCase() === statusFilter;

    return matchesSearch && matchesStatus;
  });

  async function update(id: string, order_status: string) {
    const oldOrder = orders.find((o) => o.id === id);

    if (!oldOrder) return;

    if (String(oldOrder.order_status || '').toUpperCase() === order_status) {
      return;
    }

    setBusy(id);
    setMessage('');

    try {
      const url = '/api/admin/orders/' + encodeURIComponent(id);

      const r = await fetch(url, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_status })
      });

      const d = await r.json();

      if (!r.ok) {
        throw new Error(d.error || 'Update failed');
      }

      setOrders((old) =>
        old.map((o) =>
          o.id === id ? { ...o, order_status } : o
        )
      );

      if (selectedOrder?.id === id) {
        setSelectedOrder({
          ...selectedOrder,
          order_status
        });
      }

      setMessage('Order status updated successfully.');

      sendStatusWhatsApp(oldOrder, order_status);
    } catch (e: any) {
      setMessage(e.message || 'Something went wrong.');
    } finally {
      setBusy('');
    }
  }

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    location.href = '/admin/login';
  }

  function clearFilters() {
    setSearch('');
    setStatusFilter('ALL');
  }

  return (
    <>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 12,
        flexWrap: 'wrap'
      }}>
        <p className="muted">Latest 100 orders · Auto refresh: 15 seconds</p>

        <div style={{
          display: 'flex',
          gap: 10,
          flexWrap: 'wrap'
        }}>
          <button
            className="btn"
            onClick={enableNotifications}
          >
            {notificationEnabled
              ? 'Notifications Enabled ✓'
              : 'Enable Notifications 🔔'}
          </button>

          <button className="btn secondary" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      {message && <p role="status">{message}</p>}

      {newOrderAlert && (
        <div
          className="card"
          style={{
            border: '1px solid #c7a45b',
            padding: 15,
            marginBottom: 15
          }}
        >
          🔔 {newOrderAlert}
          <button
            className="btn secondary"
            style={{ marginLeft: 12 }}
            onClick={() => setNewOrderAlert('')}
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="card">
        <h2>Search & Filter Orders</h2>

        <input
          className="field"
          type="text"
          placeholder="Search Order ID, Customer Name or Mobile..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ marginBottom: 12 }}
        />

        <label>Filter by Order Status</label>

        <select
          className="field"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ marginBottom: 12 }}
        >
          <option value="ALL">All Orders</option>
          {statuses.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>

        <button
          className="btn secondary"
          onClick={clearFilters}
        >
          Clear Filters
        </button>
      </div>

      <div className="card">
        <h2>Recent Orders ({filteredOrders.length})</h2>

        {filteredOrders.length === 0 && (
          <p className="muted">No matching orders found.</p>
        )}

        {filteredOrders.map((o) => (
          <div
            key={o.id}
            style={{
              padding: '16px 0',
              borderBottom: '1px solid #493a25'
            }}
          >
            <b>{o.order_number}</b> · {o.customer_name} · ₹{o.total_amount}

            <p className="muted">
              {o.customer_phone} · {o.city} · {o.payment_method} / {o.payment_status}
            </p>

            <p className="muted">
              {o.shipping_address}, {o.pincode}
            </p>

            <div style={{
              display: 'flex',
              gap: 10,
              flexWrap: 'wrap',
              margin: '10px 0'
            }}>
              <button
                className="btn secondary"
                onClick={() => setSelectedOrder(o)}
              >
                View Details
              </button>

              <button
                className="btn"
                onClick={() => createInvoice(o)}
              >
                Download / Print Invoice PDF
              </button>

              <button
                className="btn"
                style={{ background: '#25D366', color: '#fff' }}
                onClick={() => sendWhatsApp(o)}
              >
                WhatsApp Confirmation
              </button>
            </div>

            <label>Order Status</label>

            <select
              className="field"
              value={o.order_status}
              disabled={busy === o.id}
              onChange={(e) => update(o.id, e.target.value)}
            >
              {!statuses.includes(String(o.order_status || '').toUpperCase()) && (
                <option value={o.order_status}>
                  {o.order_status}
                </option>
              )}

              {statuses.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        ))}
      </div>

      {selectedOrder && (
        <div
          onClick={() => setSelectedOrder(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.8)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16
          }}
        >
          <div
            className="card"
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: 550,
              maxHeight: '85vh',
              overflowY: 'auto',
              background: '#171717',
              border: '1px solid #c7a45b',
              padding: 24
            }}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
              <h2>Order Details</h2>

              <button
                className="btn secondary"
                onClick={() => setSelectedOrder(null)}
              >
                Close
              </button>
            </div>

            <h3 style={{ color: '#d6b46a' }}>
              THE GIFTING HUB
            </h3>

            <p><b>Order Number:</b> {selectedOrder.order_number}</p>
            <p><b>Customer:</b> {selectedOrder.customer_name}</p>
            <p><b>Phone:</b> {selectedOrder.customer_phone}</p>
            <p><b>Email:</b> {selectedOrder.customer_email || '-'}</p>
            <p><b>Address:</b> {selectedOrder.shipping_address}</p>
            <p><b>City:</b> {selectedOrder.city}</p>
            <p><b>Pincode:</b> {selectedOrder.pincode}</p>

            <hr />

            <h3>Products</h3>

            {(Array.isArray(selectedOrder.items)
              ? selectedOrder.items
              : []
            ).map((item: any, index: number) => (
              <div
                key={index}
                style={{
                  padding: 12,
                  borderBottom: '1px solid #493a25'
                }}
              >
                <b>{item.name || item.slug}</b>
                <p>Price: ₹{item.price}</p>
                <p>Message: {item.message || '-'}</p>
              </div>
            ))}

            <hr />

            <p><b>Total Amount:</b> ₹{selectedOrder.total_amount}</p>
            <p><b>Payment Method:</b> {selectedOrder.payment_method}</p>
            <p><b>Payment Status:</b> {selectedOrder.payment_status}</p>
            <p><b>Order Status:</b> {selectedOrder.order_status}</p>

            <button
              className="btn"
              onClick={() => createInvoice(selectedOrder)}
            >
              Download / Print Invoice PDF
            </button>

            <button
              className="btn"
              style={{
                background: '#25D366',
                color: '#fff',
                marginTop: 10
              }}
              onClick={() => sendWhatsApp(selectedOrder)}
            >
              WhatsApp Confirmation
            </button>
          </div>
        </div>
      )}
    </>
  );
}
