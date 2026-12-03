import { useCallback, useEffect, useState } from 'react';

/**
 * Staff-only sign-in for /admin. Visitors never need an account; this exists so
 * bookings, reviews and suggested places can still be moderated. The API checks
 * the admin role on every request, so this form is not the security boundary.
 */
export default function AdminGate({ children }) {
  const [state, setState] = useState('loading'); // loading | locked | open
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const check = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me');
      const data = res.ok ? await res.json() : null;
      const isAdmin = data?.user?.role === 'admin';
      setState(isAdmin ? 'open' : 'locked');
      return isAdmin;
    } catch {
      setState('locked');
      return false;
    }
  }, []);

  useEffect(() => { check(); }, [check]);

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Could not sign in.');
      if (!(await check())) throw new Error('This account does not have staff access.');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (state === 'open') return children;
  if (state === 'loading') return <div className="min-h-screen bg-[#0c0c0c]" />;
  const field = 'mt-1.5 h-12 w-full rounded-xl border border-white/40 bg-transparent px-4';
  return (
    <main className="min-h-screen bg-[#0c0c0c] px-5 pt-40">
      <form onSubmit={submit} className="mx-auto max-w-sm space-y-5">
        <h1 className="font-serif text-3xl">Staff access</h1>
        <label className="block">Email<input name="email" type="email" required autoComplete="username" className={field} /></label>
        <label className="block">Password<input name="password" type="password" required autoComplete="current-password" className={field} /></label>
        {error && <p role="alert" className="text-red-300">{error}</p>}
        <button disabled={busy} className="h-12 w-full rounded-full bg-white font-semibold text-black disabled:opacity-60">{busy ? 'Checking' : 'Continue'}</button>
      </form>
    </main>
  );
}
