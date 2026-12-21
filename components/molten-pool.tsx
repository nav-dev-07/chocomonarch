"use client";
import { useEffect, useRef } from "react";

/**
 * A pool of molten chocolate with the café's name floating in it.
 *
 * One simulation texture holds, per point: how far the chocolate has been dragged (rg),
 * and the ripple height and speed (ba). The pointer pushes it with a divergence-free
 * flow, so it curls the way a real stir does; the drag then decays and the letters
 * flow back into place.
 */

const VERT = `#version 300 es
in vec2 p; out vec2 v;
void main(){ v = p*.5+.5; gl_Position = vec4(p,0.,1.); }`;

const SIM = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uS; uniform vec2 uPx, uMouse, uVel; uniform float uAspect, uDt, uDrop, uInit, uHeal;
void main(){
  vec2 asp = vec2(uAspect, 1.);
  if (uInit > 0.) {
    vec2 c = (v - .5) * asp;
    float a = uInit * exp(-dot(c,c) * 1.6);
    vec2 r = mat2(cos(a), sin(a), -sin(a), cos(a)) * c;
    o = vec4(c - r, 0., 0.); return;
  }
  vec2 p = (v - uMouse) * asp;
  const float R = .13;
  float g = exp(-dot(p,p)/(R*R));
  float s0 = uVel.x*p.y - uVel.y*p.x;
  vec2 flow = g * (uVel + s0 * vec2(-2.*p.y, 2.*p.x)/(R*R));
  vec2 b = v - flow*uDt/asp;
  vec4 c = texture(uS, b);
  vec4 n = (texture(uS,b+vec2(uPx.x,0.)) + texture(uS,b-vec2(uPx.x,0.)) + texture(uS,b+vec2(0.,uPx.y)) + texture(uS,b-vec2(0.,uPx.y)))*.25;
  vec2 d = mix(c.xy, n.xy, .06) + flow*uDt;
  d *= exp(-uDt*uHeal);
  float vel = (c.w + (n.z - c.z)*1.1)*.955;
  float h = (c.z + vel)*.992;
  h -= g*min(length(uVel),2.5)*.0045;
  h -= uDrop*exp(-dot(p,p)/.0022)*.09;
  o = vec4(d, h, vel);
}`;

const BLUR = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uT; uniform vec2 uDir; uniform float uFirst;
void main(){
  float a=0., w=0., wide=0., ww=0.;
  for(int i=-16;i<=16;i++){
    float x=float(i)/16.;
    float k=exp(-x*x*4.);
    vec4 near=texture(uT, v+uDir*x), far=texture(uT, v+uDir*x*3.);
    a+=k*(uFirst>.5?near.r:near.g); wide+=k*(uFirst>.5?far.r:far.b); w+=k; ww+=k;
  }
  o=vec4(texture(uT,v).r, a/w, wide/ww, 1.);
}`;

const DRAW = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uS, uT; uniform vec2 uRes, uPx; uniform float uAspect, uTime, uLight;
uniform vec3 uPool, uStreak, uLetter;
float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y); }
float swell(vec2 q){
  return noise(q*1.5+vec2(uTime*.05,uTime*.03))*.075 + noise(q*3.1-vec2(uTime*.04,0.))*.028;
}
float height(vec2 uv, out vec2 q, out vec4 t){
  vec2 k = uPx*.5, asp = vec2(uAspect,1.);
  vec4 s = (texture(uS,uv+k)+texture(uS,uv-k)+texture(uS,uv+vec2(k.x,-k.y))+texture(uS,uv+vec2(-k.x,k.y)))*.25;
  q = uv*asp - s.xy;
  t = texture(uT, q/asp);
  float puff = smoothstep(.12,.98,t.g);
  return puff*.021 + t.b*.012 + s.z*.55 + swell(q);
}
float box(vec2 p, vec2 c, vec2 h, float f){ vec2 d=abs(p-c)-h; return smoothstep(f,0.,d.x)*smoothstep(f,0.,d.y); }
void main(){
  vec2 q,q1; vec4 t,t1; vec2 e = vec2(1.6/uRes.y,0.);
  vec2 asp = vec2(uAspect,1.);
  float h = height(v,q,t);
  float hx = height(v+vec2(e.x/uAspect,0.),q1,t1) - height(v-vec2(e.x/uAspect,0.),q1,t1);
  float hy = height(v+vec2(0.,e.x),q1,t1) - height(v-vec2(0.,e.x),q1,t1);
  vec3 N = normalize(vec3(-vec2(hx,hy)/(2.*e.x), 1.));
  vec3 V = normalize(vec3((.5-v)*vec2(min(uAspect,1.4),1.)*.5, 1.6));
  vec3 R = reflect(-V, N);

  float edge = t.g*.75 + t.r*.25;
  float soft = clamp(fwidth(edge)*1.2, .04, .3);
  float mask = smoothstep(.5-soft, .5+soft, edge);
  float vein = noise(q*vec2(2.2,5.)+noise(q*2.6)*3.);
  vec3 base = mix(uPool, uStreak, smoothstep(.52,.92,vein)*.6);
  base = mix(base, uLetter, mask);

  vec3 L = normalize(vec3(-.45,.75,.62));
  float dif = max(dot(N,L),0.);
  float wrap = dif*.62+.44;
  float shade = mix(1., .62, smoothstep(.0,.5,t.b)*(1.-mask));
  vec3 col = base*wrap*shade*1.12;
  col += base*base*.35*(1.-dif);

  vec2 r = R.xy/(R.z+.35);
  float env = box(r, vec2(-.42,.62), vec2(.34,.16), .16)
            + box(r, vec2(.62,.42), vec2(.05,.34), .07)*.75
            + box(r, vec2(.05,-.85), vec2(.7,.06), .2)*.25;
  float fres = .2 + .8*pow(1.-max(dot(N,V),0.),4.);
  col += env*fres*mix(vec3(1.,.9,.8), vec3(1.), uLight)*mix(1.35,.8,uLight);
  float sp = pow(max(dot(R,L),0.),70.);
  col += sp*mix(.75,.4,uLight);

  float vig = smoothstep(1.25,.35,length((v-.5)*vec2(1.1,1.)));
  col *= mix(.72,1.,vig);
  col += (hash(gl_FragCoord.xy)-.5)/200.;
  o = vec4(col,1.);
}`;

const PALETTE = {
  dark: { pool: "#2a1108", streak: "#6b3419", letter: "#f6dfb6", light: 0 },
  milk: { pool: "#7c3f20", streak: "#a9633a", letter: "#ffe9c4", light: 0.25 },
  white: { pool: "#efd6a6", streak: "#fbeccb", letter: "#3b170b", light: 1 },
} as const;

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

function start(canvas: HTMLCanvasElement, family: string, calm: boolean) {
  const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
  if (!gl || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) return null;

  const program = (frag: string) => {
    const pr = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(pr, sh);
    }
    gl.bindAttribLocation(pr, 0, "p");
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr) || "Shader failed");
    const cache = new Map<string, WebGLUniformLocation | null>();
    return {
      pr,
      u: (n: string) => {
        if (!cache.has(n)) cache.set(n, gl.getUniformLocation(pr, n));
        return cache.get(n)!;
      },
    };
  };
  const sim = program(SIM);
  const blur = program(BLUR);
  const draw = program(DRAW);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  type Target = { tex: WebGLTexture; fbo: WebGLFramebuffer; w: number; h: number };
  const texture = () => {
    const tex = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, tex);
    for (const [k, val] of [
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    ])
      gl.texParameteri(gl.TEXTURE_2D, k, val);
    return tex;
  };
  const target = (w: number, h: number): Target => {
    const tex = texture();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    const fbo = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    return { tex, fbo, w, h };
  };
  const drop = (t?: Target) => {
    if (!t) return;
    gl.deleteTexture(t.tex);
    gl.deleteFramebuffer(t.fbo);
  };
  const pass = (t: Target | null) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, t ? t.fbo : null);
    gl.viewport(0, 0, t ? t.w : canvas.width, t ? t.h : canvas.height);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const bind = (unit: number, tex: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
  };

  let a: Target | undefined;
  let b: Target | undefined;
  let letters: Target | undefined;
  let aspect = 1;
  let swirl = calm ? 0 : canvas.clientWidth < canvas.clientHeight ? 1.5 : 2.6;

  function resize() {
    const box = canvas.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(box.width * dpr);
    canvas.height = Math.round(box.height * dpr);
    aspect = box.width / box.height;

    // Letter shapes: each line is fitted to the same width, like a poster lockup.
    const art = document.createElement("canvas");
    art.width = Math.min(canvas.width, 2048);
    art.height = Math.round(art.width / aspect);
    const ctx = art.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.strokeStyle = "#fff";
    ctx.lineJoin = "round";
    ctx.textBaseline = "alphabetic";
    const fit = (word: string, width: number) => {
      ctx.font = `100px ${family}`;
      const m = ctx.measureText(word);
      const size = (100 * width) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
      ctx.font = `${size}px ${family}`;
      const n = ctx.measureText(word);
      return { size, left: n.actualBoundingBoxLeft, up: n.actualBoundingBoxAscent, down: n.actualBoundingBoxDescent };
    };
    let width = art.width * (aspect < 0.8 ? 0.9 : 0.88);
    const words = ["CHOCO", "MONARCH"];
    const measure = () => {
      const f = words.map((w) => fit(w, width));
      const gap = width * 0.035;
      return { f, gap, tall: f.reduce((s, x) => s + x.up + x.down, gap) };
    };
    let m = measure();
    const room = art.height * 0.74;
    if (m.tall > room) {
      width *= room / m.tall;
      m = measure();
    }
    // On tall screens the letters stretch, so the name still owns the pool
    const stretch = aspect < 0.8 ? Math.min(2.1, (art.height * 0.5) / m.tall) : 1;
    ctx.scale(1, stretch);
    let y = (art.height * (aspect < 0.8 ? 0.47 : 0.49)) / stretch - m.tall / 2;
    words.forEach((w, k) => {
      const f = m.f[k];
      ctx.font = `${f.size}px ${family}`;
      y += f.up;
      ctx.fillText(w, (art.width - width) / 2 + f.left, y);
      // Thicken slightly, so the fine strokes hold as much chocolate as the heavy ones
      ctx.lineWidth = width * 0.0065;
      ctx.strokeText(w, (art.width - width) / 2 + f.left, y);
      y += f.down + m.gap;
    });

    const raw = texture();
    gl!.pixelStorei(gl!.UNPACK_FLIP_Y_WEBGL, true);
    gl!.texImage2D(gl!.TEXTURE_2D, 0, gl!.RGBA, gl!.RGBA, gl!.UNSIGNED_BYTE, art);
    const tmp = target(art.width, art.height);
    drop(letters);
    letters = target(art.width, art.height);
    const spread = (width / art.width) * 0.0085;
    gl!.useProgram(blur.pr);
    gl!.uniform1i(blur.u("uT"), 0);
    bind(0, raw);
    gl!.uniform1f(blur.u("uFirst"), 1);
    gl!.uniform2f(blur.u("uDir"), spread, 0);
    pass(tmp);
    bind(0, tmp.tex);
    gl!.uniform1f(blur.u("uFirst"), 0);
    gl!.uniform2f(blur.u("uDir"), 0, spread * aspect);
    pass(letters);
    drop(tmp);
    gl!.deleteTexture(raw);

    drop(a);
    drop(b);
    const sh = aspect > 1 ? 400 : 640;
    const sw = Math.round(sh * aspect);
    a = target(sw, sh);
    b = target(sw, sh);
    gl!.useProgram(sim.pr);
    gl!.uniform1f(sim.u("uAspect"), aspect);
    gl!.uniform1f(sim.u("uInit"), swirl || 1e-6);
    pass(a);
    swirl = 0;
  }

  const mouse = { x: 0.5, y: 0.5, px: 0.5, py: 0.5, seen: false, drop: 0, last: 0 };
  const place = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) / r.width;
    mouse.y = 1 - (e.clientY - r.top) / r.height;
    if (!mouse.seen) {
      mouse.px = mouse.x;
      mouse.py = mouse.y;
      mouse.seen = true;
    }
    mouse.last = performance.now();
  };
  const move = (e: PointerEvent) => place(e);
  const down = (e: PointerEvent) => {
    mouse.seen = false;
    place(e);
    mouse.drop = 1;
  };
  const leave = () => (mouse.seen = false);
  const host = canvas.parentElement!;
  host.addEventListener("pointermove", move);
  host.addEventListener("pointerdown", down);
  host.addEventListener("pointerleave", leave);

  const choc = () => (document.documentElement.dataset.choc as keyof typeof PALETTE) || "dark";
  const flat = (k: keyof typeof PALETTE) => {
    const p = PALETTE[k];
    return [...rgb(p.pool), ...rgb(p.streak), ...rgb(p.letter), p.light];
  };
  const tone = flat(choc());

  let raf = 0;
  let running = false;
  let before = 0;
  let clock = 0;
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (!a || !b || !letters) return;
    const dt = Math.min((now - before) / 1000 || 0.016, 0.033);
    before = now;
    clock += calm ? 0 : dt;
    flat(choc()).forEach((goal, k) => (tone[k] += (goal - tone[k]) * 0.35));

    let vx = ((mouse.x - mouse.px) * aspect) / dt;
    let vy = (mouse.y - mouse.py) / dt;
    mouse.px += (mouse.x - mouse.px) * 0.6;
    mouse.py += (mouse.y - mouse.py) * 0.6;
    let mx = mouse.px;
    let my = mouse.py;
    // Left alone, an unseen spoon gives the pool a slow stir.
    if (!calm && now - mouse.last > 4200) {
      const k = clock * 0.55;
      mx = 0.5 + Math.cos(k) * 0.36;
      my = 0.42 + Math.sin(k * 2) * 0.2;
      vx = -Math.sin(k) * 0.36 * 0.55 * aspect * 1.1;
      vy = Math.cos(k * 2) * 0.4 * 0.55 * 1.1;
    }
    const speed = Math.hypot(vx, vy);
    const cap = speed > 3 ? 3 / speed : 1;

    gl.useProgram(sim.pr);
    gl.uniform1i(sim.u("uS"), 0);
    gl.uniform2f(sim.u("uPx"), 1 / a.w, 1 / a.h);
    gl.uniform2f(sim.u("uMouse"), mx, my);
    gl.uniform2f(sim.u("uVel"), vx * cap, vy * cap);
    gl.uniform1f(sim.u("uAspect"), aspect);
    gl.uniform1f(sim.u("uDt"), dt);
    gl.uniform1f(sim.u("uDrop"), mouse.drop);
    gl.uniform1f(sim.u("uInit"), 0);
    // The opening swirl settles quickly; a visitor's stir lingers
    gl.uniform1f(sim.u("uHeal"), clock < 2.4 ? 1.9 : 0.95);
    bind(0, a.tex);
    pass(b);
    [a, b] = [b, a];
    mouse.drop = 0;

    gl.useProgram(draw.pr);
    bind(0, a.tex);
    bind(1, letters.tex);
    gl.uniform1i(draw.u("uS"), 0);
    gl.uniform1i(draw.u("uT"), 1);
    gl.uniform2f(draw.u("uRes"), canvas.width, canvas.height);
    gl.uniform2f(draw.u("uPx"), 1 / a.w, 1 / a.h);
    gl.uniform1f(draw.u("uAspect"), aspect);
    gl.uniform1f(draw.u("uTime"), clock);
    gl.uniform3f(draw.u("uPool"), tone[0], tone[1], tone[2]);
    gl.uniform3f(draw.u("uStreak"), tone[3], tone[4], tone[5]);
    gl.uniform3f(draw.u("uLetter"), tone[6], tone[7], tone[8]);
    gl.uniform1f(draw.u("uLight"), tone[9]);
    pass(null);
  };
  const play = (on: boolean) => {
    if (on === running) return;
    running = on;
    if (on) {
      before = performance.now();
      raf = requestAnimationFrame(frame);
    } else cancelAnimationFrame(raf);
  };

  resize();
  const sized = new ResizeObserver(() => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    if (Math.abs(r.width * dpr - canvas.width) > 2 || Math.abs(r.height * dpr - canvas.height) > 2) resize();
  });
  sized.observe(canvas);
  const seen = new IntersectionObserver(([e]) => play(e.isIntersecting));
  seen.observe(canvas);

  return () => {
    play(false);
    sized.disconnect();
    seen.disconnect();
    host.removeEventListener("pointermove", move);
    host.removeEventListener("pointerdown", down);
    host.removeEventListener("pointerleave", leave);
    [a, b, letters].forEach(drop);
    [sim, blur, draw].forEach((p) => gl.deleteProgram(p.pr));
  };
}

export function MoltenPool() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-display") || "sans-serif";
    let stop: (() => void) | null = null;
    let gone = false;
    document.fonts
      .load(`100px ${family}`, "CHOMNAR")
      .catch(() => null)
      .then(() => {
        if (gone) return;
        try {
          stop = start(canvas, family, matchMedia("(prefers-reduced-motion: reduce)").matches);
        } catch (err) {
          console.error(err);
        }
        canvas.parentElement!.dataset.pool = stop ? "ready" : "none";
      });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  return <canvas ref={ref} className="pool" aria-hidden="true" />;
}
