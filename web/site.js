(() => {
"use strict"
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)]
const root = document.documentElement, W = window.WORLDS
const scenes = $$(".scene"), foot = $(".foot"), links = $$(".foot ol a")
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const tall = () => innerWidth / innerHeight <= 1
const still = matchMedia("(prefers-reduced-motion: reduce)")
const GH = $(".gh").href, DL = $(".dl").href

/* How wide each letter of Dela Gothic is, so that a word can be made as wide as the screen before it is drawn. */
const WIDE = {A:943,B:894,C:943,D:893,E:867,F:860,G:919,H:918,I:661,J:884,K:916,L:804,M:1093,N:919,O:971,P:889,Q:971,R:883,S:924,T:939,U:920,V:903,W:1096,X:880,Y:943,Z:865,0:917,1:588,2:835,3:881,4:924,5:884,6:856,7:777,8:876,9:856," ":300}
const wide = t => [...t.toUpperCase()].reduce((n, c) => n + (WIDE[c] || 950), 0) / 1000
function title(big, text) {
  const T = text.toUpperCase(), w = T.split(" "), box = big.closest(".word")
  // Two lines on upright screens, parted where they come out most alike.
  let cut = 1, best = 1e9
  for (let i = 1; i < w.length; i++) { const m = Math.max(wide(w.slice(0, i).join(" ")), wide(w.slice(i).join(" "))); if (m < best) { best = m; cut = i } }
  const lines = w.length > 1 ? [w.slice(0, cut).join(" "), w.slice(cut).join(" ")] : [T]
  box.style.setProperty("--adv", Math.max(wide(T), 2.4))
  box.style.setProperty("--adv2", Math.max(...lines.map(wide), 2.2))
  big.replaceChildren(...lines.map((l, i) => { const s = document.createElement("span"); s.textContent = l + (i < lines.length - 1 && !tall() ? " " : ""); return s }))
}

/* ---------------------------------------------------------------- going through the worlds */
const FROM = { read: [.5, 0, 60], mark: [.62, .3], sign: [.3, .62], cover: [.78, .72], shuffle: [.5, .6], shrink: [.5, .4], cut: [.86, .78], worlds: [.75, .55], keys: [.3, .5], get: [.5, .6] }
let play = root.classList.contains("play"), now = -1, tops = [], iris = 1
function measure() {
  play = !still.matches && innerHeight >= 560
  root.classList.toggle("play", play)
  const top = scrollY
  tops = scenes.map(s => s.getBoundingClientRect().top + top)
  iris = innerHeight * (tall() ? .6 : .7)
  if (!play) scenes.forEach(s => { const f = $(".frame", s); f.style.clipPath = f.style.visibility = ""; s.style.removeProperty("--p") })
  draw()
}
const heroSky = $(".hero .sky"), heroWord = $(".hero .word"), heroLand = $(".hero .land"), heroGate = $(".hero .gate"), heroText = [$(".hero .say"), $(".hero .get")]
function draw() {
  const y = scrollY, w = innerWidth, h = innerHeight, u = Math.max(w / 1800, h / 1000)
  let at = 0
  scenes.forEach((s, i) => {
    if (!play) { if (y + h * .5 >= tops[i]) at = i; return }
    if (!i) return
    const p = clamp((y - tops[i]) / iris), f = $(".frame", s), gone = i < scenes.length - 1 && y > tops[i + 1] + iris + 2
    f.style.visibility = p > 0 && !gone ? "visible" : "hidden"
    if (p > .5) at = i
    if (p <= 0 || gone) return
    if (p >= 1) f.style.clipPath = "none"
    else {
      const o = FROM[s.id] || [.5, .5], cx = o[0] * w, cy = o[2] != null ? h / 2 + (o[2] - (tall() ? 90 : 0)) * u : o[1] * h
      const far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)), e = p * p * (1.6 - .6 * p)
      f.style.clipPath = `circle(${(far * e + 1).toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`
    }
    s.style.setProperty("--p", (1 - (1 - p) ** 3).toFixed(4))
  })
  if (play && y < tops[1] + iris + 10) {
    // Through the gate: it comes nearer than the land does, and the land nearer than the sun.
    const p = clamp(y / (tops[1] + iris)), q = p * p, c = `50% ${((640 / 1500) * 100).toFixed(2)}%`
    const base = `translate(calc(-50% + var(--dx,0)*var(--u)),calc((-500 - var(--dy,0))*var(--u)))`
    const put = (el, z) => { el.style.transformOrigin = c; el.style.transform = `${base} scale(${z.toFixed(4)})` }
    put(heroGate, 1 + q * 5); put(heroLand, 1 + q * .9); put(heroSky, 1 + q * .35)
    heroWord.style.transform = `translateY(${(p * -4).toFixed(2)}vh) scale(${(1 + q * .3).toFixed(4)})`
    heroText.forEach(t => { t.style.opacity = clamp(1 - p * 3.2); t.style.visibility = p > .32 ? "hidden" : "" })
  }
  if (at !== now) arrive(at)
}
const seen = new Set()
function arrive(i) {
  now = i
  const s = scenes[i], id = s.id
  dress(s)
  $(".mode").textContent = s.dataset.name
  links.forEach(a => a.hash === "#" + id ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"))
  if (!seen.has(id)) { seen.add(id); if (enter[id]) enter[id]() }
}
function dress(s) {
  foot.className = foot.className.replace(/w-\w+/, "") + " " + [...s.classList].find(c => c.startsWith("w-"))
  foot.style.cssText = s.id === "worlds" ? s.style.cssText : ""
}
let waiting = false
addEventListener("scroll", () => { if (!waiting) { waiting = true; requestAnimationFrame(() => { waiting = false; draw() }) } }, { passive: true })
addEventListener("resize", () => { measure(); fitKeys(); setWorld(world, null, true) })

const place = i => play && i ? tops[i] + iris + 2 : tops[i]
function go(i, quick) { i = clamp(i, 0, scenes.length - 1); scrollTo({ top: place(i), behavior: quick || still.matches ? "auto" : "smooth" }) }
document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return
  const i = scenes.findIndex(s => "#" + s.id === a.hash); if (i < 0) return
  e.preventDefault(); go(i); history.replaceState(null, "", i ? a.hash : location.pathname)
  if (a.classList.contains("skip")) { const h = $("h2", scenes[i]); h.tabIndex = -1; h.focus({ preventScroll: true }) }
})

/* ---------------------------------------------------------------- what each one does */
const does = {}, enter = {}
const later = (ms, f) => setTimeout(f, still.matches ? 0 : ms)
const press = (scene, key) => { const b = $(`#${scene} [data-k="${CSS.escape(key)}"]`); if (b) { b.classList.add("hit"); setTimeout(() => b.classList.remove("hit"), 140) } }
const light = (scene, key, on) => { const b = $(`#${scene} [data-k="${CSS.escape(key)}"]`); if (b) { b.classList.toggle("on", on); b.setAttribute("aria-pressed", on) } }

// read
{
  const img = $("#read .win img"), pics = { "/": ["read-find", "Two places where the word water was found, marked on the page"], t: ["read-t", "The contents beside the page"], f: ["read-f", "A letter beside every link of the page"], T: ["read-T-pages", "All pages of the book, small"], "": ["read", "One page of Ovid’s Metamorphoses"] }
  let on = "t"
  const show = k => { on = k; img.src = `/app/${pics[k][0]}.webp`; img.alt = "Tensei: " + pics[k][1]; for (const q of ["/", "t", "f", "T"]) light("read", q, q === k) }
  does.read = k => { if (k === "Escape") { show(""); return true } if (!k || !(k in pics)) return false; show(on === k ? "" : k); return true }
  enter.read = () => { light("read", "t", true); for (const k in pics) new Image().src = `/app/${pics[k][0]}.webp` }
}
// mark
{
  const parts = k => k === "A" ? [$("#marks .arrow")] : [...$$(`#marks [data-m="${k}"]`), ...(k === "c" ? [$("#marks .remark")] : [])]
  does.mark = k => { if (!["s", "_", "-", "c", "A"].includes(k)) return false; const p = parts(k), on = !p[0].classList.contains("on"); p.forEach(e => e.classList.toggle("on", on)); light("mark", k, on); return true }
  enter.mark = () => ["s", "_", "A", "c", "-"].forEach((k, i) => later(500 + i * 420, () => { if (!parts(k)[0].classList.contains("on")) does.mark(k) }))
}
// sign
{
  const box = $("#treaty"), c = $("canvas", box), g = c.getContext("2d"); let strokes = [], one = null, k = 1
  const size = () => { k = Math.min(devicePixelRatio || 1, 2) * 1.5; c.width = c.offsetWidth * k; c.height = c.offsetHeight * k; ink() }
  const line = s => {
    if (s.length === 1) { g.beginPath(); g.arc(s[0][0] * c.width, s[0][1] * c.height, c.width * .008, 0, 7); g.fill(); return }
    // The pen is thinner where it is quick.
    let thick = c.width * .011
    for (let i = 1; i < s.length; i++) {
      const a = s[i - 1], b = s[i], z = s[i - 2] || a, d = Math.hypot((b[0] - a[0]) * c.width, (b[1] - a[1]) * c.height)
      thick += (c.width * .0145 / (1 + d / (c.width * .02)) + c.width * .0035 - thick) * .35
      g.lineWidth = thick; g.beginPath(); g.moveTo((z[0] + a[0]) / 2 * c.width, (z[1] + a[1]) / 2 * c.height)
      g.quadraticCurveTo(a[0] * c.width, a[1] * c.height, (a[0] + b[0]) / 2 * c.width, (a[1] + b[1]) / 2 * c.height); g.stroke()
    }
  }
  const ink = () => { g.clearRect(0, 0, c.width, c.height); g.strokeStyle = g.fillStyle = "#24468c"; g.lineCap = g.lineJoin = "round"; strokes.forEach(line); box.classList.toggle("signed", strokes.length > 0) }
  const at = e => { const w = c.offsetWidth, h = c.offsetHeight, r = c.getBoundingClientRect(), t = 2 * Math.PI / 180, x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2); return [(x * Math.cos(t) + y * Math.sin(t)) / w + .5, (y * Math.cos(t) - x * Math.sin(t)) / h + .5] }
  c.addEventListener("pointerdown", e => { e.preventDefault(); clearInterval(auto); c.setPointerCapture(e.pointerId); one = [at(e)]; strokes.push(one); ink() })
  c.addEventListener("pointermove", e => { if (!one) return; for (const q of e.getCoalescedEvents ? e.getCoalescedEvents() : [e]) one.push(at(q)); ink() })
  for (const t of ["pointerup", "pointercancel"]) c.addEventListener(t, () => { one = null })
  let auto
  const wave = [[[.12, .42], [.17, .27], [.24, .2], [.27, .3], [.22, .5], [.16, .68], [.13, .62], [.2, .5], [.3, .43], [.36, .45], [.34, .56], [.3, .58], [.33, .48], [.4, .44], [.4, .56], [.45, .46], [.49, .44], [.48, .57], [.53, .47], [.57, .45], [.56, .57], [.62, .5], [.68, .24], [.7, .2], [.66, .42], [.65, .57], [.71, .48], [.76, .45], [.75, .56], [.82, .5], [.93, .4]], [[.1, .74], [.4, .69], [.7, .68], [.9, .71]]]
  const smooth = p => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[i - 1] || p[i], b = p[i], d = p[i + 1], e = p[i + 2] || d; for (let t = 0; t < 1; t += .16) o.push([0, 1].map(n => .5 * (2 * b[n] + (d[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * d[n] - e[n]) * t * t + (3 * b[n] - a[n] - 3 * d[n] + e[n]) * t * t * t))) } o.push(p[p.length - 1]); return o }
  does.sign = q => {
    if (q === "u") { clearInterval(auto); strokes.pop(); ink(); return true }
    if (q !== "S") return false
    clearInterval(auto); strokes = []; const all = wave.map(smooth)
    if (still.matches) { strokes = all; ink(); return true }
    let i = 0, n = 0; strokes.push([])
    auto = setInterval(() => { for (let j = 0; j < 3; j++) { if (n >= all[i].length) { i++; n = 0; if (i >= all.length) { clearInterval(auto); break } strokes.push([]) } strokes[i].push(all[i][n++]) } ink() }, 16)
    return true
  }
  enter.sign = size; addEventListener("resize", size)
}
// hide: the words are taken out of this page too, not only covered
{
  const sheet = $("#secret"), x = $$(".x", sheet), was = x.map(e => e.textContent), out = $("#cover .copied"); let on = false
  x.forEach((e, i) => e.style.setProperty("--i", i))
  const tell = () => {
    out.replaceChildren(); $$("p:not(.ph):not(.end)", sheet).forEach((p, n) => { if (n) out.append(" "); p.childNodes.forEach(c => { if (c.nodeType === 3) out.append(c.data); else if (on) { const s = document.createElement("s"); s.textContent = "gone"; out.append(s) } else out.append(c.textContent) }) })
  }
  const set = v => { on = v; sheet.classList.toggle("covered", on); light("cover", "X", on)
    later(on ? 600 : 0, () => { if (on !== v) return; x.forEach((e, i) => { if (on) { e.style.display = "inline-block"; e.style.width = e.offsetWidth + "px"; e.textContent = "\u00a0" } else { e.textContent = was[i]; e.style.width = e.style.display = "" } }); tell() }) }
  does.cover = k => { if (k === "X") { set(!on); return true } if (k === "u") { set(false); return true } return false }
  tell(); enter.cover = () => later(900, () => { if (!on) set(true) })
}
// shuffle
{
  const box = $("#cards"); let order = $$(".card", box), cur = 2, held = null, past = []
  const turn = new Map(order.map(c => [c, 0]))
  const lay = () => { const n = order.length; order.forEach((c, i) => { c.style.setProperty("--x", tall() ? i - cur : i - (n - 1) / 2); c.style.setProperty("--r", turn.get(c) + "deg"); c.style.zIndex = i === cur ? 9 : 8 - Math.abs(i - cur); c.classList.toggle("on", i === cur); c.classList.remove("gone") }); light("shuffle", "p", !!held) }
  const keep = () => { past.push([order.slice(), cur, held, new Map(turn)]); if (past.length > 40) past.shift() }
  does.shuffle = k => {
    if (k === "h" || k === "ArrowLeft") cur = Math.max(0, cur - 1)
    else if (k === "l" || k === "ArrowRight") cur = Math.min(order.length - 1, cur + 1)
    else if (k === "d" || k === "x") { if (order.length < 3) return true; keep(); if (held) held.hidden = true; held = order.splice(cur, 1)[0]; held.classList.remove("on"); held.classList.add("gone"); cur = Math.min(cur, order.length - 1) }
    else if (k === "p") { if (!held) return true; keep(); held.hidden = false; order.splice(cur + 1, 0, held); cur++; held = null }
    else if (k === "r") { keep(); turn.set(order[cur], turn.get(order[cur]) + 90) }
    else if (k === "u") { const b = past.pop(); if (b) { [order, cur, held] = b; b[3].forEach((v, c) => turn.set(c, v)); order.forEach(c => { c.hidden = false }); if (held) held.classList.add("gone") } }
    else return false
    lay(); return true
  }
  box.addEventListener("click", e => { const c = e.target.closest(".card"); if (c && order.includes(c)) { cur = order.indexOf(c); lay() } })
  lay(); addEventListener("resize", lay)
  enter.shuffle = () => ["d", "l", "l", "p"].forEach((k, i) => later(800 + i * 520, () => { if (past.length < 2) { does.shuffle(k); press("shuffle", k) } }))
}
// shrink: what Tensei really made of a paper of 15 pages
{
  const box = $("#scale"), b = $(".size b"), t = $(".size span"), size = $(".size")
  const S = { 0: ["2.2 MB", "A paper of 15 pages, with pictures.", 1], 1: ["764 KB", "The pictures are pressed. Words stay words.", .72], 2: ["459 KB", "Now the pages are pictures themselves.", .56], 3: ["Not saved", "459 KB is as small as it gets. The file stays as it was.", 1] }
  does.shrink = k => { if (!S[k]) return false; b.textContent = S[k][0]; t.textContent = S[k][1]; box.style.setProperty("--s", S[k][2]); size.classList.toggle("no", k === "3"); for (const q in S) light("shrink", q, q === k); return true }
  enter.shrink = () => { light("shrink", "0", true); later(1000, () => { if ($("#shrink [data-k='0']").classList.contains("on")) does.shrink("1") }) }
}
// cut out
{
  const page = $("#page"), pick = $(".pick", page), snap = $("#snap"), inn = $(".in", snap); let r = { l: .08, t: .143, w: .84, h: .2 }, from = null, g = 0, round = true
  const grounds = ["linear-gradient(135deg,#ff9ecb,#8a5aff 60%,#3fb6ff)", "linear-gradient(135deg,#ffd36b,#ff7a4a 55%,#c8327a)", "linear-gradient(135deg,#b8f0c8,#2fb0a0 55%,#1c5a8c)", "#13132a"]
  const draw = () => { pick.style.cssText = `--l:${r.l * 100}%;--t:${r.t * 100}%;--w:${r.w * 100}%;--h:${r.h * 100}%` }
  const take = () => {
    const w = page.offsetWidth, h = page.offsetHeight, room = tall() ? innerWidth * .5 : innerWidth * .33, high = tall() ? innerHeight * .13 : Math.max(60, Math.min(innerHeight * .24, $("#cut .a").offsetTop - innerHeight * .39 - parseFloat(getComputedStyle(snap).paddingTop) * 2 - 18))
    const z = Math.min(room / (r.w * w), high / (r.h * h), 2.4), copy = page.cloneNode(true)
    copy.removeAttribute("id"); $(".pick", copy).remove(); copy.classList.remove("actor")
    copy.style.cssText = `width:${w * z}px;height:${h * z}px;left:${-r.l * w * z}px;top:${-r.t * h * z}px`
    inn.style.width = r.w * w * z + "px"; inn.style.height = r.h * h * z + "px"; inn.replaceChildren(copy)
    snap.classList.remove("pop"); void snap.offsetWidth; snap.classList.add("pop")
  }
  const at = e => { const b = page.getBoundingClientRect(); return [clamp((e.clientX - b.left) / b.width), clamp((e.clientY - b.top) / b.height)] }
  page.addEventListener("pointerdown", e => { e.preventDefault(); page.setPointerCapture(e.pointerId); from = at(e) })
  page.addEventListener("pointermove", e => { if (!from) return; const [x, y] = at(e); r = { l: Math.min(x, from[0]), t: Math.min(y, from[1]), w: Math.max(.04, Math.abs(x - from[0])), h: Math.max(.03, Math.abs(y - from[1])) }; draw() })
  page.addEventListener("pointerup", () => { if (from) { from = null; take() } }); page.addEventListener("pointercancel", () => { from = null })
  const parts = [{ l: .08, t: .143, w: .84, h: .2 }, { l: .05, t: .05, w: .9, h: .3 }, { l: .08, t: .5, w: .78, h: .2 }]; let n = 0
  does.cut = k => {
    if (k === "x") { n = (n + 1) % parts.length; r = { ...parts[n] }; draw(); take() }
    else if (k === "g") { g = (g + 1) % grounds.length; snap.style.setProperty("--g", grounds[g]) }
    else if (k === "c") { round = !round; snap.style.setProperty("--c", round ? "14px" : "0px") }
    else return false
    return true
  }
  draw(); enter.cut = take; addEventListener("resize", () => { if (seen.has("cut")) take() })
}
// worlds
const sec = $("#worlds"), over = $(".over", sec), under = $(".under", sec), tiles = $$(".tiles button"), shot = $(".win img", sec)
let world = 0, going = null
function setWorld(i, from, quiet) {
  i = (i + W.length) % W.length
  const t = W[i], big = $(".big", sec)
  title(big, t[1]); $(".from", sec).textContent = t[2] ? `${t[1]} is from ${t[2]}.` : "This one is Tensei’s own."
  ;["ground", "panel", "strong", "text", "muted", "accent", "warm"].forEach((n, k) => sec.style.setProperty("--" + n, t[4 + k]))
  tiles.forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-pressed", k === i) })
  if (quiet && i === world) return
  world = i; shot.src = `/app/${t[0]}.webp`; shot.alt = `Tensei in the theme ${t[1]}`
  if (now >= 0 && scenes[now] === sec) dress(sec)
  const pic = `url(/worlds/${t[0]}.svg)`
  if (going) { going.cancel(); under.style.backgroundImage = over.style.backgroundImage }
  over.style.backgroundImage = pic
  const b = from ? from.getBoundingClientRect() : null, f = $(".frame", sec).getBoundingClientRect(), x = b ? b.left + b.width / 2 : f.width / 2, y = b ? b.top + b.height / 2 - f.top : f.height / 2, c = `${x}px ${y}px`
  if (still.matches) { under.style.backgroundImage = pic; return }
  going = over.animate([{ clipPath: `circle(0 at ${c})` }, { clipPath: `circle(${Math.hypot(f.width, f.height)}px at ${c})` }], { duration: 750, easing: "cubic-bezier(.5,0,.2,1)" })
  going.onfinish = () => { under.style.backgroundImage = pic; going = null }
}
tiles.forEach((b, i) => { b.addEventListener("click", () => setWorld(i, b)); b.addEventListener("pointerenter", () => { new Image().src = `/app/${W[i][0]}.webp` }) })
does.worlds = k => { if (k === "l" || k === "ArrowRight") setWorld(world + 1, tiles[(world + 1) % W.length]); else if (k === "h" || k === "ArrowLeft") setWorld(world - 1, tiles[(world + W.length - 1) % W.length]); else return false; return true }
enter.worlds = () => {}
under.style.backgroundImage = "url(/worlds/mushishi.svg)"; world = -1; setWorld(23, null)

// keys: what they do while reading, and with ⇧
const KEYS = {
  j: ["Scroll", "Down, and 5j five times as far."], k: ["Scroll up", "And 5k five times as far."], h: ["Page back", "The page before."], l: ["Page on", "The next page."],
  g: ["First page", "gg. And 42G goes to page 42."], G: ["Last page", "Or 42G, for page 42."], "/": ["Find", "In this file. g/ looks through every PDF of the folder."], n: ["Next one", "The next place where the word is found."], N: ["One back", "The place before, where the word is found."],
  t: ["Contents", "Chapters beside the page."], T: ["All pages", "Small, to choose, cut, turn and move them."], f: ["Follow", "Every link gets a letter. Type it."],
  v: ["Choose", "Then w, ) or } for a word, a sentence, a paragraph."], V: ["Lines", "Choose whole lines."], s: ["Highlight", "The words you have chosen with v."], _: ["Smaller", "Or underline, once words are chosen."],
  c: ["Layout", "Pages under each other, side by side, or one at a time. A comment, once words are chosen."], e: ["Draw", "Pen, arrow, frame or words."], x: ["Capture", "A part of the page, as a picture."], X: ["Cover", "For good: the words go when you save."], S: ["Sign", "Yours is kept for the next time."],
  r: ["Turn", "The view. Pages themselves turn in T."], R: ["Turn back", "The view, the other way."], i: ["About", "How large the file is, who made it, and when."], u: ["Undo", "And ⌃R does it again."],
  y: ["Copy", "yy for the words of the page, yi for a picture of it."], Y: ["Copy lines", "The chosen words, line by line."], K: ["Look up", "What a word means."], J: ["Page on", "Or to the split below."], H: ["To the left", "Or to the split on that side."], L: ["To the right", "Or to the split on that side."],
  P: ["Present", "One page, all of the screen."], o: ["Open", "Any PDF on this Mac, by a part of its name."], O: ["Browse", "With the Mac’s own window."], m: ["Remember", "ma keeps this place as a."], "'": ["Go there", "'a goes to the place you kept as a."],
  z: ["Fit", "zw the width, zp the page, zt without margins."], q: ["Record", "qa records keys, q stops, @a plays them."], "@": ["Play", "The keys you recorded."], ".": ["Again", "The last change, once more."], "=": ["Larger", "As + does."], "+": ["Larger", "And - in a split second takes you to the folder."], "-": ["Folder", "The PDFs beside this one."],
  "[": ["Chapter back", "[[ goes to the chapter before."], "]": ["Chapter on", "]] goes to the next chapter."], ":": ["Commands", "All there is to do, by name."], "?": ["Every key", "All of them, on one sheet."], "%": ["Part way", "50% is the middle of the book."], "`": ["Go there", "`a goes to the place you kept as a."], Z: ["Save, close", "ZZ does both."],
  Tab: ["Next field", "Of a form. Space ticks a box."], Esc: ["Put away", "One open thing after the other."], Space: ["A screen on", "And with ⇧ a screen back."], 0: ["Fit", "As large as reads well."], "⌘": ["With ⌘", "T for themes, G for glass, S to save, D to split."], "⌃": ["With ⌃", "D and U go half a screen, O and I where you were."], "⇧": ["And more", "Most keys do something else with ⇧."]
}
KEYS["+"][1] = "The page. _ makes it smaller."
for (let n = 1; n < 10; n++) KEYS[n] = [n + " times", `${n}j scrolls ${n} times as far, ${n}G goes to page ${n}.`]
const UP = { "`": "~", 1: "!", 2: "@", 3: "#", 4: "$", 5: "%", 6: "^", 7: "&", 8: "*", 9: "(", 0: ")", "-": "_", "=": "+", "[": "{", "]": "}", ";": ":", "'": '"', ",": "<", ".": ">", "/": "?" }, DOWN = Object.fromEntries(Object.entries(UP).map(([a, b]) => [b, a]))
const caps = $$(".cap"), told = $(".told"), bigKey = $("#keys .big"); let shift = false
const upper = c => UP[c] || (c.length === 1 ? c.toUpperCase() : c)
const capOf = k => caps.find(c => c.dataset.cap === (DOWN[k] || (k.length === 1 ? k.toLowerCase() : k)))
function showKey(k) {
  const d = KEYS[k], c = capOf(k)
  if (c) { c.classList.add("hit"); setTimeout(() => c.classList.remove("hit"), 260) }
  if (!d) return
  title(bigKey, d[0]); const b = document.createElement("b"), q = document.createElement("kbd"); q.textContent = k; b.textContent = d[1]; told.replaceChildren(q, " ", b)
}
function setShift(v) { shift = v; caps.forEach(c => { const n = c.dataset.cap; if (n.length === 1 && n !== "⇧" && n !== "⌘" && n !== "⌃") { c.textContent = v ? upper(n) : n.toUpperCase(); c.classList.toggle("does-not", !KEYS[v ? upper(n) : n]) } }) }
function fitKeys() { title(bigKey, bigKey.textContent.trim().replace(/\s+/g, " ")) }
caps.forEach(c => c.addEventListener("click", () => { const n = c.dataset.cap; if (n === "⇧") { setShift(!shift); showKey("⇧"); return } showKey(shift ? upper(n) : n); if (shift) setShift(false) }))
setShift(false); bigKey.textContent = "PRESS A KEY"; fitKeys()

/* ---------------------------------------------------------------- the page is worked with keys as well */
$$("[data-k]").forEach(b => b.addEventListener("click", () => { const s = b.closest(".scene").id; if (does[s]) does[s](b.dataset.k) }))
const cmd = $(".cmd"), box = $("#cmd"), tip = $(".tip"); let was = "", tipHTML = tip.innerHTML, tipT
const say = t => { tip.textContent = t; clearTimeout(tipT); tipT = setTimeout(() => { tip.innerHTML = tipHTML }, 3200) }
const ask = v => { foot.classList.toggle("typing", v); cmd.hidden = !v; box.value = ""; if (v) box.focus(); else box.blur() }
const at = id => scenes.findIndex(s => s.id === id)
function run(t) {
  t = t.trim().replace(/^:/, "").toLowerCase(); if (!t) return
  const th = t.replace(/^(set )?(theme|colorscheme)\s+/, "")
  const w = W.findIndex(x => x[0] === th || x[1].toLowerCase() === th || x[2] && x[2].toLowerCase() === th)
  if (w >= 0) { go(at("worlds")); setWorld(w, null); return }
  const m = t.match(/^w\s*<\s*(\d+)\s*(k|m)b?$/)
  if (m) { go(at("shrink")); const kb = m[1] * (m[2] === "m" ? 1000 : 1); does.shrink(kb >= 2200 ? "0" : kb >= 764 ? "1" : kb >= 459 ? "2" : "3"); return }
  if (/^(download|install|get)$/.test(t)) { location.href = DL; return }
  if (/^(source|github)$/.test(t)) { location.href = GH; return }
  if (/^\d+$/.test(t)) { go(+t - 1); return }
  if (t === "help") { go(at("keys")); return }
  if (/^(q|qa|q!|wq|x)$/.test(t)) { say("Nothing here needs saving. Close the tab."); return }
  const s = scenes.findIndex(x => x.dataset.name.toLowerCase().startsWith(t)); if (s >= 0) { go(s); return }
  say("There is no command called “" + t + "”. Try theme laputa.")
}
cmd.addEventListener("submit", e => { e.preventDefault(); const t = box.value; ask(false); run(t) })
box.addEventListener("keydown", e => { if (e.key === "Escape") { e.stopPropagation(); ask(false) } }); box.addEventListener("blur", () => { if (!cmd.hidden) ask(false) })
addEventListener("keydown", e => {
  if (e.key === "Shift" && scenes[now].id === "keys") setShift(true)
  if (e.metaKey || e.ctrlKey || e.altKey || e.target.matches("input,textarea,select")) return
  const id = scenes[now].id, k = e.key
  if (k === ":") { e.preventDefault(); if (id === "keys") showKey(k); ask(true); return }
  if (id === "keys" && k !== "Tab" && !(k === " " && e.target.matches("button"))) { const n = k === " " ? "Space" : k === "Escape" ? "Esc" : k; if (KEYS[n]) { showKey(n); if (k === " " || k === "/" || k === "'") e.preventDefault() } }
  else if (does[id] && does[id](k)) { press(id, k); if (k === "/" || k === "'" || k.startsWith("Arrow")) e.preventDefault(); was = ""; return }
  if (k === "j") go(now + 1); else if (k === "k") go(now - 1)
  else if (k === "G") go(scenes.length - 1); else if (k === "g") { if (was === "g") { go(0); was = ""; return } }
  else if (k === "?" && id !== "keys") go(at("keys"))
  was = k
})
addEventListener("keyup", e => { if (e.key === "Shift") setShift(false) })

/* ---------------------------------------------------------------- the air: leaves, petals, embers. It rests when nobody looks. */
if (!still.matches) {
  const AIR = {
    leaf: [["#7fa04a", "#c98a34", "#a8c070"], 1.1, .5, "leaf"], howl: [["#ffffff", "#f7b6cc", "#c7a6ee"], .7, .45, "leaf"], april: [["#ffd0de", "#f7a8c0", "#fff"], .7, .6, "leaf"], moonkingdom: [["#ffd6ea", "#ffdf8a"], .4, .3, "star"],
    geofront: [["#ffb060", "#ff7a4a"], .3, -.7, "dot"], tensei: [["#ff9a6c", "#ffd0a0"], .35, -.35, "dot"], dawn: [["#fff6e6", "#ffd9c0"], .5, .35, "leaf"], koriko: [["#fff3d4"], .25, .1, "star"], trantor: [["#ffe0a0"], .2, -.1, "star"], section9: [["#52e0b8"], 0, 5, "rain"],
    mushishi: [["#c8ff9a"], .3, -.2, "dot"], lantern: [["#ffffff"], .4, .8, "dot"], vinland: [["#ffffff"], .8, .7, "dot"], neverland: [["#ffe08a"], .3, -.2, "star"], upside: [["#b8a8b0"], .3, .3, "dot"], nautilus: [["#bfeeee"], .1, -.7, "dot"], shibuya: [["#b89cff"], .2, -.4, "dot"], amestris: [["#f0b740"], .2, -.4, "dot"]
  }
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.className = "air"; c.setAttribute("aria-hidden", "true"); document.body.append(c)
  const n = innerWidth < 800 ? 14 : 26, bits = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), z: .4 + Math.random() * .8, t: Math.random() * 6.3, c: Math.random() }))
  let W2, H2, D, kind = "", see = 0, last = 0
  const size = () => { D = Math.min(devicePixelRatio || 1, 2); W2 = innerWidth; H2 = innerHeight; c.width = W2 * D; c.height = H2 * D }
  size(); addEventListener("resize", size)
  const tick = t => {
    requestAnimationFrame(tick)
    const dt = Math.min((t - last) / 1000, .05); last = t
    if (document.hidden || now < 0) return
    const s = scenes[now], want = s.id === "worlds" ? W[world][0] : s.dataset.world, end = scenes[scenes.length - 1].getBoundingClientRect().bottom < H2 * .7
    if (want !== kind || end) { see -= dt * 3; if (see <= 0) { see = 0; if (!end) kind = want } } else see = Math.min(1, see + dt)
    g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W2, H2)
    const a = AIR[kind]; if (!a || !see) return
    for (const b of bits) {
      b.t += dt; b.x += (a[1] * .03 + Math.sin(b.t * .9 + b.z * 9) * .008) * b.z * dt * 2; b.y += a[2] * .06 * b.z * dt * 2
      if (b.x > 1.04) b.x = -.04; if (b.y > 1.04) b.y = -.04; if (b.y < -.04) b.y = 1.04
      const x = b.x * W2, y = b.y * H2; g.fillStyle = g.strokeStyle = a[0][Math.floor(b.c * a[0].length)]
      g.globalAlpha = see * (a[3] === "leaf" ? .85 : .35 + .35 * Math.sin(b.t * 2.2))
      if (a[3] === "leaf") { const r = 5 * b.z + 2; g.save(); g.translate(x, y); g.rotate(b.t * .8 + b.c * 6); g.scale(1, .35 + .65 * Math.abs(Math.cos(b.t * 1.3))); g.beginPath(); g.moveTo(-r * 1.5, 0); g.quadraticCurveTo(0, -r, r * 1.5, 0); g.quadraticCurveTo(0, r, -r * 1.5, 0); g.fill(); g.restore() }
      else if (a[3] === "star") { const r = 4.5 * b.z; g.beginPath(); for (let i = 0; i < 8; i++) { const q = i * Math.PI / 4, l = i % 2 ? r * .28 : r; g.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l) } g.fill() }
      else if (a[3] === "rain") { g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 26 * b.z); g.stroke() }
      else { g.beginPath(); g.arc(x, y, 2.4 * b.z, 0, 7); g.fill() }
    }
  }
  requestAnimationFrame(tick)
}

measure(); addEventListener("load", measure); if (document.fonts) document.fonts.ready.then(measure)
if (location.hash) { const i = scenes.findIndex(s => "#" + s.id === location.hash); if (i > 0) { history.scrollRestoration = "manual"; requestAnimationFrame(() => go(i, true)) } }
})()
