(function () {
  var $ = function (id) { return document.getElementById(id); };
  var el = CAP.el;
  var me = null, data = null, currentTab = "pedidos", currentThread = null, pollTimer = null;

  function avatar(src, name) {
    var node = el("span", { className: "fotinho" });
    if (src) node.appendChild(el("img", { src: src, alt: "" }));
    else node.textContent = (name || "?").charAt(0).toUpperCase();
    return node;
  }

  CAP.avatar = avatar;

  var authMode = "entrar";
  document.querySelectorAll("#porta [role=tab]").forEach(function (tabBtn) {
    tabBtn.onclick = function () {
      authMode = tabBtn.dataset.modo;
      document.querySelectorAll("#porta [role=tab]").forEach(function (other) {
        other.setAttribute("aria-selected", other === tabBtn);
      });
      $("c-nome").hidden = $("c-aceite").hidden = $("d-senha").hidden = authMode !== "criar";
      $("b-porta").textContent = authMode === "criar" ? "Criar minha conta" : "Entrar";
      $("p-senha").autocomplete = authMode === "criar" ? "new-password" : "current-password";
      $("e-porta").textContent = "";
    };
  });

  $("f-porta").onsubmit = function (event) {
    event.preventDefault();
    var submitBtn = $("b-porta");
    var payload = { email: $("p-email").value.trim(), senha: $("p-senha").value };
    if (authMode === "criar") {
      payload.nome = $("p-nome").value.trim();
      payload.aceite = $("p-aceite").checked;
    }
    submitBtn.disabled = true;
    CAP.api("/api/cliente/" + (authMode === "criar" ? "criar" : "entrar"), { body: payload, cli: false })
      .then(function (res) {
        CAP.setCli(res.token);
        CAP.toast(authMode === "criar" ? "Conta criada. Bem-vinda(o)!" : "Que bom te ver!");
        load();
      })
      .catch(function (err) { $("e-porta").textContent = err.message; })
      .then(function () { submitBtn.disabled = false; });
  };

  if (/criar=1/.test(location.search)) {
    document.querySelector("#porta [data-modo=criar]").click();
  }

  function switchTab(name) {
    if (!document.querySelector('[data-painel="' + name + '"]')) name = "pedidos";
    currentTab = name;
    document.querySelectorAll("#abas button").forEach(function (btn) {
      btn.setAttribute("aria-selected", btn.dataset.aba === name);
    });
    document.querySelectorAll(".painel").forEach(function (panel) {
      panel.classList.toggle("ativo", panel.dataset.painel === name);
    });
    if (name !== "mensagens") stopPolling();
  }

  document.querySelectorAll("#abas button").forEach(function (btn) {
    btn.onclick = function () {
      history.replaceState(null, "", "#" + btn.dataset.aba);
      switchTab(btn.dataset.aba);
    };
  });

  function load() {
    if (!CAP.cli()) {
      $("porta").hidden = false;
      $("dentro").hidden = true;
      return Promise.resolve();
    }
    return CAP.api("/api/cliente/eu", { cli: true }).then(function (res) {
      data = res;
      me = res.cliente;
      $("porta").hidden = true;
      $("dentro").hidden = false;
      renderHeader();
      renderOrders();
      renderCards();
      renderConversations();
      renderProfile();
      renderSheets();
      var hash = location.hash.slice(1);
      var msgMatch = hash.match(/^msg-([a-z0-9]{1,24})$/);
      if (msgMatch) {
        switchTab("mensagens");
        openThread(msgMatch[1]);
      } else {
        switchTab(hash || currentTab);
      }
      CAP.reflections();
      CAP.reveal();
    }).catch(function (err) {
      if (err.status === 401) {
        CAP.setCli("");
        return load();
      }
      CAP.toast(err.message);
    });
  }

  function renderHeader() {
    var photoBox = $("foto-in");
    photoBox.textContent = "";
    if (me.av) photoBox.appendChild(el("img", { src: CAP.clientPhoto(me.id, me.av), alt: "Sua foto" }));
    else photoBox.textContent = me.nome.charAt(0).toUpperCase();
    $("eu-nome").textContent = me.nome;
    $("eu-pron").textContent = me.pron ? "(" + me.pron + ")" : "";
    $("eu-desde").textContent = "Na CapiArte desde " + new Date(me.criado).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
    var badgeBox = $("eu-ins");
    badgeBox.textContent = "";
    badgeBox.appendChild(BADGES.mark(me.med, me.fund, { client: true, progress: true }));
    if (me.fund && !$("bt-fund")) {
      badgeBox.appendChild(el("button", {
        type: "button",
        className: "btn peq",
        id: "bt-fund",
        text: "Abrir administração",
        style: "margin-left:10px",
        onclick: function () { CAP.openAdmin("/api/cliente/admin", { cli: true, method: "POST" }); }
      }));
    }
    renderBadgeLadder($("ins-gerais"), me.med);
  }

  $("foto").onclick = function () { $("arq").click(); };
  $("arq").onchange = function () {
    if (!this.files.length) return;
    EDITOR.open([this.files[0]], {
      ratio: "1:1",
      title: "Sua foto",
      upload: function (blob) {
        return CAP.api("/api/cliente/foto", {
          cli: true,
          method: "PUT",
          body: blob,
          headers: { "Content-Type": blob.type }
        }).then(function (res) {
          me.av = res.av;
          renderHeader();
          CAP.toast("Foto trocada!");
        });
      }
    });
    this.value = "";
  };

  $("sair").onclick = function () {
    CAP.api("/api/cliente/sair", { cli: true, method: "POST" }).catch(function () {}).then(function () {
      CAP.setCli("");
      location.hash = "";
      load();
    });
  };

  function renderBadgeLadder(container, stats) {
    container.textContent = "";
    var currentId = BADGES.get(stats, true).id;
    var tiers = [
      ["estreante", "Estreante", "Conta nova, sem comissões nem feedbacks"],
      ["bronze", "Bronze", "1 comissão recebida"],
      ["prata", "Prata", "2 comissões e 2 feedbacks"],
      ["ouro", "Ouro", "3 comissões e 3 feedbacks"],
      ["platina", "Platina", "5 comissões e 5 feedbacks"]
    ];
    tiers.forEach(function (tier) {
      var badge = BADGES.get({
        c: { estreante: 0, bronze: 1, prata: 2, ouro: 3, platina: 5 }[tier[0]],
        f: { estreante: 0, bronze: 0, prata: 2, ouro: 3, platina: 5 }[tier[0]]
      }, true);
      var step = el("div", { className: "degrau" + (tier[0] === currentId ? " atual" : "") });
      step.innerHTML = BADGES.svg(badge, 46);
      step.appendChild(el("b", { text: tier[1] }));
      step.appendChild(el("small", { text: tier[2] }));
      container.appendChild(step);
    });
  }

  function renderOrders() {
    var container = $("peds");
    container.textContent = "";
    if (!data.pedidos.length) {
      container.appendChild(el("div", { className: "cx vidro" }, [
        el("p", { text: "Você ainda não tem pedidos nesta conta. Encontre uma artista e faça o primeiro!", style: "margin:0 0 14px" }),
        el("a", { className: "btn", href: "/#explorar", text: "Explorar artistas" })
      ]));
      return;
    }
    data.pedidos.forEach(function (order) {
      var lastIndex = order.etapas.length - 1;
      var pct = Math.round(Math.min(order.etapa, lastIndex) / lastIndex * 100);
      var statusText = order.estado !== "ativo"
        ? order.estado === "recusado" ? "Recusado pela artista" : "Arquivado"
        : order.etapa >= lastIndex ? "Entregue ✦" : "Agora em: " + order.etapas[order.etapa];
      container.appendChild(el("article", { className: "ped vidro rv" }, [
        avatar(order.artista.av ? CAP.img(order.artista.slug, "avatar", order.artista.av) : null, order.artista.nome),
        el("div", { style: "min-width:0" }, [
          el("b", { text: (order.loja ? "🛍️ " : "") + (order.tipo || "Comissão") }),
          el("div", { className: "pequeno" }, [
            "com ",
            el("a", { href: "/" + order.artista.slug, text: order.artista.nome }),
            " • " + CAP.when(order.ts)
          ]),
          el("div", { className: "barra-et", "aria-hidden": "true" }, [
            el("i", { style: "width:" + (order.estado === "ativo" ? pct : 0) + "%" })
          ]),
          el("small", { className: "pequeno", text: statusText })
        ]),
        el("a", { className: "btn vidrado peq", href: "/track/" + order.codigo, text: "Ver etapas" })
      ]));
    });
  }

  $("f-vinc").onsubmit = function (event) {
    event.preventDefault();
    var code = $("vinc").value.toUpperCase().replace(/[^A-Z0-9]/g, "");
    if (!code) return;
    $("e-vinc").textContent = "";
    CAP.api("/api/cliente/vincular", { cli: true, body: { codigo: code } }).then(function (res) {
      $("vinc").value = "";
      CAP.toast("Pedido com " + res.artista + " juntado à sua conta!");
      load();
    }).catch(function (err) {
      $("e-vinc").textContent = err.message;
    });
  };

  function renderCards() {
    var container = $("coms");
    container.textContent = "";
    if (!data.comunidades.length) {
      container.appendChild(el("p", { className: "pequeno", text: "Cada artista com quem você encomenda ganha um cartão aqui." }));
      return;
    }
    data.comunidades.forEach(function (community) {
      var stats = community.stats || { n: 0, carimbos: 0, resgates: [], fb: 0, desde: Date.now() };
      var loyalty = community.fidelidade;
      container.appendChild(el("article", {
        className: "com vidro rv",
        style: community.paleta ? "--cor:" + community.paleta.destaque : ""
      }, [
        el("div", { className: "topo-c" }, [
          avatar(community.av ? CAP.img(community.slug, "avatar", community.av) : null, community.nome),
          el("div", null, [
            el("a", { href: "/" + community.slug, text: community.nome, style: "font-weight:800" }),
            el("div", {
              className: "pequeno",
              text: stats.n + " comissão(ões) • " + (stats.compras || 0) + " compra(s)" + (stats.saldo ? " • saldo " + CAP.brl2(stats.saldo) : "")
            })
          ]),
          el("span", { className: "pos", text: community.pos ? community.pos + "º no ranking" : "fora do ranking" })
        ]),
        loyalty
          ? BADGES.loyaltyCard(loyalty.meta, stats.carimbos, loyalty.premios, stats.resgates)
          : el("p", { className: "pequeno", text: "Esta artista não usa cartão fidelidade." }),
        loyalty && loyalty.premios.length
          ? el("ul", { className: "premios" }, loyalty.premios.map(function (reward) {
              return el("li", {
                text: "No " + reward.em + "º carimbo: " + reward.txt + ((stats.resgates || []).indexOf(reward.em) > -1 ? " (já usado)" : "")
              });
            }))
          : null,
        el("div", { style: "display:flex;gap:8px;flex-wrap:wrap;margin-top:16px" }, [
          el("a", { className: "btn peq", href: "/" + community.slug + "#comunidade", text: "Comunidade" }),
          el("button", {
            type: "button",
            className: "btn vidrado peq",
            text: "Mandar mensagem",
            onclick: function () {
              switchTab("mensagens");
              openThread(community.slug);
            }
          })
        ])
      ]));
    });
  }

  function renderConversations() {
    var map = {}, unreadTotal = 0;
    data.comunidades.forEach(function (c) {
      map[c.slug] = { nome: c.nome, slug: c.slug, av: c.av, txt: "Comece uma conversa", ts: 0, novas: 0 };
    });
    Object.keys(data.conversas).forEach(function (key) {
      var conv = data.conversas[key];
      map[conv.slug] = conv;
      unreadTotal += conv.novas || 0;
    });
    $("b-msg").hidden = !unreadTotal;
    $("b-msg").textContent = unreadTotal;
    var container = $("conversas");
    container.textContent = "";
    var list = Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.ts - a.ts; });
    if (!list.length) {
      container.appendChild(el("p", { className: "pequeno", text: "Suas conversas com artistas aparecem aqui.", style: "padding:10px" }));
    }
    list.forEach(function (conv) {
      container.appendChild(el("button", {
        type: "button",
        "data-slug": conv.slug,
        "aria-current": currentThread === conv.slug,
        onclick: function () { openThread(conv.slug); }
      }, [
        avatar(conv.av ? CAP.img(conv.slug, "avatar", conv.av) : null, conv.nome),
        el("span", { style: "min-width:0" }, [
          el("b", { text: conv.nome }),
          el("small", { text: conv.txt })
        ]),
        conv.novas ? el("span", { className: "n", text: String(conv.novas) }) : null
      ]));
    });
  }

  function stopPolling() {
    clearInterval(pollTimer);
    pollTimer = null;
  }

  function openThread(slug) {
    currentThread = slug;
    stopPolling();
    document.querySelectorAll("#conversas button").forEach(function (btn) {
      btn.setAttribute("aria-current", btn.dataset.slug === slug);
    });
    var threadEl = $("fio");
    threadEl.textContent = "Abrindo...";
    var chatEl = el("div", { className: "chat", "aria-live": "polite" });
    var inputEl = el("input", { maxlength: 1000, placeholder: "Escreva uma mensagem", "aria-label": "Mensagem" });

    function drawMessages(res) {
      var nearBottom = chatEl.scrollHeight - chatEl.scrollTop - chatEl.clientHeight < 60;
      chatEl.textContent = "";
      if (!res.msgs.length) {
        chatEl.appendChild(el("p", { className: "vazio", text: "Diga oi para " + res.artista.nome + "! Só vocês duas(dois) leem esta conversa." }));
      }
      res.msgs.forEach(function (msg) {
        var isMine = msg.de === "c";
        chatEl.appendChild(el("div", { className: "msg" + (isMine ? " minha" : " artista") }, [
          isMine ? null : avatar(res.artista.av ? CAP.img(res.artista.slug, "avatar", res.artista.av) : null, res.artista.nome),
          el("div", { className: "bolha" }, [
            el("b", { text: isMine ? "Você" : res.artista.nome }),
            el("small", { text: CAP.when(msg.ts) }),
            el("p", { text: msg.txt })
          ])
        ]));
      });
      if (nearBottom || !chatEl._initialized) {
        chatEl.scrollTop = chatEl.scrollHeight;
        chatEl._initialized = 1;
      }
    }

    function fetchThread() {
      return CAP.api("/api/cliente/conversa/" + slug, { cli: true }).then(drawMessages);
    }

    fetchThread().then(function () {
      threadEl.textContent = "";
      var form = el("form", { className: "manda" }, [
        inputEl,
        el("button", { className: "btn", type: "submit", text: "Enviar" })
      ]);
      form.onsubmit = function (event) {
        event.preventDefault();
        var text = inputEl.value.trim();
        if (!text) return;
        inputEl.value = "";
        CAP.api("/api/cliente/conversa/" + slug, { cli: true, body: { txt: text } })
          .then(fetchThread)
          .catch(function (err) {
            inputEl.value = text;
            CAP.toast(err.message);
          });
      };
      threadEl.appendChild(chatEl);
      threadEl.appendChild(form);
      inputEl.focus();
      var conv = data.conversas && Object.keys(data.conversas)
        .map(function (k) { return data.conversas[k]; })
        .filter(function (item) { return item.slug === slug; })[0];
      if (conv && conv.novas) {
        conv.novas = 0;
        renderConversations();
      }
      pollTimer = setInterval(function () {
        if (!document.hidden) fetchThread().catch(function () {});
      }, 8000);
    }).catch(function (err) {
      threadEl.textContent = "";
      threadEl.appendChild(el("p", { className: "vazio", text: err.message }));
    });
  }

  var sheets = [], refTarget = null;

  function renderSheets() {
    sheets = data.fichas || [];
    var container = $("fichas");
    container.textContent = "";
    sheets.forEach(function (sheet) {
      var thumb = el("div", { className: "ft" });
      if (sheet.imgs.length) thumb.appendChild(el("img", { src: CAP.sheetPhoto(me.id, sheet.fid, sheet.imgs[0], sheet.v), alt: "" }));
      else thumb.textContent = sheet.nome.charAt(0).toUpperCase();
      container.appendChild(el("button", {
        type: "button",
        className: "ficha",
        onclick: function () { editSheet(sheet); }
      }, [
        thumb,
        el("div", null, [
          el("b", { text: sheet.nome }),
          el("small", { text: [sheet.especie, sheet.pron, sheet.pub ? "pública" : "só sua"].filter(Boolean).join(" • ") })
        ])
      ]));
    });
  }

  $("nova-ficha").onclick = function () { editSheet(null); };

  function editSheet(sheet) {
    var box = $("ficha-ed");
    box.textContent = "";
    var nameInput = el("input", { type: "text", id: "fc-nome", maxlength: 50, value: sheet ? sheet.nome : "" });
    var speciesInput = el("input", { type: "text", id: "fc-esp", maxlength: 40, value: sheet ? sheet.especie : "", placeholder: "Humana, raposa, robô..." });
    var pronInput = el("input", { type: "text", id: "fc-pron", maxlength: 20, value: sheet ? sheet.pron : "" });
    var descInput = el("textarea", { id: "fc-desc", rows: 5, maxlength: 1500, placeholder: "Aparência, cores, roupas, personalidade, detalhes que a artista precisa saber..." });
    var pubInput = el("input", { type: "checkbox", checked: sheet ? sheet.pub : true });
    descInput.value = sheet ? sheet.desc : "";

    var refs = el("div", { className: "refs" });
    if (sheet) {
      for (var k = 0; k < 4; k++) {
        (function (slotIndex) {
          var btn = el("button", { type: "button", "aria-label": "Referência " + (slotIndex + 1) });
          if (sheet.imgs.indexOf(slotIndex) > -1) {
            btn.appendChild(el("img", { src: CAP.sheetPhoto(me.id, sheet.fid, slotIndex, sheet.v), alt: "" }));
          } else {
            btn.textContent = "+ referência";
          }
          btn.onclick = function () {
            refTarget = { sheet: sheet, slot: slotIndex };
            $("arq-ficha").click();
          };
          refs.appendChild(btn);
        })(k);
      }
    }

    var form = el("form", { className: "cx vidro anil", novalidate: true }, [
      el("h2", { text: sheet ? "Ficha de " + sheet.nome : "Novo personagem" }),
      el("div", { className: "duas", style: "display:grid;grid-template-columns:2fr 1fr 1fr;gap:12px" }, [
        el("div", { className: "campo" }, [el("label", { for: "fc-nome", text: "Nome" }), nameInput]),
        el("div", { className: "campo" }, [el("label", { for: "fc-esp", text: "Espécie" }), speciesInput]),
        el("div", { className: "campo" }, [el("label", { for: "fc-pron", text: "Pronomes" }), pronInput])
      ]),
      el("div", { className: "campo" }, [el("label", { for: "fc-desc", text: "Descrição" }), descInput]),
      sheet
        ? el("div", null, [el("label", { text: "Referências (até 4)" }), refs])
        : el("p", { className: "pequeno", text: "Salve a ficha para enviar as referências." }),
      el("label", { className: "chk" }, [pubInput, "Ficha pública no meu perfil"]),
      el("div", { className: "linha-acoes", style: "display:flex;gap:10px;flex-wrap:wrap" }, [
        el("button", { className: "btn", type: "submit", text: "Salvar ficha" }),
        sheet ? el("button", {
          type: "button",
          className: "btn vidrado",
          text: "Apagar personagem",
          onclick: function () {
            var btn = this;
            if (!btn.dataset.ok) {
              btn.dataset.ok = 1;
              btn.textContent = "Confirmar: apagar ficha e diário";
              return;
            }
            CAP.api("/api/cliente/ficha/" + sheet.fid, { cli: true, method: "DELETE" }).then(function () {
              box.textContent = "";
              CAP.toast("Personagem apagado.");
              load();
            }).catch(function (err) { CAP.toast(err.message); });
          }
        }) : null,
        el("button", { type: "button", className: "btn vidrado", text: "Fechar", onclick: function () { box.textContent = ""; } })
      ])
    ]);

    form.onsubmit = function (event) {
      event.preventDefault();
      CAP.api("/api/cliente/ficha", {
        cli: true,
        body: {
          fid: sheet ? sheet.fid : "",
          nome: nameInput.value.trim(),
          especie: speciesInput.value.trim(),
          pron: pronInput.value.trim(),
          desc: descInput.value.trim(),
          pub: pubInput.checked
        }
      }).then(function (res) {
        CAP.toast("Ficha salva!");
        return load().then(function () {
          editSheet(sheets.filter(function (item) { return item.fid === res.ficha.fid; })[0]);
        });
      }).catch(function (err) { CAP.toast(err.message); });
    };

    box.appendChild(form);
    if (sheet) box.appendChild(renderJournal(sheet));
    form.scrollIntoView({ behavior: CAP.calm ? "auto" : "smooth", block: "start" });
    CAP.reflections(box);
  }

  $("arq-ficha").onchange = function () {
    var target = refTarget;
    if (!this.files.length || !target) return;
    EDITOR.open([this.files[0]], {
      title: "Referência de " + target.sheet.nome,
      upload: function (blob) {
        return CAP.api("/api/cliente/ficha/" + target.sheet.fid + "/img/" + target.slot, {
          cli: true,
          method: "PUT",
          body: blob,
          headers: { "Content-Type": blob.type }
        }).then(function () {
          CAP.toast("Referência enviada!");
          return load().then(function () {
            editSheet(sheets.filter(function (item) { return item.fid === target.sheet.fid; })[0]);
          });
        });
      }
    });
    this.value = "";
  };

  function renderJournal(sheet) {
    var section = el("section", { className: "cx vidro" }, [
      el("h2", { text: "📖 Diário de " + sheet.nome }),
      el("p", { className: "pequeno", text: "O que " + sheet.nome + " viveu, com as palavras dele(a). Cada entrada pode ser pública ou só sua." })
    ]);
    var titleInput = el("input", { type: "text", maxlength: 80, placeholder: "Título (opcional)", "aria-label": "Título" });
    var bodyInput = el("textarea", { rows: 4, maxlength: 3000, placeholder: "Querido diário...", "aria-label": "Texto" });
    var pubInput = el("input", { type: "checkbox" });
    var editingId = "";
    var listEl = el("div");
    var form = el("form", { style: "margin-bottom:18px" }, [
      titleInput,
      el("div", { style: "height:8px" }),
      bodyInput,
      el("div", { style: "display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-top:8px" }, [
        el("label", { className: "chk", style: "margin:0" }, [pubInput, "Pública"]),
        el("button", { className: "btn peq", type: "submit", text: "Guardar entrada" })
      ])
    ]);

    function drawEntries(entries) {
      listEl.textContent = "";
      if (!entries.length) listEl.appendChild(el("p", { className: "pequeno", text: "Nenhuma entrada ainda." }));
      entries.forEach(function (entry) {
        listEl.appendChild(el("article", { className: "entrada" }, [
          el("b", { text: entry.t || "Sem título" }),
          el("small", { className: "pequeno", text: " • " + new Date(entry.ts).toLocaleDateString("pt-BR") + (entry.pub ? " • pública" : " • só sua") }),
          el("p", { text: entry.x }),
          el("div", { style: "display:flex;gap:8px" }, [
            el("button", {
              type: "button",
              className: "btn vidrado peq",
              text: "Editar",
              onclick: function () {
                editingId = entry.eid;
                titleInput.value = entry.t || "";
                bodyInput.value = entry.x;
                pubInput.checked = entry.pub;
                bodyInput.focus();
              }
            }),
            el("button", {
              type: "button",
              className: "btn vidrado peq",
              text: "Apagar",
              onclick: function () {
                CAP.api("/api/cliente/diario/" + sheet.fid, { cli: true, body: { apagar: entry.eid } })
                  .then(function (res) { drawEntries(res.entradas); });
              }
            })
          ])
        ]));
      });
    }

    form.onsubmit = function (event) {
      event.preventDefault();
      if (!bodyInput.value.trim()) return;
      CAP.api("/api/cliente/diario/" + sheet.fid, {
        cli: true,
        body: { eid: editingId, t: titleInput.value.trim(), x: bodyInput.value.trim(), pub: pubInput.checked }
      }).then(function (res) {
        editingId = "";
        titleInput.value = "";
        bodyInput.value = "";
        pubInput.checked = false;
        drawEntries(res.entradas);
        CAP.toast("Entrada guardada.");
      }).catch(function (err) { CAP.toast(err.message); });
    };

    section.appendChild(form);
    section.appendChild(listEl);
    CAP.api("/api/cliente/diario/" + sheet.fid, { cli: true }).then(function (res) {
      drawEntries(res.entradas);
    });
    return section;
  }

  function renderProfile() {
    $("pf-nome").value = me.nome;
    $("pf-pron").value = me.pron || "";
    $("pf-bio").value = me.bio || "";
    $("pf-oculto").checked = !!me.oculto;
    $("meu-publico").href = CAP.route("/client/" + me.id);
  }

  $("pf-oculto").onchange = function () {
    CAP.api("/api/cliente/privacidade", { cli: true, body: { oculto: this.checked } }).then(function (res) {
      me.oculto = res.oculto;
      CAP.toast(res.oculto ? "Perfil público escondido." : "Perfil público visível.");
    }).catch(function (err) { CAP.toast(err.message); });
  };

  $("f-perfil").onsubmit = function (event) {
    event.preventDefault();
    CAP.api("/api/cliente/perfil", {
      cli: true,
      body: { nome: $("pf-nome").value.trim(), pron: $("pf-pron").value.trim(), bio: $("pf-bio").value.trim() }
    }).then(function () {
      CAP.toast("Perfil salvo!");
      return load();
    }).catch(function (err) { CAP.toast(err.message); });
  };

  addEventListener("hashchange", function () {
    var msgMatch = location.hash.match(/^#msg-([a-z0-9]{1,24})$/);
    if (msgMatch && me) {
      switchTab("mensagens");
      openThread(msgMatch[1]);
    } else if (me) {
      switchTab(location.hash.slice(1));
    }
  });

  load();
})();
