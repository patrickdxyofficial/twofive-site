/* Shop page: category chips, colour dots and sort, kept in the URL so a link or the back button
   lands on the same view. */
(function () {
  "use strict";
  var U = window.TFUI, TF = window.TF, $ = U.$, $$ = U.$$;
  var grid = $("[data-shop-grid]"), count = $("[data-shop-count]"), empty = $("[data-shop-empty]");
  var q = new URLSearchParams(location.search);
  var state = { cat: ["gloves", "tees", "hats"].indexOf(q.get("cat")) >= 0 ? q.get("cat") : "all", colour: q.get("colour") || "", sort: q.get("sort") || "featured" };
  var TITLES = {
    all: ["Shop all", "Leather batting gloves in four colourways, every pair $65. Tees and hats screen printed and embroidered locally on the Gold Coast."],
    gloves: ["Batting gloves", "Premium leather, a wide extended cuff and a reinforced palm and index finger. Four colourways, youth and adult, every pair $65."],
    tees: ["Tees", "Life’s short, don’t bunt! across the back. Screen printed locally on the Gold Coast."],
    hats: ["Hats", "Mesh-back truckers with the TF embroidered on the front. Snapback, one size."]
  };
  /* The hero: the home hero's language, one per category. Colour, products, sticker and belt all
     change with the chip, without a reload. Products are cut from the store's own photos
     (tools/cutout.py); x, y (bottom) and size are % of the art box, tx/ty place the name tag in it. */
  var SW = { chaos: ["#F8498C", "#4ECFC6"], havoc: ["#fff", "#F8498C"], mintee: ["#fff", "#4ECFC6"], og: ["#fff", "#141414"] };
  function glove(c, name, o) {
    return Object.assign({ src: c + "-back", w: 434, h: 900, alt: "The " + name + " batting glove, back of the hand", href: "product.html?p=glove&c=" + c, tag: name, sw: SW[c] }, o);
  }
  var HERO = {
    all: {
      theme: "", eyebrow: "Gloves, tees and hats", h: ["Shop", "all."],
      cta: [["Shop the range", "#products", 1], ["Find your size", "size"]],
      badge: ["FREE SHIPPING \u00b7 AUSTRALIA WIDE \u00b7 ORDERS OVER ", "$100"],
      belt: ["Batting gloves", "Tees", "Hats", "Free shipping over $100", "30-day returns"],
      art: [
        { src: "tee-og-back", w: 900, h: 710, alt: "The OG T Shirt, from the back", go: "tees", tag: "Tees", x: 14, y: 22, size: 64, r: -5, z: 1, tx: 60, ty: 25 },
        { src: "hat-mintee-front", w: 654, h: 523, alt: "The Min-Tee Hat", go: "hats", tag: "Hats", x: -4, y: 4, size: 48, r: -7, z: 2, tx: 20, ty: 9 },
        glove("og", "The OG", { go: "gloves", tag: "Batting gloves", sw: null, x: 64, y: -16, size: 31, r: 9, z: 3, tx: 81, ty: 12 })
      ]
    },
    gloves: {
      theme: "ink", eyebrow: "Premium leather, youth and adult", h: ["Batting", "gloves."],
      cta: [["Shop the range", "#products", 1], ["Find your size", "size"]],
      badge: ["PREMIUM LEATHER \u00b7 EVERY PAIR $65 \u00b7 ", "$65"],
      belt: ["CHAOS!", "HAVOC!", "Min-Tee", "The OG", "Youth and adult"],
      art: [
        glove("chaos", "CHAOS!", { x: -3, y: -16, size: 33, r: -7, z: 3, tx: 14, ty: 10 }),
        glove("havoc", "HAVOC!", { x: 19, y: -12, size: 33, r: -3, z: 5, tx: 36, ty: 12 }),
        glove("mintee", "Min-Tee", { x: 41, y: -12, size: 33, r: 3, z: 2, tx: 58, ty: 12 }),
        glove("og", "The OG", { x: 63, y: -16, size: 33, r: 8, z: 1, tx: 80, ty: 12 })
      ]
    },
    tees: {
      theme: "mint", eyebrow: "Screen printed on the Gold Coast", h: ["Two Five", "tees."],
      cta: [["Shop the tees", "#products", 1], ["Shop hats", "go:hats"]],
      badge: ["SCREEN PRINTED ON THE GOLD COAST \u00b7 ", "<small>from</small>$40"],
      belt: ["Life\u2019s short, don\u2019t bunt!", "The OG T Shirt", "The Min-Tee Shirt", "Youth and adult", "Printed on the Gold Coast"],
      art: [
        { src: "tee-mintee-front", w: 900, h: 705, alt: "The Min-Tee Shirt, white with the mint TF", href: "product.html?p=tee-mintee", tag: "The Min-Tee Shirt", sw: ["#fff", "#4ECFC6"], x: 0, y: 22, size: 60, r: -8, z: 1, tx: 26, ty: 40 },
        { src: "tee-og-back", w: 900, h: 710, alt: "The OG T Shirt, black, Life\u2019s short, don\u2019t bunt! across the back", href: "product.html?p=tee-og", tag: "The OG T Shirt", sw: ["#141414", "#fff"], x: 34, y: -2, size: 66, r: 6, z: 2, tx: 58, ty: 11 }
      ]
    },
    hats: {
      theme: "", eyebrow: "Embroidered mesh-back truckers", h: ["Two Five", "hats."],
      cta: [["Shop the hats", "#products", 1], ["Shop tees", "go:tees"]],
      badge: ["EMBROIDERED \u00b7 SNAPBACK \u00b7 ONE SIZE \u00b7 ", "$49"],
      belt: ["The Min-Tee Hat", "The OG Hat", "Mesh-back trucker", "TF embroidered", "One size snapback"],
      art: [
        { src: "hat-mintee-front", w: 654, h: 523, alt: "The Min-Tee Hat, white front with the mint TF", href: "product.html?p=hat-mintee", tag: "The Min-Tee Hat", sw: ["#fff", "#4ECFC6"], x: 0, y: 34, size: 54, r: -8, z: 1, tx: 24, ty: 36 },
        { src: "hat-og-side", w: 900, h: 557, alt: "The OG Hat, all black with the white TF", href: "product.html?p=hat-og", tag: "The OG Hat", sw: ["#141414", "#fff"], x: 28, y: 2, size: 72, r: 5, z: 2, tx: 66, ty: 12 }
      ]
    }
  };
  var heroCat = null;
  function renderHero() {
    if (heroCat === state.cat) return;
    heroCat = state.cat;
    var H = HERO[state.cat], esc = U.esc;
    $("[data-shop-hero]").className = "hero hero--page" + (H.theme ? " hero--" + H.theme : "");
    $("[data-hero-eyebrow]").textContent = H.eyebrow;
    $("[data-shop-title]").innerHTML = "<span>" + esc(H.h[0]) + "</span> <span>" + esc(H.h[1]) + "</span>";
    $("[data-hero-cta]").innerHTML = H.cta.map(function (b) {
      var cls = b[2] ? "btn" : "btn btn--ghost", lbl = "<span>" + esc(b[0]) + "</span>";
      if (b[1] === "size") return '<button class="' + cls + '" type="button" data-open-size>' + lbl + "</button>";
      if (b[1].indexOf("go:") === 0) return '<a class="' + cls + '" href="shop.html?cat=' + b[1].slice(3) + '" data-go="' + b[1].slice(3) + '">' + lbl + "</a>";
      return '<a class="' + cls + '" href="' + b[1] + '">' + lbl + (b[2] ? '<svg><use href="#i-arrow"/></svg>' : "") + "</a>";
    }).join("");
    var items = "", tags = "";
    H.art.forEach(function (a, i) {
      var href = a.go ? "shop.html?cat=" + a.go : a.href, go = a.go ? ' data-go="' + a.go + '"' : "";
      items += '<a class="hero-item" href="' + href + '"' + go + ' tabindex="-1" aria-hidden="true" style="--i:' + i + ";--x:" + a.x + "%;--y:" + a.y + "%;--w:" + a.size + "%;--r:" + a.r + "deg;--z:" + a.z + '">' +
        '<img src="assets/cut/' + a.src + '-900.webp" srcset="assets/cut/' + a.src + "-900.webp " + Math.max(a.w, a.h) + "w, assets/cut/" + a.src + '.webp 1500w" sizes="(max-width: 900px) 70vw, 520px" width="' + a.w + '" height="' + a.h + '" alt="' + esc(a.alt) + '"' + (i === 0 ? ' fetchpriority="high"' : "") + "></a>";
      tags += '<a class="hero-tag" href="' + href + '"' + go + ' style="--i:' + i + ";--tx:" + a.tx + "%;--ty:" + a.ty + "%;--r:" + a.r + 'deg">' +
        (a.sw ? '<i style="--a:' + a.sw[0] + ";--b:" + a.sw[1] + '"></i>' : "") + esc(a.tag) + "</a>";
    });
    var art = $("[data-hero-art]");
    art.innerHTML = items + tags;
    art.setAttribute("aria-label", H.art.map(function (a) { return a.tag; }).join(", "));
    $("[data-hero-badge]").innerHTML = '<svg viewBox="0 0 200 200"><path id="hb-ring" fill="none" d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"/><text><textPath href="#hb-ring" textLength="496" lengthAdjust="spacing">' + esc(H.badge[0]) + "</textPath></text></svg><b>" + H.badge[1] + "</b>";
    var belt = H.belt.map(function (t) { return "<span>" + esc(t) + "</span><b>25</b>"; }).join("");
    $("[data-hero-belt]").innerHTML = belt + belt;
  }
  $$("[data-n]").forEach(function (el) {
    var k = el.dataset.n, n = TF.list.filter(function (x) { return k === "all" || x.cat === k; }).length;
    el.textContent = " " + n;
  });

  function apply(push) {
    var items = TF.list.filter(function (x) {
      return (state.cat === "all" || x.cat === state.cat) && (!state.colour || x.tags.indexOf(state.colour) >= 0);
    });
    if (state.sort === "low") items.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === "high") items.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === "name") items.sort(function (a, b) { return a.title.localeCompare(b.title); });
    U.grid(grid, items);
    empty.hidden = items.length > 0;
    count.textContent = items.length + (items.length === 1 ? " product" : " products") + (state.colour ? " in " + state.colour : "");
    $$("[data-cat]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.cat === state.cat)); });
    $$("[data-colour]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.colour === state.colour)); });
    $("[data-sort]").value = state.sort;
    var t = TITLES[state.cat];
    renderHero();
    $("[data-crumb]").textContent = t[0];
    $("[data-shop-lede]").textContent = t[1];
    document.title = t[0] + " | Two Five Baseball";
    if (push !== false) {
      var p = new URLSearchParams();
      if (state.cat !== "all") p.set("cat", state.cat);
      if (state.colour) p.set("colour", state.colour);
      if (state.sort !== "featured") p.set("sort", state.sort);
      history.replaceState(null, "", "shop.html" + (p.toString() ? "?" + p : ""));
    }
  }
  $$("[data-cat]").forEach(function (b) { b.addEventListener("click", function () { state.cat = b.dataset.cat; apply(); }); });
  // a tag, product or button in the hero that names another category switches to it in place
  $("[data-shop-hero]").addEventListener("click", function (e) {
    var a = e.target.closest("[data-go]"); if (!a) return;
    e.preventDefault(); state.cat = a.dataset.go; state.colour = ""; apply(); scrollTo({ top: 0, behavior: U.reduce ? "auto" : "smooth" });
  });
  $$("[data-colour]").forEach(function (b) { b.addEventListener("click", function () { state.colour = state.colour === b.dataset.colour ? "" : b.dataset.colour; apply(); }); });
  $("[data-sort]").addEventListener("change", function (e) { state.sort = e.target.value; apply(); });
  $("[data-clear-colour]").addEventListener("click", function () { state.colour = ""; apply(); });
  apply(false);
})();
