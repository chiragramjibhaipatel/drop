/* preview-loader.js — used only by @dsCard preview pages.
   Loads the compiled _ds_bundle.js if present; otherwise fetches and transpiles the
   component sources directly so previews work before the bundle is generated. */
(function () {
  function scan(names) {
    for (const k of Object.getOwnPropertyNames(window)) {
      let v; try { v = window[k]; } catch (e) { continue; }
      try {
        if (v && typeof v === "object" && v !== window && !(v instanceof Window) && names.every(function (n) { return typeof v[n] === "function"; })) return v;
      } catch (e) { continue; }
    }
    return null;
  }
  var ORDER = [
    "actions/Button.jsx", "forms/TextInput.jsx", "forms/SubscribeForm.jsx",
    "content/Kicker.jsx", "content/SectionHeading.jsx", "content/Chip.jsx",
    "quirks/HonkHorn.jsx", "content/NowCard.jsx", "content/BuildCard.jsx",
    "content/LogRow.jsx", "content/Hairline.jsx",
    "navigation/NavBar.jsx", "quirks/PalettePicker.jsx"
  ];
  var PROBE = ["Button", "Kicker", "LogRow"];
  window.loadDS = async function (componentsBase) {
    var root = componentsBase.replace(/components\/?$/, "");
    try {
      var r = await fetch(root + "_ds_bundle.js");
      if (r.ok) { new Function(await r.text())(); }
    } catch (e) {}
    var found = scan(PROBE);
    if (found) return found;
    var NS = {};
    var mods = {};
    for (var i = 0; i < ORDER.length; i++) {
      var rel = ORDER[i];
      var url = new URL(componentsBase + rel, location.href).href;
      var src = await (await fetch(url)).text();
      var code = Babel.transform(src, { filename: rel, presets: [["env", { modules: "commonjs" }], ["react", { runtime: "classic" }]] }).code;
      var module = { exports: {} };
      var makeReq = function (u) {
        return function (spec) {
          if (spec === "react") return window.React;
          var resolved = new URL(spec, u).href;
          if (!mods[resolved]) throw new Error("preview-loader: " + spec + " not loaded before " + u);
          return mods[resolved].exports;
        };
      };
      new Function("module", "exports", "require", "React", code)(module, module.exports, makeReq(url), window.React);
      mods[url] = module;
      Object.assign(NS, module.exports);
    }
    return NS;
  };
})();
