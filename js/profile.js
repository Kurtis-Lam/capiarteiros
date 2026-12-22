(function () {
  var el = CAP.el;
  var $ = function (id) { return document.getElementById(id); };
  var match = location.pathname.match(/^\/(?:a\/)?([a-z0-9]{1,24})\/?$/i);
  var slug = (match ? match[1] : new URLSearchParams(location.search).get("u") || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  var page = $("pagina");

  if (!slug) {
    showPageError("Esse link de perfil está incompleto.");
    return;
  }

  function showPageError(message) {
    page.textContent = "";
    page.appendChild(el("div", { className: "wrap carregando" }, [
      el("div", { className: "vidro cx", style: "text-align:center;max-width:520px" }, [
        el("h2", { text: "Perfil não encontrado" }),
        el("p", { text: message }),
        el("a", { className: "btn", href: "/#explorar", text: "Ver outras artistas" })
      ])
    ]));
  }

  var SOCIALS = {
    instagram: ["Instagram", "https://instagram.com/"],
    x: ["X", "https://x.com/"],
    tiktok: ["TikTok", "https://tiktok.com/@"],
    twitch: ["Twitch", "https://twitch.tv/"],
    bluesky: ["Bluesky", "https://bsky.app/profile/"]
  };
  var STATUS_LABELS = {
    aberta: "Comissões abertas",
    lotada: "Fila lotada",
    fechada: "Fila fechada",
    lista: "Lista de espera"
  };

  CAP.api("/api/publico/" + slug).then(renderPage).catch(function (err) {
    showPageError(err.status === 404 ? "Confira se o link está certo. Talvez a artista tenha mudado o endereço." : err.message);
  });

  function renderPage(res) {
    var artist = res.perfil;
    document.title = artist.nome + " — CapiArte";
    document.body.dataset.tema = artist.tema || "verde";
    if (artist.paleta) applyPalette(artist.paleta);
    var meta = document.querySelector("meta[name=description]") || document.head.appendChild(el("meta", { name: "description" }));
    meta.setAttribute("content", (artist.bio || "Artista na CapiArte").slice(0, 150));
    page.textContent = "";

    var cover = el("div", { className: "capa" });
    if (artist.imgs.banner) cover.appendChild(el("img", { src: CAP.img(artist.slug, "banner", artist.imgs.banner), alt: "" }));

    var avatarEl = el("div", { className: "av" }, [
      el("div", { className: "in" }, [
        artist.imgs.avatar ? el("img", { src: CAP.img(artist.slug, "avatar", artist.imgs.avatar), alt: "Foto de " + artist.nome }) : null
      ])
    ]);

    var queueEl = el("div", { className: "fila", "aria-label": artist.ocupadas + " de " + artist.vagas + " vagas ocupadas" });
    for (var i = 0; i < artist.vagas; i++) queueEl.appendChild(el("i", { className: i < artist.ocupadas ? "ok" : "" }));

    var socialsEl = el("div", { className: "redes" });
    Object.keys(SOCIALS).forEach(function (key) {
      if (artist.redes[key]) {
        socialsEl.appendChild(el("a", {
          href: SOCIALS[key][1] + encodeURIComponent(artist.redes[key]),
          target: "_blank",
          rel: "noopener",
          text: SOCIALS[key][0]
        }));
      }
    });

    var followBtn = el("button", {
      type: "button",
      className: "btn vidrado",
      text: CAP.isFollowing(artist.slug) ? "Notificações ativadas" : "Avisar quando abrir vaga"
    });
    followBtn.onclick = function () {
      if (CAP.isFollowing(artist.slug)) {
        CAP.unfollow(artist.slug).then(function () {
          followBtn.textContent = "Avisar quando abrir vaga";
          CAP.toast("Você não vai mais receber avisos de " + artist.nome + ".");
        });
        return;
      }
      followBtn.disabled = true;
      CAP.follow(artist.slug).then(function () {
        followBtn.textContent = "Notificações ativadas";
        CAP.toast("Pronto! Você vai saber quando " + artist.nome + " abrir vaga.");
      }).catch(function (err) {
        CAP.toast(err.message);
      }).then(function () {
        followBtn.disabled = false;
      });
    };

    var canOrder = artist.status === "aberta";
    page.appendChild(cover);
    page.appendChild(el("div", { className: "wrap" }, [
      el("div", { className: "cabeca" }, [
        avatarEl,
        el("div", null, [
          el("h1", { text: artist.nome }),
          artist.recomendado ? buildRecommendedSeal() : null,
          el("div", { style: "margin:0 0 12px" }, [BADGES.mark(artist.med, artist.fund, { progress: false })]),
          el("div", { className: "onde", text: [artist.cidade, artist.tags.join(", ")].filter(Boolean).join(" • ") }),
          el("span", { className: "status " + artist.status, text: STATUS_LABELS[artist.status] }),
          queueEl,
          el("small", { className: "pequeno", text: artist.ocupadas + " de " + artist.vagas + " vagas ocupadas" }),
          socialsEl
        ]),
        el("div", { className: "lado-acoes" }, [
          canOrder ? el("a", { className: "btn", href: "#pedir", text: "Fazer um pedido" }) : null,
          artist.loja && artist.loja.itens.length ? el("a", { className: "btn vidrado", href: "#lojinha", text: "Ver lojinha" }) : null,
          followBtn,
          el("a", { className: "btn vidrado", href: "/account#msg-" + artist.slug, text: "Mandar mensagem" }),
          el("button", { type: "button", className: "btn vidrado", text: "Compartilhar", onclick: shareProfile }),
          artist.siteExt ? el("a", { className: "btn vidrado", href: artist.siteExt, target: "_blank", rel: "noopener", text: "Site completo de " + artist.nome.split(" ")[0] }) : null
        ])
      ]),
      el("div", { className: "grade-p" }, [
        el("div", null, [
          artist.imgs.port.length ? el("section", { className: "cx vidro rv", "aria-label": "Portfólio", style: "padding-top:24px" }, [
            el("h2", { text: "Portfólio" }),
            buildMosaic(artist)
          ]) : null,
          artist.precos.length ? el("section", { className: "cx vidro rv", "aria-label": "Preços" }, [
            el("h2", { text: "Tabela de preços" }),
            el("div", { className: "precos" }, artist.precos.map(function (price) {
              return el("div", { className: "preco vidro " + (artist.tema === "ouro" ? "ouro" : artist.tema === "azul" ? "anil" : "verde") }, [
                el("h3", { text: price.titulo }),
                el("div", { className: "v", text: CAP.brl(price.preco) }),
                price.desc ? el("p", { text: price.desc }) : null
              ]);
            }))
          ]) : null,
          artist.loja && artist.loja.itens.length ? buildShop(artist) : null,
          buildOrderForm(artist)
        ]),
        el("aside", null, [
          artist.bio ? el("section", { className: "cx vidro rv" }, [
            el("h2", { text: "Sobre" }),
            el("p", { className: "bio", text: artist.bio })
          ]) : null,
          artist.regras.sim.length || artist.regras.nao.length ? el("section", { className: "cx vidro rv" }, [
            el("h2", { text: "Desenho / não desenho" }),
            el("ul", { className: "regras" },
              artist.regras.sim.map(function (rule) { return el("li", { className: "s", text: rule }); })
                .concat(artist.regras.nao.map(function (rule) { return el("li", { className: "n", text: rule }); }))
            )
          ]) : null,
          el("section", { className: "cx vidro rv" }, [
            el("h2", { text: "Como funciona" }),
            el("div", { className: "trilho lista-etapas", style: "--n:1;grid-template-columns:1fr;gap:12px" }, artist.etapas.map(function (label, idx) {
              return el("div", { className: "et", style: "display:flex;align-items:center;gap:12px;text-align:left" }, [
                el("b", { text: String(idx + 1), style: "margin:0;flex:none;width:42px;height:42px;font-size:.95rem" }),
                el("span", { text: label })
              ]);
            }))
          ])
        ])
      ]),
      buildCommunity(artist),
      buildTrades(artist),
      buildFeedbacks(artist, res.feedbacks)
    ]));

    CAP.reflections(page);
    CAP.reveal(page);
    if (location.hash) {
      var target = document.querySelector(location.hash);
      if (target) target.scrollIntoView();
    }
  }

  function hexToRgb(hex) {
    var num = parseInt(hex.slice(1), 16);
    return [num >> 16 & 255, num >> 8 & 255, num & 255];
  }

  function mixColors(a, b, t) {
    var rgbA = hexToRgb(a), rgbB = hexToRgb(b);
    return "#" + rgbA.map(function (v, i) {
      return Math.round(v + (rgbB[i] - v) * t).toString(16).padStart(2, "0");
    }).join("");
  }

  function toRgba(hex, alpha) {
    var c = hexToRgb(hex);
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + alpha + ")";
  }

  function applyPalette(palette) {
    var bg = palette.fundo, primary = palette.primaria || palette.destaque, accent = palette.destaque, text = palette.texto || "#ffffff";
    var rootStyle = document.documentElement.style;
    // Keep original CSS variable names compatible with backend-saved themes and site editor
    var vars = {
      "--anil": bg,
      "--anil-2": mixColors(bg, primary, 0.35),
      "--anil-3": primary,
      "--mata": mixColors(bg, primary, 0.5),
      "--mata-2": mixColors(primary, bg, 0.25),
      "--mata-3": primary,
      "--ouro": accent,
      "--ouro-2": mixColors(accent, "#ffffff", 0.3),
      "--ouro-3": mixColors(accent, "#000000", 0.25),
      "--branco": text,
      "--nevoa": toRgba(text, 0.74),
      "--fraco": toRgba(text, 0.52),
      "--acento": primary,
      "--acento-2": accent,
      "--borda": toRgba(text, 0.18),
      "--vidro": "linear-gradient(150deg," + toRgba(text, 0.13) + "," + toRgba(text, 0.04) + " 45%," + toRgba(text, 0.07) + ")"
    };
    for (var key in vars) rootStyle.setProperty(key, vars[key]);
    document.documentElement.style.background = mixColors(bg, "#000000", 0.35);
    document.body.classList.add("tematizado");
    var themeMeta = document.querySelector("meta[name=theme-color]");
    if (themeMeta) themeMeta.setAttribute("content", bg);
  }

  function buildRecommendedSeal() {
    var seal = el("span", { className: "selo-rec", title: "Artista recomendada pela CapiArte" });
    seal.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.2 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z"/></svg>';
    seal.appendChild(document.createTextNode("Recomendação CapiArte"));
    return seal;
  }

  function shareProfile() {
    var url = location.origin + "/" + slug;
    if (navigator.share) navigator.share({ title: document.title, url: url }).catch(function () {});
    else navigator.clipboard.writeText(url).then(function () { CAP.toast("Link copiado!"); });
  }

  function buildMosaic(artist) {
    var grid = el("div", { className: "mosaico" });
    artist.imgs.port.forEach(function (name, idx) {
      var src = CAP.img(artist.slug, name, artist.v);
      grid.appendChild(el("button", {
        type: "button",
        "aria-label": "Ver arte " + (idx + 1) + " em tela cheia",
        onclick: function () { lightbox(src); }
      }, [
        el("img", { src: src, alt: "Arte " + (idx + 1) + " de " + artist.nome, loading: "lazy" })
      ]));
    });
    return grid;
  }

  function lightbox(src) {
    var overlay = el("div", { className: "lupa", role: "dialog", "aria-label": "Arte em tela cheia", tabindex: -1 }, [
      el("img", { src: src, alt: "" })
    ]);
    function close() {
      overlay.remove();
      removeEventListener("keydown", onKey);
    }
    function onKey(event) { if (event.key === "Escape") close(); }
    overlay.onclick = close;
    addEventListener("keydown", onKey);
    document.body.appendChild(overlay);
    overlay.focus();
  }

  var cart = [], cartKey = "";

  function saveCart() {
    try { localStorage.setItem(cartKey, JSON.stringify(cart)); } catch (err) {}
  }

  function buildShop(artist) {
    cartKey = "cap-carrinho-" + artist.slug;
    try { cart = JSON.parse(localStorage.getItem(cartKey) || "[]"); } catch (err) { cart = []; }
    var items = artist.loja.itens;
    cart = cart.filter(function (c) { return items.some(function (x) { return x.iid === c.iid; }); });
    var section = el("section", { className: "cx vidro rv", id: "lojinha", "aria-label": "Lojinha" }, [
      el("h2", { text: "Lojinha" }),
      artist.loja.local ? el("p", { className: "pequeno", text: artist.loja.local }) : null
    ]);
    var grid = el("div", { className: "produtos" });
    items.forEach(function (item) {
      var soldOut = item.estoque === 0;
      grid.appendChild(el("article", { className: "produto" }, [
        el("div", { className: "ft" }, [
          item.img ? el("img", { src: CAP.img(artist.slug, "l" + item.iid, item.img), alt: item.nome, loading: "lazy" }) : el("span", { text: item.tipo === "fisico" ? "📦" : "💾", "aria-hidden": "true" }),
          el("i", { className: "tipo", text: item.tipo === "fisico" ? "Físico" : "Digital" })
        ]),
        el("h3", { text: item.nome }),
        item.desc ? el("p", { text: item.desc }) : null,
        el("div", { className: "pe" }, [
          el("b", { text: CAP.brl(item.preco) }),
          item.estoque !== null && item.estoque > 0 && item.estoque <= 3 ? el("small", { text: "últimas " + item.estoque }) : null
        ]),
        el("button", {
          type: "button",
          className: "btn peq" + (soldOut ? " vidrado" : ""),
          text: soldOut ? "Esgotado" : "Pôr no carrinho",
          disabled: soldOut,
          onclick: function () { addToCart(artist, item); }
        })
      ]));
    });
    section.appendChild(grid);
    setTimeout(function () { updateCartButton(artist); }, 0);
    return section;
  }

  function addToCart(artist, item) {
    var existing = cart.filter(function (x) { return x.iid === item.iid; })[0];
    var qty = existing ? existing.qtd : 0;
    if (item.estoque !== null && qty >= item.estoque) {
      CAP.toast("Só tem " + item.estoque + " desse.");
      return;
    }
    if (existing) existing.qtd++;
    else cart.push({ iid: item.iid, qtd: 1 });
    saveCart();
    updateCartButton(artist);
    CAP.toast(item.nome + " no carrinho.");
    var btn = document.getElementById("carro-bt");
    if (btn) {
      btn.classList.remove("pula");
      void btn.offsetWidth;
      btn.classList.add("pula");
    }
  }

  function updateCartButton(artist) {
    var btn = document.getElementById("carro-bt");
    var count = cart.reduce(function (sum, x) { return sum + x.qtd; }, 0);
    if (!btn) {
      btn = el("button", { type: "button", id: "carro-bt", className: "carro-bt", onclick: function () { openCart(artist); } });
      document.body.appendChild(btn);
    }
    btn.hidden = !count;
    btn.textContent = "";
    btn.appendChild(el("span", { text: "🛍️", "aria-hidden": "true" }));
    btn.appendChild(document.createTextNode("Carrinho"));
    btn.appendChild(el("b", { text: String(count) }));
    btn.setAttribute("aria-label", "Abrir carrinho, " + count + " item(ns)");
  }

  function openCart(artist) {
    var items = artist.loja.itens, couponPct = 0;
    var backdrop = el("div", { className: "ed-fundo", role: "dialog", "aria-modal": "true", "aria-label": "Carrinho" });
    var box = el("div", { className: "ed-caixa vidro", style: "position:relative;width:min(560px,100%)" });
    function close() {
      backdrop.remove();
      removeEventListener("keydown", onKey);
    }
    function onKey(event) { if (event.key === "Escape") close(); }
    addEventListener("keydown", onKey);
    backdrop.onclick = function (event) { if (event.target === backdrop) close(); };
    function findItem(iid) { return items.filter(function (x) { return x.iid === iid; })[0]; }

    function renderCart() {
      box.textContent = "";
      box.appendChild(el("button", { type: "button", className: "ed-x", "aria-label": "Fechar", text: "✕", onclick: close }));
      box.appendChild(el("h2", { text: "Seu carrinho" }));
      if (!cart.length) {
        box.appendChild(el("p", { text: "O carrinho está vazio." }));
        updateCartButton(artist);
        return;
      }
      var list = el("div", { className: "carro-lista" }), subtotal = 0, hasPhysical = false;
      cart.forEach(function (entry) {
        var item = findItem(entry.iid);
        subtotal += item.preco * entry.qtd;
        if (item.tipo === "fisico") hasPhysical = true;
        list.appendChild(el("div", { className: "carro-it" }, [
          el("span", { text: item.nome, style: "flex:1" }),
          el("button", {
            type: "button",
            className: "x-q",
            "aria-label": "Menos",
            text: "−",
            onclick: function () {
              entry.qtd--;
              if (!entry.qtd) cart.splice(cart.indexOf(entry), 1);
              saveCart();
              renderCart();
            }
          }),
          el("b", { text: String(entry.qtd) }),
          el("button", {
            type: "button",
            className: "x-q",
            "aria-label": "Mais",
            text: "+",
            onclick: function () {
              if (item.estoque !== null && entry.qtd >= item.estoque) return CAP.toast("Só tem " + item.estoque + ".");
              entry.qtd++;
              saveCart();
              renderCart();
            }
          }),
          el("span", { text: CAP.brl(item.preco * entry.qtd), style: "min-width:90px;text-align:right" })
        ]));
      });
      box.appendChild(list);
      var total = couponPct ? Math.ceil(subtotal * (100 - couponPct) / 100) : subtotal;
      box.appendChild(el("p", { className: "carro-total" }, [
        couponPct ? el("s", { text: CAP.brl(subtotal) + " ", style: "color:var(--fraco)" }) : null,
        "Total: ",
        el("b", { text: CAP.brl(total) })
      ]));
      var form = el("form", { novalidate: true }, [
        el("div", { className: "campo" }, [
          el("label", { for: "cr-nome", text: "Seu nome" }),
          el("input", { type: "text", id: "cr-nome", maxlength: 60, value: window.CAP_EU && CAP_EU.nome || "" })
        ]),
        el("div", { className: "campo" }, [
          el("label", { for: "cr-cont", text: "Discord, Instagram ou e-mail" }),
          el("input", { type: "text", id: "cr-cont", maxlength: 120 })
        ]),
        hasPhysical ? el("div", { className: "campo" }, [
          el("label", { for: "cr-end", text: "Endereço de entrega ou combinar retirada" }),
          el("textarea", { id: "cr-end", rows: 2, maxlength: 300 })
        ]) : null,
        el("div", { className: "campo" }, [
          el("label", { for: "cr-obs", text: "Observação (opcional)" }),
          el("input", { type: "text", id: "cr-obs", maxlength: 600 })
        ]),
        el("div", { className: "campo" }, [
          el("label", { for: "cr-cup", text: "Cupom (opcional)" }),
          el("div", { style: "display:flex;gap:8px" }, [
            el("input", { type: "text", id: "cr-cup", maxlength: 20, value: window.CAP_CUPOM || "", style: "text-transform:uppercase;flex:1;min-width:0" }),
            el("button", {
              type: "button",
              className: "btn vidrado peq",
              text: "Aplicar",
              onclick: function () {
                var code = form.querySelector("#cr-cup").value.trim().toUpperCase();
                if (!code) return;
                CAP.api("/api/cupom/" + artist.slug + "/" + encodeURIComponent(code)).then(function (res) {
                  window.CAP_CUPOM = res.cod;
                  couponPct = res.pct;
                  persistFields();
                  renderCart();
                  CAP.toast(res.pct + "% de desconto aplicado.");
                }).catch(function (err) { CAP.toast(err.message); });
              }
            })
          ])
        ]),
        el("p", { className: "pequeno", text: "Produto digital: a artista envia o arquivo pelo contato que você deixar." }),
        el("p", { className: "erro", role: "alert" }),
        el("button", { type: "submit", className: "btn", text: "Enviar pedido da lojinha", style: "width:100%" })
      ]);
      var draft = box._draft || {};
      ["cr-nome", "cr-cont", "cr-end", "cr-obs"].forEach(function (k) {
        var inp = form.querySelector("#" + k);
        if (inp && draft[k]) inp.value = draft[k];
      });
      function persistFields() {
        ["cr-nome", "cr-cont", "cr-end", "cr-obs"].forEach(function (k) {
          var inp = form.querySelector("#" + k);
          if (inp) draft[k] = inp.value;
        });
        box._draft = draft;
      }
      form.oninput = persistFields;
      form.onsubmit = function (event) {
        event.preventDefault();
        var errorEl = form.querySelector(".erro");
        var submitBtn = form.querySelector("button[type=submit]");
        var val = function (k) {
          var inp = form.querySelector("#" + k);
          return inp ? inp.value.trim() : "";
        };
        if (!val("cr-nome") || !val("cr-cont")) {
          errorEl.textContent = "Preencha seu nome e um contato.";
          return;
        }
        submitBtn.disabled = true;
        CAP.api("/api/compra/" + artist.slug, {
          body: {
            itens: cart,
            cliente: val("cr-nome"),
            contato: val("cr-cont"),
            endereco: val("cr-end"),
            obs: val("cr-obs"),
            cupom: couponPct ? val("cr-cup").toUpperCase() : ""
          }
        }).then(function (res) {
          cart = [];
          saveCart();
          updateCartButton(artist);
          box.textContent = "";
          box.appendChild(el("div", { className: "ok-final" }, [
            el("h3", { text: "Pedido enviado!", style: "font-size:1.5rem" }),
            el("p", { text: "Total: " + CAP.brl(res.total) + ". Guarde seu código:" }),
            el("code", { text: res.codigo }),
            el("div", { style: "display:flex;gap:10px;justify-content:center;flex-wrap:wrap" }, [
              el("a", { className: "btn", href: "/track/" + res.codigo, text: "Acompanhar" }),
              el("button", { type: "button", className: "btn vidrado", text: "Fechar", onclick: close })
            ])
          ]));
        }).catch(function (err) {
          errorEl.textContent = err.message;
          submitBtn.disabled = false;
        });
      };
      box.appendChild(form);
      updateCartButton(artist);
    }

    renderCart();
    backdrop.appendChild(box);
    document.body.appendChild(backdrop);
    box.querySelector("button").focus();
  }

  function buildOrderForm(artist) {
    var section = el("section", { className: "cx vidro anil rv", id: "pedir" });
    section.appendChild(el("h2", { text: "Fazer um pedido" }));
    if (artist.status !== "aberta") {
      section.appendChild(el("p", {
        text: artist.status === "lotada"
          ? "A fila está cheia agora. Ative os avisos e seja a primeira pessoa a saber quando abrir vaga."
          : artist.status === "lista"
            ? "A artista está organizando uma lista de espera. Ative os avisos para saber quando abrir."
            : "A fila está fechada no momento. Ative os avisos para saber quando abrir."
      }));
      return section;
    }

    var totalSteps = 4, step = 1;
    var types = artist.precos.length
      ? artist.precos.map(function (p) { return p.titulo + ", R$ " + Math.ceil(p.preco); })
      : ["Comissão"];
    var progressBar = el("span", { className: "barras" });
    for (var i = 0; i < totalSteps; i++) progressBar.appendChild(el("i", { className: i === 0 ? "on" : "" }));
    var stepLabel = el("span", { text: "Etapa 1/" + totalSteps });

    var form = el("form", { novalidate: true }, [
      el("div", { className: "contador" }, [stepLabel, progressBar]),
      el("div", { className: "passo ativo", "data-p": 1 }, [
        buildField("O que você quer?", el("select", { id: "pd-tipo" }, types.map(function (t) { return el("option", { text: t }); }))),
        el("div", { className: "campo", id: "pd-ficha-c", hidden: true }, [
          el("label", { for: "pd-ficha", text: "Qual personagem seu?" }),
          el("select", { id: "pd-ficha" }, [el("option", { value: "", text: "Nenhum / vou mandar as referências" })]),
          el("div", { className: "dica", text: "A artista recebe o link da ficha (se ela for pública)." })
        ]),
        buildField("Quantos personagens?", el("select", { id: "pd-qtd" }, [1, 2, 3, 4, 5].map(function (n) { return el("option", { text: String(n) }); })))
      ]),
      el("div", { className: "passo", "data-p": 2 }, [
        buildField("Conte a ideia", el("textarea", { id: "pd-desc", rows: 5, maxlength: 1500, placeholder: "Pose, expressão, cores, para que vai usar..." })),
        buildField("Links das referências", el("textarea", { id: "pd-refs", rows: 3, maxlength: 800, placeholder: "Pinterest, Drive, ficha do personagem..." }))
      ]),
      el("div", { className: "passo", "data-p": 3 }, [
        buildField("Seu nome", el("input", { type: "text", id: "pd-nome", maxlength: 60, autocomplete: "name" })),
        buildField("Discord, Instagram ou e-mail", el("input", { type: "text", id: "pd-cont", maxlength: 120 }), "A artista fala com você por aqui.")
      ]),
      el("div", { className: "passo", "data-p": 4 }, [
        el("div", { className: "campo" }, [
          el("label", { for: "pd-cupom", text: "Cupom de desconto (opcional)" }),
          el("div", { style: "display:flex;gap:8px" }, [
            el("input", { type: "text", id: "pd-cupom", maxlength: 20, style: "text-transform:uppercase;flex:1;min-width:0" }),
            el("button", { type: "button", className: "btn vidrado peq", text: "Conferir", onclick: checkCoupon })
          ]),
          el("div", { className: "dica", id: "pd-cupom-ok" })
        ]),
        el("p", { text: "Ao enviar, você recebe um código para acompanhar cada etapa." }),
        el("p", {
          className: "pequeno",
          id: "pd-conta",
          text: CAP.cli() ? "Este pedido vai para a sua conta e ganha carimbo no cartão fidelidade quando for entregue." : ""
        }, CAP.cli() ? [] : [
          el("a", { href: "/account?criar=1", text: "Crie sua conta de cliente" }),
          " para juntar pedidos, ganhar carimbos e insígnias."
        ]),
        el("label", { className: "chk" }, [
          el("input", { type: "checkbox", id: "pd-ok" }),
          "Li as regras de " + artist.nome + " e entendo que o pedido pode ser recusado."
        ])
      ]),
      el("p", { className: "erro", role: "alert" }),
      el("div", { style: "display:flex;gap:12px;justify-content:space-between" }, [
        el("button", { type: "button", className: "btn vidrado", text: "Voltar", hidden: true }),
        el("button", { type: "submit", className: "btn", text: "Continuar", style: "margin-left:auto" })
      ])
    ]);

    var errorEl = form.querySelector(".erro");
    var backBtn = form.querySelector(".passo + .erro + div button");
    var nextBtn = form.querySelector("button[type=submit]");

    function checkCoupon() {
      var code = val("pd-cupom").toUpperCase();
      var output = form.querySelector("#pd-cupom-ok");
      if (!code) { output.textContent = ""; return; }
      CAP.api("/api/cupom/" + artist.slug + "/" + encodeURIComponent(code)).then(function (res) {
        output.textContent = "✓ " + res.pct + "% de desconto" + (res.ate ? " até " + new Date(res.ate).toLocaleDateString("pt-BR") : "") + ". A artista vê o cupom no pedido.";
        output.style.color = "#6fe3ae";
      }).catch(function (err) {
        output.textContent = err.message;
        output.style.color = "#ff9b9b";
      });
    }

    if (window.CAP_CUPOM) form.querySelector("#pd-cupom").value = window.CAP_CUPOM;
    if (CAP.cli()) {
      CAP.api("/api/cliente/fichas", { cli: true }).then(function (res) {
        if (!res.fichas.length) return;
        var select = form.querySelector("#pd-ficha");
        res.fichas.forEach(function (sheet) { select.appendChild(el("option", { value: sheet.fid, text: sheet.nome })); });
        form.querySelector("#pd-ficha-c").hidden = false;
      }).catch(function () {});
    }

    function val(id) {
      var node = form.querySelector("#" + id);
      return node ? node.value.trim() : "";
    }

    function goStep(target) {
      step = target;
      form.querySelectorAll(".passo").forEach(function (s) { s.classList.toggle("ativo", +s.dataset.p === target); });
      progressBar.querySelectorAll("i").forEach(function (bar, idx) { bar.classList.toggle("on", idx < target); });
      stepLabel.textContent = "Etapa " + target + "/" + totalSteps;
      backBtn.hidden = target === 1;
      nextBtn.textContent = target === totalSteps ? "Enviar pedido" : "Continuar";
      errorEl.textContent = "";
    }

    backBtn.onclick = function () { goStep(step - 1); };
    form.onsubmit = function (event) {
      event.preventDefault();
      if (step === 2 && val("pd-desc").length < 10) {
        errorEl.textContent = "Conte um pouco mais da ideia (pelo menos uma frase).";
        return;
      }
      if (step === 3 && (!val("pd-nome") || !val("pd-cont"))) {
        errorEl.textContent = "Preencha seu nome e um contato.";
        return;
      }
      if (step < totalSteps) return goStep(step + 1);
      if (!form.querySelector("#pd-ok").checked) {
        errorEl.textContent = "Marque que leu as regras para enviar.";
        return;
      }
      nextBtn.disabled = true;
      nextBtn.textContent = "Enviando...";
      CAP.api("/api/pedido/" + artist.slug, {
        body: {
          tipo: val("pd-tipo"),
          qtd: val("pd-qtd"),
          desc: val("pd-desc"),
          refs: val("pd-refs"),
          cliente: val("pd-nome"),
          contato: val("pd-cont"),
          cupom: val("pd-cupom").toUpperCase(),
          ficha: val("pd-ficha")
        }
      }).then(function (res) {
        try { localStorage.setItem("cap-ped-" + artist.slug, res.codigo); } catch (err) {}
        form.replaceWith(el("div", { className: "ok-final" }, [
          el("h3", { text: "Pedido enviado!", style: "font-size:1.5rem" }),
          el("p", { text: "Guarde seu código para acompanhar cada etapa:" }),
          el("code", { text: res.codigo }),
          el("div", { style: "display:flex;gap:10px;justify-content:center;flex-wrap:wrap" }, [
            el("a", { className: "btn", href: "/track/" + res.codigo, text: "Acompanhar pedido" }),
            el("button", {
              type: "button",
              className: "btn vidrado",
              text: "Copiar código",
              onclick: function () {
                navigator.clipboard.writeText(res.codigo).then(function () { CAP.toast("Código copiado!"); });
              }
            })
          ])
        ]));
      }).catch(function (err) {
        errorEl.textContent = err.message;
        nextBtn.disabled = false;
        nextBtn.textContent = "Enviar pedido";
      });
    };

    section.appendChild(form);
    return section;
  }

  function buildField(label, input, hint) {
    return el("div", { className: "campo" }, [
      el("label", { for: input.id, text: label }),
      input,
      hint ? el("div", { className: "dica", text: hint }) : null
    ]);
  }

  function avatar(src, name) {
    var node = el("span", { className: "fotinho" });
    if (src) node.appendChild(el("img", { src: src, alt: "" }));
    else node.textContent = (name || "?").charAt(0).toUpperCase();
    return node;
  }

  function buildCommunity(artist) {
    var section = el("section", { id: "comunidade", "aria-labelledby": "t-com", style: "padding-top:30px" }, [
      el("h2", { id: "t-com", className: "rv", text: "Comunidade de " + artist.nome.split(" ")[0] })
    ]);
    var grid = el("div", { className: "grade-p", style: "margin-top:14px" });
    section.appendChild(grid);
    var left = el("div"), right = el("aside");
    grid.appendChild(left);
    grid.appendChild(right);

    CAP.api("/api/comunidade/" + artist.slug).then(function (res) {
      if (res.eu) {
        window.CAP_EU = res.eu;
        var nameInput = document.getElementById("pd-nome");
        if (nameInput && !nameInput.value) nameInput.value = res.eu.nome;
      }
      if (res.cupons.length) {
        right.appendChild(el("section", { className: "cx vidro rv" }, [
          el("h2", { text: "Cupons" }),
          el("div", { style: "display:flex;flex-direction:column;gap:10px;align-items:flex-start" }, res.cupons.map(function (coupon) {
            var btn = el("button", {
              type: "button",
              className: "cupom",
              style: "cursor:pointer;color:inherit;font:inherit",
              title: "Usar no pedido",
              onclick: function () {
                window.CAP_CUPOM = coupon.cod;
                var input = document.getElementById("pd-cupom");
                if (input) input.value = coupon.cod;
                CAP.toast("Cupom " + coupon.cod + " guardado para o seu pedido.");
              }
            }, [el("code", { text: coupon.cod }), el("span", { text: coupon.pct + "% off" })]);
            if (coupon.ate) {
              var timerEl = el("small");
              btn.appendChild(timerEl);
              (function tick() {
                var diff = coupon.ate - Date.now();
                if (diff <= 0) { timerEl.textContent = "acabou"; return; }
                var hours = Math.floor(diff / 36e5);
                timerEl.textContent = "acaba em " + (hours >= 48 ? Math.floor(hours / 24) + " dias" : hours + "h " + Math.floor(diff % 36e5 / 6e4) + "min");
                setTimeout(tick, 30000);
              })();
            }
            return btn;
          }))
        ]));
      }
      if (res.fidelidade) {
        var stats = res.eu && res.eu.stats || { carimbos: 0, resgates: [] };
        right.appendChild(el("section", { className: "cx vidro rv" }, [
          el("h2", { text: "Cartão fidelidade" }),
          el("p", {
            className: "pequeno",
            text: res.eu ? "Cada comissão entregue vale um carimbo." : "Cada comissão entregue vale um carimbo. Entre na sua conta para ver o seu."
          }),
          BADGES.loyaltyCard(res.fidelidade.meta, stats.carimbos, res.fidelidade.premios, stats.resgates),
          res.eu && stats.saldo ? el("p", { className: "cupom", style: "margin:14px 0 0" }, [
            "Seu saldo com " + artist.nome.split(" ")[0] + ": ",
            el("code", { text: CAP.brl2(stats.saldo) })
          ]) : null,
          res.fidelidade.premios.length ? el("ul", { className: "premios" }, res.fidelidade.premios.map(function (p) {
            return el("li", { text: "No " + p.em + "º carimbo: " + p.txt });
          })) : null,
          res.eu
            ? el("div", { style: "margin-top:16px" }, [BADGES.mark(res.eu.med, res.eu.fund, { client: true, progress: true })])
            : el("a", { className: "btn peq", href: "/account?criar=1", text: "Criar conta de cliente", style: "margin-top:14px" })
        ]));
      }

      var rankingBox = el("section", { className: "cx vidro rv" }, [el("h2", { text: "Ranking de clientes" })]);
      if (!res.ranking.length) {
        rankingBox.appendChild(el("p", {
          className: "pequeno",
          text: "O ranking começa com a primeira comissão entregue para alguém com conta. Quem sobe ao pódio ganha coroa, espada de prata ou escudo de bronze."
        }));
      } else {
        var podium = el("div", { className: "podio" }), places = ["1º", "2º", "3º"];
        [1, 0, 2].forEach(function (idx) {
          var entry = res.ranking[idx];
          if (!entry) { podium.appendChild(el("div")); return; }
          podium.appendChild(el("div", { className: "lugar p" + (idx + 1) }, [
            el("span", { className: "med", text: places[idx], "aria-label": "#" + (idx + 1) }),
            avatar(entry.av ? CAP.clientPhoto(entry.cid, entry.av) : null, entry.nome),
            el("a", { href: "/client/" + entry.cid, text: entry.nome, style: "display:block;font-weight:800;font-size:.88rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:inherit" }),
            el("small", { text: entry.n + " comiss" + (entry.n > 1 ? "ões" : "ão") })
          ]));
        });
        rankingBox.appendChild(podium);
        if (res.ranking.length > 3) {
          rankingBox.appendChild(el("ol", { className: "rank-lista" }, res.ranking.slice(3).map(function (entry) {
            return el("li", null, [
              avatar(entry.av ? CAP.clientPhoto(entry.cid, entry.av) : null, entry.nome),
              el("a", { href: "/client/" + entry.cid, text: entry.nome, style: "flex:1;color:inherit" }),
              el("small", { className: "pequeno", text: String(entry.n) })
            ]);
          })));
        }
        if (res.eu && res.eu.pos > 10) rankingBox.appendChild(el("p", { className: "pequeno", text: "Você está em #" + res.eu.pos + "." }));
      }
      right.appendChild(rankingBox);

      if (res.chat) {
        left.appendChild(buildChat(artist, res));
      } else {
        left.appendChild(el("section", { className: "cx vidro rv" }, [
          el("h2", { text: "Chat" }),
          el("p", { className: "pequeno", text: artist.nome + " deixou o chat da comunidade desligado. Você ainda pode mandar mensagem privada." }),
          el("a", { className: "btn vidrado peq", href: "/account#msg-" + artist.slug, text: "Mandar mensagem" })
        ]));
      }
      CAP.reflections(section);
      CAP.reveal(section);
    }).catch(function () { section.hidden = true; });

    return section;
  }

  function buildChat(artist, data) {
    var box = el("section", { className: "cx vidro rv" }, [
      el("h2", { text: "Chat da comunidade" }),
      el("p", { className: "pequeno", text: data.membros + " pessoa(s) na comunidade. Seja gentil: " + artist.nome + " modera o chat." })
    ]);
    var list = el("div", { className: "chat", "aria-live": "polite", "aria-label": "Mensagens do chat" });
    box.appendChild(list);

    function drawMessages(messages) {
      var nearBottom = list.scrollHeight - list.scrollTop - list.clientHeight < 60;
      list.textContent = "";
      if (!messages.length) list.appendChild(el("p", { className: "pequeno", text: "Ninguém falou ainda. Comece a conversa!" }));
      messages.forEach(function (msg) {
        var isArtist = msg.cid === "artista";
        var isMine = data.eu && msg.cid === data.eu.id;
        list.appendChild(el("div", { className: "msg" + (isArtist ? " artista" : "") + (isMine ? " minha" : "") }, [
          avatar(isArtist ? (artist.imgs.avatar ? CAP.img(artist.slug, "avatar", artist.imgs.avatar) : null) : (msg.av ? CAP.clientPhoto(msg.cid, msg.av) : null), msg.nome),
          el("div", { className: "bolha" }, [
            isArtist ? el("b", { text: msg.nome }) : el("a", { href: "/client/" + msg.cid, style: "color:inherit" }, [el("b", { text: msg.nome })]),
            el("small", { text: CAP.when(msg.ts) }),
            el("p", { text: msg.txt })
          ])
        ]));
      });
      if (nearBottom || !list._initialized) {
        list.scrollTop = list.scrollHeight;
        list._initialized = 1;
      }
    }

    drawMessages(data.chat);
    if (data.eu && !data.eu.mudo) {
      var input = el("input", { maxlength: 400, placeholder: "Escreva no chat", "aria-label": "Mensagem para o chat" });
      var form = el("form", { className: "manda" }, [input, el("button", { className: "btn", type: "submit", text: "Enviar" })]);
      form.onsubmit = function (event) {
        event.preventDefault();
        var text = input.value.trim();
        if (!text) return;
        input.value = "";
        CAP.api("/api/chat/" + artist.slug, { body: { txt: text } }).then(refresh).catch(function (err) {
          input.value = text;
          CAP.toast(err.message);
        });
      };
      box.appendChild(form);
    } else {
      box.appendChild(data.eu
        ? el("p", { className: "pequeno", text: "A artista pausou suas mensagens neste chat." })
        : el("p", { className: "pequeno", style: "margin-top:12px" }, [
            el("a", { href: "/account", text: "Entre na sua conta de cliente" }),
            " para conversar."
          ])
      );
    }

    function refresh() {
      return CAP.api("/api/comunidade/" + artist.slug).then(function (res) {
        if (res.chat) drawMessages(res.chat);
      });
    }

    setInterval(function () {
      if (!document.hidden && box.getBoundingClientRect().top < innerHeight) refresh().catch(function () {});
    }, 10000);
    return box;
  }

  function buildTrades(artist) {
    var section = el("section", { id: "trocas", "aria-labelledby": "t-tr", style: "padding-top:30px", hidden: true });
    CAP.api("/api/trocas/" + artist.slug).then(function (res) {
      if (!res.ocs.length && !res.recebidos.length && !res.enviados.length) return;
      var apiSrc = function (path) { return (CAP.PREVIEW ? "cap-img:" : CAP.API) + path; };
      section.hidden = false;
      section.appendChild(el("h2", { id: "t-tr", className: "rv", text: "Troca de artes" }));
      if (res.ocs.length) {
        section.appendChild(el("div", { className: "cx vidro rv" }, [
          el("h3", { text: "Personagens de " + artist.nome.split(" ")[0] + " para desenhar", style: "margin-top:0" }),
          el("div", { className: "ocs-p" }, res.ocs.map(function (oc) {
            return el("a", { className: "oc-mini", href: "/trades#oc-" + artist.slug + "-" + oc.oid }, [
              oc.imgs.length ? el("img", { src: apiSrc("/api/ocimg/" + artist.slug + "/" + oc.oid + "/" + oc.imgs[0] + "?v=" + oc.v), alt: "", loading: "lazy" }) : el("span", { text: oc.nome.charAt(0) }),
              el("b", { text: oc.nome }),
              el("small", { text: "Desenhar" })
            ]);
          }))
        ]));
      }
      var recent = res.recebidos.concat(res.enviados).sort(function (a, b) { return b.ts - a.ts; }).slice(0, 12);
      if (recent.length) {
        section.appendChild(el("div", { className: "cx vidro rv" }, [
          el("h3", { text: "Trocas recentes", style: "margin-top:0" }),
          el("div", { className: "ocs-p" }, recent.map(function (trade) {
            return el("a", { className: "oc-mini", href: "/trades#a-" + trade.atid }, [
              el("img", { src: apiSrc("/api/ataqueimg/" + trade.atid), alt: "", loading: "lazy" }),
              el("b", { text: trade.ocNome }),
              el("small", { text: trade.deSlug === artist.slug ? "para " + trade.paraNome : "por " + trade.deNome })
            ]);
          }))
        ]));
      }
      CAP.reflections(section);
      CAP.reveal(section);
    }).catch(function () {});
    return section;
  }

  function buildFeedbacks(artist, list) {
    var section = el("section", { id: "feedbacks", "aria-labelledby": "t-fb", style: "padding-top:40px" });
    var avg = list.length ? list.reduce(function (sum, f) { return sum + f.nota; }, 0) / list.length : 0;
    section.appendChild(el("h2", { id: "t-fb", className: "rv", text: list.length ? "Feedbacks ★ " + avg.toFixed(1).replace(".", ",") : "Feedbacks" }));
    var grid = el("div", { className: "fbs" });
    list.forEach(function (fb) {
      grid.appendChild(el("article", { className: "fb vidro rv" }, [
        el("div", null, [
          el("span", { className: "e", text: "★".repeat(fb.nota) + "☆".repeat(5 - fb.nota) }),
          fb.cliente ? el("span", { className: "tag-cli", text: "cliente verificado" }) : null
        ]),
        el("p", { text: fb.texto }),
        el("small", { text: fb.nome + " • " + CAP.when(fb.ts) })
      ]));
    });
    if (!list.length) grid.appendChild(el("p", { className: "pequeno", text: "Ainda sem feedbacks aprovados." }));
    section.appendChild(grid);

    var ratingEl = el("div", { className: "nota", role: "radiogroup", "aria-label": "Nota" });
    [5, 4, 3, 2, 1].forEach(function (stars) {
      ratingEl.appendChild(el("input", { type: "radio", name: "fb-nota", id: "n" + stars, value: stars, checked: stars === 5 }));
      ratingEl.appendChild(el("label", { for: "n" + stars, text: "★", "aria-label": stars + " estrela(s)" }));
    });
    var savedCode = "";
    try { savedCode = localStorage.getItem("cap-ped-" + artist.slug) || ""; } catch (err) {}
    var form = el("form", { className: "cx vidro rv", style: "margin-top:24px", novalidate: true }, [
      el("h3", { text: "Deixe seu feedback para " + artist.nome, style: "font-size:1.2rem" }),
      el("p", { className: "pequeno", text: "Ele aparece aqui depois que a artista aprovar." }),
      ratingEl,
      el("div", { className: "campo", style: "margin-top:14px" }, [
        el("label", { for: "fb-nome", text: "Seu nome" }),
        el("input", { type: "text", id: "fb-nome", maxlength: 40 })
      ]),
      el("div", { className: "campo" }, [
        el("label", { for: "fb-txt", text: "Como foi a experiência?" }),
        el("textarea", { id: "fb-txt", rows: 4, maxlength: 600 })
      ]),
      el("div", { className: "campo" }, [
        el("label", { for: "fb-cod", text: "Código do pedido (opcional)" }),
        el("input", { type: "text", id: "fb-cod", maxlength: 10, value: savedCode }),
        el("div", { className: "dica", text: "Com o código, seu feedback ganha o selo de cliente verificado." })
      ]),
      el("p", { className: "erro", role: "alert" }),
      el("button", { type: "submit", className: "btn", text: "Enviar feedback" })
    ]);
    form.onsubmit = function (event) {
      event.preventDefault();
      var errorEl = form.querySelector(".erro");
      var submitBtn = form.querySelector("button[type=submit]");
      var text = form.querySelector("#fb-txt").value.trim();
      if (text.length < 3) {
        errorEl.textContent = "Escreva o seu feedback.";
        return;
      }
      submitBtn.disabled = true;
      CAP.api("/api/feedback/" + artist.slug, {
        body: {
          nome: form.querySelector("#fb-nome").value.trim(),
          texto: text,
          nota: form.querySelector("input[name=fb-nota]:checked").value,
          codigo: form.querySelector("#fb-cod").value.trim()
        }
      }).then(function () {
        form.replaceWith(el("div", { className: "cx vidro verde", style: "margin-top:24px" }, [
          el("h3", { text: "Obrigada pelo feedback!" }),
          el("p", { text: "Ele foi para " + artist.nome + " aprovar e logo aparece aqui.", style: "margin:0" })
        ]));
      }).catch(function (err) {
        errorEl.textContent = err.message;
        submitBtn.disabled = false;
      });
    };
    section.appendChild(form);
    return el("div", null, [section]);
  }
})();
