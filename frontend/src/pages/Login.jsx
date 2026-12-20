import { useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login } from '../store/authSlice';
import api from '../api/axios';
import Logo from '../components/Logo';
import { useTenant } from '../context/TenantContext';

export default function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token, loading, error } = useSelector((s) => s.auth);
  const { tenant, clearTenant } = useTenant();
  const [branches, setBranches] = useState([]);
  const [branchError, setBranchError] = useState('');
  const [form, setForm] = useState({ branch_id: localStorage.getItem('dms_branch') || '', email: '', password: '' });

  // Active branches for the dropdown (public tenant-scoped endpoint)
  useEffect(() => {
    if (!tenant?.clientId) return;
    api.get('/auth/branches')
      .then(({ data }) => {
        setBranches(data.branches);
        // forget a remembered branch that no longer exists or was switched off
        setForm((f) => (data.branches.some((b) => String(b.id) === String(f.branch_id)) ? f : { ...f, branch_id: '' }));
      })
      .catch(() => setBranchError('Could not load the branch list. Check your connection and refresh'));
  }, [tenant?.clientId]);

  if (token) return <Navigate to="/" replace />;

  const handleChangeClient = () => {
    clearTenant();
    navigate('/client', { replace: true });
  };

  const submit = async (e) => {
    e.preventDefault();
    const result = await dispatch(login({ ...form, clientId: tenant?.clientId }));
    if (login.fulfilled.match(result)) {
      localStorage.setItem('dms_branch', form.branch_id); // pre-select it next time
      navigate('/', { replace: true });
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.1fr]">
      <div className="hidden flex-col justify-between bg-ink p-12 text-white lg:flex">
        <div className="flex items-center gap-3">
          {tenant?.logoUrl ? (
            <img src={tenant.logoUrl} alt={tenant.companyName} className="h-10 w-10 rounded object-contain bg-white p-1" />
          ) : (
            <Logo className="h-10 w-10" />
          )}
          <div>
            <span className="text-xl font-semibold">{tenant?.companyName || 'DMS'}</span>
            {tenant?.clientId && (
              <p className="text-xs text-slate-400">Client ID: {tenant.clientId}</p>
            )}
          </div>
        </div>
        <div>
          <h1 className="max-w-md font-serif text-4xl leading-tight">Every loan document, checked before it is printed.</h1>
          <p className="mt-4 max-w-md text-slate-300">
            Operators enter the details. Admins verify them. Only approved documents reach the printer.
          </p>
        </div>
        <p className="text-sm text-slate-400">Document Management System for loan processing</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm" noValidate>
          <div className="mb-4 flex items-center gap-3 lg:hidden">
            {tenant?.logoUrl ? (
              <img src={tenant.logoUrl} alt={tenant.companyName} className="h-9 w-9 rounded object-contain border border-rule p-0.5" />
            ) : (
              <Logo className="h-9 w-9 text-ink" />
            )}
            <div>
              <p className="text-sm font-semibold text-ink">{tenant?.companyName || 'DMS'}</p>
              <p className="text-xs text-slate-500">{tenant?.clientId}</p>
            </div>
          </div>

          <h2 className="text-2xl font-semibold">Sign in</h2>
          <p className="mt-1 text-sm text-slate-600">
            Choose your branch at <span className="font-medium text-ink">{tenant?.companyName}</span>, then enter your credentials.
          </p>

          {(error || branchError) && (
            <p role="alert" className="mt-5 rounded-md bg-stamp-tint px-3 py-2 text-sm text-stamp">{error || branchError}</p>
          )}

          <div className="mt-6">
            <label htmlFor="branch" className="label">Branch</label>
            <select id="branch" className="field" value={form.branch_id}
              onChange={(e) => setForm({ ...form, branch_id: e.target.value })}>
              <option value="">Choose your branch</option>
              {branches.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
            </select>
          </div>
          <div className="mt-4">
            <label htmlFor="email" className="label">Email</label>
            <input id="email" type="email" autoComplete="username" className="field" value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div className="mt-4">
            <label htmlFor="password" className="label">Password</label>
            <input id="password" type="password" autoComplete="current-password" className="field" value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button className="btn-primary mt-6 w-full" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</button>

          <div className="mt-5 text-center">
            <button
              type="button"
              onClick={handleChangeClient}
              className="text-xs font-medium text-ledger hover:underline"
            >
              Not your company? Change Client ID
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
