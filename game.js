const $ = (id) => document.getElementById(id);
const paths = {
  help: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0 M9 9a3 3 0 1 1 4 2.8q-1 .4-1 2M12 17h.01",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5",
  expand: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5",
  close: "M5 5l14 14M19 5 5 19",
  bulb: "M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9ZM10 21h4M9 8l2-2",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  audio: "M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q7 7 0 14",
  mute: "M3 9h4l5-5v16l-5-5H3ZM16 10l5 5m0-5-5 5",
  trophy: "M6 3h12v5q0 7-6 7T6 8ZM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 3v5m-5 1h10",
  camera: "M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
  bus: "M5 19V5q0-3 7-3t7 3v14ZM5 12h14M5 6h14M7 19v2m10-2v2M8 15h.5M16 15h.5",
};
const icon = (name, size = 20) =>
  '<svg aria-hidden="true" width="' +
  size +
  '" height="' +
  size +
  '" viewBox="0 0 24 24" fill="' +
  (["bulb", "trophy"].includes(name) ? "#ffd34c" : "none") +
  '" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[name] +
  '"/></svg>';
document
  .querySelectorAll("i")
  .forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
$("help").setAttribute("aria-label", "How to play");
$("help").onclick = () => $("rules").showModal();
$("rules")
  .querySelectorAll("button")
  .forEach((b) => (b.onclick = () => $("rules").close()));
let muted = false,
  ctx;
function tone(freq) {
  if (muted || !window.AudioContext) return;
  ctx ??= new AudioContext();
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.frequency.value = freq;
  o.connect(g).connect(ctx.destination);
  g.gain.value = 0.075;
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
  o.start();
  o.stop(ctx.currentTime + 0.31);
}
$("sound").innerHTML = icon("audio");
$("sound").onclick = () => {
  muted = !muted;
  $("sound").innerHTML = icon(muted ? "mute" : "audio");
  tone(660);
};

const byCode = Object.fromEntries(world.map((c) => [c[0], c]));
world.sort((a, b) => a[1].localeCompare(b[1]));
const atlas = $("atlas"),
  input = $("country"),
  list = $("list");
atlas.innerHTML =
  "<g>" +
  world
    .map(([code, , , , , , , d]) =>
      d ? '<path data-code="' + code + '" d="' + d + '"/>' : "",
    )
    .join("") +
  world
    .filter((c) => c[8])
    .map(
      ([code, , , , , x, y]) =>
        '<circle data-code="' +
        code +
        '" cx="' +
        x +
        '" cy="' +
        y +
        '" r="4"/>',
    )
    .join("") +
  "</g>";
const norm = (s) =>
  s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f.]/g, "");
const aliases = {
  GBR: ["UK", "Great Britain", "Britain"],
  USA: ["USA", "US", "America"],
  KOR: ["Korea"],
  CZE: ["Czech Republic"],
  TUR: ["Türkiye"],
  NLD: ["Holland"],
  ARE: ["UAE"],
};
const names = (c) => [c[1], c[0], ...c[4], ...(aliases[c[0]] || [])].map(norm);
let picked,
  options = [],
  cursor = -1;
function hideList() {
  list.hidden = true;
  input.setAttribute("aria-expanded", false);
  cursor = -1;
}
function pick(c) {
  picked = c;
  atlas
    .querySelectorAll(".selected")
    .forEach((p) => p.classList.remove("selected"));
  if (c) {
    atlas
      .querySelectorAll('[data-code="' + c[0] + '"]')
      .forEach((p) => p.classList.add("selected"));
    input.value = c[1];
  }
  $("clear").hidden = !input.value;
  hideList();
}
$("clear").onclick = () => {
  input.value = "";
  pick(null);
  input.focus();
};
function suggest() {
  const q = norm(input.value);
  options = world
    .filter((c) => names(c).some((n) => n.startsWith(q)))
    .sort(
      (a, b) =>
        Number(norm(b[1]).startsWith(q)) - Number(norm(a[1]).startsWith(q)),
    );
  const exact = options.find((c) => names(c).includes(q));
  if (exact && q) options = [exact, ...options.filter((c) => c !== exact)];
  list.innerHTML =
    options.map((c) => '<div role="option">' + c[1] + "</div>").join("") ||
    "<div>No country found</div>";
  list.hidden = false;
  input.setAttribute("aria-expanded", true);
  list.scrollTop = 0;
}
input.oninput = () => {
  pick(null);
  suggest();
};
input.onfocus = () => {
  if (input.value && !picked) suggest();
};
list.onmousedown = (e) => e.preventDefault();
list.onclick = (e) => {
  const c = options[[...list.children].indexOf(e.target)];
  if (c) {
    pick(c);
    input.blur();
  }
};
document.addEventListener("pointerdown", (e) => {
  if (!$("search").contains(e.target)) hideList();
});
input.onkeydown = (e) => {
  if (e.key === "Escape") hideList();
  if (e.key === "Enter") {
    if (picked || (list.hidden && input.value)) submit();
    else if (!list.hidden && options.length) {
      pick(options[Math.max(0, cursor)]);
      input.blur();
    } else suggest();
  }
  if (e.key.startsWith("Arrow") && ["ArrowDown", "ArrowUp"].includes(e.key)) {
    e.preventDefault();
    if (list.hidden) suggest();
    if (!options.length) return;
    cursor = Math.max(
      0,
      Math.min(options.length - 1, cursor + (e.key === "ArrowDown" ? 1 : -1)),
    );
    [...list.children].forEach((el, i) =>
      el.classList.toggle("active", i === cursor),
    );
    list.children[cursor].scrollIntoView({ block: "nearest" });
  }
};
const photo = $("photo"),
  scene = $("scene"),
  frame = $("frame"),
  map = $("map");
function zoomer(box, isMap, plus, minus, expand) {
  let scale = 1,
    x = 0,
    y = 0,
    w,
    h,
    points = new Map(),
    drag = false;
  const clamp = (v, b) => Math.max(-b, Math.min(b, v));
  function paint() {
    const W = box.clientWidth,
      H = box.clientHeight;
    if (!W || !H) return;
    const ratio = isMap ? 1000 / 530 : photo.naturalWidth / photo.naturalHeight;
    if (!ratio) return;
    const fit = Math.min(W / ratio, H),
      cover = Math.max(W / ratio, H);
    h =
      isMap || box.classList.contains("big") || answered || cover / fit > 1.28
        ? fit
        : cover;
    w = h * ratio;
    x = clamp(x, Math.max(0, (w * scale - W) / 2));
    y = clamp(y, Math.max(0, (h * scale - H) / 2));
    if (isMap) {
      const s = 1000 / w;
      atlas.firstChild.setAttribute(
        "transform",
        "translate(" +
          (500 * (1 - scale) + x * s) +
          " " +
          (265 * (1 - scale) + y * s) +
          ") scale(" +
          scale +
          ")",
      );
      atlas
        .querySelectorAll("circle")
        .forEach((el) => el.setAttribute("r", 4 / Math.sqrt(scale)));
    } else {
      Object.assign(scene.style, {
        width: w + "px",
        height: h + "px",
        transform:
          "translate(" +
          ((W - w * scale) / 2 + x) +
          "px," +
          ((H - h * scale) / 2 + y) +
          "px) scale(" +
          scale +
          ")",
      });
      scene.style.setProperty("--inv", 1 / scale);
    }
  }
  function reset() {
    scale = 1;
    x = y = 0;
    paint();
  }
  function zoom(f, cx = 0, cy = 0) {
    const next = Math.max(1, Math.min(isMap ? 32 : 6, scale * f));
    x = cx + ((x - cx) * next) / scale;
    y = cy + ((y - cy) * next) / scale;
    scale = next;
    if (scale === 1) reset();
    else paint();
  }
  $(plus).onclick = () => zoom(1.55);
  $(minus).onclick = () => zoom(1 / 1.55);
  $(expand).onclick = () => {
    const big = box.classList.toggle("big");
    $(expand).innerHTML = icon(big ? "close" : "expand");
    $(expand).setAttribute(
      "aria-label",
      (big ? "Close " : "Expand ") + (isMap ? "map" : "photo"),
    );
    reset();
  };
  const pos = (e) => {
    const r = box.getBoundingClientRect();
    return [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2];
  };
  box.onwheel = (e) => {
    e.preventDefault();
    zoom(e.deltaY < 0 ? 1.18 : 1 / 1.18, ...pos(e));
  };
  box.onpointerdown = (e) => {
    if (e.target.closest("button")) return;
    box.setPointerCapture(e.pointerId);
    points.set(e.pointerId, pos(e));
    drag = points.size > 1;
  };
  function distance() {
    const [a, b] = points.values();
    return Math.hypot(a[0] - b[0], a[1] - b[1]);
  }
  box.onpointermove = (e) => {
    if (!points.has(e.pointerId)) {
      if (isMap && e.pointerType === "mouse") {
        const c = byCode[e.target.dataset.code];
        $("place").hidden = !c;
        $("place").textContent = c?.[1] || "";
      }
      return;
    }
    const old = points.get(e.pointerId),
      p = pos(e),
      dx = p[0] - old[0],
      dy = p[1] - old[1];
    if (points.size === 2) {
      const d = distance();
      points.set(e.pointerId, p);
      if (d) zoom(distance() / d, ...p);
    } else if (drag || Math.hypot(dx, dy) > 4) {
      drag = true;
      x += dx;
      y += dy;
      points.set(e.pointerId, p);
      paint();
    }
  };
  box.onpointerleave = () => {
    if (isMap) $("place").hidden = true;
  };
  box.onpointercancel = (e) => points.delete(e.pointerId);
  box.onpointerup = (e) => {
    if (!points.delete(e.pointerId) || drag || !isMap) return;
    const c =
      byCode[document.elementFromPoint(e.clientX, e.clientY)?.dataset.code];
    if (c) {
      pick(c);
      if (box.classList.contains("big")) $(expand).click();
    }
  };
  new ResizeObserver(paint).observe(box);
  return reset;
}
let answered = false;
const resetPhoto = zoomer(frame, false, "plus", "minus", "expand"),
  resetMap = zoomer(map, true, "mapPlus", "mapMinus", "mapExpand");
photo.onload = resetPhoto;
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape")
    document.querySelector('.big button[id$="xpand"]')?.click();
});

let previous = [];
let deck, index, total, hints, history, round, answer;
function start(first = false) {
  if (previous.length + 10 > rounds.length) previous = [];
  const pool = rounds.filter((r) => !previous.includes(r));
  deck = [];
  index = total = 0;
  history = [];
  // Reserve space for frequently occurring answers across successive games.
  const laterGames = Math.floor(pool.length / 10) - 1;
  while (deck.length < 10) {
    const weight = (r) => {
      const count = pool.filter((t) => t.answer === r.answer).length;
      const urgency = count - 2 * laterGames;
      const due =
        urgency > 0 &&
        (10 - deck.length <= urgency + 1 ||
          !deck.some((t) => t.answer === r.answer));
      return (
        Math.random() * 2 +
        (due ? 10 : 0) +
        3 * !deck.some((t) => t.answer === r.answer) +
        2 * !deck.some((t) => byCode[t.answer][2] === byCode[r.answer][2]) +
        1.5 * !deck.some((t) => t.category === r.category) +
        3 * !deck.some((t) => t.difficulty === r.difficulty) +
        2 * (r.category !== deck.at(-1)?.category) -
        12 * (r.answer === deck.at(-1)?.answer)
      );
    };
    const next =
      first && !deck.length
        ? pool[0]
        : pool.map((r) => [weight(r), r]).sort((a, b) => b[0] - a[0])[0][1];
    deck.push(pool.splice(pool.indexOf(next), 1)[0]);
  }
  // Randomize positions after balancing so repeated countries have no fixed slot.
  const firstFree = first ? 1 : 0;
  for (let attempt = 0; attempt < 30; attempt++) {
    for (let i = deck.length - 1; i > firstFree; i--) {
      const j = firstFree + Math.floor(Math.random() * (i - firstFree + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }
    if (deck.every((r, i) => !i || r.answer !== deck[i - 1].answer)) break;
  }
  previous.push(...deck);
  $("end").hidden = true;
  $("board").hidden = false;
  showRound();
}
function statusBar() {
  $("round").innerHTML = "Round " + (index + 1) + " <span>/ 10</span>";
  $("score").innerHTML = icon("trophy", 21) + total + " pts";
  $("progress").innerHTML = deck
    .map(
      (_, i) =>
        '<b class="' +
        (i < index || (i === index && answered)
          ? "done"
          : i === index
            ? "current"
            : "") +
        '"></b>',
    )
    .join("");
}
function showRound() {
  round = deck[index];
  answer = byCode[round.answer];
  hints = 0;
  answered = false;
  input.value = "";
  pick(null);
  $("result").hidden = true;
  $("guess").hidden = false;
  $("markers").innerHTML = $("credit").innerHTML = $("hints").innerHTML = "";
  $("hint").hidden = false;
  $("hint").querySelector("span").textContent = "Get a hint";
  $("markers").hidden = false;
  $("toggle").hidden = true;
  $("tags").hidden = false;
  $("tags").innerHTML =
    '<div class="tag">' +
    icon(round.category === "Bus" ? "bus" : "camera", 17) +
    round.category +
    '</div><div class="tag level ' +
    round.difficulty +
    '">' +
    round.difficulty +
    "</div>";
  photo.src = round.image;
  resetPhoto();
  resetMap();
  statusBar();
  window.scrollTo(0, 0);
}
$("hint").onclick = () => {
  if (hints === 2 || answered) return;
  hints++;
  tone(520);
  $("hints").textContent =
    "Language · " +
    round.language +
    (hints === 2 ? "   /   Continent · " + answer[2] : "");
  $("hint").querySelector("span").textContent = "One more hint";
  $("hint").hidden = hints === 2;
};
function grade(a, b, h) {
  const base =
    a === b
      ? 100
      : a[3].includes(b[0]) || b[3].includes(a[0])
        ? 50
        : a[2] === b[2]
          ? 25
          : 0;
  return [base, Math.max(0, base - 20 * h)];
}
function submit() {
  if (answered) return;
  const c =
    picked ||
    world.find(
      (c) => names(c).includes(norm(input.value)) && norm(input.value),
    );
  if (!c) {
    input.focus();
    suggest();
    return;
  }
  answered = true;
  const [base, points] = grade(answer, c, hints);
  history.push([answer[1], points]);
  total += points;
  statusBar();
  tone(base === 100 ? 880 : base ? 520 : 260);
  $("guess").hidden = true;
  $("result").hidden = false;
  $("tags").hidden = true;
  $("toggle").hidden = false;
  $("toggle").textContent = "Hide clues";
  $("markers").innerHTML = round.clues
    .map(
      ([x, y], i) =>
        '<span class="marker" style="left:' +
        x +
        "%;top:" +
        y +
        "%;--side:" +
        (x > 72 ? "-14px" : "100%") +
        ";--top:" +
        (y < 19 ? "80%" : "-12px") +
        '"><b>' +
        (i + 1) +
        "</b></span>",
    )
    .join("");
  const link = (url, label) =>
    url
      ? '<a target="_blank" rel="noopener noreferrer" href="' +
        url +
        '">' +
        label +
        "</a>"
      : label;
  $("credit").innerHTML =
    link(round.source, "Photo") +
    " by " +
    round.author +
    " · " +
    link(round.licenseUrl, round.license) +
    " · Resized for play";
  $("result").innerHTML =
    '<div class="points">' +
    {
      100: "Correct!",
      50: "Neighboring country",
      25: "Right continent",
      0: "No match",
    }[base] +
    " · +" +
    points +
    " pts</div><h2>" +
    answer[1] +
    "</h2><div>Your guess · " +
    c[1] +
    (hints
      ? "<br>" + base + " base points − " + hints * 20 + " for hints"
      : "") +
    "</div><h3>Spot the clues</h3><section>" +
    round.clues
      .map(
        ([, , text], i) =>
          '<p><span class="badge">' + (i + 1) + "</span>" + text + "</p>",
      )
      .join("") +
    '</section><button class="primary" id="next">' +
    (index === 9 ? "See results" : "Next round") +
    icon("arrow") +
    "</button>";
  $("next").onclick = () => {
    if (index < 9) {
      index++;
      showRound();
      return;
    }
    $("board").hidden = true;
    $("end").hidden = false;
    $("end").innerHTML =
      "<h2>" +
      total +
      " / 1,000 points</h2><p>10 rounds complete</p>" +
      history
        .map(
          ([name, p], i) =>
            "<article><span>" +
            (i + 1) +
            ". " +
            name +
            "</span><b>" +
            p +
            " pts</b></article>",
        )
        .join("") +
      '<button class="primary" id="again">Play again ' +
      icon("arrow") +
      "</button>";
    $("again").onclick = () => start();
    window.scrollTo(0, 0);
  };
  resetPhoto();
  window.scrollTo(0, 0);
}
$("submit").onclick = submit;
$("toggle").onclick = () => {
  $("markers").hidden = !$("markers").hidden;
  $("toggle").textContent = $("markers").hidden ? "Show clues" : "Hide clues";
};
start(true);
