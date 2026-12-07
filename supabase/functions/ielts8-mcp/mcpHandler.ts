import type { SupabaseStore } from './supabaseRest.ts';
import {
  MCP_TOOL_DEFINITIONS,
  ToolInputError,
  executeTool,
} from './tools.ts';

export const SERVER_INFO = {
  name: 'ielts8-mcp',
  version: '1.0.0',
} as const;

export const SUPPORTED_PROTOCOL_VERSIONS = [
  '2025-06-18',
  '2025-03-26',
  '2024-11-05',
] as const;

export const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'authorization, content-type, accept, mcp-session-id, mcp-protocol-version, last-event-id, apikey, x-client-info',
  'Access-Control-Expose-Headers': 'mcp-session-id, mcp-protocol-version',
};

interface JsonRpcRequest {
  jsonrpc: string;
  id?: string | number | null;
  method: string;
  params?: Record<string, unknown>;
}

interface JsonRpcResponse {
  jsonrpc: '2.0';
  id: string | number | null;
  result?: unknown;
  error?: {
    code: number;
    message: string;
    data?: unknown;
  };
}

export interface McpRuntimeDeps {
  expectedToken: string;
  createStore: () => SupabaseStore;
  now?: () => Date;
}

function withCorsHeaders(extra?: Record<string, string>): Headers {
  const headers = new Headers(CORS_HEADERS);
  headers.set('Cache-Control', 'no-store');
  if (extra) {
    for (const [k, v] of Object.entries(extra)) {
      headers.set(k, v);
    }
  }
  return headers;
}

function jsonResponse(
  status: number,
  body: unknown,
  extraHeaders?: Record<string, string>,
): Response {
  const headers = withCorsHeaders(extraHeaders);
  headers.set('Content-Type', 'application/json; charset=utf-8');
  return new Response(JSON.stringify(body), { status, headers });
}

function unauthorizedResponse(): Response {
  return jsonResponse(401, { error: 'Unauthorized' });
}

/**
 * Constant-time token comparison via SHA-256 digests so token length and
 * prefix timing are never leaked.
 */
export async function timingSafeTokenEqual(
  candidate: string,
  expected: string,
): Promise<boolean> {
  if (!expected || !candidate) return false;
  const encoder = new TextEncoder();
  const [hashA, hashB] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(candidate)),
    crypto.subtle.digest('SHA-256', encoder.encode(expected)),
  ]);
  const bytesA = new Uint8Array(hashA);
  const bytesB = new Uint8Array(hashB);
  let diff = 0;
  for (let i = 0; i < bytesA.length; i += 1) {
    diff |= bytesA[i] ^ bytesB[i];
  }
  return diff === 0;
}

function extractPathToken(url: URL): { token: string | null; invalidPath: boolean } {
  const trimmedPath = url.pathname.replace(/\/+$/, '');
  const segments = trimmedPath.split('/').filter(Boolean);
  const fnIdx = segments.indexOf('ielts8-mcp');

  if (fnIdx !== -1) {
    if (segments.length === fnIdx + 1) {
      return { token: null, invalidPath: false };
    }
    if (segments.length === fnIdx + 2) {
      try {
        return {
          token: decodeURIComponent(segments[fnIdx + 1]),
          invalidPath: false,
        };
      } catch {
        return { token: null, invalidPath: true };
      }
    }
    return { token: null, invalidPath: true };
  }

  // Support local/custom proxy paths where function name is stripped or mapped at root
  if (segments.length === 0) {
    return { token: null, invalidPath: false };
  }
  if (segments.length === 1) {
    try {
      return { token: decodeURIComponent(segments[0]), invalidPath: false };
    } catch {
      return { token: null, invalidPath: true };
    }
  }
  return { token: null, invalidPath: true };
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.get('authorization');
  if (!auth) return null;
  const match = /^Bearer\s+(.+)$/i.exec(auth.trim());
  if (!match) return null;
  const token = match[1].trim();
  return token.length > 0 ? token : null;
}

async function authorizeRequest(
  req: Request,
  expectedToken: string,
): Promise<boolean> {
  if (!expectedToken) return false;

  let url: URL;
  try {
    url = new URL(req.url);
  } catch {
    return false;
  }

  const { token: pathToken, invalidPath } = extractPathToken(url);
  if (invalidPath) return false;

  const bearerToken = extractBearerToken(req);

  if (pathToken === null && bearerToken === null) {
    return false;
  }

  if (pathToken !== null && !(await timingSafeTokenEqual(pathToken, expectedToken))) {
    return false;
  }

  if (
    bearerToken !== null &&
    !(await timingSafeTokenEqual(bearerToken, expectedToken))
  ) {
    return false;
  }

  return true;
}

function sanitizeSessionId(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 128) return null;
  // Visible ASCII only per MCP session ID rules
  if (!/^[\x21-\x7E]+$/.test(trimmed)) return null;
  return trimmed;
}

function negotiateProtocolVersion(requested: unknown): string {
  if (
    typeof requested === 'string' &&
    (SUPPORTED_PROTOCOL_VERSIONS as readonly string[]).includes(requested)
  ) {
    return requested;
  }
  return SUPPORTED_PROTOCOL_VERSIONS[0];
}

function makeRpcError(
  id: string | number | null,
  code: number,
  message: string,
  data?: unknown,
): JsonRpcResponse {
  return {
    jsonrpc: '2.0',
    id,
    error: {
      code,
      message,
      ...(data !== undefined ? { data } : {}),
    },
  };
}

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return Boolean(val) && typeof val === 'object' && !Array.isArray(val);
}

async function processSingleRpcMessage(
  rawItem: unknown,
  deps: McpRuntimeDeps,
  sessionHeaders: Record<string, string>,
  incomingSessionId: string | null,
): Promise<JsonRpcResponse | null> {
  if (!isPlainObject(rawItem)) {
    return makeRpcError(null, -32600, 'Invalid Request');
  }

  const hasId = Object.prototype.hasOwnProperty.call(rawItem, 'id') &&
    rawItem.id !== undefined;
  const id = hasId
    ? typeof rawItem.id === 'string' ||
        typeof rawItem.id === 'number' ||
        rawItem.id === null
      ? rawItem.id
      : null
    : null;

  if (
    rawItem.jsonrpc !== '2.0' ||
    typeof rawItem.method !== 'string' ||
    !rawItem.method
  ) {
    return makeRpcError(id, -32600, 'Invalid Request');
  }

  const req = rawItem as unknown as JsonRpcRequest;
  const method = req.method;

  // Notifications have no `id` field -> no JSON-RPC response object
  if (!hasId) {
    return null;
  }

  const params = req.params;
  if (params !== undefined && !isPlainObject(params)) {
    return makeRpcError(id, -32602, 'Invalid params: must be an object');
  }

  switch (method) {
    case 'initialize': {
      const protocolVersion = negotiateProtocolVersion(
        params?.protocolVersion,
      );
      const sessionId = incomingSessionId ?? crypto.randomUUID();
      sessionHeaders['Mcp-Session-Id'] = sessionId;
      sessionHeaders['Mcp-Protocol-Version'] = protocolVersion;

      return {
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion,
          capabilities: {
            tools: {
              listChanged: false,
            },
          },
          serverInfo: SERVER_INFO,
        },
      };
    }

    case 'ping':
      return { jsonrpc: '2.0', id, result: {} };

    case 'resources/list':
      return { jsonrpc: '2.0', id, result: { resources: [] } };

    case 'resources/templates/list':
      return { jsonrpc: '2.0', id, result: { resourceTemplates: [] } };

    case 'prompts/list':
      return { jsonrpc: '2.0', id, result: { prompts: [] } };

    case 'tools/list':
      return {
        jsonrpc: '2.0',
        id,
        result: {
          tools: MCP_TOOL_DEFINITIONS,
        },
      };

    case 'tools/call': {
      const toolName = params?.name;
      if (typeof toolName !== 'string' || !toolName.trim()) {
        return makeRpcError(id, -32602, 'Invalid params: missing tool name');
      }
      const rawArgs = params?.arguments;
      if (rawArgs !== undefined && !isPlainObject(rawArgs)) {
        return makeRpcError(
          id,
          -32602,
          'Invalid params: tool arguments must be an object',
        );
      }

      try {
        const store = deps.createStore();
        const result = await executeTool(toolName.trim(), rawArgs ?? {}, {
          store,
          now: deps.now,
        });
        return {
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: JSON.stringify(result, null, 2),
              },
            ],
          },
        };
      } catch (err) {
        const message =
          err instanceof ToolInputError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Tool execution failed';
        return {
          jsonrpc: '2.0',
          id,
          result: {
            isError: true,
            content: [
              {
                type: 'text',
                text: JSON.stringify({ error: message }, null, 2),
              },
            ],
          },
        };
      }
    }

    default:
      return makeRpcError(id, -32601, `Method not found: ${method}`);
  }
}

/**
 * Handles all HTTP methods for the stateless Streamable HTTP MCP server.
 */
export async function handleMcpRequest(
  req: Request,
  deps: McpRuntimeDeps,
): Promise<Response> {
  const method = req.method.toUpperCase();

  if (method === 'OPTIONS') {
    const headers = withCorsHeaders({
      'Access-Control-Max-Age': '86400',
    });
    return new Response(null, { status: 204, headers });
  }

  const authorized = await authorizeRequest(req, deps.expectedToken);
  if (!authorized) {
    return unauthorizedResponse();
  }

  const incomingSessionId = sanitizeSessionId(
    req.headers.get('mcp-session-id'),
  );
  const incomingProto = req.headers.get('mcp-protocol-version');
  const sessionHeaders: Record<string, string> = {};
  if (incomingSessionId) {
    sessionHeaders['Mcp-Session-Id'] = incomingSessionId;
  }
  if (
    incomingProto &&
    (SUPPORTED_PROTOCOL_VERSIONS as readonly string[]).includes(incomingProto)
  ) {
    sessionHeaders['Mcp-Protocol-Version'] = incomingProto;
  }

  if (method === 'GET') {
    const accept = (req.headers.get('accept') ?? '').toLowerCase();
    if (accept.includes('text/event-stream')) {
      const headers = withCorsHeaders({
        ...sessionHeaders,
        Allow: 'POST, DELETE, OPTIONS',
      });
      return new Response(null, { status: 405, headers });
    }

    return jsonResponse(
      200,
      {
        ok: true,
        server: SERVER_INFO.name,
        version: SERVER_INFO.version,
        transport: 'streamable-http',
        stateless: true,
        tools: MCP_TOOL_DEFINITIONS.map((t) => t.name),
      },
      sessionHeaders,
    );
  }

  if (method === 'DELETE') {
    const headers = withCorsHeaders(sessionHeaders);
    return new Response(null, { status: 204, headers });
  }

  if (method === 'POST') {
    let payload: unknown;
    try {
      const text = await req.text();
      if (!text.trim()) {
        return jsonResponse(
          400,
          makeRpcError(null, -32700, 'Parse error: empty body'),
          sessionHeaders,
        );
      }
      payload = JSON.parse(text);
    } catch {
      return jsonResponse(
        400,
        makeRpcError(null, -32700, 'Parse error: invalid JSON'),
        sessionHeaders,
      );
    }

    if (Array.isArray(payload)) {
      if (payload.length === 0) {
        return jsonResponse(
          400,
          makeRpcError(null, -32600, 'Invalid Request: empty batch'),
          sessionHeaders,
        );
      }

      const responses: JsonRpcResponse[] = [];
      for (const item of payload) {
        const res = await processSingleRpcMessage(
          item,
          deps,
          sessionHeaders,
          incomingSessionId,
        );
        if (res !== null) responses.push(res);
      }

      if (responses.length === 0) {
        return new Response(null, {
          status: 202,
          headers: withCorsHeaders(sessionHeaders),
        });
      }

      return jsonResponse(200, responses, sessionHeaders);
    }

    const singleResponse = await processSingleRpcMessage(
      payload,
      deps,
      sessionHeaders,
      incomingSessionId,
    );
    if (singleResponse === null) {
      return new Response(null, {
        status: 202,
        headers: withCorsHeaders(sessionHeaders),
      });
    }

    return jsonResponse(200, singleResponse, sessionHeaders);
  }

  const headers = withCorsHeaders({
    Allow: 'GET, POST, DELETE, OPTIONS',
  });
  return new Response(null, { status: 405, headers });
}
