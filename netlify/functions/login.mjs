export default async (req) => {
  const certa = process.env.ADMIN_SENHA || "";
  const enviada = req.headers.get("x-senha") || "";
  let ok = !!certa && enviada.length === certa.length;
  if (ok) {
    let diff = 0;
    for (let i = 0; i < certa.length; i++) diff |= certa.charCodeAt(i) ^ enviada.charCodeAt(i);
    ok = diff === 0;
  }
  if (!ok) await new Promise((r) => setTimeout(r, 800)); // dificulta tentativas em sequência
  return new Response(JSON.stringify({ ok }), {
    status: ok ? 200 : 401,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
};

export const config = { path: "/api/login" };
