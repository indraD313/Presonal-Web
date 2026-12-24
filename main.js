{
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - (1 - t) ** 3;
  const yt = id => "https://www.youtube.com/watch?v=" + id;
  const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const out = { target: "_blank", rel: "noopener" };
  document.documentElement.classList.add("js");

  // thumbnail lokal, cadangannya langsung dari YouTube
  const thumb = (id, alt = "") => {
    const i = el("img", { alt, src: `assets/works/${id}.webp` });
    i.addEventListener("error", () => { i.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`; }, { once: true });
    return i;
  };

  // klip pendek tanpa suara; baru dimuat saat pertama kali diputar, dan kembali ke gambar kalau gagal
  const clips = !calm && !navigator.connection?.saveData;
  const clipOf = (w, host, before = null) => {
    if (!w.clip || !clips) return null;
    let v, off;
    return on => {
      clearTimeout(off);
      if (on) {
        if (!v) {
          v = el("video", { className: "clip", muted: true, loop: true, playsInline: true, preload: "none", tabIndex: -1, src: w.clip === true ? `assets/clips/${w.id}.mp4` : w.clip });
          v.setAttribute("muted", ""); v.setAttribute("aria-hidden", "true"); if (w.focus && host.matches(".pane")) v.style.objectPosition = w.focus;
          v.addEventListener("playing", () => v.classList.add("on")); host.insertBefore(v, before);
        }
        v.play().catch(() => {}); if (v.readyState > 2) v.classList.add("on");
      } else if (v) { v.classList.remove("on"); off = setTimeout(() => v.pause(), 500); }
    };
  };

  /* ---------- hero: jendela ---------- */
  const hero = $(".hero"), glass = $(".glass"), box = $(".panes");
  const panes = WORKS.filter(w => w.hero).sort((a, b) => a.hero - b.hero).map(w => {
    const img = thumb(w.id); if (w.focus) img.style.objectPosition = w.focus;
    const a = el("a", { className: "pane play", href: yt(w.id), ariaLabel: `${w.title}, ${w.by}`, ...out }, img, el("span", { textContent: w.title }));
    a.roll = clipOf(w, a, a.lastChild); box.append(a); return a;
  });
  let rects = [], cols = 3, toPage, zoom = 0, focus = 4, zf = [0, 0], zc = [0, 0], zz = 1;
  const near = (x, y) => [zc[0] + zz * (x - zf[0]), zc[1] + zz * (y - zf[1])];
  function layout() {
    const W = hero.clientWidth, H = hero.clientHeight, tall = W < 760 || W / H < .85;
    cols = tall ? 2 : 3; const rows = Math.ceil(panes.length / cols);
    const w = tall ? W * .98 : Math.max(W * .64, H * .95), h = tall ? H * .7 : H * .92;
    const cx = tall ? W * .52 : W * .66, cy = tall ? H * .34 : H * .4;
    const th = (tall ? 11 : 15) * Math.PI / 180, sk = .05, c = Math.cos(th), s = Math.sin(th);
    const m = [c, s, sk * c - s, sk * s + c], gap = Math.min(W, H) * (tall ? .032 : .026);
    toPage = (x, y) => [cx + m[0] * (x - w / 2) + m[2] * (y - h / 2), cy + m[1] * (x - w / 2) + m[3] * (y - h / 2)];
    const pw = (w - gap * (cols - 1)) / cols, share = rows === 2 ? [.43, .57] : Array(rows).fill(1 / rows);
    const gy = gap * (rows === 2 ? 2.2 : 1), free = h - gy * (rows - 1);
    rects = panes.map((p, i) => {
      const col = i % cols, row = Math.floor(i / cols), ph = free * share[row];
      const x = col * (pw + gap), y = free * share.slice(0, row).reduce((a, b) => a + b, 0) + gy * row;
      const [e, f] = toPage(x, y);
      p.style.cssText = `width:${pw}px;height:${ph}px;transform:matrix(${[...m, e, f].join()})`;
      return [x, y, pw, ph];
    });
  }
  // scroll: kamera maju menembus satu jendela sampai langit memenuhi layar
  function through(t) {
    const W = hero.clientWidth, H = hero.clientHeight, [x, y, w, h] = rects[focus], e = t * t * (3 - 2 * t);
    zoom = t; zf = toPage(x + w / 2, y + h / 2); zc = [zf[0] + (W / 2 - zf[0]) * e, zf[1] + (H / 2 - zf[1]) * e];
    zz = Math.pow(1.45 * Math.max(W / w, H / h), Math.pow(t, 1.15));
    box.style.transform = `translate(${zc[0] - zz * zf[0]}px,${zc[1] - zz * zf[1]}px) scale(${zz})`; box.style.pointerEvents = t > .15 ? "none" : "";
    $$(".mark", hero).forEach(m => { m.style.opacity = clamp(1.5 - t * 2.6); m.style.transformOrigin = `${zf[0] - m.offsetLeft}px ${zf[1] - m.offsetTop}px`; m.style.scale = Math.pow(zz, .45); });
    const intro = $(".intro"); intro.style.opacity = clamp(1 - t * 5); intro.style.visibility = t > .2 ? "hidden" : "";
  }
  // kaca terbuka satu per satu; t = 0..1
  function clip(t) {
    glass.style.clipPath = `path("${rects.map(([x, y, w, h], i) => {
      // tiap baris digeser berlawanan arah, seperti daun jendela
      const row = Math.floor(i / cols), n = row % 2 ? cols - 1 - i % cols : i % cols;
      const k = ease(clamp(t * 1.9 - n * .2 - row * .1)), x0 = row % 2 ? x + w * (1 - k) : x, x1 = row % 2 ? x + w : x + w * k;
      return "M" + [[x0, y], [x1, y], [x1, y + h], [x0, y + h]].map(p => near(...toPage(...p)).map(v => v.toFixed(1)).join(" ")).join("L") + "Z";
    }).join("")}")`;
  }
  layout(); through(0);
  let open = calm ? 1 : 0; clip(open);
  // pembuka: tunggu font sebentar, geser daun jendela, lalu jendela hero menyusul terbuka
  const sash = $(".sash");
  if (calm) sash.remove();
  else {
    let begun = false;
    const begin = () => {
      if (begun) return; begun = true; document.documentElement.classList.add("go");
      let t0 = 0; const step = n => { t0 ||= n + 780; open = clamp((n - t0) / 1700); clip(open); if (open < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
      sash.addEventListener("animationend", e => /^open/.test(e.animationName) && sash.remove()); setTimeout(() => { sash.remove(); open = 1; clip(1); }, 4000);
    };
    Promise.all([document.fonts.load("100px Roabla"), new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 300))))]).then(begin, begin); setTimeout(begin, 2500);
  }

  // dua kaca menampilkan karya, bergantian
  let lit = [3, 1], hovering = null, turn = 0;
  const order = [5, 0, 4, 2, 3, 1];
  const paint = () => panes.forEach((p, i) => { const on = p === hovering || (lit.includes(i) && !(zoom && i === focus)); p.classList.toggle("on", on); p.roll?.(on && zoom < 1); });
  paint();
  panes.forEach(p => {
    const on = () => { hovering = p; paint(); }, off = () => { hovering = null; paint(); };
    p.addEventListener("pointerenter", e => e.pointerType === "mouse" && on()); p.addEventListener("pointerleave", off);
    p.addEventListener("focus", on); p.addEventListener("blur", off);
  });
  if (!calm) setInterval(() => { if (hovering || document.hidden || scrollY > innerHeight) return; lit = [lit[1], order[turn++ % order.length] % panes.length]; paint(); }, 2800);

  /* ---------- works: kolase ----------
     satu bidang miring, 3 kolom sejajar. [x, y, lebar, (tinggi)] dalam vw, versi desktop lalu versi HP */
  const col = [10, 38, 66], row = r => 32 + 15.75 * (r - 1), W1 = 24, W2 = 52;
  const SPOTS = [[0, 1, W2], [2, 1, W1], [2, 2, W1], [0, 3, W1], [1, 3, W1], [0, 4, W1], [0, 5, W1], [1, 4, W2], [1, 6, W1], [2, 6, W1], [0, 7, W1], [1, 7, W1]];
  const ROWS = 7, spot = i => {
    const [c, r, w] = SPOTS[i % 12], down = Math.floor(i / 12) * ROWS;
    return [[col[c], row(r + down), w], [7, 58 + i * 52 + Math.floor(i / 4) * 34, 78]];
  };
  // tinta mengisi dua sel kosong sampai ke tepi layar
  const INKS = [[[66, row(3), 50, 13.5], [40, 264, 80, 26]], [[-20, row(6), 54, 13.5], [-20, 506, 74, 26]]];
  const BARS = [[[28, row(6) - 5, 4, 14], [36, 498, 8, 22]]];
  const sheet = $(".sheet");
  const place = (e, [a, b]) => { [..."xywh"].forEach((k, i) => { if (a[i] != null) e.style.setProperty("--" + k, a[i]); if (b[i] != null) e.style.setProperty("--m" + k, b[i]); }); sheet.append(e); return e; };
  const inks = INKS.map((s, i) => place(el("div", { className: "piece ink", ariaHidden: "true" }, el("canvas")), s));
  inks.forEach((b, i) => b.classList.add(i % 2 ? "dl" : "dr"));
  const bars = BARS.map(s => place(el("i", { className: "piece bar dd" }), s));
  const cards = WORKS.map((w, i) => {
    const img = thumb(w.id); img.loading = "lazy";
    const pic = el("div", { className: "pic" }, img);
    const a = el("a", { className: "piece card play", href: yt(w.id), ...out }, pic, el("div", { className: "tab" }, el("b", { textContent: w.title }), el("small", { textContent: w.by })));
    place(a, spot(i));
    // arah masuk: karya besar dari bawah, sisanya dari sisi kolomnya; di HP bergantian kiri dan kanan
    const [c, , big] = SPOTS[i % 12], wide = innerWidth > 1000;
    a.classList.add(wide ? big === W2 ? "du" : ["dl", "dd", "dr"][c] : i % 2 ? "dr" : "dl"); if (wide) a.style.setProperty("--wait", c * .1 + "s");
    const roll = clipOf(w, pic);
    // karya besar, dan semua karya di layar sentuh, berputar sendiri saat di tengah layar
    if (roll && (!fine || (wide && big === W2))) new IntersectionObserver(([e]) => roll(e.isIntersecting), { rootMargin: fine ? "-20% 0px" : "-35% 0px" }).observe(a);
    if (!fine || calm) return a;
    // hover: intip beberapa frame videonya
    let timer, frames;
    if (roll && !(wide && big === W2)) { a.addEventListener("pointerenter", () => roll(true)); a.addEventListener("pointerleave", () => roll(false)); }
    if (!roll) a.addEventListener("pointerenter", () => {
      frames ||= [1, 2, 3].map(n => { const f = el("img", { className: "frame", alt: "", src: `https://i.ytimg.com/vi/${w.id}/hq${n}.jpg` }); pic.append(f); return f; });
      let n = -1;
      timer = setInterval(() => { n = (n + 1) % 4; frames.forEach((f, i) => f.classList.toggle("on", i === n && f.naturalWidth > 0)); }, 850);
    });
    a.addEventListener("pointermove", e => { const r = a.getBoundingClientRect(); a.style.setProperty("--px", (.5 - (e.clientX - r.left) / r.width) * 4 + "%"); a.style.setProperty("--py", (.5 - (e.clientY - r.top) / r.height) * 4 + "%"); });
    a.addEventListener("pointerleave", () => { clearInterval(timer); frames?.forEach(f => f.classList.remove("on")); a.style.removeProperty("--px"); a.style.removeProperty("--py"); });
    return a;
  });
  // tiap objek masuk sekali, saat mulai terlihat
  const words = $$(".works .word");
  words.forEach(w => { const s = w.textContent; w.textContent = ""; [...s].forEach((ch, n) => { const l = el("i", { textContent: ch, ariaHidden: "true" }); l.style.setProperty("--n", n); w.append(l); }); if (w.id) w.ariaLabel = s; });
  // jaga jarak antarhuruf asli font setelah judul dipecah
  document.fonts.load("100px Roabla").then(() => {
    const g = el("canvas").getContext("2d"); g.font = "100px Roabla"; const w = s => g.measureText(s).width;
    words.forEach(e => [...e.children].forEach((l, i, a) => { if (i) { const p = a[i - 1].textContent, q = l.textContent; l.style.marginLeft = (w(p + q) - w(p) - w(q)) / 100 + "em"; } }));
  }).catch(() => {});
  const peek = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; peek.unobserve(e.target);
    (e.target === words[0] ? words : [e.target]).forEach(t => t.classList.add("in"));
  }), { rootMargin: "0px 0px -14% 0px" });
  [words[0], $(".works .lily"), ...inks, ...bars, ...cards].forEach(o => peek.observe(o));

  /* ---------- works: tinta marmer ---------- */
  const INK = `precision highp float;uniform vec2 R;uniform float T,S,D,N;uniform vec3 M;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float f(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.3;a*=.48;}return s;}
float hex(vec2 p){p*=vec2(1.,.57735);p.x+=.0;vec2 s=vec2(1.,1.7320508),q=vec2(p.x,p.y*1.7320508);vec4 c=floor(vec4(q,q-vec2(.5,1.))/s.xyxy)+.5;vec4 g=vec4(q-c.xy*s,q-(c.zw+.5)*s);vec2 a=dot(g.xy,g.xy)<dot(g.zw,g.zw)?g.xy:g.zw;a=abs(a);return .5-max(dot(a,s*.5),a.x);}
void main(){vec2 px=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y)/S;vec2 w=px+vec2(0,D);
vec2 p=w/640.;vec2 m=px-M.xy;float g=exp(-dot(m,m)/26000.)*M.z;p+=vec2(-m.y,m.x)/640.*g*1.1;
p=mat2(.86,-.5,.5,.86)*p;p.x*=.72;
vec2 q=vec2(f(p+T*.03),f(p+vec2(5.2,1.3)-T*.024));
vec2 r=vec2(f(p+2.6*q+vec2(1.7,9.2)+T*.02),f(p+2.6*q+vec2(8.3,2.8)));
float v=f(p*.8+2.3*r);v=clamp((v-.22)/.52,0.,1.);
float wet=f(w/70.+r*3.),gr=h(floor(w*1.3));
vec3 deep=vec3(.035,.27,.60),mid=vec3(.17,.50,.90),sky=vec3(.42,.72,.97),ice=vec3(.76,.90,1.),pale=vec3(.95,.985,1.);
deep=mix(deep,vec3(.025,.075,.21),N);mid=mix(mid,vec3(.07,.22,.54),N);sky=mix(sky,vec3(.15,.36,.72),N);ice=mix(ice,vec3(.30,.52,.86),N);pale=mix(pale,vec3(.66,.81,1.),N);
float e=.012;
vec3 c=mix(deep,deep*1.35,wet);
c=mix(c,mix(mid,sky,smoothstep(.25,.75,wet)*.75),smoothstep(.2-e,.2+e,v));
c=mix(c,pale,smoothstep(.43-e,.43+e,v));
c=mix(c,mix(ice,sky,wet*.75),smoothstep(.485-e,.485+e,v));
c=mix(c,mix(sky,mid,smoothstep(.3,.7,wet)),smoothstep(.60-e,.60+e,v));
c=mix(c,pale,smoothstep(.745-e,.745+e,v));
c=mix(c,ice,smoothstep(.80-e,.80+e,v));
float vein=smoothstep(.012,.0,abs(v-.2))*.8+smoothstep(.007,.0,abs(v-.67))*.7;c=mix(c,pale,vein*smoothstep(.35,.6,wet));
float gold=smoothstep(.055,.0,abs(v-.60-.03*(wet-.5)))*smoothstep(.50,.62,f(w/150.+3.))*step(.42,n(w/2.6)*.6+n(w/7.)*.5);
c=mix(c,mix(vec3(.80,.60,.26),vec3(1.,.87,.52),n(w/5.)),gold);
c+=(gr-.5)*.035;
float dots=step(.9965,h(floor(w/3.)))*smoothstep(.4,.6,wet);c=mix(c,deep,dots*.6);
float hx=smoothstep(.022,.0,hex(w/54.))*smoothstep(.52,.68,f(w/260.+11.));c=mix(c,vec3(1.),hx*.55);
gl_FragColor=vec4(c,1.);}`;
  let px = -1, py = -1;
  const works = $(".works"), TILT = 6 * Math.PI / 180, tc = Math.cos(TILT), ts = Math.sin(TILT);
  const glc = document.createElement("canvas"), gl = glc.getContext("webgl", { antialias: false, alpha: false });
  const root = document.documentElement, dark = () => root.dataset.theme === "dark";
  let U = null, inkT = 40, stir = 0, night = +dark();
  // disiapkan di latar belakang supaya pembuka tidak tertahan
  if (gl) {
    const pr = gl.createProgram(), par = gl.getExtension("KHR_parallel_shader_compile");
    [[gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"], [gl.FRAGMENT_SHADER, INK]].forEach(([t, s]) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(pr, o); });
    gl.bindAttribLocation(pr, 0, "a"); gl.linkProgram(pr);
    const ready = () => {
      if (par && !gl.isContextLost() && !gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR)) return setTimeout(ready, 120);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return console.warn(gl.getProgramInfoLog(pr));
      gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      U = Object.fromEntries([..."RTSDMN"].map(k => [k, gl.getUniformLocation(pr, k)])); size(); ink();
    };
    setTimeout(ready, par ? 60 : calm ? 0 : 3200);
  }
  inks.push($(".show-ink"));
  let ks = 1, pad = 0;
  function size() {
    if (!U) return;
    ks = innerWidth < 1001 ? Math.min(devicePixelRatio || 1, 1.6) : Math.min(1, 1500 / innerWidth); pad = Math.round(innerHeight * .15);
    glc.width = innerWidth * ks; glc.height = (innerHeight + pad * 2) * ks;
    inks.forEach(b => { const c = b.firstElementChild; c.width = b.offsetWidth * ks; c.height = b.offsetHeight * ks; });
  }
  // satu lukisan tinta seukuran layar, tiap jendela menampilkan bagiannya sendiri
  function ink() {
    if (!U) return;
    const seen = inks.map(b => [b, b.getBoundingClientRect()]).filter(([, r]) => r.width && r.bottom > -pad && r.top < innerHeight + pad); if (!seen.length) return;
    gl.viewport(0, 0, glc.width, glc.height);
    gl.uniform2f(U.R, glc.width, glc.height); gl.uniform1f(U.T, inkT); gl.uniform1f(U.N, night); gl.uniform1f(U.S, ks); gl.uniform1f(U.D, -works.getBoundingClientRect().top * .55);
    gl.uniform3f(U.M, px, py + pad, stir); gl.drawArrays(gl.TRIANGLES, 0, 3);
    seen.forEach(([b, r]) => {
      const c = b.firstElementChild, g = c.getContext("2d"), cx = (r.left + r.width / 2) * ks, cy = (r.top + r.height / 2 + pad) * ks;
      g.setTransform(tc, -ts, ts, tc, c.width / 2 - (cx * tc + cy * ts), c.height / 2 - (cy * tc - cx * ts)); g.drawImage(glc, 0, 0);
    });
  }

  /* ---------- commissions ---------- */
  const menu = $(".menu"), show = $(".show-pane"), items = [];
  let shown = 0;
  const cta = { Open: "Request", Waitlist: "Join waitlist", Closed: "View on VGen" };
  function pick(it, on = true) {
    items.forEach(o => { const y = o === it && on; o.row.classList.toggle("on", y); o.btn.setAttribute("aria-expanded", y); });
    if (show.dataset.src === it.d.img) return;
    show.dataset.src = it.d.img; const at = items.indexOf(it); show.style.setProperty("--dir", at < shown ? -1 : 1); shown = at;
    show.append(el("img", { src: it.d.img, alt: "" })); while (show.children.length > 2) show.firstChild.remove();
    show.classList.toggle("play", !!it.d.watch);
    if (it.d.watch) { show.href = yt(it.d.watch); show.setAttribute("aria-label", `Watch a ${it.g.name} ${it.d.name} sample`); }
    else { show.removeAttribute("href"); show.removeAttribute("aria-label"); }
  }
  SERVICES.forEach((g, gi) => {
    const box = el("div", { className: "group" }, el("h3", {}, g.name, el("span", { className: "tag " + g.status.toLowerCase(), textContent: g.status })));
    g.items.forEach((d, i) => {
      const id = `s${gi}-${i}`, dl = el("dl");
      d.specs.forEach(([k, v]) => dl.append(el("div", {}, el("dt", { textContent: k }), el("dd", { textContent: v }))));
      const btn = el("button", { type: "button" }, el("span", { textContent: d.name }), el("span", { className: "price", textContent: d.price }));
      btn.setAttribute("aria-controls", id);
      const fold = el("div", { className: "fold", id }, el("div", {}, dl, el("a", { className: "btn", href: d.url, ...out, textContent: cta[g.status] })));
      const row = el("div", { className: "item" }, btn, fold), it = { g, d, row, btn };
      btn.addEventListener("click", () => pick(it, !row.classList.contains("on")));
      items.push(it); box.append(row);
    });
    menu.append(box);
  });
  pick(items[0]);
  // dua tampilan: "lama" dan "baru" memakai isi yang sama, hanya gaya .v2 yang berbeda
  const parts = [$(".show"), $(".show-ink"), ...$$(".group>*")];
  $$(".group").forEach(g => [...g.children].forEach((e, n) => e.style.setProperty("--n", n)));
  const enter = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); enter.unobserve(e.target); } }), { rootMargin: "0px 0px -10% 0px" });
  function look(v) {
    $(".comm").classList.toggle("v2", v === "baru"); size();
    parts.forEach(p => { p.classList.remove("in"); enter.unobserve(p); enter.observe(p); });
  }
  look(COMMISSIONS);

  LINKS.forEach(l => $(".links").append(el("li", {}, el("a", { href: l.url, textContent: l.name, ...out }))));

  /* ---------- gerak: scroll + pointer ---------- */
  const splits = $$(".split"), comm = $(".comm"), skies = $$(".sky").map(s => ({ s, layers: $$("[data-depth]", s) }));
  let mx = 0, my = 0, tx = 0, ty = 0;
  // masuk lewat jendela; tepi langit Commissions kembali lurus saat mendekat
  const band = $(".band"), soft = t => t * t * (3 - 2 * t);
  const foot = $(".foot"), lid = $(".lid");
  let wasK = -1, wasQ = -1;
  function passage() {
    if (calm) return;
    const t = clamp(scrollY / (hero.clientHeight * .8)), k = 1 - soft(clamp((innerHeight * .75 - band.getBoundingClientRect().top) / (innerHeight * .7)));
    if (t !== zoom) { const flip = !t !== !zoom; through(t); clip(open); if (flip) paint(); }
    if (k !== wasK) { wasK = k; band.style.setProperty("--k", k.toFixed(4)); }
    const q = 1 - soft(clamp((innerHeight * .55 - foot.getBoundingClientRect().top) / (innerHeight * .55)));
    if (q !== wasQ) { wasQ = q; lid.style.setProperty("--q", q.toFixed(4)); }
  }
  function move() {
    passage();
    skies.forEach(({ s, layers }) => {
      const r = s.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      const k = calm ? 0 : (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
      layers.forEach(l => { const d = +l.dataset.depth; l.style.transform = `translate3d(${-mx * d}px,${-my * d * .5 + k * d * 1.6 + (s.parentNode === glass ? zoom * zoom * d * innerHeight * .011 : 0)}px,0)`; });
    });
    const c = comm.getBoundingClientRect().top + $(".band").offsetHeight;
    const s = calm ? 0 : clamp((c / innerHeight - .5) * .5, -.2, .2); splits.forEach(e => e.style.setProperty("--s", s.toFixed(4)));
    if (calm) ink();
  }
  let queued = false;
  const tick = () => { queued = false; mx += (tx - mx) * .08; my += (ty - my) * .08; move(); if (Math.abs(tx - mx) + Math.abs(ty - my) > .002) ask(); };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  addEventListener("scroll", ask, { passive: true });
  addEventListener("resize", () => { layout(); through(zoom); clip(open); size(); ask(); });
  size(); move();
  // tinta mengalir pelan selama Works terlihat, dan teraduk oleh kursor
  let flowing = false, last = 0;
  const flow = n => { if (!flowing) return; requestAnimationFrame(flow); const dt = Math.min(n - last, 60); last = n; inkT += dt * .001 * 1.6; stir += ((Math.abs(tx - mx) + Math.abs(ty - my) > .02 ? 1 : 0) - stir) * .03; ink(); };
  const wet = new Set();
  if (!calm) { const o = new IntersectionObserver(es => { es.forEach(e => wet[e.isIntersecting ? "add" : "delete"](e.target)); const was = flowing; flowing = wet.size > 0; if (flowing && !was) requestAnimationFrame(flow); }, { rootMargin: "15% 0px" }); o.observe(works); o.observe($(".show")); }

  const cur = $(".cursor");
  const aim = t => cur.classList.toggle("on", !!t?.closest?.(".play"));
  if (fine) addEventListener("scroll", () => px >= 0 && aim(document.elementFromPoint(px, py)), { passive: true });
  if (fine) addEventListener("pointermove", e => {
    px = e.clientX; py = e.clientY;
    if (!calm) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; ask(); }
    cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
    aim(e.target);
  }, { passive: true });
  if (fine) { addEventListener("pointerdown", () => cur.classList.add("press")); addEventListener("pointerup", () => cur.classList.remove("press")); }
  document.documentElement.addEventListener("pointerleave", () => cur.classList.remove("on"));

  // awan berhenti saat tidak terlihat, supaya hemat baterai
  const rest = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("still", !e.isIntersecting)));
  $$(".sky,.show-sky").forEach(s => rest.observe(s));

  /* ---------- dark mode ---------- */
  const mode = $(".mode"), auto = matchMedia("(prefers-color-scheme:dark)");
  // bintang digambar sekali, baru saat mode gelap pertama kali dipakai
  function stars() {
    if (root.style.getPropertyValue("--stars-a")) return;
    ["a", "b"].forEach((k, j) => {
      const c = el("canvas", { width: 2200, height: 1500 }), g = c.getContext("2d");
      for (let i = 0; i < (j ? 70 : 230); i++) {
        const r = j ? 1.6 + Math.random() * 1.8 : .7 + Math.random() ** 3 * 2, x = 8 + Math.random() * 2184, y = 8 + Math.random() * 1484;
        g.globalAlpha = j ? 1 : .35 + Math.random() * .6; g.fillStyle = Math.random() < .2 ? "#ffeeb5" : "#e6f0ff"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      }
      root.style.setProperty("--stars-" + k, `url(${c.toDataURL()})`);
    });
  }
  function wear(t) {
    root.dataset.theme = t; night = +dark(); if (dark()) stars();
    mode.setAttribute("aria-pressed", dark()); $("meta[name=theme-color]").content = dark() ? "#0b1c49" : "#2f7fe6"; ink();
  }
  wear(root.dataset.theme);
  mode.addEventListener("click", () => {
    const t = dark() ? "light" : "dark"; try { localStorage.setItem("theme", t); } catch {}
    if (calm || !document.startViewTransition) return wear(t);
    const r = mode.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => wear(t)).ready.then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${R}px at ${x}px ${y}px)`] }, { duration: 750, easing: "cubic-bezier(.6,0,.2,1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
  });
  auto.addEventListener("change", () => { let s; try { s = localStorage.getItem("theme"); } catch {} if (!s) wear(auto.matches ? "dark" : "light"); });

  const tabs = $$('.nav a:not(.nav-me)');
  const spy = new IntersectionObserver(es => es.forEach(e => { const t = tabs.find(a => a.hash === "#" + e.target.id); t.classList.toggle("now", e.isIntersecting); }), { rootMargin: "-50% 0px -50% 0px" });
  spy.observe(works); spy.observe(comm);
}
