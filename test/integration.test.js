"use strict";

/*
  Full proof run:
  1. A mock mini cloud stands in for api.rizzbase.tech.
  2. The game server seeds scenarios into a real encrypted Rizzbase project.
  3. A perfect game is submitted and the score is saved.
  4. The project file on disk must not contain the player name in plain text.
  5. A fresh server with an empty disk pulls the project from the mock
     cloud and the leaderboard survives, which is the Render restart case.
*/
const assert = require("node:assert");
const fs = require("node:fs");
const http = require("node:http");
const os = require("node:os");
const path = require("node:path");
const { SCENARIOS } = require("../game.js");
const { GameDb } = require("../db.js");
const { createServer } = require("../server.js");

function startMockCloud() {
  const state = { project: null, file: Buffer.alloc(0), pushes: 0 };
  const server = http.createServer((request, response) => {
    if (request.headers["x-api-key"] !== "test-game-key") {
      response.writeHead(401, { "content-type": "application/json" });
      response.end(JSON.stringify({ error: { code: "INVALID_API_KEY", message: "Bad key." } }));
      return;
    }
    const chunks = [];
    request.on("data", (chunk) => chunks.push(chunk));
    request.on("end", () => {
      const body = Buffer.concat(chunks);
      const send = (status, payload, headers = {}) => {
        response.writeHead(status, { "content-type": "application/json", ...headers });
        response.end(JSON.stringify(payload));
      };
      if (request.method === "GET" && request.url === "/projects") {
        send(200, { projects: state.project ? [state.project] : [] });
      } else if (request.method === "POST" && request.url === "/projects") {
        const name = JSON.parse(body.toString("utf8")).name;
        state.project = {
          id: "game-project-1", name, sizeBytes: 0, version: 1,
          createdAt: new Date().toISOString(), updatedAt: new Date().toISOString()
        };
        send(201, { project: state.project });
      } else if (request.method === "GET" && request.url === "/projects/game-project-1/file") {
        if (!state.file.length) {
          send(404, { error: { code: "NOT_FOUND", message: "No file has been pushed for this project yet." } });
          return;
        }
        response.writeHead(200, {
          "content-type": "application/octet-stream",
          "x-project-version": String(state.project.version)
        });
        response.end(state.file);
      } else if (request.method === "PUT" && request.url === "/projects/game-project-1/file") {
        const expected = Number(request.headers["x-expected-version"]);
        if (expected !== state.project.version) {
          send(409, { error: { code: "VERSION_CONFLICT", message: "Stale push." } });
          return;
        }
        state.file = body;
        state.project.version += 1;
        state.project.sizeBytes = body.length;
        state.pushes += 1;
        send(200, { project: state.project });
      } else {
        send(404, { error: { code: "NOT_FOUND", message: "Not found." } });
      }
    });
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve({ server, state, port: server.address().port }));
  });
}

function listen(server) {
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => resolve(server.address().port));
  });
}

async function main() {
  const binaryPath = process.env.RIZZBASE_BINARY ||
    path.join(os.homedir(), "workspace", "rizzbase_tests", "bin", "rizzbase");
  assert.ok(fs.existsSync(binaryPath), "Rizzbase engine binary not found at " + binaryPath);

  const mock = await startMockCloud();
  const cloudOptions = {
    apiKey: "test-game-key",
    baseUrl: "http://127.0.0.1:" + mock.port,
    projectName: "Speck Phish Hunt"
  };
  const dataDir = fs.mkdtempSync(path.join(os.tmpdir(), "speck-phish-"));
  const db = await new GameDb({
    dataDir,
    passphrase: "test passphrase for the game database",
    binaryPath,
    cloudOptions
  }).open();
  const server = await createServer({ db });
  const port = await listen(server);
  const base = "http://127.0.0.1:" + port;

  try {
    const health = await (await fetch(base + "/api/health")).json();
    assert.strictEqual(health.ok, true);
    assert.strictEqual(health.database, "Rizzbase encrypted project");
    assert.strictEqual(health.cloudSync, true);
    assert.ok(health.scenarios >= 200);

    const round = await (await fetch(base + "/api/scenarios")).json();
    assert.strictEqual(round.scenarios.length, 10);
    for (const scenario of round.scenarios) {
      assert.strictEqual(scenario.isScam, undefined, "answer leaked to browser");
      assert.strictEqual(scenario.flags, undefined, "flags leaked to browser");
    }

    const byId = new Map(SCENARIOS.map((s) => [s.id, s]));
    const first = round.scenarios[0];
    const feedbackBody = {
      sessionId: round.sessionId,
      id: first.id,
      verdict: byId.get(first.id).isScam ? "scam" : "safe",
      secondsLeft: 12
    };
    const feedback = await (await fetch(base + "/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(feedbackBody)
    })).json();
    assert.strictEqual(feedback.correct, true);
    assert.ok(feedback.lesson.length > 10);
    const replay = await fetch(base + "/api/feedback", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(feedbackBody)
    });
    assert.strictEqual(replay.status, 409, "feedback replay must be refused");

    const answers = round.scenarios.map((s) => ({
      id: s.id,
      verdict: byId.get(s.id).isScam ? "scam" : "safe",
      secondsLeft: 12
    }));
    const submitted = await (await fetch(base + "/api/submit", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "PaulProof", answers })
    })).json();
    assert.strictEqual(submitted.correct, 10);
    assert.ok(submitted.leaderboard.some((entry) => entry.name === "PaulProof"));
    assert.ok(mock.state.pushes >= 2, "expected seed push and score push");
    assert.ok(mock.state.file.length > 0);

    const projectBytes = fs.readFileSync(path.join(dataDir, "speck_phish_hunt.rizz"));
    assert.ok(!projectBytes.includes(Buffer.from("PaulProof")),
      "player name found in plain text inside the project file");
  } finally {
    server.close();
  }

  const freshDir = fs.mkdtempSync(path.join(os.tmpdir(), "speck-phish-fresh-"));
  const restarted = await new GameDb({
    dataDir: freshDir,
    passphrase: "test passphrase for the game database",
    binaryPath,
    cloudOptions
  }).open();
  const board = await restarted.leaderboard(10);
  assert.ok(board.some((entry) => entry.name === "PaulProof"),
    "leaderboard did not survive a fresh disk pull from the cloud");

  mock.server.close();
  console.log("INTEGRATION TESTS PASSED");
  console.log("cloud pushes:", mock.state.pushes, "| cloud version:", mock.state.project.version,
    "| leaderboard after restart:", board.length, "entry");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
