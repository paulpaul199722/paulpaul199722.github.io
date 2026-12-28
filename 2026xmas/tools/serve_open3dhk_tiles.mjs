#!/usr/bin/env node
/**
 * Zero-dependency Open3Dhk Cesium 3D Tiles 1.0 HTTP server.
 *
 * Streams `.b3dm` and `tileset.json` entries directly out of verified Open3Dhk
 * STORE-mode (and optional DEFLATE-mode) ZIP / ZIP64 archives without unpacking,
 * dynamically synthesizes a unified master `/tileset.json` covering all ready
 * tiles, and hot-mounts newly completed downloads every 10 seconds with zero
 * downtime.
 *
 * Environment variables:
 *   TILE_DIR            Directory containing Open3Dhk `.zip` and `.ready` files
 *                       (default: /Users/paul/Downloads/open3dhk-cesium)
 *   PORT                Listen port (default: 8788)
 *   HOST                Bind host (default: 127.0.0.1)
 *   RESCAN_INTERVAL_MS  Hot-mount scan interval in ms (default: 10000)
 *   ACCEPT_VALID_ZIPS   Set to "1" (or pass --accept-valid-zips) to also mount
 *                       verified ZIPs without a `.ready` file if untouched >5s
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import zlib from 'node:zlib';

const ATTRIBUTION =
  '© 2026 香港特別行政區政府地政總署 (Lands Department) · Open3Dhk / CSDI';

const EMPTY_HK_SPHERE = [-2418000, 5386000, 2404000, 5000];
const MASTER_ROOT_GEOMETRIC_ERROR = 8000;

const MAX_BUFFER_READ_BYTES = 4 * 1024 * 1024;
const DEFAULT_LRU_MAX_BYTES = 64 * 1024 * 1024;
const GZIP_BINARY_LEVEL = 4;
const GZIP_JSON_LEVEL = 6;
const GZIP_MIN_BINARY_BYTES = 512;
const GZIP_SAVINGS_RATIO = 0.9;

const COMPRESSIBLE_3D_EXTS = new Set(['.b3dm', '.glb', '.cmpt', '.i3dm', '.pnts']);

const SIG_LFH = 0x04034b50;
const SIG_CD = 0x02014b50;
const SIG_EOCD = 0x06054b50;
const SIG_ZIP64_EOCD = 0x06064b50;
const SIG_ZIP64_LOCATOR = 0x07064b50;

const WGS84_A = 6378137.0;
const WGS84_E2 = 0.0066943799901413165;

const MIME_BY_EXT = Object.freeze({
  '.b3dm': 'application/octet-stream',
  '.cmpt': 'application/octet-stream',
  '.i3dm': 'application/octet-stream',
  '.pnts': 'application/octet-stream',
  '.bin': 'application/octet-stream',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ktx2': 'image/ktx2',
});

function getContentType(entryPath) {
  const ext = path.extname(entryPath).toLowerCase();
  return MIME_BY_EXT[ext] || 'application/octet-stream';
}

function isJsonContentType(contentType) {
  return contentType.startsWith('application/json') || contentType.startsWith('model/gltf+json');
}

function isCompressible3DAsset(entryPath) {
  return COMPRESSIBLE_3D_EXTS.has(path.extname(entryPath).toLowerCase());
}

function gzipAsync(buf, options) {
  return new Promise((resolve, reject) => {
    zlib.gzip(buf, options, (err, out) => (err ? reject(err) : resolve(out)));
  });
}

function patchMissingGeometricError(node, fallbackError) {
  if (!node || typeof node !== 'object') return false;
  let patched = false;
  let currentError = fallbackError;
  if (typeof node.geometricError === 'number' && Number.isFinite(node.geometricError)) {
    currentError = node.geometricError;
  } else {
    node.geometricError = currentError;
    patched = true;
  }
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      if (patchMissingGeometricError(child, currentError)) {
        patched = true;
      }
    }
  }
  return patched;
}

function createEntryLruCache(maxBytes) {
  const entries = new Map();
  let totalBytes = 0;
  let hits = 0;
  let misses = 0;

  function calcBytes(item) {
    return (item.rawBuf?.length || 0) + (item.gzBuf?.length || 0);
  }

  function evictToFit(neededBytes) {
    while (totalBytes + neededBytes > maxBytes && entries.size > 0) {
      const oldestKey = entries.keys().next().value;
      const oldestVal = entries.get(oldestKey);
      entries.delete(oldestKey);
      totalBytes -= oldestVal.bytes;
    }
  }

  return {
    get(key) {
      const val = entries.get(key);
      if (!val) {
        misses += 1;
        return undefined;
      }
      entries.delete(key);
      entries.set(key, val);
      hits += 1;
      return val;
    },
    set(key, item) {
      const bytes = calcBytes(item);
      if (entries.has(key)) {
        totalBytes -= entries.get(key).bytes;
        entries.delete(key);
      }
      if (maxBytes <= 0 || bytes > maxBytes) {
        return;
      }
      evictToFit(bytes);
      item.bytes = bytes;
      entries.set(key, item);
      totalBytes += bytes;
    },
    updateBytes(key, item) {
      if (!entries.has(key)) return;
      const prev = entries.get(key);
      totalBytes -= prev.bytes;
      entries.delete(key);
      const nextBytes = calcBytes(item);
      if (maxBytes <= 0 || nextBytes > maxBytes) {
        return;
      }
      evictToFit(nextBytes);
      item.bytes = nextBytes;
      entries.set(key, item);
      totalBytes += nextBytes;
    },
    deleteByPrefix(prefix) {
      for (const [k, val] of [...entries.entries()]) {
        if (k.startsWith(prefix)) {
          entries.delete(k);
          totalBytes -= val.bytes;
        }
      }
    },
    clear() {
      entries.clear();
      totalBytes = 0;
    },
    stats() {
      return {
        entries: entries.size,
        bytes: totalBytes,
        maxBytes,
        hits,
        misses,
      };
    },
  };
}

function acceptsGzip(req) {
  const ae = req.headers['accept-encoding'];
  return typeof ae === 'string' && /\bgzip\b/i.test(ae);
}

function makeEtagFromBuffer(buf) {
  const hash = crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);
  return `"${hash}"`;
}

function matchesIfNoneMatch(headerValue, etag) {
  if (!headerValue || typeof headerValue !== 'string') return false;
  const trimmed = headerValue.trim();
  if (trimmed === '*') return true;
  const normalize = (tag) => tag.trim().replace(/^W\//i, '');
  const target = normalize(etag);
  return trimmed.split(',').some((candidate) => normalize(candidate) === target);
}

async function readExact(fh, buf, length, position) {
  let total = 0;
  while (total < length) {
    const { bytesRead } = await fh.read(buf, total, length - total, position + total);
    if (bytesRead === 0) {
      throw new Error(`Unexpected EOF reading ${length} bytes at offset ${position}`);
    }
    total += bytesRead;
  }
  return buf;
}

/**
 * Parses a ZIP or ZIP64 Central Directory directly from disk without extracting.
 * Validates EOCD, optional ZIP64 EOCD Locator/Record, and all CD headers.
 */
export async function parseZipCentralDirectory(zipPath, knownSize = null) {
  const fh = await fsp.open(zipPath, 'r');
  try {
    const fileSize = knownSize ?? (await fh.stat()).size;
    if (fileSize < 22) {
      throw new Error(`File too small (${fileSize} bytes) to be a valid ZIP`);
    }

    // 1. Locate End of Central Directory (EOCD) record near end of file.
    const maxTail = Math.min(fileSize, 65535 + 22);
    const tailOffset = fileSize - maxTail;
    const tailBuf = Buffer.allocUnsafe(maxTail);
    await readExact(fh, tailBuf, maxTail, tailOffset);

    let eocdRel = -1;
    for (let pos = maxTail - 22; pos >= 0; pos--) {
      if (tailBuf.readUInt32LE(pos) === SIG_EOCD) {
        const commentLen = tailBuf.readUInt16LE(pos + 20);
        if (pos + 22 + commentLen === maxTail) {
          eocdRel = pos;
          break;
        }
      }
    }
    if (eocdRel === -1) {
      throw new Error('ZIP End of Central Directory (EOCD) record not found');
    }

    const eocdFileOffset = tailOffset + eocdRel;
    let diskNum = tailBuf.readUInt16LE(eocdRel + 4);
    let cdStartDisk = tailBuf.readUInt16LE(eocdRel + 6);
    let totalEntries = tailBuf.readUInt16LE(eocdRel + 10);
    let cdSize = tailBuf.readUInt32LE(eocdRel + 12);
    let cdOffset = tailBuf.readUInt32LE(eocdRel + 16);

    // 2. Check for ZIP64 End of Central Directory Locator (20 bytes before EOCD).
    const needsZip64 =
      diskNum === 0xffff ||
      cdStartDisk === 0xffff ||
      totalEntries === 0xffff ||
      cdSize === 0xffffffff ||
      cdOffset === 0xffffffff;

    if (eocdFileOffset >= 20) {
      const locBuf = Buffer.allocUnsafe(20);
      await readExact(fh, locBuf, 20, eocdFileOffset - 20);
      if (locBuf.readUInt32LE(0) === SIG_ZIP64_LOCATOR) {
        const z64EocdOffset = Number(locBuf.readBigUInt64LE(8));
        if (z64EocdOffset < 0 || z64EocdOffset + 56 > fileSize) {
          throw new Error(`Invalid ZIP64 EOCD offset: ${z64EocdOffset}`);
        }
        const z64Buf = Buffer.allocUnsafe(56);
        await readExact(fh, z64Buf, 56, z64EocdOffset);
        if (z64Buf.readUInt32LE(0) !== SIG_ZIP64_EOCD) {
          throw new Error('ZIP64 EOCD signature mismatch');
        }
        const z64DiskNum = z64Buf.readUInt32LE(16);
        const z64CdStartDisk = z64Buf.readUInt32LE(20);
        const z64TotalEntries = Number(z64Buf.readBigUInt64LE(32));
        const z64CdSize = Number(z64Buf.readBigUInt64LE(40));
        const z64CdOffset = Number(z64Buf.readBigUInt64LE(48));

        if (diskNum === 0xffff) diskNum = z64DiskNum;
        if (cdStartDisk === 0xffff) cdStartDisk = z64CdStartDisk;
        if (totalEntries === 0xffff || needsZip64 || z64TotalEntries > totalEntries) {
          totalEntries = z64TotalEntries;
        }
        if (cdSize === 0xffffffff || needsZip64 || z64CdSize > cdSize) {
          cdSize = z64CdSize;
        }
        if (cdOffset === 0xffffffff || needsZip64 || z64CdOffset !== cdOffset) {
          cdOffset = z64CdOffset;
        }
      } else if (needsZip64) {
        throw new Error('ZIP64 markers present in EOCD but ZIP64 Locator missing');
      }
    } else if (needsZip64) {
      throw new Error('ZIP64 markers present in EOCD but file too small for ZIP64 Locator');
    }

    if (diskNum !== 0 || cdStartDisk !== 0) {
      throw new Error(`Multi-disk ZIP archives are not supported (disk=${diskNum})`);
    }
    if (cdOffset < 0 || cdSize < 0 || cdOffset + cdSize > fileSize) {
      throw new Error(
        `Central Directory bounds invalid (offset=${cdOffset}, size=${cdSize}, fileSize=${fileSize})`,
      );
    }

    // 3. Read Central Directory and parse all file entries.
    const cdBuf = Buffer.allocUnsafe(cdSize);
    await readExact(fh, cdBuf, cdSize, cdOffset);

    const entries = new Map();
    let ptr = 0;
    let parsedCount = 0;

    while (ptr < cdSize && parsedCount < totalEntries) {
      if (ptr + 46 > cdSize) {
        throw new Error(`Truncated Central Directory entry at offset ${ptr}`);
      }
      if (cdBuf.readUInt32LE(ptr) !== SIG_CD) {
        throw new Error(`Invalid Central Directory signature at offset ${ptr}`);
      }

      const method = cdBuf.readUInt16LE(ptr + 10);
      const crc32 = cdBuf.readUInt32LE(ptr + 16);
      let compSize = cdBuf.readUInt32LE(ptr + 20);
      let uncompSize = cdBuf.readUInt32LE(ptr + 24);
      const nameLen = cdBuf.readUInt16LE(ptr + 28);
      const extraLen = cdBuf.readUInt16LE(ptr + 30);
      const commentLen = cdBuf.readUInt16LE(ptr + 32);
      const diskStart = cdBuf.readUInt16LE(ptr + 34);
      let localHeaderOffset = cdBuf.readUInt32LE(ptr + 42);

      const headerEnd = ptr + 46 + nameLen + extraLen + commentLen;
      if (headerEnd > cdSize) {
        throw new Error(`Central Directory entry overflows CD buffer at offset ${ptr}`);
      }

      const rawName = cdBuf.subarray(ptr + 46, ptr + 46 + nameLen).toString('utf8');

      // Parse ZIP64 Extended Information Extra Field (0x0001) when needed.
      if (
        uncompSize === 0xffffffff ||
        compSize === 0xffffffff ||
        localHeaderOffset === 0xffffffff ||
        diskStart === 0xffff
      ) {
        let ep = ptr + 46 + nameLen;
        const extraEnd = ep + extraLen;
        while (ep + 4 <= extraEnd) {
          const fieldId = cdBuf.readUInt16LE(ep);
          const fieldSize = cdBuf.readUInt16LE(ep + 2);
          ep += 4;
          if (ep + fieldSize > extraEnd) break;
          if (fieldId === 0x0001) {
            let zPtr = ep;
            const zEnd = ep + fieldSize;
            if (uncompSize === 0xffffffff && zPtr + 8 <= zEnd) {
              uncompSize = Number(cdBuf.readBigUInt64LE(zPtr));
              zPtr += 8;
            }
            if (compSize === 0xffffffff && zPtr + 8 <= zEnd) {
              compSize = Number(cdBuf.readBigUInt64LE(zPtr));
              zPtr += 8;
            }
            if (localHeaderOffset === 0xffffffff && zPtr + 8 <= zEnd) {
              localHeaderOffset = Number(cdBuf.readBigUInt64LE(zPtr));
              zPtr += 8;
            }
            break;
          }
          ep += fieldSize;
        }
      }

      const normalized = rawName.replace(/\\/g, '/').replace(/^\.\//, '').replace(/^\/+/, '');
      if (normalized && !normalized.endsWith('/')) {
        if (localHeaderOffset < 0 || localHeaderOffset + 30 > fileSize) {
          throw new Error(`Invalid local header offset for ${normalized}: ${localHeaderOffset}`);
        }
        entries.set(normalized, {
          method,
          crc32,
          compSize,
          uncompSize,
          localHeaderOffset,
          dataOffset: -1,
        });
      }

      ptr = headerEnd;
      parsedCount += 1;
    }

    if (parsedCount !== totalEntries) {
      throw new Error(`Parsed ${parsedCount} CD entries, expected ${totalEntries}`);
    }

    return { fileSize, totalEntries, entries };
  } finally {
    await fh.close();
  }
}

/**
 * Resolves and caches the exact byte offset of an entry's payload by reading its
 * 30-byte Local File Header (because local extra lengths often differ from CD
 * extra lengths, e.g. Unix `UT`/`ux` extended timestamps).
 */
export async function resolveEntryDataOffset(tile, entry) {
  if (entry.dataOffset >= 0) {
    return entry.dataOffset;
  }
  const lfh = Buffer.allocUnsafe(30);
  await readExact(tile.fh, lfh, 30, entry.localHeaderOffset);
  if (lfh.readUInt32LE(0) !== SIG_LFH) {
    throw new Error(`Local File Header signature mismatch at ${entry.localHeaderOffset}`);
  }
  const lfhNameLen = lfh.readUInt16LE(26);
  const lfhExtraLen = lfh.readUInt16LE(28);
  const dataOffset = entry.localHeaderOffset + 30 + lfhNameLen + lfhExtraLen;
  if (dataOffset + entry.compSize > tile.size) {
    throw new Error(
      `Entry payload (${dataOffset} + ${entry.compSize}) exceeds archive size (${tile.size})`,
    );
  }
  entry.dataOffset = dataOffset;
  return dataOffset;
}

async function readEntryBuffer(tile, entry) {
  const dataOffset = await resolveEntryDataOffset(tile, entry);
  if (entry.compSize === 0) {
    return Buffer.alloc(0);
  }
  const raw = Buffer.allocUnsafe(entry.compSize);
  await readExact(tile.fh, raw, entry.compSize, dataOffset);
  if (entry.method === 0) {
    return raw;
  }
  if (entry.method === 8) {
    return await new Promise((resolve, reject) => {
      zlib.inflateRaw(raw, (err, out) => (err ? reject(err) : resolve(out)));
    });
  }
  throw new Error(`Unsupported ZIP compression method: ${entry.method}`);
}

// ---------------------------------------------------------------------------
// 3D Geometry: Cesium Bounding Volumes & Exact Sphere Enclosing Math
// ---------------------------------------------------------------------------

function transformPoint(m, x, y, z) {
  return [
    m[0] * x + m[4] * y + m[8] * z + m[12],
    m[1] * x + m[5] * y + m[9] * z + m[13],
    m[2] * x + m[6] * y + m[10] * z + m[14],
  ];
}

function transformVector(m, x, y, z) {
  return [
    m[0] * x + m[4] * y + m[8] * z,
    m[1] * x + m[5] * y + m[9] * z,
    m[2] * x + m[6] * y + m[10] * z,
  ];
}

function maxMatrixScale(m) {
  const s0 = Math.hypot(m[0], m[1], m[2]);
  const s1 = Math.hypot(m[4], m[5], m[6]);
  const s2 = Math.hypot(m[8], m[9], m[10]);
  return Math.max(s0, s1, s2);
}

function geodeticToEcef(lon, lat, h) {
  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const n = WGS84_A / Math.sqrt(1 - WGS84_E2 * sinLat * sinLat);
  return [
    (n + h) * cosLat * Math.cos(lon),
    (n + h) * cosLat * Math.sin(lon),
    (n * (1 - WGS84_E2) + h) * sinLat,
  ];
}

function mergeTwoSpheres(a, b) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const dist = Math.hypot(dx, dy, dz);

  if (dist + b[3] <= a[3]) return a;
  if (dist + a[3] <= b[3]) return b;

  const newR = (dist + a[3] + b[3]) / 2;
  const t = dist > 0 ? (newR - a[3]) / dist : 0;
  return [a[0] + t * dx, a[1] + t * dy, a[2] + t * dz, newR];
}

/**
 * Computes a tight, mathematically guaranteed enclosing 3D sphere `[cx, cy, cz, r]`
 * covering every input sphere `[cx, cy, cz, r]`.
 */
export function computeEnclosingSphere(spheres) {
  if (!spheres || spheres.length === 0) {
    return [...EMPTY_HK_SPHERE];
  }
  if (spheres.length === 1) {
    return [...spheres[0]];
  }

  // Initialize from the pair with maximum outer span for tight radius.
  let bestI = 0;
  let bestJ = 1;
  let bestSpan = -1;
  for (let i = 0; i < spheres.length; i++) {
    for (let j = i + 1; j < spheres.length; j++) {
      const d = Math.hypot(
        spheres[j][0] - spheres[i][0],
        spheres[j][1] - spheres[i][1],
        spheres[j][2] - spheres[i][2],
      );
      const span = d + spheres[i][3] + spheres[j][3];
      if (span > bestSpan) {
        bestSpan = span;
        bestI = i;
        bestJ = j;
      }
    }
  }

  let acc = mergeTwoSpheres(spheres[bestI], spheres[bestJ]);
  for (let k = 0; k < spheres.length; k++) {
    acc = mergeTwoSpheres(acc, spheres[k]);
  }

  // Guarantee exact numerical containment across floating-point rounding.
  let maxDist = acc[3];
  for (const s of spheres) {
    const need = Math.hypot(s[0] - acc[0], s[1] - acc[1], s[2] - acc[2]) + s[3];
    if (need > maxDist) maxDist = need;
  }
  return [acc[0], acc[1], acc[2], maxDist + 1e-3];
}

/**
 * Converts a tileset root's `boundingVolume` (sphere / box / region) plus
 * optional column-major 4x4 `transform` into:
 *   - `worldBoundingVolume`: safe to place on a child tile in master tileset.json
 *     (which uses identity transform so external root.transform is not doubled)
 *   - `sphere`: world ECEF enclosing sphere `[cx, cy, cz, r]`
 */
export function extractWorldBoundingVolume(boundingVolume, transform = null) {
  if (!boundingVolume || typeof boundingVolume !== 'object') {
    return null;
  }
  const hasTransform =
    Array.isArray(transform) &&
    transform.length === 16 &&
    transform.every((n) => typeof n === 'number' && Number.isFinite(n));

  if (Array.isArray(boundingVolume.sphere) && boundingVolume.sphere.length === 4) {
    const [cx, cy, cz, r] = boundingVolume.sphere;
    if (hasTransform) {
      const [wx, wy, wz] = transformPoint(transform, cx, cy, cz);
      const wr = r * maxMatrixScale(transform);
      const sphere = [wx, wy, wz, wr];
      return { worldBoundingVolume: { sphere }, sphere };
    }
    const sphere = [cx, cy, cz, r];
    return { worldBoundingVolume: { sphere }, sphere };
  }

  if (Array.isArray(boundingVolume.box) && boundingVolume.box.length === 12) {
    const b = boundingVolume.box;
    const c = hasTransform ? transformPoint(transform, b[0], b[1], b[2]) : [b[0], b[1], b[2]];
    const hx = hasTransform ? transformVector(transform, b[3], b[4], b[5]) : [b[3], b[4], b[5]];
    const hy = hasTransform ? transformVector(transform, b[6], b[7], b[8]) : [b[6], b[7], b[8]];
    const hz = hasTransform ? transformVector(transform, b[9], b[10], b[11]) : [b[9], b[10], b[11]];

    let r = 0;
    for (const sy of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const vx = hx[0] + sy * hy[0] + sz * hz[0];
        const vy = hx[1] + sy * hy[1] + sz * hz[1];
        const vz = hx[2] + sy * hy[2] + sz * hz[2];
        const len = Math.hypot(vx, vy, vz);
        if (len > r) r = len;
      }
    }
    const box = [...c, ...hx, ...hy, ...hz];
    return {
      worldBoundingVolume: { box },
      sphere: [c[0], c[1], c[2], r],
    };
  }

  if (Array.isArray(boundingVolume.region) && boundingVolume.region.length === 6) {
    const [west, south, east, north, minH, maxH] = boundingVolume.region;
    const lons = [west, (west + east) / 2, east];
    const lats = [south, (south + north) / 2, north];
    const heights = [minH, maxH];
    const pointSpheres = [];
    for (const lon of lons) {
      for (const lat of lats) {
        for (const h of heights) {
          const [x, y, z] = geodeticToEcef(lon, lat, h);
          pointSpheres.push([x, y, z, 0]);
        }
      }
    }
    const sphere = computeEnclosingSphere(pointSpheres);
    return {
      worldBoundingVolume: { region: [...boundingVolume.region] },
      sphere,
    };
  }

  return null;
}

// ---------------------------------------------------------------------------
// Manifest & Tileset Discovery
// ---------------------------------------------------------------------------

async function loadExpectedTileManifest(tileDir) {
  const manifest = new Map(); // tile -> { tile, expectedBytes, order }
  let order = 0;

  // Prefer priority_urls.txt (has exact/byte-accurate sizes in column 3).
  const priorityPath = path.join(tileDir, 'priority_urls.txt');
  try {
    const raw = await fsp.readFile(priorityPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 2) {
        const tile = parts[0];
        const col3 = parts.length >= 3 ? Number(parts[2]) : 0;
        const expectedBytes = Number.isFinite(col3) && col3 > 100000 ? Math.round(col3) : 0;
        manifest.set(tile, { tile, expectedBytes, order: order++ });
      }
    }
  } catch {
    // priority_urls.txt optional
  }

  // Fallback / supplement with urls.txt for any tiles not listed above.
  const urlsPath = path.join(tileDir, 'urls.txt');
  try {
    const raw = await fsp.readFile(urlsPath, 'utf8');
    for (const line of raw.split(/\r?\n/)) {
      const parts = line.trim().split(/\s+/);
      if (parts.length >= 2) {
        const tile = parts[0];
        if (!manifest.has(tile)) {
          const col3 = parts.length >= 3 ? Number(parts[2]) : 0;
          const expectedBytes = Number.isFinite(col3) && col3 > 100000 ? Math.round(col3) : 0;
          manifest.set(tile, { tile, expectedBytes, order: order++ });
        }
      }
    }
  } catch {
    // urls.txt optional
  }

  return manifest;
}

function findRootTilesetEntries(tileId, entries) {
  if (entries.has('tileset.json')) {
    return ['tileset.json'];
  }
  const pref = `${tileId}/tileset.json`;
  if (entries.has(pref)) {
    return [pref];
  }
  const allTilesets = [];
  for (const name of entries.keys()) {
    if (name === 'tileset.json' || name.endsWith('/tileset.json')) {
      allTilesets.push(name);
    }
  }
  if (allTilesets.length === 0) return [];
  allTilesets.sort((a, b) => a.split('/').length - b.split('/').length || a.localeCompare(b));
  const minDepth = allTilesets[0].split('/').length;
  return allTilesets.filter((n) => n.split('/').length === minDepth);
}

// ---------------------------------------------------------------------------
// Server Factory
// ---------------------------------------------------------------------------

export function createTileServer(options = {}) {
  const tileDir = options.tileDir || process.env.TILE_DIR || '/Users/paul/Downloads/open3dhk-cesium';
  const port = Number(options.port ?? process.env.PORT ?? 8788);
  const host = options.host || process.env.HOST || '127.0.0.1';
  const rescanIntervalMs = Number(
    options.rescanIntervalMs ?? process.env.RESCAN_INTERVAL_MS ?? 10000,
  );
  const lruMaxBytes = Number(
    options.lruMaxBytes ?? process.env.LRU_MAX_BYTES ?? DEFAULT_LRU_MAX_BYTES,
  );
  const acceptValidZips = Boolean(
    options.acceptValidZips ??
      (process.env.ACCEPT_VALID_ZIPS === '1' || process.argv.includes('--accept-valid-zips')),
  );
  const quiet = Boolean(options.quiet);

  const log = (...args) => {
    if (!quiet) {
      console.log(`[open3dhk-tiles ${new Date().toISOString()}]`, ...args);
    }
  };

  /** @type {Map<string, any>} */
  const mountedTiles = new Map();
  const entryCache = createEntryLruCache(
    Number.isFinite(lruMaxBytes) && lruMaxBytes >= 0 ? lruMaxBytes : DEFAULT_LRU_MAX_BYTES,
  );
  const inflightReads = new Map();
  const inflightGzips = new Map();
  let manifestMap = new Map();
  let latestScanAt = new Date().toISOString();
  let lastMountSignature = '';
  let isScanning = false;
  let scanTimer = null;

  let cachedMaster = buildMasterPayload([], new Map(), false);

  function buildMasterPayload(tilesList, manifest, allTargetReady = false) {
    const ordered = [...tilesList].sort((a, b) => {
      const oa = manifest.get(a.tile)?.order ?? 9999;
      const ob = manifest.get(b.tile)?.order ?? 9999;
      return oa - ob || a.tile.localeCompare(b.tile);
    });

    let payload;
    if (ordered.length === 0) {
      payload = {
        asset: { version: '1.0', gltfUpAxis: 'Z' },
        geometricError: 0,
        root: {
          boundingVolume: { sphere: [...EMPTY_HK_SPHERE] },
          geometricError: 0,
          refine: 'REPLACE',
          children: [],
        },
      };
    } else {
      const children = [];
      const childSpheres = [];
      let maxChildError = 0;

      for (const tile of ordered) {
        for (const child of tile.masterChildren) {
          children.push(child.node);
          childSpheres.push(child.sphere);
          if (child.node.geometricError > maxChildError) {
            maxChildError = child.node.geometricError;
          }
        }
      }

      const rootSphere = computeEnclosingSphere(childSpheres);
      const rootGeometricError = Math.max(MASTER_ROOT_GEOMETRIC_ERROR, maxChildError);

      payload = {
        asset: { version: '1.0', gltfUpAxis: 'Z' },
        geometricError: rootGeometricError,
        root: {
          boundingVolume: { sphere: rootSphere },
          geometricError: rootGeometricError,
          refine: 'REPLACE',
          children,
        },
      };
    }

    const jsonBuf = Buffer.from(JSON.stringify(payload, null, 2));
    const gzipBuf = zlib.gzipSync(jsonBuf);
    const etag = makeEtagFromBuffer(jsonBuf);
    return {
      readyCount: ordered.length,
      allTargetReady: Boolean(allTargetReady),
      cacheControl: allTargetReady ? 'public, max-age=300' : 'no-cache, max-age=0',
      jsonBuf,
      gzipBuf,
      etag,
    };
  }

  async function closeTileHandle(tile) {
    if (tile?.fh) {
      const fh = tile.fh;
      tile.fh = null;
      try {
        await fh.close();
      } catch {
        // ignore close errors
      }
    }
  }

  async function mountTile(tileId, zipPath, zipStat, readyInfo, readyMtimeMs) {
    const parsed = await parseZipCentralDirectory(zipPath, zipStat.size);
    const rootTilesetNames = findRootTilesetEntries(tileId, parsed.entries);
    if (rootTilesetNames.length === 0) {
      throw new Error(`No tileset.json found inside ${tileId}.zip`);
    }

    const fh = await fsp.open(zipPath, 'r');
    const tileObj = {
      tile: tileId,
      zipPath,
      size: zipStat.size,
      mtimeMs: zipStat.mtimeMs,
      readyMtimeMs,
      verifiedAt: readyInfo?.verifiedAt ?? null,
      entries: parsed.entries,
      entryCount: parsed.entries.size,
      fh,
      masterChildren: [],
      patchedEntries: new Map(),
    };

    try {
      for (const tsName of rootTilesetNames) {
        const entry = parsed.entries.get(tsName);
        const buf = await readEntryBuffer(tileObj, entry);
        const tsJson = JSON.parse(buf.toString('utf8'));
        const root = tsJson?.root;
        const bvInfo = extractWorldBoundingVolume(root?.boundingVolume, root?.transform);
        if (!bvInfo) {
          throw new Error(`Invalid or missing root.boundingVolume in ${tileId}/${tsName}`);
        }
        // Guard against undersized root bounding spheres (e.g. Open3Dhk TJH generator
        // sets root sphere radius to max(child.r) instead of the true enclosing radius).
        let finalSphere = bvInfo.sphere;
        let finalBoundingVolume = bvInfo.worldBoundingVolume;
        let exceedsRoot = false;
        if (Array.isArray(root?.children) && root.children.length > 0) {
          const childSpheres = [bvInfo.sphere];
          for (const ch of root.children) {
            const chBv = extractWorldBoundingVolume(ch?.boundingVolume, root?.transform);
            if (!chBv) continue;
            childSpheres.push(chBv.sphere);
            const need =
              Math.hypot(
                chBv.sphere[0] - bvInfo.sphere[0],
                chBv.sphere[1] - bvInfo.sphere[1],
                chBv.sphere[2] - bvInfo.sphere[2],
              ) + chBv.sphere[3];
            if (need > bvInfo.sphere[3] + 1) {
              exceedsRoot = true;
            }
          }
          if (exceedsRoot) {
            finalSphere = computeEnclosingSphere(childSpheres);
            finalBoundingVolume = { sphere: finalSphere };
          }
        }
        const topErr =
          typeof tsJson.geometricError === 'number' && Number.isFinite(tsJson.geometricError)
            ? tsJson.geometricError
            : 0;
        const rootErr =
          typeof root?.geometricError === 'number' && Number.isFinite(root.geometricError)
            ? root.geometricError
            : 0;
        const geometricError = Math.max(topErr, rootErr) || 1000;
        const fallbackRootErr = rootErr || topErr || geometricError;
        // Patch missing nested geometricError (e.g. Open3Dhk kara tiles omit it on root children)
        // so CesiumJS does not emit console warnings while keeping exact parent fallback semantics.
        const geoErrPatched = patchMissingGeometricError(root, fallbackRootErr);

        if (exceedsRoot || geoErrPatched) {
          // Patch served root tileset.json (boundingVolume enclosure and/or missing geometricError).
          const patchedJson = {
            ...tsJson,
            asset: { ...(tsJson.asset || {}), gltfUpAxis: tsJson.asset?.gltfUpAxis || 'Z' },
            root: {
              ...root,
              ...(exceedsRoot ? { boundingVolume: { sphere: finalSphere } } : {}),
            },
          };
          const patchedBuf = Buffer.from(JSON.stringify(patchedJson));
          tileObj.patchedEntries.set(tsName, {
            jsonBuf: patchedBuf,
            gzipBuf: zlib.gzipSync(patchedBuf),
            etag: makeEtagFromBuffer(patchedBuf),
          });
        }

        tileObj.masterChildren.push({
          sphere: finalSphere,
          node: {
            boundingVolume: finalBoundingVolume,
            geometricError,
            refine: root?.refine === 'ADD' ? 'ADD' : 'REPLACE',
            content: {
              uri: `./tiles/${encodeURIComponent(tileId)}/${tsName
                .split('/')
                .map(encodeURIComponent)
                .join('/')}?v=2`,
            },
          },
        });
      }
      return tileObj;
    } catch (err) {
      await closeTileHandle(tileObj);
      throw err;
    }
  }

  async function rescanTiles() {
    if (isScanning) return;
    isScanning = true;
    try {
      manifestMap = await loadExpectedTileManifest(tileDir);
      let dirEntries;
      try {
        dirEntries = await fsp.readdir(tileDir);
      } catch (err) {
        log(`Cannot read TILE_DIR ${tileDir}: ${err.message}`);
        return;
      }

      const zipFiles = dirEntries.filter((f) => f.endsWith('.zip') && !f.startsWith('.'));
      const seenTiles = new Set();

      for (const zipName of zipFiles) {
        const tileId = zipName.slice(0, -4);
        if (!/^[A-Za-z0-9._-]+$/.test(tileId)) continue;

        const zipPath = path.join(tileDir, zipName);
        const readyPath = path.join(tileDir, `${tileId}.ready`);

        let zipStat;
        try {
          zipStat = await fsp.stat(zipPath);
        } catch {
          continue;
        }
        if (!zipStat.isFile() || zipStat.size < 22) continue;

        let readyInfo = null;
        let readyMtimeMs = 0;
        try {
          const rStat = await fsp.stat(readyPath);
          readyMtimeMs = rStat.mtimeMs;
          const rText = await fsp.readFile(readyPath, 'utf8');
          readyInfo = JSON.parse(rText);
        } catch {
          readyInfo = null;
        }

        // Strict readiness check: never mount in-progress partial downloads.
        if (readyInfo) {
          if (
            typeof readyInfo.size === 'number' &&
            readyInfo.size > 0 &&
            zipStat.size !== readyInfo.size
          ) {
            continue;
          }
        } else if (acceptValidZips) {
          // Only allow `.ready`-less mounting when explicitly opted in AND idle > 5s.
          if (Date.now() - zipStat.mtimeMs < 5000) {
            continue;
          }
        } else {
          continue;
        }

        seenTiles.add(tileId);
        const existing = mountedTiles.get(tileId);
        if (
          existing &&
          existing.size === zipStat.size &&
          existing.mtimeMs === zipStat.mtimeMs &&
          existing.readyMtimeMs === readyMtimeMs
        ) {
          continue;
        }

        try {
          const mounted = await mountTile(tileId, zipPath, zipStat, readyInfo, readyMtimeMs);
          if (existing) {
            entryCache.deleteByPrefix(`${tileId}:`);
            await closeTileHandle(existing);
          }
          mountedTiles.set(tileId, mounted);
          const sizeMB = (mounted.size / (1024 * 1024)).toFixed(1);
          log(
            `Mounted tile ${tileId}: ${mounted.entryCount} entries, ${sizeMB} MB, ${mounted.masterChildren.length} root tileset(s)`,
          );
        } catch (err) {
          if (readyInfo) {
            log(`Skipping ${tileId}.zip (failed verification): ${err.message}`);
          }
        }
      }

      // Unmount tiles whose `.zip` or `.ready` disappeared or invalidated.
      for (const [tileId, existing] of [...mountedTiles.entries()]) {
        if (!seenTiles.has(tileId)) {
          mountedTiles.delete(tileId);
          entryCache.deleteByPrefix(`${tileId}:`);
          await closeTileHandle(existing);
          log(`Unmounted tile ${tileId}`);
        }
      }

      const allKnownIds = new Set([
        ...manifestMap.keys(),
        ...zipFiles.map((f) => f.slice(0, -4)).filter((id) => /^[A-Za-z0-9._-]+$/.test(id)),
        ...mountedTiles.keys(),
      ]);
      const allTargetReady =
        mountedTiles.size > 0 &&
        allKnownIds.size > 0 &&
        [...allKnownIds].every((id) => mountedTiles.has(id));

      const mountSig =
        `${allTargetReady ? 'ready' : 'partial'}|` +
        [...mountedTiles.values()]
          .map((t) => `${t.tile}:${t.size}:${t.mtimeMs}:${t.readyMtimeMs}`)
          .sort()
          .join('|');

      if (mountSig !== lastMountSignature) {
        lastMountSignature = mountSig;
        cachedMaster = buildMasterPayload([...mountedTiles.values()], manifestMap, allTargetReady);
        log(
          `Master /tileset.json rebuilt (${cachedMaster.readyCount} ready tile(s), cache=${cachedMaster.cacheControl})`,
        );
      }

      latestScanAt = new Date().toISOString();
    } finally {
      isScanning = false;
    }
  }

  async function buildStatusObject() {
    const manifest = manifestMap.size > 0 ? manifestMap : await loadExpectedTileManifest(tileDir);
    let dirEntries = [];
    try {
      dirEntries = await fsp.readdir(tileDir);
    } catch {
      dirEntries = [];
    }

    const onDiskZips = new Map();
    for (const name of dirEntries) {
      if (!name.endsWith('.zip') || name.startsWith('.')) continue;
      const tileId = name.slice(0, -4);
      try {
        const st = await fsp.stat(path.join(tileDir, name));
        if (st.isFile()) onDiskZips.set(tileId, st.size);
      } catch {
        // file disappeared mid-scan
      }
    }

    const orderedTiles = [...mountedTiles.values()].sort((a, b) => {
      const oa = manifest.get(a.tile)?.order ?? 9999;
      const ob = manifest.get(b.tile)?.order ?? 9999;
      return oa - ob || a.tile.localeCompare(b.tile);
    });

    const readyTiles = orderedTiles.map((t) => ({
      tile: t.tile,
      entries: t.entryCount,
      sizeMB: Number((t.size / (1024 * 1024)).toFixed(2)),
      sizeBytes: t.size,
      tilesetUrl: `/tiles/${t.tile}/tileset.json`,
      verifiedAt: t.verifiedAt,
    }));

    const downloadingTiles = [];
    const diskTileIds = [...onDiskZips.keys()].sort((a, b) => {
      const oa = manifest.get(a)?.order ?? 9999;
      const ob = manifest.get(b)?.order ?? 9999;
      return oa - ob || a.localeCompare(b);
    });

    for (const tileId of diskTileIds) {
      if (mountedTiles.has(tileId)) continue;
      const downloadedBytes = onDiskZips.get(tileId) || 0;
      const expectedBytes = manifest.get(tileId)?.expectedBytes || 0;
      const rawPct = expectedBytes > 0 ? (downloadedBytes / expectedBytes) * 100 : 0;
      const percent = Number(Math.min(99.99, Math.max(0, rawPct)).toFixed(2));
      downloadingTiles.push({
        tile: tileId,
        downloadedBytes,
        expectedBytes,
        downloadedMB: Number((downloadedBytes / (1024 * 1024)).toFixed(2)),
        expectedMB: Number((expectedBytes / (1024 * 1024)).toFixed(2)),
        percent,
      });
    }

    const pendingTiles = [];
    for (const [tileId, info] of manifest.entries()) {
      if (!mountedTiles.has(tileId) && !onDiskZips.has(tileId)) {
        pendingTiles.push({
          tile: tileId,
          expectedBytes: info.expectedBytes,
          expectedMB: Number((info.expectedBytes / (1024 * 1024)).toFixed(2)),
        });
      }
    }

    // Total downloaded and total target across all known + on-disk tiles.
    const allTileIds = new Set([...manifest.keys(), ...onDiskZips.keys(), ...mountedTiles.keys()]);
    let totalDownloadedBytes = 0;
    let totalTargetBytes = 0;
    for (const tileId of allTileIds) {
      const ready = mountedTiles.get(tileId);
      if (ready) {
        totalDownloadedBytes += ready.size;
        totalTargetBytes += ready.size;
      } else {
        const dl = onDiskZips.get(tileId) || 0;
        const exp = manifest.get(tileId)?.expectedBytes || dl;
        totalDownloadedBytes += dl;
        totalTargetBytes += Math.max(exp, dl);
      }
    }

    const GB = 1024 * 1024 * 1024;
    const totalDownloadedGB = Number((totalDownloadedBytes / GB).toFixed(3));
    const totalTargetGB = Number((totalTargetBytes / GB).toFixed(3));
    const overallPercent =
      totalTargetBytes > 0
        ? Number(Math.min(100, (totalDownloadedBytes / totalTargetBytes) * 100).toFixed(2))
        : 0;

    return {
      ok: true,
      readyCount: readyTiles.length,
      targetCount: allTileIds.size,
      readyTiles,
      downloadingTiles,
      pendingTiles,
      totalDownloadedBytes,
      totalTargetBytes,
      totalDownloadedGB,
      totalTargetGB,
      overallPercent,
      masterTilesetUrl: '/tileset.json',
      attribution: ATTRIBUTION,
      scannedAt: latestScanAt,
      cache: entryCache.stats(),
    };
  }

  function applyBaseHeaders(res, extra = {}) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Range, Content-Type, Accept');
    res.setHeader(
      'Access-Control-Expose-Headers',
      'Content-Length, Content-Range, ETag, X-Open3Dhk-Ready-Tiles',
    );
    res.setHeader('X-Open3Dhk-Ready-Tiles', String(mountedTiles.size));
    for (const [k, v] of Object.entries(extra)) {
      res.setHeader(k, v);
    }
  }

  function sendError(req, res, statusCode, message) {
    const body = Buffer.from(JSON.stringify({ ok: false, error: message }));
    applyBaseHeaders(res, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache, max-age=0',
      'Content-Length': String(body.length),
    });
    res.statusCode = statusCode;
    if (req.method === 'HEAD') {
      res.end();
    } else {
      res.end(body);
    }
  }

  function sendJsonBuffers(req, res, { jsonBuf, gzipBuf, etag, cacheControl }) {
    const useGzip = acceptsGzip(req);
    applyBaseHeaders(res, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': cacheControl,
      ETag: etag,
      Vary: 'Accept-Encoding',
    });

    if (matchesIfNoneMatch(req.headers['if-none-match'], etag)) {
      res.statusCode = 304;
      res.end();
      return;
    }

    const out = useGzip ? gzipBuf || zlib.gzipSync(jsonBuf) : jsonBuf;
    if (useGzip) {
      res.setHeader('Content-Encoding', 'gzip');
    }
    res.setHeader('Content-Length', String(out.length));
    res.statusCode = 200;
    if (req.method === 'HEAD') {
      res.end();
    } else {
      res.end(out);
    }
  }

  /**
   * Strict raw + decoded path validation rejecting null bytes, backslashes,
   * and any `.` or `..` traversal segments before URL normalization can hide them.
   */
  function parseSafePathname(rawUrl) {
    if (typeof rawUrl !== 'string' || !rawUrl.startsWith('/')) {
      return { error: 400, message: 'Invalid request URL' };
    }
    const rawPath = rawUrl.split('?')[0].split('#')[0];
    if (
      rawPath.includes('\0') ||
      rawPath.includes('\\') ||
      /%00/i.test(rawPath) ||
      /%5c/i.test(rawPath) ||
      /(^|\/)(?:\.|%2e){1,2}(\/|$)/i.test(rawPath)
    ) {
      return { error: 403, message: 'Forbidden path' };
    }

    let decoded;
    try {
      decoded = decodeURIComponent(rawPath);
    } catch {
      return { error: 400, message: 'Malformed URI encoding' };
    }

    if (decoded.includes('\0') || decoded.includes('\\')) {
      return { error: 403, message: 'Forbidden path' };
    }

    const segments = decoded.split('/').filter((s) => s.length > 0);
    for (const seg of segments) {
      if (seg === '.' || seg === '..') {
        return { error: 403, message: 'Path traversal rejected' };
      }
    }

    return { pathname: '/' + segments.join('/'), segments };
  }

  function parseByteRange(rangeHeader, totalLength) {
    if (typeof rangeHeader !== 'string' || !rangeHeader.startsWith('bytes=')) {
      return null;
    }
    const spec = rangeHeader.slice(6).split(',')[0].trim();
    const match = /^(\d*)-(\d*)$/.exec(spec);
    if (!match) return { invalid: true };
    const [, startStr, endStr] = match;
    if (startStr === '' && endStr === '') return { invalid: true };

    let start;
    let end;
    if (startStr === '') {
      const suffix = Number(endStr);
      if (!Number.isFinite(suffix) || suffix <= 0) return { invalid: true };
      start = Math.max(0, totalLength - suffix);
      end = totalLength - 1;
    } else {
      start = Number(startStr);
      end = endStr === '' ? totalLength - 1 : Math.min(totalLength - 1, Number(endStr));
    }

    if (
      !Number.isFinite(start) ||
      !Number.isFinite(end) ||
      start < 0 ||
      start >= totalLength ||
      end < start
    ) {
      return { invalid: true };
    }
    return { start, end };
  }

  async function loadBufferedStoreEntry(
    tile,
    entry,
    cacheKey,
    dataOffset,
    { wantGzip, isJson, is3dCompressible },
  ) {
    let item = entryCache.get(cacheKey);
    if (!item) {
      let readPromise = inflightReads.get(cacheKey);
      if (!readPromise) {
        readPromise = (async () => {
          const fh = tile.fh;
          if (!fh) {
            throw new Error(`Tile handle closed for ${tile.tile}`);
          }
          const rawBuf = Buffer.allocUnsafe(entry.compSize);
          await readExact(fh, rawBuf, entry.compSize, dataOffset);
          const created = {
            rawBuf,
            gzBuf: null,
            gzChecked: false,
            bytes: rawBuf.length,
          };
          entryCache.set(cacheKey, created);
          return created;
        })().finally(() => {
          inflightReads.delete(cacheKey);
        });
        inflightReads.set(cacheKey, readPromise);
      }
      item = await readPromise;
    }

    if (wantGzip && !entry.skipGzip) {
      if (item.gzChecked) {
        return { rawBuf: item.rawBuf, gzBuf: item.gzBuf };
      }
      let gzPromise = inflightGzips.get(cacheKey);
      if (!gzPromise) {
        gzPromise = (async () => {
          const level = isJson ? GZIP_JSON_LEVEL : GZIP_BINARY_LEVEL;
          const gzCandidate = await gzipAsync(item.rawBuf, { level });
          const worthGzip = isJson
            ? gzCandidate.length < item.rawBuf.length
            : item.rawBuf.length >= GZIP_MIN_BINARY_BYTES &&
              gzCandidate.length < item.rawBuf.length * GZIP_SAVINGS_RATIO;
          if (worthGzip) {
            item.gzBuf = gzCandidate;
            item.gzChecked = true;
            entryCache.updateBytes(cacheKey, item);
          } else {
            item.gzBuf = null;
            item.gzChecked = true;
            if (is3dCompressible) {
              entry.skipGzip = true;
            }
          }
          return item;
        })().finally(() => {
          inflightGzips.delete(cacheKey);
        });
        inflightGzips.set(cacheKey, gzPromise);
      }
      const updated = await gzPromise;
      return { rawBuf: updated.rawBuf, gzBuf: updated.gzBuf };
    }

    return { rawBuf: item.rawBuf, gzBuf: null };
  }

  async function handleTileEntryRequest(req, res, tileId, entryPath) {
    if (!/^[A-Za-z0-9._-]+$/.test(tileId)) {
      return sendError(req, res, 400, 'Invalid tile identifier');
    }
    const tile = mountedTiles.get(tileId);
    if (!tile) {
      return sendError(req, res, 404, `Tile not mounted: ${tileId}`);
    }
    const patched = tile.patchedEntries?.get(entryPath);
    if (patched) {
      return sendJsonBuffers(req, res, {
        ...patched,
        cacheControl: 'public, max-age=300',
      });
    }
    const entry = tile.entries.get(entryPath);
    if (!entry) {
      return sendError(req, res, 404, `Entry not found: ${tileId}/${entryPath}`);
    }
    if (entry.method !== 0 && entry.method !== 8) {
      return sendError(req, res, 501, `Unsupported ZIP method ${entry.method}`);
    }

    let dataOffset;
    try {
      dataOffset = await resolveEntryDataOffset(tile, entry);
    } catch (err) {
      log(`Failed resolving offset for ${tileId}/${entryPath}: ${err.message}`);
      return sendError(req, res, 500, 'Archive read error');
    }

    const contentType = getContentType(entryPath);
    const isJson = isJsonContentType(contentType);
    const is3dCompressible = isCompressible3DAsset(entryPath);
    const isNegotiable = isJson || is3dCompressible;
    const etag = `"${tileId}-${entry.crc32.toString(16)}-${entry.uncompSize}-${entry.localHeaderOffset.toString(16)}"`;
    const cacheKey = `${tileId}:${tile.mtimeMs}:${entryPath}`;

    const extraHeaders = {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
      ETag: etag,
      'Accept-Ranges': entry.method === 0 ? 'bytes' : 'none',
    };
    if (isNegotiable) {
      extraHeaders.Vary = 'Accept-Encoding';
    }
    applyBaseHeaders(res, extraHeaders);

    if (matchesIfNoneMatch(req.headers['if-none-match'], etag)) {
      res.statusCode = 304;
      res.end();
      return;
    }

    // Handle zero-byte entries cleanly (avoid createReadStream start > end error).
    if (entry.compSize === 0 || entry.uncompSize === 0) {
      res.setHeader('Content-Length', '0');
      res.statusCode = 200;
      res.end();
      return;
    }

    // Handle HTTP Range requests on uncompressed STORE entries.
    const rangeHeader = req.headers.range;
    if (rangeHeader && entry.method === 0) {
      const range = parseByteRange(rangeHeader, entry.compSize);
      if (range?.invalid) {
        res.setHeader('Content-Range', `bytes */${entry.compSize}`);
        res.statusCode = 416;
        res.end();
        return;
      }
      if (range) {
        const chunkLen = range.end - range.start + 1;
        res.setHeader('Content-Range', `bytes ${range.start}-${range.end}/${entry.compSize}`);
        res.setHeader('Content-Length', String(chunkLen));
        res.statusCode = 206;
        if (req.method === 'HEAD') {
          res.end();
          return;
        }
        const cached = entryCache.get(cacheKey);
        if (cached?.rawBuf) {
          res.end(cached.rawBuf.subarray(range.start, range.end + 1));
          return;
        }
        const rs = fs.createReadStream(tile.zipPath, {
          start: dataOffset + range.start,
          end: dataOffset + range.end,
        });
        rs.on('error', (err) => {
          log(`Stream error (${tileId}/${entryPath}): ${err.message}`);
          if (!res.headersSent) res.statusCode = 500;
          res.destroy();
        });
        res.on('close', () => {
          if (!res.writableEnded) rs.destroy();
        });
        rs.pipe(res);
        return;
      }
    }

    const wantGzip = isNegotiable && acceptsGzip(req) && !entry.skipGzip;

    // Fast path: read normal <= 4 MB STORE entries directly via pre-opened tile.fh
    // with 64 MB in-memory LRU cache and adaptive gzip compression.
    if (entry.method === 0 && entry.compSize <= MAX_BUFFER_READ_BYTES) {
      try {
        const { rawBuf, gzBuf } = await loadBufferedStoreEntry(tile, entry, cacheKey, dataOffset, {
          wantGzip,
          isJson,
          is3dCompressible,
        });
        if (res.destroyed || res.writableEnded) {
          return;
        }
        if (wantGzip && gzBuf) {
          res.setHeader('Content-Encoding', 'gzip');
          res.setHeader('Content-Length', String(gzBuf.length));
          res.statusCode = 200;
          if (req.method === 'HEAD') {
            res.end();
          } else {
            res.end(gzBuf);
          }
          return;
        }
        res.setHeader('Content-Length', String(rawBuf.length));
        res.statusCode = 200;
        if (req.method === 'HEAD') {
          res.end();
        } else {
          res.end(rawBuf);
        }
        return;
      } catch (err) {
        log(`Buffered read error (${tileId}/${entryPath}): ${err.message}`);
        if (!res.headersSent) {
          return sendError(req, res, 500, 'Archive read error');
        }
        res.destroy();
        return;
      }
    }

    // Streaming fallback for > 4 MB or DEFLATE entries.
    const useGzip = wantGzip;

    if (req.method === 'HEAD') {
      if (!useGzip) {
        res.setHeader('Content-Length', String(entry.uncompSize));
      } else {
        res.setHeader('Content-Encoding', 'gzip');
      }
      res.statusCode = 200;
      res.end();
      return;
    }

    const readStream = fs.createReadStream(tile.zipPath, {
      start: dataOffset,
      end: dataOffset + entry.compSize - 1,
    });

    const streams = [readStream];
    let pipelineTail = readStream;

    if (entry.method === 8) {
      const inflate = zlib.createInflateRaw();
      streams.push(inflate);
      pipelineTail = pipelineTail.pipe(inflate);
    }

    if (useGzip) {
      res.setHeader('Content-Encoding', 'gzip');
      const gzip = zlib.createGzip({ level: isJson ? GZIP_JSON_LEVEL : GZIP_BINARY_LEVEL });
      streams.push(gzip);
      pipelineTail = pipelineTail.pipe(gzip);
    } else {
      res.setHeader('Content-Length', String(entry.uncompSize));
    }

    const destroyAll = () => {
      for (const s of streams) {
        if (!s.destroyed) s.destroy();
      }
    };

    for (const s of streams) {
      s.on('error', (err) => {
        log(`Stream pipeline error (${tileId}/${entryPath}): ${err.message}`);
        destroyAll();
        if (!res.headersSent) {
          res.statusCode = 500;
          res.end();
        } else {
          res.destroy();
        }
      });
    }

    res.on('close', () => {
      if (!res.writableEnded) destroyAll();
    });

    res.statusCode = 200;
    pipelineTail.pipe(res);
  }

  const server = http.createServer(async (req, res) => {
    try {
      if (req.method === 'OPTIONS') {
        applyBaseHeaders(res, { 'Access-Control-Max-Age': '86400' });
        res.statusCode = 204;
        res.end();
        return;
      }

      if (req.method !== 'GET' && req.method !== 'HEAD') {
        applyBaseHeaders(res, { Allow: 'GET, HEAD, OPTIONS' });
        res.statusCode = 405;
        res.end();
        return;
      }

      const parsedPath = parseSafePathname(req.url || '/');
      if (parsedPath.error) {
        sendError(req, res, parsedPath.error, parsedPath.message);
        return;
      }

      const { pathname, segments } = parsedPath;

      if (pathname === '/health') {
        const actualPort = server.address()?.port ?? port;
        const body = Buffer.from(
          JSON.stringify({
            ok: true,
            readyCount: mountedTiles.size,
            port: actualPort,
          }),
        );
        sendJsonBuffers(req, res, {
          jsonBuf: body,
          gzipBuf: null,
          etag: makeEtagFromBuffer(body),
          cacheControl: 'no-cache, max-age=0',
        });
        return;
      }

      if (pathname === '/tileset.json') {
        sendJsonBuffers(req, res, {
          jsonBuf: cachedMaster.jsonBuf,
          gzipBuf: cachedMaster.gzipBuf,
          etag: cachedMaster.etag,
          cacheControl: cachedMaster.cacheControl,
        });
        return;
      }

      if (pathname === '/status.json') {
        const statusObj = await buildStatusObject();
        const body = Buffer.from(JSON.stringify(statusObj, null, 2));
        sendJsonBuffers(req, res, {
          jsonBuf: body,
          gzipBuf: null,
          etag: makeEtagFromBuffer(body),
          cacheControl: 'no-cache, max-age=0',
        });
        return;
      }

      if (segments.length >= 3 && segments[0] === 'tiles') {
        const tileId = segments[1];
        const entryPath = segments.slice(2).join('/');
        await handleTileEntryRequest(req, res, tileId, entryPath);
        return;
      }

      sendError(req, res, 404, 'Not Found');
    } catch (err) {
      log(`Unhandled request error for ${req.url}: ${err.stack || err.message}`);
      if (!res.headersSent) {
        sendError(req, res, 500, 'Internal Server Error');
      } else {
        res.destroy();
      }
    }
  });

  server.keepAliveTimeout = 65000;
  server.headersTimeout = 66000;

  async function start() {
    await rescanTiles();
    await new Promise((resolve, reject) => {
      server.once('error', reject);
      server.listen(port, host, () => {
        server.off('error', reject);
        resolve();
      });
    });

    if (rescanIntervalMs > 0) {
      scanTimer = setInterval(() => {
        rescanTiles().catch((err) => log(`Rescan error: ${err.message}`));
      }, rescanIntervalMs);
      scanTimer.unref();
    }

    const addr = server.address();
    log(
      `Listening on http://${addr.address}:${addr.port} (TILE_DIR=${tileDir}, ready=${mountedTiles.size}, rescan=${rescanIntervalMs}ms)`,
    );
    return addr;
  }

  async function stop() {
    if (scanTimer) {
      clearInterval(scanTimer);
      scanTimer = null;
    }
    entryCache.clear();
    await new Promise((resolve) => server.close(() => resolve()));
    for (const tile of mountedTiles.values()) {
      await closeTileHandle(tile);
    }
    mountedTiles.clear();
  }

  return { server, start, stop, rescanTiles, mountedTiles };
}

// Run as standalone CLI server when invoked directly.
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const instance = createTileServer();
  instance.start().catch((err) => {
    console.error('[open3dhk-tiles] Fatal startup error:', err);
    process.exit(1);
  });

  const shutdown = (sig) => {
    console.log(`[open3dhk-tiles] Received ${sig}, shutting down...`);
    instance
      .stop()
      .then(() => process.exit(0))
      .catch(() => process.exit(1));
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}
