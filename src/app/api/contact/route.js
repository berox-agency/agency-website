import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

const RESEND_URL = "https://api.resend.com/emails";
const MAX_BODY = 12000;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

const FIELD_LIMITS = {
  fullName: 80,
  company: 120,
  phone: 30,
  email: 120,
  projectType: 120,
  budget: 120,
  source: 120,
  details: 1500,
  method: 120,
  day: 120,
  time: 40,
};

const SUBJECTS = {
  message: "New project inquiry",
  call: "New call booking",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^[+()\d\s.-]{6,30}$/;

const hits = new Map();

function reply(status, body) {
  return Response.json(body, {
    status: status,
    headers: { "Cache-Control": "no-store" },
  });
}

function clientIp(request) {
  const netlify = request.headers.get("x-nf-client-connection-ip");

  if (netlify) {
    return netlify;
  }

  const forwarded = request.headers.get("x-forwarded-for");

  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  return "unknown";
}

function limited(ip) {
  const now = Date.now();
  const recent = [];
  const old = hits.get(ip) || [];

  for (let i = 0; i < old.length; i++) {
    if (now - old[i] < WINDOW_MS) {
      recent.push(old[i]);
    }
  }

  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(ip, recent);
    return true;
  }

  recent.push(now);
  hits.set(ip, recent);

  if (hits.size > 500) {
    const keys = Array.from(hits.keys());

    for (let i = 0; i < keys.length; i++) {
      const list = hits.get(keys[i]);

      if (list.length === 0 || now - list[list.length - 1] >= WINDOW_MS) {
        hits.delete(keys[i]);
      }
    }
  }

  return false;
}

function sameOrigin(request) {
  const site = request.headers.get("sec-fetch-site");

  if (site) {
    return site === "same-origin";
  }

  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");

  if (!origin || !host) {
    return false;
  }

  try {
    return new URL(origin).host === host;
  } catch (error) {
    return false;
  }
}

function clean(value) {
  return String(value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

function oneLine(value) {
  return clean(value).replace(/\s+/g, " ");
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendEmail(apiKey, message) {
  try {
    const response = await fetch(RESEND_URL, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      console.error("contact: Resend rejected the email", response.status, await response.text());
    }

    return response.ok;
  } catch (error) {
    console.error("contact: could not reach Resend");
    return false;
  }
}

function readEntries(raw) {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 12) {
    return null;
  }

  const entries = [];
  const seen = {};

  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];

    if (!item || typeof item.name !== "string" || typeof item.value !== "string") {
      return null;
    }

    const limit = FIELD_LIMITS[item.name];

    if (!limit || seen[item.name]) {
      return null;
    }

    const value = item.name === "details" ? clean(item.value) : oneLine(item.value);
    const label = typeof item.label === "string" ? oneLine(item.label).slice(0, 80) : item.name;

    if (value === "" || value.length > limit) {
      return null;
    }

    seen[item.name] = true;
    entries.push({ name: item.name, label: label || item.name, value: value });
  }

  return entries;
}

function entryValue(entries, name) {
  for (let i = 0; i < entries.length; i++) {
    if (entries[i].name === name) {
      return entries[i].value;
    }
  }

  return "";
}

function buildEmail(mode, entries, suspect) {
  const fullName = entryValue(entries, "fullName");
  const subject = oneLine(
    (suspect ? "[POSSIBLE SPAM] " : "") +
      "[Berox website] " +
      SUBJECTS[mode] +
      (fullName ? " - " + fullName : ""),
  ).slice(0, 170);
  const lines = [];
  const rows = [];

  for (let i = 0; i < entries.length; i++) {
    lines.push(entries[i].label + ": " + entries[i].value);
    rows.push(
      "<tr><td style=\"padding:6px 14px 6px 0;vertical-align:top;font-weight:600;white-space:nowrap\">" +
        escapeHtml(entries[i].label) +
        "</td><td style=\"padding:6px 0;white-space:pre-wrap\">" +
        escapeHtml(entries[i].value) +
        "</td></tr>",
    );
  }

  const html =
    "<div style=\"font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#111\">" +
    "<h2 style=\"margin:0 0 12px\">" +
    escapeHtml(SUBJECTS[mode]) +
    "</h2><table style=\"border-collapse:collapse\">" +
    rows.join("") +
    "</table></div>";

  return { subject: subject, text: lines.join("\n"), html: html };
}

export async function POST(request) {
  const apiKey = process.env.RESEND_API_KEY;

  if (!apiKey) {
    return reply(500, { ok: false });
  }

  if (!sameOrigin(request)) {
    return reply(403, { ok: false });
  }

  const type = request.headers.get("content-type") || "";

  if (type.indexOf("application/json") === -1) {
    return reply(415, { ok: false });
  }

  if (limited(clientIp(request))) {
    return reply(429, { ok: false });
  }

  const declared = Number(request.headers.get("content-length"));

  if (declared > MAX_BODY) {
    return reply(413, { ok: false });
  }

  const raw = await request.text();

  if (raw.length > MAX_BODY) {
    return reply(413, { ok: false });
  }

  let body = null;

  try {
    body = JSON.parse(raw);
  } catch (error) {
    return reply(400, { ok: false });
  }

  if (!body || typeof body !== "object" || !SUBJECTS[body.mode]) {
    return reply(400, { ok: false });
  }

  const entries = readEntries(body.entries);

  if (!entries) {
    return reply(400, { ok: false });
  }

  const fullName = entryValue(entries, "fullName");
  const phone = entryValue(entries, "phone");
  const email = entryValue(entries, "email");

  if (fullName === "" || phone === "" || !PHONE_PATTERN.test(phone)) {
    return reply(400, { ok: false });
  }

  if (email !== "" && !EMAIL_PATTERN.test(email)) {
    return reply(400, { ok: false });
  }

  const built = buildEmail(body.mode, entries, body.suspect === true);
  const message = {
    from: process.env.CONTACT_FROM || "Berox Website <onboarding@resend.dev>",
    to: [process.env.CONTACT_TO || siteConfig.email],
    subject: built.subject,
    text: built.text,
    html: built.html,
  };

  if (email !== "") {
    message.reply_to = email;
  }

  const sent = await sendEmail(apiKey, message);

  if (!sent) {
    return reply(502, { ok: false });
  }

  return reply(200, { ok: true });
}
