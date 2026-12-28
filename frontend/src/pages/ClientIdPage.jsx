import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Building2, ArrowRight, Loader2 } from 'lucide-react';
import api, { errorMessage } from '../api/axios';
import { useTenant } from '../context/TenantContext';
import Logo from '../components/Logo';

export default function ClientIdPage() {
  const navigate = useNavigate();
  const token = useSelector((s) => s.auth.token);
  const { tenant, verifying, saveTenant } = useTenant();

  const [clientId, setClientId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (token && tenant) return <Navigate to="/" replace />;
  if (verifying) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper p-6 text-sm text-slate-600">
        <Loader2 className="mr-2 size-4 animate-spin text-ledger" />
        Verifying workspace…
      </div>
    );
  }
  if (tenant) return <Navigate to="/login" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const normalized = clientId.trim().toUpperCase();
    if (!normalized) {
      setError('Please enter your Client ID');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/tenant/resolve', { clientId: normalized });
      saveTenant(data);
      navigate('/login', { replace: true });
    } catch (err) {
      setError(errorMessage(err, 'Invalid Client ID'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-300 p-6">
      <div className="w-full max-w-md rounded-xl border border-rule bg-paper p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-ink text-white">
            <Logo className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-ink">DMS Workspace</h1>
            <p className="text-xs text-slate-500">Document Management System</p>
          </div>
        </div>

        <div className="mt-6">
          <h2 className="text-xl font-semibold text-ink">Enter your Client ID</h2>
          <p className="mt-1 text-sm text-slate-600">
            Provide the organization Client ID given by your administrator to continue to sign in.
          </p>
        </div>

        {error && (
          <p role="alert" className="mt-4 rounded-md bg-stamp-tint px-3 py-2 text-sm text-stamp">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="clientId" className="label">
              Client ID
            </label>
            <div className="relative">
              <Building2 className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
              <input
                id="clientId"
                type="text"
                autoFocus
                autoComplete="organization"
                placeholder="e.g. ACME-7K2Q"
                value={clientId}
                onChange={(e) => setClientId(e.target.value.toUpperCase())}
                className="field pl-9 uppercase tracking-wider font-medium"
              />
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full justify-center">
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Processing....
              </>
            ) : (
              <>
                Continue <ArrowRight className="size-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
