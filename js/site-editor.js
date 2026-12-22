(function () {
  var CACHE_KEY = "cap-edicoes", ADMIN_KEY = "cap-adm";
  var edits = { textos: {}, imgs: {}, links: {}, cores: {}, v: 0 };
  var originals = new WeakMap();
  var isEditing = false, adminToken = "";

  function storage(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (err) {
      return null;
    }
  }

  try {
    var cached = JSON.parse(storage(CACHE_KEY) || "null");
    if (cached && cached.textos) edits = cached;
  } catch (err) {}

  function isEditorUi(node) {
    var element = node.nodeType === 1 ? node : node.parentNode;
    return !!(element && element.closest && element.closest(".ed-ui"));
  }

  function replaceText(node) {
    if (isEditorUi(node)) return;
    var orig = originals.get(node);
    var current = node.nodeValue;
    var key = (orig !== undefined ? orig : current).trim();
    if (!key) return;
    if (edits.textos[key] !== undefined) {
      var replacement = edits.textos[key];
      if (orig === undefined) originals.set(node, current);
      var base = orig !== undefined ? orig : current;
      var updated = base.replace(key, replacement);
      if (node.nodeValue !== updated) {
        node._editorChanged = 1;
        node.nodeValue = updated;
      }
    } else if (orig !== undefined && node.nodeValue !== orig) {
      node._editorChanged = 1;
      node.nodeValue = orig;
      originals.delete(node);
    }
  }

  function replaceElement(element) {
    if (element.closest && element.closest(".ed-ui")) return;
    if (element.tagName === "IMG") {
      var origSrc = element.getAttribute("data-ed-src") || element.getAttribute("src") || "";
      if (edits.imgs[origSrc]) {
        if (!element.hasAttribute("data-ed-src")) element.setAttribute("data-ed-src", origSrc);
        if (element.getAttribute("src") !== edits.imgs[origSrc]) element.setAttribute("src", edits.imgs[origSrc]);
        element.removeAttribute("srcset");
      } else if (element.hasAttribute("data-ed-src")) {
        element.setAttribute("src", origSrc);
        element.removeAttribute("data-ed-src");
      }
    }
    if (element.tagName === "A") {
      var origHref = element.getAttribute("data-ed-href") || element.getAttribute("href") || "";
      if (edits.links[origHref]) {
        if (!element.hasAttribute("data-ed-href")) element.setAttribute("data-ed-href", origHref);
        element.setAttribute("href", edits.links[origHref]);
      } else if (element.hasAttribute("data-ed-href")) {
        element.setAttribute("href", origHref);
        element.removeAttribute("data-ed-href");
      }
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      replaceText(root);
      return;
    }
    if (root.nodeType !== 1) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var parent = node.parentNode;
        return parent && /^(SCRIPT|STYLE|TEXTAREA|NOSCRIPT)$/.test(parent.nodeName)
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT;
      }
    });
    var node, nodes = [];
    while ((node = walker.nextNode())) nodes.push(node);
    nodes.forEach(replaceText);
    replaceElement(root);
    root.querySelectorAll("img,a[href]").forEach(replaceElement);
  }

  var styleEl = null;

  function applyStyles() {
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "ed-estilo";
      document.head.appendChild(styleEl);
    }
    var css = "";
    var colorKeys = Object.keys(edits.cores || {});
    if (colorKeys.length) {
      css += ":root{" + colorKeys.map(function (k) { return k + ":" + edits.cores[k]; }).join(";") + "}\n";
    }
    Object.keys(edits.imgs || {}).forEach(function (key) {
      if (key.indexOf("bg:") === 0) {
        css += key.slice(3) + '{background-image:url("' + edits.imgs[key].replace(/"/g, "") + '")!important}\n';
      }
    });
    styleEl.textContent = css;
  }

  function applyAll() {
    applyStyles();
    if (document.body) walk(document.body);
  }

  var observer = new MutationObserver(function (mutations) {
    mutations.forEach(function (mutation) {
      if (mutation.type === "characterData") {
        if (mutation.target._editorChanged) {
          mutation.target._editorChanged = 0;
          return;
        }
        originals.delete(mutation.target);
        replaceText(mutation.target);
        return;
      }
      if (mutation.type === "attributes") {
        replaceElement(mutation.target);
        return;
      }
      mutation.addedNodes.forEach(walk);
    });
  });

  function init() {
    applyAll();
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    CAP.api("/api/edicoes").then(function (res) {
      if (res && res.v !== edits.v) {
        edits = res;
        storage(CACHE_KEY, JSON.stringify(res));
        applyAll();
      }
    }).catch(function () {});
    initEditMode();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  function adminApi(path, options) {
    options = options || {};
    var headers = { "X-Chave": adminToken };
    if (options.body && !(options.body instanceof Blob)) {
      headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(options.body);
    }
    if (options.type) headers["Content-Type"] = options.type;
    return (window.CAP_FETCH || fetch)(CAP.API + path, {
      method: options.method || "GET",
      headers: headers,
      body: options.body
    }).then(function (res) {
      return res.json().catch(function () { return {}; }).then(function (json) {
        if (!res.ok) {
          var err = new Error(json.erro || "Não deu certo (" + res.status + ").");
          err.status = res.status;
          throw err;
        }
        return json;
      });
    });
  }

  function save(patch) {
    return adminApi("/api/admin/edicoes", { method: "POST", body: patch }).then(function (res) {
      edits = res;
      storage(CACHE_KEY, JSON.stringify(res));
      applyAll();
      CAP.toast("Salvo ✓ já aparece pra todo mundo");
      return res;
    }).catch(function (err) {
      CAP.toast(err.message);
      if (err.status === 403) exitEditor();
      throw err;
    });
  }

  function el(tag, attrs, children) {
    return CAP.el(tag, attrs, children);
  }

  function initEditMode() {
    var match = /[#&]editar=([^&]+)/.exec(location.hash);
    if (match) {
      storage(ADMIN_KEY, decodeURIComponent(match[1]));
      history.replaceState(null, "", location.pathname + location.search);
    }
    adminToken = storage(ADMIN_KEY) || "";
    if (!adminToken || (CAP.PREVIEW && !window.CAP_EDITOR_PREVIA)) return;
    adminApi("/api/admin/edicoes").then(function (res) {
      edits = res;
      applyAll();
      renderToolbar();
    }).catch(function (err) {
      if (err.status === 403) storage(ADMIN_KEY, null);
    });
  }

  function exitEditor() {
    storage(ADMIN_KEY, null);
    disableEditMode();
    var bar = document.querySelector(".ed-barra");
    if (bar) bar.remove();
    closePopup();
  }

  var toolbarEl, toggleBtn;

  function renderToolbar() {
    if (document.querySelector(".ed-barra")) return;
    toggleBtn = el("button", {
      type: "button",
      className: "ed-bt ed-liga",
      text: "✏️ Editar esta página",
      onclick: function () { isEditing ? disableEditMode() : enableEditMode(); }
    });
    toolbarEl = el("div", { className: "ed-ui ed-barra", role: "toolbar", "aria-label": "Editor do site" }, [
      el("b", { text: "Administração" }),
      toggleBtn,
      el("button", { type: "button", className: "ed-bt", text: "🎨 Cores", onclick: openColorPopup }),
      el("button", { type: "button", className: "ed-bt", text: "🗂 Tudo que mudei", onclick: openChangesPopup }),
      CAP.gate ? el("button", {
        type: "button",
        className: "ed-bt",
        text: "🔒 Ver portão",
        onclick: function () { try { CAP.gate(true); } catch (err) {} }
      }) : null,
      el("button", {
        type: "button",
        className: "ed-bt ed-x",
        text: "Sair do editor",
        onclick: function () { exitEditor(); }
      })
    ]);
    document.body.appendChild(toolbarEl);
  }

  function enableEditMode() {
    isEditing = true;
    document.documentElement.classList.add("ed-ligado");
    toggleBtn.textContent = "✅ Terminar edição";
    document.addEventListener("click", handleClick, true);
    document.addEventListener("mouseover", handleHover, true);
    document.addEventListener("submit", blockSubmit, true);
    CAP.toast("Clique em qualquer texto, imagem ou link para trocar.");
  }

  function disableEditMode() {
    isEditing = false;
    document.documentElement.classList.remove("ed-ligado");
    if (toggleBtn) toggleBtn.textContent = "✏️ Editar esta página";
    document.removeEventListener("click", handleClick, true);
    document.removeEventListener("mouseover", handleHover, true);
    document.removeEventListener("submit", blockSubmit, true);
    var hovered = document.querySelector(".ed-alvo");
    if (hovered) hovered.classList.remove("ed-alvo");
  }

  function blockSubmit(event) {
    if (!isEditorUi(event.target)) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  function handleHover(event) {
    if (isEditorUi(event.target)) return;
    var hovered = document.querySelector(".ed-alvo");
    if (hovered) hovered.classList.remove("ed-alvo");
    event.target.classList.add("ed-alvo");
  }

  function textNodeAtPoint(x, y) {
    var range = null;
    if (document.caretRangeFromPoint) range = document.caretRangeFromPoint(x, y);
    else if (document.caretPositionFromPoint) {
      var pos = document.caretPositionFromPoint(x, y);
      if (pos) range = { startContainer: pos.offsetNode };
    }
    var node = range && range.startContainer;
    return node && node.nodeType === 3 && node.nodeValue.trim() ? node : null;
  }

  function backgroundOf(element) {
    for (var i = 0; element && i < 3; i++, element = element.parentElement) {
      var bg = getComputedStyle(element).backgroundImage;
      if (bg && /url\(/.test(bg) && element.classList.length) {
        return {
          el: element,
          sel: "." + Array.prototype.join.call(element.classList, ".").replace(/\.ed-alvo/g, "")
        };
      }
    }
    return null;
  }

  function handleClick(event) {
    if (isEditorUi(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    var target = event.target;
    if (target.tagName === "IMG") return openImagePopup(target, event);
    var textNode = textNodeAtPoint(event.clientX, event.clientY);
    if (textNode && target.contains(textNode)) return openTextPopup(textNode, event);
    var bgTarget = backgroundOf(target);
    if (bgTarget) return openBackgroundPopup(bgTarget, event);
    if (textNode) return openTextPopup(textNode, event);
    CAP.toast("Aqui não tem texto nem imagem. Clique bem em cima das letras.");
  }

  var popupEl = null;

  function closePopup() {
    if (popupEl) {
      popupEl.remove();
      popupEl = null;
    }
  }

  function openPopup(title, children, event) {
    closePopup();
    popupEl = el("div", { className: "ed-ui ed-pop", role: "dialog", "aria-label": title }, [
      el("div", { className: "ed-topo" }, [
        el("b", { text: title }),
        el("button", { type: "button", className: "ed-fecha", "aria-label": "Fechar", text: "×", onclick: closePopup })
      ])
    ].concat(children));
    document.body.appendChild(popupEl);
    var w = popupEl.offsetWidth, h = popupEl.offsetHeight;
    var x = event ? event.clientX : innerWidth / 2;
    var y = event ? event.clientY : innerHeight / 3;
    popupEl.style.left = Math.max(10, Math.min(innerWidth - w - 10, x - w / 2)) + "px";
    popupEl.style.top = Math.max(70, Math.min(innerHeight - h - 10, y + 14)) + "px";
    var focusTarget = popupEl.querySelector("textarea,input");
    if (focusTarget) setTimeout(function () { focusTarget.focus(); }, 30);
    return popupEl;
  }

  function openTextPopup(textNode, event) {
    var orig = (originals.get(textNode) !== undefined ? originals.get(textNode) : textNode.nodeValue).trim();
    var textarea = el("textarea", { className: "ed-campo", rows: Math.min(8, Math.max(2, Math.ceil(orig.length / 38))) });
    textarea.value = edits.textos[orig] !== undefined ? edits.textos[orig] : orig;
    var anchor = textNode.parentNode && textNode.parentNode.closest ? textNode.parentNode.closest("a[href]") : null;
    var linkInput = null;
    var origHref = "";
    var children = [
      textarea,
      el("p", { className: "ed-dica", text: "Muda esse texto em todas as páginas onde ele aparece igualzinho." })
    ];
    if (anchor) {
      origHref = anchor.getAttribute("data-ed-href") || anchor.getAttribute("href");
      linkInput = el("input", { className: "ed-campo", type: "url", placeholder: "https://..." });
      linkInput.value = edits.links[origHref] || origHref;
      children.push(el("label", { className: "ed-rot", text: "Link (para onde leva)" }), linkInput);
    }
    var actions = el("div", { className: "ed-acoes" }, [
      el("button", {
        type: "button",
        className: "ed-bt ed-ok",
        text: "Salvar",
        onclick: function () {
          var patch = { textos: {} };
          var trimmed = textarea.value.trim();
          patch.textos[orig] = trimmed === orig ? null : textarea.value;
          if (linkInput) {
            patch.links = {};
            var hrefVal = linkInput.value.trim();
            patch.links[origHref] = hrefVal && hrefVal !== origHref ? hrefVal : null;
          }
          save(patch).then(closePopup);
        }
      }),
      edits.textos[orig] !== undefined || (anchor && edits.links[origHref])
        ? el("button", {
            type: "button",
            className: "ed-bt",
            text: "Voltar ao original",
            onclick: function () {
              var patch = { textos: {} };
              patch.textos[orig] = null;
              if (anchor) {
                patch.links = {};
                patch.links[origHref] = null;
              }
              save(patch).then(closePopup);
            }
          })
        : null
    ]);
    children.push(actions);
    openPopup("Editar texto", children, event);
    textarea.addEventListener("keydown", function (keyEvent) {
      if (keyEvent.key === "Enter" && (keyEvent.ctrlKey || keyEvent.metaKey)) actions.firstChild.click();
      if (keyEvent.key === "Escape") closePopup();
    });
  }

  function uploadImage(file) {
    if (!file) return Promise.reject(new Error("Escolha uma imagem."));
    if (file.size > 20 * 1024 * 1024) return Promise.reject(new Error("Imagem grande demais (máx. 20 MB)."));
    return adminApi("/api/admin/edicoes/img", { method: "POST", body: file, type: file.type });
  }

  function openGenericImagePopup(key, currentSrc, event, title) {
    var preview = el("img", { className: "ed-prev", alt: "" });
    preview.src = currentSrc;
    var input = el("input", {
      type: "file",
      accept: "image/png,image/jpeg,image/webp,image/gif,image/svg+xml",
      className: "ed-arq"
    });
    var status = el("p", { className: "ed-dica", text: "A imagem entra do jeitinho que você enviar." });
    input.onchange = function () {
      var file = input.files[0];
      status.textContent = "Enviando...";
      uploadImage(file).then(function (res) {
        var patch = { imgs: {} };
        patch.imgs[key] = res.url;
        return save(patch);
      }).then(closePopup).catch(function (err) {
        status.textContent = err.message;
      });
    };
    openPopup(title, [
      preview,
      input,
      status,
      edits.imgs[key] ? el("div", { className: "ed-acoes" }, [
        el("button", {
          type: "button",
          className: "ed-bt",
          text: "Voltar à original",
          onclick: function () {
            var patch = { imgs: {} };
            patch.imgs[key] = null;
            save(patch).then(closePopup);
          }
        })
      ]) : null
    ], event);
  }

  function openImagePopup(imgEl, event) {
    var key = imgEl.getAttribute("data-ed-src") || imgEl.getAttribute("src") || "";
    if (!key || /^(data|blob):/.test(key)) {
      return CAP.toast('Essa imagem é de uma artista. Para trocar, use "Editar perfil" na central.');
    }
    openGenericImagePopup(key, imgEl.currentSrc || imgEl.src, event, "Trocar imagem");
  }

  function openBackgroundPopup(bgTarget, event) {
    var bg = getComputedStyle(bgTarget.el).backgroundImage;
    var url = (/url\("?([^")]+)"?\)/.exec(bg) || [])[1] || "";
    openGenericImagePopup("bg:" + bgTarget.sel, url, event, "Trocar imagem de fundo");
  }

  // Keep original CSS custom property names so backend-saved palettes remain compatible
  var COLOR_VARS = [
    ["--ouro", "Dourado"],
    ["--ouro-2", "Dourado claro"],
    ["--ouro-3", "Dourado escuro"],
    ["--anil", "Azul do fundo"],
    ["--anil-2", "Azul médio"],
    ["--anil-3", "Azul claro"],
    ["--mata", "Verde escuro"],
    ["--mata-2", "Verde médio"],
    ["--mata-3", "Verde claro"],
    ["--branco", "Texto (branco)"]
  ];

  function normalizeHex(value) {
    value = (value || "").trim();
    if (/^#[0-9a-f]{6}$/i.test(value)) return value;
    if (/^#[0-9a-f]{3}$/i.test(value)) return "#" + value[1] + value[1] + value[2] + value[2] + value[3] + value[3];
    return "#000000";
  }

  function openColorPopup(event) {
    var computed = getComputedStyle(document.documentElement);
    var rows = COLOR_VARS.map(function (entry) {
      var input = el("input", { type: "color", className: "ed-cor" });
      input.value = normalizeHex(edits.cores[entry[0]] || computed.getPropertyValue(entry[0]));
      input.oninput = function () { document.documentElement.style.setProperty(entry[0], input.value); };
      input.onchange = function () {
        document.documentElement.style.removeProperty(entry[0]);
        var patch = { cores: {} };
        patch.cores[entry[0]] = input.value;
        save(patch);
      };
      return el("label", { className: "ed-linha" }, [input, el("span", { text: entry[1] })]);
    });
    openPopup("Cores do site", [
      el("div", { className: "ed-cores" }, rows),
      el("div", { className: "ed-acoes" }, [
        el("button", {
          type: "button",
          className: "ed-bt",
          text: "Voltar às cores originais",
          onclick: function () {
            var patch = { cores: {} };
            COLOR_VARS.forEach(function (entry) { patch.cores[entry[0]] = null; });
            save(patch).then(closePopup);
          }
        })
      ])
    ], event && event.clientX ? event : null);
  }

  function openChangesPopup() {
    var items = [];
    [["textos", "Texto"], ["links", "Link"], ["imgs", "Imagem"], ["cores", "Cor"]].forEach(function (group) {
      Object.keys(edits[group[0]] || {}).forEach(function (key) {
        items.push([group[0], group[1], key, edits[group[0]][key]]);
      });
    });
    var listEl = el("div", { className: "ed-lista" }, items.length
      ? items.map(function (item) {
          return el("div", { className: "ed-item" }, [
            el("div", null, [
              el("small", { text: item[1] }),
              el("p", { className: "ed-de", text: item[2].replace(/^bg:/, "fundo ") }),
              el("p", { className: "ed-para", text: "→ " + item[3] })
            ]),
            el("button", {
              type: "button",
              className: "ed-bt",
              text: "Desfazer",
              onclick: function () {
                var patch = {};
                patch[item[0]] = {};
                patch[item[0]][item[2]] = null;
                save(patch).then(function () { openChangesPopup(); });
              }
            })
          ]);
        })
      : [el("p", { className: "ed-dica", text: "Nada mudado ainda." })]);
    openPopup("Tudo que você mudou (" + items.length + ")", [listEl], null);
  }
})();
