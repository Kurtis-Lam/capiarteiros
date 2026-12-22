var BADGES = function () {
  var TIERS = [
    ["platina", "Platina", 5, 5, ["#ffffff", "#cfe8ff", "#8fb4d9", "#4f6f93"]],
    ["ouro", "Ouro", 3, 3, ["#fff3c4", "#F6D77A", "#E3B341", "#8a6210"]],
    ["prata", "Prata", 2, 2, ["#ffffff", "#e3e8ee", "#a9b3bf", "#5d6875"]],
    ["bronze", "Bronze", 1, 0, ["#ffe0c2", "#e0a06b", "#b06a32", "#5e3313"]]
  ];

  function get(stats, isClient) {
    var commissions = stats && stats.c || 0;
    var feedbacks = stats && stats.f || 0;
    var i;
    var labels = isClient
      ? ["comissão recebida", "comissões recebidas", "feedback deixado", "feedbacks deixados"]
      : ["comissão entregue", "comissões entregues", "feedback recebido", "feedbacks recebidos"];

    function pluralize(count, singular, plural) {
      return count + " " + (count === 1 ? singular : plural);
    }

    for (i = 0; i < TIERS.length; i++) {
      if (commissions >= TIERS[i][2] && feedbacks >= TIERS[i][3]) break;
    }

    var current = TIERS[i] || null;
    var next = i > 0 ? TIERS[i - 1] : current ? null : TIERS[3];
    var remaining = "";
    if (next) {
      var needC = Math.max(0, next[2] - commissions);
      var needF = Math.max(0, next[3] - feedbacks);
      remaining = "Próxima: " + next[1].toLowerCase() + " (falta" + (needC + needF > 1 ? "m " : " ") +
        [needC ? pluralize(needC, labels[0], labels[1]) : "", needF ? pluralize(needF, labels[2], labels[3]) : ""]
          .filter(Boolean).join(" e ") + ")";
    }

    if (current) {
      return {
        id: current[0],
        name: "Medalha de " + current[1].toLowerCase(),
        short: current[1],
        colors: current[4],
        c: commissions,
        f: feedbacks,
        summary: pluralize(commissions, labels[0], labels[1]) + " • " + pluralize(feedbacks, labels[2], labels[3]),
        remaining: remaining
      };
    }

    if (!commissions && !feedbacks) {
      return {
        id: "estreante",
        name: "Estreante",
        short: "Estreante",
        colors: null,
        c: commissions,
        f: feedbacks,
        summary: "Chegou agora na CapiArte",
        remaining: remaining
      };
    }

    return {
      id: "nenhuma",
      name: "Sem medalha ainda",
      short: "",
      colors: null,
      c: commissions,
      f: feedbacks,
      summary: pluralize(feedbacks, labels[2], labels[3]),
      remaining: remaining
    };
  }

  var seq = 0;

  function svg(badge, size) {
    size = size || 44;
    var gradId = "md" + ++seq;
    if (badge.id === "estreante") {
      return '<svg viewBox="0 0 48 48" width="' + size + '" height="' + size + '" aria-hidden="true">' +
        '<defs><radialGradient id="' + gradId + '" cx="50%" cy="40%">' +
        '<stop offset="0" stop-color="#fffbe6"/><stop offset=".6" stop-color="#F6D77A"/>' +
        '<stop offset="1" stop-color="#E3B341"/></radialGradient></defs>' +
        '<path class="md-estrela" d="M24 3l5.6 12.4 13.5 1.5-10 9.2 2.8 13.3L24 32.7 12.1 39.4l2.8-13.3-10-9.2 13.5-1.5z" fill="url(#' + gradId + ')" stroke="#fff6cf" stroke-width="1.2"/></svg>';
    }
    if (badge.id === "nenhuma") return "";
    var colors = badge.colors;
    var shapes = {
      platina: "M24 15l2.6 5.6 6.1.7-4.5 4.2 1.2 6L24 28.5l-5.4 3 1.2-6-4.5-4.2 6.1-.7z",
      ouro: "M24 15l2.6 5.6 6.1.7-4.5 4.2 1.2 6L24 28.5l-5.4 3 1.2-6-4.5-4.2 6.1-.7z",
      prata: "M24 16l8 8-8 8-8-8z",
      bronze: "M24 17a7 7 0 1 0 .01 0z"
    };
    return '<svg viewBox="0 0 48 48" width="' + size + '" height="' + size + '" aria-hidden="true">' +
      '<defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + colors[0] + '"/>' +
      '<stop offset=".35" stop-color="' + colors[1] + '"/>' +
      '<stop offset=".7" stop-color="' + colors[2] + '"/>' +
      '<stop offset="1" stop-color="' + colors[3] + '"/></linearGradient></defs>' +
      '<path d="M15 2h7l3 12h-7zM33 2h-7l-3 12h7z" fill="' + colors[2] + '" opacity=".85"/>' +
      '<circle cx="24" cy="25" r="15.5" fill="url(#' + gradId + ')" stroke="' + colors[3] + '" stroke-width="1.4"/>' +
      '<circle cx="24" cy="25" r="12" fill="none" stroke="' + colors[0] + '" stroke-opacity=".7" stroke-dasharray="2 2"/>' +
      '<path d="' + shapes[badge.id] + '" fill="' + colors[3] + '" fill-opacity=".75" transform="translate(0 1)"/>' +
      (badge.id === "platina" ? '<circle cx="18" cy="19" r="2" fill="#fff"/>' : "") +
      "</svg>";
  }

  function seal(stats, options) {
    options = options || {};
    var badge = get(stats, options.client);
    if (badge.id === "nenhuma" && options.small) return null;
    var node = CAP.el("span", {
      className: "medalha md-" + badge.id + (options.small ? " peq" : ""),
      tabindex: options.small ? null : 0,
      title: badge.name + ": " + badge.summary + (badge.remaining ? ". " + badge.remaining : ""),
      role: "img",
      "aria-label": badge.name
    });
    node.innerHTML = svg(badge, options.small ? 20 : 40);
    if (!options.small) {
      node.appendChild(CAP.el("span", null, [
        CAP.el("b", { text: badge.name }),
        CAP.el("small", { text: badge.summary }),
        badge.remaining && options.progress ? CAP.el("small", { className: "falta", text: badge.remaining }) : null
      ]));
    }
    return node;
  }

  function mark(stats, _isFounder, options) {
    return seal(stats, options);
  }

  function loyaltyCard(goal, stamps, rewards, redeemed) {
    var card = CAP.el("div", {
      className: "cartao",
      role: "img",
      "aria-label": "Cartão fidelidade: " + stamps + " de " + goal + " carimbos"
    });
    for (var i = 1; i <= goal; i++) {
      var reward = (rewards || []).filter(function (r) { return r.em === i; })[0];
      card.appendChild(CAP.el("span", {
        className: "disco" + (i <= stamps ? " on" : "") + (reward ? " premio" : "") + (reward && (redeemed || []).indexOf(i) > -1 ? " usado" : ""),
        title: reward ? "No " + i + "º carimbo: " + reward.txt : ""
      }, [CAP.el("b", { text: reward ? "★" : String(i) })]));
    }
    return card;
  }

  return {
    get: get,
    svg: svg,
    seal: seal,
    loyaltyCard: loyaltyCard,
    mark: mark
  };
}();
