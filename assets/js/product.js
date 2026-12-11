/* Product page. ?p=glove&c=chaos for a glove (c: chaos, havoc, mintee, og), ?p=tee-og etc for apparel.
   Optional &size=M (or YM, XL, 12) preselects a size, which is how the size finder links in. */
(function () {
  "use strict";
  var U = window.TFUI, TF = window.TF, $ = U.$, $$ = U.$$, esc = U.esc, money = U.money, pic = U.pic;
  var q = new URLSearchParams(location.search);
  var key = q.get("p") || "glove", c = q.get("c");
  var glove = key === "glove" || !TF.apparel[key];
  if (glove && !TF.gloves[c]) c = "chaos";
  var st = { fit: null, size: -1, qty: 1, view: 0 };
  var viewer = null, m = null;

  function model() {
    if (glove) {
      var g = TF.gloves[c], mk = function (fit) {
        return { price: 65, sizes: g[fit].sizes.map(function (s) { return { code: s[0], short: s[1].replace(/^(Adult|Youth) /, ""), label: s[1], v: s[2], ok: true }; }) };
      };
      return {
        id: "glove-" + c, title: g.name, sub: g.tagline, colours: g.colours, url: "product.html?p=glove&c=" + c, img: "assets/p/" + c + "-back",
        fits: { adult: mk("adult"), youth: mk("youth") }, fitOrder: ["adult", "youth"], fitNames: { adult: "Adult", youth: "Youth" },
        views: [
          { kind: "spin", tag: "360° view", thumb: "assets/p/" + c + "-back" },
          { src: "assets/p/" + c + "-back", tag: "Back of the hand", alt: g.name + " batting glove, back of the hand" },
          { src: "assets/p/" + c + "-palm", tag: "Palm", alt: g.name + " batting glove, palm side" },
          { src: "assets/p/" + c + "-bag", tag: "Storage bag", alt: "The " + g.name + " storage bag" },
          { img: "assets/img/" + c + "-patch.webp", tag: "TF patch", alt: "The TF patch on the back of the " + g.name + " glove", cover: true },
          { img: "assets/img/" + c + "-grip.webp", tag: "Palm leather", alt: "The palm leather of the " + g.name + " glove", cover: true },
          { img: "assets/img/" + c + "-cuff.webp", tag: "Strap and TF tab", alt: "The wrist strap of the " + g.name + " glove", cover: true }
        ]
      };
    }
    var a = TF.apparel[key];
    var fits = {}, order = a.fits.one ? ["one"] : ["adult", "youth"];
    order.forEach(function (f) {
      fits[f] = { price: a.fits[f].price, sizes: a.fits[f].sizes.map(function (s) {
        return { code: s[0], short: s[0], label: f === "one" ? "One size" : (f === "adult" ? "Adult " : "Youth ") + s[0], v: s[1], ok: s[2] };
      }) };
    });
    return {
      id: key, title: a.title, sub: a.colour, colours: a.colour, url: "product.html?p=" + key, img: "assets/p/" + key + "-front",
      fits: fits, fitOrder: order, fitNames: { adult: "Adult", youth: "Youth", one: "One size" }, blurb: a.blurb, kind: a.kind,
      views: a.views.map(function (v) { return { src: "assets/p/" + key + "-" + v, tag: v[0].toUpperCase() + v.slice(1), alt: a.title + ", " + v }; })
    };
  }

  function pickFromParam() {
    var want = (q.get("size") || "").toUpperCase();
    st.fit = m.fitOrder[0]; st.size = -1;
    if (q.get("fit") && m.fits[q.get("fit")]) st.fit = q.get("fit");
    if (want) m.fitOrder.forEach(function (f) {
      m.fits[f].sizes.forEach(function (s, i) { if (st.size < 0 && s.code.toUpperCase() === want && s.ok) { st.fit = f; st.size = i; } });
    });
    var only = m.fits[st.fit].sizes;
    if (only.length === 1 && only[0].ok) st.size = 0;
  }

  /* ---------- gallery ---------- */
  var thumbs = $("[data-thumbs]"), stage = $("[data-stage]"), tag = $("[data-stage-tag]");
  function gallery() {
    $$(".stage-view", stage).forEach(function (el) { el.remove(); });
    thumbs.innerHTML = m.views.map(function (v, i) {
      var src = v.kind === "spin" ? pic(v.thumb) : v.img || pic(v.src);
      return '<button class="thumb' + (v.kind === "spin" ? " thumb-360" : "") + '" type="button" role="tab" id="tab-' + i + '" aria-controls="view-' + i + '" aria-selected="false" data-view="' + i + '">' +
        '<img src="' + src + '" alt="" width="600" height="600">' + (v.kind === "spin" ? "<span>360°</span>" : '<span class="sr-only">' + esc(v.tag) + "</span>") + "</button>";
    }).join("");
    var html = m.views.map(function (v, i) {
      var open = '<div class="stage-view' + (v.cover ? " stage-view--cover" : "") + (v.kind === "spin" ? " spin" : "") + '" id="view-' + i + '" role="tabpanel" aria-labelledby="tab-' + i + '">';
      if (v.kind === "spin") return open + '<canvas width="720" height="720"></canvas><div class="spin-bar" aria-hidden="true"><span></span></div><p class="spin-hint" aria-hidden="true"><svg><use href="#i-drag"/></svg>Drag to turn</p></div>';
      var img = v.img ? '<img src="' + v.img + '" alt="' + esc(v.alt) + '" loading="lazy">'
        : '<img src="' + pic(v.src, 1200) + '" srcset="' + pic(v.src, 600) + " 600w, " + pic(v.src, 1200) + ' 1200w" sizes="(max-width: 900px) 100vw, 55vw" width="1200" height="1200" alt="' + esc(v.alt) + '"' + (i > 1 ? ' loading="lazy"' : "") + ">";
      return open + img + "</div>";
    }).join("");
    stage.insertAdjacentHTML("afterbegin", html);
    var spin = $(".spin", stage);
    viewer = spin && window.TFSpin ? window.TFSpin.viewer(spin, c) : null;
    show(Math.min(st.view, m.views.length - 1), false);
  }
  function show(i, focus) {
    st.view = i;
    $$(".stage-view", stage).forEach(function (el, k) { el.classList.toggle("is-on", k === i); });
    $$(".thumb", thumbs).forEach(function (b, k) { b.setAttribute("aria-selected", String(k === i)); b.tabIndex = k === i ? 0 : -1; if (k === i && focus) b.focus(); });
    tag.textContent = m.views[i].tag;
    $("[data-zoom]").hidden = m.views[i].kind === "spin";
    if (viewer) viewer.show(m.views[i].kind === "spin");
  }
  thumbs.addEventListener("click", function (e) { var b = e.target.closest("[data-view]"); if (b) show(Number(b.dataset.view)); });
  thumbs.addEventListener("keydown", function (e) {
    var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return;
    e.preventDefault(); show((st.view + d + m.views.length) % m.views.length, true);
  });
  /* swipe between photos on a phone (the 360 view uses sideways drags to turn) */
  var sx = null;
  stage.addEventListener("pointerdown", function (e) { sx = m.views[st.view].kind === "spin" ? null : e.clientX; });
  stage.addEventListener("pointerup", function (e) {
    if (sx === null) return;
    var dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) show((st.view + (dx < 0 ? 1 : -1) + m.views.length) % m.views.length);
  });

  /* zoom */
  var lb = $("[data-lb]"), lbImg = $("[data-lb-img]");
  $("[data-zoom]").addEventListener("click", function () {
    var v = m.views[st.view];
    lbImg.src = v.img || pic(v.src, 1200); lbImg.alt = v.alt || "";
    lb.showModal(); U.lock(true);
  });
  lb.addEventListener("click", function () { lb.close(); });
  lb.addEventListener("close", function () { U.lock(false); });

  /* ---------- info ---------- */
  var info = $("[data-info]");
  var perk = function (icon, text) { return '<li><svg><use href="#' + icon + '"/></svg>' + text + "</li>"; };
  function sizeChartLine() {
    return TF.sizeChart.map(function (r) { return r[1] + " " + r[2].toFixed(1) + " cm"; }).join(" · ");
  }
  function infoHTML() {
    var f = m.fits[st.fit], one = f.sizes.length === 1;
    var h = '<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span aria-hidden="true">/</span>' +
      (glove ? '<a href="shop.html?cat=gloves">Batting gloves</a>' : '<a href="shop.html?cat=' + (m.kind === "Hat" ? "hats" : "tees") + '">' + (m.kind === "Hat" ? "Hats" : "Tees") + "</a>") +
      '<span aria-hidden="true">/</span><span>' + esc(m.title) + "</span></nav>";
    h += '<h1 class="pname">' + esc(m.title) + '</h1><p class="psub">' + esc(m.sub) + "</p>";
    h += '<div class="pprice"><b data-price>' + money(f.price) + "</b><span>" + (glove ? "Youth and adult sizes" : m.fitOrder.length > 1 ? "Adult $" + m.fits.adult.price + ", youth $" + m.fits.youth.price : "One size") + "</span></div>";
    h += '<p class="pnote">Free shipping on orders over $' + TF.freeShip + "." + (glove ? " <b>Storage bag included.</b>" : "") + "</p>";
    if (glove) {
      h += '<div class="opt-group"><div class="opt-head"><p>Colourway<span>' + esc(m.colours) + '</span></p></div><div class="cw-pick">' +
        TF.order.map(function (k) {
          return '<a href="product.html?p=glove&c=' + k + '" data-cw="' + k + '" aria-current="' + (k === c) + '"><img src="' + pic("assets/p/" + k + "-back") + '" alt="" width="600" height="600"><span>' + esc(TF.gloves[k].name) + "</span></a>";
        }).join("") + "</div></div>";
    }
    if (m.fitOrder.length > 1) {
      h += '<div class="opt-group"><div class="opt-head"><p>Fit</p></div><div class="seg" role="group" aria-label="Fit">' +
        m.fitOrder.map(function (k) { return '<button type="button" data-fit="' + k + '" aria-pressed="' + (k === st.fit) + '">' + m.fitNames[k] + "</button>"; }).join("") + "</div></div>";
    }
    if (!one) {
      h += '<div class="opt-group" data-size-group><div class="opt-head"><p>Size<span data-size-label>' + (st.size >= 0 ? esc(f.sizes[st.size].label) : "Pick one") + "</span></p>" +
        (glove ? '<button type="button" data-open-size="' + c + '"><svg><use href="#i-ruler"/></svg>Size guide</button>' : "") + "</div>" +
        '<div class="sizes" role="group" aria-label="Size">' + f.sizes.map(function (s, i) {
          return '<button class="size" type="button" data-size="' + i + '" aria-pressed="' + (i === st.size) + '"' + (s.ok ? "" : " disabled") + ' aria-label="' + esc(s.label) + (s.ok ? "" : ", sold out") + '">' + esc(s.short) + "</button>";
        }).join("") + "</div></div>";
    }
    h += '<div class="buy-row"><div class="qty"><button type="button" data-qty="-1" aria-label="One less"><svg><use href="#i-minus"/></svg></button><output data-qty-out aria-label="Quantity">' + st.qty + '</output><button type="button" data-qty="1" aria-label="One more"><svg><use href="#i-plus"/></svg></button></div>' +
      '<button class="btn btn--ink" type="button" data-add><span data-add-label></span><svg><use href="#i-bag"/></svg></button></div>';
    h += '<p class="buy-note" data-buy-note aria-live="polite"></p>';
    h += '<ul class="perks">' + (glove
      ? perk("i-truck", "Free shipping Australia wide over $" + TF.freeShip) + perk("i-return", "30-day returns on unworn gear") + perk("i-pouch", "Every pair comes with its own storage bag")
      : perk("i-truck", "Free shipping Australia wide over $" + TF.freeShip) + perk("i-return", "30-day returns on unworn gear") + perk("i-pin", "Screen printed and embroidered locally on the Gold Coast")) + "</ul>";
    var plus = '<svg><use href="#i-plus"/></svg>';
    h += '<div class="accs">';
    h += glove
      ? '<details class="acc" open><summary>Details' + plus + '</summary><div class="acc-body"><p>Premium leather batting gloves in bold colourways designed to stand out on the diamond.</p><ul><li>Wide, extended cuff for added wrist support</li><li>Reinforced palm and index finger to handle the demands of the game</li><li>TF patch on the back of the hand, TF tab on the strap</li><li>Comes with its own storage bag</li></ul></div></details>' +
        '<details class="acc"><summary>Sizing' + plus + '</summary><div class="acc-body"><p>Measure from your wrist crease to the tip of your middle finger and match it to your size.</p><p>' + sizeChartLine() + '</p><p><button class="link-arrow" type="button" data-open-size="' + c + '">Open the size finder <svg><use href="#i-arrow"/></svg></button></p></div></details>'
      : '<details class="acc" open><summary>Details' + plus + '</summary><div class="acc-body"><p>' + esc(m.blurb) + "</p></div></details>";
    h += '<details class="acc"><summary>Shipping and returns' + plus + '</summary><div class="acc-body"><p>Free shipping Australia wide on orders over $' + TF.freeShip + ". Smaller orders have shipping worked out at checkout.</p><p>Returns are accepted within 30 days of receiving your order, on unworn and unused items with their tags, in the original packaging. Email us to start a return and we’ll send a return label and instructions. Refunds go back to your original payment method within 10 business days of approval.</p><p><a class=\"link-arrow\" href=\"contact.html#faq\">Returns and FAQ <svg><use href=\"#i-arrow\"/></svg></a></p></div></details>";
    h += "</div>";
    return h;
  }
  function renderInfo() {
    info.innerHTML = infoHTML(); syncBuy();
    if (satcIO) { satcIO.disconnect(); satcIO.observe($(".buy-row", info)); }
  }

  function current() { var f = m.fits[st.fit]; return st.size >= 0 ? f.sizes[st.size] : null; }
  function syncBuy() {
    var f = m.fits[st.fit], s = current(), total = f.price * st.qty;
    var lab = s ? "Add to cart · " + money(total) : "Pick a size";
    $("[data-add-label]", info).textContent = lab;
    $("[data-add]", info).classList.toggle("is-wait", !s);
    $("[data-price]", info).textContent = money(f.price);
    var sl = $("[data-size-label]", info); if (sl) sl.textContent = s ? s.label : "Pick one";
    $("[data-qty-out]", info).textContent = st.qty;
    $("[data-satc-name]").textContent = m.title;
    $("[data-satc-meta]").textContent = (s ? s.label : "Pick a size") + " · " + money(f.price);
    $("[data-satc-img]").src = pic(m.img);
    $("span", $("[data-satc-add]")).textContent = s ? "Add to cart" : "Pick a size";
  }

  function add() {
    var s = current(), note = $("[data-buy-note]", info);
    if (!s) {
      note.textContent = "Pick a size first.";
      var g = $("[data-size-group]", info);
      if (g) {
        g.scrollIntoView({ block: "center", behavior: U.reduce ? "auto" : "smooth" });
        var sz = $(".sizes", g); sz.classList.remove("shake"); void sz.offsetWidth; sz.classList.add("shake");
        var first = $(".size:not([disabled])", g); if (first) first.focus({ preventScroll: true });
      }
      return;
    }
    U.add({ v: s.v, key: m.id, title: m.title, opt: s.label, price: m.fits[st.fit].price, img: m.img, url: m.url + (glove ? "&size=" + s.code : "") }, st.qty);
    note.textContent = "";
    U.toast(m.title + ", " + s.label + (st.qty > 1 ? " x" + st.qty : "") + " added");
    U.openCart();
  }

  info.addEventListener("click", function (e) {
    var t;
    if ((t = e.target.closest("[data-cw]"))) {
      e.preventDefault();
      if (t.dataset.cw === c) return;
      var keep = current();
      c = t.dataset.cw; m = model();
      if (keep) m.fits[st.fit].sizes.forEach(function (s, i) { if (s.code === keep.code) st.size = i; });
      history.replaceState(null, "", m.url + (keep ? "&size=" + keep.code : ""));
      render();
      $("[data-cw=\"" + c + "\"]", info).focus({ preventScroll: true });
      return;
    }
    if ((t = e.target.closest("[data-fit]"))) {
      if (t.dataset.fit === st.fit) return;
      st.fit = t.dataset.fit; st.size = -1;
      var only = m.fits[st.fit].sizes; if (only.length === 1) st.size = 0;
      renderInfo();
      return;
    }
    if ((t = e.target.closest("[data-size]"))) {
      if (t.disabled) return;
      st.size = Number(t.dataset.size);
      $$(".size", info).forEach(function (b) { b.setAttribute("aria-pressed", String(b === t)); });
      $("[data-buy-note]", info).textContent = "";
      syncBuy();
      return;
    }
    if ((t = e.target.closest("[data-qty]"))) { st.qty = Math.max(1, Math.min(10, st.qty + Number(t.dataset.qty))); syncBuy(); return; }
    if (e.target.closest("[data-add]")) add();
  });

  /* sticky add bar once the main button has scrolled away */
  var satc = $("[data-satc]"), satcBtn = $("[data-satc-add]");
  satcBtn.addEventListener("click", add);
  var satcIO = new IntersectionObserver(function (ents) {
    var en = ents[0], on = !en.isIntersecting && en.boundingClientRect.top < 0;
    satc.classList.toggle("is-on", on);
    satc.setAttribute("aria-hidden", String(!on));
    satcBtn.tabIndex = on ? 0 : -1;
  });

  /* ---------- below the fold ---------- */
  function features() {
    var sec = $("[data-feat]");
    sec.hidden = !glove;
    if (!glove) return;
    var F = [["patch", "TF patch", "Premium leather in a colourway made to stand out on the diamond."],
      ["grip", "Reinforced palm", "Built to handle the demands of the game and go the distance."],
      ["cuff", "Wide, extended cuff", "A wide strap and extended cuff for added wrist support."],
      ["bag", "Storage bag included", "Every pair comes with its own bag."]];
    $("[data-feat-grid]").innerHTML = F.map(function (f) {
      return '<li class="feat-card rv"><img src="assets/img/' + c + "-" + f[0] + '.webp" alt="" loading="lazy"><div><h3>' + f[1] + "</h3><p>" + f[2] + "</p></div></li>";
    }).join("");
    U.reveal(sec);
  }
  function pair() {
    var items = glove ? TF.list.filter(function (x) { return x.cat !== "gloves"; }) : TF.list.filter(function (x) { return x.cat === "gloves"; });
    $("[data-pair-eyebrow]").textContent = glove ? "Complete the kit" : "Four colourways, one price";
    $("[data-pair-title]").textContent = glove ? "Tees and hats." : "Batting gloves, $65.";
    $("[data-pair-link]").href = glove ? "shop.html?cat=tees" : "shop.html?cat=gloves";
    U.grid($("[data-pair]"), items);
  }
  function recent() {
    var list = [];
    try { list = JSON.parse(localStorage.getItem("tf-recent")) || []; } catch (e) { list = []; }
    list = [m.id].concat(list.filter(function (x) { return x !== m.id; })).slice(0, 8);
    try { localStorage.setItem("tf-recent", JSON.stringify(list)); } catch (e) { /* ignore */ }
    var items = list.slice(1).map(function (id) { return TF.list.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean).slice(0, 4);
    var sec = $("[data-recent]");
    sec.hidden = items.length === 0;
    if (items.length) U.grid($("[data-recent-grid]"), items);
  }

  function render() {
    document.title = (glove ? m.title + " batting gloves" : m.title) + " | Two Five Baseball";
    document.body.dataset.glove = glove ? c : "";
    gallery();
    renderInfo();
    features();
    pair();
    recent();
  }

  m = model();
  pickFromParam();
  render();
})();
