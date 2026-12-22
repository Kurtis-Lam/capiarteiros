(function () {
  var $ = function (id) { return document.getElementById(id); };
  var el = CAP.el;
  if (!CAP.tok()) {
    CAP.go("/login", 1);
    return;
  }

  var profile = null, orders = [], stages = [], shopStages = [], feedbacks = [], currentFilter = "ativo";

  function logout() {
    CAP.api("/api/painel/sair", { auth: true, method: "POST" })
      .catch(function () {})
      .then(function () {
        CAP.setTok("");
        CAP.go("/");
      });
  }

  $("sair").onclick = logout;

  function handleError(err) {
    if (err.status === 401) {
      CAP.go("/login", 1);
      return;
    }
    CAP.toast(err.message);
  }

  function switchTab(name) {
    if (!document.querySelector('[data-painel="' + name + '"]')) name = "inicio";
    document.querySelectorAll("#abas button").forEach(function (btn) {
      btn.setAttribute("aria-selected", btn.dataset.aba === name);
      if (btn.dataset.aba === name && btn.parentNode.scrollWidth > btn.parentNode.clientWidth) {
        btn.parentNode.scrollTo({ left: btn.offsetLeft - 40, behavior: "smooth" });
      }
    });
    document.querySelectorAll(".painel").forEach(function (panel) {
      panel.classList.toggle("ativo", panel.dataset.painel === name);
    });
    if (location.hash.slice(1) !== name) history.replaceState(null, "", "#" + name);
    if (name === "inicio" && profile) renderChecklist();
    if (name === "pedidos") loadOrders();
    if (name === "feedbacks") loadFeedbacks();
    if (name === "comunidade") loadCommunity();
    if (name === "loja" && profile) loadShop();
    if (name === "trocas") loadTrades();
  }

  document.querySelectorAll("#abas button").forEach(function (btn) {
    btn.onclick = function () { switchTab(btn.dataset.aba); };
  });
  document.querySelectorAll("[data-ir]").forEach(function (btn) {
    btn.onclick = function () { switchTab(btn.dataset.ir); };
  });
  addEventListener("hashchange", function () { switchTab(location.hash.slice(1)); });

  function load() {
    return CAP.api("/api/painel", { auth: true }).then(function (res) {
      profile = res.perfil;
      $("app").hidden = false;
      $("ola").textContent = "Oi, " + profile.nome.split(" ")[0] + "!";
      var link = location.origin + "/" + profile.slug;
      $("meu-link").textContent = link.replace(/^https?:\/\//, "");
      if ($("meu-slug")) $("meu-slug").textContent = profile.slug;
      $("ver-perfil").href = "/" + profile.slug;
      CAP.countUp($("n-fila"), res.ocupadas);
      CAP.countUp($("n-fb"), res.pendentes);
      CAP.countUp($("n-seg"), res.seguidores);
      $("n-fila").parentNode.querySelector("small").textContent = "de " + profile.vagas + " vagas ocupadas";
      setBadgeCount("b-fb", res.pendentes);
      setBadgeCount("b-msg", res.mensagens || 0);
      $("fund-cx").hidden = !res.fund;
      document.querySelectorAll("#st-rapido input").forEach(function (input) {
        input.checked = input.value === profile.status;
      });
      fillProfileForm();
      renderImageSlots();
      renderChecklist();
      CAP.reflections();
      CAP.reveal();
      return res;
    }).catch(handleError);
  }

  function renderChecklist() {
    var box = $("passos");
    if (!box || !profile) return;
    var imgs = profile.imgs || {}, socials = profile.redes || {};
    var items = [
      ["Foto de perfil", !!imgs.avatar, "imagens"],
      ["Banner do perfil", !!imgs.banner, "imagens"],
      ["Bio e cidade", !!(profile.bio && profile.cidade), "perfil"],
      ["Tabela de preços", (profile.precos || []).length > 0, "perfil"],
      ["3 artes no portfólio", (imgs.port || []).length >= 3, "imagens"],
      ["Uma rede social", Object.keys(socials).some(function (k) { return socials[k]; }), "perfil"]
    ];
    var required = items.filter(function (item) { return !item[3]; });
    var completed = required.filter(function (item) { return item[1]; }).length;
    var pct = Math.round(completed / required.length * 100);
    var storageKey = "cap-passos-" + profile.slug;
    var seen;
    try { seen = localStorage.getItem(storageKey); } catch (err) {}
    if (pct === 100) {
      if (!seen) {
        try { localStorage.setItem(storageKey, "1"); } catch (err) {}
        if (!box.hidden) {
          CAP.confetti();
          CAP.toast("Perfil completo! Agora é só divulgar seu link ♥");
        }
      }
      box.hidden = true;
      return;
    }
    box.hidden = false;
    box.textContent = "";
    var circumference = 2 * Math.PI * 50;
    var ring = el("div", { className: "anel", role: "img", "aria-label": pct + "% do perfil pronto" });
    ring.innerHTML = '<svg viewBox="0 0 120 120"><defs><linearGradient id="passos-grad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="#F6D77A"/><stop offset="1" stop-color="#3DBB86"/></linearGradient></defs>' +
      '<circle class="fundo" cx="60" cy="60" r="50"/>' +
      '<circle class="feito" cx="60" cy="60" r="50" stroke-dasharray="' + circumference + '" stroke-dashoffset="' + circumference + '"/></svg><b>' + pct + "%</b>";
    var list = el("ul");
    items.forEach(function (item, idx) {
      list.appendChild(el("li", { className: item[1] ? "ok" : "", style: "--i:" + idx }, [
        el("button", {
          type: "button",
          onclick: function () {
            switchTab(item[2]);
            scrollTo({ top: 0, behavior: "smooth" });
          }
        }, [
          el("span", { className: "ck", "aria-hidden": "true", text: item[1] ? "✓" : "" }),
          el("span", { text: item[0] })
        ])
      ]));
    });
    box.appendChild(ring);
    box.appendChild(el("div", null, [
      el("h2", { text: completed ? "Falta pouco pro seu perfil ficar pronto" : "Vamos montar seu perfil?" }),
      el("p", { className: "pequeno", style: "margin:0", text: "Perfis completos aparecem mais na vitrine e passam mais confiança pra quem encomenda. Toque num item pra ir direto." }),
      list
    ]));
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        var arc = box.querySelector(".feito");
        if (arc) arc.style.strokeDashoffset = circumference * (1 - pct / 100);
      });
    });
  }

  function setBadgeCount(id, count) {
    $(id).hidden = !count;
    $(id).textContent = count;
  }

  $("bt-fund").onclick = function () {
    CAP.openAdmin("/api/painel/admin", { auth: true, method: "POST" });
  };
  $("bt-edsite").onclick = function () {
    if (CAP.PREVIEW) {
      CAP.toast("Na prévia o editor não salva. No site publicado, este botão abre o site com o modo edição.");
      return;
    }
    CAP.api("/api/painel/admin", { auth: true, method: "POST" })
      .then(function (res) { location.href = "/#editar=" + res.adm; })
      .catch(function (err) { CAP.toast(err.message); });
  };

  if (CAP.asUser()) {
    var banner = CAP.el("div", { className: "como-faixa", role: "status" }, [
      "✏️ Você está editando este perfil pela administração. Tudo que salvar muda o perfil da artista.",
      CAP.el("button", {
        type: "button",
        className: "btn peq",
        text: "Sair deste perfil",
        onclick: function () {
          CAP.setTok("");
          window.close();
          location.href = "/";
        }
      })
    ]);
    document.body.insertBefore(banner, document.body.firstChild);
  }

  $("copiar").onclick = function () {
    navigator.clipboard.writeText(location.origin + "/" + profile.slug).then(function () {
      CAP.toast("Link copiado!");
    });
  };

  if (/novo=1/.test(location.search)) {
    history.replaceState(null, "", CAP.route("/dashboard") + "#inicio");
  }

  document.querySelectorAll("#st-rapido input").forEach(function (input) {
    input.onchange = function () {
      CAP.api("/api/painel/perfil", { auth: true, body: { status: input.value } }).then(function (res) {
        profile = res.perfil;
        CAP.toast({
          aberta: "Fila aberta! Seus seguidores foram avisados.",
          lista: "Fila em lista de espera.",
          fechada: "Fila fechada."
        }[input.value]);
      }).catch(handleError);
    };
  });

  var isIos = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.navigator.standalone;
  if (isIos && !CAP.pushSupported()) $("dica-ios").hidden = false;

  function enablePush(btn) {
    btn.disabled = true;
    CAP.subscribe()
      .then(function (sub) { return CAP.api("/api/painel/push", { auth: true, body: { sub: sub } }); })
      .then(function () {
        btn.textContent = "Notificações ativadas";
        CAP.toast("Pronto! Você vai saber de cada pedido novo.");
      })
      .catch(function (err) {
        btn.disabled = false;
        CAP.toast(err.message);
      });
  }

  $("ativar").onclick = function () { enablePush(this); };
  $("ativar-2").onclick = function () { enablePush(this); };

  if ("Notification" in window && Notification.permission === "granted") {
    navigator.serviceWorker && navigator.serviceWorker.ready
      .then(function (reg) { return reg.pushManager.getSubscription(); })
      .then(function (sub) {
        if (sub) {
          $("ativar").textContent = "Notificações ativadas";
          $("ativar").disabled = true;
          CAP.api("/api/painel/push", { auth: true, body: { sub: sub.toJSON() } }).catch(function () {});
        }
      });
  }

  $("enviar-aviso").onclick = function () {
    var btn = this;
    var text = $("aviso").value.trim();
    if (!text) {
      CAP.toast("Escreva a mensagem do aviso.");
      return;
    }
    btn.disabled = true;
    CAP.api("/api/painel/aviso", { auth: true, body: { texto: text } })
      .then(function (res) {
        $("aviso").value = "";
        CAP.toast("Aviso enviado para " + res.enviados + " pessoa(s).");
      })
      .catch(handleError)
      .then(function () { btn.disabled = false; });
  };

  function loadOrders() {
    return CAP.api("/api/painel/pedidos", { auth: true }).then(function (res) {
      orders = res.pedidos;
      stages = res.etapas;
      shopStages = res.etapasLoja || [];
      renderOrders();
    }).catch(handleError);
  }

  document.querySelectorAll("#filtro-ped button").forEach(function (btn) {
    btn.onclick = function () {
      currentFilter = btn.dataset.f;
      document.querySelectorAll("#filtro-ped button").forEach(function (other) {
        other.classList.toggle("vidrado", other !== btn);
      });
      renderOrders();
    };
  });

  function stagesFor(order) {
    return order.loja ? shopStages : stages;
  }

  function orderGroup(order) {
    if (order.estado !== "ativo") return order.estado;
    return order.etapa >= stagesFor(order).length - 1 ? "entregue" : "ativo";
  }

  function renderOrders() {
    var container = $("lista-ped");
    container.textContent = "";
    var activeCount = orders.filter(function (o) { return orderGroup(o) === "ativo"; }).length;
    CAP.countUp($("n-ped"), activeCount);
    setBadgeCount("b-ped", orders.filter(function (o) { return orderGroup(o) === "ativo" && o.etapa === 0; }).length);
    var filtered = orders.filter(function (o) { return orderGroup(o) === currentFilter; });
    if (!filtered.length) {
      container.appendChild(el("div", { className: "cx vidro" }, [
        el("p", {
          text: currentFilter === "ativo" ? "Nenhum pedido ativo. Quando alguém encomendar, aparece aqui e no seu celular." : "Nada por aqui.",
          style: "margin:0"
        })
      ]));
      return;
    }
    filtered.forEach(function (order) {
      var stageBtns = el("div", { className: "etapas-btn", role: "group", "aria-label": "Etapa do pedido" });
      stagesFor(order).forEach(function (label, idx) {
        stageBtns.appendChild(el("button", {
          type: "button",
          className: idx < order.etapa ? "feito" : idx === order.etapa ? "agora" : "",
          text: label,
          "aria-pressed": idx === order.etapa,
          onclick: function () { updateOrder(order, { etapa: idx }); }
        }));
      });
      var actions = el("div", { className: "linha-acoes" }, [
        order.estado === "ativo"
          ? el("button", {
              type: "button",
              className: "btn vidrado peq",
              text: "Recusar",
              onclick: function () { if (confirmReject(this)) updateOrder(order, { estado: "recusado" }); }
            })
          : el("button", {
              type: "button",
              className: "btn vidrado peq",
              text: "Reativar",
              onclick: function () { updateOrder(order, { estado: "ativo" }); }
            }),
        order.estado !== "arquivado"
          ? el("button", {
              type: "button",
              className: "btn vidrado peq",
              text: "Arquivar",
              onclick: function () { updateOrder(order, { estado: "arquivado" }); }
            })
          : null,
        el("button", {
          type: "button",
          className: "btn vidrado peq",
          text: "Copiar link de acompanhamento",
          onclick: function () {
            navigator.clipboard.writeText(location.origin + "/track/" + order.codigo).then(function () {
              CAP.toast("Link copiado. Mande para o cliente!");
            });
          }
        })
      ]);
      container.appendChild(el("article", { className: "pedido vidro" }, [
        el("header", null, [
          el("div", null, [
            el("h3", {
              text: order.loja
                ? "Lojinha • " + CAP.brl(order.total)
                : (order.tipo || "Comissão") + (order.qtd > 1 ? " (" + order.qtd + " personagens)" : "")
            }),
            el("div", { className: "meta", text: order.cliente + " • " + order.contato + " • " + CAP.when(order.ts) })
          ])
        ]),
        order.loja ? el("ul", { className: "txt", style: "margin:0;padding-left:20px" }, order.itens.map(function (item) {
          return el("li", { text: item.qtd + "× " + item.nome + " (" + (item.tipo === "fisico" ? "físico" : "digital") + ") • " + CAP.brl(item.preco * item.qtd) });
        })) : null,
        order.endereco ? el("div", { className: "txt", text: "Entrega: " + order.endereco }) : null,
        order.desc ? el("div", { className: "txt", text: order.desc }) : null,
        order.cupom ? el("div", { className: "meta", text: "Cupom " + order.cupom.cod + " (" + order.cupom.pct + "% off)" + (order.loja ? ", já descontado do total" : "") }) : null,
        order.ficha ? el("div", { className: "meta" }, [
          "Personagem: ",
          order.ficha.pub
            ? el("a", { href: "/client/" + order.cid + "#f-" + order.ficha.fid, target: "_blank", text: order.ficha.nome + " (ver ficha)" })
            : order.ficha.nome + " (ficha privada)"
        ]) : null,
        order.refs ? el("div", { className: "txt", text: "Referências: " + order.refs }) : null,
        el("div", { className: "meta", text: "Código do cliente: " + order.codigo }),
        stageBtns,
        actions
      ]));
    });
    CAP.reflections(container);
  }

  function confirmReject(btn) {
    if (btn.dataset.ok) return true;
    btn.dataset.ok = 1;
    btn.textContent = "Confirmar";
    setTimeout(function () {
      delete btn.dataset.ok;
      btn.textContent = "Recusar";
    }, 3000);
    return false;
  }

  function updateOrder(order, changes) {
    changes.pid = order.pid;
    CAP.api("/api/painel/pedido", { auth: true, body: changes }).then(function (res) {
      Object.assign(order, res.pedido);
      renderOrders();
      CAP.toast(changes.etapa !== undefined
        ? 'Etapa atualizada: o cliente já vê "' + stagesFor(order)[order.etapa] + '".'
        : "Pedido atualizado.");
    }).catch(handleError);
  }

  function loadFeedbacks() {
    return CAP.api("/api/painel/feedbacks", { auth: true }).then(function (res) {
      feedbacks = res.feedbacks;
      renderFeedbacks();
    }).catch(handleError);
  }

  function renderFeedbacks() {
    var pending = feedbacks.filter(function (f) { return !f.ok; });
    var approved = feedbacks.filter(function (f) { return f.ok; });
    setBadgeCount("b-fb", pending.length);
    $("n-fb").textContent = pending.length;
    [["fb-pend", pending, "Nenhum feedback esperando."], ["fb-ok", approved, "Nenhum feedback no perfil ainda."]].forEach(function (group) {
      var container = $(group[0]);
      container.textContent = "";
      if (!group[1].length) container.appendChild(el("p", { className: "pequeno", text: group[2] }));
      group[1].forEach(function (fb) {
        container.appendChild(el("article", { className: "fb vidro" }, [
          el("div", null, [
            el("span", { className: "estrelas-txt", text: "★".repeat(fb.nota) + "☆".repeat(5 - fb.nota) }),
            fb.cliente ? el("span", { className: "tag-cli", text: "cliente verificado" }) : null
          ]),
          el("p", { text: fb.texto }),
          el("div", { className: "meta pequeno", text: fb.nome + " • " + CAP.when(fb.ts) }),
          el("div", { className: "linha-acoes", style: "margin-top:12px" }, [
            fb.ok
              ? el("button", { type: "button", className: "btn vidrado peq", text: "Tirar do perfil", onclick: function () { moderateFeedback(fb, "ocultar"); } })
              : el("button", { type: "button", className: "btn verde peq", text: "Aprovar", onclick: function () { moderateFeedback(fb, "aprovar"); } }),
            el("button", {
              type: "button",
              className: "btn vidrado peq",
              text: "Apagar",
              onclick: function () {
                if (this.dataset.ok) moderateFeedback(fb, "apagar");
                else {
                  this.dataset.ok = 1;
                  this.textContent = "Confirmar";
                }
              }
            })
          ])
        ]));
      });
      CAP.reflections(container);
    });
  }

  function moderateFeedback(fb, action) {
    CAP.api("/api/painel/feedback", { auth: true, body: { fid: fb.fid, acao: action } }).then(function () {
      if (action === "apagar") feedbacks = feedbacks.filter(function (x) { return x !== fb; });
      else fb.ok = action === "aprovar";
      renderFeedbacks();
      CAP.toast({
        aprovar: "Aprovado! Já aparece no seu perfil.",
        ocultar: "Saiu do perfil.",
        apagar: "Feedback apagado."
      }[action]);
    }).catch(handleError);
  }

  var tags = [];

  function slugify(value) {
    return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 24);
  }

  function fillProfileForm() {
    $("p-nome").value = profile.nome;
    $("p-slug").value = profile.slug;
    $("slug-prev").textContent = profile.slug;
    $("p-cidade").value = profile.cidade;
    $("p-tema").value = profile.tema;
    $("p-bio").value = profile.bio;
    $("p-vagas").value = profile.vagas;
    $("p-etapas").value = profile.etapas.join(", ");
    $("p-sim").value = profile.regras.sim.join("\n");
    $("p-nao").value = profile.regras.nao.join("\n");
    $("p-hook").value = profile.webhook || "";
    Object.keys(profile.redes).forEach(function (k) {
      if ($("r-" + k)) $("r-" + k).value = profile.redes[k];
    });
    tags = profile.tags.slice();
    renderTags();
    $("precos").textContent = "";
    (profile.precos.length ? profile.precos : [{ titulo: "", preco: "", desc: "" }]).forEach(addPriceRow);
  }

  $("p-slug").oninput = function () {
    this.value = slugify(this.value);
    $("slug-prev").textContent = this.value;
  };

  function renderTags() {
    var container = $("tags");
    container.textContent = "";
    tags.forEach(function (tag, idx) {
      container.appendChild(el("span", null, [
        tag,
        el("button", {
          type: "button",
          "aria-label": "Tirar " + tag,
          text: "✕",
          onclick: function () {
            tags.splice(idx, 1);
            renderTags();
          }
        })
      ]));
    });
  }

  function addTag() {
    var val = $("p-tag").value.trim().toLowerCase();
    if (val && tags.length < 10 && tags.indexOf(val) < 0) {
      tags.push(val);
      renderTags();
    }
    $("p-tag").value = "";
  }

  $("add-tag").onclick = addTag;
  $("p-tag").onkeydown = function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      addTag();
    }
  };

  function addPriceRow(item) {
    item = item || {};
    var row = el("div", { className: "item-ed" }, [
      el("input", { type: "text", placeholder: "Ex.: Meio corpo", maxlength: 50, value: item.titulo || "", "aria-label": "Nome do item" }),
      el("input", { type: "number", placeholder: "R$", min: 0, step: 1, value: item.preco === "" ? "" : item.preco || "", "aria-label": "Preço em reais" }),
      el("textarea", { rows: 1, placeholder: "O que inclui", maxlength: 220, "aria-label": "Descrição" }),
      el("button", { type: "button", className: "x", "aria-label": "Tirar item", text: "✕", onclick: function () { row.remove(); } })
    ]);
    row.querySelector("textarea").value = item.desc || "";
    $("precos").appendChild(row);
  }

  $("add-preco").onclick = function () {
    if ($("precos").children.length < 12) addPriceRow();
  };

  $("f-perfil").onsubmit = function (event) {
    event.preventDefault();
    var lines = function (id) {
      return $(id).value.split("\n").map(function (s) { return s.trim(); }).filter(Boolean);
    };
    var prices = [].map.call($("precos").children, function (row) {
      var inputs = row.querySelectorAll("input,textarea");
      return { titulo: inputs[0].value.trim(), preco: Math.ceil(Number(inputs[1].value) || 0), desc: inputs[2].value.trim() };
    }).filter(function (p) { return p.titulo; });
    var socials = {};
    Object.keys(profile.redes).forEach(function (k) { socials[k] = $("r-" + k).value.trim(); });
    var submitBtn = $("salvar");
    submitBtn.disabled = true;
    submitBtn.textContent = "Salvando...";
    CAP.api("/api/painel/perfil", {
      auth: true,
      body: {
        nome: $("p-nome").value,
        slug: $("p-slug").value,
        cidade: $("p-cidade").value,
        tema: $("p-tema").value,
        bio: $("p-bio").value,
        tags: tags,
        precos: prices,
        vagas: $("p-vagas").value,
        etapas: $("p-etapas").value.split(",").map(function (s) { return s.trim(); }).filter(Boolean),
        regras: { sim: lines("p-sim"), nao: lines("p-nao") },
        redes: socials,
        webhook: $("p-hook").value.trim()
      }
    }).then(function (res) {
      profile = res.perfil;
      fillProfileForm();
      $("meu-link").textContent = location.host + "/" + profile.slug;
      $("ver-perfil").href = "/" + profile.slug;
      CAP.toast("Perfil salvo!");
    }).catch(handleError).then(function () {
      submitBtn.disabled = false;
      submitBtn.textContent = "Salvar perfil";
    });
  };

  var uploadTarget = null;

  function buildSlot(name, cls, label) {
    var hasImage = name === "avatar" || name === "banner" ? profile.imgs[name] : profile.imgs.port.indexOf(name) > -1;
    var slot = el("div", {
      className: "slot " + (cls || ""),
      tabindex: 0,
      role: "button",
      "aria-label": hasImage ? "Trocar " + label : "Enviar " + label
    });
    if (hasImage) {
      slot.appendChild(el("img", { src: CAP.img(profile.slug, name, profile.v), alt: label }));
      slot.appendChild(el("button", {
        type: "button",
        className: "apagar",
        "aria-label": "Apagar " + label,
        text: "✕",
        onclick: function (event) {
          event.stopPropagation();
          deleteImage(name);
        }
      }));
    } else {
      slot.appendChild(el("span", { text: "+ " + label }));
    }
    slot.onclick = function () {
      uploadTarget = name;
      $("arquivo").multiple = !/^(avatar|banner)$/.test(name);
      $("arquivo").click();
    };
    slot.onkeydown = function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        slot.click();
      }
    };
    return slot;
  }

  function renderImageSlots() {
    $("slot-avatar").textContent = "";
    $("slot-avatar").appendChild(buildSlot("avatar", "av", "foto de perfil"));
    $("slot-banner").textContent = "";
    $("slot-banner").appendChild(buildSlot("banner", "banner", "capa"));
    var portEl = $("slot-port");
    portEl.textContent = "";
    profile.imgs.port.forEach(function (name, idx) {
      portEl.appendChild(buildSlot(name, "", "arte " + (idx + 1)));
    });
    if (profile.imgs.port.length < 12) {
      for (var i = 0; i < 12; i++) {
        if (profile.imgs.port.indexOf("p" + i) < 0) {
          portEl.appendChild(buildSlot("p" + i, "", "nova arte"));
          break;
        }
      }
    }
  }

  function freePortfolioSlots() {
    var list = [];
    for (var i = 0; i < 12; i++) {
      if (profile.imgs.port.indexOf("p" + i) < 0) list.push("p" + i);
    }
    return list;
  }

  $("arquivo").onchange = function () {
    var files = [].filter.call(this.files, function (f) { return /^image\/(png|jpeg|webp|gif)$/.test(f.type); });
    this.value = "";
    if (!files.length || !uploadTarget) {
      if (uploadTarget) CAP.toast("Escolha imagens PNG, JPG, WEBP ou GIF.");
      return;
    }
    var fixedRatio = uploadTarget === "avatar" ? "1:1" : uploadTarget === "banner" ? "3:1" : null;
    var targets = fixedRatio ? [uploadTarget] : profile.imgs.port.indexOf(uploadTarget) > -1 ? [uploadTarget] : freePortfolioSlots();
    if (!fixedRatio && files.length > targets.length) {
      CAP.toast("Cabem mais " + targets.length + " arte(s). Vou abrir as primeiras.");
      files = files.slice(0, targets.length);
    }
    if (!files.length) {
      CAP.toast("O portfólio está cheio (12 artes). Apague uma para enviar outra.");
      return;
    }
    var uploaded = 0;
    EDITOR.open(fixedRatio ? files.slice(0, 1) : files, {
      ratio: fixedRatio,
      title: uploadTarget === "avatar" ? "Foto de perfil" : uploadTarget === "banner" ? "Capa" : "Nova arte",
      upload: function (blob) {
        var name = targets[uploaded];
        return CAP.api("/api/painel/img/" + name, {
          auth: true,
          method: "PUT",
          body: blob,
          headers: { "Content-Type": blob.type }
        }).then(function (res) {
          profile.imgs = res.imgs;
          profile.v = res.v;
          uploaded++;
          renderImageSlots();
          CAP.toast("Publicada!");
        });
      },
      onDone: function () {
        if (uploaded > 1) CAP.toast(uploaded + " artes publicadas!");
      }
    });
  };

  function deleteImage(name) {
    CAP.api("/api/painel/img/" + name, { auth: true, method: "DELETE" }).then(function (res) {
      profile.imgs = res.imgs;
      profile.v = (profile.v || 0) + 1;
      renderImageSlots();
      CAP.toast("Imagem apagada.");
    }).catch(handleError);
  }

  load().then(function () {
    switchTab(location.hash.slice(1) || "inicio");
    loadOrders();
  });

  var community = null, currentClientThread = null, communityTimer = null;

  function avatar(src, name) {
    var node = el("span", { className: "fotinho" });
    if (src) node.appendChild(el("img", { src: src, alt: "" }));
    else node.textContent = (name || "?").charAt(0).toUpperCase();
    return node;
  }

  for (var goal = 3; goal <= 12; goal++) {
    $("cm-meta").appendChild(el("option", { value: goal, text: goal + " carimbos" }));
  }

  function loadCommunity() {
    return CAP.api("/api/painel/comunidade", { auth: true }).then(function (res) {
      community = res;
      $("cm-chat").checked = res.comunidade.chat;
      $("cm-fid").checked = res.comunidade.fidelidade.ativo;
      $("cm-meta").value = res.comunidade.fidelidade.meta;
      $("cm-premios").textContent = "";
      res.comunidade.fidelidade.premios.forEach(addRewardRow);
      $("cp-lista").textContent = "";
      res.cupons.forEach(addCouponRow);
      if (!res.cupons.length) $("cp-lista").appendChild(el("p", { className: "pequeno", text: "Nenhum cupom ainda.", id: "cp-vazio" }));
      renderMembers();
      renderCommunityChat();
      renderCommunityConversations();
    }).catch(handleError);
  }

  function addRewardRow(reward) {
    var atInput = el("input", { type: "number", min: 1, max: 12, value: reward ? reward.em : 4, "aria-label": "No carimbo número" });
    var textInput = el("input", { maxlength: 80, value: reward ? reward.txt : "", placeholder: "Ex.: 10% de desconto", "aria-label": "Prêmio" });
    var row = el("div", { className: "premio-ed" }, [
      atInput,
      textInput,
      el("button", { type: "button", className: "x-mini", "aria-label": "Tirar prêmio", text: "✕", onclick: function () { row.remove(); } })
    ]);
    $("cm-premios").appendChild(row);
  }

  $("cm-mais-premio").onclick = function () {
    if ($("cm-premios").children.length < 6) addRewardRow(null);
  };

  $("cm-salvar").onclick = function () {
    var rewards = [].map.call($("cm-premios").children, function (row) {
      var inputs = row.querySelectorAll("input");
      return { em: inputs[0].value, txt: inputs[1].value.trim() };
    });
    CAP.api("/api/painel/comunidade", {
      auth: true,
      body: { chat: $("cm-chat").checked, fidelidade: { ativo: $("cm-fid").checked, meta: $("cm-meta").value, premios: rewards } }
    }).then(function () {
      CAP.toast("Comunidade salva!");
      loadCommunity();
    }).catch(handleError);
  };

  function addCouponRow(coupon) {
    var emptyEl = $("cp-vazio");
    if (emptyEl) emptyEl.remove();
    var dateStr = coupon && coupon.ate ? new Date(coupon.ate - (new Date()).getTimezoneOffset() * 6e4).toISOString().slice(0, 10) : "";
    var codeInput = el("input", { maxlength: 20, value: coupon ? coupon.cod : "", placeholder: "CODIGO", "aria-label": "Código", style: "text-transform:uppercase" });
    var pctInput = el("input", { type: "number", min: 1, max: 90, value: coupon ? coupon.pct : 10, "aria-label": "Desconto em %" });
    var untilInput = el("input", { type: "date", value: dateStr, "aria-label": "Vale até" });
    var maxInput = el("input", { type: "number", min: 0, value: coupon ? coupon.max : 0, "aria-label": "Usos máximos (0 = sem limite)", title: "Usos máximos (0 = sem limite)" });
    var pubInput = el("input", { type: "checkbox", checked: coupon ? coupon.pub : true });
    var row = el("div", { className: "cupom-ed" }, [
      codeInput,
      el("label", null, [pctInput, "%"]),
      untilInput,
      maxInput,
      el("label", null, [pubInput, "no perfil"]),
      el("button", { type: "button", className: "x-mini", "aria-label": "Apagar cupom", text: "✕", onclick: function () { row.remove(); } })
    ]);
    if (coupon) {
      row.appendChild(el("small", {
        className: "pequeno",
        text: coupon.usos + " uso(s)" + (coupon.max ? " de " + coupon.max : ""),
        style: "grid-column:1/-1"
      }));
    }
    $("cp-lista").appendChild(row);
  }

  $("cp-mais").onclick = function () { addCouponRow(null); };

  $("cp-salvar").onclick = function () {
    var coupons = [].map.call($("cp-lista").querySelectorAll(".cupom-ed"), function (row) {
      var inputs = row.querySelectorAll("input");
      return {
        cod: inputs[0].value,
        pct: inputs[1].value,
        ate: inputs[2].value ? new Date(inputs[2].value + "T23:59:59").getTime() : null,
        max: inputs[3].value,
        pub: inputs[4].checked
      };
    });
    CAP.api("/api/painel/cupons", { auth: true, body: { cupons: coupons } }).then(function (res) {
      CAP.toast(res.cupons.length + " cupom(ns) salvo(s).");
      loadCommunity();
    }).catch(handleError);
  };

  function updateMember(cid, action, extra) {
    return CAP.api("/api/painel/membro", {
      auth: true,
      body: Object.assign({ cid: cid, acao: action }, extra || {})
    }).then(loadCommunity).catch(handleError);
  }

  function renderMembers() {
    var container = $("cm-membros");
    container.textContent = "";
    var loyalty = community.comunidade.fidelidade;
    if (!community.membros.length) {
      container.appendChild(el("p", { className: "pequeno", text: "Quando clientes com conta fizerem pedidos, eles aparecem aqui." }));
      return;
    }
    community.membros.forEach(function (member) {
      var unlocked = loyalty.premios.filter(function (p) {
        return member.carimbos >= p.em && member.resgates.indexOf(p.em) < 0;
      });
      container.appendChild(el("div", { className: "membro" }, [
        avatar(member.av ? CAP.clientPhoto(member.cid, member.av) : null, member.nome),
        el("div", { style: "min-width:0" }, [
          el("b", { text: member.nome }),
          el("div", {
            className: "pequeno",
            text: (member.pos ? "#" + member.pos + " • " : "") + member.n + " comissão(ões) • " + (member.compras || 0) + " compra(s) • " + member.fb + " feedback(s)" + (member.mudo ? " • silenciada(o)" : "")
          }),
          loyalty.ativo
            ? el("div", {
                className: "mini-cartao",
                "aria-label": member.carimbos + " de " + loyalty.meta + " carimbos",
                text: "●".repeat(member.carimbos) + "○".repeat(Math.max(0, loyalty.meta - member.carimbos))
              })
            : null
        ]),
        el("div", { className: "acoes-m" }, [
          loyalty.ativo ? el("button", { type: "button", className: "btn vidrado peq", text: "+ carimbo", onclick: function () { updateMember(member.cid, "carimbo"); } }) : null,
          loyalty.ativo && member.carimbos ? el("button", { type: "button", className: "btn vidrado peq", text: "− carimbo", onclick: function () { updateMember(member.cid, "tirar"); } }) : null,
          unlocked.map(function (p) {
            return el("button", {
              type: "button",
              className: "btn peq",
              text: "Usar prêmio " + p.em + "º",
              title: p.txt,
              onclick: function () {
                updateMember(member.cid, "resgatar", { em: p.em }).then(function () {
                  CAP.toast("Prêmio marcado como usado.");
                });
              }
            });
          })[0] || null,
          el("button", {
            type: "button",
            className: "btn vidrado peq",
            text: "Saldo: " + CAP.brl2(member.saldo || 0),
            title: "Crédito que essa pessoa tem com você",
            onclick: function () {
              var btn = this;
              var input = el("input", { type: "number", step: "0.01", value: member.saldo || 0, "aria-label": "Saldo em reais", style: "width:110px;padding:8px 10px" });
              var okBtn = el("button", {
                type: "button",
                className: "btn peq",
                text: "Salvar saldo",
                onclick: function () {
                  updateMember(member.cid, "saldo", { valor: input.value }).then(function () {
                    CAP.toast("Saldo atualizado.");
                  });
                }
              });
              btn.replaceWith(input);
              input.after(okBtn);
              input.focus();
            }
          }),
          el("a", { className: "btn vidrado peq", href: "/client/" + member.cid, target: "_blank", text: "Perfil" }),
          el("button", { type: "button", className: "btn vidrado peq", text: "Mensagem", onclick: function () { openClientThread(member.cid); } }),
          el("button", {
            type: "button",
            className: "btn vidrado peq",
            text: member.mudo ? "Liberar chat" : "Silenciar",
            onclick: function () { updateMember(member.cid, "mudo", { mudo: !member.mudo }); }
          })
        ])
      ]));
    });
  }

  function renderCommunityChat() {
    var list = $("cm-chat-lista");
    list.textContent = "";
    if (!community.chat.length) {
      list.appendChild(el("p", {
        className: "pequeno",
        text: community.comunidade.chat ? "Ninguém falou no chat ainda." : "O chat está desligado no seu perfil."
      }));
    }
    community.chat.forEach(function (msg) {
      var isArtist = msg.cid === "artista";
      list.appendChild(el("div", { className: "msg" + (isArtist ? " artista" : "") }, [
        avatar(isArtist ? (profile.imgs.avatar ? CAP.img(profile.slug, "avatar", profile.imgs.avatar) : null) : (msg.av ? CAP.clientPhoto(msg.cid, msg.av) : null), msg.nome),
        el("div", { className: "bolha" }, [
          el("b", { text: msg.nome }),
          el("small", { text: CAP.when(msg.ts) }),
          el("button", {
            type: "button",
            className: "apagar",
            text: "apagar",
            onclick: function () {
              CAP.api("/api/painel/chat", { auth: true, body: { acao: "apagar", mid: msg.mid } }).then(loadCommunity).catch(handleError);
            }
          }),
          el("p", { text: msg.txt })
        ])
      ]));
    });
    list.scrollTop = list.scrollHeight;
  }

  $("cm-chat-f").onsubmit = function (event) {
    event.preventDefault();
    var text = $("cm-chat-txt").value.trim();
    if (!text) return;
    $("cm-chat-txt").value = "";
    CAP.api("/api/painel/chat", { auth: true, body: { acao: "enviar", txt: text } }).then(loadCommunity).catch(handleError);
  };

  function renderCommunityConversations() {
    var container = $("cm-conversas");
    container.textContent = "";
    var list = Object.keys(community.conversas)
      .map(function (k) { return Object.assign({ cid: k }, community.conversas[k]); })
      .sort(function (a, b) { return b.ts - a.ts; });
    setBadgeCount("b-msg", list.reduce(function (sum, c) { return sum + (c.novas || 0); }, 0));
    if (!list.length) container.appendChild(el("p", { className: "pequeno", text: "Nenhuma mensagem ainda." }));
    list.forEach(function (conv) {
      container.appendChild(el("button", {
        type: "button",
        "data-cid": conv.cid,
        "aria-current": currentClientThread === conv.cid,
        onclick: function () { openClientThread(conv.cid); }
      }, [
        avatar(conv.av ? CAP.clientPhoto(conv.cid, conv.av) : null, conv.nome),
        el("span", { style: "min-width:0" }, [
          el("b", { text: conv.nome }),
          el("small", { text: conv.txt })
        ]),
        conv.novas ? el("span", { className: "n", text: String(conv.novas) }) : null
      ]));
    });
  }

  function openClientThread(cid) {
    currentClientThread = cid;
    clearInterval(communityTimer);
    document.querySelectorAll("#cm-conversas button").forEach(function (btn) {
      btn.setAttribute("aria-current", btn.dataset.cid === cid);
    });
    var threadEl = $("cm-fio");
    threadEl.textContent = "Abrindo...";
    var chatEl = el("div", { className: "chat", style: "flex:1;min-height:240px" });
    var inputEl = el("input", { maxlength: 1000, placeholder: "Responder", "aria-label": "Resposta" });

    function fetchThread() {
      return CAP.api("/api/painel/conversa/" + cid, { auth: true }).then(function (res) {
        chatEl.textContent = "";
        if (!res.msgs.length) chatEl.appendChild(el("p", { className: "pequeno", text: "Comece a conversa com " + res.cliente.nome + "." }));
        res.msgs.forEach(function (msg) {
          var isMine = msg.de === "a";
          chatEl.appendChild(el("div", { className: "msg" + (isMine ? " minha" : "") }, [
            isMine ? null : avatar(res.cliente.av ? CAP.clientPhoto(res.cliente.id, res.cliente.av) : null, res.cliente.nome),
            el("div", { className: "bolha" }, [
              el("b", { text: isMine ? "Você" : res.cliente.nome }),
              el("small", { text: CAP.when(msg.ts) }),
              el("p", { text: msg.txt })
            ])
          ]));
        });
        chatEl.scrollTop = chatEl.scrollHeight;
      });
    }

    fetchThread().then(function () {
      threadEl.textContent = "";
      var form = el("form", { className: "manda" }, [inputEl, el("button", { className: "btn", type: "submit", text: "Enviar" })]);
      form.onsubmit = function (event) {
        event.preventDefault();
        var text = inputEl.value.trim();
        if (!text) return;
        inputEl.value = "";
        CAP.api("/api/painel/conversa/" + cid, { auth: true, body: { txt: text } })
          .then(fetchThread)
          .catch(function (err) {
            inputEl.value = text;
            CAP.toast(err.message);
          });
      };
      threadEl.appendChild(chatEl);
      threadEl.appendChild(form);
      if (community.conversas[cid] && community.conversas[cid].novas) {
        community.conversas[cid].novas = 0;
        renderCommunityConversations();
      }
      communityTimer = setInterval(function () {
        if (!document.hidden && document.querySelector("[data-painel=comunidade].ativo")) {
          fetchThread().catch(function () {});
        }
      }, 8000);
      $("cm-fio").scrollIntoView({ block: "nearest", behavior: "smooth" });
    }).catch(handleError);
  }

  var shopPhotoTarget = null;

  function loadShop() {
    var shop = profile.loja || { ativa: false, itens: [] };
    $("lj-ativa").checked = !!shop.ativa;
    $("lj-local").value = shop.local || "";
    $("lj-itens").textContent = "";
    shop.itens.forEach(addProductRow);
    if (!shop.itens.length) addProductRow(null);
  }

  function addProductRow(item) {
    var photoBtn = el("button", { type: "button", className: "foto-p", "aria-label": "Foto do produto" });
    if (item && item.img) photoBtn.appendChild(el("img", { src: CAP.img(profile.slug, "l" + item.iid, item.img), alt: "" }));
    else photoBtn.textContent = item ? "Enviar foto" : "Salve para enviar foto";
    photoBtn.onclick = function () {
      if (!item) {
        CAP.toast("Salve a lojinha primeiro, depois envie a foto.");
        return;
      }
      shopPhotoTarget = item;
      $("lj-arq").click();
    };
    var nameInput = el("input", { maxlength: 60, value: item ? item.nome : "", placeholder: "Nome do produto", "aria-label": "Nome do produto" });
    var priceInput = el("input", { type: "number", min: 0, step: 1, value: item ? item.preco : "", placeholder: "R$", "aria-label": "Preço em reais" });
    var typeSelect = el("select", { "aria-label": "Tipo" }, [
      el("option", { value: "digital", text: "Digital" }),
      el("option", { value: "fisico", text: "Físico" })
    ]);
    var stockInput = el("input", { type: "number", min: 0, value: item && item.estoque !== null ? item.estoque : "", placeholder: "Estoque", "aria-label": "Estoque (vazio = sem limite)", title: "Vazio = sem limite" });
    var descInput = el("textarea", { rows: 2, maxlength: 400, placeholder: "Tamanho, material, o que vem no pack...", "aria-label": "Descrição" });
    var activeInput = el("input", { type: "checkbox", checked: !item || item.ativo !== false });
    typeSelect.value = item ? item.tipo : "digital";
    descInput.value = item ? item.desc : "";

    var row = el("div", { className: "produto-ed vidro", "data-iid": item ? item.iid : "" }, [
      photoBtn,
      el("div", null, [
        el("div", { className: "linha" }, [nameInput, priceInput, typeSelect, stockInput]),
        descInput,
        el("div", { className: "rodape" }, [
          el("label", { className: "chk", style: "margin:0" }, [activeInput, "À venda"]),
          item && item.img ? el("button", {
            type: "button",
            className: "btn vidrado peq",
            text: "Tirar foto",
            onclick: function () {
              CAP.api("/api/painel/img/l" + item.iid, { auth: true, method: "DELETE" }).then(function () {
                item.img = null;
                loadShop();
              }).catch(handleError);
            }
          }) : null,
          el("button", { type: "button", className: "btn vidrado peq", text: "Apagar produto", style: "margin-left:auto", onclick: function () { row.remove(); } })
        ])
      ])
    ]);
    row.getData = function () {
      return {
        iid: item ? item.iid : "",
        nome: nameInput.value.trim(),
        preco: priceInput.value,
        tipo: typeSelect.value,
        estoque: stockInput.value,
        desc: descInput.value.trim(),
        ativo: activeInput.checked
      };
    };
    $("lj-itens").appendChild(row);
  }

  $("lj-mais").onclick = function () {
    if ($("lj-itens").children.length >= 24) {
      CAP.toast("Limite de 24 produtos.");
      return;
    }
    addProductRow(null);
  };

  $("lj-salvar").onclick = function () {
    var items = [].map.call($("lj-itens").children, function (row) { return row.getData(); }).filter(function (x) { return x.nome; });
    CAP.api("/api/painel/loja", {
      auth: true,
      body: { ativa: $("lj-ativa").checked, local: $("lj-local").value.trim(), itens: items }
    }).then(function (res) {
      profile.loja = res.loja;
      loadShop();
      CAP.toast("Lojinha salva!");
    }).catch(handleError);
  };

  $("lj-arq").onchange = function () {
    var item = shopPhotoTarget;
    if (!this.files.length || !item) return;
    EDITOR.open([this.files[0]], {
      ratio: "1:1",
      title: "Foto de " + item.nome,
      upload: function (blob) {
        return CAP.api("/api/painel/img/l" + item.iid, {
          auth: true,
          method: "PUT",
          body: blob,
          headers: { "Content-Type": blob.type }
        }).then(function (res) {
          item.img = res.v;
          loadShop();
          CAP.toast("Foto publicada!");
        });
      }
    });
    this.value = "";
  };

  var tradesData = null, ocPhotoTarget = null;

  function apiSrc(path) {
    return (CAP.PREVIEW ? "cap-img:" : CAP.API) + path;
  }

  function loadTrades() {
    return CAP.api("/api/painel/trocas", { auth: true }).then(function (res) {
      tradesData = res;
      var eventBox = $("tr-evento");
      eventBox.textContent = "";
      var ev = res.evento;
      if (ev && ev.ativo && Date.now() < ev.fim) {
        eventBox.appendChild(el("p", { style: "margin:10px 0 0;font-weight:800" }, [
          "Evento: " + ev.nome + " • ",
          res.meuTime !== null
            ? el("span", { text: "você está no " + ev.times[res.meuTime].nome, style: "color:" + ev.times[res.meuTime].cor })
            : el("a", { href: "/trades", text: "escolha seu time" })
        ]));
      }
      renderOcs();
      renderTradesList("tr-rec", res.recebidos, true);
      renderTradesList("tr-env", res.enviados, false);
    }).catch(handleError);
  }

  function renderOcs() {
    var container = $("oc-lista");
    container.textContent = "";
    if (!tradesData.ocs.length) {
      container.appendChild(el("p", { className: "pequeno", text: "Nenhum personagem ainda. Cadastre pelo menos um com foto para aparecer na página de trocas." }));
    }
    tradesData.ocs.forEach(function (oc) { container.appendChild(buildOcRow(oc)); });
  }

  function buildOcRow(oc) {
    var photos = el("div", { style: "display:flex;gap:8px" });
    if (oc) {
      for (var k = 0; k < 3; k++) {
        (function (slotIndex) {
          var btn = el("button", { type: "button", className: "foto-p", style: "width:84px", "aria-label": "Referência " + (slotIndex + 1) });
          if (oc.imgs.indexOf(slotIndex) > -1) {
            btn.appendChild(el("img", { src: apiSrc("/api/ocimg/" + profile.slug + "/" + oc.oid + "/" + slotIndex + "?v=" + oc.v), alt: "" }));
          } else {
            btn.textContent = "+ foto";
          }
          btn.onclick = function () {
            ocPhotoTarget = { oc: oc, slot: slotIndex };
            $("oc-arq").click();
          };
          photos.appendChild(btn);
        })(k);
      }
    }
    var nameInput = el("input", { maxlength: 50, value: oc ? oc.nome : "", placeholder: "Nome do personagem", "aria-label": "Nome do personagem" });
    var descInput = el("textarea", { rows: 2, maxlength: 800, placeholder: "Aparência, cores, o que pode ou não mudar...", "aria-label": "Descrição" });
    var openInput = el("input", { type: "checkbox", checked: !oc || oc.troca !== false });
    descInput.value = oc ? oc.desc : "";

    return el("div", { className: "produto-ed vidro", style: "grid-template-columns:auto 1fr" }, [
      oc ? photos : el("p", { className: "pequeno", text: "Salve para enviar fotos.", style: "width:120px" }),
      el("div", null, [
        nameInput,
        el("div", { style: "height:8px" }),
        descInput,
        el("div", { className: "rodape" }, [
          el("label", { className: "chk", style: "margin:0" }, [openInput, "Aberto para troca"]),
          el("button", {
            type: "button",
            className: "btn peq",
            text: "Salvar",
            onclick: function () {
              CAP.api("/api/painel/oc", {
                auth: true,
                body: { oid: oc ? oc.oid : "", nome: nameInput.value.trim(), desc: descInput.value.trim(), troca: openInput.checked }
              }).then(function (res) {
                tradesData.ocs = res.ocs;
                profile.ocs = res.ocs;
                renderOcs();
                CAP.toast("Personagem salvo!");
              }).catch(handleError);
            }
          }),
          oc ? el("button", {
            type: "button",
            className: "btn vidrado peq",
            text: "Apagar",
            style: "margin-left:auto",
            onclick: function () {
              var btn = this;
              if (!btn.dataset.ok) {
                btn.dataset.ok = 1;
                btn.textContent = "Confirmar";
                return;
              }
              CAP.api("/api/painel/oc/" + oc.oid, { auth: true, method: "DELETE" })
                .then(function (res) {
                  tradesData.ocs = res.ocs;
                  renderOcs();
                })
                .catch(handleError);
            }
          }) : null
        ])
      ])
    ]);
  }

  $("oc-novo").onclick = function () { $("oc-lista").prepend(buildOcRow(null)); };

  $("oc-arq").onchange = function () {
    var target = ocPhotoTarget;
    if (!this.files.length || !target) return;
    EDITOR.open([this.files[0]], {
      title: "Foto de " + target.oc.nome,
      upload: function (blob) {
        return CAP.api("/api/painel/oc/" + target.oc.oid + "/img/" + target.slot, {
          auth: true,
          method: "PUT",
          body: blob,
          headers: { "Content-Type": blob.type }
        }).then(function () {
          CAP.toast("Foto publicada!");
          return loadTrades();
        });
      }
    });
    this.value = "";
  };

  function renderTradesList(id, list, isReceived) {
    var container = $(id);
    container.textContent = "";
    if (!list.length) {
      container.appendChild(el("p", {
        className: "pequeno",
        text: isReceived ? "Quando alguém desenhar seus OCs, aparece aqui." : "Escolha um OC na página de trocas e desenhe!"
      }));
      return;
    }
    list.forEach(function (trade) {
      container.appendChild(el("article", { className: trade.oculto ? "oculta" : "" }, [
        el("img", { src: apiSrc("/api/ataqueimg/" + trade.atid), alt: "", loading: "lazy" }),
        el("div", { className: "tx" }, [
          el("b", { text: trade.ocNome }),
          el("div", { className: "pequeno", text: (isReceived ? "por " + trade.deNome : "de " + trade.paraNome) + " • " + trade.pts + " pts" + (trade.revide ? " • revide" : "") }),
          isReceived ? el("button", {
            type: "button",
            className: "btn vidrado peq",
            style: "margin-top:6px",
            text: trade.oculto ? "Mostrar" : "Ocultar",
            onclick: function () {
              CAP.api("/api/painel/troca/ocultar", { auth: true, body: { atid: trade.atid, oculto: !trade.oculto } })
                .then(loadTrades)
                .catch(handleError);
            }
          }) : null
        ])
      ]));
    });
  }
})();
