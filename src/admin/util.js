import { createContext, useContext } from 'react';

export const ToastCtx = createContext(() => {});
export const useToast = () => useContext(ToastCtx);

export const STATUS_META = {
  open: { label: 'Live', tone: 'live' },
  draft: { label: 'Draft', tone: 'draft' },
  archived: { label: 'Archived', tone: 'archived' },
  closed: { label: 'Expired', tone: 'expired' },
};

export const fmt = (iso) => (iso ? new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
