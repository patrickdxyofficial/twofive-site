/* Two Five Baseball catalogue. Handles, variant IDs, prices and stock read from the store's public
   product feed on 08-12-26. If the store changes a variant, change it here. */
window.TF = {
  store: "https://twofivebaseball.com.au",
  freeShip: 100,
  email: "twofivebaseball@outlook.com",
  facebook: "https://www.facebook.com/share/1B46WUbety/",
  order: ["chaos", "havoc", "mintee", "og"],

  gloves: {
    chaos: {
      name: "CHAOS!", tagline: "Our loudest colourway yet", colours: "Hot pink, mint and black",
      swatch: ["#F8498C", "#4ECFC6", "#141414"], accent: "#F8498C",
      youth: { handle: "the-og-batting-gloves-youth-copy", sizes: [["YM", "Youth M", 51441005363513], ["YL", "Youth L", 51441005396281]] },
      adult: { handle: "chaos-batting-gloves-adult", sizes: [["S", "Adult S", 51441009164601], ["M", "Adult M", 51441009197369], ["L", "Adult L", 51441009230137], ["XL", "Adult XL", 51441009262905]] }
    },
    havoc: {
      name: "HAVOC!", tagline: "Clean, loud and ready to work", colours: "White and hot pink",
      swatch: ["#FFFFFF", "#F8498C", "#F8498C"], accent: "#F8498C",
      youth: { handle: "havoc-batting-gloves-youth", sizes: [["YM", "Youth M", 51441071325497], ["YL", "Youth L", 51441071358265]] },
      adult: { handle: "the-xx-batting-gloves-youth-copy", sizes: [["S", "Adult S", 51441008673081], ["M", "Adult M", 51441008705849], ["L", "Adult L", 51441008738617], ["XL", "Adult XL", 51441008771385]] }
    },
    mintee: {
      name: "Min-Tee", tagline: "Because who doesn’t like mint", colours: "White and mint",
      swatch: ["#FFFFFF", "#4ECFC6", "#4ECFC6"], accent: "#2FB8AE",
      youth: { handle: "min-tee-batting-gloves-youth-large", sizes: [["YM", "Youth M", 51066580468025], ["YL", "Youth L", 51066580500793]] },
      adult: { handle: "min-tee-batting-gloves-youth-medium", sizes: [["S", "Adult S", 51066614743353], ["M", "Adult M", 51066614776121], ["L", "Adult L", 51066614808889], ["XL", "Adult XL", 51066614841657]] }
    },
    og: {
      name: "The OG", tagline: "Black and white", colours: "White and black",
      swatch: ["#FFFFFF", "#141414", "#141414"], accent: "#141414",
      youth: { handle: "the-og-batting-gloves-youth", sizes: [["YM", "Youth M", 51066624639289], ["YL", "Youth L", 51066624672057]] },
      adult: { handle: "min-tee-batting-gloves-adult-copy", sizes: [["S", "Adult S", 51066618052921], ["M", "Adult M", 51066618085689], ["L", "Adult L", 51066618118457], ["XL", "Adult XL", 51066618151225]] }
    }
  },

  /* tees: [label, variant id, in stock] */
  apparel: {
    "tee-mintee": {
      title: "The Min-Tee Shirt", kind: "Tee", colour: "White with mint print", views: ["front", "back"],
      blurb: "White tee, mint TF on the chest, Life’s short, don’t bunt! across the back. Screen printed locally on the Gold Coast.",
      fits: {
        adult: { handle: "the-og-t-shirt-adult-copy-1", price: 45, sizes: [["XS", 51066668515641, true], ["S", 51066668548409, true], ["M", 51066668581177, false], ["L", 51066668613945, true], ["XL", 51066668646713, true], ["2XL", 51066668679481, false]] },
        youth: { handle: "the-og-t-shirt-youth-copy", price: 40, sizes: [["12", 51066666254649, true], ["14", 51066666221881, true]] }
      }
    },
    "tee-og": {
      title: "The OG T Shirt", kind: "Tee", colour: "Black with white print", views: ["front", "back"],
      blurb: "Black tee, white TF on the chest, Life’s short, don’t bunt! across the back. Screen printed locally on the Gold Coast.",
      fits: {
        adult: { handle: "the-og-t-shirt-youth", price: 45, sizes: [["XS", 51066652066105, true], ["S", 51066652098873, true], ["M", 51066652131641, false], ["L", 51066652164409, true], ["XL", 51066652197177, true], ["2XL", 51066652229945, true]] },
        youth: { handle: "the-og-t-shirt-adult-copy", price: 40, sizes: [["12", 51066663534905, true], ["14", 51066663502137, false]] }
      }
    },
    "hat-mintee": {
      title: "The Min-Tee Hat", kind: "Hat", colour: "White front, black mesh, mint embroidery", views: ["front", "side", "back"],
      blurb: "Five-panel trucker with a white front, black mesh back and a flat black brim. Mint TF and TWO FIVE BASEBALL embroidered on the front. Snapback, one size.",
      fits: { one: { handle: "the-min-tee-hat", price: 49, sizes: [["One size", 51066697843001, true]] } }
    },
    "hat-og": {
      title: "The OG Hat", kind: "Hat", colour: "All black, white embroidery", views: ["front", "side", "back"],
      blurb: "All-black trucker with a mesh back and a flat brim. White TF and TWO FIVE BASEBALL embroidered on the front. Snapback, one size.",
      fits: { one: { handle: "the-og-hat", price: 49, sizes: [["One size", 51066697482553, true]] } }
    }
  },

  /* hand measurements in cm, from the Two Five size chart: size, A hand length, B palm width, C wrist width */
  sizeChart: [
    ["YM", "Youth M", 22.3, 8.3, 7.8], ["YL", "Youth L", 23.1, 8.8, 8.3],
    ["S", "Adult S", 24.2, 9.5, 8.5], ["M", "Adult M", 25.0, 10.0, 9.0],
    ["L", "Adult L", 25.8, 10.5, 9.5], ["XL", "Adult XL", 26.6, 11.0, 10.0]
  ]
};

/* the block of colour each glove stands on in a card: the colour it shows up best against */
TF.cardBg = { chaos: "var(--mint)", havoc: "var(--ink)", mintee: "var(--pink)", og: "var(--mint)" };

/* one flat list for the shop grid and search */
TF.list = (function () {
  var out = [];
  TF.order.forEach(function (c) {
    var g = TF.gloves[c];
    out.push({ id: "glove-" + c, cat: "gloves", c: c, title: g.name, sub: "Leather batting gloves", colours: g.colours, price: 65, from: false,
      img: "assets/p/" + c + "-back", img2: "assets/p/" + c + "-palm", url: "product.html?p=glove&c=" + c,
      cut: "assets/cut/" + c + "-back-900.webp", cut2: "assets/cut/" + c + "-palm-900.webp", bg: TF.cardBg[c],
      words: [g.name, g.tagline, g.colours, "batting gloves", "leather", "youth", "adult", c].join(" ") });
  });
  Object.keys(TF.apparel).forEach(function (k) {
    var a = TF.apparel[k], cat = a.kind === "Hat" ? "hats" : "tees";
    var prices = Object.keys(a.fits).map(function (f) { return a.fits[f].price; });
    out.push({ id: k, cat: cat, c: k.split("-")[1], title: a.title, sub: a.kind === "Hat" ? "Trucker hat" : "Tee", colours: a.colour,
      price: Math.min.apply(null, prices), from: prices.length > 1, img: "assets/p/" + k + "-front", img2: "assets/p/" + k + "-" + a.views[1],
      url: "product.html?p=" + k, words: [a.title, a.kind, a.colour, a.blurb].join(" ") });
  });
  return out;
})();
