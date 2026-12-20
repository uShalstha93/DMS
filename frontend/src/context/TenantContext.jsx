import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/axios';

const TENANT_STORAGE_KEY = 'dms_tenant';
const TenantContext = createContext(null);

function readStoredTenant() {
  try {
    const raw = localStorage.getItem(TENANT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.clientId ? parsed : null;
  } catch {
    return null;
  }
}

export function TenantProvider({ children }) {
  const [tenant, setTenant] = useState(() => readStoredTenant());
  const [verifying, setVerifying] = useState(() => Boolean(readStoredTenant()));

  const saveTenant = useCallback((data) => {
    const next = {
      clientId: String(data.clientId || '').trim().toUpperCase(),
      companyName: data.companyName || '',
      logoUrl: data.logoUrl || null,
    };
    localStorage.setItem(TENANT_STORAGE_KEY, JSON.stringify(next));
    setTenant(next);
  }, []);

  const clearTenant = useCallback(() => {
    localStorage.removeItem(TENANT_STORAGE_KEY);
    localStorage.removeItem('dms_branch');
    setTenant(null);
  }, []);

  // Silently verify saved tenant on app startup
  useEffect(() => {
    const saved = readStoredTenant();
    if (!saved) {
      setVerifying(false);
      return;
    }

    let alive = true;
    api
      .post('/tenant/resolve', { clientId: saved.clientId })
      .then(({ data }) => {
        if (!alive) return;
        saveTenant(data);
      })
      .catch(() => {
        if (!alive) return;
        clearTenant();
      })
      .finally(() => {
        if (alive) setVerifying(false);
      });

    return () => {
      alive = false;
    };
  }, [saveTenant, clearTenant]);

  return (
    <TenantContext.Provider value={{ tenant, verifying, saveTenant, clearTenant }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const ctx = useContext(TenantContext);
  if (!ctx) throw new Error('useTenant must be used within TenantProvider');
  return ctx;
}
