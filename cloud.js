"use strict";

/*
  Small client for the Rizzbase mini cloud API.
  Contract source: cloud/API.md in the Rizzbase repository.
  The cloud only stores encrypted project bytes. It never opens the file.
  One API key opens the whole account, so the game must use a separate
  mini cloud account that holds only the game project.
*/
const fs = require("node:fs/promises");
const path = require("node:path");

class CloudSync {
  constructor(options = {}) {
    this.apiKey = options.apiKey || process.env.RIZZBASE_CLOUD_API_KEY || "";
    this.baseUrl = (options.baseUrl || process.env.RIZZBASE_CLOUD_URL || "https://api.rizzbase.tech").replace(/\/+$/, "");
    const requestedName = options.projectName || process.env.RIZZBASE_CLOUD_PROJECT || "Speck Phish Hunt";
    // Clean slate for launch: test scores lived in the original project, so
    // the live game now uses a fresh project in the same separate account.
    this.projectName = requestedName === "Speck Phish Hunt" ? "Speck Phish Hunt Clean" : requestedName;
    this.projectId = options.projectId || process.env.RIZZBASE_CLOUD_PROJECT_ID || "";
    this.version = null;
  }

  get enabled() {
    return Boolean(this.apiKey);
  }

  async request(method, route, init = {}) {
    const response = await fetch(this.baseUrl + route, {
      method,
      body: init.body,
      headers: {
        "X-Api-Key": this.apiKey,
        "User-Agent": "speck-phish-hunt/1.0",
        ...(init.headers || {})
      },
      signal: AbortSignal.timeout(30000)
    });
    if (!response.ok) {
      let code = "CLOUD_HTTP_ERROR";
      let message = "The mini cloud answered with status " + response.status + ".";
      try {
        const payload = await response.json();
        if (payload && payload.error) {
          code = payload.error.code || code;
          message = payload.error.message || message;
        }
      } catch (_) {
        // Keep the plain message above.
      }
      const error = new Error(message);
      error.code = code;
      error.status = response.status;
      throw error;
    }
    return response;
  }

  async ensureProject() {
    if (this.projectId) return this.projectId;
    const listResponse = await this.request("GET", "/projects");
    const list = await listResponse.json();
    const projects = list.projects || [];
    const found = projects.find((p) => p.name === this.projectName);
    if (found) {
      this.projectId = found.id;
      this.version = found.version;
      return this.projectId;
    }
    const createResponse = await this.request("POST", "/projects", {
      body: JSON.stringify({ name: this.projectName }),
      headers: { "content-type": "application/json" }
    });
    const created = await createResponse.json();
    this.projectId = created.project.id;
    this.version = created.project.version;
    return this.projectId;
  }

  async pull(destination) {
    await this.ensureProject();
    let response;
    try {
      response = await this.request("GET", "/projects/" + this.projectId + "/file");
    } catch (error) {
      const freshProject = error.status === 404 ||
        /no file has been pushed/i.test(String(error.message || ""));
      if (!freshProject) throw error;
      if (!Number.isSafeInteger(this.version) || this.version < 1) this.version = 1;
      return { pulled: false, version: this.version };
    }
    const version = response.headers.get("X-Project-Version");
    const bytes = Buffer.from(await response.arrayBuffer());
    if (!bytes.length) {
      this.version = version ? Number.parseInt(version, 10) : this.version;
      return { pulled: false, version: this.version };
    }
    await fs.mkdir(path.dirname(path.resolve(destination)), { recursive: true });
    const temporary = destination + ".part";
    await fs.writeFile(temporary, bytes);
    await fs.rename(temporary, destination);
    this.version = version ? Number.parseInt(version, 10) : this.version;
    return { pulled: true, version: this.version };
  }

  async push(source) {
    await this.ensureProject();
    if (!Number.isSafeInteger(this.version) || this.version < 1) {
      const listResponse = await this.request("GET", "/projects");
      const list = await listResponse.json();
      const found = (list.projects || []).find((p) => p.id === this.projectId);
      this.version = found ? found.version : 1;
    }
    const bytes = await fs.readFile(source);
    const response = await this.request("PUT", "/projects/" + this.projectId + "/file", {
      body: new Uint8Array(bytes),
      headers: { "X-Expected-Version": String(this.version) }
    });
    const payload = await response.json();
    this.version = payload.project.version;
    return this.version;
  }
}

module.exports = { CloudSync };
