// Public jobs data: fetched from /api/jobs (Netlify Function), cached for the session,
// shared between pages. Admin changes show up on the next page load.
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

let listCache = null; // { jobs, at }
let listPromise = null;
const detailCache = new Map();

const DEMO = import.meta.env.VITE_PREVIEW_DEMO === '1';

async function getJson(url) {
  if (DEMO) {
    const { demoJobs } = await import('./demoJobs.js');
    const slug = decodeURIComponent(url.split('/api/jobs/')[1] || '');
    if (slug) { const job = demoJobs.find((j) => j.slug === slug); return job ? { job } : { notFound: true }; }
    return { jobs: demoJobs, count: demoJobs.length };
  }
  const res = await fetch(url, { headers: { Accept: 'application/json' } });
  if (res.status === 404) return { notFound: true };
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}

export function fetchOpenJobs({ fresh = false } = {}) {
  if (!fresh && listCache && Date.now() - listCache.at < 60_000) return Promise.resolve(listCache.jobs);
  if (!fresh && listPromise) return listPromise;
  listPromise = getJson('/api/jobs').then((d) => {
    listCache = { jobs: d.jobs || [], at: Date.now() };
    for (const j of listCache.jobs) detailCache.set(j.slug, j);
    return listCache.jobs;
  }).finally(() => { listPromise = null; });
  return listPromise;
}

export async function fetchJob(slug) {
  if (detailCache.has(slug)) return detailCache.get(slug);
  const d = await getJson(`/api/jobs/${encodeURIComponent(slug)}`);
  if (d.notFound) return null;
  detailCache.set(slug, d.job);
  return d.job;
}

/** All live openings. { jobs, loading, error, reload } */
export function useOpenJobs() {
  const [state, setState] = useState(() => ({ jobs: listCache?.jobs || [], loading: !listCache, error: null }));
  const load = useCallback((fresh) => fetchOpenJobs({ fresh }).then(
    (jobs) => setState({ jobs, loading: false, error: null }),
    (error) => setState((s) => ({ ...s, loading: false, error })),
  ), []);
  useEffect(() => { load(false); }, [load]);
  const reload = () => { setState((s) => ({ ...s, loading: true, error: null })); load(true); };
  return { ...state, reload };
}

/** One opening by slug. job === null means not found. */
export function useJob(slug) {
  const [state, setState] = useState(() => ({ job: detailCache.get(slug), loading: !detailCache.has(slug), error: null, slug }));
  if (state.slug !== slug) setState({ job: detailCache.get(slug), loading: !detailCache.has(slug), error: null, slug });
  useEffect(() => {
    let live = true;
    fetchJob(slug).then(
      (job) => live && setState({ job, loading: false, error: null, slug }),
      (error) => live && setState((s) => ({ ...s, loading: false, error })),
    );
    return () => { live = false; };
  }, [slug]);
  return state;
}

// ---------- Saved jobs (this browser only) ----------
const KEY = 'kolmag.savedJobs';
const listeners = new Set();
let savedSnapshot = null;
function readSaved() {
  if (savedSnapshot) return savedSnapshot;
  try { savedSnapshot = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { savedSnapshot = []; }
  if (!Array.isArray(savedSnapshot)) savedSnapshot = [];
  return savedSnapshot;
}
function writeSaved(list) {
  savedSnapshot = list;
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* storage unavailable */ }
  listeners.forEach((l) => l());
}
export function useSavedJobs() {
  const saved = useSyncExternalStore((cb) => { listeners.add(cb); return () => listeners.delete(cb); }, readSaved, () => []);
  const toggle = (slug) => writeSaved(saved.includes(slug) ? saved.filter((s) => s !== slug) : [...saved, slug]);
  return { saved, isSaved: (slug) => saved.includes(slug), toggle };
}

// ---------- formatting ----------
export function postedAgo(date, now = new Date()) {
  if (!date) return '';
  const days = Math.floor((now - new Date(`${date}T00:00:00+05:30`)) / 86400000);
  if (days <= 0) return 'Today';
  if (days === 1) return '1 day ago';
  if (days < 30) return `${days} days ago`;
  const m = Math.floor(days / 30);
  return m === 1 ? '1 month ago' : `${m} months ago`;
}
export const isNew = (date, now = new Date()) => date && (now - new Date(`${date}T00:00:00+05:30`)) / 86400000 < 3;
export const expLabel = (j) => (j.maxExperience != null && j.maxExperience !== j.minExperience ? `${j.minExperience}–${j.maxExperience} yrs` : `${j.minExperience ?? 0}+ yrs`);
export const salaryLabel = (j) => {
  if (j.salaryMinLpa == null && j.salaryMaxLpa == null) return null;
  if (j.salaryMinLpa != null && j.salaryMaxLpa != null) return `₹${j.salaryMinLpa}–${j.salaryMaxLpa} LPA`;
  return `₹${j.salaryMinLpa ?? j.salaryMaxLpa} LPA`;
};
export const initials = (s = '') => s.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || 'K';
