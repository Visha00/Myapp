export default async function handler(request: Request) {
  return new Response(JSON.stringify({ ok: true, logs: [] }), {
    status: 200,
    headers: { 'Content-Type': 'application/json' },
  });
}
