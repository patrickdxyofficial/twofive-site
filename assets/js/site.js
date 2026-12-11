/* Two Five Baseball concept v2: everything every page shares. Header, menus, search, cart (kept in
   localStorage, checkout hands over to the Shopify cart permalink), size finder, product grids,
   toast and scroll reveals. Page scripts use window.TFUI. */
(function () {
  "use strict";
  var TF = window.TF;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var money = function (n) { return "$" + (Math.round(n * 100) / 100).toFixed(n % 1 ? 2 : 0); };
  var pic = function (base, w) { return base + "-" + (w || 600) + ".webp"; };
  var lockCount = 0;
  function lock(on) { lockCount = Math.max(0, lockCount + (on ? 1 : -1)); document.body.classList.toggle("is-locked", lockCount > 0); }

  /* ---------- header ---------- */
  var hdr = $("[data-hdr]"), over = document.body.dataset.header === "over";
  var root = document.documentElement, ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (over) {
      hdr.classList.toggle("is-solid", y > 40 || document.body.classList.contains("menu-open"));
    }
    root.style.setProperty("--hdr-bottom", Math.round(hdr.getBoundingClientRect().bottom) + "px");
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* current page in the nav */
  var here = location.pathname.split("/").pop() || "index.html", q = new URLSearchParams(location.search);
  $$(".nav-link").forEach(function (a) {
    var u = new URL(a.href, location.href), f = u.pathname.split("/").pop();
    if (f === here && (u.search === "" || u.searchParams.get("cat") === q.get("cat"))) a.setAttribute("aria-current", "page");
  });

  /* announcement bar */
  var msgs = $$(".bar-msg"), mi = 0;
  if (msgs.length > 1) setInterval(function () { msgs[mi].classList.remove("is-on"); mi = (mi + 1) % msgs.length; msgs[mi].classList.add("is-on"); }, 4200);

  /* mega menu and mobile menu glove cards */
  var gloveLink = function (c) { return "product.html?p=glove&c=" + c; };
  var mega = $("[data-mega]");
  if (mega) mega.innerHTML = TF.order.map(function (c) {
    var g = TF.gloves[c];
    return '<li><a class="mega-card" href="' + gloveLink(c) + '"><img src="' + pic("assets/p/" + c + "-back") + '" width="600" height="600" alt="" loading="lazy"><span>' + esc(g.name) + "<small>$65</small></span></a></li>";
  }).join("");
  var mg = $("[data-mnav-gloves]");
  if (mg) mg.innerHTML = TF.order.map(function (c) {
    return '<li><a href="' + gloveLink(c) + '"><img src="' + pic("assets/p/" + c + "-back") + '" width="600" height="600" alt="" loading="lazy"><span>' + esc(TF.gloves[c].name) + "</span></a></li>";
  }).join("");
  $$(".has-mega").forEach(function (m) {
    m.addEventListener("keydown", function (e) { if (e.key === "Escape") { m.classList.remove("is-open"); $(".nav-link", m).focus(); } });
  });

  var mnav = $("#mnav"), mbtn = $("[data-open-menu]");
  function menu(open) {
    if (!mnav) return;
    if (open === mnav.classList.contains("is-open")) return;
    mnav.classList.toggle("is-open", open);
    mnav.setAttribute("aria-hidden", String(!open));
    mbtn.setAttribute("aria-expanded", String(open));
    mbtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    $("use", mbtn).setAttribute("href", open ? "#i-close" : "#i-menu");
    document.body.classList.toggle("menu-open", open);
    lock(open);
    onScroll();
  }
  if (mbtn) mbtn.addEventListener("click", function () { menu(!mnav.classList.contains("is-open")); });
  if (mnav) mnav.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });

  /* ---------- toast ---------- */
  var toastEl = $("[data-toast]"), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-on");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("is-on"); }, 2600);
  }

  /* ---------- cart ---------- */
  var KEY = "tf-cart-v2";
  function load() { try { var c = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(c) ? c : []; } catch (e) { return []; } }
  var cart = load();
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* private mode: the cart lives for this page only */ }
    render();
    document.dispatchEvent(new CustomEvent("cart:change", { detail: cart }));
  }
  var count = function () { return cart.reduce(function (n, l) { return n + l.qty; }, 0); };
  var subtotal = function () { return cart.reduce(function (n, l) { return n + l.qty * l.price; }, 0); };
  function permalink() { return TF.store + "/cart/" + cart.map(function (l) { return l.v + ":" + l.qty; }).join(","); }
  function add(item, qty) {
    qty = qty || 1;
    var line = cart.filter(function (l) { return l.v === item.v; })[0];
    if (line) line.qty = Math.min(20, line.qty + qty);
    else cart.push({ v: item.v, key: item.key, title: item.title, opt: item.opt, price: item.price, img: item.img, url: item.url, qty: qty });
    save();
    var cc = $("[data-cart-count]");
    if (cc) { cc.classList.remove("bump"); void cc.offsetWidth; cc.classList.add("bump"); }
  }
  function setQty(v, qty) {
    cart = cart.filter(function (l) { if (l.v === v) l.qty = Math.max(0, Math.min(20, qty)); return l.qty > 0; });
    save();
  }

  function shipHTML() {
    var s = subtotal(), left = TF.freeShip - s, pct = Math.min(1, s / TF.freeShip);
    var txt = !cart.length ? "Free shipping Australia wide on orders over <b>$" + TF.freeShip + "</b>"
      : left > 0 ? "You’re <b>" + money(left) + "</b> away from free shipping" : "<b>Free shipping</b> unlocked on this order";
    return '<p>' + txt + '</p><div class="ship-track" role="progressbar" aria-label="Progress to free shipping" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct * 100) + '"><span style="transform:scaleX(' + pct.toFixed(3) + ')"></span></div>';
  }
  function lineHTML(l) {
    return '<div class="line" data-line="' + l.v + '">' +
      '<a href="' + esc(l.url) + '"><img class="line-img" src="' + pic(l.img) + '" width="600" height="600" alt=""></a>' +
      '<div><a class="line-title" href="' + esc(l.url) + '">' + esc(l.title) + '</a><p class="line-meta">' + esc(l.opt) + ' · ' + money(l.price) + '</p>' +
      '<div class="qty"><button type="button" data-q="-1" aria-label="One less ' + esc(l.title) + '"><svg><use href="#i-minus"/></svg></button><output aria-label="Quantity">' + l.qty + '</output><button type="button" data-q="1" aria-label="One more ' + esc(l.title) + '"><svg><use href="#i-plus"/></svg></button></div></div>' +
      '<div class="line-price">' + money(l.qty * l.price) + '<br><button class="line-rm" type="button" data-rm>Remove</button></div></div>';
  }
  function upsellItem() {
    var keys = cart.map(function (l) { return l.key; });
    var hasGlove = keys.some(function (k) { return k.indexOf("glove-") === 0; });
    var pick = hasGlove ? ["hat-og", "hat-mintee", "tee-og", "tee-mintee"] : TF.order.map(function (c) { return "glove-" + c; });
    for (var i = 0; i < pick.length; i++) if (keys.indexOf(pick[i]) < 0) return TF.list.filter(function (x) { return x.id === pick[i]; })[0];
    return null;
  }
  function upsellHTML() {
    if (!cart.length) return "";
    var it = upsellItem();
    if (!it) return "";
    var oneSize = it.cat === "hats";
    var btn = oneSize ? '<button class="btn btn--ink" type="button" data-upsell-add="' + it.id + '">Add</button>' : '<a class="btn btn--ghost" href="' + it.url + '">View</a>';
    return '<div class="upsell"><img src="' + pic(it.img) + '" alt="" width="600" height="600"><div><p>Goes well with it</p><b>' + esc(it.title) + '</b><p>' + money(it.price) + (it.from ? " and up" : "") + '</p></div>' + btn + '</div>';
  }
  function emptyHTML() {
    return '<div class="empty"><b>Your cart is empty</b><p>Four colourways, every pair $65.</p><a class="btn btn--ink" href="shop.html?cat=gloves">Shop gloves</a></div>';
  }
  function bindLines(box) {
    box.addEventListener("click", function (e) {
      var row = e.target.closest("[data-line]"); if (!row) return;
      var v = Number(row.dataset.line), line = cart.filter(function (l) { return l.v === v; })[0]; if (!line) return;
      var q = e.target.closest("[data-q]");
      if (q) setQty(v, line.qty + Number(q.dataset.q));
      if (e.target.closest("[data-rm]")) { setQty(v, 0); toast(line.title + " removed"); }
    });
  }

  var drawer = $("#drawer"), scrim = $("[data-scrim]"), lastFocus = null;
  function render() {
    var n = count();
    $$("[data-cart-count]").forEach(function (el) { el.textContent = n; el.hidden = n === 0; });
    $$("[data-cart-btn-label]").forEach(function (el) { el.textContent = n; });
    var cb = $("[data-open-cart]"); if (cb) cb.setAttribute("aria-label", "Cart, " + n + (n === 1 ? " item" : " items"));
    if (!drawer) return;
    $("[data-cart-count-text]", drawer).textContent = n ? "(" + n + ")" : "";
    $("[data-ship]", drawer).innerHTML = shipHTML();
    $("[data-ship]", drawer).classList.toggle("is-free", cart.length > 0 && subtotal() >= TF.freeShip);
    $("[data-cart-lines]", drawer).innerHTML = cart.length ? cart.map(lineHTML).join("") : emptyHTML();
    $("[data-upsell]", drawer).innerHTML = upsellHTML();
    $("[data-cart-foot]", drawer).hidden = !cart.length;
    $("[data-cart-subtotal]", drawer).textContent = money(subtotal());
    $$("[data-checkout]").forEach(function (a) { a.href = cart.length ? permalink() : "cart.html"; });
  }
  function openCart() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    scrim.hidden = false;
    drawer.setAttribute("aria-hidden", "false");
    requestAnimationFrame(function () { scrim.classList.add("is-on"); drawer.classList.add("is-open"); });
    lock(true);
    setTimeout(function () { $("[data-close-cart]", drawer).focus(); }, 60);
  }
  function closeCart() {
    if (!drawer || !drawer.classList.contains("is-open")) return;
    scrim.classList.remove("is-on");
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    setTimeout(function () { scrim.hidden = true; }, 320);
    lock(false);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (drawer) {
    bindLines($("[data-cart-lines]", drawer));
    $("[data-close-cart]", drawer).addEventListener("click", closeCart);
    scrim.addEventListener("click", closeCart);
    $("[data-upsell]", drawer).addEventListener("click", function (e) {
      var b = e.target.closest("[data-upsell-add]"); if (!b) return;
      quickAdd(b.dataset.upsellAdd, 0);
    });
  }
  $$("[data-open-cart]").forEach(function (b) { b.addEventListener("click", openCart); });
  window.addEventListener("storage", function (e) { if (e.key === KEY) { cart = load(); render(); document.dispatchEvent(new CustomEvent("cart:change", { detail: cart })); } });
  render();

  /* one entry per sellable size of a list item: [label, variant, inStock, optText, price] */
  function sizesOf(id) {
    if (id.indexOf("glove-") === 0) {
      var g = TF.gloves[id.slice(6)];
      return g.youth.sizes.concat(g.adult.sizes).map(function (s) { return [s[0], s[2], true, s[1], 65]; });
    }
    var a = TF.apparel[id], fit = a.fits.adult || a.fits.one;
    return fit.sizes.map(function (s) { return [a.fits.one ? "Add" : s[0], s[1], s[2], a.fits.one ? "One size" : "Adult " + s[0], fit.price]; });
  }
  function quickAdd(id, idx) {
    var it = TF.list.filter(function (x) { return x.id === id; })[0], s = sizesOf(id)[idx];
    if (!it || !s || !s[2]) return;
    add({ v: s[1], key: id, title: it.title, opt: s[3], price: s[4], img: it.img, url: it.url });
    toast(it.title + ", " + s[3] + " added");
    openCart();
  }

  /* ---------- product cards ---------- */
  var COLOURS = { pink: "#F8498C", mint: "#4ECFC6", black: "#141414", white: "#FFFFFF" };
  var TAGS = { chaos: ["pink", "mint", "black"], havoc: ["white", "pink"], mintee: ["white", "mint"], og: ["white", "black"], "tee-mintee": ["white", "mint"], "tee-og": ["black", "white"], "hat-mintee": ["white", "black", "mint"], "hat-og": ["black", "white"] };
  TF.list.forEach(function (it) { it.tags = TAGS[it.cat === "gloves" ? it.c : it.id] || []; });
  function card(it, opts) {
    opts = opts || {};
    var sizes = sizesOf(it.id);
    var quick = sizes.map(function (s, i) {
      return '<button class="qbtn" type="button" data-qa="' + it.id + '" data-i="' + i + '"' + (s[2] ? "" : " disabled") + ' aria-label="Add ' + esc(it.title) + ", " + esc(s[3]) + (s[2] ? "" : ", sold out") + '">' + esc(s[0]) + "</button>";
    }).join("");
    var tag = sizes.every(function (s) { return !s[2]; }) ? "Sold out" : "";
    return '<li class="pcard' + (opts.rv === false ? "" : " rv") + '">' +
      (it.cut
        ? '<a class="pcard-media pcard-media--cut" style="--bg:' + it.bg + '" href="' + it.url + '" tabindex="-1" aria-hidden="true">' +
          (tag ? '<span class="pcard-tag">' + tag + "</span>" : "") +
          '<img src="' + it.cut + '" width="443" height="900" alt="" loading="lazy">' +
          '<img src="' + it.cut2 + '" width="443" height="900" alt="" loading="lazy"></a>'
        : '<a class="pcard-media" href="' + it.url + '" tabindex="-1" aria-hidden="true">' +
          (tag ? '<span class="pcard-tag">' + tag + "</span>" : "") +
          '<img src="' + pic(it.img) + '" srcset="' + pic(it.img, 600) + " 600w, " + pic(it.img, 1200) + ' 1200w" sizes="(max-width: 1000px) 50vw, 25vw" width="600" height="600" alt="" loading="lazy">' +
          '<img src="' + pic(it.img2) + '" width="600" height="600" alt="" loading="lazy"></a>') +
      '<div class="pcard-quick" role="group" aria-label="Quick add ' + esc(it.title) + '"><p>Quick add</p>' + quick + "</div>" +
      '<div class="pcard-body"><div><a href="' + it.url + '"><h3 class="pcard-title">' + esc(it.title) + "</h3></a>" +
      '<p class="pcard-sub">' + esc(it.sub) + '</p><div class="dots" aria-label="' + esc(it.colours) + '">' + it.tags.map(function (t) { return '<i style="--d:' + COLOURS[t] + '"></i>'; }).join("") + "</div></div>" +
      '<p class="pcard-price">' + (it.from ? "<small>from</small>" : "") + money(it.price) + "</p></div></li>";
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-qa]"); if (!b || b.disabled) return;
    quickAdd(b.dataset.qa, Number(b.dataset.i));
  });
  function grid(el, items) { el.innerHTML = items.map(function (it) { return card(it); }).join(""); reveal(el); }
  $$("[data-grid]").forEach(function (el) {
    var k = el.dataset.grid;
    var items = k === "gloves" ? TF.list.filter(function (x) { return x.cat === "gloves"; })
      : k === "apparel" ? TF.list.filter(function (x) { return x.cat !== "gloves"; }) : [];
    if (items.length) grid(el, items);
  });

  /* ---------- search ---------- */
  var search = $("#search"), sq = $("#search-q"), sres = $("[data-search-results]"), shint = $("[data-search-hint]"), sact = -1;
  function runSearch() {
    var t = sq.value.trim().toLowerCase(), toks = t.split(/\s+/).filter(Boolean);
    var hits = TF.list.filter(function (it) {
      var w = (it.words + " " + it.tags.join(" ") + " " + it.cat).toLowerCase();
      return toks.every(function (k) { return w.indexOf(k) >= 0; });
    });
    shint.textContent = !t ? "Popular right now" : hits.length ? hits.length + (hits.length === 1 ? " result" : " results") + " for “" + sq.value.trim() + "”" : "Nothing for “" + sq.value.trim() + "”. Try “pink”, “youth” or “hat”.";
    sact = -1;
    sres.innerHTML = hits.slice(0, 8).map(function (it, i) {
      return '<li role="option" id="sr-' + i + '"><a href="' + it.url + '"><img src="' + pic(it.img) + '" alt="" width="600" height="600"><div><b>' + esc(it.title) + "</b><span>" + esc(it.sub) + " · " + (it.from ? "from " : "") + money(it.price) + "</span></div></a></li>";
    }).join("");
  }
  function openSearch() {
    if (!search) return;
    lastFocus = document.activeElement;
    search.hidden = false; lock(true); sq.value = ""; runSearch();
    sq.focus();
  }
  function closeSearch() {
    if (!search || search.hidden) return;
    search.hidden = true; lock(false);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  if (search) {
    sq.addEventListener("input", runSearch);
    sq.addEventListener("keydown", function (e) {
      var links = $$("a", sres);
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        if (!links.length) return;
        sact = (sact + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length;
        links.forEach(function (a, i) { a.classList.toggle("is-active", i === sact); });
        sq.setAttribute("aria-activedescendant", "sr-" + sact);
      } else if (e.key === "Enter" && links.length) {
        e.preventDefault();
        location.href = links[Math.max(0, sact)].href;
      }
    });
    search.addEventListener("click", function (e) { if (e.target === search) closeSearch(); });
    $("[data-close-search]", search).addEventListener("click", closeSearch);
  }
  $$("[data-open-search]").forEach(function (b) { b.addEventListener("click", openSearch); });

  /* ---------- size finder ---------- */
  var finder = $("#finder");
  var chart = TF.sizeChart;
  function pickSize(a, b) {
    var best = null, bd = 1e9;
    chart.forEach(function (r) {
      var d = Math.abs(a - r[2]) / 0.8 + (b ? Math.abs(b - r[3]) / 0.5 : 0);
      if (d < bd) { bd = d; best = r; }
    });
    return best;
  }
  var finderGlove = "chaos";
  function runFinder() {
    var ra = $("[data-range-a]", finder), rb = $("[data-range-b]", finder);
    var a = Number(ra.value), b = Number(rb.value), useB = b > 7.5;
    [ra, rb].forEach(function (r) { r.style.setProperty("--p", ((r.value - r.min) / (r.max - r.min) * 100) + "%"); });
    $("[data-out-a]", finder).textContent = a.toFixed(1) + " cm";
    $("[data-out-b]", finder).textContent = useB ? b.toFixed(1) + " cm" : "skip";
    var r = pickSize(a, useB ? b : 0);
    $("[data-finder-size]", finder).textContent = r[1];
    var why = "Your hand length of " + a.toFixed(1) + " cm is closest to " + r[1] + " (" + r[2].toFixed(1) + " cm)";
    if (a > chart[chart.length - 1][2] + 0.4) why = "Adult XL is our largest size, made for a " + chart[chart.length - 1][2].toFixed(1) + " cm hand";
    if (a < chart[0][2] - 0.4) why = "Youth M is our smallest size, made for a " + chart[0][2].toFixed(1) + " cm hand";
    $("[data-finder-why]", finder).textContent = why + (useB ? ", with your palm width counted too." : ".");
    $$("tr", $("[data-chart]", finder)).forEach(function (tr) { tr.classList.toggle("is-pick", tr.dataset.code === r[0]); });
    var go = $("[data-finder-go]", finder);
    go.href = "product.html?p=glove&c=" + finderGlove + "&size=" + r[0];
    $("span", go).textContent = "Shop " + TF.gloves[finderGlove].name + " in " + r[1];
    finder.dataset.size = r[0];
  }
  function openFinder(glove) {
    if (!finder) return;
    finderGlove = TF.gloves[glove] ? glove : (TF.gloves[(document.body.dataset.glove || "")] ? document.body.dataset.glove : "chaos");
    runFinder();
    if (typeof finder.showModal === "function") finder.showModal(); else finder.setAttribute("open", "");
    lock(true);
  }
  if (finder) {
    $("[data-chart]", finder).innerHTML = chart.map(function (r) {
      return '<tr data-code="' + r[0] + '"><th scope="row">' + r[1] + "</th><td>" + r[2].toFixed(1) + "</td><td>" + r[3].toFixed(1) + "</td><td>" + r[4].toFixed(1) + "</td></tr>";
    }).join("");
    $$("input[type=range]", finder).forEach(function (r) { r.addEventListener("input", runFinder); });
    $("[data-close-finder]", finder).addEventListener("click", function () { finder.close(); });
    finder.addEventListener("click", function (e) { if (e.target === finder) finder.close(); });
    finder.addEventListener("close", function () { lock(false); });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-open-size]"); if (!b) return;
    menu(false);
    openFinder(b.dataset.openSize);
  });

  /* ---------- keyboard ---------- */
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    closeSearch(); closeCart(); menu(false);
  });

  /* ---------- newsletter (concept: shows the success state, sends nothing) ---------- */
  $$(".news-form").forEach(function (f) {
    f.addEventListener("submit", function (e) {
      e.preventDefault();
      var inp = $("input", f), msg = $(".news-msg", f), ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(inp.value.trim());
      msg.textContent = ok ? "You’re on the list. New colourways land in your inbox first." : "That email doesn’t look right. Check it and try again.";
      msg.style.color = ok ? "" : "#B3123B";
      if (ok) { inp.value = ""; inp.blur(); }
      else inp.focus();
    });
  });

  /* ---------- reveal ---------- */
  var io = "IntersectionObserver" in window && !reduce ? new IntersectionObserver(function (ents) {
    ents.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }) : null;
  function reveal(scope) {
    $$(".rv:not(.is-in)", scope || document).forEach(function (el, i) {
      if (!io) { el.classList.add("is-in"); return; }
      el.style.transitionDelay = el.style.transitionDelay || (Math.min(i % 4, 3) * 70) + "ms";
      io.observe(el);
    });
  }
  reveal();

  window.TFUI = { $: $, $$: $$, esc: esc, money: money, pic: pic, toast: toast, lock: lock, add: add, setQty: setQty,
    cart: function () { return cart; }, subtotal: subtotal, count: count, permalink: permalink, shipHTML: shipHTML, lineHTML: lineHTML,
    emptyHTML: emptyHTML, bindLines: bindLines, openCart: openCart, card: card, grid: grid, sizesOf: sizesOf, reveal: reveal,
    openFinder: openFinder, reduce: reduce, colours: COLOURS };
})();
