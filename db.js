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
    this.scenarioCache = null;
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
    for (const name of ["scenarios", "scores", "vault", "access", "incidents"]) {
      const found = existing.find((lobby) => lobby.name === name);
      this.lobbies[name] = found || await this.db.createLobby(name);
    }

    const seeded = await this.db.listYaps(this.lobbies.scenarios.id);
    const seededIds = new Set(seeded.map((yap) => yap.data && yap.data.id));
    const existingScenarioIds = new Set();
    for (const yap of seeded) {
      const data = yap.data || {};
      if (Array.isArray(data.scenarios)) {
        for (const scenario of data.scenarios) existingScenarioIds.add(scenario.id);
      } else if (data.id) {
        existingScenarioIds.add(data.id);
      }
    }
    // Generated families seed as one record each, so growing the bank by
    // hundreds of scenarios stays a fast startup instead of hundreds of
    // separate encrypted writes.
    const seedEntries = [];
    const families = new Map();
    for (const scenario of SCENARIOS) {
      if (existingScenarioIds.has(scenario.id)) continue;
      if (!scenario.family) {
        seedEntries.push({ id: scenario.id, data: scenario, count: 1 });
      } else {
        if (!families.has(scenario.family)) families.set(scenario.family, []);
        families.get(scenario.family).push(scenario);
      }
    }
    for (const [family, scenarios] of families) {
      const id = "bank-" + family;
      if (!seededIds.has(id)) {
        seedEntries.push({ id, data: { id, family, scenarios }, count: scenarios.length });
      }
    }
    if (seedEntries.length) {
      let added = 0;
      for (const entry of seedEntries) {
        await this.db.createYap(this.lobbies.scenarios.id, entry.id, entry.data);
        added += entry.count;
      }
      console.log("Seeded " + added + " new scenarios into Rizzbase. Bank now holds " +
        (existingScenarioIds.size + added) + ".");
      if (this.cloud.enabled) await this.cloud.push(this.projectPath);
    }
    this.pulledAtStart = pulled;
    // Cache the bank in memory. Rounds and feedback then never reopen the
    // encrypted project; Rizzbase is touched only for seeding and scores.
    this.scenarioCache = await this.readScenarios();
    await this.seedDesk();
    return this;
  }

  async readScenarios() {
    const yaps = await this.db.listYaps(this.lobbies.scenarios.id);
    const scenarios = [];
    for (const yap of yaps) {
      const data = yap.data || {};
      if (Array.isArray(data.scenarios)) scenarios.push(...data.scenarios);
      else if (data.id && data.body) scenarios.push(data);
    }
    return scenarios;
  }

  async scenarios() {
    if (!this.scenarioCache) this.scenarioCache = await this.readScenarios();
    return this.scenarioCache;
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
    for (const name of ["scenarios", "scores", "vault", "access", "incidents"]) {
      this.lobbies[name] = existing.find((lobby) => lobby.name === name);
    }
  }

  async seedDesk() {
    const now = Date.now();
    const day = 86400000;
    const seeds = {
      vault: [
        { id:"vault-sample-1", client:"Sample Client Ltd", title:"Q4 payroll summary", classification:"Confidential", owner:"Finance lead", views:3, revoked:false, sample:true, createdAt:new Date(now-2*day).toISOString(), expiresAt:new Date(now+5*day).toISOString(), viewLog:[{at:new Date(now-day).toISOString(), note:"Opened by client finance"}] },
        { id:"vault-sample-2", client:"Sample Retail Group", title:"Supplier bank details pack", classification:"Restricted", owner:"Operations", views:1, revoked:false, sample:true, createdAt:new Date(now-6*day).toISOString(), expiresAt:new Date(now+1*day).toISOString(), viewLog:[{at:new Date(now-2*day).toISOString(), note:"Opened once"}] }
      ],
      access: [
        { id:"access-sample-1", name:"Adaeze O.", role:"Founder", systems:["Email","Banking","Cloud","Client vault"], status:"active", lastActiveDays:0, sharedPassword:false, sample:true },
        { id:"access-sample-2", name:"Former contractor", role:"Contractor", systems:["Email","Cloud","Client vault"], status:"left", lastActiveDays:41, sharedPassword:true, sample:true },
        { id:"access-sample-3", name:"Junior support", role:"Support", systems:["Email","Client vault","Banking"], status:"active", lastActiveDays:2, sharedPassword:true, sample:true },
        { id:"access-sample-4", name:"Ops manager", role:"Operations", systems:["Email","Cloud"], status:"active", lastActiveDays:96, sharedPassword:false, sample:true }
      ],
      incidents: [
        { id:"incident-sample-1", title:"Supplier invoice bank account changed by email", severity:"High", status:"Investigating", reporter:"Finance lead", sample:true, createdAt:new Date(now-1*day).toISOString(), timeline:[{at:new Date(now-1*day).toISOString(), note:"Payment paused. Supplier called on known number."},{at:new Date(now-20*3600000).toISOString(), note:"Real supplier confirmed account never changed."}] },
        { id:"incident-sample-2", title:"Staff mailbox received OTP request", severity:"Medium", status:"Contained", reporter:"Support", sample:true, createdAt:new Date(now-3*day).toISOString(), timeline:[{at:new Date(now-3*day).toISOString(), note:"Password reset and sessions revoked."}] }
      ]
    };
    for (const [kind, rows] of Object.entries(seeds)) {
      const existing = await this.db.listYaps(this.lobbies[kind].id);
      if (!existing.length) {
        for (const row of rows) await this.db.createYap(this.lobbies[kind].id, row.id, row);
      }
    }
  }

  async deskRecords(kind) {
    const yaps = await this.db.listYaps(this.lobbies[kind].id);
    return yaps.map((yap) => yap.data).filter(Boolean);
  }

  writeRecord(kind, entry, update) {
    const job = async () => {
      const apply = async () => {
        if (update) await this.db.updateYap(this.lobbies[kind].id, entry.id, entry);
        else await this.db.createYap(this.lobbies[kind].id, entry.id, entry);
      };
      await apply();
      if (this.cloud.enabled) {
        try { await this.cloud.push(this.projectPath); }
        catch (error) {
          if (error.code !== "VERSION_CONFLICT") throw error;
          await this.cloud.pull(this.projectPath);
          await this.openAgain();
          try { await apply(); } catch (_) { await this.db.updateYap(this.lobbies[kind].id, entry.id, entry); }
          await this.cloud.push(this.projectPath);
        }
      }
      return entry;
    };
    this.writeQueue = this.writeQueue.then(job, job);
    return this.writeQueue;
  }


  async health() {
    const scenarios = await this.scenarios();
    const scores = await this.db.listYaps(this.lobbies.scores.id);
    return {
      ok: true,
      database: "Rizzbase encrypted project",
      projectFile: path.basename(this.projectPath),
      scenarios: scenarios.length,
      scoresSaved: scores.length,
      deskRecords: (await this.deskRecords('vault')).length + (await this.deskRecords('access')).length + (await this.deskRecords('incidents')).length,
      cloudSync: this.cloud.enabled,
      cloudVersion: this.cloud.enabled ? this.cloud.version : null
    };
  }
}

module.exports = { GameDb };
