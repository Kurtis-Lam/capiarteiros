var EDITOR = function () {
  var el = CAP.el;
  var ASPECT_RATIOS = {
    original: null,
    "1:1": 1,
    "4:5": 4 / 5,
    "3:4": 3 / 4,
    "2:3": 2 / 3,
    "16:9": 16 / 9,
    "3:1": 3
  };
  var SIZES = [
    ["4096", "Grande (4096 px)"],
    ["2560", "Média (2560 px)"],
    ["1600", "Leve (1600 px)"],
    ["0", "Tamanho original"]
  ];

  function loadImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () { resolve({ img: img, url: url }); };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('Não deu para abrir "' + file.name + '". Confira se é PNG, JPG, WEBP ou GIF.'));
      };
      img.src = url;
    });
  }

  function exportImage(img, crop, maxSize) {
    var sw = crop.sw, sh = crop.sh;
    var scale = maxSize && Math.max(sw, sh) > maxSize ? maxSize / Math.max(sw, sh) : 1;
    var canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(sw * scale));
    canvas.height = Math.max(1, Math.round(sh * scale));
    var ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, crop.sx, crop.sy, sw, sh, 0, 0, canvas.width, canvas.height);
    return new Promise(function (resolve) {
      canvas.toBlob(function (blob) {
        if (blob && blob.type === "image/webp") return resolve(blob);
        canvas.toBlob(function (png) { resolve(png); }, "image/png");
      }, "image/webp", 0.92);
    });
  }

  function open(files, options) {
    options = options || {};
    var list = [].slice.call(files);
    var index = 0;
    var applyAll = null;
    var fixedRatio = options.ratio || null;
    var state = { ratio: fixedRatio || "original", size: "4096", zoom: 1, ox: 0, oy: 0 };

    var canvas = el("canvas", { className: "ed-palco", "aria-label": "Prévia do recorte. Arraste para mover." });
    var zoomInput = el("input", { type: "range", min: 1, max: 4, step: 0.01, value: 1, "aria-label": "Zoom" });
    var ratioChips = el("div", { className: "ed-chips", role: "group", "aria-label": "Proporção" });

    if (!fixedRatio) {
      Object.keys(ASPECT_RATIOS).filter(function (k) { return k !== "3:1"; }).forEach(function (k) {
        ratioChips.appendChild(el("button", {
          type: "button",
          "data-p": k,
          text: k === "original" ? "Original" : k,
          onclick: function () {
            state.ratio = k;
            state.zoom = 1;
            state.ox = state.oy = 0;
            zoomInput.value = 1;
            updateRatioButtons();
            draw();
          }
        }));
      });
    }

    var sizeSelect = el("select", { "aria-label": "Tamanho máximo" }, SIZES.map(function (item) {
      return el("option", { value: item[0], text: item[1] });
    }));
    sizeSelect.onchange = function () {
      state.size = sizeSelect.value;
      updateInfo();
    };

    var titleEl = el("h2", { text: "" });
    var detailEl = el("p", { className: "pequeno", text: "" });
    var publishBtn = el("button", { type: "button", className: "btn", text: "Publicar" });
    var publishAllBtn = el("button", { type: "button", className: "btn vidrado", text: "Publicar todas assim" });
    var skipBtn = el("button", { type: "button", className: "btn vidrado", text: "Pular esta" });
    var closeBtn = el("button", { type: "button", className: "ed-x", "aria-label": "Fechar editor", text: "✕" });

    var box = el("div", { className: "ed-caixa vidro" }, [
      closeBtn,
      titleEl,
      el("div", { className: "ed-area" }, [canvas]),
      el("div", { className: "ed-ctrl" }, [
        fixedRatio ? null : el("div", null, [el("label", { text: "Proporção" }), ratioChips]),
        el("div", null, [el("label", { text: "Zoom" }), zoomInput]),
        el("div", null, [el("label", { text: "Tamanho ao publicar" }), sizeSelect])
      ]),
      detailEl,
      el("div", { className: "ed-acoes" }, [skipBtn, list.length > 1 ? publishAllBtn : null, publishBtn])
    ]);

    var backdrop = el("div", { className: "ed-fundo", role: "dialog", "aria-modal": "true", "aria-label": "Editar imagem" }, [box]);
    document.body.appendChild(backdrop);
    CAP.reflections(backdrop);
    document.body.style.overflow = "hidden";

    var current = null, width = 0, height = 0, scale = 1, dpr = Math.min(2, window.devicePixelRatio || 1);

    function getRatio() {
      var ratio = ASPECT_RATIOS[state.ratio];
      return ratio || current.img.naturalWidth / current.img.naturalHeight;
    }

    function updateRatioButtons() {
      ratioChips.querySelectorAll("button").forEach(function (btn) {
        btn.setAttribute("aria-pressed", btn.dataset.p === state.ratio);
      });
    }

    function measure() {
      var ratio = getRatio();
      var maxW = Math.min(640, box.clientWidth - 40);
      var maxH = Math.min(window.innerHeight * 0.5, 520);
      width = maxW;
      height = width / ratio;
      if (height > maxH) {
        height = maxH;
        width = height * ratio;
      }
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      var iw = current.img.naturalWidth, ih = current.img.naturalHeight;
      scale = Math.max(width / iw, height / ih) * state.zoom;
      var maxOx = Math.max(0, (iw * scale - width) / 2);
      var maxOy = Math.max(0, (ih * scale - height) / 2);
      state.ox = Math.max(-maxOx, Math.min(maxOx, state.ox));
      state.oy = Math.max(-maxOy, Math.min(maxOy, state.oy));
    }

    function getCrop() {
      var iw = current.img.naturalWidth, ih = current.img.naturalHeight;
      var fx = width / 2 + state.ox - iw * scale / 2;
      var fy = height / 2 + state.oy - ih * scale / 2;
      return { sx: -fx / scale, sy: -fy / scale, sw: width / scale, sh: height / scale };
    }

    function draw() {
      if (!current) return;
      measure();
      var ctx = canvas.getContext("2d");
      var iw = current.img.naturalWidth, ih = current.img.naturalHeight;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(current.img, width / 2 + state.ox - iw * scale / 2, height / 2 + state.oy - ih * scale / 2, iw * scale, ih * scale);
      ctx.strokeStyle = "rgba(255,255,255,.35)";
      ctx.lineWidth = 1;
      for (var i = 1; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(width * i / 3, 0);
        ctx.lineTo(width * i / 3, height);
        ctx.moveTo(0, height * i / 3);
        ctx.lineTo(width, height * i / 3);
        ctx.stroke();
      }
      if (fixedRatio === "1:1") {
        ctx.fillStyle = "rgba(6,16,42,.55)";
        ctx.beginPath();
        ctx.rect(0, 0, width, height);
        ctx.arc(width / 2, height / 2, width / 2, 0, 6.283, true);
        ctx.fill();
      }
      updateInfo();
    }

    function updateInfo() {
      if (!current) return;
      var crop = getCrop();
      var maxSize = +state.size;
      var factor = maxSize && Math.max(crop.sw, crop.sh) > maxSize ? maxSize / Math.max(crop.sw, crop.sh) : 1;
      var isGif = current.file.type === "image/gif";
      detailEl.textContent = isGif
        ? "GIF vai do jeito que está, para manter a animação (sem recorte)."
        : "Vai publicar com " + Math.round(crop.sw * factor) + " × " + Math.round(crop.sh * factor) + " px, em WEBP (arquivo leve, sem perder qualidade visível).";
    }

    var pointers = {}, pinchStart = null;
    canvas.addEventListener("pointerdown", function (event) {
      canvas.setPointerCapture(event.pointerId);
      pointers[event.pointerId] = { x: event.clientX, y: event.clientY };
      pinchStart = null;
    });
    canvas.addEventListener("pointermove", function (event) {
      var pt = pointers[event.pointerId];
      if (!pt) return;
      var ids = Object.keys(pointers);
      if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pt.x = event.clientX;
        pt.y = event.clientY;
        var dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchStart) {
          state.zoom = Math.max(1, Math.min(4, state.zoom * dist / pinchStart));
          zoomInput.value = state.zoom;
          draw();
        }
        pinchStart = dist;
        return;
      }
      state.ox += event.clientX - pt.x;
      state.oy += event.clientY - pt.y;
      pt.x = event.clientX;
      pt.y = event.clientY;
      draw();
    });

    function releasePointer(event) {
      delete pointers[event.pointerId];
      pinchStart = null;
    }

    canvas.addEventListener("pointerup", releasePointer);
    canvas.addEventListener("pointercancel", releasePointer);
    canvas.addEventListener("wheel", function (event) {
      event.preventDefault();
      state.zoom = Math.max(1, Math.min(4, state.zoom * (event.deltaY < 0 ? 1.08 : 0.92)));
      zoomInput.value = state.zoom;
      draw();
    }, { passive: false });

    zoomInput.oninput = function () {
      state.zoom = +zoomInput.value;
      draw();
    };
    addEventListener("resize", draw);
    canvas.tabIndex = 0;
    canvas.onkeydown = function (event) {
      var step = 10;
      if (event.key === "ArrowLeft") state.ox -= step;
      else if (event.key === "ArrowRight") state.ox += step;
      else if (event.key === "ArrowUp") state.oy -= step;
      else if (event.key === "ArrowDown") state.oy += step;
      else return;
      event.preventDefault();
      draw();
    };

    function close() {
      document.body.style.overflow = "";
      removeEventListener("resize", draw);
      backdrop.remove();
      if (current) URL.revokeObjectURL(current.url);
      options.onDone && options.onDone();
    }

    closeBtn.onclick = close;
    backdrop.addEventListener("keydown", function (event) {
      if (event.key === "Escape") close();
    });

    function next() {
      if (current) {
        URL.revokeObjectURL(current.url);
        current = null;
      }
      if (index >= list.length) {
        close();
        return;
      }
      var file = list[index];
      titleEl.textContent = list.length > 1
        ? "Arte " + (index + 1) + " de " + list.length
        : options.title || "Ajustar imagem";
      loadImage(file).then(function (result) {
        current = { img: result.img, url: result.url, file: file };
        if (applyAll) {
          state.ox = state.oy = 0;
        } else if (!fixedRatio) {
          state.ratio = "original";
          state.zoom = 1;
          state.ox = state.oy = 0;
          zoomInput.value = 1;
        }
        updateRatioButtons();
        draw();
        canvas.focus();
        if (applyAll) publish();
      }).catch(function (err) {
        CAP.toast(err.message);
        index++;
        next();
      });
    }

    function publish() {
      var file = current.file, currentIndex = index;
      [publishBtn, publishAllBtn, skipBtn].forEach(function (btn) { btn.disabled = true; });
      publishBtn.textContent = "Publicando...";
      var prepared = file.type === "image/gif" ? Promise.resolve(file) : exportImage(current.img, getCrop(), +state.size);
      prepared.then(function (blob) {
        return options.upload(blob, currentIndex);
      }).then(function () {
        index++;
      }).catch(function (err) {
        CAP.toast(err.message);
        applyAll = null;
      }).then(function () {
        [publishBtn, publishAllBtn, skipBtn].forEach(function (btn) { btn.disabled = false; });
        publishBtn.textContent = "Publicar";
        next();
      });
    }

    publishBtn.onclick = publish;
    publishAllBtn.onclick = function () {
      applyAll = true;
      publish();
    };
    skipBtn.onclick = function () {
      index++;
      next();
    };
    next();
  }

  return { open: open };
}();
