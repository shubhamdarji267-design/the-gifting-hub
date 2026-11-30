'use client';
import { useState } from 'react';
export default function AdminLogin() {
  const [password, setPassword] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent) { e.preventDefault(); setBusy(true); setError(''); try { const r = await fetch('/api/admin/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ password }) }); const d = await r.json(); if (!r.ok) throw new Error(d.error || 'Login failed'); location.href = '/admin'; } catch (x: any) { setError(x.message); } finally { setBusy(false); } }
  return <main className="wrap section" style={{ maxWidth: 480 }}><a href="/">← Store</a><div className="card" style={{ marginTop: 32 }}><p className="gold">THE GIFTING HUB</p><h1>Admin Login</h1><form onSubmit={submit}><label>Admin password</label><input className="field" type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} required/><button className="btn" disabled={busy}>{busy ? 'Signing in…' : 'Sign in securely'}</button>{error && <p role="alert">{error}</p>}</form></div></main>;
}
