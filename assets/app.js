"use strict";

/* ---------- funções puras (também testáveis fora do navegador) ---------- */
function normalizar(s) {
  return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}
function formatarReais(v) {
  if (v === null || v === undefined || v === "") return "Não informado";
  return "R$ " + Number(v).toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}
function filtrarPontos(pontos, f) {
  var texto = normalizar(f.texto);
  var lista = pontos.filter(function (p) {
    if (p.publicado === false) return false;
    if (f.ramo && p.ramo !== f.ramo) return false;
    if (f.bairro && (p.bairro + " — " + p.cidade) !== f.bairro) return false;
    if (f.preco) {
      var partes = f.preco.split("-");
      var min = partes[0] ? Number(partes[0]) : 0;
      var max = partes[1] ? Number(partes[1]) : Infinity;
      if (p.valor < min || p.valor > max) return false;
    }
    if (f.area && (!p.area || p.area < Number(f.area))) return false;
    if (texto) {
      var alvo = normalizar([p.codigo, p.ramo, p.bairro, p.endereco, p.cidade].join(" "));
      if (alvo.indexOf(texto) === -1) return false;
    }
    return true;
  });
  var ordem = f.ordem || "destaque";
  lista.sort(function (a, b) {
    if (ordem === "menor") return a.valor - b.valor;
    if (ordem === "maior") return b.valor - a.valor;
    if (ordem === "area") return (b.area || 0) - (a.area || 0);
    if (ordem === "liquido") return (b.faturamento_liquido || 0) - (a.faturamento_liquido || 0);
    if (a.destaque !== b.destaque) return a.destaque ? -1 : 1;
    return a.valor - b.valor;
  });
  return lista;
}
/* progresso 0..1 da hero a partir da posição da seção */
function progressoHero(topoSecao, alturaSecao, alturaJanela) {
  var total = alturaSecao - alturaJanela;
  if (total <= 0) return 0;
  var p = -topoSecao / total;
  return Math.min(1, Math.max(0, p));
}
/* opacidades das 3 camadas (fachada -> vitrine -> interior) para um progresso 0..1 */
function camadasHero(p) {
  var t = p * 2; /* 0..2 */
  function op(i) {
    var d = Math.abs(t - i);
    return Math.min(1, Math.max(0, 1 - d));
  }
  return [op(0), op(1), op(2)];
}
function linkWhats(numero, mensagem) {
  return "https://wa.me/" + numero + "?text=" + encodeURIComponent(mensagem);
}
function mensagemPonto(p) {
  return "Olá! Vim pelo site da RTA e tenho interesse no ponto comercial: " +
    p.ramo + " — " + p.bairro + " (código " + p.codigo + "), anunciado por " +
    formatarReais(p.valor) + ". Pode me passar mais informações?";
}
if (typeof module !== "undefined" && module.exports) {
  module.exports = { normalizar, formatarReais, filtrarPontos, progressoHero, camadasHero, linkWhats, mensagemPonto };
}

/* ---------- navegador ---------- */
if (typeof document !== "undefined") {
  var estado = { pontos: [], config: null, visiveis: 12, filtrados: [], atual: null, fotoIdx: 0 };
  var $ = function (id) { return document.getElementById(id); };

  function caminhoFoto(foto) {
    if (!foto) return "";
    if (/^https?:\/\//.test(foto) || foto.indexOf("assets/") === 0) return foto;
    return foto.replace(/^\//, "");
  }

  function preencherConfig(c) {
    document.querySelectorAll("[data-whats]").forEach(function (a) {
      a.href = linkWhats(c.whatsapp, a.getAttribute("data-whats"));
    });
    $("sobreNome").textContent = c.nome;
    $("sobreTexto").textContent = c.sobre;
    $("sobreCreci").textContent = c.creci;
    $("sobreCidade").textContent = c.cidade;
    if (c.foto_sobre) $("sobreFoto").src = caminhoFoto(c.foto_sobre);
    $("contatoWhats").textContent = c.whatsapp_exibicao;
    $("contatoWhats").href = linkWhats(c.whatsapp, "Olá! Vim pelo site da RTA e quero informações sobre os pontos comerciais.");
    $("contatoEmail").textContent = c.email;
    $("contatoEmail").href = "mailto:" + c.email;
    $("contatoFax").textContent = c.telefax;
    $("rodapeCreci").textContent = c.creci + " · " + c.cidade;
    $("rodapeEmail").textContent = c.email;
    $("rodapeEmail").href = "mailto:" + c.email;
    $("rodapeWhats").textContent = "WhatsApp " + c.whatsapp_exibicao;
    $("rodapeWhats").href = linkWhats(c.whatsapp, "Olá! Vim pelo site da RTA.");
    $("rodapeFax").textContent = "Telefax " + c.telefax;
    $("ano").textContent = new Date().getFullYear();
  }

  function opcoesFiltro() {
    var ramos = [], bairros = [];
    estado.pontos.forEach(function (p) {
      if (ramos.indexOf(p.ramo) === -1) ramos.push(p.ramo);
      var b = p.bairro + " — " + p.cidade;
      if (bairros.indexOf(b) === -1) bairros.push(b);
    });
    ramos.sort(); bairros.sort();
    ramos.forEach(function (r) { $("fRamo").insertAdjacentHTML("beforeend", "<option>" + r + "</option>"); });
    bairros.forEach(function (b) { $("fBairro").insertAdjacentHTML("beforeend", "<option>" + b + "</option>"); });
  }

  function cardHTML(p) {
    var dados = [];
    if (p.area) dados.push(p.area.toLocaleString("pt-BR") + " m²");
    if (p.aluguel) dados.push("Aluguel " + formatarReais(p.aluguel) + "/mês");
    if (p.faturamento_liquido) dados.push("Líquido " + formatarReais(p.faturamento_liquido));
    return '<article class="card">' +
      '<div class="card-foto"><img loading="lazy" src="' + caminhoFoto(p.fotos[0]) + '" alt="' + p.ramo + " — " + p.bairro + '">' +
      (p.destaque ? '<span class="selo">Destaque</span>' : "") +
      '<span class="card-codigo">Código ' + p.codigo + "</span></div>" +
      '<div class="card-corpo">' +
      '<p class="card-ramo">' + p.ramo + "</p>" +
      '<h3 class="card-titulo">' + p.ramo + " — " + p.bairro + "</h3>" +
      '<p class="card-local">' + p.endereco + " · " + p.bairro + ", " + p.cidade + "</p>" +
      '<p class="card-valor">' + formatarReais(p.valor) + "</p>" +
      '<div class="card-dados">' + dados.map(function (d) { return "<span>" + d + "</span>"; }).join("") + "</div>" +
      '<div class="card-acoes">' +
      '<button class="btn btn-escuro" type="button" data-detalhe="' + p.codigo + '">Ver detalhes</button>' +
      '<a class="btn btn-dourado" target="_blank" rel="noopener" href="' +
        linkWhats(estado.config.whatsapp, mensagemPonto(p)) + '">WhatsApp</a>' +
      "</div></div></article>";
  }

  function renderizar() {
    var f = {
      texto: $("fTexto").value, ramo: $("fRamo").value, bairro: $("fBairro").value,
      preco: $("fPreco").value, area: $("fArea").value, ordem: $("fOrdem").value
    };
    estado.filtrados = filtrarPontos(estado.pontos, f);
    var total = estado.filtrados.length;
    $("contador").textContent = total === 1 ? "1 ponto encontrado" : total + " pontos encontrados";
    $("vazio").hidden = total !== 0;
    $("grade").innerHTML = estado.filtrados.slice(0, estado.visiveis).map(cardHTML).join("");
    $("verMais").style.display = total > estado.visiveis ? "" : "none";
    document.querySelectorAll("[data-detalhe]").forEach(function (b) {
      b.addEventListener("click", function () { abrirDetalhe(b.getAttribute("data-detalhe")); });
    });
  }

  function numero(rotulo, valor) {
    return "<div><dt>" + rotulo + "</dt><dd>" + valor + "</dd></div>";
  }
  function mostrarFoto() {
    var p = estado.atual;
    $("galeriaImg").src = caminhoFoto(p.fotos[estado.fotoIdx]);
    $("galeriaImg").alt = p.ramo + " — " + p.bairro + (estado.fotoIdx === 0 ? " (fachada)" : " (interior)");
    $("galeriaContador").textContent = (estado.fotoIdx + 1) + " / " + p.fotos.length;
  }
  function abrirDetalhe(codigo) {
    var p = estado.pontos.filter(function (x) { return String(x.codigo) === String(codigo); })[0];
    if (!p) return;
    estado.atual = p; estado.fotoIdx = 0;
    $("modalCodigo").textContent = "Código " + p.codigo + " · " + (p.situacao || "Disponível");
    $("modalTitulo").textContent = p.ramo + " — " + p.bairro;
    $("modalLocal").textContent = p.endereco + " · " + p.bairro + ", " + p.cidade;
    $("modalValor").textContent = formatarReais(p.valor);
    $("modalNumeros").innerHTML =
      numero("Aluguel mensal", p.aluguel ? formatarReais(p.aluguel) : "Não informado") +
      numero("Área", p.area ? p.area.toLocaleString("pt-BR") + " m²" : "Não informada") +
      numero("Faturamento diário", formatarReais(p.faturamento_diario)) +
      numero("Faturamento líquido", formatarReais(p.faturamento_liquido)) +
      numero("Funcionários", p.funcionarios || "Não informado") +
      numero("Situação", p.situacao || "Disponível");
    $("modalObs").textContent = p.observacoes || "";
    $("modalWhats").href = linkWhats(estado.config.whatsapp, mensagemPonto(p));
    mostrarFoto();
    $("modal").hidden = false;
    document.body.style.overflow = "hidden";
    if (location.hash !== "#ponto-" + p.codigo) history.replaceState(null, "", "#ponto-" + p.codigo);
  }
  function fecharDetalhe() {
    $("modal").hidden = true;
    document.body.style.overflow = "";
    history.replaceState(null, "", "#pontos");
  }

  /* hero controlada pelo scroll: avança descendo, reverte subindo */
  var hero = document.querySelector(".hero");
  var camadas = document.querySelectorAll(".hero-img");
  var legendas = ["Fachada", "Vitrine", "Interior"];
  function atualizarHero() {
    var r = hero.getBoundingClientRect();
    var p = progressoHero(r.top, hero.offsetHeight, window.innerHeight);
    var ops = camadasHero(p);
    camadas.forEach(function (img, i) {
      img.style.opacity = ops[i];
      img.style.transform = "scale(" + (1.08 - 0.08 * Math.min(1, Math.abs(p * 2 - i) === 0 ? 1 : 1 - Math.abs(p * 2 - i))) + ")";
    });
    $("heroBarra").style.width = (p * 100) + "%";
    $("heroLegenda").textContent = legendas[Math.round(p * 2)];
    document.querySelector(".hero-role").style.opacity = p > 0.04 ? 0 : 1;
    $("topo").classList.toggle("solido", window.scrollY > hero.offsetHeight - window.innerHeight - 70);
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(function () { atualizarHero(); ticking = false; }); }
  }, { passive: true });
  window.addEventListener("resize", atualizarHero);

  document.addEventListener("DOMContentLoaded", function () {
    atualizarHero();
    Promise.all([
      fetch("data/config.json").then(function (r) { return r.json(); }),
      fetch("data/pontos.json").then(function (r) { return r.json(); })
    ]).then(function (res) {
      estado.config = res[0];
      estado.pontos = res[1].pontos || [];
      preencherConfig(estado.config);
      opcoesFiltro();
      renderizar();
      var m = location.hash.match(/^#ponto-(\d+)$/);
      if (m) abrirDetalhe(m[1]);
    }).catch(function () {
      $("contador").textContent = "Não foi possível carregar os pontos. Se você abriu o arquivo direto no computador, use um servidor local (veja o README).";
    });

    ["fTexto", "fRamo", "fBairro", "fPreco", "fArea", "fOrdem"].forEach(function (id) {
      $(id).addEventListener("input", function () { estado.visiveis = 12; renderizar(); });
      $(id).addEventListener("change", function () { estado.visiveis = 12; renderizar(); });
    });
    $("busca").addEventListener("submit", function (e) { e.preventDefault(); });
    $("verMais").addEventListener("click", function () { estado.visiveis += 12; renderizar(); });

    document.querySelectorAll("[data-fechar]").forEach(function (el) {
      el.addEventListener("click", fecharDetalhe);
    });
    document.addEventListener("keydown", function (e) {
      if ($("modal").hidden) return;
      if (e.key === "Escape") fecharDetalhe();
      if (e.key === "ArrowRight") $("galeriaDepois").click();
      if (e.key === "ArrowLeft") $("galeriaAntes").click();
    });
    $("galeriaDepois").addEventListener("click", function () {
      estado.fotoIdx = (estado.fotoIdx + 1) % estado.atual.fotos.length; mostrarFoto();
    });
    $("galeriaAntes").addEventListener("click", function () {
      estado.fotoIdx = (estado.fotoIdx - 1 + estado.atual.fotos.length) % estado.atual.fotos.length; mostrarFoto();
    });
    $("modalVisita").addEventListener("click", function () {
      var p = estado.atual;
      fecharDetalhe();
      $("cPonto").value = p.ramo + " — " + p.bairro + " (código " + p.codigo + ")";
      $("cMsg").value = "Olá! Quero agendar uma visita ao ponto " + p.ramo + " — " + p.bairro +
        " (código " + p.codigo + "), anunciado por " + formatarReais(p.valor) + ".";
      document.getElementById("contato").scrollIntoView({ behavior: "smooth" });
    });
    $("formContato").addEventListener("submit", function (e) {
      e.preventDefault();
      var partes = ["Olá! Vim pelo site da RTA."];
      if ($("cNome").value.trim()) partes.push("Meu nome é " + $("cNome").value.trim() + ".");
      if ($("cPonto").value.trim()) partes.push("Tenho interesse em: " + $("cPonto").value.trim() + ".");
      if ($("cMsg").value.trim()) partes.push($("cMsg").value.trim());
      window.open(linkWhats(estado.config.whatsapp, partes.join(" ")), "_blank");
    });
  });

  /* ---------- Instalar como app (PWA) ----------
     O botão aparece SEMPRE (exceto já instalado), sem depender do
     beforeinstallprompt — esse evento nem sempre dispara (falta de
     engajamento, prompt já dispensado, navegador embutido etc.).
     No clique: se houver evento guardado, abre o prompt nativo;
     se não houver, mostra o painel com o caminho manual por
     navegador. Nada instala sozinho: sempre pede confirmação. */
  (function instalarApp() {
    var btn = document.getElementById("btnInstalar");
    var dica = document.getElementById("dicaIos");
    var painel = document.getElementById("painelInstalar");
    if (!btn) return;
    var emApp = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true;
    if (emApp) { btn.hidden = true; if (painel) painel.hidden = true; return; }
    var ua = navigator.userAgent || "";
    var ehIOS = /iphone|ipad|ipod/i.test(ua) && !window.MSStream;
    var ehSamsung = /samsungbrowser/i.test(ua);
    var ehAndroid = /android/i.test(ua);
    var evento = null;
    function mostrarPainel() {
      if (!painel) return;
      var chave = ehIOS ? "ios" : ehSamsung ? "samsung" :
        ehAndroid ? "android-chrome" : "desktop";
      var itens = painel.querySelectorAll("li[data-navegador]");
      for (var i = 0; i < itens.length; i++) {
        itens[i].classList.toggle("ativo", itens[i].getAttribute("data-navegador") === chave);
      }
      painel.hidden = false;
    }
    function fecharPainel() { if (painel) painel.hidden = true; }
    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      evento = e;
    });
    window.addEventListener("appinstalled", function () {
      evento = null;
      btn.hidden = true;
      fecharPainel();
    });
    btn.addEventListener("click", function () {
      if (evento) {
        evento.prompt();
        if (evento.userChoice) {
          evento.userChoice.then(function (escolha) {
            evento = null;
            if (escolha && escolha.outcome === "accepted") btn.hidden = true;
            else mostrarPainel();
          }).catch(function () { mostrarPainel(); });
        } else { mostrarPainel(); }
      } else {
        mostrarPainel();
      }
    });
    var fecharPainelBtn = document.getElementById("painelInstalarFechar");
    if (fecharPainelBtn) fecharPainelBtn.addEventListener("click", fecharPainel);
    if (ehIOS && dica) {
      dica.hidden = false;
      var fechar = document.getElementById("dicaIosFechar");
      if (fechar) fechar.addEventListener("click", function () { dica.hidden = true; });
    }
    // Service worker: caminhos relativos, funciona em subpasta (GitHub Pages).
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function () {
        navigator.serviceWorker.register("sw.js").then(function (reg) {
          if (reg && reg.update) reg.update();
        }).catch(function () {});
      });
    }
  })();

}
