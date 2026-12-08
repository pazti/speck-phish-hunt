"use strict";

/*
  Rizzbase storage for Speck Phish Hunt.
  One encrypted project file holds two lobbies: scenarios and scores.
  On Render the disk is temporary, so when a mini cloud key is present
  the project file is pulled at startup and pushed after each score.
  The separate mini cloud account must hold only this game project.
*/
const fs = require("node:fs");
const path = require("node:path");
const { SCENARIOS } = require("./game.js");
const { CloudSync } = require("./cloud.js");

async function loadSdk() {
  try {
    return require("rizzbase");
  } catch (_) {
    const candidates = [
      process.env.RIZZBASE_SDK_PATH,
      path.join(__dirname, "..", "rizzbase_repo_check", "sdk", "dist", "index.js")
    ].filter(Boolean);
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) return require(candidate);
    }
    throw new Error("The rizzbase package is not installed. Run npm install first.");
  }
}

class GameDb {
  constructor(options = {}) {
    this.dataDir = options.dataDir || process.env.DATA_DIR || path.join(__dirname, "data");
    this.projectPath = options.projectPath || path.join(this.dataDir, "speck_phish_hunt.rizz");
    this.passphrase = options.passphrase || process.env.RIZZBASE_PASSPHRASE || "";
    this.binaryPath = options.binaryPath || process.env.RIZZBASE_BINARY || "";
    this.cloud = options.cloud || new CloudSync(options.cloudOptions || {});
    this.db = null;
    this.lobbies = {};
    this.writeQueue = Promise.resolve();
  }

  async open() {
    if (!this.passphrase) {
      throw new Error("Set RIZZBASE_PASSPHRASE in the environment. It encrypts the game database.");
    }
    fs.mkdirSync(this.dataDir, { recursive: true });

    let pulled = false;
    if (this.cloud.enabled) {
      const result = await this.cloud.pull(this.projectPath);
      pulled = result.pulled;
      console.log("Mini cloud sync on. Project version " + this.cloud.version + ".");
    } else {
      console.log("Mini cloud sync off. Scores will live only on this disk.");
    }

    const { Rizzbase } = await loadSdk();
    const options = this.binaryPath ? { binaryPath: this.binaryPath } : {};
    this.db = new Rizzbase(this.projectPath, this.passphrase, options);
    if (fs.existsSync(this.projectPath) && fs.statSync(this.projectPath).size > 0) {
      await this.db.open();
    } else {
      await this.db.create("Speck Phish Hunt");
    }

    const existing = await this.db.listLobbies();
    for (const name of ["scenarios", "scores"]) {
      const found = existing.find((lobby) => lobby.name === name);
      this.lobbies[name] = found || await this.db.createLobby(name);
    }

    const seeded = await this.db.listYaps(this.lobbies.scenarios.id);
    const seededIds = new Set(seeded.map((yap) => yap.data && yap.data.id));
    const missing = SCENARIOS.filter((scenario) => !seededIds.has(scenario.id));
    if (missing.length) {
      for (const scenario of missing) {
        await this.db.createYap(this.lobbies.scenarios.id, scenario.id, scenario);
      }
      console.log("Seeded " + missing.length + " new scenarios into Rizzbase. Bank now holds " +
        (seeded.length + missing.length) + ".");
      if (this.cloud.enabled) await this.cloud.push(this.projectPath);
    }
    this.pulledAtStart = pulled;
    return this;
  }

  async scenarios() {
    const yaps = await this.db.listYaps(this.lobbies.scenarios.id);
    return yaps.map((yap) => yap.data);
  }

  async leaderboard(limit = 10) {
    const yaps = await this.db.listYaps(this.lobbies.scores.id);
    return yaps
      .map((yap) => yap.data)
      .sort((a, b) => b.score - a.score || String(a.playedAt).localeCompare(String(b.playedAt)))
      .slice(0, limit);
  }

  saveScore(entry) {
    const job = async () => {
      const id = "score-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8);
      await this.db.createYap(this.lobbies.scores.id, id, entry);
      if (this.cloud.enabled) {
        try {
          await this.cloud.push(this.projectPath);
        } catch (error) {
          if (error.code !== "VERSION_CONFLICT") throw error;
          // Someone else pushed first. Pull the fresh file, replay this
          // score onto it, and push again with the fresh version.
          await this.cloud.pull(this.projectPath);
          await this.openAgain();
          await this.db.createYap(this.lobbies.scores.id, id, entry);
          await this.cloud.push(this.projectPath);
        }
      }
      return id;
    };
    this.writeQueue = this.writeQueue.then(job, job);
    return this.writeQueue;
  }

  async openAgain() {
    const { Rizzbase } = await loadSdk();
    const options = this.binaryPath ? { binaryPath: this.binaryPath } : {};
    this.db = new Rizzbase(this.projectPath, this.passphrase, options);
    await this.db.open();
    const existing = await this.db.listLobbies();
    for (const name of ["scenarios", "scores"]) {
      this.lobbies[name] = existing.find((lobby) => lobby.name === name);
    }
  }

  async health() {
    const scenarios = await this.db.listYaps(this.lobbies.scenarios.id);
    const scores = await this.db.listYaps(this.lobbies.scores.id);
    return {
      ok: true,
      database: "Rizzbase encrypted project",
      projectFile: path.basename(this.projectPath),
      scenarios: scenarios.length,
      scoresSaved: scores.length,
      cloudSync: this.cloud.enabled,
      cloudVersion: this.cloud.enabled ? this.cloud.version : null
    };
  }
}

module.exports = { GameDb };
