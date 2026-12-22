import { createHash, randomBytes, scrypt as _scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(_scrypt);
const COOKIE = 'hp_admin';
const DAYS = 14;
const sha = (s) => createHash('sha256').update(s).digest('hex');

export async function hashPassword(pw) {
  const salt = randomBytes(16);
  const key = await scrypt(pw.normalize('NFKC'), salt, 64);
  return `${salt.toString('hex')}:${key.toString('hex')}`;
}
async function checkPassword(pw, stored) {
  const [salt, key] = stored.split(':').map((x) => Buffer.from(x, 'hex'));
  return timingSafeEqual(await scrypt(pw.normalize('NFKC'), salt, 64), key);
}

const readCookie = (req) => {
  const m = (req.headers.cookie || '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  return m ? m.slice(COOKIE.length + 1) : '';
};
const publicUser = (u) => u && { id: u.id, name: u.name, email: u.email };
const cleanEmail = (e) => String(e || '').trim().toLowerCase();

/** The first owner can only be created from this computer, never through the public website. */
const isLocal = (req) => !req.headers['x-forwarded-for'] && !req.headers.forwarded
  && ['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress);

function validate({ name, email, password }) {
  if (!String(name || '').trim()) return 'Enter your name.';
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail(email))) return 'Enter a valid email address.';
  if (String(password || '').length < 10) return 'Use a password with at least 10 characters.';
  return '';
}

export async function createAuth(db) {
  // On a live server the owner comes from environment variables.
  if (!(await db.get('users', [])).length && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD) {
    const bad = validate({ name: 'Owner', email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD });
    if (bad) console.error(`[admin] Owner login was not created: ${bad}`);
    else await db.set('users', [{ id: randomBytes(8).toString('hex'), name: process.env.ADMIN_NAME || 'Owner', email: cleanEmail(process.env.ADMIN_EMAIL), password: await hashPassword(process.env.ADMIN_PASSWORD) }]);
  }
  const dummy = await hashPassword(randomBytes(12).toString('hex'));
  const fails = new Map(); // ip -> { n, until }

  async function startSession(req, res, user) {
    const token = randomBytes(32).toString('hex');
    const now = Date.now();
    const all = (await db.get('sessions', [])).filter((s) => s.expires > now);
    all.push({ token: sha(token), user: user.id, expires: now + DAYS * 864e5 });
    await db.set('sessions', all);
    res.cookie(COOKIE, token, { httpOnly: true, sameSite: 'strict', secure: req.secure, path: '/', maxAge: DAYS * 864e5 });
  }
  async function currentUser(req) {
    const token = readCookie(req);
    if (!token) return null;
    const s = (await db.get('sessions', [])).find((x) => x.token === sha(token) && x.expires > Date.now());
    return s ? (await db.get('users', [])).find((u) => u.id === s.user) || null : null;
  }

  return {
    async require(req, res, next) {
      req.user = await currentUser(req);
      if (!req.user) return res.status(401).json({ error: 'Please sign in again.' });
      next();
    },
    async state(req, res) {
      const users = await db.get('users', []);
      res.json({ user: publicUser(await currentUser(req)), needsSetup: !users.length, canSetup: !users.length && isLocal(req) });
    },
    async setup(req, res) {
      if ((await db.get('users', [])).length) return res.status(409).json({ error: 'The owner login already exists. Sign in instead.' });
      if (!isLocal(req)) return res.status(403).json({ error: 'For safety, the first login can only be created on the computer that runs the website.' });
      const bad = validate(req.body);
      if (bad) return res.status(400).json({ error: bad });
      const user = { id: randomBytes(8).toString('hex'), name: String(req.body.name).trim().slice(0, 60), email: cleanEmail(req.body.email), password: await hashPassword(req.body.password) };
      await db.set('users', [user]);
      await startSession(req, res, user);
      res.json({ user: publicUser(user) });
    },
    async login(req, res) {
      const f = fails.get(req.ip);
      if (f && f.n >= 8 && f.until > Date.now()) return res.status(429).json({ error: 'Too many attempts. Wait 15 minutes, then try again.' });
      const user = (await db.get('users', [])).find((u) => u.email === cleanEmail(req.body.email));
      const ok = await checkPassword(String(req.body.password || ''), user ? user.password : dummy);
      if (!user || !ok) {
        fails.set(req.ip, { n: f && f.until > Date.now() ? f.n + 1 : 1, until: Date.now() + 15 * 6e4 });
        return res.status(401).json({ error: 'That email and password don’t match.' });
      }
      fails.delete(req.ip);
      await startSession(req, res, user);
      res.json({ user: publicUser(user) });
    },
    async logout(req, res) {
      const t = sha(readCookie(req));
      await db.set('sessions', (await db.get('sessions', [])).filter((s) => s.token !== t));
      res.clearCookie(COOKIE, { path: '/' });
      res.json({ ok: true });
    },
    async account(req, res) {
      const users = await db.get('users', []);
      const u = users.find((x) => x.id === req.user.id);
      const { name, email, current, password } = req.body;
      if (!(await checkPassword(String(current || ''), u.password))) return res.status(400).json({ error: 'Your current password is not correct.' });
      const bad = validate({ name, email, password: password || 'unchanged-password' });
      if (bad) return res.status(400).json({ error: bad });
      u.name = String(name).trim().slice(0, 60);
      u.email = cleanEmail(email);
      if (password) {
        u.password = await hashPassword(password);
        const mine = sha(readCookie(req)); // a new password signs out every other device
        await db.set('sessions', (await db.get('sessions', [])).filter((s) => s.user !== u.id || s.token === mine));
      }
      await db.set('users', users);
      res.json({ user: publicUser(u) });
    }
  };
}
