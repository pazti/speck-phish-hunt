"use strict";
const crypto = require("node:crypto");

function clean(value, max) { return String(value || "").trim().slice(0, max); }
function id(prefix) { return prefix + "-" + Date.now().toString(36) + "-" + crypto.randomBytes(4).toString("hex"); }
function hashToken(token) { return crypto.createHash("sha256").update(token).digest("hex"); }

function accessFlags(person) {
  const flags = [];
  const systems = Array.isArray(person.systems) ? person.systems : [];
  if (person.status === "left" && systems.length) flags.push("Left the company but still has access");
  if (person.sharedPassword) flags.push("Uses a shared password");
  if (Number(person.lastActiveDays) > 60 && systems.length) flags.push("Dormant account with live access");
  if (/junior|support|intern/i.test(person.role || "") && systems.some((s) => /bank|vault/i.test(s))) flags.push("Sensitive access beyond role");
  if (systems.length >= 4 && !/founder|owner/i.test(person.role || "")) flags.push("Broad access across many systems");
  return flags;
}

function publicVault(row) {
  const { tokenHash, ...rest } = row;
  return { ...rest, expired: Date.parse(row.expiresAt) < Date.now() };
}

async function deskState(db) {
  const [vault, access, incidents] = await Promise.all([
    db.deskRecords("vault"), db.deskRecords("access"), db.deskRecords("incidents")
  ]);
  const staff = access.map((p) => ({ ...p, flags: accessFlags(p) }));
  const sortedIncidents = incidents.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  return {
    vault: vault.map(publicVault).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))),
    access: staff,
    incidents: sortedIncidents,
    summary: {
      vaultActive: vault.filter((v) => !v.revoked && Date.parse(v.expiresAt) > Date.now()).length,
      accessRisks: staff.reduce((n, p) => n + p.flags.length, 0),
      peopleAtRisk: staff.filter((p) => p.flags.length).length,
      openIncidents: incidents.filter((i) => i.status !== "Resolved").length,
      highIncidents: incidents.filter((i) => i.severity === "High" && i.status !== "Resolved").length
    }
  };
}

async function createVault(db, body) {
  const client = clean(body.client, 80), title = clean(body.title, 120);
  if (!client || !title) throw Object.assign(new Error("Client and document title are required."), { status: 400 });
  const days = Math.min(30, Math.max(1, Number(body.expiresDays) || 7));
  const token = crypto.randomBytes(24).toString("base64url");
  const row = {
    id: id("vault"), client, title,
    classification: ["Internal", "Confidential", "Restricted"].includes(body.classification) ? body.classification : "Confidential",
    owner: clean(body.owner, 60) || "Team",
    note: clean(body.note, 500),
    views: 0, revoked: false, sample: false,
    tokenHash: hashToken(token),
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + days * 86400000).toISOString(),
    viewLog: []
  };
  await db.writeRecord("vault", row, false);
  return { record: publicVault(row), sharePath: "/vault/" + token };
}

async function openVault(db, token) {
  const rows = await db.deskRecords("vault");
  const row = rows.find((r) => r.tokenHash && r.tokenHash === hashToken(token));
  if (!row) throw Object.assign(new Error("This vault link does not exist."), { status: 404 });
  if (row.revoked) throw Object.assign(new Error("This vault link was revoked by the owner."), { status: 410 });
  if (Date.parse(row.expiresAt) < Date.now()) throw Object.assign(new Error("This vault link has expired."), { status: 410 });
  row.views = Number(row.views || 0) + 1;
  row.viewLog = [...(row.viewLog || []), { at: new Date().toISOString(), note: "Opened through share link" }].slice(-50);
  await db.writeRecord("vault", row, true);
  return publicVault(row);
}

async function revokeVault(db, body) {
  const rows = await db.deskRecords("vault");
  const row = rows.find((r) => r.id === body.id);
  if (!row) throw Object.assign(new Error("Vault record not found."), { status: 404 });
  row.revoked = true;
  row.viewLog = [...(row.viewLog || []), { at: new Date().toISOString(), note: "Link revoked by owner" }];
  await db.writeRecord("vault", row, true);
  return publicVault(row);
}

async function createAccess(db, body) {
  const name = clean(body.name, 80);
  if (!name) throw Object.assign(new Error("Name is required."), { status: 400 });
  const allowed = ["Email", "Banking", "Cloud", "Client vault", "Payroll", "Social accounts"];
  const systems = (Array.isArray(body.systems) ? body.systems : []).filter((s) => allowed.includes(s));
  const row = {
    id: id("access"), name, role: clean(body.role, 60) || "Staff", systems,
    status: body.status === "left" ? "left" : "active",
    lastActiveDays: Math.max(0, Number(body.lastActiveDays) || 0),
    sharedPassword: Boolean(body.sharedPassword), sample: false
  };
  await db.writeRecord("access", row, false);
  return { ...row, flags: accessFlags(row) };
}

async function removeAccess(db, body) {
  const rows = await db.deskRecords("access");
  const row = rows.find((r) => r.id === body.id);
  if (!row) throw Object.assign(new Error("Person not found."), { status: 404 });
  row.systems = []; row.sharedPassword = false; row.status = "left";
  await db.writeRecord("access", row, true);
  return { ...row, flags: accessFlags(row) };
}

async function createIncident(db, body) {
  const title = clean(body.title, 160);
  if (!title) throw Object.assign(new Error("Incident title is required."), { status: 400 });
  const row = {
    id: id("incident"), title,
    severity: ["Low", "Medium", "High"].includes(body.severity) ? body.severity : "Medium",
    status: "Open", reporter: clean(body.reporter, 60) || "Team", sample: false,
    createdAt: new Date().toISOString(),
    timeline: [{ at: new Date().toISOString(), note: clean(body.detail, 600) || "Incident opened." }]
  };
  await db.writeRecord("incidents", row, false);
  return row;
}

async function updateIncident(db, body) {
  const rows = await db.deskRecords("incidents");
  const row = rows.find((r) => r.id === body.id);
  if (!row) throw Object.assign(new Error("Incident not found."), { status: 404 });
  if (["Open", "Investigating", "Contained", "Resolved"].includes(body.status)) row.status = body.status;
  const note = clean(body.note, 600);
  if (note) row.timeline = [...(row.timeline || []), { at: new Date().toISOString(), note }];
  await db.writeRecord("incidents", row, true);
  return row;
}

module.exports = { accessFlags, deskState, createVault, openVault, revokeVault, createAccess, removeAccess, createIncident, updateIncident };
