import { getStore } from "@netlify/blobs";

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

function autorizado(req) {
  const certa = process.env.ADMIN_SENHA || "";
  const enviada = req.headers.get("x-senha") || "";
  if (!certa || enviada.length !== certa.length) return false;
  let diff = 0;
  for (let i = 0; i < certa.length; i++) diff |= certa.charCodeAt(i) ^ enviada.charCodeAt(i);
  return diff === 0;
}

const TIPOS = ["image/jpeg", "image/png", "image/webp"];

export default async (req) => {
  const store = getStore({ name: "fotos", consistency: "strong" });
  const url = new URL(req.url);

  if (req.method === "GET") {
    const id = url.searchParams.get("id") || "";
    if (!/^[a-f0-9-]{36}$/.test(id)) return new Response("Não encontrado", { status: 404 });
    const r = await store.getWithMetadata(id, { type: "arrayBuffer" });
    if (!r) return new Response("Não encontrado", { status: 404 });
    return new Response(r.data, {
      headers: {
        "content-type": (r.metadata && r.metadata.tipo) || "image/jpeg",
        "cache-control": "public, max-age=31536000, immutable",
      },
    });
  }

  if (req.method === "POST") {
    if (!autorizado(req)) return json({ erro: "Senha incorreta" }, 401);
    const tipo = (req.headers.get("content-type") || "").split(";")[0].trim();
    if (!TIPOS.includes(tipo)) return json({ erro: "Envie a foto em JPG, PNG ou WEBP." }, 400);
    const dados = await req.arrayBuffer();
    if (!dados.byteLength) return json({ erro: "Foto vazia." }, 400);
    if (dados.byteLength > 5 * 1024 * 1024) return json({ erro: "Foto muito grande." }, 413);
    const id = crypto.randomUUID();
    await store.set(id, dados, { metadata: { tipo } });
    return json({ id });
  }

  return json({ erro: "Método não permitido" }, 405);
};

export const config = { path: "/api/fotos" };
