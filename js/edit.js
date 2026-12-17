(() => {
  const $ = (id) => document.getElementById(id);
  const names = ["Simple", "Polished", "Dynamic", "Cinematic", "Epic"];
  const prices = [
    [35, 65, 110, 175, 300],
    [100, 200, 350, 600, 1000],
  ];
  // Service name, short rate, long rate, first package including it.
  const services = [
    ["Background music", 10, 25, 1],
    ["Color correction", 10, 30, 1],
    ["Basic transitions", 10, 25, 1],
    ["Titles and text", 15, 35, 1],
    ["Animated captions", 25, 75, 2],
    ["Sound effects", 15, 50, 2],
    ["B-roll integration", 20, 75, 2],
    ["Zooms and emphasis", 10, 30, 2],
    ["Advanced transitions", 25, 75, 3],
    ["Cinematic color grading", 30, 100, 3],
    ["Motion graphics", 40, 150, 3],
    ["Advanced sound design", 30, 100, 3],
    ["Custom animation", 75, 250, 4],
    ["Visual effects", 100, 300, 4],
    ["Motion tracking", 45, 150, 4],
    ["Story restructuring", 50, 175, 4],
    ["Standard captions", 10, 30, 2],
    ["Audio cleanup", 15, 40, 9],
    ["Thumbnail design", 25, 35, 9],
    ["Extra aspect ratio", 15, 40, 9],
  ];
  const upgrades = [
    [1, 9],
    [2, 8],
    [16, 4],
    [5, 11],
  ];
  const lengths = [
    [
      [1, 35, 10],
      [3, 60, 20],
    ],
    [
      [10, 100, 45],
      [20, 175, 75],
      [30, 250, 105],
      [60, 400, 180],
    ],
  ];
  const discounts = [0, 15, 25, 35];
  const money = (x) =>
    x.toLocaleString("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: Number.isInteger(x) ? 0 : 2,
    });
  const row = (a, b) =>
    '<div class="line"><span>' + a + "</span><b>" + b + "</b></div>";
  const rounds = (n) => n + " revision round" + (n === 1 ? "" : "s");
  let format = 0,
    tier = 0,
    extras = new Set(),
    count = 0,
    shortTier = null,
    moments = 0,
    seen = false;
  const popup = $("popup");
  const options = names.map((n) => "<option>" + n + "</option>").join("");
  $("tier").innerHTML = options + "<option>Custom</option>";
  $("shortTier").innerHTML = options + "<option>Match main package</option>";
  const level = () => (tier === 5 ? 0 : tier);
  function duration() {
    return lengths[format][$("length").selectedIndex];
  }
  function scale() {
    return duration()[1] / prices[format][0];
  }
  function rate(i) {
    return Math.round(prices[format][i] * scale());
  }
  function fee(i) {
    return Math.round(services[i][1 + format] * (i === 18 ? 1 : scale()));
  }
  function upgrade(i) {
    return upgrades.find(([low]) => low === i)?.[1];
  }
  function included(i, t = level()) {
    return services[i][3] <= t;
  }
  function cost(i) {
    const pair = upgrades.find(([, high]) => high === i);
    return fee(i) - (pair && included(pair[0]) ? fee(pair[0]) : 0);
  }
  function quote(n = count, st = shortTier ?? level()) {
    const base = rate(level());
    const edit = base + [...extras].reduce((sum, i) => sum + cost(i), 0);
    const retail = n * prices[0][st];
    const save = (retail * discounts[n]) / 100;
    const next = names.map((_, i) => rate(i)).find((x) => x > edit);
    const revisions =
      names.filter((_, i) => rate(i) <= edit).length + Math.max(0, n - 1);
    return {
      base,
      edit,
      retail,
      save,
      total: edit + retail - save,
      next,
      revisions,
    };
  }
  function cards() {
    $("scope").textContent =
      "One " +
      (format ? "long-form video" : "short-form video") +
      " up to " +
      (duration()[0] === 1 ? "60 seconds" : duration()[0] + " minutes") +
      ". Each package includes everything in the previous one.";
    $("plans").innerHTML = names
      .map((name, i) => {
        const features = i
          ? services
              .slice(0, 16)
              .filter((s) => s[3] === i)
              .map((s) => s[0])
          : [
              "Cuts and trimming",
              "Pause and mistake removal",
              "Audio leveling",
            ];
        return (
          '<article class="pkg ' +
          (i === 2 ? "pick" : "") +
          '"><h3>' +
          name +
          "</h3><strong>" +
          money(rate(i)) +
          "</strong>" +
          rounds(i + 1) +
          "<ul>" +
          features.map((x) => "<li>" + x + "</li>").join("") +
          '</ul><button class="btn" aria-pressed="' +
          (tier === i) +
          '" data-tier="' +
          i +
          '">Choose ' +
          name +
          "</button></article>"
        );
      })
      .join("");
  }
  function render() {
    const st = shortTier ?? level();
    const { base, edit, retail, save, total, next, revisions } = quote();
    $("tier").selectedIndex = tier;
    $("allowance").textContent =
      "Includes up to " +
      duration()[2] +
      " minutes of raw footage. " +
      ($("raw").valueAsNumber > duration()[2]
        ? "Extra footage requires a separate review fee."
        : "Ask for a quote for additional footage or edits over 60 minutes.");
    $("extras").innerHTML = services
      .map(([name], i) => {
        const high = upgrade(i);
        const replaced =
          high !== undefined && (included(high) || extras.has(high));
        const fixed = included(i) || replaced;
        return (
          '<label class="choice"><input type="checkbox" value="' +
          i +
          '" ' +
          (fixed ? "disabled " : "") +
          (fixed || extras.has(i) ? "checked" : "") +
          "><span>" +
          name +
          "</span><span>" +
          (replaced ? "Upgraded" : fixed ? "Included" : "+" + money(cost(i))) +
          "</span></label>"
        );
      })
      .join("");
    $("bundle").hidden = !format;
    $("bundle").textContent = count
      ? "Change or remove shorts"
      : "+ Bundle shorts";
    $("receipt").innerHTML =
      row(
        (names[tier] || "Custom") +
          " · " +
          (format ? "Long" : "Short") +
          "-form",
        money(base),
      ) +
      [...extras].map((i) => row(services[i][0], money(cost(i)))).join("") +
      (count
        ? row(count + " × " + names[st] + " short", money(retail)) +
          row("Bundle savings (" + discounts[count] + "%)", "−" + money(save))
        : "");
    $("live").innerHTML =
      "<strong>" +
      money(total) +
      "</strong> USD<b>" +
      rounds(revisions) +
      " included</b>" +
      (next
        ? "<small>Add " +
          money(next - edit) +
          " in services for another round.</small>"
        : "") +
      (count
        ? "<small>" + $("moments").options[moments].text + "</small>"
        : "");
    const better = names.findIndex(
      (_, t) =>
        t > level() &&
        rate(t) < edit &&
        [...extras].every((i) => included(i, t)),
    );
    $("suggest").hidden = better < 0;
    if (better >= 0) {
      $("suggest").textContent =
        "Switch to " +
        names[better] +
        " and save " +
        money(edit - rate(better));
      $("suggest").onclick = () => {
        if (count && shortTier === null) shortTier = level();
        selectTier(better);
      };
    }
    const brief = [
      "I’d like a quote for the following edit.",
      $("receipt").innerText,
      $("length").value,
      "Raw footage (minutes) " + ($("raw").value || "TBD"),
      count ? $("moments").options[moments].text : "",
      $("live").querySelector("strong").textContent +
        " estimate, " +
        rounds(revisions),
      $("notes").value,
    ];
    $("email").href =
      "mailto:brandon.patt.19@gmail.com?subject=Video%20editing%20request&body=" +
      encodeURIComponent(brief.filter(Boolean).join("\n"));
  }
  function selectTier(i) {
    tier = i;
    extras.clear();
    cards();
    render();
  }
  function changeFormat(f) {
    if (f === format && $("length").options.length) return;
    format = f;
    $("format").selectedIndex = f;
    Array.from($("formats").children).forEach((btn, i) =>
      btn.setAttribute("aria-pressed", String(i === f)),
    );
    $("length").innerHTML = lengths[f]
      .map(
        ([m]) =>
          "<option>Up to " +
          (m === 1 ? "60 seconds" : m + " minutes") +
          "</option>",
      )
      .join("");
    if (!f) {
      count = 0;
      shortTier = null;
      moments = 0;
    }
    cards();
    render();
    if (f) offer();
  }
  function offer() {
    try {
      seen = seen || sessionStorage.getItem("shorts-offer") === "seen";
    } catch {}
    if (seen) return;
    seen = true;
    try {
      sessionStorage.setItem("shorts-offer", "seen");
    } catch {}
    openBundle();
  }
  function preview() {
    const n = Number($("counts").querySelector(":checked").value);
    const st =
      $("shortTier").selectedIndex === 5
        ? level()
        : $("shortTier").selectedIndex;
    $("counts").innerHTML = [1, 2, 3]
      .map((i) => {
        const q = quote(i, st);
        return (
          '<label class="choice"><input type="radio" name="qty" value="' +
          i +
          '" ' +
          (i === n ? "checked" : "") +
          "><span>" +
          i +
          " short" +
          (i > 1 ? "s" : "") +
          " · " +
          discounts[i] +
          "% off</span><span><s>" +
          money(q.retail) +
          "</s> " +
          money(q.retail - q.save) +
          "</span></label>"
        );
      })
      .join("");
    const q = quote(n, st);
    $("preview").innerHTML =
      "<strong>" +
      money(q.total) +
      "</strong> total<b>Save " +
      money(q.save) +
      " · " +
      rounds(q.revisions) +
      "</b>";
  }
  function openBundle() {
    $("shortTier").selectedIndex = shortTier ?? 5;
    $("shortTier").options[5].text =
      "Match main package (" + names[level()] + ")";
    $("moments").selectedIndex = moments;
    $("counts").innerHTML =
      '<input type="radio" checked value="' + (count || 3) + '">';
    $("skip").textContent = count
      ? "Remove shorts"
      : "No thanks, just the long-form video";
    $("apply").textContent = count
      ? "Update bundle"
      : "Add shorts to my package";
    preview();
    popup.showModal();
  }
  $("shortTier").onchange = preview;
  $("counts").onchange = (e) => {
    const n = e.target.value;
    preview();
    $("counts")
      .querySelector('[value="' + n + '"]')
      .focus();
  };
  $("bundle").onclick = openBundle;
  $("skip").onclick = () => {
    count = 0;
    shortTier = null;
    moments = 0;
    popup.close();
    render();
  };
  $("apply").onclick = () => {
    count = Number($("counts").querySelector(":checked").value);
    shortTier =
      $("shortTier").selectedIndex === 5 ? null : $("shortTier").selectedIndex;
    moments = $("moments").selectedIndex;
    popup.close();
    render();
    $("bundle").focus();
  };
  $("formats").onclick = (e) => {
    if (e.target.tagName === "BUTTON")
      changeFormat(Array.from($("formats").children).indexOf(e.target));
  };
  $("plans").onclick = (e) => {
    if (e.target.dataset.tier) {
      selectTier(Number(e.target.dataset.tier));
      $("builder").scrollIntoView();
      $("tier").focus({ preventScroll: true });
    }
  };
  $("tier").onchange = (e) => selectTier(e.target.selectedIndex);
  $("custom").onclick = () => selectTier(5);
  $("length").onchange = () => {
    cards();
    render();
  };
  $("raw").oninput = render;
  $("notes").oninput = render;
  $("extras").onchange = (e) => {
    const i = Number(e.target.value);
    if (e.target.checked) {
      for (const [low, high] of upgrades) if (high === i) extras.delete(low);
      extras.add(i);
    } else extras.delete(i);
    render();
    $("extras")
      .querySelector('[value="' + i + '"]')
      .focus({ preventScroll: true });
  };
  $("format").onchange = (e) => changeFormat(e.target.selectedIndex);
  changeFormat(0);
})();
