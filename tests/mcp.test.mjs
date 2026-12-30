import { describe, it, after } from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SERVER_PATH = path.resolve(__dirname, "..", "mcp-server", "index.mjs");

class McpStdioClient {
  constructor(serverPath) {
    this.proc = spawn(process.execPath, [serverPath], {
      stdio: ["pipe", "pipe", "pipe"]
    });
    this.nextId = 1;
    this.pending = new Map();
    this.stderrChunks = [];

    this.proc.stderr.on("data", (chunk) => {
      this.stderrChunks.push(chunk.toString("utf8"));
    });

    this.rl = readline.createInterface({ input: this.proc.stdout });
    this.rl.on("line", (line) => {
      if (!line.trim()) return;
      const msg = JSON.parse(line);
      const key = msg.id ?? "__null__";
      const resolver = this.pending.get(key);
      if (resolver) {
        this.pending.delete(key);
        resolver(msg);
      }
    });
  }

  request(method, params) {
    const id = this.nextId++;
    const payload = JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n";
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        reject(new Error(`Timeout waiting for response to ${method} (id=${id})`));
      }, 5000);
      this.pending.set(id, (msg) => {
        clearTimeout(timer);
        resolve(msg);
      });
      this.proc.stdin.write(payload);
    });
  }

  notify(method, params) {
    const payload = JSON.stringify({ jsonrpc: "2.0", method, params }) + "\n";
    this.proc.stdin.write(payload);
  }

  sendRaw(rawLine) {
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.pending.delete("__null__");
        reject(new Error("Timeout waiting for parse error response"));
      }, 5000);
      this.pending.set("__null__", (msg) => {
        clearTimeout(timer);
        resolve(msg);
      });
      this.proc.stdin.write(rawLine + "\n");
    });
  }

  async close() {
    this.rl.close();
    this.proc.stdin.end();
    await new Promise((resolve) => {
      if (this.proc.exitCode !== null) return resolve();
      this.proc.once("exit", resolve);
      setTimeout(() => {
        this.proc.kill();
        resolve();
      }, 1000);
    });
  }
}

describe("Web3D Studio MCP Server (stdio)", () => {
  const client = new McpStdioClient(SERVER_PATH);
  const tempDirs = [];

  after(async () => {
    await client.close();
    for (const dir of tempDirs) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it("initializes cleanly and handles notifications/initialized and ping", async () => {
    const initRes = await client.request("initialize", {
      protocolVersion: "2024-11-05",
      capabilities: {},
      clientInfo: { name: "mcp-test-client", version: "1.0.0" }
    });

    assert.equal(initRes.jsonrpc, "2.0");
    assert.equal(initRes.result.protocolVersion, "2024-11-05");
    assert.equal(initRes.result.serverInfo.name, "web3d-studio");
    assert.ok(initRes.result.capabilities.tools);

    client.notify("notifications/initialized");

    const pingRes = await client.request("ping");
    assert.deepEqual(pingRes.result, {});
  });

  it("discovers all 6 expected tools with valid inputSchemas", async () => {
    const listRes = await client.request("tools/list");
    const tools = listRes.result.tools;
    const names = tools.map((t) => t.name);

    assert.deepEqual(names, [
      "analyze_website",
      "get_design_system",
      "generate_3d_scene",
      "upgrade_ui_choreography",
      "scaffold_3d_website",
      "audit_3d_performance"
    ]);

    for (const tool of tools) {
      assert.equal(typeof tool.description, "string");
      assert.equal(tool.inputSchema.type, "object");
    }
  });

  it("executes analyze_website on HTML content", async () => {
    const res = await client.request("tools/call", {
      name: "analyze_website",
      arguments: {
        htmlContent: "<html><body><header><nav></nav></header><section class='hero'><h1>AI App</h1></section><footer></footer></body></html>"
      }
    });
    assert.ok(!res.result.isError);
    const data = JSON.parse(res.result.content[0].text);
    assert.equal(data.detectedFramework, "vanilla-html");
    assert.ok(data.detectedSections.includes("hero"));
    assert.ok(Array.isArray(data.blueprint));
  });

  it("executes get_design_system for single preset and 'all'", async () => {
    const single = await client.request("tools/call", {
      name: "get_design_system",
      arguments: { preset: "iridescent-studio" }
    });
    const singleData = JSON.parse(single.result.content[0].text);
    assert.equal(singleData.presetKey, "iridescent-studio");
    assert.ok(singleData.material);
    assert.ok(singleData.lighting);

    const all = await client.request("tools/call", {
      name: "get_design_system",
      arguments: { preset: "all" }
    });
    const allData = JSON.parse(all.result.content[0].text);
    assert.ok(allData["obsidian-glass"]);
    assert.ok(allData["cyber-neon"]);
  });

  it("executes generate_3d_scene with reduced-motion and DPR clamping", async () => {
    const res = await client.request("tools/call", {
      name: "generate_3d_scene",
      arguments: {
        preset: "obsidian-glass",
        centerpiece: "morphing-torus",
        framework: "react"
      }
    });
    const data = JSON.parse(res.result.content[0].text);
    assert.equal(data.framework, "react");
    assert.ok(data.code.includes("Math.min(window.devicePixelRatio || 1, 2)"));
    assert.ok(data.code.includes("prefers-reduced-motion"));
    assert.ok(data.code.includes("RoomEnvironment"));
  });

  it("executes upgrade_ui_choreography and respects feature toggles", async () => {
    const res = await client.request("tools/call", {
      name: "upgrade_ui_choreography",
      arguments: {
        preset: "editorial-kinetic",
        includeMagneticCursor: true,
        includeTiltCards: true,
        includeSplitText: false
      }
    });
    const data = JSON.parse(res.result.content[0].text);
    assert.ok(data.css.includes(".w3d-card"));
    assert.ok(data.js.includes("Magnetic Buttons"));
    assert.ok(!data.js.includes("IntersectionObserver Kinetic Reveals"));
  });

  it("scaffolds a 3D website in an isolated temp dir and passes audit_3d_performance", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "web3d-studio-test-"));
    tempDirs.push(tmpDir);

    const srcHtml = path.join(tmpDir, "source.html");
    fs.writeFileSync(srcHtml, "<!doctype html><html><head><title>Basic</title></head><body><h1>Hi</h1></body></html>", "utf8");

    const outDir = path.join(tmpDir, "out");
    const scaffoldRes = await client.request("tools/call", {
      name: "scaffold_3d_website",
      arguments: {
        sourceHtmlPath: srcHtml,
        outputDir: outDir,
        preset: "cyber-neon",
        centerpiece: "floating-crystal-lattice"
      }
    });
    assert.ok(!scaffoldRes.result.isError);
    const scaffoldData = JSON.parse(scaffoldRes.result.content[0].text);
    assert.equal(scaffoldData.status, "scaffolded");
    assert.ok(fs.existsSync(path.join(outDir, "index.html")));
    assert.ok(fs.existsSync(path.join(outDir, "styles", "web3d.css")));
    assert.ok(fs.existsSync(path.join(outDir, "scripts", "web3d-scene.js")));
    assert.ok(fs.existsSync(path.join(outDir, "scripts", "web3d-choreography.js")));

    const auditRes = await client.request("tools/call", {
      name: "audit_3d_performance",
      arguments: { projectPath: outDir }
    });
    const auditData = JSON.parse(auditRes.result.content[0].text);
    assert.equal(auditData.issuesCount, 0);
  });

  it("detects performance issues in audit_3d_performance", async () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "web3d-audit-bad-"));
    tempDirs.push(tmpDir);
    fs.writeFileSync(
      path.join(tmpDir, "bad.js"),
      "const r = new WebGLRenderer(); r.setPixelRatio(window.devicePixelRatio); requestAnimationFrame(() => {});",
      "utf8"
    );

    const auditRes = await client.request("tools/call", {
      name: "audit_3d_performance",
      arguments: { projectPath: tmpDir }
    });
    const auditData = JSON.parse(auditRes.result.content[0].text);
    assert.equal(auditData.issuesCount, 3);
  });

  it("handles invalid tool calls, unknown methods, and malformed JSON cleanly", async () => {
    const unknownTool = await client.request("tools/call", {
      name: "nonexistent_tool",
      arguments: {}
    });
    assert.equal(unknownTool.result.isError, true);

    const missingArg = await client.request("tools/call", {
      name: "scaffold_3d_website",
      arguments: {}
    });
    assert.equal(missingArg.result.isError, true);

    const unknownMethod = await client.request("unknown/method");
    assert.equal(unknownMethod.error.code, -32601);

    const parseErr = await client.sendRaw("{not-valid-json");
    assert.equal(parseErr.error.code, -32700);
  });
});
