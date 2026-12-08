"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { GameDb } = require("./db.js");
const { publicScenario, pickScenarios, gradeAnswers } = require("./game.js");

const PORT = Number(process.env.PORT || 3000);
const ROUNDS = 10;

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

  const server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, "http://localhost");

      if (request.method === "GET" && (url.pathname === "/" || url.pathname === "/index.html")) {
        response.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        response.end(fs.readFileSync(indexPath));
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/health") {
        sendJson(response, 200, await db.health());
        return;
      }

      if (request.method === "GET" && url.pathname === "/api/scenarios") {
        const all = await db.scenarios();
        const picked = pickScenarios(all, ROUNDS);
        sendJson(response, 200, {
          rounds: picked.length,
          secondsPerRound: 20,
          scenarios: picked.map(publicScenario)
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
        const answers = Array.isArray(body.answers) ? body.answers.slice(0, ROUNDS) : [];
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
          playedAt: new Date().toISOString()
        };
        await db.saveScore(entry);
        sendJson(response, 200, {
          ...result,
          leaderboard: await db.leaderboard(10)
        });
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
        console.log("Speck Phish Hunt is running on port " + PORT + ".");
      });
    })
    .catch((error) => {
      console.error(error.message || error);
      process.exit(1);
    });
}

module.exports = { createServer };
