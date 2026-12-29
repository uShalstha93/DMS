import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, UserCircle2, ChevronRight, Key, X, Loader2 } from 'lucide-react';
import api, { errorMessage } from '../api/axios';
import { logout } from '../store/authSlice';
import { markAllRead, markRead } from '../store/notificationsSlice';
import { dateTime } from '../utils/format';

function useClickOutside(ref, onOutside) {
  useEffect(() => {
    const handler = (e) => ref.current && !ref.current.contains(e.target) && onOutside();
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [ref, onOutside]);
}

export default function Topbar({ onMenu }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((s) => s.auth.user);
  const { items, unread } = useSelector((s) => s.notifications);
  const [panel, setPanel] = useState(null); // 'bell' | 'user' | null
  const [pwOpen, setPwOpen] = useState(false);
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirmPassword: '' });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });
  const wrap = useRef(null);
  useClickOutside(wrap, () => setPanel(null));

  const openChangePassword = () => {
    setPanel(null);
    setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
    setPwMsg({ type: '', text: '' });
    setPwOpen(true);
  };

  const submitChangePassword = async (e) => {
    e.preventDefault();
    const { oldPassword, newPassword, confirmPassword } = pwForm;
    if (!oldPassword || !newPassword || !confirmPassword) {
      setPwMsg({ type: 'error', text: 'All password fields are required.' });
      return;
    }
    if (newPassword.length < 6) {
      setPwMsg({ type: 'error', text: 'New password must be at least 6 characters long.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: 'error', text: 'New password and confirm password do not match.' });
      return;
    }
    if (oldPassword === newPassword) {
      setPwMsg({ type: 'error', text: 'New password must be different from old password.' });
      return;
    }

    setPwBusy(true);
    setPwMsg({ type: '', text: '' });
    try {
      const { data } = await api.post('/auth/change-password', {
        oldPassword,
        newPassword,
        confirmPassword,
      });
      setPwMsg({ type: 'ok', text: data.message || 'Password changed successfully.' });
      setPwForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setPwOpen(false), 1200);
    } catch (err) {
      setPwMsg({ type: 'error', text: errorMessage(err, 'Could not change password.') });
    } finally {
      setPwBusy(false);
    }
  };

  const openNotification = (n) => {
    dispatch(markRead(n.id));
    setPanel(null);
    if (n.link) navigate(n.link);
  };

  const signOut = () => {
    dispatch(logout());
    navigate('/login', { replace: true });
  };

  return (
    <>
      <header className="fixed left-0 right-0 top-0 z-30 flex h-14 items-center justify-between border-b border-rule bg-ink text-white px-4 lg:left-64">
      <button className="rounded-md p-2 hover:bg-paper lg:hidden" onClick={onMenu} aria-label="Open menu">
        <Menu size={20} />
      </button>
      <div className="flex flex-row items-center text-sm text-white">
        <span className="font-medium">{user?.branch?.name}</span>
        <span className="mx-2"><ChevronRight size={16} /></span>
        <span>{user?.name} ({user?.role})</span>
      </div>

      <div ref={wrap} className="flex items-center gap-1">
        {/* Notifications */}
        <div className="relative">
          <button
            className="relative rounded-md p-2 hover:bg-gray-500"
            onClick={() => setPanel(panel === 'bell' ? null : 'bell')}
            aria-label={`Notifications, ${unread} unread`}
          >
            <Bell size={20} />
            {unread > 0 && (
              <span className="absolute right-0.5 top-0.5 min-w-[18px] rounded-full bg-stamp px-1 text-center text-[11px] font-medium leading-[18px] text-white">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </button>
          {panel === 'bell' && (
            <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-lg border border-rule bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-rule px-4 py-2.5">
                <p className="text-sm font-semibold text-slate-600">Notifications</p>
                {unread > 0 && (
                  <button className="text-xs font-medium text-ledger hover:underline" onClick={() => dispatch(markAllRead())}>
                    Mark all as read
                  </button>
                )}
              </div>
              <ul className="max-h-80 overflow-y-auto">
                {items.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-500">You're all caught up.</li>}
                {items.map((n) => (
                  <li key={n.id}>
                    <button
                      onClick={() => openNotification(n)}
                      className={`block w-full border-b border-rule px-4 py-3 text-left last:border-0 hover:bg-paper ${!n.is_read ? 'bg-ledger-tint/40' : ''}`}
                    >
                      <p className="text-sm font-medium text-ledger">{n.title}</p>
                      <p className="mt-0.5 text-sm text-slate-600">{n.body}</p>
                      <p className="mt-1 text-xs text-slate-400">{dateTime(n.created_at)}</p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* User details */}
        <div className="relative">
          <button
            className="rounded-md p-2 hover:bg-gray-500"
            onClick={() => setPanel(panel === 'user' ? null : 'user')}
            aria-label="Your account"
          >
            <UserCircle2 size={22} />
          </button>
          {panel === 'user' && (
            <div className="absolute right-0 mt-2 w-72 rounded-lg border border-rule bg-ink p-4 shadow-lg">
              <p className="font-semibold">{user?.name}</p>
              <p className="text-sm text-slate-400">{user?.email}</p>
              <p className="mt-3 text-sm">
                Role: <span className="font-medium">{user?.role}</span>
              </p>
              <p className="text-sm">
                Branch: <span className="font-medium">{user?.branch?.name} ({user?.branch?.code})</span>
              </p>
              <button
                type="button"
                onClick={openChangePassword}
                className="flex items-center gap-3 px-4 py-1 mt-3 text-sm bg-white rounded text-red-600 hover:bg-red-50 transition-colors"
              >
                <Key size={14} />
                <span>Change Password</span>
              </button>
              <p className="mt-2 text-xs text-slate-400">You can:</p>
              <ul className="mt-1 space-y-0.5 text-sm text-slate-300">
                {/* {user?.permissions?.map((p) => <li key={p}>{p}</li>)} */}
              </ul>
            </div>
          )}
        </div>

        <button className="flex items-center gap-3 px-4 py-2 ml-2 text-sm bg-white rounded text-red-600 hover:bg-red-50 transition-colors" onClick={signOut}>
          <LogOut size={16} />
          <span className="hidden sm:inline">Log out</span>
        </button>
      </div>
    </header>

      {pwOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-xl border border-rule bg-white p-6 text-ink shadow-xl">
            <div className="flex items-center justify-between border-b border-rule pb-3">
              <div className="flex items-center gap-2">
                <Key size={18} className="text-ledger" />
                <h2 className="text-base font-semibold">Change Password</h2>
              </div>
              <button
                type="button"
                onClick={() => setPwOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-paper hover:text-ink"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {pwMsg.text && (
              <p
                role="alert"
                className={`mt-4 rounded-md px-3 py-2 text-sm ${
                  pwMsg.type === 'ok'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-stamp-tint text-stamp'
                }`}
              >
                {pwMsg.text}
              </p>
            )}

            <form onSubmit={submitChangePassword} className="mt-4 space-y-4">
              <div>
                <label htmlFor="oldPassword" className="label">Old Password</label>
                <input
                  id="oldPassword"
                  type="password"
                  autoComplete="current-password"
                  className="field"
                  value={pwForm.oldPassword}
                  onChange={(e) => setPwForm({ ...pwForm, oldPassword: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="newPassword" className="label">New Password</label>
                <input
                  id="newPassword"
                  type="password"
                  autoComplete="new-password"
                  className="field"
                  value={pwForm.newPassword}
                  onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="label">Confirm Password</label>
                <input
                  id="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  className="field"
                  value={pwForm.confirmPassword}
                  onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPwOpen(false)}
                  disabled={pwBusy}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={pwBusy} className="btn-primary">
                  {pwBusy && <Loader2 size={15} className="animate-spin" />}
                  {pwBusy ? 'Updating…' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
