/**
 * POST /api/contact
 * Vercel serverless function: emails both website forms to the site owner through Gmail.
 * Required environment variables: GMAIL_USER, GMAIL_APP_PASSWORD. Optional: CONTACT_TO.
 */
import nodemailer from 'nodemailer';

// Allowed fields per form: [key, label, max length, required]
const FORMS = {
  contact: {
    prefix: '[Portfolio]',
    titleKey: 'subject',
    fields: [
      ['name', 'Name', 100, true],
      ['email', 'Email', 200, true],
      ['subject', 'Subject', 200, true],
      ['message', 'Message', 5000, true],
    ],
  },
  research: {
    prefix: '[Research Idea]',
    titleKey: 'title',
    fields: [
      ['name', 'Name', 100, true],
      ['email', 'Email', 200, true],
      ['title', 'Idea title', 200, true],
      ['area', 'Research area', 100, true],
      ['stage', 'Stage', 100, false],
      ['description', 'Description', 5000, true],
      ['link', 'Link', 500, false],
    ],
  },
};

const EMAIL_PATTERN = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

// Best-effort limit: memory is per warm instance, enough to stop simple floods.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map();

function isRateLimited(ip) {
  const now = Date.now();
  if (hits.size > 1000) hits.clear();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

function isSameSite(req) {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

const oneLine = (value) => value.replace(/[\r\n\t]+/g, ' ').trim();

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }
  if (!isSameSite(req)) {
    return res.status(403).json({ ok: false, error: 'Request blocked.' });
  }

  let body;
  try {
    body = req.body; // Vercel parses JSON lazily and throws on malformed input
  } catch {
    body = null;
  }
  if (!body || typeof body !== 'object' || !Object.hasOwn(FORMS, body.form)) {
    return res.status(400).json({ ok: false, error: 'Invalid request.' });
  }

  // Honeypot: people never see this field, bots fill it in. Pretend it worked.
  if (body.website) return res.status(200).json({ ok: true });

  const form = FORMS[body.form];
  const data = {};
  for (const [key, label, max, required] of form.fields) {
    const value = typeof body[key] === 'string' ? body[key].trim() : '';
    if (required && !value) {
      return res.status(400).json({ ok: false, error: `${label} is required.` });
    }
    if (value.length > max) {
      return res.status(400).json({ ok: false, error: `${label} is too long (maximum ${max} characters).` });
    }
    data[key] = value;
  }
  if (!EMAIL_PATTERN.test(data.email)) {
    return res.status(400).json({ ok: false, error: 'Please enter a valid email address.' });
  }

  const ip = String(req.headers['x-forwarded-for'] || 'unknown').split(',')[0].trim();
  if (isRateLimited(ip)) {
    return res.status(429).json({ ok: false, error: 'Too many messages. Please try again in a few minutes.' });
  }

  const user = process.env.GMAIL_USER;
  const pass = (process.env.GMAIL_APP_PASSWORD || '').replace(/\s/g, '');
  if (!user || !pass) {
    console.error('Contact form: GMAIL_USER or GMAIL_APP_PASSWORD is not set.');
    return res.status(503).json({ ok: false, error: 'The mail service is not configured yet.' });
  }

  const text = form.fields
    .filter(([key]) => data[key])
    .map(([key, label]) => `${label}: ${key === 'message' || key === 'description' ? '\n' : ''}${data[key]}`)
    .join('\n\n');

  try {
    const transport = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 8000,
    });
    await transport.sendMail({
      from: { name: 'Portfolio Website', address: user },
      to: process.env.CONTACT_TO || user,
      replyTo: { name: oneLine(data.name), address: data.email },
      subject: `${form.prefix} ${oneLine(data[form.titleKey])} (from ${oneLine(data.name)})`,
      text,
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Contact form: sending failed:', err.code || '', err.message);
    return res.status(502).json({ ok: false, error: 'The message could not be sent right now.' });
  }
}
