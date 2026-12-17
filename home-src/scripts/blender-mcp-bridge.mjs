#!/usr/bin/env node
/**
 * Blender MCP Bridge CLI (`blender-mcp-bridge.mjs`)
 *
 * Lightweight zero-dependency Node CLI connecting the Kyoto Sanctuary pipeline
 * to either a live `uvx mcp-for-blender` (`127.0.0.1:9876`) session OR local
 * headless `/opt/homebrew/bin/blender` as an automatic fallback.
 *
 * Flags:
 *   --status                   Check live MCP socket (127.0.0.1:9876), uvx, & headless Blender
 *   --audit-mesh               Audit AI/sculpted meshes for Pitfall #3 hygiene issues
 *   --sync-cameras             Bidirectional sync of Cam_Story_* / Cam_Target_* / POI_*
 *   --preview-chapter <index>  Snap active Blender camera to Cam_Story_{index:02d}
 *   --fast-export              Export fast Meshopt dev GLB (< 5s, skips 2K lightmap bake)
 *   --print-mcp-config         Print exact `uvx mcp-for-blender` client & addon setup guide
 */

import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const HOME_SRC_DIR = path.resolve(SCRIPT_DIR, '..');
const REPO_ROOT = path.resolve(HOME_SRC_DIR, '..');
const BLENDER_DIR = path.join(HOME_SRC_DIR, 'blender');

const DEFAULT_ART_MANIFEST = path.join(BLENDER_DIR, 'art_manifest.json');
const DEFAULT_LIVE_SYNC_PY = path.join(BLENDER_DIR, 'mcp_live_sync.py');
const DEFAULT_BLEND_FILE = path.join(BLENDER_DIR, 'japan_sanctuary.blend');
const DEFAULT_CAMERAS_MANIFEST = path.join(BLENDER_DIR, 'cameras_pois_manifest.json');
const DEFAULT_DEV_GLB = path.join(BLENDER_DIR, 'renders_tmp', 'japan_sanctuary_dev.glb');

const HOMEBREW_BLENDER = '/opt/homebrew/bin/blender';
const APP_BLENDER = '/Applications/Blender.app/Contents/MacOS/Blender';
const JSON_MARKER = '__MCP_LIVE_SYNC_JSON__:';
const JSON_END_MARKER = '__MCP_LIVE_SYNC_END__';

function loadArtManifest() {
  if (!fs.existsSync(DEFAULT_ART_MANIFEST)) return {};
  try {
    return JSON.parse(fs.readFileSync(DEFAULT_ART_MANIFEST, 'utf8'));
  } catch {
    return {};
  }
}

function resolveHomeSrcPath(relOrAbs, fallback) {
  if (!relOrAbs) return fallback;
  if (path.isAbsolute(relOrAbs)) return relOrAbs;
  return path.resolve(HOME_SRC_DIR, relOrAbs.replace(/^home-src[\\/]/, ''));
}

function getDefaults() {
  const manifest = loadArtManifest();
  const bridge = manifest.mcpBridge || {};
  const pipeline = manifest.pipeline || {};
  return {
    host: process.env.BLENDER_MCP_HOST || bridge.host || '127.0.0.1',
    port: Number(process.env.BLENDER_MCP_PORT || bridge.port || 9876),
    blenderFallback: bridge.headlessBlenderFallback || HOMEBREW_BLENDER,
    appBlender: pipeline.blenderBinary || APP_BLENDER,
    blendFile: resolveHomeSrcPath(bridge.blendFile, DEFAULT_BLEND_FILE),
    liveSyncPy: resolveHomeSrcPath(bridge.liveSyncScript, DEFAULT_LIVE_SYNC_PY),
    camerasManifest: resolveHomeSrcPath(bridge.camerasPoisManifest, DEFAULT_CAMERAS_MANIFEST),
    devGlb: resolveHomeSrcPath(bridge.fastDevGlbPath, DEFAULT_DEV_GLB),
    maxTrisDefault: Number(bridge.aiMeshHygiene?.maxTrisDefault || 12000),
  };
}

function printHelp() {
  console.log(`Usage: node home-src/scripts/blender-mcp-bridge.mjs [mode] [options]

Modes:
  --status                   Check live mcp-for-blender (127.0.0.1:9876) & headless Blender
  --audit-mesh               Run Pitfall #3 AI/sculpted mesh hygiene audit
  --sync-cameras             Sync Cam_Story_* / Cam_Target_* / POI_* <-> cameras_pois_manifest.json
  --preview-chapter <index>  Snap Blender viewport/render camera to Cam_Story_{index:02d}
  --fast-export              Export quick Meshopt dev GLB (< 5s, no 2K lightmap re-bake)
  --print-mcp-config         Print exact \`uvx mcp-for-blender\` JSON config & setup guide

Options:
  --host <addr>              MCP socket host (default: 127.0.0.1)
  --port <num>               MCP socket port (default: 9876)
  --blender <path>           Override local Blender binary path
  --blend <path>             Override .blend file for headless fallback
  --headless                 Force local headless Blender even if MCP socket is live
  --no-fallback              Fail instead of falling back to headless Blender
  --target <name>            Specific object name for --audit-mesh (default: all meshes)
  --max-tris <n>             Triangle budget threshold for --audit-mesh (default: 12000)
  --repair                   Run bmesh auto-repair during --audit-mesh
  --verbose                  Include per-mesh pass records in --audit-mesh output
  --manifest <path>          Override cameras_pois_manifest.json path
  --direction <dir>          Sync direction: scene_to_manifest | manifest_to_scene
  --render-out <png>         Optional look-dev PNG output path for --preview-chapter
  --out <glb>                Output path for --fast-export
  --no-meshopt               Disable Meshopt compression on --fast-export
  --save-blend               Save .blend after --repair or manifest_to_scene
  --json                     Print machine-readable JSON output
  -h, --help                 Show this help message`);
}

function parseArgs(argv, defaults) {
  const opts = {
    mode: null,
    host: defaults.host,
    port: defaults.port,
    blender: null,
    blend: defaults.blendFile,
    headless: false,
    noFallback: false,
    target: null,
    maxTris: defaults.maxTrisDefault,
    repair: false,
    verbose: false,
    manifest: defaults.camerasManifest,
    direction: 'scene_to_manifest',
    chapterIndex: null,
    renderOut: null,
    out: defaults.devGlb,
    noMeshopt: false,
    saveBlend: false,
    json: false,
  };

  const setMode = (next) => {
    if (opts.mode && opts.mode !== next) {
      throw new Error(`Specify one primary mode at a time (got --${opts.mode} and --${next})`);
    }
    opts.mode = next;
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const nextVal = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`Missing value after ${arg}`);
      return v;
    };

    if (arg === '-h' || arg === '--help') {
      printHelp();
      process.exit(0);
    } else if (arg === '--status') {
      setMode('status');
    } else if (arg === '--audit-mesh') {
      setMode('audit-mesh');
    } else if (arg === '--sync-cameras') {
      setMode('sync-cameras');
    } else if (arg === '--fast-export') {
      setMode('fast-export');
    } else if (arg === '--print-mcp-config') {
      setMode('print-mcp-config');
    } else if (arg === '--preview-chapter') {
      setMode('preview-chapter');
      opts.chapterIndex = Number(nextVal());
      if (!Number.isInteger(opts.chapterIndex) || opts.chapterIndex < 0) {
        throw new Error('--preview-chapter requires a non-negative integer index');
      }
    } else if (arg.startsWith('--preview-chapter=')) {
      setMode('preview-chapter');
      opts.chapterIndex = Number(arg.slice('--preview-chapter='.length));
      if (!Number.isInteger(opts.chapterIndex) || opts.chapterIndex < 0) {
        throw new Error('--preview-chapter requires a non-negative integer index');
      }
    } else if (arg === '--host') {
      opts.host = nextVal();
    } else if (arg === '--port') {
      opts.port = Number(nextVal());
    } else if (arg === '--blender') {
      opts.blender = path.resolve(nextVal());
    } else if (arg === '--blend') {
      opts.blend = path.resolve(nextVal());
    } else if (arg === '--headless') {
      opts.headless = true;
    } else if (arg === '--no-fallback') {
      opts.noFallback = true;
    } else if (arg === '--target') {
      opts.target = nextVal();
    } else if (arg === '--max-tris') {
      opts.maxTris = Number(nextVal());
    } else if (arg === '--repair') {
      opts.repair = true;
    } else if (arg === '--verbose') {
      opts.verbose = true;
    } else if (arg === '--manifest') {
      opts.manifest = path.resolve(nextVal());
    } else if (arg === '--direction') {
      opts.direction = nextVal();
    } else if (arg === '--render-out') {
      opts.renderOut = path.resolve(nextVal());
    } else if (arg === '--out') {
      opts.out = path.resolve(nextVal());
    } else if (arg === '--no-meshopt') {
      opts.noMeshopt = true;
    } else if (arg === '--save-blend') {
      opts.saveBlend = true;
    } else if (arg === '--json') {
      opts.json = true;
    } else {
      throw new Error(`Unknown flag: ${arg}`);
    }
  }

  if (!opts.mode) opts.mode = 'status';
  return opts;
}

function resolveCommandInPath(cmd) {
  try {
    const out = execFileSync('which', [cmd], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return out || null;
  } catch {
    return null;
  }
}

function resolveHeadlessBlender(opts, defaults) {
  const candidates = [
    opts.blender,
    defaults.blenderFallback,
    HOMEBREW_BLENDER,
    defaults.appBlender,
    APP_BLENDER,
    resolveCommandInPath('blender'),
  ].filter(Boolean);

  for (const bin of candidates) {
    if (fs.existsSync(bin)) {
      let version = null;
      try {
        const res = spawnSync(bin, ['--version'], { encoding: 'utf8', timeout: 5000 });
        if (res.status === 0 && res.stdout) {
          version = res.stdout.split(/\r?\n/)[0].trim();
        }
      } catch {
        // Ignore version probe errors
      }
      return { found: true, path: bin, version };
    }
  }
  return { found: false, path: null, version: null };
}

function probeMcpSocket(host, port, timeoutMs = 1200) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    let settled = false;
    const finish = (payload) => {
      if (settled) return;
      settled = true;
      resolve(payload);
    };

    const socket = net.createConnection({ host, port });
    let raw = '';
    socket.setTimeout(timeoutMs);

    socket.on('connect', () => {
      socket.write(JSON.stringify({ type: 'get_scene_info', params: {} }));
    });

    socket.on('data', (chunk) => {
      raw += chunk.toString('utf8');
      try {
        const parsed = JSON.parse(raw);
        const latencyMs = Math.round(performance.now() - t0);
        socket.end();
        finish({
          reachable: true,
          host,
          port,
          latencyMs,
          protocolResponse: parsed,
        });
      } catch {
        // Wait for remaining JSON bytes
      }
    });

    socket.on('timeout', () => {
      socket.destroy();
      finish({
        reachable: raw.length > 0,
        host,
        port,
        latencyMs: Math.round(performance.now() - t0),
        reason: raw.length > 0 ? 'Socket connected; response timed out' : `Connection timed out after ${timeoutMs}ms`,
      });
    });

    socket.on('error', (err) => {
      socket.destroy();
      finish({
        reachable: false,
        host,
        port,
        latencyMs: Math.round(performance.now() - t0),
        reason: err.code || err.message,
      });
    });

    socket.on('end', () => {
      if (!settled) {
        let parsed = null;
        try {
          if (raw) parsed = JSON.parse(raw);
        } catch {
          // Non-JSON banner or closed silently
        }
        finish({
          reachable: parsed !== null,
          host,
          port,
          latencyMs: Math.round(performance.now() - t0),
          protocolResponse: parsed,
          reason: parsed ? undefined : 'Closed before returning JSON',
        });
      }
    });
  });
}

function sendMcpExecuteCode(host, port, pythonCode, timeoutMs = 30000) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host, port });
    let raw = '';
    let done = false;
    socket.setTimeout(timeoutMs);

    const finalize = (err, parsed) => {
      if (done) return;
      done = true;
      if (err) reject(err);
      else resolve(parsed);
    };

    socket.on('connect', () => {
      socket.write(JSON.stringify({ type: 'execute_code', params: { code: pythonCode } }));
    });

    socket.on('data', (chunk) => {
      raw += chunk.toString('utf8');
      try {
        const parsed = JSON.parse(raw);
        socket.end();
        finalize(null, parsed);
      } catch {
        // Wait for complete JSON frame
      }
    });

    socket.on('timeout', () => {
      socket.destroy();
      finalize(new Error(`mcp-for-blender (${host}:${port}) timed out after ${timeoutMs}ms`));
    });

    socket.on('error', (err) => {
      socket.destroy();
      finalize(err);
    });

    socket.on('end', () => {
      if (done) return;
      try {
        finalize(null, JSON.parse(raw));
      } catch (err) {
        finalize(new Error(`Invalid JSON from mcp-for-blender: ${err.message}`));
      }
    });
  });
}

function extractBalancedJsonObject(str, startIdx) {
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = startIdx; i < str.length; i++) {
    const ch = str[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) return str.slice(startIdx, i + 1);
    }
  }
  return str.slice(startIdx);
}

function extractMarkedJson(text) {
  if (!text) return null;
  const s = String(text);
  const start = s.lastIndexOf(JSON_MARKER);
  if (start === -1) return null;
  const payloadStart = start + JSON_MARKER.length;
  const end = s.indexOf(JSON_END_MARKER, payloadStart);
  if (end !== -1) {
    return JSON.parse(s.slice(payloadStart, end).trim());
  }
  const braceStart = s.indexOf('{', payloadStart);
  if (braceStart === -1) return null;
  return JSON.parse(extractBalancedJsonObject(s, braceStart));
}

function buildLivePythonSnippet(opts, defaults) {
  const blenderDirLiteral = JSON.stringify(BLENDER_DIR);
  const calls = [];
  if (opts.mode === 'audit-mesh') {
    calls.push(
      `res["auditMesh"] = mcp_live_sync.audit_ai_mesh_hygiene(obj_name_or_all=${JSON.stringify(opts.target)}, max_tris=${Number(opts.maxTris)}, auto_repair=${opts.repair ? 'True' : 'False'}, verbose=${opts.verbose ? 'True' : 'False'})`,
    );
  } else if (opts.mode === 'sync-cameras') {
    calls.push(
      `res["syncCameras"] = mcp_live_sync.sync_cameras_and_pois_from_scene(manifest_path=${JSON.stringify(opts.manifest)}, direction=${JSON.stringify(opts.direction)})`,
    );
  } else if (opts.mode === 'preview-chapter') {
    calls.push(
      `res["previewChapter"] = mcp_live_sync.preview_story_chapter(${Number(opts.chapterIndex)}, manifest_path=${JSON.stringify(opts.manifest)}, render_out=${opts.renderOut ? JSON.stringify(opts.renderOut) : 'None'})`,
    );
  } else if (opts.mode === 'fast-export') {
    calls.push(
      `res["fastExport"] = mcp_live_sync.fast_export_dev_glb(out_path=${JSON.stringify(opts.out)}, meshopt=${opts.noMeshopt ? 'False' : 'True'})`,
    );
  }
  if (opts.saveBlend) {
    calls.push(`import bpy\nif bpy.data.filepath:\n    bpy.ops.wm.save_mainfile()\n    res["savedBlend"] = bpy.data.filepath`);
  }

  return [
    'import importlib, json, sys',
    `if ${blenderDirLiteral} not in sys.path: sys.path.insert(0, ${blenderDirLiteral})`,
    'import mcp_live_sync',
    'mcp_live_sync = importlib.reload(mcp_live_sync)',
    'res = {}',
    ...calls,
    `print("\\n" + ${JSON.stringify(JSON_MARKER)} + json.dumps(res, ensure_ascii=False) + ${JSON.stringify(JSON_END_MARKER)}, flush=True)`,
  ].join('\n');
}

function buildHeadlessSyncArgs(opts) {
  const args = [];
  if (opts.mode === 'audit-mesh') {
    args.push('--audit-mesh', '--max-tris', String(opts.maxTris));
    if (opts.target) args.push('--target', opts.target);
    if (opts.repair) args.push('--repair');
    if (opts.verbose) args.push('--verbose');
  } else if (opts.mode === 'sync-cameras') {
    args.push('--sync-cameras', '--manifest', opts.manifest, '--direction', opts.direction);
  } else if (opts.mode === 'preview-chapter') {
    args.push('--preview-chapter', String(opts.chapterIndex), '--manifest', opts.manifest);
    if (opts.renderOut) args.push('--render-out', opts.renderOut);
  } else if (opts.mode === 'fast-export') {
    args.push('--fast-export', '--out', opts.out);
    if (opts.noMeshopt) args.push('--no-meshopt');
  }
  if (opts.saveBlend) args.push('--save-blend');
  args.push('--json');
  return args;
}

function printMcpConfig(defaults, asJson) {
  const mcpServerConfig = {
    mcpServers: {
      blender: {
        command: 'uvx',
        args: ['mcp-for-blender'],
      },
    },
  };

  if (asJson) {
    console.log(
      JSON.stringify(
        {
          ...mcpServerConfig,
          socket: { host: defaults.host, port: defaults.port },
          liveSyncModule: defaults.liveSyncPy,
          headlessFallback: defaults.blenderFallback,
        },
        null,
        2,
      ),
    );
    return;
  }

  console.log(`=== Blender MCP Setup Guide (uvx mcp-for-blender @ ${defaults.host}:${defaults.port}) ===

1. Client MCP Configuration (Antigravity / Claude Desktop / Cursor):
${JSON.stringify(mcpServerConfig, null, 2)}

2. Blender 5.3 Addon Setup (for live viewport & node inspection):
   - Install \`addon.py\` from https://github.com/ahujasid/blender-mcp in Blender
     (Edit -> Preferences -> Add-ons -> Install from Disk -> enable "Interface: Blender MCP").
   - Open \`${path.relative(REPO_ROOT, defaults.blendFile)}\` in Blender 5.3,
     open the N-panel -> "BlenderMCP" tab -> click "Connect to MCP server" (${defaults.host}:${defaults.port}).

3. Bridge CLI Usage (auto-uses live MCP when running, or falls back to ${HOMEBREW_BLENDER}):
   node home-src/scripts/blender-mcp-bridge.mjs --status
   node home-src/scripts/blender-mcp-bridge.mjs --audit-mesh [--target MyObj --repair]
   node home-src/scripts/blender-mcp-bridge.mjs --sync-cameras
   node home-src/scripts/blender-mcp-bridge.mjs --preview-chapter 0
   node home-src/scripts/blender-mcp-bridge.mjs --fast-export

4. Direct Live MCP Python Call (inside execute_code):
   import sys
   sys.path.insert(0, "${BLENDER_DIR}")
   import mcp_live_sync
   mcp_live_sync.audit_ai_mesh_hygiene("My_AI_Prop", auto_repair=True)
   mcp_live_sync.sync_cameras_and_pois_from_scene()
   mcp_live_sync.preview_story_chapter(0)
   mcp_live_sync.fast_export_dev_glb()
`);
}

async function handleStatus(opts, defaults) {
  const [mcpProbe, blenderInfo] = await Promise.all([
    probeMcpSocket(opts.host, opts.port),
    Promise.resolve(resolveHeadlessBlender(opts, defaults)),
  ]);
  const uvxPath = resolveCommandInPath('uvx');

  const statusPayload = {
    mcpForBlender: mcpProbe,
    uvx: { available: Boolean(uvxPath), path: uvxPath, command: 'uvx mcp-for-blender' },
    headlessBlender: blenderInfo,
    activeBackend: mcpProbe.reachable
      ? 'live-mcp'
      : blenderInfo.found
        ? 'headless-blender-fallback'
        : 'unavailable',
    files: {
      liveSyncScript: { path: defaults.liveSyncPy, exists: fs.existsSync(defaults.liveSyncPy) },
      artManifest: { path: DEFAULT_ART_MANIFEST, exists: fs.existsSync(DEFAULT_ART_MANIFEST) },
      blendFile: { path: opts.blend, exists: fs.existsSync(opts.blend) },
      camerasPoisManifest: { path: opts.manifest, exists: fs.existsSync(opts.manifest) },
    },
  };

  if (opts.json) {
    console.log(JSON.stringify(statusPayload, null, 2));
    return 0;
  }

  console.log('=== Blender MCP Bridge Status ===');
  console.log(
    `MCP Server (${opts.host}:${opts.port}): ${
      mcpProbe.reachable
        ? `LIVE (${mcpProbe.latencyMs}ms)`
        : `NOT RUNNING (${mcpProbe.reason || 'offline'}) -> headless fallback ready`
    }`,
  );
  console.log(`uvx CLI            : ${uvxPath ? uvxPath : 'not found in PATH'}`);
  console.log(
    `Headless Blender   : ${
      blenderInfo.found
        ? `${blenderInfo.path} (${blenderInfo.version || 'unknown version'})`
        : 'NOT FOUND'
    }`,
  );
  console.log(`Active Backend     : ${statusPayload.activeBackend}`);
  console.log(`mcp_live_sync.py   : ${statusPayload.files.liveSyncScript.exists ? 'OK' : 'MISSING'}`);
  console.log(`art_manifest.json  : ${statusPayload.files.artManifest.exists ? 'OK' : 'MISSING'}`);
  console.log(`Scene .blend       : ${statusPayload.files.blendFile.exists ? opts.blend : 'MISSING'}`);
  console.log(
    `Cameras/POIs JSON  : ${
      statusPayload.files.camerasPoisManifest.exists
        ? opts.manifest
        : 'not yet generated (run blender-anchors or --sync-cameras)'
    }`,
  );
  if (!mcpProbe.reachable) {
    console.log('\nTip: Run `--print-mcp-config` for `uvx mcp-for-blender` live setup instructions.');
  }
  return 0;
}

async function runAction(opts, defaults) {
  if (!fs.existsSync(defaults.liveSyncPy)) {
    throw new Error(`Missing Python module: ${defaults.liveSyncPy}`);
  }

  let mcpProbe = { reachable: false, reason: 'skipped (--headless)' };
  if (!opts.headless) {
    mcpProbe = await probeMcpSocket(opts.host, opts.port);
  }

  if (mcpProbe.reachable) {
    const code = buildLivePythonSnippet(opts, defaults);
    const response = await sendMcpExecuteCode(opts.host, opts.port, code);
    if (response?.status === 'error') {
      throw new Error(response.message || 'mcp-for-blender execution failed');
    }
    const textResult =
      typeof response?.result === 'string'
        ? response.result
        : response?.result?.result || JSON.stringify(response);
    const parsed = extractMarkedJson(textResult) ?? response;
    if (opts.json) {
      console.log(JSON.stringify({ backend: 'live-mcp', ...parsed }, null, 2));
    } else {
      console.log(`[bridge] Executed via live mcp-for-blender (${opts.host}:${opts.port})`);
      console.log(JSON.stringify(parsed, null, 2));
    }
    return 0;
  }

  if (opts.noFallback) {
    throw new Error(
      `mcp-for-blender (${opts.host}:${opts.port}) is offline (${mcpProbe.reason}) and --no-fallback was specified.`,
    );
  }

  const blenderInfo = resolveHeadlessBlender(opts, defaults);
  if (!blenderInfo.found) {
    throw new Error('Neither live mcp-for-blender nor local headless Blender binary was found.');
  }
  if (!fs.existsSync(opts.blend)) {
    throw new Error(`Blend file not found for headless execution: ${opts.blend}`);
  }

  const syncArgs = buildHeadlessSyncArgs(opts);
  const blenderArgs = [
    '--background',
    opts.blend,
    '--factory-startup',
    '--python-exit-code',
    '1',
    '--python',
    defaults.liveSyncPy,
    '--',
    ...syncArgs,
  ];

  if (!opts.json) {
    console.log(
      `[bridge] Live MCP offline (${mcpProbe.reason}); falling back to headless Blender: ${blenderInfo.path}`,
    );
  }

  const res = spawnSync(blenderInfo.path, blenderArgs, {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (res.error) throw res.error;
  if (res.status !== 0) {
    const tail = `${res.stdout || ''}\n${res.stderr || ''}`.trim().slice(-2000);
    throw new Error(`Headless Blender exited with code ${res.status}:\n${tail}`);
  }

  const parsed = extractMarkedJson(res.stdout);
  if (opts.json) {
    console.log(JSON.stringify({ backend: 'headless-blender', blender: blenderInfo.path, ...(parsed || {}) }, null, 2));
  } else {
    if (res.stdout) {
      for (const line of res.stdout.split(/\r?\n/)) {
        if (line.startsWith('[mcp_live_sync]')) console.log(line);
      }
    }
    if (parsed) {
      console.log(JSON.stringify(parsed, null, 2));
    }
  }
  return 0;
}

async function main() {
  const defaults = getDefaults();
  const opts = parseArgs(process.argv.slice(2), defaults);

  if (opts.mode === 'print-mcp-config') {
    printMcpConfig(defaults, opts.json);
    return 0;
  }
  if (opts.mode === 'status') {
    return await handleStatus(opts, defaults);
  }
  return await runAction(opts, defaults);
}

main()
  .then((code) => process.exit(code))
  .catch((err) => {
    console.error('[bridge] ERROR:', err.message || err);
    process.exit(1);
  });
