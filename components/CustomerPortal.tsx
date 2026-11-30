
'use client';

import { useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { supabaseBrowser } from '@/lib/supabase-browser';

type Order = {
  id: string;
  order_number: string;
  order_status: string;
  total_amount: number | null;
  created_at: string;
};

export default function CustomerPortal() {
  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [referral, setReferral] = useState('');
  const [orders, setOrders] = useState<Order[]>([]);
  const [points, setPoints] = useState(0);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadCustomer(u: User) {
    if (!supabaseBrowser) return;

    setUser(u);
    setEmail(u.email || '');

    const { data: sessionData } =
      await supabaseBrowser.auth.getSession();

    const token = sessionData.session?.access_token;
    if (!token) return;

    const headers = { Authorization: `Bearer ${token}` };

    try {
      const [profileResponse, ordersResponse] = await Promise.all([
        fetch('/api/customer/profile', { headers }),
        fetch('/api/customer/orders', { headers })
      ]);

      if (profileResponse.ok) {
        const result = await profileResponse.json();
        setName(
          result.profile?.full_name ||
          u.user_metadata?.full_name ||
          ''
        );
        setPhone(result.profile?.phone || '');
        setReferral(result.profile?.referral_code || '');
        setPoints(result.profile?.reward_points || 0);
      } else {
        setStatus('Could not load your profile.');
      }

      if (ordersResponse.ok) {
        const result = await ordersResponse.json();
        setOrders(result.orders || []);
      } else {
        setStatus('Could not load your orders.');
      }
    } catch {
      setStatus('Network error. Please refresh and try again.');
    }
  }

  useEffect(() => {
    if (!supabaseBrowser) {
      setStatus('Supabase configuration is missing.');
      return;
    }

    let active = true;

    supabaseBrowser.auth.getSession().then(({ data }) => {
      if (active && data.session?.user) {
        loadCustomer(data.session.user);
      }
    });

    const {
      data: { subscription }
    } = supabaseBrowser.auth.onAuthStateChange((_event, session) => {
      if (!active) return;

      if (session?.user) {
        loadCustomer(session.user);
      } else {
        setUser(null);
        setOrders([]);
        setName('');
        setPhone('');
        setReferral('');
        setPoints(0);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function sendLink(e: React.FormEvent) {
    e.preventDefault();

    if (!supabaseBrowser) {
      setStatus('Supabase configuration is missing.');
      return;
    }

    setLoading(true);
    setStatus('Sending secure sign-in link...');

    const { error } = await supabaseBrowser.auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: {
        emailRedirectTo: `${window.location.origin}/account`
      }
    });

    setStatus(
      error
        ? error.message
        : 'Sign-in link sent. Please check your email inbox and spam folder.'
    );

    setLoading(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();

    if (!supabaseBrowser) return;

    setSaving(true);
    setStatus('');

    const { data } = await supabaseBrowser.auth.getSession();
    const token = data.session?.access_token;

    if (!token) {
      setStatus('Please sign in again.');
      setSaving(false);
      return;
    }

    try {
      const response = await fetch('/api/customer/profile', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          full_name: name,
          phone
        })
      });

      const result = await response.json();

      if (!response.ok) {
        setStatus(result.error || 'Could not save profile.');
      } else {
        setStatus('Profile saved successfully.');
        setReferral(result.profile?.referral_code || referral);
        setPoints(result.profile?.reward_points || 0);
      }
    } catch {
      setStatus('Network error. Please try again.');
    }

    setSaving(false);
  }

  async function logout() {
    if (!supabaseBrowser) return;

    const { error } = await supabaseBrowser.auth.signOut();

    if (error) {
      setStatus(error.message);
      return;
    }

    setUser(null);
    setOrders([]);
    setStatus('Signed out successfully.');
  }

  async function copyReferral() {
    if (!referral) return;

    try {
      await navigator.clipboard.writeText(referral);
      setStatus('Referral code copied.');
    } catch {
      setStatus('Could not copy referral code.');
    }
  }

  return (
    <main
      className="container"
      style={{ maxWidth: 900, padding: '48px 20px' }}
    >
      <p className="eyebrow">THE GIFTING HUB</p>
      <h1>My Account</h1>

      {!user ? (
        <form
          onSubmit={sendLink}
          className="panel"
          style={{ padding: 24, maxWidth: 520 }}
        >
          <h2>Customer Login / Signup</h2>
          <p>Enter your email to receive a secure sign-in link.</p>

          <label>Email address</label>
          <input
            className="field"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />

          <button className="btn" disabled={loading}>
            {loading ? 'Sending...' : 'Send Sign-in Link'}
          </button>

          <p role="status">{status}</p>
        </form>
      ) : (
        <>
          <div className="row">
            <form
              onSubmit={save}
              className="panel"
              style={{ padding: 24 }}
            >
              <h2>Profile Details</h2>

              <label>Full name</label>
              <input
                className="field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={100}
              />

              <label>Mobile number</label>
              <input
                className="field"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile"
                maxLength={15}
              />

              <label>Email</label>
              <input
                className="field"
                value={user.email || ''}
                disabled
              />

              <button className="btn" disabled={saving}>
                {saving ? 'Saving...' : 'Save Profile'}
              </button>

              <button
                type="button"
                className="btn secondary"
                style={{ marginLeft: 10 }}
                onClick={logout}
              >
                Sign Out
              </button>

              <p role="status">{status}</p>
            </form>

            <div className="panel" style={{ padding: 24 }}>
              <h2>Rewards & Referrals</h2>
              <p className="gold" style={{ fontSize: 34 }}>
                {points} points
              </p>

              <p>Share your referral code with friends.</p>

              <div
                className="field"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <strong>{referral || 'Not available'}</strong>
                <button
                  type="button"
                  onClick={copyReferral}
                  disabled={!referral}
                >
                  Copy
                </button>
              </div>

              <p className="muted">
                Referral rewards and redemption depend on your
                configured business rules.
              </p>
            </div>
          </div>

          <section
            className="panel"
            style={{ padding: 24, marginTop: 24 }}
          >
            <h2>My Orders</h2>

            {orders.length === 0 ? (
              <p>No orders found for this account yet.</p>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  style={{
                    padding: '14px 0',
                    borderBottom: '1px solid #493a25'
                  }}
                >
                  <strong>{order.order_number}</strong>
                  {' · '}
                  {order.order_status}

                  <div className="muted">
                    ₹{order.total_amount ?? '—'}
                    {' · '}
                    {new Date(order.created_at).toLocaleDateString('en-IN')}
                  </div>
                </div>
              ))
            )}
          </section>
        </>
      )}
    </main>
  );
}
