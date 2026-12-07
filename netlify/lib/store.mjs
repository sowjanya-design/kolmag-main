// Storage layer.
//
//  Production: MongoDB (set MONGODB_URI, e.g. a MongoDB Atlas connection string).
//    db:          MONGODB_DB (default "kolmag")
//    collections: jobs            — one document per opening, _id = job id
//                 login_attempts  — failed admin logins per IP, auto-deleted by a TTL index
//    indexes:     jobs.slug (unique), jobs.requirementId (unique), jobs.status+datePosted
//
//  Local development without MongoDB: set JOBS_STORE_DIR and a JSON-file store is used instead
//  (`npm run dev` does this automatically when MONGODB_URI is not set).
import { mkdir, readFile, writeFile, rm, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const env = (k) => (typeof Netlify !== 'undefined' ? Netlify.env.get(k) : undefined) ?? process.env[k];

export class StoreError extends Error {
  constructor(message, status = 500, code) { super(message); this.status = status; this.code = code; }
}

// ---------------------------------------------------------------- MongoDB
let mongo = null; // { client, db, ready } — cached across warm invocations

async function mongoDb() {
  const uri = env('MONGODB_URI');
  const name = env('MONGODB_DB') || 'kolmag';
  if (mongo && mongo.uri === uri && mongo.name === name) { await mongo.ready; return mongo.db; }
  const { MongoClient } = await import('mongodb');
  const client = new MongoClient(uri, { maxPoolSize: 5, serverSelectionTimeoutMS: 5000, connectTimeoutMS: 5000, appName: 'kolmag-site' });
  const ready = (async () => {
    await client.connect();
    const db = client.db(name);
    await Promise.all([
      db.collection('jobs').createIndexes([
        { key: { slug: 1 }, name: 'slug_unique', unique: true },
        { key: { requirementId: 1 }, name: 'requirementId_unique', unique: true },
        { key: { status: 1, datePosted: -1 }, name: 'status_datePosted' },
      ]),
      db.collection('login_attempts').createIndex({ expireAt: 1 }, { name: 'ttl', expireAfterSeconds: 0 }),
    ]);
  })();
  mongo = { uri, name, client, db: client.db(name), ready };
  try { await ready; } catch { mongo = null; await client.close().catch(() => {}); throw new StoreError('Database unavailable.', 503, 'DB_DOWN'); }
  return mongo.db;
}

const fromDoc = (d) => { if (!d) return null; const { _id, ...rest } = d; return { id: _id, ...rest }; };

const mongoStore = {
  async allJobs() { return (await (await mongoDb()).collection('jobs').find({}).toArray()).map(fromDoc); },
  async getJob(id) { return fromDoc(await (await mongoDb()).collection('jobs').findOne({ _id: id })); },
  async saveJob(job) {
    const { id, ...rest } = job;
    try {
      await (await mongoDb()).collection('jobs').replaceOne({ _id: id }, rest, { upsert: true });
    } catch (e) {
      if (e?.code === 11000) {
        const field = /requirementId/.test(e.message) ? 'requirementId' : 'slug';
        throw new StoreError(field === 'requirementId' ? `Requirement ID ${job.requirementId} is already used.` : 'Another opening already uses this URL.', 409, `DUP_${field}`);
      }
      throw e;
    }
    return job;
  },
  async deleteJob(id) { await (await mongoDb()).collection('jobs').deleteOne({ _id: id }); },
  async getLogin(ip) { const d = await (await mongoDb()).collection('login_attempts').findOne({ _id: ip }); return d && { fails: d.fails, first: d.first }; },
  async setLogin(ip, rec, ttlMs) {
    await (await mongoDb()).collection('login_attempts').replaceOne({ _id: ip }, { ...rec, expireAt: new Date(rec.first + ttlMs) }, { upsert: true });
  },
  async clearLogin(ip) { await (await mongoDb()).collection('login_attempts').deleteOne({ _id: ip }); },
};

// ---------------------------------------------------------------- JSON files (local dev only)
function fileStore(dir) {
  const path = (col, key) => join(dir, col, encodeURIComponent(key) + '.json');
  const read = async (col, key) => { try { return JSON.parse(await readFile(path(col, key), 'utf8')); } catch { return null; } };
  const write = async (col, key, v) => { await mkdir(join(dir, col), { recursive: true }); await writeFile(path(col, key), JSON.stringify(v, null, 2)); };
  return {
    async allJobs() {
      let names = [];
      try { names = await readdir(join(dir, 'jobs')); } catch { /* none yet */ }
      return (await Promise.all(names.filter((n) => n.endsWith('.json')).map((n) => read('jobs', decodeURIComponent(n.slice(0, -5)))))).filter(Boolean);
    },
    getJob: (id) => read('jobs', id),
    async saveJob(job) {
      // mirror MongoDB's unique indexes so behaviour matches production
      const clash = (await this.allJobs()).find((j) => j.id !== job.id && (j.requirementId === job.requirementId || j.slug === job.slug));
      if (clash) throw new StoreError(clash.requirementId === job.requirementId ? `Requirement ID ${job.requirementId} is already used.` : 'Another opening already uses this URL.', 409, clash.requirementId === job.requirementId ? 'DUP_requirementId' : 'DUP_slug');
      await write('jobs', job.id, job); return job;
    },
    async deleteJob(id) { await rm(path('jobs', id), { force: true }); },
    getLogin: (ip) => read('login_attempts', ip),
    setLogin: (ip, rec) => write('login_attempts', ip, rec),
    async clearLogin(ip) { await rm(path('login_attempts', ip), { force: true }); },
  };
}

// ---------------------------------------------------------------- selection
export function backend() {
  if (env('MONGODB_URI')) return mongoStore;
  if (env('JOBS_STORE_DIR')) return fileStore(env('JOBS_STORE_DIR'));
  throw new StoreError('Database is not configured. Set MONGODB_URI in the hosting environment.', 503, 'DB_UNCONFIGURED');
}
export const backendName = () => (env('MONGODB_URI') ? 'mongodb' : env('JOBS_STORE_DIR') ? 'file' : 'none');

export const allJobs = () => backend().allJobs();
export const getJob = (id) => backend().getJob(id);
export const saveJob = (job) => backend().saveJob(job);
export const deleteJob = (id) => backend().deleteJob(id);
export const getLogin = (ip) => backend().getLogin(ip);
export const setLogin = (ip, rec, ttlMs) => backend().setLogin(ip, rec, ttlMs);
export const clearLogin = (ip) => backend().clearLogin(ip);

/** For tests: close the cached MongoDB connection. */
export async function closeStore() { if (mongo) { await mongo.client.close(); mongo = null; } }
