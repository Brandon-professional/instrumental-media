(() => {
  const $ = (id) => document.getElementById(id);
  const tiers = ["Simple", "Polished", "Engaging", "Pro", "Epic"];
  const rates = [
    [35, 55, 95, 149, 249],
    [149, 229, 449, 669, 999],
  ];
  const savings = [
    [0, 15, 17, 15, 14],
    [0, 13, 16, 15, 21],
  ];
  // Label, short price, long price, revision points, first tier including service.
  const services = [
    ["Licensed music and mix", 10, 40, 1, 1],
    ["Transitions, titles and lower thirds", 10, 40, 1, 1],
    ["Audio cleanup", 10, 35, 1, 1],
    ["Captions", 15, 50, 1, 2],
    ["Sound effects", 10, 45, 1, 2],
    ["Retention pacing (hook, punch-ins and pattern breaks)", 15, 100, 2, 2],
    ["B-roll or stock inserts", 10, 75, 1, 2],
    ["Color grade", 15, 60, 1, 3],
    [
      ["Motion graphic cards (up to 3)", "Motion graphic cards (up to 5)"],
      35,
      150,
      2,
      3,
    ],
    [["Cover frame", "Thumbnail"], 10, 45, 1, 3],
    [
      "Advanced animation or VFX (up to three 20-second sequences)",
      60,
      250,
      2,
      4,
    ],
    ["Story build from raw footage, including multicam", 30, 125, 2, 4],
    [["Branded end card", "Branded intro and outro"], 25, 100, 1, 4],
  ];
  const cash = (x) =>
    x.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: Number.isInteger(x) ? 0 : 2,
    });
  const line = (a, b) =>
    '<div class="line"><span>' + a + "</span><b>" + b + "</b></div>";
  const cents = (x) => Math.round((x + 1e-8) * 100) / 100;
  const rounds = (n) => n + " revision round" + (n === 1 ? "" : "s");
  const pointsToRounds = (n) => 1 + [3, 6, 10, 15].filter((x) => n >= x).length;
  const numeric = (id, min) => Math.max(min, $(id).valueAsNumber || min);
  const integer = (id, min) => Math.floor(numeric(id, min));
  const options = tiers.map((x) => "<option>" + x + "</option>").join("");
  $("tier").innerHTML = options + "<option>Custom</option>";
  $("shortTier").innerHTML = options + "<option>Match main edit</option>";
  let extras = new Set(),
    bundle = null;
  const tier = () => $("tier").selectedIndex;
  const base = () => tier() % 5;
  const long = () =>
    Number($("format").selectedIndex === 1 || numeric("length", 1) > 90);
  const label = (i, f) =>
    Array.isArray(services[i][0]) ? services[i][0][f] : services[i][0];
  const included = (i, t) => services[i][4] <= t;
  const active = (i, t) => included(i, t) || extras.has(i);
  function cards() {
    const f = long();
    $("standard").textContent =
      "Standard turnaround is " + (f ? "5" : "3") + " business days.";
    $("scope").textContent =
      (f
        ? "Up to 15 finished minutes and 60 minutes of footage (3 hours for Epic)."
        : "One vertical clip up to 60 seconds from 10 minutes of footage. Order five or more for 15% off.") +
      " Each package includes the previous one. Savings compare the package with selecting its services individually.";
    const plans = $("plans");
    const expanded = [
      ...plans.querySelectorAll("[data-disclose]:not([hidden])"),
    ].map((p) => p.id);
    const summaries = [
      "Clean cuts and sound.",
      "Music, titles and audio cleanup.",
      "Captions, B-roll and pacing.",
      "Grading and motion graphics.",
      "Animation and storytelling.",
    ];
    plans.innerHTML = tiers
      .map((name, t) => {
        const items = [
          "Cut to the story",
          "Remove mistakes and dead air",
          "Level audio",
          "Basic color",
          "Title card and export",
          ...services.flatMap((s, i) => (included(i, t) ? [label(i, f)] : [])),
        ];
        return (
          '<article class="pkg ' +
          (t === 2 ? "pick" : "") +
          '"><h3>' +
          name +
          "</h3><strong>" +
          cash(rates[f][t]) +
          "</strong>" +
          rounds(t + 1) +
          (t ? '<span class="saving">Save ' + savings[f][t] + "%</span>" : "") +
          '<p class="short-summary">' +
          summaries[t] +
          '</p><div data-disclose="See what&#39;s included" id="includes-' +
          name.toLowerCase() +
          '"><ul>' +
          items.map((v) => "<li>" + v + "</li>").join("") +
          '</ul></div><button type="button" data-reveal data-opens="builder" aria-controls="builder" aria-expanded="' +
          !$("builder").hidden +
          '" class="btn" aria-pressed="' +
          (tier() === t) +
          '" data-tier="' +
          t +
          '">Choose ' +
          name +
          "</button></article>"
        );
      })
      .join("");
    disclosures.init(plans);
    expanded.forEach((id) => disclosures.set($(id), true, false));
  }
  function controls() {
    const f = long();
    cards();
    $("volume").hidden = !!f;
    $("shortsOffer").hidden = $("builderOffer").hidden = !f;
    $("rushText").textContent =
      "Rush delivery in " + (f ? 48 : 24) + " hours (+35%)";
    $("extra-prices").textContent =
      "Rush +35% · Extra rounds " + cash(f ? 45 : 15) + " each";
    $("roundPrice").textContent =
      "Extra rounds (" + cash(f ? 45 : 15) + " each)";
    $("extras").innerHTML = services
      .map(
        (s, i) =>
          '<label class="choice"><input type="checkbox" value="' +
          i +
          '" ' +
          (included(i, base()) ? "disabled " : "") +
          (active(i, base()) ? "checked" : "") +
          "><span>" +
          label(i, f) +
          "<small>" +
          s[3] +
          " pt" +
          (s[3] > 1 ? "s" : "") +
          "</small></span><span>" +
          (included(i, base()) ? "Included" : "+" + cash(s[1 + f])) +
          "</span></label>",
      )
      .join("");
    render();
  }
  function quote(t = base(), b = bundle) {
    const f = long(),
      rows = [],
      qty = f ? 1 : integer("qty", 1);
    const duration = numeric("length", 1),
      minutes = $("format").selectedIndex ? duration : duration / 60;
    const raw = numeric("raw", 0),
      limit = f ? (t === 4 ? 180 : 60) : 10;
    let unit = rates[f][t],
      points = 0;
    rows.push([
      (tier() === 5 && t === 0 ? "Custom" : tiers[t]) +
        (f ? " · Long form" : " · Short form"),
      cash(unit),
    ]);
    services.forEach((s, i) => {
      if (!active(i, t)) return;
      points += s[3];
      if (!included(i, t)) {
        unit += s[1 + f];
        rows.push([label(i, f), cash(s[1 + f])]);
      }
    });
    const lengthPct = f
      ? 20 * Math.ceil(Math.max(0, minutes - 15) / 5)
      : duration > 60
        ? 25
        : 0;
    const lengthCharge = cents((unit * lengthPct) / 100);
    if (lengthPct)
      rows.push(["Extra length (+" + lengthPct + "%)", cash(lengthCharge)]);
    const rawCharge = f ? 25 * Math.ceil(Math.max(0, raw - limit) / 60) : 0;
    if (rawCharge) rows.push(["Extra footage", cash(rawCharge)]);
    let subtotal = cents((unit + lengthCharge + rawCharge) * qty);
    if (qty > 1) rows.push([qty + " shorts", cash(subtotal)]);
    if ($("founding").checked) {
      const off = cents(subtotal * 0.2);
      subtotal = cents(subtotal - off);
      rows.push(["Founding rate (20%, pending confirmation)", "−" + cash(off)]);
    } else if (qty >= 5) {
      const off = cents(subtotal * 0.15);
      subtotal = cents(subtotal - off);
      rows.push(["Volume discount (15%)", "−" + cash(off)]);
    }
    if (f && b) {
      const st = b.tier === 5 ? t : b.tier;
      const retail = rates[0][st] * b.qty,
        off = retail * 0.25;
      subtotal += retail - off;
      rows.push(
        [
          b.qty + " × " + tiers[st] + " short · " + rounds(st + 1) + " each",
          cash(retail),
        ],
        ["Same footage (25%)", "−" + cash(off)],
      );
    }
    if ($("rush").checked) {
      const rush = cents(subtotal * 0.35);
      subtotal += rush;
      rows.push(["Rush (" + (f ? 48 : 24) + " h)", cash(rush)]);
    }
    const extra = integer("extra", 0),
      fee = extra * (f ? 45 : 15);
    if (extra) rows.push([rounds(extra) + " added", cash(fee)]);
    const total = cents(subtotal + fee);
    const deposit =
      total >= 300
        ? Math.ceil(Math.round(total * 100) / 2) / 100
        : Math.min(50, total);
    return {
      total,
      deposit,
      balance: cents(total - deposit),
      points,
      limit,
      rows,
      extra,
      qty,
      manual: !f && raw > limit,
    };
  }
  function suggest(q) {
    const btn = $("suggest");
    btn.hidden = true;
    if (tier() !== 5) return;
    // Preserve every unmatched add-on and the selected shorts tier when switching.
    const fixed = bundle?.tier === 5 ? { ...bundle, tier: base() } : bundle;
    const sorted = tiers
      .slice(1)
      .map((name, i) => {
        const t = i + 1,
          alt = quote(t, fixed);
        const covered = services.every(
          (s, j) => !included(j, t) || extras.has(j),
        );
        return { t, name, total: alt.total, covered };
      })
      .filter((a) => a.covered || q.total > rates[long()][a.t])
      .sort((a, b) => a.total - b.total || b.t - a.t);
    if (!sorted.length) return;
    const best = sorted[0];
    btn.hidden = false;
    btn.textContent =
      "Switch to " +
      best.name +
      (best.total < q.total
        ? " and save " + cash(cents(q.total - best.total))
        : " with your extras for " + cash(best.total));
    btn.onclick = () => {
      bundle = fixed;
      choose(best.t, true);
    };
  }
  function render() {
    const f = long(),
      q = quote(),
      over = f && !$("format").selectedIndex;
    $("allowance").textContent =
      (over ? "Over 90 seconds uses long-form rates for one edit. " : "") +
      (f
        ? "Includes 15 finished minutes and " +
          q.limit +
          " raw minutes. Each additional five minutes or part adds 20%. Each extra hour of footage started adds $25."
        : "Per clip, 61–90 seconds adds 25%. More than 90 seconds switches to long-form pricing. Extra footage beyond 10 minutes per clip needs a quote.");
    $("receipt").innerHTML =
      q.rows.map((r) => line(...r)).join("") +
      line("Revision points", q.points);
    $("bundle").textContent = $("editBundle").textContent = bundle
      ? "Edit shorts"
      : "Add shorts";
    const summary =
      rounds(pointsToRounds(q.points)) +
      " included" +
      (q.qty > 1 ? " per clip" : "") +
      " · " +
      q.points +
      " points" +
      (q.extra ? " + " + rounds(q.extra) + " purchased" : "");
    const timing = $("rush").checked
      ? f
        ? "48 hours"
        : "24 hours"
      : f
        ? "5 business days"
        : "3 business days";
    const payment = q.manual
      ? "Deposit confirmed after footage review"
      : cash(q.deposit) + " at booking · " + cash(q.balance) + " on delivery";
    $("live").innerHTML =
      "<strong>" +
      cash(q.total) +
      "</strong> USD" +
      (q.manual ? " + footage quote" : "") +
      "<b>" +
      summary +
      "</b><small>" +
      payment +
      "</small><small>Turnaround · " +
      timing +
      "</small>";
    suggest(q);
    const brief = [
      "Please confirm my editing quote.",
      ...q.rows.map((r) => r.join(" — ")),
      "Finished length " +
        $("length").value +
        ($("format").selectedIndex ? " min" : " sec") +
        (q.qty > 1 ? " each" : ""),
      "Raw minutes " + ($("raw").value || "TBD"),
      f && bundle ? $("moments").options[bundle.moments].text : "",
      summary,
      "Estimate " + cash(q.total) + (q.manual ? " plus footage review" : ""),
      payment,
      "Turnaround · " + timing,
      "Revision requests within 14 days of delivery.",
      $("notes").value,
    ];
    $("email").href =
      "mailto:brandon.patt.19@gmail.com?subject=Video%20editing%20request&body=" +
      encodeURIComponent(brief.filter(Boolean).join("\n"));
    const bad = ["raw", "length", "extra", ...(!f ? ["qty"] : [])].some(
      (id) => !$(id).checkValidity(),
    );
    if (bad) $("email").removeAttribute("href");
    $("email").textContent = bad ? "Check your numbers" : "Request this edit";
  }
  function choose(t, keep = false) {
    $("tier").selectedIndex = t;
    if (!keep) extras.clear();
    else for (const i of extras) if (included(i, t)) extras.delete(i);
    controls();
  }
  function preview() {
    const b = {
      qty: integer("counts", 1),
      tier: $("shortTier").selectedIndex,
      moments: $("moments").selectedIndex,
    };
    const retail = rates[0][b.tier === 5 ? base() : b.tier] * b.qty;
    $("preview").innerHTML =
      "<strong>" +
      cash(quote(base(), b).total) +
      "</strong> order total<b>Shorts " +
      cash(retail * 0.75) +
      " · Save " +
      cash(retail * 0.25) +
      "</b>";
    $("apply").disabled = !$("counts").checkValidity();
    return b;
  }
  function openBundle() {
    $("shortTier").selectedIndex = bundle?.tier ?? 5;
    $("shortTier").options[5].text = "Match main edit (" + tiers[base()] + ")";
    $("counts").value = bundle?.qty ?? 1;
    $("moments").selectedIndex = bundle?.moments ?? 0;
    $("apply").textContent = bundle
      ? "Update bundle"
      : "Add shorts to my package";
    $("skip").textContent = bundle
      ? "Remove shorts"
      : "No thanks, just the long-form video";
    preview();
    $("popup").showModal();
  }
  function revealBuilder(t) {
    if (tier() !== t) choose(t);
    const panel = $("builder");
    disclosures.set(panel, true);
    $("tier").focus({ preventScroll: true });
    panel.scrollIntoView({ block: "start" });
  }
  function format(f) {
    $("format").selectedIndex = f;
    $("length").value = f ? 15 : 60;
    $("unit").textContent = f ? "Finished minutes" : "Finished seconds";
    Array.from($("formats").children).forEach((b, i) =>
      b.setAttribute("aria-pressed", String(i === f)),
    );
    controls();
  }
  for (const id of ["length", "qty", "extra", "counts"]) $(id).required = true;
  $("formats").onclick = (e) => {
    if (e.target.tagName === "BUTTON") {
      const f = Array.from($("formats").children).indexOf(e.target);
      if (f !== $("format").selectedIndex || f !== long()) format(f);
    }
  };
  $("format").onchange = () => format($("format").selectedIndex);
  $("plans").onclick = (e) => {
    if (e.target.dataset.tier) {
      revealBuilder(+e.target.dataset.tier);
    }
  };
  $("tier").onchange = () => choose(tier());
  document
    .querySelectorAll(".btn[data-reveal]:not([data-tier])")
    .forEach((b) => (b.onclick = () => revealBuilder(5)));
  $("extras").onchange = (e) => {
    const i = +e.target.value;
    if (e.target.checked) extras.add(i);
    else extras.delete(i);
    render();
  };
  $("length").oninput = controls;

  for (const id of ["qty", "raw", "extra", "notes", "rush", "founding"])
    $(id).oninput = render;
  const triggers = [$("bundle"), $("editBundle")];
  triggers.forEach(
    (b) =>
      (b.onclick = () => {
        openBundle();
        triggers.forEach((x) => x.setAttribute("aria-expanded", "true"));
      }),
  );
  $("popup").onclose = () =>
    triggers.forEach((x) => x.setAttribute("aria-expanded", "false"));
  $("shortTier").onchange = preview;
  $("counts").oninput = preview;
  $("apply").onclick = () => {
    bundle = preview();
    $("popup").close();
    if ($("builder").hidden) revealBuilder(tier());
    render();
  };
  $("skip").onclick = () => {
    bundle = null;
    $("popup").close();
    render();
  };
  format(0);
})();
