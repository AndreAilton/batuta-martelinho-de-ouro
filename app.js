{
// ===== CONFIGURAÇÃO: troque pelos dados da oficina =====
const WHATSAPP = ""; // ex.: "5511999999999". Vazio: o site só mostra a mensagem para copiar.
const PRECO = { base: 120, porCm: 22, extraPorAmassado: .55, vinco: 1.4, alto: 1.15 }; // valores de exemplo
const GIRO = .7; // velocidade do carro girando sozinho: .7 dá uma volta em 9 segundos
const PARTES = [["porta", "Porta"], ["paralama", "Para-lama"], ["traseira", "Lateral traseira"], ["capo", "Capô"], ["teto", "Teto"]];
const CORES = [["Laranja", "#ff7300"], ["Preto", "#0d1013"], ["Prata", "#8b9299"]]; // a primeira é a cor inicial
const MODELOS = [["esportivo", "Esportivo"], ["hatch", "Hatch"], ["seda", "Sedã"], ["suv", "SUV"], ["picape", "Picape"]]; // o primeiro é o modelo inicial
const TIPOS = [ // nome, texto, resultado, cor do selo, dados levados ao medidor
  ["Batida leve", "Porta do carro ao lado, carrinho de mercado, encostada na vaga. Marca redonda e rasa, com a tinta inteira.", "Costuma sair fácil", "#e8eaed", { parte: "porta", tam: 4, qtd: 1, vinco: false, trinca: false }],
  ["Granizo", "Vários pontos pequenos no capô e no teto. Cada um é desamassado separado, por isso leva mais tempo.", "Sai, ponto por ponto", "#e8eaed", { parte: "capo", tam: 2, qtd: 10, vinco: false, trinca: false }],
  ["Vinco", "Uma linha marcada, de quando algo raspa ou bate de quina. A lata fica dobrada e resiste mais para voltar.", "Sai com mais trabalho", "#d6a23c", { parte: "porta", tam: 8, qtd: 1, vinco: true, trinca: false }],
  ["Bolada", "Área larga e rasa, sem quina. Bola, cotovelo ou alguém que se apoiou na lataria.", "Costuma sair fácil", "#e8eaed", { parte: "capo", tam: 14, qtd: 1, vinco: false, trinca: false }],
  ["Batida na borda", "Perto do fim da porta, onde a chapa é dobrada e mais dura. A ferramenta quase não tem por onde entrar.", "Depende do acesso", "#d6a23c", { parte: "porta", tam: 5, qtd: 1, vinco: true, trinca: false }],
  ["Batida forte", "Funda, com a chapa esticada e muitas vezes a tinta trincada. Aí o martelinho não resolve sozinho.", "Caso de funilaria", "#7a2a22", { parte: "porta", tam: 18, qtd: 1, vinco: true, trinca: true }]];
const FATOS = [["Tinta", "original vale mais na hora de vender o carro"], ["Zero", "massa plástica em cima da lata"], ["Luz", "listrada é o que mostra se ficou reto"], ["Por trás", "é por onde a maior parte do conserto acontece"], ["Rápido", "é tirar logo: amassado não conserta sozinho"], ["Vinco", "dá mais trabalho do que amassado redondo"], ["Foto", "de lado, com reflexo, ajuda no orçamento"], ["Trincou", "a tinta? Aí o caminho é a funilaria"]];

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches, fino = matchMedia("(pointer: fine)").matches;
const lim = (a, b, v) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, suave = t => t * t * (3 - 2 * t);
const temGsap = !!(window.gsap && window.ScrollTrigger);
const rs = v => "R$ " + v.toLocaleString("pt-BR");
const cadaQuadro = f => { if (temGsap) gsap.ticker.add(f); else { const g = t => { f(t / 1000); requestAnimationFrame(g); }; requestAnimationFrame(g); } };

// ===== MEDIDOR =====
const st = { parte: "porta", tam: 4, qtd: 1, vinco: false, trinca: false, cor: 0, modelo: MODELOS[0][0] };
let salvo = null; try { salvo = JSON.parse(localStorage.getItem("batuta")); } catch {}
$("#partes").innerHTML = PARTES.map(([v, n], i) => `<label><input type="radio" name="parte" id="p-${v}" value="${v}" ${i ? "" : "checked"}><span>${n}</span></label>`).join("");
$$(".troca").forEach(el => el.innerHTML = `<div class="tg modelos" role="group" aria-label="Modelo do carro">${MODELOS.map(([v, n]) => `<button type="button" data-modelo="${v}">${n}</button>`).join("")}</div><div class="tg tons" role="group" aria-label="Cor do carro">${CORES.map(([n, c], i) => `<button type="button" style="--k:${c}" data-cor="${i}" aria-label="${n}"><i></i><span>${n}</span></button>`).join("")}</div>`);
let pintaCarro = () => {}, laudo = {};
const campos = () => { $("#p-" + st.parte).checked = true; $("#tam").value = st.tam; $("#qtd").value = st.qtd; $("#vinco").checked = st.vinco; $("#trinca").checked = st.trinca; };
function mede() {
  const { tam: t, qtd: q } = st, alto = st.parte === "capo" || st.parte === "teto";
  $("#tamo").textContent = `${t} cm, ${t < 3 ? "uma moeda" : t < 6 ? "uma tampinha" : t < 9 ? "uma bola de tênis" : t < 14 ? "a palma da mão" : "um prato de sobremesa"}`;
  $("#qtdo").textContent = q === 10 ? "10 ou mais" : q;
  const p = (PRECO.base + t * PRECO.porCm) * (1 + (q - 1) * PRECO.extraPorAmassado) * (st.vinco ? PRECO.vinco : 1) * (alto ? PRECO.alto : 1), d = v => Math.round(v / 10) * 10, h = (.6 + t * .13) * (1 + (q - 1) * .5) * (st.vinco ? 1.5 : 1);
  const tempo = h <= 1.5 ? "Cerca de 1 hora" : h <= 4 ? `Cerca de ${Math.round(h)} horas` : h <= 8 ? "Fica pronto no mesmo dia" : `Uns ${Math.ceil(h / 8)} dias de serviço`;
  if (st.trinca) laudo = { v: "Aqui é funilaria", p: "Com a tinta trincada, a chapa precisa de reparo com pintura. Traga para confirmar o tamanho.", t: "Martelinho não resolve", c: "#6b2620" };
  else if (t > 15 || st.vinco && t > 9) laudo = { v: "Só olhando de perto", p: "Pode dar, mas a chapa talvez tenha esticado. Uma foto de lado, com reflexo, já ajuda.", t: "Precisa de avaliação", c: "#3a4047" };
  else laudo = { v: `${rs(d(p * .88))} a ${rs(d(p * 1.15))}`, p: "Dá para fazer sem pintura. O valor é uma estimativa de exemplo e muda conforme o acesso à peça.", t: tempo, c: "#0d0f11" };
  $("#ver").textContent = laudo.v; $("#porque").textContent = laudo.p; $("#tempo").textContent = laudo.t; $("#laudo").style.setProperty("--v", laudo.c);
  $$("[data-cor]").forEach(b => b.setAttribute("aria-pressed", +b.dataset.cor === st.cor)); $$("[data-modelo]").forEach(b => b.setAttribute("aria-pressed", b.dataset.modelo === st.modelo)); pintaCarro(CORES[st.cor][1]);
  document.documentElement.style.setProperty("--carro", CORES[st.cor][1]); document.documentElement.classList.toggle("escuro", CORES[st.cor][0] === "Preto"); document.documentElement.classList.toggle("claro", CORES[st.cor][0] === "Prata");
  $("#ficha").innerHTML = [["Peça", PARTES.find(x => x[0] === st.parte)[1]], ["Tamanho", t + " cm"], ["Quantidade", q === 10 ? "10 ou mais" : q], ["Vinco", st.vinco ? "Sim" : "Não"], ["Tinta", st.trinca ? "Trincada" : "Inteira"], ["Previsão", laudo.v]].map(([a, b]) => `<li><span>${a}</span><span>${b}</span></li>`).join("");
  if (!$("#msg").hidden) mensagem();
  try { localStorage.setItem("batuta", JSON.stringify(st)); } catch {}
}
$("#partes").onchange = e => { st.parte = e.target.value; mede(); };
$("#tam").oninput = e => { st.tam = +e.target.value; mede(); }; $("#qtd").oninput = e => { st.qtd = +e.target.value; mede(); };
$("#vinco").onchange = e => { st.vinco = e.target.checked; mede(); }; $("#trinca").onchange = e => { st.trinca = e.target.checked; mede(); };
document.addEventListener("click", e => { const b = e.target.closest("[data-cor]"); const m = e.target.closest("[data-modelo]"); if (b) st.cor = +b.dataset.cor; if (m) st.modelo = m.dataset.modelo; if (b || m) mede(); });

// ===== TIPOS DE AMASSADO =====
$("#tiposl").innerHTML = TIPOS.map(([n, d, v, c, m], i) => `<article class="tipo"><div class="tv"><div class="an" data-an="tipo" data-t="${i}"><svg><use href="#carro"/></svg></div>${m.trinca ? "" : `<img src="midia/t${i}d.webp" alt="" loading="lazy">`}<img class="marca" src="midia/t${i}a.webp" alt="Exemplo de ${n.toLowerCase()} na lataria" loading="lazy"><span style="--v:${c};--vt:${m.trinca ? "#fff" : "#0d0f11"}">${v}</span></div><h3>${n}</h3><p>${d}</p><div class="bs">${m.trinca ? "" : `<button class="b ouro" data-liso="${i}" aria-label="Desamassar: ${n}">Desamassar</button>`}<a href="#medidor" data-medir="${i}">Medir um assim</a></div></article>`).join("");
const tipoLiso = TIPOS.map(() => false);
$("#tiposl").addEventListener("click", e => {
  const b = e.target.closest("[data-liso]"), a = e.target.closest("[data-medir]");
  if (b) { const i = +b.dataset.liso, l = tipoLiso[i] = !tipoLiso[i]; b.closest(".tipo").classList.toggle("liso", l); b.textContent = l ? "Amassar" : "Desamassar"; b.setAttribute("aria-label", `${b.textContent}: ${TIPOS[i][0]}`); }
  if (a) { Object.assign(st, TIPOS[a.dataset.medir][4]); campos(); mede(); }
});

// ===== FOTO OU CARRO 3D =====
$$(".ver").forEach(g => g.onclick = e => {
  const b = e.target.closest("button"); if (!b) return; const s = g.closest("section"); s.dataset.ver = b.dataset.ver;
  g.querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b));
  if (b.dataset.mostra) s.querySelectorAll(".par").forEach(p => p.hidden = p.dataset.par !== b.dataset.mostra);
  if (temGsap) ScrollTrigger.refresh();
});

// ===== LISTAS REPETIDAS =====
$("#t0").innerHTML = ["Porta", "Capô", "Teto", "Para-lama", "Granizo", "Sem repintar", "Sem massa"].map(x => `<span>${x}</span><span style="color:var(--ouro)" aria-hidden="true">/</span>`).join("").repeat(4);
{ const cor = ["", "--g:#0d0f11;--t:#f0cf83", "--g:#c6cbd1", "--g:#d6a23c"], fx = a => a.map(([n, d], i) => `<div class="fx" style="${cor[i % 4]}"><span class="g">${n}</span><span>${d}</span></div>`).join(""); $("#n1").innerHTML = fx(FATOS.slice(0, 4)).repeat(4); $("#n2").innerHTML = fx(FATOS.slice(4)).repeat(4); }

// ===== ORÇAMENTO =====
const iso = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-");
{ const d = new Date(); $("#fd").min = iso(d); d.setDate(d.getDate() + 1); if (d.getDay() === 0) d.setDate(d.getDate() + 1); $("#fd").value = iso(d); }
let texto = "";
function mensagem() {
  const [a, m, d] = $("#fd").value.split("-").map(Number), dia = new Date(a, m - 1, d).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" });
  texto = `Olá! Sou ${$("#fn").value.trim()} e tenho um ${$("#fc").value.trim()}. Posso levar o carro ${dia}, ${$("#fh").value}?\n\nPeça: ${PARTES.find(x => x[0] === st.parte)[1]}\nTamanho: ${st.tam} cm\nQuantidade: ${st.qtd === 10 ? "10 ou mais" : st.qtd}\nVinco: ${st.vinco ? "sim" : "não"}\nTinta trincada: ${st.trinca ? "sim" : "não"}`;
  if ($("#fo").value.trim()) texto += "\nComo foi: " + $("#fo").value.trim(); texto += "\n\nVou mandar as fotos em seguida."; $("#msg").textContent = texto;
}
$("#f").onsubmit = e => {
  e.preventDefault(); const v = $("#fd").value, dd = v && new Date(v + "T12:00").getDay(); let m = "";
  if ($("#fn").value.trim().length < 2) m = "Escreva seu nome."; else if ($("#fc").value.trim().length < 2) m = "Diga qual é o carro."; else if (!v || v < iso(new Date())) m = "Escolha um dia a partir de hoje."; else if (dd === 0) m = "Domingo a oficina não abre. Escolha outro dia."; else if (dd === 6 && $("#fh").value === "à tarde") m = "No sábado a oficina fecha ao meio-dia. Escolha de manhã.";
  $("#erro").textContent = m; if (m) return; $("#msg").hidden = $("#copia").hidden = false; mensagem(); $("#copia").textContent = WHATSAPP ? "Enviar pelo WhatsApp" : "Copiar mensagem"; vai(".ficha", -110);
};
$("#copia").onclick = async () => {
  if (WHATSAPP) { const a = document.createElement("a"); a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`; a.target = "_blank"; a.rel = "noopener"; a.click(); return; }
  try { await navigator.clipboard.writeText(texto); $("#copia").textContent = "Copiada"; } catch { getSelection().selectAllChildren($("#msg")); $("#copia").textContent = "Selecionada, copie com Ctrl+C"; }
};

// ===== ROLAGEM E MENU =====
let lenis = null;
const vai = (a, o = 0) => { const el = $(a); if (lenis) lenis.scrollTo(el, { offset: o }); else el.scrollIntoView({ behavior: calmo ? "auto" : "smooth" }); };
if (temGsap) { gsap.registerPlugin(ScrollTrigger); if (window.Lenis && !calmo) { lenis = new Lenis({ lerp: .2 }); lenis.on("scroll", ScrollTrigger.update); gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); } }
document.addEventListener("click", e => { const a = e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); $("#nav").classList.remove("aberto"); $("#menu").setAttribute("aria-expanded", "false"); vai(a.getAttribute("href")); });
$("#menu").onclick = () => $("#menu").setAttribute("aria-expanded", $("#nav").classList.toggle("aberto"));
let ult = 0; addEventListener("scroll", () => { if (Math.abs(scrollY - ult) < 6) return; $("#nav").classList.toggle("some", scrollY > ult && scrollY > 300 && !$("#nav").classList.contains("aberto")); ult = scrollY; }, { passive: true });

// ===== BORDAS QUE DESAMASSAM =====
// Cada seção começa com a borda de cima amassada; a rolagem deixa reta.
const TOPO = [["#granizo", "#0d0f11"], ["#tipos", "#2b3036"], ["#medidor", "#e8eaed"], ["#antes", "#f6f7f8"], ["#mao", "#e8eaed"], ["#ferramentas", "#0d0f11"], ["#fatos", "#1a1d21"], ["#orcamento", "#e8eaed"], ["footer", "#0b0d0f"]];
TOPO.forEach(([q, c], k) => {
  const s = $(q); s.insertAdjacentHTML("afterbegin", `<svg class="borda" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true"><path fill="${c}"/></svg>`); const p = s.querySelector(".borda path");
  const pts = [[180, 150, .9], [470, 210, .55], [760, 130, 1], [1060, 230, .7], [1310, 120, .85]].map(([x, l, h]) => [(x + k * 137) % 1200 + 120, l, h]).sort((a, b) => a[0] - b[0]);
  const des = a => { let d = "M0 0H1440V2"; const n = 90; for (let i = n; i >= 0; i--) { const x = i * 1440 / n; let y = 2; for (const [cx, l, h] of pts) y += 34 * h * a * Math.exp(-(((x - cx) / (l * .55)) ** 2)); d += `L${x} ${Math.min(118, y).toFixed(1)}`; } p.setAttribute("d", d + "Z"); };
  if (temGsap && !calmo) { des(1); ScrollTrigger.create({ trigger: s, start: "top 92%", end: "top 12%", onUpdate: t => des(1 - suave(t.progress)) }); } else des(0);
});

// ===== PASSOS =====
const como = { p: 0, passo: 0 }, passos = $$(".passo"), barras = $$(".barra b"); let atual = -1;
function passo(n) {
  if (n === atual) return; const dir = n > atual ? 1 : -1; passos.forEach((p, i) => p.style.visibility = i === n ? "visible" : "hidden");
  if (temGsap && !calmo && atual >= 0) { gsap.fromTo(passos[n].querySelectorAll(".l>span"), { yPercent: 115 * dir }, { yPercent: 0, duration: .8, ease: "expo.out", stagger: .07, overwrite: true }); gsap.fromTo(passos[n].querySelector("p"), { y: 26 * dir, opacity: 0 }, { y: 0, opacity: 1, duration: .6, overwrite: true }); }
  atual = como.passo = n;
}
passo(0);
const PASSOS = [0, .16, .32, .48, .84, 1]; // onde cada passo começa na rolagem; o martelo tem o trecho maior
const andou = p => { como.p = p; let n = 0; while (n < 4 && p >= PASSOS[n + 1]) n++; passo(n); barras.forEach((b, i) => b.style.transform = `scaleX(${lim(0, 1, (p - PASSOS[i]) / (PASSOS[i + 1] - PASSOS[i]))})`); };

// ===== ENTRADAS =====
const sair = () => { $("#carga")?.classList.add("ok"); if (calmo) $("#carga")?.remove(); };
if (temGsap) {
  ScrollTrigger.create({ trigger: "#como", start: "top top", end: "bottom bottom", onUpdate: s => andou(s.progress) });
  if (!calmo) {
    $$("#carga i").forEach((i, k) => gsap.delayedCall(.12 + k * .15, () => i.classList.add("on")));
    gsap.delayedCall(1.45, () => { sair(); gsap.from(".cab .lead,.cab .bs", { y: 28, duration: .9, ease: "expo.out", stagger: .08, delay: .35 }); gsap.from(".porca", { scale: 0, rotate: -180, duration: .9, ease: "back.out(1.7)", delay: .7, clearProps: "scale,rotate" }); });
    $$(".s:not(#como) h2").forEach(h => gsap.from(h.querySelectorAll(".l>span"), { yPercent: 115, duration: 1.05, ease: "expo.out", stagger: .09, scrollTrigger: { trigger: h, start: "top 86%", once: true } }));
    const ent = (q, v, t) => gsap.from(q, { duration: 1, ease: "expo.out", stagger: .06, clearProps: "transform", ...v, scrollTrigger: { trigger: t, start: "top 85%", once: true } });
    ent(".tipo", { y: 70 }, "#tiposl"); ent("form", { y: 70, rotate: -2 }, "form"); ent(".laudo", { y: 50 }, ".laudo");
    gsap.from("#nome i", { y: () => -innerHeight * .6, duration: 1.3, ease: "bounce.out", stagger: .07, scrollTrigger: { trigger: "#nome", start: "top 96%", once: true } });
    gsap.fromTo(".foto img", { yPercent: 0 }, { yPercent: -10, ease: "none", scrollTrigger: { trigger: ".foto", start: "top bottom", end: "bottom top", scrub: true } });
    if (fino) {
      const po = $(".porca"), px = gsap.quickTo(po, "x", { duration: .9, ease: "power3" }), py = gsap.quickTo(po, "y", { duration: .9, ease: "power3" }), cx = gsap.quickTo("#cur", "x", { duration: .3, ease: "power3" }), cy = gsap.quickTo("#cur", "y", { duration: .3, ease: "power3" });
      addEventListener("pointermove", e => { px((e.clientX / innerWidth - .5) * 40); py((e.clientY / innerHeight - .5) * 40); cx(e.clientX); cy(e.clientY); });
      addEventListener("pointerover", e => { const a = e.target.closest("[data-cur]"); $("#cur").classList.toggle("on", !!a); if (a) $("#cur span").textContent = a.dataset.cur; });
    }
  } else sair();
} else { sair(); passos.forEach(p => { p.style.visibility = "visible"; p.style.gridArea = "auto"; p.style.marginBottom = "40px"; }); $("#como").style.height = $(".preso").style.height = "auto"; $(".preso").style.padding = "120px 0 60px"; $(".barra").hidden = $("#como .an").hidden = true; }
setTimeout(sair, 5000);

// ===== ANTES E DEPOIS =====
const corteF = () => { const k = $("#corte").value + "%"; $("#linha").style.left = k; $("#antes .div").style.setProperty("--k", k); }; $("#corte").oninput = corteF;

// ===== VÍDEOS =====
// Só tocam quando estão na tela; quem pede menos movimento vê a imagem parada.
const naTela = new Set(); let filmeParado = calmo;
const tocaVideos = () => $$("video").forEach(v => { const vai = naTela.has(v) && (v.id === "filme" ? !filmeParado : !calmo && !(v.id === "chuva" && $("#granizo").classList.contains("limpo"))); if (vai && v.paused) v.play().catch(() => {}); else if (!vai && !v.paused) v.pause(); });
const obVideo = new IntersectionObserver(es => { es.forEach(e => naTela[e.isIntersecting ? "add" : "delete"](e.target)); tocaVideos(); }, { rootMargin: "120px" }); $$("video").forEach(v => obVideo.observe(v));
const botaoFilme = () => $("#para").textContent = filmeParado ? "Ver o vídeo" : "Pausar"; botaoFilme();
$("#para").onclick = () => { filmeParado = !filmeParado; botaoFilme(); tocaVideos(); };

// ===== GRANIZO =====
// Chove sempre. "Restaurar" para a chuva, o martelo passa em cada marca e, depois de uma pausa, volta a chover.
const ch = { fase: "chuva", m: new Array(10).fill(0), t: 0, i: 0, bate: 0 }, BATIDA = .5, PAUSA = 7; // segundos por marca e de descanso
{
  const cv = $("#gelo"), g = cv.getContext("2d"), pd = [], b = $("#restaura"); let W = 0, H = 0, vis = false, dz = "", ant = 0, prox = 0;
  const md = () => { const d = Math.min(devicePixelRatio, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); }; addEventListener("resize", md); md();
  const ob = new IntersectionObserver(([e]) => vis = e.isIntersecting); ob.observe(cv);
  const fase = f => { ch.fase = f; ch.t = 0; $("#granizo").classList.toggle("limpo", f !== "chuva"); tocaVideos(); b.setAttribute("aria-disabled", f === "conserto"); b.textContent = f === "chuva" ? "Restaurar o carro" : f === "conserto" ? "Restaurando" : "Chover de novo"; };
  b.onclick = () => { if (ch.fase === "chuva") { if (ch.m.every(v => v < .05)) return; ch.de = ch.m.slice(); fase("conserto"); if (calmo) { ch.m.fill(0); fase("pronto"); } } else if (ch.fase === "pronto") fase("chuva"); };
  if (calmo) ch.m.fill(1);
  cadaQuadro(t => {
    const dt = Math.min(.1, t - ant); ant = t; if (!vis) return; const k = dt * 60; ch.t += dt;
    if (ch.fase === "chuva") { if (!calmo) { prox -= dt; if (prox < 0) { prox = .16; const i = Math.random() * 10 | 0; ch.m[i] = Math.min(1, ch.m[i] + .34); } } else if (ch.t > .2) ch.m.fill(1); }
    else if (ch.fase === "conserto") {
      const u = ch.t / BATIDA; ch.i = Math.min(9, u | 0); const f = u - ch.i; ch.bate = f < .5 ? Math.pow(f / .5, 3) : 1 - suave(lim(0, 1, (f - .5) / .5));
      for (let i = 0; i < 10; i++) ch.m[i] = ch.de[i] * (1 - suave(lim(0, 1, (u - i - .5) / .16))); if (u >= 10) fase("pronto");
    } else if (ch.t > PAUSA && !calmo) fase("chuva");
    const n = Math.round(ch.m.reduce((a, v) => a + v, 0) / 10 * 48), d = ch.fase === "conserto" ? "A chuva parou. Uma batida em cada marca." : ch.fase === "pronto" ? "Lata lisa de novo, com a tinta de fábrica." : n < 16 ? "marcas na lataria, e contando." : "marcas na lataria. Capô e teto levam a pior.";
    $("#pedras").textContent = n; if (d !== dz) $("#diz").textContent = dz = d;
    if (ch.fase === "chuva" && !calmo) for (let i = Math.random() * 4.5 * k; i > 1; i--) pd.push({ x: Math.random() * W * 1.1, y: -20 - Math.random() * 60, v: 11 + Math.random() * 9, r: 2.5 + Math.random() * 6, c: H * mix(.72, .98, Math.random()), b: 0 });
    g.clearRect(0, 0, W, H);
    for (let i = pd.length - 1; i >= 0; i--) { const p = pd[i]; p.y += p.v * k; p.x -= (p.b ? -1.2 : 1.6) * k; if (p.b) p.v += .7 * k; if (p.y > p.c) { if (p.b || Math.random() < .4) { pd.splice(i, 1); continue; } p.b = 1; p.y = p.c; p.v *= -.32; } g.fillStyle = "#cfe6f2"; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); g.fillStyle = "#fff"; g.beginPath(); g.arc(p.x - p.r * .25, p.y - p.r * .3, p.r * .55, 0, 7); g.fill(); }
  });
}

// ===== ÓRBITA =====
{
  const box = $("#orb"), N = [["haste", "Haste de aço"], ["lamp", "Luz listrada"], ["ventosa", "Ventosa"], ["ponta", "Ponteira"], ["cola", "Cola quente"], ["espat", "Espátula"], ["regua", "Relógio medidor"], ["pano", "Pano de acabamento"]];
  const sats = N.map(([i, n], k) => { const el = document.createElement("div"); el.className = "sat"; el.innerHTML = `<b><img src="midia/f-${i}.webp" alt="" width="280" height="280" draggable="false"></b>${n}`; box.append(el); return { el, fora: k % 2, a: k / N.length * Math.PI * 2 }; });
  let ang = 0, vel = 0, x0 = null, vis = true; const o2 = new IntersectionObserver(([e]) => vis = e.isIntersecting); o2.observe(box);
  box.addEventListener("pointerdown", e => { x0 = e.clientX; box.setPointerCapture(e.pointerId); }); box.addEventListener("pointermove", e => { if (x0 === null) return; vel = -(e.clientX - x0) * .004; x0 = e.clientX; }); for (const t of ["pointerup", "pointercancel"]) box.addEventListener(t, () => x0 = null);
  cadaQuadro(() => { if (!vis) return; ang += vel + (calmo || x0 !== null ? 0 : .0022); vel *= .94; const w = box.clientWidth, h = box.clientHeight, m = sats[0].el.offsetWidth / 2; for (const s of sats) { const a = s.a + ang, fr = (Math.sin(a) + 1) / 2, rx = Math.min(w * (s.fora ? .48 : .36), w / 2 - m), ry = h * (s.fora ? .4 : .33); s.el.style.transform = `translate(-50%,-50%) translate(${Math.cos(a) * rx}px,${Math.sin(a) * ry}px) scale(${.72 + fr * .3})`; s.el.style.zIndex = fr > .5 ? 22 : 1; } });
}

// ===== CENA 3D =====
// Um único canvas fixo; cada bloco .an marca onde o objeto aparece.
if (window.THREE) try {
  const T = THREE; T.ColorManagement.enabled = true;
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.autoClear = false; r.outputEncoding = T.sRGBEncoding; $("#palco").append(r.domElement);
  const cena = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, -4000, 4000), pm = new T.PMREMGenerator(r);
  // ambiente: estúdio com barras de luz, como a luz de inspeção
  const amb = (fundo, barras) => { const e = new T.Scene(); e.background = new T.Color(fundo); for (const [c, i, x, y, z, w, h] of barras) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); e.add(m); } return pm.fromScene(e, 0).texture; };
  const est = []; for (let i = 0; i < 10; i++) { const a = mix(-.75, 1.75, i / 9); est.push(["#fff8ea", i < 4 ? 2.6 : 5.5, 0, Math.sin(a) * 8, Math.cos(a) * 8, 22, i < 4 ? .62 : .5]); } est.push(["#cfe9f5", 1.1, 0, -7, 3, 20, 6], ["#fff", 2.2, 9, 2, 0, 1.2, 5], ["#fff", 2.2, -9, 2, 0, 1.2, 5]);
  cena.environment = amb("#59646c", est);
  const sol = new T.DirectionalLight("#fff4e2", .75); sol.position.set(-500, 900, 900); cena.add(sol);

  // material com amassados calculados na placa de vídeo
  const ND = 10, comAmassado = (m, u) => { m.onBeforeCompile = s => { s.uniforms.uD = u.uD; s.uniforms.uR = u.uR;
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nuniform vec4 uD[${ND}]; uniform float uR[${ND}]; varying vec2 vSomb;`)
      .replace("#include <beginnormal_vertex>", `#include <beginnormal_vertex>\nfloat afunda=0.; vec3 grad=vec3(0.); for(int i=0;i<${ND};i++){ if(uD[i].w>0.0005){ vec3 q=position-uD[i].xyz; float rr=uR[i]*uR[i]; float g=uD[i].w*exp(-dot(q,q)/rr); afunda+=g; grad+=g*(-2./rr)*q; } } grad-=objectNormal*dot(grad,objectNormal); vec3 nOrig=objectNormal; objectNormal=normalize(objectNormal+grad); vSomb=vec2(objectNormal.y-nOrig.y,length(grad));`)
      .replace("#include <begin_vertex>", `#include <begin_vertex>\ntransformed-=nOrig*afunda;`);
    // no carro, a parte de cima da marca escurece e a de baixo clareia, como numa lata de verdade
    if (u === uC) s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vSomb;").replace("#include <dithering_fragment>", "#include <dithering_fragment>\ngl_FragColor.rgb*=1.+clamp(vSomb.x*1.1,-.62,.4)-min(.2,vSomb.y*.16);"); }; return m; };
  const uni = () => ({ uD: { value: Array.from({ length: ND }, () => new T.Vector4()) }, uR: { value: new Array(ND).fill(.1) } });
  const poe = (u, l) => { for (let i = 0; i < ND; i++) { const d = l[i]; if (d) { u.uD.value[i].set(d[0], d[1], d[2], d[4]); u.uR.value[i] = d[3]; } else u.uD.value[i].w = 0; } };
  const uC = uni();
  const tela = (w, h, f) => { const c = document.createElement("canvas"); c.width = w; c.height = h; f(c.getContext("2d"), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t; };
  const curva = P => x => { let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, b] = [P[i], P[i + 1]], m = k => k <= 0 || k >= P.length - 1 ? 0 : (P[k + 1][1] - P[k - 1][1]) / (P[k + 1][0] - P[k - 1][0]), h = b[0] - a[0], t = lim(0, 1, (x - a[0]) / h), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * a[1] + (t3 - 2 * t2 + t) * h * m(i) + (-2 * t3 + 3 * t2) * b[1] + (t3 - t2) * h * m(i + 1); };
  const casca = (nx, nv, f, uvf) => { const p = [], uv = [], ix = []; for (let i = 0; i <= nx; i++) for (let j = 0; j <= nv; j++) { const v = f(i / nx, j / nv * 2 - 1); p.push(...v); uv.push(...uvf(v, i / nx, j / nv * 2 - 1)); } for (let i = 0; i < nx; i++) for (let j = 0; j < nv; j++) { const a = i * (nv + 1) + j, b = a + nv + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g; };

  // ----- carros: cinco modelos feitos por código, sem marca nem emblema -----
  // Medidas em metros. x vai da traseira (-L) à frente (L). Cada curva é uma lista de pontos [x, valor].
  const PRETO = "#0b1013", tampaP = (g, c) => p => { g.fillStyle = PRETO; c(p, 1); g.fill(); }, risca = (g, c, cor, l) => p => { g.strokeStyle = cor; g.lineWidth = l; c(p); g.stroke(); };
  const FORMAS = {
    esportivo: {
      L: 2.35, RX: [1.33, -1.38], RA: [.41, .43], RY: [.35, .365], bitola: [.845, .87], perfil: .085, saia: .15, cava: .085, curva: [.44, .9], base: .64, bico: .27, rabo: .55, miolo: [3.2, .36, -.25, .35], retro: [.62, .865, .95],
      capo: [[-2.35, .84], [-2, .9], [-1.2, .86], [-.4, .76], [.5, .72], [1, .67], [1.5, .58], [2, .45], [2.35, .35]],
      crista: [[-2.35, .87], [-2, .96], [-1.4, .985], [-.8, .88], [-.2, .77], [.5, .74], [1, .79], [1.35, .835], [1.75, .7], [2.05, .54], [2.35, .38]],
      ombro: [[-2.35, .78], [-1.9, .87], [-1.4, .89], [-.8, .78], [0, .68], [.6, .67], [1, .74], [1.35, .785], [1.75, .635], [2.05, .47], [2.35, .32]],
      larg: [[-2.35, .92], [-1.9, 1], [-1.4, 1.03], [-.7, .98], [0, .945], [.7, .945], [1.3, 1], [1.8, .97], [2.1, .92], [2.35, .86]],
      teto: [[-1.95, .895], [-1.5, 1.0], [-.9, 1.09], [-.35, 1.135], [.08, 1.125], [.45, 1.0], [.8, .82], [1.12, .645]], cabB: [[-1.95, .5], [-1.2, .64], [-.6, .76], [0, .8], [.6, .79], [1.12, .7]], cabT: [[-1.95, .42], [-1.2, .45], [-.3, .5], [.2, .53], [.7, .6], [1.12, .64]],
      p: [.2, .5], borda: [.74, .5], hood: 1.35, tetoX: -.2, pl: [1.3, .33], tr: [-1.5, .39], kw: 1, kh: 1, yc: .56, graos: M => [M.pCorpo(-1.6, .27), M.pCorpo(-1.75, .37)],
      corpo: (g, c) => { const FAROL = [[1.62, .345], [1.78, .22], [2.16, .2], [2.2, .3], [2.0, .43]]; g.fillStyle = "#0d1216"; const f = p => { c(p, 1); g.fill(); };
    f([[-3, 0], [-3, .955], [3, .955], [3, 1.1], [-3, 1.1]].slice(1)); f([[-.5, .72], [-.86, .515], [-.98, .55], [-.93, .8], [-.74, .9]]); f([[-.62, .2], [-1.12, .19], [-1.2, .27], [-.8, .3]]); f(FAROL); f([[1.55, .06], [2.02, .1], [2.0, .15], [1.6, .14]]);
    g.strokeStyle = "#141b20"; g.lineWidth = 5; c([[.84, .3], [.86, .5], [.7, .92], [-.36, .92], [-.5, .7], [-.55, .5], [-.5, .3]]); g.stroke(); g.lineWidth = 4; c([[.98, .19], [1.7, .17], [2.24, .1], [2.26, 0]]); g.stroke(); c([[-1.95, .0], [-1.95, .3], [-1.3, .33]]); g.stroke(); },
      luz: (g, c) => { g.strokeStyle = "#fff"; g.lineWidth = 11; c([[1.72, .33], [1.93, .31], [2.13, .23]]); g.stroke(); c([[1.93, .31], [2.05, .39]]); g.stroke(); },
      cab: (g, c) => { g.fillStyle = "#10191f"; const f = p => { c(p, 1); g.fill(); }; f([[.12, -.1], [.12, .42], [.3, .5], [1.06, .56], [1.2, .5], [1.2, -.1]]); f([[.86, .97], [.26, .6], [-.4, .6], [-.8, .82], [-.72, .97]]); f([[-.5, -.1], [-.5, .34], [-1.85, .36], [-1.85, -.1]]); g.strokeStyle = "#fff"; g.lineWidth = 9; c([[-.16, .58], [-.2, 1]]); g.lineWidth = 6; g.strokeStyle = "#0a1014"; g.stroke(); g.strokeStyle = "#3a474f"; g.lineWidth = 12; for (let x = -.66; x > -1.8; x -= .19) { c([[x, 0], [x - .07, .3]]); g.stroke(); } },
      frente: (g, c) => { g.fillStyle = "#0b1013"; c([[.24, .155], [.36, .285], [.8, .315], [.86, .2], [.8, .15]], 1); g.fill(); c([[0, .15], [.2, .15], [.12, .2], [0, .2]], 1); g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 13; c([[.42, .15], [.56, .235], [.82, .245]]); g.stroke(); }, luzF: () => {},
      tras: (g, c) => { g.fillStyle = "#0b1013"; c([[0, .3], [.9, .3], [.95, .5], [.88, .75], [.3, .75], [.22, .66], [0, .66]], 1); g.fill(); g.strokeStyle = "#2b353b"; g.lineWidth = 3; for (let y = .36; y < .64; y += .055) { c([[0, y], [.44, y]]); g.stroke(); } },
      luzT: (g, c) => { g.strokeStyle = "#fff"; g.lineWidth = 13; c([[.46, .69], [.6, .615], [.88, .625]]); g.stroke(); c([[.6, .615], [.5, .53]]); g.stroke(); },
      extra: ({ me }) => { const s = new T.Shape(); s.moveTo(1.7, -.98); s.lineTo(2.02, -.94); s.quadraticCurveTo(2.36, -.45, 2.41, 0); s.quadraticCurveTo(2.36, .45, 2.02, .94); s.lineTo(1.7, .98); s.closePath(); const o = me(new T.ExtrudeGeometry(s, { depth: .025, bevelEnabled: false }), preto, 0, .14, 0); o.rotation.x = Math.PI / 2;
    for (const z of [-.42, -.14, .14, .42]) me(new T.BoxGeometry(.4, .15, .02), preto, -2.2, .24, z); me(new T.BoxGeometry(.42, .03, 1.5), preto, -2.16, .31, 0);
    for (const z of [-.13, .13]) { me(new T.CylinderGeometry(.075, .085, .16, 6), cromo, -2.36, .45, z).rotation.z = Math.PI / 2; me(new T.CylinderGeometry(.058, .058, .165, 6), preto, -2.364, .45, z).rotation.z = Math.PI / 2; } } },
    hatch: {
      L: 1.98, RX: [1.22, -1.36], RA: [.375, .375], RY: [.31, .31], bitola: [.72, .72], perfil: .085, saia: .2, cava: .015, curva: [.3, .55], base: .82, bico: .2, rabo: .36, miolo: [2.8, .5, -.05, .46], retro: [.72, .98, .88],
      capo: [[-1.98, .86], [-1.7, .92], [-1, .92], [0, .9], [.7, .93], [1.2, .9], [1.6, .82], [1.85, .72], [1.98, .62]],
      crista: [[-1.98, .86], [-1.7, .925], [-1, .925], [0, .905], [.7, .94], [1.2, .915], [1.6, .835], [1.85, .73], [1.98, .62]],
      ombro: [[-1.98, .8], [-1.7, .885], [-1.2, .89], [-.5, .86], [.3, .85], [.8, .86], [1.22, .845], [1.6, .77], [1.85, .66], [1.98, .55]],
      larg: [[-1.98, .78], [-1.7, .85], [-1.22, .875], [-.5, .85], [.4, .85], [1.22, .875], [1.6, .845], [1.85, .79], [1.98, .72]],
      teto: [[-1.93, .85], [-1.8, 1.0], [-1.56, 1.26], [-1.32, 1.4], [-.95, 1.455], [-.4, 1.48], [0, 1.46], [.28, 1.36], [.65, 1.12], [1, .9]], cabB: [[-1.93, .68], [-1.5, .75], [-.6, .785], [0, .785], [.5, .77], [1, .71]], cabT: [[-1.93, .6], [-1.5, .6], [-.6, .62], [0, .625], [.35, .62], [1, .65]],
      p: [.3, .58], borda: [.66, .56], hood: 1.38, tetoX: -.5, pl: [1.22, .47], tr: [-1.38, .5], kw: .9, kh: 1.2, yc: .7, graos: M => [M.pCab(-.85, .16), M.pCab(-1.05, -.2)],
      corpo: (g, c, aL) => { const f = tampaP(g, c), k = risca(g, c, "#141b20", 5), l = p => k(p.map(([x, y]) => [x, aL(x, y)])); f([[-3, .965], [3, .965], [3, 1.1], [-3, 1.1]]); f([[1.58, .4], [2.05, .34], [2.05, .54], [1.72, .52]]);
        l([[.74, .84], [.76, .5], [.68, .28], [-.22, .28], [-.24, .85]]); l([[-.22, .28], [-.84, .28], [-.96, .54], [-1.0, .87]]); k([[.98, .3], [1.5, .27], [1.88, .24], [1.9, 0]]); },
      luz: (g, c) => { const k = risca(g, c, "#fff", 12); k([[1.72, .43], [1.98, .4]]); },
      cab: (g, c) => { const f = tampaP(g, c); f([[.14, -.1], [.14, .41], [.26, .47], [.92, .53], [1.05, .5], [1.05, -.1]]); f([[.82, .97], [.22, .6], [-.2, .6], [-.2, .97]]); f([[-.27, .6], [-.95, .6], [-1, .97], [-.27, .97]]); f([[-1.05, .6], [-1.16, .61], [-1.42, .9], [-1.1, .97]]); f([[-1.35, -.1], [-1.35, .38], [-1.81, .42], [-1.81, -.1]]); },
      frente: (g, c) => { const f = tampaP(g, c), k = risca(g, c, "#aeb6bd", 5); f([[0, .46], [.42, .46], [.5, .56], [0, .57]]); f([[0, .1], [.72, .1], [.62, .37], [0, .37]]); f([[.57, .45], [.95, .45], [.95, .6], [.6, .585]]); k([[0, .515], [.45, .515]]); },
      luzF: (g, c) => { risca(g, c, "#fff", 9)([[.64, .55], [.9, .555]]); },
      tras: (g, c) => { const f = tampaP(g, c), k = risca(g, c, "#141b20", 4); f([[0, .2], [.9, .2], [.9, .41], [0, .41]]); f([[.6, .6], [.97, .6], [.97, .81], [.66, .81]]); f([[0, .58], [.26, .58], [.26, .7], [0, .7]]); k([[.55, .42], [.57, .85]]); },
      luzT: (g, c) => { const k = risca(g, c, "#fff", 13); k([[.71, .765], [.9, .765]]); k([[.69, .665], [.9, .665]]); },
      extra: ({ me, puxa, grafite, cromo }) => { puxa([[-.08, .7], [-.72, .72]]); me(new T.CylinderGeometry(.035, .035, .1, 16), cromo, -1.93, .3, .45).rotation.z = Math.PI / 2; me(new T.CylinderGeometry(.006, .01, .22, 8), grafite, -1.12, 1.52, 0).rotation.z = .7; } },
    seda: {
      L: 2.3, RX: [1.4, -1.36], RA: [.4, .4], RY: [.335, .335], bitola: [.755, .755], perfil: .085, saia: .2, cava: .02, curva: [.32, .6], base: .84, bico: .2, rabo: .36, miolo: [3.3, .5, -.05, .47], retro: [.86, .98, .92],
      capo: [[-2.3, .92], [-2, .98], [-1.5, .97], [-.6, .92], [.3, .9], [.9, .92], [1.4, .89], [1.9, .79], [2.15, .7], [2.3, .6]],
      crista: [[-2.3, .92], [-2, .985], [-1.5, .975], [-.6, .925], [.3, .905], [.9, .93], [1.4, .91], [1.9, .81], [2.15, .71], [2.3, .6]],
      ombro: [[-2.3, .84], [-2, .92], [-1.4, .92], [-.5, .87], [.4, .855], [1, .865], [1.4, .855], [1.9, .75], [2.15, .65], [2.3, .54]],
      larg: [[-2.3, .82], [-2, .88], [-1.4, .91], [-.5, .885], [.5, .885], [1.4, .91], [1.9, .875], [2.15, .82], [2.3, .75]],
      teto: [[-1.9, .94], [-1.6, 1.06], [-1.2, 1.28], [-.85, 1.41], [-.4, 1.46], [0, 1.46], [.25, 1.42], [.6, 1.23], [1, 1], [1.22, .885]], cabB: [[-1.9, .66], [-1.2, .76], [-.4, .81], [.2, .81], [.7, .795], [1.22, .74]], cabT: [[-1.9, .6], [-1.2, .6], [-.4, .62], [.1, .62], [.6, .62], [1.22, .67]],
      p: [.36, .58], borda: [.78, .56], hood: 1.6, tetoX: -.3, pl: [1.4, .47], tr: [-1.4, .47], kw: 1, kh: 1.18, yc: .68, graos: M => [M.pCab(-.65, .14), M.pCorpo(-2, .1)],
      corpo: (g, c, aL) => { const f = tampaP(g, c), k = risca(g, c, "#141b20", 5), l = p => k(p.map(([x, y]) => [x, aL(x, y)])); f([[-3, .965], [3, .965], [3, 1.1], [-3, 1.1]]); f([[1.84, .4], [2.38, .34], [2.38, .54], [2, .52]]);
        l([[.86, .85], [.88, .5], [.8, .28], [-.12, .28], [-.14, .86]]); l([[-.12, .28], [-.78, .28], [-.95, .56], [-1.06, .9]]); k([[1.18, .3], [1.75, .27], [2.2, .23], [2.22, 0]]); k([[-1.86, 0], [-1.86, .31], [-2.24, .31]]); },
      luz: (g, c) => { const k = risca(g, c, "#fff", 12); k([[1.98, .43], [2.3, .39]]); k([[2.05, .495], [2.3, .49]]); },
      cab: (g, c) => { const f = tampaP(g, c); f([[.2, -.1], [.2, .41], [.32, .47], [1.12, .54], [1.3, .5], [1.3, -.1]]); f([[1.02, .97], [.3, .6], [-.1, .6], [-.1, .97]]); f([[-.17, .6], [-.78, .6], [-1.2, .92], [-1.15, .97], [-.17, .97]]); f([[-.9, -.1], [-.9, .38], [-1.76, .42], [-1.76, -.1]]); },
      frente: (g, c) => { const f = tampaP(g, c), k = risca(g, c, "#aeb6bd", 6); f([[0, .4], [.5, .42], [.56, .555], [0, .565]]); f([[0, .1], [.78, .1], [.68, .33], [0, .33]]); f([[.59, .45], [.97, .45], [.97, .585], [.62, .575]]); for (const y of [.445, .485, .525]) k([[0, y], [.5, y]]); },
      luzF: (g, c) => { const k = risca(g, c, "#fff", 9); k([[.65, .55], [.93, .555]]); k([[.65, .485], [.93, .485]]); },
      tras: (g, c) => { const f = tampaP(g, c), k = risca(g, c, "#141b20", 4); f([[0, .2], [.9, .2], [.9, .41], [0, .41]]); f([[.46, .66], [.97, .63], [.97, .83], [.54, .81]]); f([[0, .6], [.26, .6], [.26, .71], [0, .71]]); k([[.4, .56], [.44, .9]]); k([[0, .56], [.4, .56]]); },
      luzT: (g, c) => { const k = risca(g, c, "#fff", 12); k([[.58, .77], [.92, .79]]); k([[.56, .7], [.92, .69]]); },
      extra: ({ me, puxa, tubo, teto, cabT, grafite, cromo }) => { puxa([[.0, .72], [-.72, .74]]); for (const z of [-1, 1]) me(new T.CylinderGeometry(.04, .04, .1, 16), cromo, -2.24, .3, z * .5).rotation.z = Math.PI / 2; } },
    suv: {
      L: 2.3, RX: [1.42, -1.36], RA: [.45, .45], RY: [.38, .38], bitola: [.8, .8], perfil: .11, saia: .27, cava: .02, curva: [.24, .6], base: .92, bico: .27, rabo: .43, miolo: [3.3, .6, -.1, .56], retro: [.86, 1.12, .97],
      capo: [[-2.3, .98], [-2, 1.04], [-1, 1.03], [0, 1.02], [.9, 1.05], [1.4, 1.05], [1.85, 1.0], [2.12, .94], [2.3, .85]],
      crista: [[-2.3, .98], [-2, 1.05], [-1, 1.03], [0, 1.02], [.9, 1.06], [1.4, 1.075], [1.85, 1.025], [2.12, .955], [2.3, .85]],
      ombro: [[-2.3, .9], [-2, .985], [-1.36, 1.0], [-.6, .965], [.2, .955], [.9, .97], [1.4, .99], [1.85, .94], [2.12, .875], [2.3, .78]],
      larg: [[-2.3, .86], [-2, .93], [-1.4, .965], [-.6, .935], [.4, .93], [1.4, .965], [1.9, .93], [2.15, .88], [2.3, .81]],
      teto: [[-2.24, .97], [-2.14, 1.2], [-2.0, 1.48], [-1.82, 1.605], [-1.3, 1.67], [-.5, 1.7], [.05, 1.675], [.35, 1.575], [.75, 1.3], [1.12, 1.03]], cabB: [[-2.24, .74], [-1.9, .82], [-1, .86], [0, .87], [.6, .85], [1.12, .78]], cabT: [[-2.24, .68], [-1.9, .67], [-1, .69], [0, .7], [.4, .69], [1.12, .72]],
      p: [.36, .64], borda: [.78, .62], hood: 1.52, tetoX: -.5, pl: [1.42, .47], tr: [-1.4, .5], kw: 1, kh: 1.32, yc: .82, graos: M => [M.pCab(-1.1, .16), M.pCab(-1.45, -.2)],
      corpo: (g, c, aL) => { const f = tampaP(g, c), k = risca(g, c, "#141b20", 5), l = p => k(p.map(([x, y]) => [x, aL(x, y)]));
        f([[-3, .93], [3, .93], [3, 1.1], [-3, 1.1]]); f([[1.98, .36], [2.4, .33], [2.4, .53], [2.08, .515]]);
        l([[.9, .96], [.93, .62], [.84, .36], [-.1, .36], [-.12, .96]]); l([[-.12, .36], [-.8, .36], [-.96, .64], [-1.02, .97]]); k([[1.1, .3], [1.7, .27], [2.2, .24], [2.22, 0]]); },
      luz: (g, c) => { const k = risca(g, c, "#fff", 12); k([[2.04, .39], [2.32, .37]]); k([[2.1, .485], [2.32, .49]]); },
      cab: (g, c) => { const f = tampaP(g, c); g.fillStyle = PRETO; f([[.2, -.1], [.2, .41], [.34, .47], [1.04, .53], [1.2, .5], [1.2, -.1]]); f([[.94, .97], [.34, .6], [-.1, .6], [-.1, .97]]); f([[-.18, .6], [-1.0, .6], [-1.08, .97], [-.18, .97]]); f([[-1.1, .6], [-1.72, .62], [-1.95, .84], [-1.18, .97]]); f([[-1.93, -.1], [-1.93, .4], [-2.2, .42], [-2.2, -.1]]); },
      frente: (g, c) => { const f = tampaP(g, c), k = risca(g, c, "#5b656d", 7); f([[0, .5], [.44, .5], [.52, .76], [0, .78]]); f([[.55, .64], [.95, .64], [.95, .8], [.58, .79]]); f([[0, .2], [.95, .2], [.95, .33], [.6, .42], [0, .42]]); for (let y = .55; y < .76; y += .065) k([[0, y], [.44 + (y - .5) * .25, y]]); },
      luzF: (g, c) => { const k = risca(g, c, "#fff", 9); k([[.6, .765], [.9, .77]]); k([[.62, .68], [.9, .68]]); },
      tras: (g, c) => { const f = tampaP(g, c), k = risca(g, c, "#141b20", 4); f([[0, .2], [.95, .2], [.95, .46], [0, .46]]); f([[0, .74], [.95, .74], [.95, .84], [0, .84]]); k([[.62, .46], [.68, .95]]); k([[0, .5], [.2, .5], [.2, .66], [0, .66]]); },
      luzT: (g, c) => { const k = risca(g, c, "#fff", 13); k([[0, .79], [.9, .79]]); k([[.72, .79], [.8, .66], [.9, .66]]); },
      extra: ({ me, arco, tubo, teto, cabT, mLiso, preto, grafite, cromo }) => { arco(); for (const z of [-1, 1]) { tubo([-1.7, -1.55, -.9, -.2, .02, .12].map((x, i) => [x, teto(x) + (i && i < 5 ? .035 : -.03), z * cabT(x) * .87]), .018, grafite); me(new T.CylinderGeometry(.05, .05, .12, 20), cromo, -2.27, .4, z * .55).rotation.z = Math.PI / 2; } me(new T.BoxGeometry(.2, .035, 1.12), mLiso, -1.94, 1.565, 0).rotation.z = .3; me(new T.BoxGeometry(.1, .07, .9), grafite, 2.25, .27, 0); me(new T.BoxGeometry(.1, .07, .9), grafite, -2.26, .44, 0); } },
    picape: {
      L: 2.58, RX: [1.62, -1.5], RA: [.48, .48], RY: [.41, .41], bitola: [.83, .83], perfil: .135, saia: .34, cava: .015, curva: [.2, .55], base: 1.0, bico: .34, rabo: .5, miolo: [3.8, .6, -.1, .66], retro: [1.06, 1.24, 1.0],
      capo: [[-2.58, 1.1], [-2, 1.1], [-1, 1.1], [0, 1.1], [1.1, 1.14], [1.6, 1.15], [2.1, 1.12], [2.42, 1.06], [2.58, .97]],
      crista: [[-2.58, 1.14], [-2, 1.14], [-1, 1.14], [0, 1.12], [1.1, 1.16], [1.6, 1.185], [2.1, 1.15], [2.42, 1.075], [2.58, .97]],
      ombro: [[-2.58, 1.07], [-2, 1.08], [-1, 1.07], [0, 1.04], [1.1, 1.06], [1.6, 1.09], [2.1, 1.06], [2.42, .99], [2.58, .89]],
      larg: [[-2.58, .95], [-2, .97], [-1.5, .985], [-.6, .955], [.6, .955], [1.6, .985], [2.15, .96], [2.42, .91], [2.58, .85]],
      teto: [[-1.0, 1.05], [-.95, 1.35], [-.88, 1.62], [-.74, 1.74], [-.3, 1.79], [.2, 1.785], [.5, 1.7], [.92, 1.42], [1.32, 1.12]], cabB: [[-1.0, .86], [0, .885], [.7, .87], [1.32, .8]], cabT: [[-1.0, .74], [0, .73], [.5, .72], [1.32, .74]],
      p: [.52, .72], borda: [.96, .7], hood: 1.8, tetoX: -.15, pl: [1.62, .48], tr: [-1.55, .5], kw: 1.13, kh: 1.42, yc: .88, graos: M => [M.pCab(-.45, .16), M.pCab(.15, -.2)],
      corpo: (g, c, aL) => { const f = tampaP(g, c), k = risca(g, c, "#141b20", 5), l = p => k(p.map(([x, y]) => [x, aL(x, y)])); f([[-1.06, -.1], [-1.06, .285], [-2.5, .285], [-2.5, -.1]]); g.save(); const m = risca(g, c, "#39424a", 6); for (const x of [-1.42, -1.78, -2.14]) m([[x, 0], [x, .26]]); g.restore();
        f([[-3, .95], [3, .95], [3, 1.1], [-3, 1.1]]); f([[2.24, .37], [2.7, .34], [2.7, .56], [2.34, .54]]); l([[1.08, 1.04], [1.1, .66], [1.0, .42], [.1, .42], [.08, 1.03]]); l([[.08, .42], [-.76, .42], [-.88, .66], [-.88, 1.05]]); l([[-1.02, 1.07], [-1.02, .4]]); k([[1.3, .3], [2, .28], [2.48, .25], [2.5, 0]]); },
      luz: (g, c) => { const k = risca(g, c, "#fff", 13); k([[2.32, .4], [2.62, .385]]); k([[2.36, .51], [2.62, .52]]); },
      cab: (g, c) => { const f = tampaP(g, c); f([[.4, -.1], [.4, .41], [.54, .47], [1.24, .53], [1.4, .5], [1.4, -.1]]); f([[1.14, .97], [.54, .6], [.12, .6], [.12, .97]]); f([[.04, .6], [-.66, .6], [-.8, .97], [.04, .97]]); f([[-.885, -.1], [-.885, .37], [-.985, .37], [-.985, -.1]]); },
      frente: (g, c) => { const f = tampaP(g, c), k = risca(g, c, "#5b656d", 9); f([[0, .56], [.56, .56], [.6, .88], [0, .9]]); f([[.64, .7], [.98, .7], [.98, .92], [.66, .91]]); f([[0, .25], [.98, .25], [.98, .46], [0, .46]]); k([[0, .73], [.58, .73]]); k([[0, .65], [.57, .65]]); k([[0, .81], [.59, .81]]); },
      luzF: (g, c) => { const k = risca(g, c, "#fff", 10); k([[.7, .875], [.94, .875], [.94, .745], [.7, .745]]); },
      tras: (g, c) => { const f = tampaP(g, c), k = risca(g, c, "#141b20", 5); f([[0, .25], [.98, .25], [.98, .5], [0, .5]]); f([[.8, .6], [.99, .6], [.99, .99], [.8, .99]]); k([[.76, .54], [.76, 1]]); k([[0, .54], [.76, .54]]); f([[0, .86], [.16, .86], [.16, .93], [0, .93]]); },
      luzT: (g, c) => { const k = risca(g, c, "#fff", 13); k([[.85, .94], [.93, .94], [.93, .66], [.85, .66]]); },
      extra: ({ me, arco, tubo, preto, grafite, cromo }) => { arco(); tubo([[-1.62, 1.12, -.8], [-1.3, 1.3, -.78], [-1.12, 1.58, -.68], [-1.1, 1.62, -.5], [-1.1, 1.62, .5], [-1.12, 1.58, .68], [-1.3, 1.3, .78], [-1.62, 1.12, .8]], .036, preto); for (const z of [-1, 1]) tubo([[-.92, .36, z * .86], [-.8, .31, z * .97], [.95, .31, z * .97], [1.06, .36, z * .86]], .036, grafite); me(new T.BoxGeometry(.16, .13, 1.66), grafite, -2.58, .47, 0); me(new T.BoxGeometry(.12, .09, 1.0), grafite, 2.54, .33, 0); } } };
  const cromo = new T.MeshStandardMaterial({ color: "#c9d2d7", metalness: 1, roughness: .2 }), preto = new T.MeshStandardMaterial({ color: "#0e1418", roughness: .6 }), borr = new T.MeshStandardMaterial({ color: "#14191d", roughness: .8 }), grafite = new T.MeshStandardMaterial({ color: "#59646b", metalness: .85, roughness: .3 }), pinca = new T.MeshStandardMaterial({ color: "#d6a23c", roughness: .4 });
  const pinta2 = (w, h, X0, X1, fundo, f) => tela(w, h, (g, w, h) => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); const P = (x, a) => [(x - X0) / (X1 - X0) * w, h - a * h]; g.lineJoin = g.lineCap = "round"; const cam2 = (pts, fecha) => { g.beginPath(); pts.forEach(p => g.lineTo(...P(...p))); if (fecha) g.closePath(); }; f(g, cam2); });
  const tintaM = o => new T.MeshPhysicalMaterial({ roughness: .3, metalness: .25, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: .95, ...o });
  const face = (fundo, f) => tela(1024, 512, (g, w, h) => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.lineJoin = g.lineCap = "round"; for (const l of [-1, 1]) f(g, (pts, fe) => { g.beginPath(); pts.forEach(([z, y]) => g.lineTo((z * l + 1) / 2 * w, h - y * h)); if (fe) g.closePath(); }); });
  const B1 = 13 / 80, B2 = 26 / 80, T1 = 13 / 40, T2 = 27 / 40, sm = (a, b, x) => suave(lim(0, 1, (x - a) / (b - a)));
  const pecas3 = new T.Group(), me = (g, m, x = 0, y = 0, z = 0, pai = pecas3) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); pai.add(o); return o; };
  function fazCarro(E) {
  const { L, RX, RA, RY } = E, tr = E.perfil, carro = new T.Group(), meu = (g, m, x = 0, y = 0, z = 0, pai = carro) => me(g, m, x, y, z, pai);
  const cCapo = curva(E.capo), cCrista = curva(E.crista), cOmbro = curva(E.ombro), cLarg = curva(E.larg), hCab = curva(E.teto), lB = curva(E.cabB), lT = curva(E.cabT), X0 = E.teto[0][0], X1 = E.teto[E.teto.length - 1][0];
  const baixo = x => { let y = E.saia + .16 * sm(.45 - L, -L, x); RX.forEach((c, i) => { const d = Math.abs(x - c); if (d < RA[i]) y = Math.max(y, RY[i] + Math.sqrt(RA[i] ** 2 - d * d)); }); return Math.min(y, cOmbro(x) - .012); };
  // ponto da carroceria: v de -1 (saia esquerda) a 1 (saia direita), 0 no centro do capô
  const pCorpo = (x, v) => {
    const a = Math.abs(v), w = cLarg(x); let y, z;
    if (a <= B1) { const t = a / B1; z = .46 * t; y = cCapo(x) - .012 * t * t; }
    else if (a <= B2) { const t = (a - B1) / (B2 - B1); z = mix(.46, .84, t); y = mix(cCapo(x) - .012, cCrista(x), t) + .012 * Math.sin(t * Math.PI); }
    else if (a <= .5) { const t = (a - B2) / (.5 - B2); z = mix(.84, .97, t); y = mix(cCrista(x), cOmbro(x), t) + .014 * Math.sin(t * Math.PI); }
    else { const t = (a - .5) * 2, yb = baixo(x); y = mix(cOmbro(x), yb, t); const alt = (cOmbro(x) - y) / (cOmbro(x) - E.saia); z = alt < T1 ? mix(.97, 1, alt / T1) : alt < T2 ? mix(1, .955, (alt - T1) / (T2 - T1)) : mix(.955, .985, (alt - T2) / (1 - T2)); z -= E.cava * sm(.75, -.62, x) * (1 - sm(-.7, -.95, x)) * Math.max(0, 1 - Math.abs(alt - .55) / .4); }
    z *= w; const f = x - E.curva[0] * z * z * sm(L - E.curva[1], L, x) + .16 * z * z * sm(.55 - L, -L, x);
    return [f, y, v < 0 ? -z : z];
  };
  const aLado = (x, y) => .5 + .5 * lim(0, 1, (cOmbro(x) - y) / (cOmbro(x) - baixo(x))), noLado = (x, y) => pCorpo(x, aLado(x, y));
  const pCab = (x, v) => { const a = Math.abs(v), h = hCab(x), t = lT(x), yb = Math.min(E.base, h - .02); let y, z; if (a < .4) { z = t * .86 * a / .4; y = h - .014 * (a / .4) ** 2; } else if (a < .55) { const k = (a - .4) / .15; z = t * mix(.86, 1, k); y = h - mix(.014, .055, k); } else { const k = (a - .55) / .45; z = mix(t, lB(x), k) + .02 * Math.sin(k * Math.PI); y = mix(h - .055, yb, k); } return [x, y, v < 0 ? -z : z]; };
  const mCorpo = comAmassado(tintaM({ map: pinta2(2048, 1024, -L, L, "#fff", (g, c) => E.corpo(g, c, aLado)), emissive: "#ffffff", emissiveMap: pinta2(2048, 1024, -L, L, "#000", E.luz), emissiveIntensity: 1 }), uC);
  const corpo = casca(330, 160, (s, v) => pCorpo(mix(-L, L, s), v), (p, s, v) => [s, Math.abs(v)]);
  const tampa = (x, cy) => casca(24, 160, (s, v) => { const p = pCorpo(x, v); const z = p[2] * s; return [x > 0 ? x - E.curva[0] * z * z : x + .16 * z * z, mix(cy, p[1], s), z]; }, p => [(p[2] + 1) / 2, p[1]]);
  const mFrente = tintaM({ side: T.DoubleSide, map: face("#fff", E.frente), emissive: "#ffffff", emissiveMap: face("#000", E.luzF) }), mTras = tintaM({ side: T.DoubleSide, map: face("#fff", E.tras), emissive: "#ff1a0a", emissiveIntensity: 1.3, emissiveMap: face("#000", E.luzT) });
  const mCab = comAmassado(tintaM({ map: pinta2(1536, 768, X0, X1, "#fff", E.cab) }), uC), cab = casca(180, 120, (s, v) => pCab(mix(X0, X1, s), v), (p, s, v) => [s, Math.abs(v)]), mLiso = tintaM({});
  { const me = meu;
  me(corpo, mCorpo); me(cab, mCab); me(tampa(L, E.bico), mFrente); me(tampa(-L, E.rabo), mTras); me(new T.BoxGeometry(E.miolo[0], E.miolo[1], 1.25), preto, E.miolo[2], E.miolo[3], 0);
  // rodas com raios em Y
  const pneu = r1 => new T.LatheGeometry([[r1 - tr, -.14], [r1 - .02, -.145], [r1, -.11], [r1, .11], [r1 - .02, .145], [r1 - tr, .14]].map(p => new T.Vector2(...p)), 56);
  RX.forEach((x, i) => { for (const z of [-1, 1]) { const q = new T.Group(), R = RY[i]; q.position.set(x, R, z * E.bitola[i]); if (z < 0) q.rotation.y = Math.PI; carro.add(q);
    me(pneu(R), borr, 0, 0, 0, q).rotation.x = Math.PI / 2; me(new T.TorusGeometry(R - tr - .005, .017, 10, 56), grafite, 0, 0, .125, q); me(new T.CylinderGeometry(R - tr, R - tr, .2, 48), preto, 0, 0, -.02, q).rotation.x = Math.PI / 2; me(new T.CylinderGeometry(R - tr - .045, R - tr - .045, .02, 40), cromo, 0, 0, .082, q).rotation.x = Math.PI / 2; me(new T.BoxGeometry(.07, .17, .03), pinca, R - tr - .085, .02, .096, q);
    for (let k = 0; k < 5; k++) { const e = new T.Group(); e.rotation.z = k * Math.PI * 2 / 5; q.add(e); const l = R - tr - .015; me(new T.BoxGeometry(.045, l * .5, .03), grafite, 0, l * .27, .115, e); for (const s of [-1, 1]) { const b = me(new T.BoxGeometry(.032, l * .56, .03), grafite, s * l * .15, l * .72, .12, e); b.rotation.z = -s * .55; } } me(new T.CylinderGeometry(.045, .05, .05, 6), preto, 0, 0, .12, q).rotation.x = Math.PI / 2; } });
  const tubo = (pts, raio, m) => me(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), 48, raio, 10), m);
  const arco = () => RX.forEach((x, i) => { for (const z of [-1, 1]) me(new T.TorusGeometry(RA[i] + .015, .035, 8, 40, Math.PI), preto, x, RY[i], z * cLarg(x) * .975); });
  const puxa = l => l.forEach(([x, y]) => { const p = noLado(x, y); for (const z of [-1, 1]) me(new T.BoxGeometry(.17, .026, .04), mLiso, p[0], p[1], z * p[2]); });
  E.extra({ me, puxa, arco, tubo, teto: hCab, cabT: lT, mLiso, preto, grafite, cromo });
  const [rx, ry, rz] = E.retro; for (const z of [-1, 1]) { const b = me(new T.BoxGeometry(.07, .025, .3), preto, rx - .01, ry - .065, z * (rz - .13)); b.rotation.x = -z * .3; const g = new T.CylinderGeometry(.055, .1, .2, 4, 1); g.rotateY(Math.PI / 4); g.rotateZ(Math.PI / 2); const r2 = me(g, mLiso, rx, ry, z * rz), k = E.kh > 1 ? 1.35 : 1; r2.scale.set(1, .7 * k * k, 1.25); r2.rotation.z = Math.PI; } }
  const forro = meu(corpo, new T.MeshBasicMaterial({ color: PRETO, side: T.BackSide }));
  // pontos onde entram os amassados
  const M = { carro, forro, pCorpo, pCab, mats: [mCorpo, mFrente, mTras, mCab, mLiso], kw: E.kw, kh: E.kh, meio: [0, E.yc, 0] }, [px, py] = E.p, H = E.hood, fila = (n, f) => Array.from({ length: n }, (_, k) => f(k));
  M.PECA = { porta: (dx, dy) => noLado(px + dx, py + .06 + dy), paralama: (dx, dy) => pCorpo(E.pl[0] + dx, E.pl[1] - dy * .5), traseira: (dx, dy) => pCorpo(E.tr[0] + dx, E.tr[1] - dy * .5), capo: (dx, dy) => pCorpo(H - .03 + dx, .06 + dy * .4), teto: (dx, dy) => pCab(E.tetoX + dx, .1 + dy * .5) };
  M.PORTA = M.PECA.porta(0, 0);
  M.GRAN = [pCorpo(H + .05, .1), pCorpo(H + .4, -.12), pCorpo(H - .2, -.05), pCab(E.tetoX + .15, .14), pCab(E.tetoX - .18, -.12), pCab(E.tetoX, .3), pCorpo(H - .05, .27), pCorpo(H + .45, .06), ...E.graos(M)];
  M.DOIS = [[...noLado(px + .3, py + .1), .13, .055], [...noLado(px - .22, py), .18, .07], [...pCorpo(E.tr[0] + .05, E.tr[1] + .04), .15, .05], [...pCorpo(E.pl[0] - .15, E.pl[1] + .07), .13, .045]];
  // um por tipo: amassados (d), foco (f), largura mostrada (w), giro (y) e inclinação (i)
  M.VT = [
    { d: [[...noLado(px, py), .17, .08]], f: noLado(px, py - .03), w: 1.25, y: -.2, i: .14 },
    { d: [[-.3, -.05], [-.05, .1], [.2, -.1], [.4, .06], [-.15, -.2], [.1, .22], [-.35, .18], [.27, .2], [0, -.03], [.5, -.08]].map(([x, v], k) => [...pCorpo(H + x, v), .065 + (k % 3) * .012, .032]), f: pCorpo(H, .03), w: 1.75, y: -.7, i: .85 },
    { d: fila(10, k => [...noLado(px - .42 + k * .085, py - .08 + k * .018), .062, .03]), f: noLado(px - .04, py - .03), w: 1.35, y: -.2, i: .14 },
    { d: [[...pCorpo(H - .15, .02), .3, .13]], f: pCorpo(H - .1, .02), w: 1.75, y: -1.1, i: .62 },
    { d: [[...noLado(...E.borda), .11, .075], [...noLado(E.borda[0] + .05, E.borda[1] - .11), .07, .045]], f: noLado(E.borda[0] - .12, py - .03), w: 1.2, y: -.3, i: .14 },
    { d: [[...noLado(px - .1, py), .32, .15], [...noLado(px + .06, py - .08), .1, .06], ...fila(6, k => [...noLado(px - .4 + k * .1, py + .1 - k * .035), .06, .035])], f: noLado(px - .08, py - .03), w: 1.5, y: -.22, i: .14 }];
  return M;
  }
  const palC = new T.Group(), giC = new T.Group(); palC.add(giC); palC.visible = false; cena.add(palC);
  // cada modelo só é montado quando alguém escolhe
  const prontos = {}; let modeloAtual = "", giroTroca = 0;
  const usa = n => { if (!prontos[n]) { prontos[n] = fazCarro(FORMAS[n]); giC.add(prontos[n].carro); pintaCarro(CORES[st.cor][1]); } if (n !== modeloAtual) { for (const k in prontos) prontos[k].carro.visible = k === n; giroTroca = modeloAtual && !calmo ? 1 : 0; modeloAtual = n; som.scale.set(prontos[n].kw, 1, 1); } return prontos[n]; };
  pintaCarro = c => { for (const n in prontos) for (const m of prontos[n].mats) { m.color.set(c); m.envMapIntensity = c === "#0d1013" ? 1.05 : .95; } };
  const som = me(new T.PlaneGeometry(5.7, 2.9), new T.MeshBasicMaterial({ map: tela(256, 128, (g, w, h) => { g.scale(1, .5); const d = g.createRadialGradient(128, 128, 30, 128, 128, 126); d.addColorStop(0, "rgba(10,20,28,.78)"); d.addColorStop(.6, "rgba(10,20,28,.45)"); d.addColorStop(1, "rgba(10,20,28,0)"); g.fillStyle = d; g.fillRect(0, 0, 256, 256); }), transparent: true, depthWrite: false }), 0, .005, 0); som.rotation.x = -Math.PI / 2; giC.add(som);

  // ----- martelo -----
  const mart = new T.Group(), ouro = new T.MeshStandardMaterial({ color: "#e0a63a", metalness: 1, roughness: .2 });
  { const cb = new T.Mesh(new T.LatheGeometry(new T.SplineCurve([[0, -1.25], [.1, -1.22], [.115, -.95], [.08, -.5], [.06, .1], [.065, .5], [0, .52]].map(p => new T.Vector2(...p))).getPoints(50).map(p => (p.x = Math.max(0, p.x), p)), 32), new T.MeshPhysicalMaterial({ color: "#8a4219", roughness: .4, clearcoat: .8 }));
    const c2 = new T.Mesh(new T.LatheGeometry([[0, .62], [.17, .62], [.19, .59], [.19, .5], [.16, .47], [.085, .4], [.085, .22], [.13, .14], [.14, 0], [.13, -.14], [.08, -.24], [.06, -.5], [.045, -.68], [0, -.72]].map(p => new T.Vector2(...p)), 48), ouro); c2.rotation.z = Math.PI / 2; c2.position.y = .42; mart.add(cb, c2); }
  mart.visible = false; cena.add(mart);


  // ----- posições -----
  const VISTA = { porta: [0, .14], paralama: [-.4, .42], traseira: [.42, .42], capo: [-.75, .72], teto: [-.35, .8] };
  const ancs = $$("[data-an]").map(el => { const a = { el, n: el.dataset.an, alvo: 0, yaw: 0, by: 0, inc: .2 }; let x0 = null; if (!["orbita", "antes", "tipo"].includes(a.n)) { el.addEventListener("pointerdown", e => { x0 = e.clientX; el.setPointerCapture(e.pointerId); }); el.addEventListener("pointermove", e => { if (x0 === null) return; a.alvo += (e.clientX - x0) * .009; x0 = e.clientX; }); for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, () => x0 = null); } return a; });
  const mc = () => { const w = document.documentElement.clientWidth, h = innerHeight; r.setSize(w, h); Object.assign(cam, { left: -w / 2, right: w / 2, top: h / 2, bottom: -h / 2 }); cam.updateProjectionMatrix(); }; addEventListener("resize", mc); mc();
  let mx = 0, my = 0; addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; });
  const v3 = new T.Vector3(); let vazio = false;
  // põe o carro na tela: foco (ponto do carro) vai para fx, fy em pixels
  const poeCarro = (cx, cy, s, yaw, inc, foco) => { yaw += suave(giroTroca) * 1.6; giC.rotation.y = yaw; palC.rotation.set(inc, 0, 0); palC.scale.setScalar(s); v3.set(...foco).applyAxisAngle(new T.Vector3(0, 1, 0), yaw).applyAxisAngle(new T.Vector3(1, 0, 0), inc).multiplyScalar(s); palC.position.set(cx - v3.x, cy - v3.y, 0); };
  // encosta a face do martelo no ponto (x, y) da tela; bate vai de 0 (erguido) a 1 (contato)
  const poeMartelo = (x, y, e, giro, bate, z) => { mart.visible = true; mart.scale.setScalar(e); mart.rotation.set(0, .55, giro + (1 - bate) * .75); v3.set(-.62, .42, 0).applyEuler(mart.rotation).multiplyScalar(e); mart.position.set(x - v3.x + (1 - bate) * e * .45, y - v3.y + (1 - bate) * e * .3, z); };
  cadaQuadro(t => {
    const W0 = document.documentElement.clientWidth, H0 = innerHeight, vis = ancs.map(a => [a, a.el.getBoundingClientRect()]).filter(([, q]) => q.bottom > 0 && q.top < H0 && q.right > 0 && q.left < W0);
    if (!vis.length && vazio) return; vazio = !vis.length; r.setScissorTest(false); r.clear(); r.setScissorTest(true);
    const M = usa(st.modelo), { PECA, PORTA, GRAN, DOIS, VT, forro } = M, MEIO = M.meio, YC = MEIO[1]; giroTroca = Math.max(0, giroTroca - .03);
    for (const [a, q] of vis) {
      const qw = q.width / M.kw, qh = q.height / M.kh;
      a.yaw += (a.alvo - a.yaw) * .1; const cx = q.left + q.width / 2 - W0 / 2, cy = H0 / 2 - q.top - q.height / 2, tt = calmo ? 0 : t, faz = (x = q.left, w = q.width) => { r.setScissor(x, H0 - q.bottom, w, q.height); r.clearDepth(); r.render(cena, cam); };
      const cabe = Math.min(qw / 5.2, qh / 2.1);
      som.visible = true;
      if (a.n === "orbita") { const s = q.height / 2.5; mart.scale.setScalar(s); mart.position.set(cx - s * .1, cy + s * .3, 0); mart.rotation.set(.25, tt * .7 + .5, -.35); mart.visible = true; faz(); mart.visible = false; continue; }
      palC.visible = true;
      if (a.n === "como") {
        const p = como.p, zoom = suave(lim(0, 1, (p - .05) / .12)) * (1 - suave(lim(0, 1, (p - .85) / .09))), larg = innerWidth > 900, D = PORTA;
        // seis batidas presas à rolagem: a lata só sobe um degrau no instante em que o martelo encosta
        const NB = 6, u = lim(0, NB, (p - .54) / .28 * NB), qual = Math.min(NB - 1, Math.floor(u)), f = u - qual; let feito = 0; for (let i = 0; i < NB; i++) feito += suave(lim(0, 1, (u - i - .5) / .14)); const am = 1 - feito / NB;
        const bate = f < .5 ? Math.pow(f / .5, 3) : 1 - suave((f - .5) / .5);
        poe(uC, am > .003 ? [[...D, .2, .1 * am]] : []);
        const s = mix(Math.min(qw * (larg ? .6 : .94) / 5, qh * .4), Math.min(q.width * (larg ? .5 : .9), q.height) / 1.75, zoom), yaw = a.yaw + mix(-.55 + p * 1.5, -.12 + (p - .4) * .5, zoom);
        const fx = larg ? q.width * .2 : 0, fy = larg ? 0 : q.height * .2; poeCarro(cx + fx, cy + fy, s, p > .86 && zoom < .02 ? yaw - (p - .86) * 3 : yaw, mix(.24, .12, zoom), [mix(MEIO[0], D[0], zoom), mix(MEIO[1], D[1], zoom), mix(0, D[2], zoom)]);
        const hm = suave(lim(0, 1, (p - .49) / .05)) * (1 - suave(lim(0, 1, (p - .82) / .03)));
        if (hm > .01) poeMartelo(cx + fx + (1 - hm) * 300, cy + fy - (1 - hm) * 200, s * .52, .16, bate, s * 1.8);
        faz(); mart.visible = false; palC.visible = false; continue;
      }
      if (a.n === "tipo") {
        const i = +a.el.dataset.t, z = VT[i], alvo = tipoLiso[i] ? 0 : 1; a.k = calmo ? alvo : (a.k ?? 1) + (alvo - (a.k ?? 1)) * .07; poe(uC, a.k > .004 ? z.d.map(d => [d[0], d[1], d[2], d[3], d[4] * a.k]) : []);
        poeCarro(cx, cy, Math.max(q.width / z.w, q.height / (z.w * .72)), z.y + Math.sin(tt * .5 + i) * .1 + (calmo ? 0 : mx * .15), z.i, z.f); som.visible = forro.visible = false; faz(); forro.visible = true; palC.visible = false; continue;
      }
      if (a.n === "antes") {
        const s = Math.min(qw / 5.05, qh / 1.72); poeCarro(cx, cy, s, calmo ? 0 : mx * .16, .12, [0, YC, .5]); const k = +$("#corte").value / 100 * q.width; som.visible = false;
        if (k > 1) { poe(uC, DOIS); faz(q.left, k); } if (k < q.width - 1) { poe(uC, []); faz(q.left + k, q.width - k); } palC.visible = false; continue;
      }
      let yaw = a.yaw - .5, inc = .2, s = cabe, dy = 0, foco = MEIO;
      if (a.n === "hero") { yaw = a.yaw - .8 + tt * GIRO; inc = .17; s = Math.min(qw / 5.3, qh / 1.78); dy = -Math.max(q.height * .02, q.height / 2 - s * (1.34 + YC)); const u = (yaw + .42 + Math.PI) / (2 * Math.PI), k = 1 - suave(lim(0, 1, (u - Math.floor(u) - .47) / .1)); /* o amassado some enquanto a porta passa pela frente e volta quando ela está atrás */ poe(uC, [[...PORTA, .19, .095 * k], [...PECA.paralama(0, 0), .14, .065 * k]]); }
      else if (a.n === "medidor") {
        const [vy, vi] = VISTA[st.parte]; a.by += (vy - a.by) * .08; a.inc += (vi - a.inc) * .08; yaw = a.yaw + a.by; inc = a.inc; a.r = (a.r || .15) + (.06 + st.tam * .0135 - (a.r || .15)) * .15;
        const pt = PECA[st.parte], c = pt(0, 0), l = []; for (let i = 0; i < st.qtd; i++) { const g = i * 2.4, d = i ? .16 + .07 * Math.sqrt(i) : 0, rr = a.r * (i ? .75 : 1) * (st.qtd > 3 ? .75 : 1); l.push([...pt(Math.cos(g) * d * 1.3, Math.sin(g) * d * .6), rr, rr * .36]); }
        if (st.vinco) for (let k = -2; k <= 2 && l.length < ND; k++) if (k) l.push([...pt(k * a.r * .5, k * .008), .05, .02]);
        poe(uC, l); s = Math.min(qw / 5.1, qh / 1.8); foco = [c[0] * .25, YC, 0]; }
      else if (a.n === "granizo") { yaw = a.yaw - .62; inc = .48; poe(uC, GRAN.map((g, i) => [...g, .1 + (i % 3) * .02, .038 * ch.m[i]])); if (ch.fase === "chuva" && !calmo) dy = Math.sin(t * 60) * 1.2; }
      else { yaw = a.yaw - .5 + tt * GIRO; inc = .22; poe(uC, []); }
      poeCarro(cx, cy + dy, s, yaw, inc, foco);
      if (a.n === "granizo" && ch.fase === "conserto") {
        // o martelo desliza de uma marca para a próxima enquanto está erguido
        palC.updateMatrixWorld(true); const onde = i => giC.localToWorld(new T.Vector3(...GRAN[i])), f = ch.t / BATIDA - ch.i, de = onde(Math.max(0, ch.i - 1)), ate = onde(ch.i); de.lerp(ate, ch.i ? suave(lim(0, 1, f / .34)) : 1);
        const some = lim(0, 1, ch.t * 4) * lim(0, 1, (BATIDA * 10 - ch.t) * 5 + .2); poeMartelo(de.x + (1 - some) * 160, de.y + (1 - some) * 160, s * .8, .95, ch.bate, s * 2.4);
      }
      faz(); mart.visible = false; palC.visible = false;
    }
  });
  document.documentElement.classList.add("gl");
} catch (e) { console.error(e); $("#palco").replaceChildren(); }

// ===== INÍCIO, COM RETOMADA DEPOIS DE ATUALIZAR A PÁGINA =====
const CAMPOS = ["fn", "fc", "fd", "fh", "fo", "corte"];
function comeca(d) {
  const s = d && d.st ? d.st : salvo;
  if (s) { if (PARTES.some(p => p[0] === s.parte)) st.parte = s.parte; if (Number.isFinite(s.tam)) st.tam = lim(1, 20, s.tam | 0); if (Number.isFinite(s.qtd)) st.qtd = lim(1, 10, s.qtd | 0); st.vinco = !!s.vinco; st.trinca = !!s.trinca; if (CORES[s.cor]) st.cor = +s.cor; if (MODELOS.some(m => m[0] === s.modelo)) st.modelo = s.modelo; }
  if (d && d.form) CAMPOS.forEach(i => { if (d.form[i] != null) $("#" + i).value = d.form[i]; });
  campos(); mede(); corteF(); if (temGsap) ScrollTrigger.refresh();
}
comeca();
document.fonts?.ready.then(() => temGsap && ScrollTrigger.refresh());
}
