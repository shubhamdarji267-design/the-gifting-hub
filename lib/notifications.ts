export async function sendOrderEmail(order: any) {
  if (!process.env.RESEND_API_KEY || !process.env.ORDER_FROM_EMAIL || !order.customer_email) return;
  await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: process.env.ORDER_FROM_EMAIL, to: [order.customer_email], subject: `The Gifting Hub order ${order.order_number}`, html: `<h2>Thank you for your order!</h2><p>Order: ${order.order_number}</p><p>Total: ₹${order.total_amount}</p><p>Payment: ${order.payment_method}</p>` })
  });
}

export async function sendWhatsAppAdmin(order: any) {
  const token = process.env.WHATSAPP_TOKEN, phoneId = process.env.WHATSAPP_PHONE_NUMBER_ID, to = process.env.WHATSAPP_ADMIN_NUMBER;
  if (!token || !phoneId || !to) return;
  await fetch(`https://graph.facebook.com/v21.0/${phoneId}/messages`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ messaging_product: 'whatsapp', to, type: 'text', text: { body: `New order ${order.order_number}\nCustomer: ${order.customer_name}\nTotal: ₹${order.total_amount}\nPayment: ${order.payment_method}` } })
  });
}
