var CAP = function () {
  var API = /^(localhost|127\.0\.0\.1)$/.test(location.hostname)
    ? location.origin
    : "https://capiarteiros.commissionss.workers.dev";
  var TOKEN_KEY = "cap-token";
  var PREVIEW = !!window.CAP_PREVIA;
  var READY = window.CAP_PRONTO || Promise.resolve();

  function route(path) {
    if (!PREVIEW || !path || path.charAt(0) !== "/") return path;
    var hash = "", query = "", idx = path.indexOf("#");
    if (idx > -1) {
      hash = path.slice(idx);
      path = path.slice(0, idx);
    }
    idx = path.indexOf("?");
    if (idx > -1) {
      query = path.slice(idx + 1);
      path = path.slice(0, idx);
    }
    var match, file;
    if (path === "/" || path === "/index.html") {
      file = "index.html";
    } else if (/^\/(dashboard|login|privacy|track|account|trades|support)$/.test(path)) {
      file = path.slice(1) + ".html";
    } else if (match = path.match(/^\/client\/([a-f0-9]{16})$/)) {
      file = "client.html";
      query = "c=" + match[1] + (query ? "&" + query : "");
    } else if (match = path.match(/^\/track\/([A-Za-z0-9]+)$/)) {
      file = "track.html";
      query = "c=" + match[1] + (query ? "&" + query : "");
    } else if (match = path.match(/^\/(?:a\/)?([a-z0-9]{1,24})$/)) {
      file = "profile.html";
      query = "u=" + match[1] + (query ? "&" + query : "");
    } else {
      return path;
    }
    return file + (query ? "?" + query : "") + hash;
  }

  function go(path, replace) {
    var target = route(path);
    if (replace) {
      location.replace(target);
      return;
    }
    leave(function () { location.href = target; });
  }

  var reducedMotion0 = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function leave(callback) {
    if (reducedMotion0) return callback();
    document.documentElement.classList.add("saindo");
    setTimeout(callback, 200);
  }

  addEventListener("pageshow", function () {
    document.documentElement.classList.remove("saindo");
  });

  if (!PREVIEW) {
    document.addEventListener("click", function (event) {
      var anchor = event.target.closest && event.target.closest("a[href]");
      if (!anchor || anchor.target || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.button) return;
      var href = anchor.getAttribute("href");
      if (!href || href.charAt(0) === "#" || /^(mailto|tel|javascript):/.test(href)) return;
      var url = new URL(anchor.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.hash)) return;
      event.preventDefault();
      leave(function () { location.href = url.href; });
    });
  }

  if (PREVIEW) {
    document.addEventListener("click", function (event) {
      var anchor = event.target.closest && event.target.closest('a[href^="/"]');
      if (anchor && !anchor.target && !event.defaultPrevented) {
        event.preventDefault();
        go(anchor.getAttribute("href"));
      }
    });
  }

  (function () {
    var match = /[#&]como=([a-f0-9]{64})/.exec(location.hash);
    if (!match) return;
    try { sessionStorage.setItem("cap-como", match[1]); } catch (err) {}
    history.replaceState(null, "", location.pathname + location.search);
  })();

  function asUser() {
    try { return sessionStorage.getItem("cap-como") || ""; } catch (err) { return ""; }
  }

  function tok() {
    var impersonated = asUser();
    if (impersonated) return impersonated;
    try { return localStorage.getItem(TOKEN_KEY) || ""; } catch (err) { return ""; }
  }

  function setTok(value) {
    if (asUser() && !value) {
      try { sessionStorage.removeItem("cap-como"); } catch (err) {}
      return;
    }
    try {
      value ? localStorage.setItem(TOKEN_KEY, value) : localStorage.removeItem(TOKEN_KEY);
    } catch (err) {}
  }

  function getAccess() {
    try { return localStorage.getItem("cap-acesso") || ""; } catch (err) { return ""; }
  }

  var gateOpen = false;

  function gate() {
    if (gateOpen || /\/(login|privacy|support)(\.html)?$/.test(location.pathname)) return;
    gateOpen = true;
    var input = el("input", {
      type: "text",
      id: "pt-cod",
      maxlength: 16,
      placeholder: "CAPI-XXXX-XXXX",
      autocomplete: "off",
      "aria-label": "Código de acesso",
      spellcheck: "false"
    });
    input.oninput = function () {
      var clean = input.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (clean.indexOf("CAPI") === 0) clean = clean.slice(4);
      clean = clean.slice(0, 8);
      input.value = clean ? "CAPI-" + clean.slice(0, 4) + (clean.length > 4 ? "-" + clean.slice(4) : "") : "";
    };
    var errorEl = el("p", { className: "erro", role: "alert" });
    var submitBtn = el("button", { type: "submit", className: "btn", text: "Entrar com código" });
    var form = el("form", { className: "pt-form" }, [input, submitBtn]);
    var box = el("div", { className: "pt-caixa vidro" }, [
      el("span", { className: "pt-selo", text: "Early access" }),
      el("h1", { text: "A CapiArte está abrindo aos poucos" }),
      el("p", { className: "sub", text: "As primeiras artistas estão montando seus perfis. Se você recebeu um código de acesso, digite aqui." }),
      el("ul", { className: "pt-mimos", "aria-label": "O que tem na CapiArte" },
        ["🎨 Perfil com a sua cara", "📦 Pedidos organizados", "🏅 Medalhas e ranking", "🤝 Trocas de arte"].map(function (label, index) {
          return el("li", { text: label, style: "--i:" + index });
        })
      ),
      form,
      errorEl,
      el("p", { className: "pequeno", style: "margin-top:18px" }, [
        "Já tem perfil? ",
        el("a", { href: "/login", text: "Entrar com e-mail e senha" }),
        "."
      ]),
      el("p", { className: "pequeno" }, [
        "Quer um código? Fale com a gente: siga ",
        el("a", { href: "https://www.instagram.com/capiarte.com.br/", target: "_blank", rel: "noopener", text: "@capiarte.com.br" }),
        " no Instagram."
      ])
    ]);
    var sky = el("div", { className: "pt-ceu", "aria-hidden": "true" });
    var overlay = el("div", { className: "portao", role: "dialog", "aria-modal": "true", "aria-label": "Acesso antecipado" }, [sky, box]);
    if (!reducedMotion0) {
      for (var k = 0; k < 22; k++) {
        overlay.insertBefore(el("i", {
          className: "pt-estrela",
          "aria-hidden": "true",
          style: "left:" + Math.random() * 100 + "%;top:" + (8 + Math.random() * 88) + "%;--t:" + (6 + Math.random() * 10) + "px;--d:" + (4 + Math.random() * 4) + "s;--a:" + Math.random() * 6 + "s"
        }), box);
      }
    }
    form.onsubmit = function (event) {
      event.preventDefault();
      errorEl.textContent = "";
      submitBtn.disabled = true;
      api("/api/acesso", { body: { codigo: input.value } }).then(function (data) {
        try {
          localStorage.setItem("cap-acesso", data.acesso);
          localStorage.setItem("cap-convite", data.codigo);
          localStorage.setItem("cap-entrou", "1");
        } catch (err) {}
        box.textContent = "";
        confetti();
        var check = el("div", { className: "pt-ok", "aria-hidden": "true" });
        check.innerHTML = '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
        box.appendChild(check);
        box.appendChild(el("span", { className: "pt-selo", text: "Código aceito" }));
        box.appendChild(el("h1", { text: "Bem-vinda(o) à CapiArte!" }));
        box.appendChild(el("p", { className: "sub", text: "Seu código " + data.codigo + " cria um perfil de artista. Ele fica guardado neste navegador até você usar." }));
        box.appendChild(el("div", { style: "display:flex;gap:10px;flex-wrap:wrap;justify-content:center" }, [
          el("a", { className: "btn", href: "/login?criar=1", text: "Criar meu perfil agora" }),
          el("button", { type: "button", className: "btn vidrado", text: "Só explorar", onclick: function () { location.reload(); } })
        ]));
      }).catch(function (err) {
        errorEl.textContent = err.message;
        submitBtn.disabled = false;
        box.classList.remove("treme");
        void box.offsetWidth;
        box.classList.add("treme");
        input.select();
      });
    };
    document.body.appendChild(overlay);
    document.documentElement.classList.add("travado");
    setTimeout(function () { input.focus(); }, 300);
  }

  function confetti() {
    if (reducedMotion0) return;
    var container = el("div", { className: "festa", "aria-hidden": "true" });
    var colors = ["#F6D77A", "#E3B341", "#1E7A57", "#2A9A6E", "#F5F3EC", "#ff8fb8"];
    for (var i = 0; i < 70; i++) {
      container.appendChild(el("i", {
        style: "left:" + Math.random() * 100 + "%;background:" + colors[i % colors.length] + ";animation-delay:" + Math.random() * 0.6 + "s;animation-duration:" + (1.4 + Math.random()) + "s"
      }));
    }
    document.body.appendChild(container);
    setTimeout(function () { container.remove(); }, 3400);
  }

  function checkAccess() {
    if (/\/(login|privacy|support)(\.html)?$/.test(location.pathname)) return;
    api("/api/acesso").then(function (data) {
      if (!data.ok) gate();
    }).catch(function () {});
  }

  function openAdmin(apiRoute, options) {
    if (PREVIEW) {
      toast("Na prévia a central não abre. No site publicado, este botão abre a administração.");
      return;
    }
    var win = window.open("about:blank", "_blank");
    api(apiRoute, options).then(function (data) {
      var url = "https://capiarteiros.commissionss.workers.dev/#adm=" + data.adm;
      if (win) win.location = url;
      else location.href = url;
    }).catch(function (err) {
      if (win) win.close();
      toast(err.message);
    });
  }

  function cli() {
    try { return localStorage.getItem("cap-cli") || ""; } catch (err) { return ""; }
  }

  function setCli(value) {
    try {
      value ? localStorage.setItem("cap-cli", value) : localStorage.removeItem("cap-cli");
    } catch (err) {}
  }

  function api(path, options) {
    options = options || {};
    var headers = options.headers || {};

    function applyHeaders() {
      if (tok() && options.cli !== "so") headers.Authorization = "Bearer " + tok();
      if (options.cli !== false && cli()) headers["X-Cliente"] = cli();
      var access = getAccess();
      if (access) headers["X-Acesso"] = access;
    }

    var init = {
      method: options.method || (options.body ? "POST" : "GET"),
      headers: headers
    };
    if (options.body instanceof Blob || options.body instanceof ArrayBuffer) {
      init.body = options.body;
    } else if (options.body) {
      init.body = JSON.stringify(options.body);
      headers["Content-Type"] = "application/json";
    }

    return READY.then(function () {
      applyHeaders();
      return (window.CAP_FETCH || fetch)(API + path, init);
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (json) {
        if (res.status === 401 && options.auth) setTok("");
        if (res.status === 401 && options.cli) setCli("");
        if (res.status === 423) gate();
        if (!res.ok) {
          var err = new Error(json.erro || "Não foi possível concluir. Tente de novo.");
          err.status = res.status;
          throw err;
        }
        return json;
      });
    }, function () {
      throw new Error("Sem conexão com a CapiArte. Confira sua internet.");
    });
  }

  function sheetPhoto(cid, fid, slotIndex, version) {
    return (PREVIEW ? "cap-img:" : API) + "/api/fichaimg/" + cid + "/" + fid + "/" + slotIndex + (version ? "?v=" + version : "");
  }

  function clientPhoto(id, version) {
    return (PREVIEW ? "cap-img:" : API) + "/api/clientefoto/" + id + (version ? "?v=" + version : "");
  }

  function img(slug, name, version) {
    return (PREVIEW ? "cap-img:" : API) + "/api/img/" + slug + "/" + name + (version ? "?v=" + version : "");
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var key in attrs) {
        if (key === "text") node.textContent = attrs[key];
        else if (key === "className") node.className = attrs[key];
        else if (key.slice(0, 2) === "on") node.addEventListener(key.slice(2), attrs[key]);
        else if (attrs[key] !== null && attrs[key] !== undefined && attrs[key] !== false) node.setAttribute(key, attrs[key]);
      }
    }
    (children || []).forEach(function (child) {
      if (child) node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function toast(message) {
    var toastEl = document.querySelector(".toast");
    if (!toastEl) {
      toastEl = el("div", { className: "toast", role: "status", "aria-live": "polite" });
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("on");
    clearTimeout(toastEl._timer);
    toastEl._timer = setTimeout(function () { toastEl.classList.remove("on"); }, 3200);
  }

  function when(timestamp) {
    var diffSec = (Date.now() - timestamp) / 1000;
    if (diffSec < 60) return "agora";
    if (diffSec < 3600) return Math.floor(diffSec / 60) + " min atrás";
    if (diffSec < 86400) return Math.floor(diffSec / 3600) + " h atrás";
    if (diffSec < 86400 * 30) return Math.floor(diffSec / 86400) + " dia(s) atrás";
    return new Date(timestamp).toLocaleDateString("pt-BR");
  }

  function brl(amount) {
    return "R$ " + Math.ceil(amount).toLocaleString("pt-BR") + approxCurrency(Math.ceil(amount));
  }

  function brl2(amount) {
    return "R$ " + Number(amount).toLocaleString("pt-BR", { minimumFractionDigits: amount % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }

  function currency() {
    try { return localStorage.getItem("cap-moeda") || "BRL"; } catch (err) { return "BRL"; }
  }

  function approxCurrency(amount) {
    var cur = currency();
    if (cur === "BRL" || !amount) return "";
    var rates = null;
    try { rates = JSON.parse(localStorage.getItem("cap-cambio") || "null"); } catch (err) {}
    if (!rates || !rates[cur]) return "";
    return " (≈ " + (cur === "USD" ? "US$ " : "€ ") + Math.ceil(amount * rates[cur]) + ")";
  }

  var swRegistration = null;

  function getServiceWorker() {
    if (!("serviceWorker" in navigator)) return Promise.reject(new Error("Seu navegador não aceita notificações."));
    if (swRegistration) return Promise.resolve(swRegistration);
    return navigator.serviceWorker.register("/sw.js").then(function (reg) {
      swRegistration = reg;
      return navigator.serviceWorker.ready;
    });
  }

  function base64ToUint8(str) {
    var pad = "=".repeat((4 - str.length % 4) % 4);
    var raw = atob((str + pad).replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(raw, function (ch) { return ch.charCodeAt(0); });
  }

  function pushSupported() {
    return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  }

  function subscribe() {
    if (!pushSupported()) {
      return Promise.reject(new Error("Neste aparelho, instale a CapiArte na tela inicial para receber notificações."));
    }
    return Notification.requestPermission().then(function (perm) {
      if (perm !== "granted") {
        throw new Error("As notificações ficaram bloqueadas. Libere nas configurações do navegador.");
      }
      return Promise.all([getServiceWorker(), api("/api/push/chave")]);
    }).then(function (results) {
      if (!results[1].chave) {
        throw new Error("As notificações ainda estão sendo configuradas. Tente mais tarde.");
      }
      return results[0].pushManager.getSubscription().then(function (sub) {
        return sub || results[0].pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: base64ToUint8(results[1].chave)
        });
      });
    }).then(function (sub) { return sub.toJSON(); });
  }

  function follow(slug) {
    return subscribe().then(function (sub) {
      return api("/api/push/seguir", { body: { slug: slug, sub: sub } }).then(function (data) {
        try { localStorage.setItem("cap-seg-" + slug, "1"); } catch (err) {}
        return data;
      });
    });
  }

  function unfollow(slug) {
    return getServiceWorker().then(function (reg) {
      return reg.pushManager.getSubscription();
    }).then(function (sub) {
      try { localStorage.removeItem("cap-seg-" + slug); } catch (err) {}
      if (sub) return api("/api/push/deixar", { body: { slug: slug, endpoint: sub.endpoint } });
    });
  }

  function isFollowing(slug) {
    try {
      return localStorage.getItem("cap-seg-" + slug) === "1" && Notification.permission === "granted";
    } catch (err) {
      return false;
    }
  }

  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function background() {
    if (!document.querySelector(".fundo")) {
      var bg = el("div", { className: "fundo", "aria-hidden": "true" }, [
        el("i", { className: "aurora a1" }),
        el("i", { className: "aurora a2" }),
        el("i", { className: "aurora a3" })
      ]);
      document.body.prepend(bg);
    }
    var canvas = el("canvas", { className: "estrelas", "aria-hidden": "true" });
    document.body.prepend(canvas);
    var ctx = canvas.getContext("2d"), width, height, dpr, stars = [], shooting = [];

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.width = innerWidth * dpr;
      height = canvas.height = innerHeight * dpr;
      canvas.style.width = innerWidth + "px";
      canvas.style.height = innerHeight + "px";
      var count = Math.round(innerWidth * innerHeight / 5200);
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: (Math.random() * 1.3 + 0.3) * dpr,
          phase: Math.random() * 6.28,
          speed: 0.4 + Math.random() * 1.4,
          gold: Math.random() < 0.12
        });
      }
    }

    resize();
    addEventListener("resize", resize);
    var scrollOffset = 0;
    addEventListener("scroll", function () { scrollOffset = scrollY; }, { passive: true });

    function spawnShootingStar() {
      if (Math.random() < 0.004 && shooting.length < 2) {
        shooting.push({
          x: Math.random() * width * 0.8,
          y: Math.random() * height * 0.4,
          vx: (6 + Math.random() * 4) * dpr,
          vy: (2 + Math.random() * 2) * dpr,
          life: 1
        });
      }
    }

    function frame(time) {
      ctx.clearRect(0, 0, width, height);
      for (var i = 0; i < stars.length; i++) {
        var star = stars[i];
        var alpha = 0.35 + 0.65 * Math.abs(Math.sin(star.phase + time / 1000 * star.speed));
        var y = (star.y - scrollOffset * dpr * 0.08 * star.speed) % height;
        if (y < 0) y += height;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = star.gold ? "#F6D77A" : "#F5F3EC";
        ctx.beginPath();
        ctx.arc(star.x, y, star.r, 0, 6.283);
        ctx.fill();
      }
      spawnShootingStar();
      for (var j = shooting.length - 1; j >= 0; j--) {
        var meteor = shooting[j];
        meteor.x += meteor.vx;
        meteor.y += meteor.vy;
        meteor.life -= 0.012;
        var grad = ctx.createLinearGradient(meteor.x, meteor.y, meteor.x - meteor.vx * 14, meteor.y - meteor.vy * 14);
        grad.addColorStop(0, "rgba(246,215,122," + meteor.life + ")");
        grad.addColorStop(1, "rgba(246,215,122,0)");
        ctx.globalAlpha = 1;
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2 * dpr;
        ctx.beginPath();
        ctx.moveTo(meteor.x, meteor.y);
        ctx.lineTo(meteor.x - meteor.vx * 14, meteor.y - meteor.vy * 14);
        ctx.stroke();
        if (meteor.life <= 0) shooting.splice(j, 1);
      }
      ctx.globalAlpha = 1;
      if (!calm) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  function reflections(root) {
    (root || document).querySelectorAll(".vidro").forEach(function (card) {
      if (card._hasReflect) return;
      card._hasReflect = 1;
      card.addEventListener("pointermove", function (event) {
        var rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", event.clientX - rect.left + "px");
        card.style.setProperty("--my", event.clientY - rect.top + "px");
      });
    });
  }

  var observer = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("on");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 })
    : null;

  function reveal(root) {
    (root || document).querySelectorAll(".rv:not(.on)").forEach(function (node) {
      observer ? observer.observe(node) : node.classList.add("on");
    });
  }

  function countUp(node, target) {
    if (calm) {
      node.textContent = target;
      return;
    }
    var start = null;
    function step(time) {
      if (!start) start = time;
      var progress = Math.min(1, (time - start) / 1200);
      node.textContent = Math.round(target * (1 - Math.pow(1 - progress, 3)));
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function clickSplashes() {
    if (calm) return;
    document.addEventListener("pointerdown", function (event) {
      if (event.pointerType !== "mouse") return;
      for (var i = 0; i < 6; i++) {
        var drop = document.createElement("i");
        drop.className = "respingo";
        drop.setAttribute("aria-hidden", "true");
        var angle = Math.random() * 6.283;
        var dist = 14 + Math.random() * 18;
        drop.style.left = event.clientX + "px";
        drop.style.top = event.clientY + "px";
        drop.style.setProperty("--dx", Math.cos(angle) * dist + "px");
        drop.style.setProperty("--dy", Math.sin(angle) * dist + "px");
        if (i % 2) drop.style.background = "#2A9A6E";
        document.body.appendChild(drop);
        setTimeout(function (elToRemove) {
          return function () { elToRemove.remove(); };
        }(drop), 600);
      }
    });
  }

  function splash() {
    if (document.querySelector(".splash")) return;
    var overlay = el("div", { className: "splash", "aria-hidden": "true" });
    document.body.appendChild(overlay);
    var start = Date.now(), seen = false;
    try {
      seen = sessionStorage.getItem("cap-splash") === "1";
      sessionStorage.setItem("cap-splash", "1");
    } catch (err) {}
    var minDelay = seen ? 250 : 900;

    function done() {
      setTimeout(function () {
        document.documentElement.classList.add("pronto");
        setTimeout(function () { overlay.remove(); }, 700);
      }, Math.max(0, minDelay - (Date.now() - start)));
    }

    var loaded = new Promise(function (resolve) {
      if (document.readyState === "complete") resolve();
      else addEventListener("load", resolve);
    });
    Promise.all([loaded, READY]).then(done, done);
    setTimeout(done, 4000);
  }

  function tiltCards() {
    if (calm || !matchMedia("(hover:hover)").matches) return;
    document.addEventListener("pointermove", function (event) {
      var card = event.target.closest && event.target.closest(".obra,.produto,.ficha,.troca-card,.oc-card");
      document.querySelectorAll(".inclina").forEach(function (node) {
        if (node !== card) {
          node.style.transform = "";
          node.classList.remove("inclina");
        }
      });
      if (!card) return;
      var rect = card.getBoundingClientRect();
      var x = (event.clientX - rect.left) / rect.width - 0.5;
      var y = (event.clientY - rect.top) / rect.height - 0.5;
      card.classList.add("inclina");
      card.style.transform = "perspective(700px) rotateX(" + (-y * 7).toFixed(2) + "deg) rotateY(" + (x * 9).toFixed(2) + "deg) translateY(-3px)";
    });
  }

  function constructionNotice() {
    var seen = false;
    try { seen = sessionStorage.getItem("cap-aviso-obra") === "1"; } catch (err) {}
    if (seen) return;
    setTimeout(function () {
      var closeBtn = el("button", { type: "button", className: "btn peq", text: "Entendi" });
      var banner = el("div", { className: "aviso-obra", role: "status" }, [
        el("span", { className: "capi", "aria-hidden": "true" }),
        el("div", null, [
          el("b", { text: "Site em construção" }),
          el("p", { text: "A CapiArte está em early access e está sujeita a alterações. Algumas coisas podem mudar enquanto a gente arruma a casa." }),
          el("p", { className: "muda" }, [
            "Em até 15 dias o endereço muda para ",
            el("b", { text: "capiarte.com.br" }),
            ". Siga ",
            el("a", { href: "https://www.instagram.com/capiarte.com.br/", target: "_blank", rel: "noopener", text: "@capiarte.com.br" }),
            " pra acompanhar."
          ]),
          closeBtn
        ])
      ]);
      closeBtn.onclick = function () {
        try { sessionStorage.setItem("cap-aviso-obra", "1"); } catch (err) {}
        banner.classList.add("sai");
        setTimeout(function () { banner.remove(); }, 400);
      };
      document.body.appendChild(banner);
    }, 1600);
  }

  function init() {
    checkAccess();
    splash();
    constructionNotice();
    tiltCards();
    clickSplashes();
    background();
    reflections();
    reveal();
    if (!PREVIEW && "serviceWorker" in navigator) getServiceWorker().catch(function () {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  return {
    API: API,
    api: api,
    route: route,
    go: go,
    PREVIEW: PREVIEW,
    img: img,
    tok: tok,
    setTok: setTok,
    gate: gate,
    openAdmin: openAdmin,
    cli: cli,
    setCli: setCli,
    clientPhoto: clientPhoto,
    sheetPhoto: sheetPhoto,
    el: el,
    toast: toast,
    when: when,
    brl: brl,
    brl2: brl2,
    currency: currency,
    follow: follow,
    unfollow: unfollow,
    isFollowing: isFollowing,
    subscribe: subscribe,
    pushSupported: pushSupported,
    reflections: reflections,
    reveal: reveal,
    countUp: countUp,
    calm: calm,
    confetti: confetti,
    asUser: asUser
  };
}();

(function () {
  var loader = document.getElementById("carga");
  if (!loader) return;
  function dismiss() {
    loader.classList.add("some");
    setTimeout(function () { loader.remove(); }, 500);
  }
  if (document.readyState === "complete") dismiss();
  else {
    addEventListener("load", dismiss);
    setTimeout(dismiss, 5000);
  }
})();
