import { handleMcpRequest } from './mcpHandler.ts';
import { createSupabaseStore } from './supabaseRest.ts';

Deno.serve(async (req: Request): Promise<Response> => {
  const expectedToken = (Deno.env.get('IELTS8_MCP_TOKEN') ?? '').trim();

  return await handleMcpRequest(req, {
    expectedToken,
    createStore: () => {
      const supabaseUrl = (Deno.env.get('SUPABASE_URL') ?? '').trim();
      const serviceRoleKey = (
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      ).trim();
      return createSupabaseStore({ supabaseUrl, serviceRoleKey });
    },
  });
});
