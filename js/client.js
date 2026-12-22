(function () {
  var el = CAP.el;
  var page = document.getElementById("pg");
  var match = location.pathname.match(/^\/(?:client|cliente)\/([a-f0-9]{16})/);
  var clientId = match ? match[1] : (new URLSearchParams(location.search).get("c") || "").replace(/[^a-f0-9]/g, "");
  var data = null;

  function avatar(src, name) {
    var node = el("span", { className: "fotinho" });
    if (src) node.appendChild(el("img", { src: src, alt: "" }));
    else node.textContent = (name || "?").charAt(0).toUpperCase();
    return node;
  }

  function showError(message) {
    page.textContent = "";
    page.appendChild(el("div", { className: "cx vidro", style: "max-width:520px;margin:8vh auto;text-align:center" }, [
      el("h2", { text: "Perfil não encontrado" }),
      el("p", { text: message }),
      el("a", { className: "btn", href: "/#explorar", text: "Explorar artistas" })
    ]));
  }

  if (!clientId) {
    showError("Esse link está incompleto.");
    return;
  }

  function lightbox(src) {
    var overlay = el("div", { className: "lupa", role: "dialog", "aria-label": "Imagem em tela cheia", tabindex: -1 }, [
      el("img", { src: src, alt: "" })
    ]);
    overlay.onclick = function () { overlay.remove(); };
    document.body.appendChild(overlay);
    overlay.focus();
  }

  CAP.api("/api/pessoa/" + clientId).then(function (res) {
    data = res;
    render();
  }).catch(function (err) {
    showError(err.status === 404 ? "Talvez a pessoa tenha deixado o perfil privado." : err.message);
  });

  function render() {
    var person = data.pessoa;
    document.title = person.nome + " — CapiArte";
    page.textContent = "";
    var badge = BADGES.mark(person.med, person.fund, { client: true });

    page.appendChild(el("section", { className: "cab vidro rv" }, [
      el("div", { className: "anel" }, [
        avatar(person.av ? CAP.clientPhoto(person.id, person.av) : null, person.nome)
      ]),
      el("div", null, [
        el("h1", null, [
          person.nome,
          person.pron ? el("span", { className: "pron", text: "(" + person.pron + ")" }) : null
        ]),
        person.bio
          ? el("p", { className: "bio", text: person.bio })
          : el("p", { className: "bio", text: "Na CapiArte desde " + new Date(person.criado).toLocaleDateString("pt-BR", { month: "long", year: "numeric" }) }),
        badge
      ])
    ]));

    var sheetsList = el("div", { className: "fichas" });
    data.fichas.forEach(function (sheet) {
      var thumb = el("div", { className: "ft" });
      if (sheet.imgs.length) {
        thumb.appendChild(el("img", { src: CAP.sheetPhoto(person.id, sheet.fid, sheet.imgs[0], sheet.v), alt: "", loading: "lazy" }));
      } else {
        thumb.textContent = sheet.nome.charAt(0).toUpperCase();
      }
      sheetsList.appendChild(el("button", {
        type: "button",
        className: "ficha",
        id: "f-" + sheet.fid,
        onclick: function () {
          history.replaceState(null, "", "#f-" + sheet.fid);
          openSheet(sheet.fid);
        }
      }, [
        thumb,
        el("div", null, [
          el("b", { text: sheet.nome }),
          el("small", { text: [sheet.especie, sheet.pron].filter(Boolean).join(" • ") + (sheet.rx ? "  ❤ " + sheet.rx : "") })
        ])
      ]));
    });
    if (!data.fichas.length) {
      sheetsList.appendChild(el("p", { className: "pequeno", text: "Nenhum personagem público ainda." }));
    }

    var artistsList = el("ul", { className: "arts" }, data.comunidades.map(function (community) {
      return el("li", null, [
        avatar(community.av ? CAP.img(community.slug, "avatar", community.av) : null, community.nome),
        el("a", { href: "/" + community.slug, text: community.nome, style: "flex:1" }),
        el("small", { className: "pequeno", text: community.pos ? community.pos + "º" : "" })
      ]);
    }));

    page.appendChild(el("div", { className: "grade" }, [
      el("div", null, [
        el("section", { className: "cx vidro rv" }, [
          el("h2", { text: "Personagens" }),
          sheetsList
        ]),
        el("div", { id: "vista" })
      ]),
      el("aside", null, [
        el("section", { className: "cx vidro rv" }, [
          el("h2", { text: "Artistas favoritas" }),
          data.comunidades.length ? artistsList : el("p", { className: "pequeno", text: "Ainda sem comissões entregues." })
        ])
      ])
    ]));

    CAP.reflections(page);
    CAP.reveal(page);
    var hashMatch = location.hash.match(/^#f-([0-9a-f]{8})$/);
    if (hashMatch) openSheet(hashMatch[1]);
  }

  function openSheet(fid) {
    var view = document.getElementById("vista");
    view.textContent = "Abrindo a ficha...";
    CAP.api("/api/pessoa/" + clientId + "/" + fid).then(function (res) {
      var sheet = res.ficha;
      view.textContent = "";
      var likeBtn = el("button", { type: "button", className: "coracao", "aria-pressed": res.curti, text: "❤ " + sheet.rx });
      likeBtn.onclick = function () {
        CAP.api("/api/reagir/" + clientId + "/" + fid, { method: "POST" }).then(function (reaction) {
          likeBtn.setAttribute("aria-pressed", reaction.curti);
          likeBtn.textContent = "❤ " + reaction.total;
          likeBtn.classList.remove("bate");
          void likeBtn.offsetWidth;
          likeBtn.classList.add("bate");
        }).catch(function (err) {
          CAP.toast(err.status === 401 ? "Entre na sua conta de cliente para curtir." : err.message);
        });
      };

      var refs = el("div", { className: "refs" }, sheet.imgs.map(function (slotIndex) {
        var src = CAP.sheetPhoto(clientId, sheet.fid, slotIndex, sheet.v);
        return el("button", { type: "button", "aria-label": "Ver referência em tela cheia", onclick: function () { lightbox(src); } }, [
          el("img", { src: src, alt: "Referência de " + sheet.nome, loading: "lazy" })
        ]);
      }));

      var section = el("section", { className: "cx vidro anil vista-ficha rv on" }, [
        el("div", { style: "display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap" }, [
          el("div", null, [
            el("h2", { text: sheet.nome, style: "margin:0" }),
            el("p", { className: "pequeno", text: [sheet.especie, sheet.pron].filter(Boolean).join(" • ") })
          ]),
          likeBtn
        ]),
        sheet.imgs.length ? refs : null,
        sheet.desc ? el("p", { className: "desc", text: sheet.desc }) : null,
        el("h3", { text: "📖 Diário de " + sheet.nome, style: "margin-top:20px" })
      ]);

      if (!res.diario.length) {
        section.appendChild(el("p", { className: "pequeno", text: "Nenhuma entrada pública." }));
      }
      res.diario.forEach(function (entry) {
        section.appendChild(el("article", { className: "entrada" }, [
          el("b", { text: entry.t || "Sem título" }),
          el("small", { className: "pequeno", text: " • " + new Date(entry.ts).toLocaleDateString("pt-BR") }),
          el("p", { text: entry.x })
        ]));
      });

      view.appendChild(section);
      CAP.reflections(view);
      section.scrollIntoView({ behavior: CAP.calm ? "auto" : "smooth", block: "start" });
    }).catch(function (err) {
      view.textContent = "";
      CAP.toast(err.message);
    });
  }
})();
