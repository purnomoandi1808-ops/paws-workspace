/**
 * PAWS Pages Function - List Ollama Models
 * Deployed at /api/tags on Cloudflare Pages
 */

export const onRequest = async ({ request, env }) => {
  const corsHeaders = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Content-Type': 'application/json',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders, status: 204 });
  }

  const ollamaUrl = env.OLLAMA_BASE_URL || 'https://ebooks-personal-surprising-historical.trycloudflare.com';

  try {
    const response = await fetch(`${ollamaUrl}/api/tags`, {
      headers: { 'Accept': 'application/json' },
    });

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: `Ollama returned ${response.status}`, models: [] }),
        { status: 502, headers: corsHeaders }
      );
    }

    const data = await response.json();
    return new Response(JSON.stringify(data), { status: 200, headers: corsHeaders });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message, models: [] }),
      { status: 502, headers: corsHeaders }
    );
  }
};
