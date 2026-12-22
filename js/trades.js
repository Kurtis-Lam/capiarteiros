(function () {
  var el = CAP.el;
  var $ = function (id) { return document.getElementById(id); };
  var data = null, myTeam = null;
  var FINISH_LEVELS = {
    rascunho: ["Rascunho", 1],
    lineart: ["Lineart", 2],
    cor: ["Colorido", 3],
    acabada: ["Acabada", 4]
  };

  function apiSrc(path) {
    return (CAP.PREVIEW ? "cap-img:" : CAP.API) + path;
  }

  function lightbox(src) {
    var overlay = el("div", { className: "lupa", role: "dialog", "aria-label": "Arte em tela cheia", tabindex: -1 }, [
      el("img", { src: src, alt: "" })
    ]);
    overlay.onclick = function () { overlay.remove(); };
    document.body.appendChild(overlay);
    overlay.focus();
  }

  function load() {
    return CAP.api("/api/trocas").then(function (res) {
      data = res;
      var teamPromise = CAP.tok() && res.evento
        ? CAP.api("/api/painel/trocas", { auth: true, cli: false })
            .then(function (panelRes) { myTeam = panelRes.meuTime; })
            .catch(function () {})
        : Promise.resolve();
      return teamPromise.then(function () {
        renderEvent();
        renderShowcase();
        renderFeed();
        CAP.reflections();
        CAP.reveal();
        handleHash();
      });
    }).catch(function (err) {
      $("vitrine").textContent = err.message;
    });
  }

  var timer = null;

  function renderEvent() {
    var box = $("evento");
    box.textContent = "";
    clearInterval(timer);
    var ev = data.evento;
    if (!ev) return;
    var now = Date.now();
    var isOpen = ev.ativo && now < ev.fim;
    var hasStarted = now >= ev.inicio;
    var total = ev.pontos[0] + ev.pontos[1] || 1;
    var clockEl = el("span", { className: "relogio" });

    function updateClock() {
      var target = !hasStarted ? ev.inicio : ev.fim;
      var diff = target - Date.now();
      if (!isOpen || diff <= 0) {
        clockEl.textContent = "Evento encerrado";
        return;
      }
      var days = Math.floor(diff / 864e5);
      var hours = Math.floor(diff % 864e5 / 36e5);
      var minutes = Math.floor(diff % 36e5 / 6e4);
      var seconds = Math.floor(diff % 6e4 / 1000);
      clockEl.textContent = (hasStarted ? "Acaba em " : "Começa em ") + (days ? days + "d " : "") + hours + "h " + minutes + "min " + seconds + "s";
    }

    updateClock();
    timer = setInterval(updateClock, CAP.calm ? 30000 : 1000);

    var tugBar = el("div", {
      className: "cabo",
      role: "img",
      "aria-label": ev.times[0].nome + " " + ev.pontos[0] + " pontos, " + ev.times[1].nome + " " + ev.pontos[1] + " pontos"
    });
    ev.times.forEach(function (team, idx) {
      tugBar.appendChild(el("div", { style: "background:" + team.cor + ";flex:1", text: team.nome + " • " + ev.pontos[idx] }));
    });
    setTimeout(function () {
      [].forEach.call(tugBar.children, function (bar, idx) {
        bar.style.flex = String(Math.max(0.18, ev.pontos[idx] / total));
      });
    }, 120);

    var section = el("section", { className: "evento vidro rv", style: "border-color:" + ev.times[0].cor }, [
      el("div", { style: "display:flex;justify-content:space-between;gap:14px;flex-wrap:wrap;align-items:baseline" }, [
        el("h2", { text: ev.nome }),
        clockEl
      ]),
      ev.tema ? el("p", { className: "sub", text: "Tema: " + ev.tema, style: "margin:6px 0 0" }) : null,
      tugBar,
      el("p", { className: "pequeno", text: ev.membros[0] + " artista(s) no " + ev.times[0].nome + " • " + ev.membros[1] + " no " + ev.times[1].nome })
    ]);

    if (isOpen) {
      if (!CAP.tok()) {
        section.appendChild(el("p", null, [
          el("a", { className: "btn peq", href: "/login", text: "Entrar como artista para escolher um time" })
        ]));
      } else if (myTeam === null || myTeam === undefined) {
        section.appendChild(el("div", { className: "times" }, ev.times.map(function (team, idx) {
          return el("button", {
            type: "button",
            className: "time-bt",
            style: "--c:" + team.cor,
            text: "Entrar no " + team.nome,
            onclick: function () {
              var btn = this;
              if (!btn.dataset.ok) {
                btn.dataset.ok = 1;
                btn.textContent = "Confirmar " + team.nome + " (não dá pra trocar depois)";
                return;
              }
              CAP.api("/api/painel/evento", { auth: true, cli: false, body: { time: idx } })
                .then(function () {
                  CAP.toast("Bem-vinda(o) ao " + team.nome + "!");
                  load();
                })
                .catch(function (err) { CAP.toast(err.message); });
            }
          });
        })));
      } else {
        section.appendChild(el("p", {
          text: "Você está no " + ev.times[myTeam].nome + ". Desenhe OCs do outro time para pontuar!",
          style: "font-weight:800;color:" + ev.times[myTeam].cor
        }));
      }
    }

    if (ev.top.length) {
      section.appendChild(el("ol", { className: "top-ev" }, ev.top.map(function (artist, idx) {
        var av = el("span", { className: "fotinho" });
        if (artist.avatar) av.appendChild(el("img", { src: CAP.img(artist.slug, "avatar", artist.v), alt: "" }));
        else av.textContent = artist.nome.charAt(0);
        return el("li", { style: "--c:" + (ev.times[artist.time] ? ev.times[artist.time].cor : "#fff") }, [
          el("b", { text: idx + 1 + "º" }),
          av,
          el("a", { href: "/" + artist.slug, text: artist.nome, style: "flex:1;color:inherit" }),
          el("small", { text: artist.pts + " pts" })
        ]);
      })));
    }
    box.appendChild(section);
  }

  function renderShowcase() {
    var grid = $("vitrine");
    grid.textContent = "";
    if (!data.vitrine.length) {
      grid.appendChild(el("p", { className: "pequeno", text: "Ainda não tem personagens para troca. Artistas cadastram OCs no painel, na aba Trocas." }));
      return;
    }
    data.vitrine.forEach(function (entry) {
      grid.appendChild(buildOcCard(entry.slug, entry.nome, entry.oc));
    });
  }

  function buildOcCard(slug, artistName, oc) {
    var thumb = el("div", { className: "ft" });
    if (oc.imgs.length) {
      thumb.appendChild(el("img", { src: apiSrc("/api/ocimg/" + slug + "/" + oc.oid + "/" + oc.imgs[0] + "?v=" + oc.v), alt: oc.nome, loading: "lazy" }));
    } else {
      thumb.textContent = oc.nome.charAt(0);
    }
    thumb.onclick = function () {
      if (oc.imgs.length) lightbox(thumb.querySelector("img").src);
    };
    return el("article", { className: "oc-card rv", id: "oc-" + slug + "-" + oc.oid }, [
      thumb,
      el("div", { className: "tx" }, [
        el("b", { text: oc.nome }),
        el("small", null, ["de ", el("a", { href: "/" + slug, text: artistName })]),
        oc.desc ? el("small", { text: oc.desc.slice(0, 120) + (oc.desc.length > 120 ? "..." : "") }) : null,
        el("button", {
          type: "button",
          className: "btn peq",
          text: "Desenhar " + oc.nome,
          style: "margin-top:auto",
          onclick: function () { openDrawModal(slug, artistName, oc); }
        })
      ])
    ]);
  }

  $("mais-ocs").onclick = function () {
    CAP.api("/api/trocas").then(function (res) {
      data.vitrine = res.vitrine;
      renderShowcase();
      CAP.reveal();
    });
  };

  function openDrawModal(slug, artistName, oc) {
    if (!CAP.tok()) {
      CAP.toast("Só artistas participam das trocas. Entre no seu painel primeiro.");
      return;
    }
    var backdrop = el("div", { className: "ed-fundo", role: "dialog", "aria-modal": "true", "aria-label": "Publicar troca" });
    var box = el("div", { className: "ed-caixa vidro", style: "position:relative;width:min(600px,100%)" });
    function close() { backdrop.remove(); }

    var levelGroup = el("div", { className: "niveis", role: "radiogroup", "aria-label": "Acabamento" });
    Object.keys(FINISH_LEVELS).forEach(function (key, idx) {
      levelGroup.appendChild(el("label", null, [
        el("input", { type: "radio", name: "tr-niv", value: key, checked: idx === 2 }),
        el("b", { text: "+" + FINISH_LEVELS[key][1] }),
        FINISH_LEVELS[key][0]
      ]));
    });

    var fileInput = el("input", { type: "file", accept: "image/*", hidden: true });
    var form = el("form", { novalidate: true }, [
      el("div", { className: "campo" }, [
        el("label", { for: "tr-tit", text: "Título (opcional)" }),
        el("input", { type: "text", id: "tr-tit", maxlength: 80 })
      ]),
      el("div", { className: "campo" }, [el("label", { text: "Acabamento" }), levelGroup]),
      el("label", { className: "chk" }, [el("input", { type: "checkbox", id: "tr-cen" }), "Tem cenário (+2)"]),
      el("div", { className: "campo" }, [
        el("label", { for: "tr-desc", text: "Recado para " + artistName + " (opcional)" }),
        el("textarea", { id: "tr-desc", rows: 2, maxlength: 600 })
      ]),
      el("label", { className: "chk" }, [el("input", { type: "checkbox", id: "tr-mao" }), "Desenhei à mão, sem IA e sem traçar arte de outra pessoa."]),
      el("p", { className: "erro", role: "alert" }),
      el("button", { type: "submit", className: "btn", text: "Escolher a arte e publicar", style: "width:100%" }),
      fileInput
    ]);

    box.appendChild(el("button", { type: "button", className: "ed-x", "aria-label": "Fechar", text: "✕", onclick: close }));
    box.appendChild(el("h2", { text: "Desenhar " + oc.nome }));
    box.appendChild(el("p", { className: "pequeno", text: "Personagem de " + artistName + ". Ela recebe um aviso quando você publicar." }));
    box.appendChild(form);

    form.onsubmit = function (event) {
      event.preventDefault();
      var errorEl = form.querySelector(".erro");
      if (!form.querySelector("#tr-mao").checked) {
        errorEl.textContent = "Confirme que a arte foi feita à mão, sem IA.";
        return;
      }
      errorEl.textContent = "";
      fileInput.click();
    };

    fileInput.onchange = function () {
      if (!fileInput.files.length) return;
      var payload = {
        alvo: slug,
        oid: oc.oid,
        titulo: form.querySelector("#tr-tit").value.trim(),
        nivel: form.querySelector("input[name=tr-niv]:checked").value,
        cenario: form.querySelector("#tr-cen").checked,
        desc: form.querySelector("#tr-desc").value.trim(),
        maoLivre: true
      };
      close();
      EDITOR.open([fileInput.files[0]], {
        title: "Sua arte de " + oc.nome,
        upload: function (blob) {
          return CAP.api("/api/painel/troca", { auth: true, cli: false, body: payload })
            .then(function (res) {
              return CAP.api("/api/painel/troca/" + res.ataque.atid + "/img", {
                auth: true,
                cli: false,
                method: "PUT",
                body: blob,
                headers: { "Content-Type": blob.type }
              });
            })
            .then(function (res) {
              CAP.toast(res.ataque.revide ? "Revide publicado! +" + res.ataque.pts + " pts" : "Troca publicada! +" + res.ataque.pts + " pts");
              history.replaceState(null, "", "#a-" + res.ataque.atid);
              load();
            });
        }
      });
    };

    backdrop.onclick = function (event) { if (event.target === backdrop) close(); };
    backdrop.appendChild(box);
    document.body.appendChild(backdrop);
    box.querySelector("input").focus();
  }

  function buildTradeCard(trade) {
    var ev = data.evento && trade.ev === data.evento.eid ? data.evento : null;
    var imgSrc = apiSrc("/api/ataqueimg/" + trade.atid);
    return el("article", {
      className: "troca-card rv",
      id: "a-" + trade.atid,
      style: ev && ev.times[trade.time] ? "border-color:" + ev.times[trade.time].cor : ""
    }, [
      el("button", { type: "button", className: "ver", "aria-label": "Ver arte em tela cheia", onclick: function () { lightbox(imgSrc); } }, [
        el("img", { src: imgSrc, alt: (trade.titulo || trade.ocNome) + ", por " + trade.deNome, loading: "lazy" })
      ]),
      el("div", { className: "tx" }, [
        trade.titulo ? el("b", { text: trade.titulo, style: "display:block" }) : null,
        el("div", null, [
          el("a", { href: "/" + trade.deSlug, text: trade.deNome }),
          " desenhou ",
          el("b", { text: trade.ocNome }),
          " de ",
          el("a", { href: "/" + trade.paraSlug, text: trade.paraNome })
        ]),
        el("div", { className: "tags" }, [
          el("span", { text: (FINISH_LEVELS[trade.nivel] || FINISH_LEVELS.rascunho)[0] + (trade.cenario ? " + cenário" : "") }),
          trade.revide ? el("span", { className: "rv", text: "Revide" }) : null,
          ev && trade.valeu ? el("span", { className: "pt", text: "+" + trade.pts + " " + ev.times[trade.time].nome }) : null,
          el("span", { text: CAP.when(trade.ts) })
        ])
      ])
    ]);
  }

  function renderFeed() {
    var container = $("mural");
    container.textContent = "";
    if (!data.feed.length) {
      container.appendChild(el("p", { className: "pequeno", text: "Nenhuma troca ainda. Que tal a primeira?" }));
      return;
    }
    data.feed.forEach(function (trade) {
      container.appendChild(buildTradeCard(trade));
    });
  }

  function handleHash() {
    var hash = location.hash, match;
    if ((match = hash.match(/^#a-([0-9a-f]{12})$/))) {
      var card = $("a-" + match[1]);
      if (card) {
        card.classList.add("realce", "on");
        card.scrollIntoView({ block: "center" });
      }
    }
    if ((match = hash.match(/^#oc-([a-z0-9]{1,24})-([0-9a-f]{6})$/))) {
      CAP.api("/api/trocas/" + match[1]).then(function (res) {
        var oc = res.ocs.filter(function (item) { return item.oid === match[2]; })[0];
        if (oc) {
          CAP.api("/api/publico/" + match[1]).then(function (profileRes) {
            openDrawModal(match[1], profileRes.perfil.nome, oc);
          });
        }
      });
    }
  }

  CAP.buildTradeCard = buildTradeCard;
  load();
})();
