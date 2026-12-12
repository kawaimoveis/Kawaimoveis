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

const texto = (v, max = 200) => (v == null ? "" : String(v).slice(0, max).trim());

function limpar(d, existente) {
  return {
    id: existente ? existente.id : crypto.randomUUID(),
    criadoEm: existente ? existente.criadoEm : new Date().toISOString(),
    atualizadoEm: new Date().toISOString(),
    ativo: d.ativo !== false,
    preco: Math.max(0, Number(d.preco) || 0),
    sufixo: texto(d.sufixo, 30),
    etiqueta: texto(d.etiqueta, 60),
    bairro: texto(d.bairro, 60),
    endereco: texto(d.endereco, 160),
    area: texto(d.area, 20),
    quartos: texto(d.quartos, 10),
    banheiros: texto(d.banheiros, 10),
    vagas: texto(d.vagas, 10),
    descricao: texto(d.descricao, 5000),
    fotos: Array.isArray(d.fotos) ? d.fotos.filter((f) => /^[a-f0-9-]{36}$/.test(f)).slice(0, 40) : [],
    extras: Array.isArray(d.extras)
      ? d.extras.slice(0, 12).map((e) => ({ nome: texto(e && e.nome, 40), valor: texto(e && e.valor, 60) })).filter((e) => e.nome && e.valor)
      : [],
  };
}

export default async (req) => {
  const store = getStore({ name: "imoveis", consistency: "strong" });
  const fotosStore = getStore({ name: "fotos", consistency: "strong" });
  const url = new URL(req.url);
  const lista = (await store.get("lista", { type: "json" })) || [];

  if (req.method === "GET") {
    const id = url.searchParams.get("id");
    if (id) {
      const im = lista.find((i) => i.id === id);
      return im ? json({ imovel: im }) : json({ erro: "Não encontrado" }, 404);
    }
    if (url.searchParams.get("todos")) {
      if (!autorizado(req)) return json({ erro: "Senha incorreta" }, 401);
      return json({ imoveis: lista });
    }
    return json({ imoveis: lista.filter((i) => i.ativo !== false) });
  }

  if (!autorizado(req)) return json({ erro: "Senha incorreta" }, 401);

  if (req.method === "POST") {
    let d;
    try { d = await req.json(); } catch { return json({ erro: "Dados inválidos" }, 400); }
    const idx = d.id ? lista.findIndex((i) => i.id === d.id) : -1;
    const existente = idx >= 0 ? lista[idx] : null;
    const novo = limpar(d, existente);
    if (!novo.preco) return json({ erro: "Coloque o valor do imóvel." }, 400);
    if (!novo.bairro) return json({ erro: "Escolha o bairro." }, 400);
    if (existente) {
      const removidas = (existente.fotos || []).filter((f) => !novo.fotos.includes(f));
      await Promise.all(removidas.map((f) => fotosStore.delete(f)));
      lista[idx] = novo;
    } else {
      lista.unshift(novo);
    }
    await store.setJSON("lista", lista);
    return json({ imovel: novo });
  }

  if (req.method === "DELETE") {
    const id = url.searchParams.get("id");
    const im = lista.find((i) => i.id === id);
    if (!im) return json({ erro: "Não encontrado" }, 404);
    await Promise.all((im.fotos || []).map((f) => fotosStore.delete(f)));
    await store.setJSON("lista", lista.filter((i) => i.id !== id));
    return json({ ok: true });
  }

  return json({ erro: "Método não permitido" }, 405);
};

export const config = { path: "/api/imoveis" };
