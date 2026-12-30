#!/usr/bin/env node
import readline from "node:readline";
import {
  analyzeWebsite,
  getDesignSystem,
  generate3dScene,
  upgradeUiChoreography,
  scaffold3dWebsite,
  audit3dPerformance
} from "./generators.mjs";

const TOOLS = [
  {
    name: "analyze_website",
    description:
      "Inspect a basic website directory or HTML snippet to detect framework, sections, and existing motion stack, and return a 3D Upgrade Blueprint.",
    inputSchema: {
      type: "object",
      properties: {
        projectPath: { type: "string", description: "Absolute path to the website project directory." },
        htmlContent: { type: "string", description: "Optional raw HTML string to analyze if no directory is provided." }
      }
    }
  },
  {
    name: "get_design_system",
    description:
      "Retrieve Awwwards-caliber 3D design presets (obsidian-glass, iridescent-studio, editorial-kinetic, cyber-neon, or all) including PBR materials, 3-point lighting rigs, and motion easing curves.",
    inputSchema: {
      type: "object",
      properties: {
        preset: {
          type: "string",
          enum: ["obsidian-glass", "iridescent-studio", "editorial-kinetic", "cyber-neon", "all"],
          description: "Preset name or 'all'."
        }
      }
    }
  },
  {
    name: "generate_3d_scene",
    description:
      "Generate a production-ready Three.js WebGL centerpiece scene with procedural studio PMREM lighting, ACES tone mapping, pointer parallax, scroll choreography, and reduced-motion support.",
    inputSchema: {
      type: "object",
      properties: {
        preset: {
          type: "string",
          enum: ["obsidian-glass", "iridescent-studio", "editorial-kinetic", "cyber-neon"],
          default: "obsidian-glass"
        },
        centerpiece: {
          type: "string",
          enum: ["liquid-glass-blob", "morphing-torus", "floating-crystal-lattice", "particle-constellation"],
          default: "liquid-glass-blob"
        },
        framework: {
          type: "string",
          enum: ["vanilla-esm", "react", "nextjs"],
          default: "vanilla-esm"
        },
        accentColor: { type: "string", description: "Optional hex color override (e.g. #6366f1)." }
      }
    }
  },
  {
    name: "upgrade_ui_choreography",
    description:
      "Generate designer-grade CSS and JS micro-interactions (3D perspective tilt cards with specular glare, magnetic buttons, masked kinetic text reveals).",
    inputSchema: {
      type: "object",
      properties: {
        preset: {
          type: "string",
          enum: ["obsidian-glass", "iridescent-studio", "editorial-kinetic", "cyber-neon"],
          default: "obsidian-glass"
        },
        includeMagneticCursor: { type: "boolean", default: true },
        includeTiltCards: { type: "boolean", default: true },
        includeSplitText: { type: "boolean", default: true }
      }
    }
  },
  {
    name: "scaffold_3d_website",
    description:
      "Transform a basic HTML file into a full 3D animated website (or scaffold a fresh showcase) in outputDir with index.html, styles/web3d.css, scripts/web3d-scene.js, and scripts/web3d-choreography.js.",
    inputSchema: {
      type: "object",
      required: ["outputDir"],
      properties: {
        sourceHtmlPath: { type: "string", description: "Optional path to an existing index.html to upgrade non-destructively." },
        outputDir: { type: "string", description: "Target directory where the 3D website files will be written." },
        preset: {
          type: "string",
          enum: ["obsidian-glass", "iridescent-studio", "editorial-kinetic", "cyber-neon"],
          default: "obsidian-glass"
        },
        centerpiece: {
          type: "string",
          enum: ["liquid-glass-blob", "morphing-torus", "floating-crystal-lattice", "particle-constellation"],
          default: "liquid-glass-blob"
        }
      }
    }
  },
  {
    name: "audit_3d_performance",
    description:
      "Audit a 3D website directory for common performance and accessibility issues (unclamped DPR, missing WebGL disposal, missing prefers-reduced-motion).",
    inputSchema: {
      type: "object",
      required: ["projectPath"],
      properties: {
        projectPath: { type: "string", description: "Path to the 3D website directory to audit." }
      }
    }
  }
];

function send(obj) {
  process.stdout.write(JSON.stringify(obj) + "\n");
}

function handleToolCall(name, args = {}) {
  switch (name) {
    case "analyze_website":
      return analyzeWebsite(args);
    case "get_design_system":
      return getDesignSystem(args);
    case "generate_3d_scene":
      return generate3dScene(args);
    case "upgrade_ui_choreography":
      return upgradeUiChoreography(args);
    case "scaffold_3d_website":
      return scaffold3dWebsite(args);
    case "audit_3d_performance":
      return audit3dPerformance(args);
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

const rl = readline.createInterface({
  input: process.stdin,
  crlfDelay: Infinity
});

rl.on("line", (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;

  let msg;
  try {
    msg = JSON.parse(trimmed);
  } catch (err) {
    send({
      jsonrpc: "2.0",
      id: null,
      error: { code: -32700, message: `Parse error: ${err.message}` }
    });
    return;
  }

  // Notifications have no id and expect no response
  if (msg.id === undefined || msg.id === null) {
    return;
  }

  try {
    if (msg.method === "initialize") {
      send({
        jsonrpc: "2.0",
        id: msg.id,
        result: {
          protocolVersion: "2024-11-05",
          capabilities: { tools: {} },
          serverInfo: { name: "web3d-studio", version: "1.0.0" }
        }
      });
    } else if (msg.method === "ping") {
      send({ jsonrpc: "2.0", id: msg.id, result: {} });
    } else if (msg.method === "tools/list") {
      send({
        jsonrpc: "2.0",
        id: msg.id,
        result: { tools: TOOLS }
      });
    } else if (msg.method === "tools/call") {
      const { name, arguments: args } = msg.params || {};
      const result = handleToolCall(name, args);
      send({
        jsonrpc: "2.0",
        id: msg.id,
        result: {
          content: [
            {
              type: "text",
              text: typeof result === "string" ? result : JSON.stringify(result, null, 2)
            }
          ]
        }
      });
    } else {
      send({
        jsonrpc: "2.0",
        id: msg.id,
        error: { code: -32601, message: `Method not found: ${msg.method}` }
      });
    }
  } catch (err) {
    if (msg.method === "tools/call") {
      send({
        jsonrpc: "2.0",
        id: msg.id,
        result: {
          isError: true,
          content: [{ type: "text", text: err.message }]
        }
      });
    } else {
      send({
        jsonrpc: "2.0",
        id: msg.id,
        error: { code: -32603, message: err.message }
      });
    }
  }
});
