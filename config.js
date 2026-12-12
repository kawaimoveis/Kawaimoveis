// ===== CONFIGURAÇÃO DO SITE =====
// Troque pelo seu número de WhatsApp: 55 + DDD + número, só números.
window.SITE = {
  whatsapp: "5582996191917",
  creci: "CRECI/AL 11248",
  nome: "Kawã"
};

window.BAIRROS = ["Antares","Barro Duro","Bebedouro","Benedito Bentes","Bom Parto","Canaã","Centro","Chã da Jaqueira","Chã de Bebedouro","Cidade Universitária","Clima Bom","Cruz das Almas","Farol","Feitosa","Fernão Velho","Garça Torta","Gruta de Lourdes","Guaxuma","Ipioca","Jacarecica","Jacintinho","Jaraguá","Jardim Petrópolis","Jatiúca","Levada","Mangabeiras","Mutange","Ouro Preto","Pajuçara","Pescaria","Petrópolis","Pinheiro","Pitanguinha","Poço","Ponta da Terra","Ponta Grossa","Ponta Verde","Pontal da Barra","Prado","Riacho Doce","Rio Novo","Santa Amélia","Santa Lúcia","Santo Amaro","Santos Dumont","São Jorge","Serraria","Tabuleiro do Martins","Trapiche da Barra","Vergel do Lago"];

window.formatarValor = function (n) {
  if (n === null || n === undefined || n === "") return "";
  return Number(n).toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
};

window.linkWhatsApp = function (texto) {
  return "https://wa.me/" + window.SITE.whatsapp + (texto ? "?text=" + encodeURIComponent(texto) : "");
};

// Animação de entrada ao rolar
window.ativarAnimacoes = function () {
  var els = document.querySelectorAll(".reveal:not(.visivel)");
  if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("visivel"); }); return; }
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("visivel"); obs.unobserve(en.target); } });
  }, { threshold: 0.12 });
  els.forEach(function (e) { obs.observe(e); });
};
