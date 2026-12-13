"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { GameDb } = require("./db.js");
const { publicScenario, pickForMode, scoreAnswer, categoryFor, gradeAnswers } = require("./game.js");
const ICONS = require("./icons.js");
const desk = require("./desk.js");

const PORT = Number(process.env.PORT || 3000);
const MAX_ROUNDS = 20;

function sendJson(response, status, payload) {
  const body = JSON.stringify(payload);
  response.writeHead(status, {
    "content-type": "application/json; charset=utf-8",
    "cache-control": "no-store"
  });
  response.end(body);
}

function readJson(request) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    request.on("data", (chunk) => {
      size += chunk.length;
      if (size > 65536) {
        reject(new Error("Request body is too large."));
        request.destroy();
        return;
      }
      chunks.push(chunk);
    });
    request.on("end", () => {
      try {
        resolve(chunks.length ? JSON.parse(Buffer.concat(chunks).toString("utf8")) : {});
      } catch (_) {
        reject(new Error("Request body must be JSON."));
      }
    });
    request.on("error", reject);
  });
}

async function createServer(options = {}) {
  const db = options.db || await new GameDb(options.dbOptions || {}).open();
  const indexPath = path.join(__dirname, "public", "index.html");
  const shieldPath = path.join(__dirname, "public", "shield.html");
  const sessions = new Map();

  function pruneSessions() {
    const cutoff = Date.now() - 30 * 60 * 1000;
    for (const [id, session] of sessions) {
      if (session.createdAt < cutoff) sessions.delete(id);
    }
  }

  const server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://localhost");

      if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/shield" || url.pathname.startsWith("/vault/"))) {
        response.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
        response.end(fs.readFileSync(shieldPath));
        return;
      }
      if (request.method === "GET" && (url.pathname === "/training" || url.pathname === "/index.html")) {
        response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        response.end(fs.readFileSync(indexPath));
        return;
      }

      const staticTypes = {
        "/favicon.svg": "image/svg+xml; charset=utf-8",
        "/logo.svg": "image/svg+xml; charset=utf-8",
        "/icon-192.png": "image/png",
        "/icon-512.png": "image/png",
        "/apple-touch-icon.png": "image/png",
        "/manifest.webmanifest": "application/manifest+json; charset=utf-8"
      };
      if (request.method === "GET" && staticTypes[url.pathname]) {
        response.writeHead(200, {
          "content-type": staticTypes[url.pathname],
          "cache-control": "public, max-age=86400"
        });
        response.end(ICONS[url.pathname]
          ? Buffer.from(ICONS[url.pathname], "base64")
          : fs.readFileSync(path.join(__dirname, "public", url.pathname.slice(1))));
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/health") {
        sendJson(response, 200, await db.health());
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/scenarios") {
        pruneSessions();
        const all = await db.scenarios();
        const mode = ["quick", "deep", "daily", "boss", "drill"].includes(url.searchParams.get("mode"))
          ? url.searchParams.get("mode") : "quick";
        const category = String(url.searchParams.get("category") || "").slice(0, 60);
        const dateKey = new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos" }).format(new Date());
        const { picked, secondsPerRound } = pickForMode(all, mode, category, dateKey);
        const sessionId = crypto.randomUUID();
        sessions.set(sessionId, {
          createdAt: Date.now(),
          ids: new Set(picked.map((s) => s.id)),
          answered: new Set()
        });
        sendJson(response, 200, {
          sessionId,
          mode,
          rounds: picked.length,
          secondsPerRound,
          scenarios: picked.map(publicScenario)
        });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/feedback") {
        const body = await readJson(request);
        const session = sessions.get(String(body.sessionId || ""));
        if (!session || !session.ids.has(body.id)) {
          sendJson(response, 400, { error: "That round is not part of this game." });
          return;
        }
        if (session.answered.has(body.id)) {
          sendJson(response, 409, { error: "That round was already answered." });
          return;
        }
        session.answered.add(body.id);
        const all = await db.scenarios();
        const scenario = all.find((s) => s.id === body.id);
        const scored = scoreAnswer(scenario, body, Number(body.streakBefore) || 0);
        sendJson(response, 200, {
          correct: scored.correct,
          outcome: scored.outcome,
          wasScam: scenario.isScam,
          category: categoryFor(scenario),
          points: scored.points,
          actionBonus: scored.actionBonus,
          markedBonus: scored.markedBonus,
          markedFound: scored.markedFound,
          flags: scenario.flags,
          lesson: scenario.lesson
        });
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/leaderboard") {
        sendJson(response, 200, { leaderboard: await db.leaderboard(10) });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/submit") {
        const body = await readJson(request);
        const name = String(body.name || "Player").trim().slice(0, 32) || "Player";
        const answers = Array.isArray(body.answers) ? body.answers.slice(0, MAX_ROUNDS) : [];
        if (!answers.length) {
          sendJson(response, 400, { error: "Send at least one answer." });
          return;
        }
        const all = await db.scenarios();
        const result = gradeAnswers(all, answers);
        const entry = {
          name,
          score: result.score,
          correct: result.correct,
          total: result.total,
          bestStreak: result.bestStreak,
          grade: result.grade,
          mode: ["quick", "deep", "daily", "boss", "drill"].includes(body.mode) ? body.mode : "quick",
          playedAt: new Date().toISOString()
        };
        await db.saveScore(entry);
        sendJson(response, 200, {
          ...result,
          leaderboard: await db.leaderboard(10)
        });
        return;
      }


      if (request.method === "GET" && url.pathname === "/api/desk") {
        sendJson(response, 200, await desk.deskState(db)); return;
      }
      if (request.method === "GET" && url.pathname.startsWith("/api/vault/")) {
        try { sendJson(response, 200, { record: await desk.openVault(db, decodeURIComponent(url.pathname.slice(11))) }); }
        catch (e) { sendJson(response, e.status || 500, { error: e.message }); }
        return;
      }
      const deskPosts = {
        "/api/desk/vault": desk.createVault,
        "/api/desk/vault/revoke": desk.revokeVault,
        "/api/desk/access": desk.createAccess,
        "/api/desk/access/remove": desk.removeAccess,
        "/api/desk/incidents": desk.createIncident,
        "/api/desk/incidents/update": desk.updateIncident
      };
      if (request.method === "POST" && deskPosts[url.pathname]) {
        try { sendJson(response, 200, await deskPosts[url.pathname](db, await readJson(request))); }
        catch (e) { sendJson(response, e.status || 500, { error: e.message || "Something went wrong." }); }
        return;
      }

      sendJson(response, 404, { error: "Not found." });
    } catch (error) {
      console.error(error);
      sendJson(response, 500, { error: "Something went wrong on the server." });
    }
  });

  server.gameDb = db;
  return server;
}

if (require.main === module) {
  createServer()
    .then((server) => {
      server.listen(PORT, () => {
        console.log("Speck Shield Desk is running on port " + PORT + ".");
      });
    })
    .catch((error) => {
      console.error(error.message || error);
      process.exit(1);
    });
}

module.exports = { createServer };
