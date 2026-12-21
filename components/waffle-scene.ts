import data from "./waffle-data.json";

/**
 * The café's real Waffle Monarch, coming together as you scroll.
 *
 * Every layer is the same photographed plate at a different moment: bare, chocolate, white
 * drizzle, fruit, finished. `flow` holds when the pour reaches each point, so moving one number
 * moves a liquid edge through the pockets and over the ridges. The fruit is cut out piece by
 * piece and dropped back onto the exact spot it was photographed in.
 */

const [W, H] = data.size;
const CENTRE = [681, 466];
const PLATE = 1356;
const N = data.pieces.length;

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));

// Quads are placed in photo pixels, then the whole table is scaled, turned and tilted together
const VERT = `#version 300 es
in vec2 q; out vec2 v;
uniform vec4 uBox; uniform vec2 uSpin, uCentre, uAt, uRes, uTilt; uniform float uScale, uTurn;
mat2 rot(float a){ return mat2(cos(a), sin(a), -sin(a), cos(a)); }
void main(){
  v = q;
  vec2 mid = uBox.xy + uBox.zw * .5;
  vec2 p = mid + rot(uSpin.x) * ((q - .5) * uBox.zw * uSpin.y);
  p = rot(uTurn) * (p - uCentre) * uScale;
  float w = 1. + dot(p / uRes, uTilt);
  vec2 s = (uAt + p / w) / uRes * 2. - 1.;
  gl_Position = vec4(vec2(s.x, -s.y) * w, 0., w);
}`;

const TABLE = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uPlain, uMilk, uWhite, uFruit, uFinal, uFlow, uLand;
uniform vec4 uCrop; uniform vec2 uSize, uTip;
uniform float uDarkQ, uMilkQ, uWhiteQ, uFruitQ, uEndQ, uTime, uPour;

float at(vec2 u, int k){ vec4 f = texture(uFlow, u); return k == 0 ? f.r : f.g; }

vec3 pour(vec3 under, vec3 over, float q, int k, float body, float lip){
  if (q <= 0.) return under;
  if (q >= 1.) return over;
  vec2 e = 5. / uSize;
  float a = at(v, k);
  vec2 g = vec2(at(v + vec2(e.x,0.), k) - at(v - vec2(e.x,0.), k), at(v + vec2(0.,e.y), k) - at(v - vec2(0.,e.y), k)) / 10.;
  float slope = max(length(g), .0004);
  float d = (q * 1.03 - a) / slope;               // photo pixels behind the liquid's edge
  float wet = smoothstep(-1.2, 1.2, d);
  float facing = dot(g / slope, normalize(vec2(-.6, -.8)));
  under *= 1. - .36 * body * smoothstep(-11. * lip, 0., d) * (1. - wet);
  float bead = body * (1. - smoothstep(0., 16. * lip, d));
  over *= 1. + bead * (.3 * facing - .12);
  over += body * exp(-pow((d - 6. * lip) / (2.6 * lip), 2.)) * smoothstep(-.1, 1., facing) * .42;
  return mix(under, over, wet);
}

void main(){
  vec4 base = texture(uPlain, v);
  vec2 px = v * uSize, c = (px - uCrop.xy) / uCrop.zw;
  vec3 land = texture(uLand, v).rgb;
  vec3 col = base.rgb;
  if (base.a > .995 && c.x > 0. && c.y > 0. && c.x < 1. && c.y < 1.) {
    // Rings spreading from where the pour lands
    vec2 away = px - uTip; away.y *= 1.5;
    float r = length(away) + .001;
    vec2 ring = away / r * sin(r * .24 - uTime * 7.) * exp(-r / 55.) * 3.4 * uPour * land.r;
    vec3 milk = texture(uMilk, c + ring / uCrop.zw).rgb;
    vec3 shine = max(milk - vec3(.5, .34, .26), 0.);
    vec3 dark = mix(milk, milk * vec3(.47, .37, .36) + shine * .75, land.r);
    vec3 white = texture(uWhite, c).rgb;
    vec3 fruit = texture(uFruit, c).rgb;
    vec3 done = texture(uFinal, c).rgb;
    col = pour(col, dark, uDarkQ, 0, land.r, 1.);
    col = pour(col, milk, uMilkQ, 0, land.r, 1.);
    float thin = smoothstep(.15, .4, distance(white, milk));
    col = pour(col, white, uWhiteQ, 1, thin, .45);
    col = mix(col, fruit, smoothstep(-.02, 0., uFruitQ - land.g + ${(0.5 / N).toFixed(5)}));
    float last = smoothstep(.15, .4, distance(done, fruit));
    col = pour(col, done, uEndQ, 1, last, .45);
    // The rim always comes from one photo
    col = mix(base.rgb, col, land.b);
  }
  o = vec4(col, base.a);
}`;

const PIECE = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D uPieces; uniform vec4 uRect; uniform float uShade;
void main(){
  vec2 u = uRect.xy + v * uRect.zw;
  if (uShade > 0.) { o = vec4(.12, .04, .02, 1.) * textureLod(uPieces, u, 3.2).a * uShade; return; }
  o = texture(uPieces, u);
}`;

// The falling ribbon of chocolate, and the soft mound where it lands
const STREAM = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform vec3 uTint; uniform float uTime, uMound, uTop, uEnd;
void main(){
  if (uMound > 0.) {
    vec2 p = (v - .5) * 2.;
    float r = length(p);
    float h = sqrt(max(0., 1. - r * r));
    float coil = sin(r * 15. - uTime * 8.) * .06 * (1. - r);
    float lit = .74 + .3 * h + coil - .22 * (p.x * .6 + p.y * .8);
    float glint = exp(-dot(p - vec2(-.34, -.38), p - vec2(-.34, -.38)) * 26.);
    float a = smoothstep(1., .8, r) * uMound;
    o = vec4((uTint * lit + glint * .5) * a, a); return;
  }
  float low = v.y * v.y;
  float x = (v.x - .5) * 2. + sin(v.y * 17. - uTime * 6.) * .07 * low;
  float half_ = mix(.8, .46, low) + .04 * sin(v.y * 31. - uTime * 11.);
  float t = x / half_;
  float edge = smoothstep(1., .84, abs(t));
  float a = edge * step(uTop, v.y) * step(v.y, uEnd);
  float lit = .58 + .5 * sqrt(max(0., 1. - t * t)) - .1 * t;
  float glint = exp(-pow((t + .38) * 6.5, 2.)) * (.42 + .16 * sin(v.y * 23. - uTime * 9.));
  o = vec4((uTint * lit + glint) * a, a);
}`;

const TINT = { dark: [0.2, 0.08, 0.045], milk: [0.37, 0.17, 0.09], white: [0.95, 0.92, 0.88] };

const picture = async (name: string, premultiply = false) => {
  const res = await fetch(`/waffle/${name}.webp`);
  if (!res.ok) throw new Error(`waffle/${name}: ${res.status}`);
  return createImageBitmap(await res.blob(), {
    premultiplyAlpha: premultiply ? "premultiply" : "none",
    colorSpaceConversion: "none",
  });
};

/** Unpacks the two 12-bit arrival times, so the liquid's edge moves without stepping. */
function unpack(img: ImageBitmap) {
  const cv = document.createElement("canvas");
  cv.width = img.width;
  cv.height = img.height;
  const c = cv.getContext("2d", { willReadFrequently: true })!;
  c.drawImage(img, 0, 0);
  const { data: d } = c.getImageData(0, 0, cv.width, cv.height);
  const f = new Float32Array(cv.width * cv.height * 2);
  for (let k = 0; k < f.length / 2; k++) {
    f[k * 2] = ((d[k * 4] << 4) | (d[k * 4 + 2] >> 4)) / 4095;
    f[k * 2 + 1] = ((d[k * 4 + 1] << 4) | (d[k * 4 + 2] & 15)) / 4095;
  }
  return f;
}

function along(path: number[][], t: number) {
  const z = clamp(t) * (path.length - 1);
  const k = Math.min(Math.floor(z), path.length - 2);
  return [0, 1].map((n) => path[k][n] + (path[k + 1][n] - path[k][n]) * (z - k));
}

export async function mountWaffle(canvas: HTMLCanvasElement, progress: () => number, calm: boolean, cancelled: () => boolean) {
  const context = canvas.getContext("webgl2", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!context) throw new Error("WebGL2 is not available");
  const gl: WebGL2RenderingContext = context;

  const [plain, milk, white, fruit, final, pieces, flow, land] = await Promise.all([
    picture("plain", true),
    picture("milk"),
    picture("white"),
    picture("fruit"),
    picture("final"),
    picture("pieces", true),
    picture("flow"),
    picture("land"),
  ]);
  if (cancelled()) return () => {};

  const build = (frag: string) => {
    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]] as const) {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
      gl.attachShader(prog, s);
    }
    gl.bindAttribLocation(prog, 0, "q");
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? "link");
    const at: Record<string, WebGLUniformLocation> = {};
    for (let k = 0; k < gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS); k++) {
      const { name } = gl.getActiveUniform(prog, k)!;
      at[name] = gl.getUniformLocation(prog, name)!;
    }
    return { prog, at };
  };
  const table = build(TABLE);
  const piece = build(PIECE);
  const stream = build(STREAM);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const wrap = (mips: boolean) => {
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mips ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mips) gl.generateMipmap(gl.TEXTURE_2D);
  };
  const units = { uPlain: plain, uMilk: milk, uWhite: white, uFruit: fruit, uFinal: final, uFlow: flow, uLand: land, uPieces: pieces };
  Object.entries(units).forEach(([name, img], k) => {
    gl.activeTexture(gl.TEXTURE0 + k);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    if (name === "uFlow") gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, img.width, img.height, 0, gl.RG, gl.FLOAT, unpack(img));
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    wrap(name !== "uFlow" && name !== "uLand");
    img.close();
    for (const { prog, at } of [table, piece]) {
      if (!at[name]) continue;
      gl.useProgram(prog);
      gl.uniform1i(at[name], k);
    }
  });

  let wide = 1;
  let tall = 1;
  let scale = 1;
  let at = [0, 0];
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    wide = w;
    tall = h;
    const side = w > 860;
    scale = (side ? Math.min(w * 0.58, h * 1.12) : Math.min(w * 0.93, h * 0.72)) / PLATE;
    at = side ? [w * 0.675, h * 0.5] : [w * 0.5, h * 0.47];
  };
  const sized = new ResizeObserver(resize);
  sized.observe(canvas);
  resize();

  const tilt = { x: 0, y: 0, gx: 0, gy: 0 };
  const move = (e: PointerEvent) => {
    tilt.gx = (e.clientX / innerWidth) * 2 - 1;
    tilt.gy = (e.clientY / innerHeight) * 2 - 1;
  };
  if (!calm) addEventListener("pointermove", move, { passive: true });

  function draw(p: number, time: number) {
    const cuts = [0.1, 0.27, 0.44, 0.61];
    const [dark, mid, pale] = [0, 1, 2].map((k) => span(p, cuts[k], cuts[k + 1]));
    const f = span(p, 0.62, 0.88);
    const end = span(p, 0.89, 0.98);

    // Whichever chocolate is pouring now, and where it lands
    const now = [
      { q: dark, tint: TINT.dark, way: data.choc, size: 42 },
      { q: mid, tint: TINT.milk, way: data.choc, size: 42 },
      { q: pale, tint: TINT.white, way: data.white, size: 17 },
      { q: end, tint: TINT.white, way: data.white, size: 15 },
    ].find(({ q }) => q > 0 && q < 1);
    const run = now ? (now.q * 1.03) / now.way.end : 0;
    const tip = now ? along(now.way.path, run) : [0, 0];
    const flowing = now ? smooth(0.02, 0.06, run) * (1 - smooth(0.98, 1.02, run)) : 0;

    const zoom = scale * (1.09 - 0.09 * smooth(0, 0.3, p));
    const turn = -0.05 + 0.05 * smooth(0, 0.7, p) + tilt.x * 0.012;
    const place = ({ prog, at: u }: ReturnType<typeof build>) => {
      gl.useProgram(prog);
      gl.uniform2f(u.uCentre, CENTRE[0], CENTRE[1]);
      gl.uniform2f(u.uAt, at[0] + tilt.x * 10, at[1] + tilt.y * 6);
      gl.uniform2f(u.uRes, wide, tall);
      gl.uniform2f(u.uTilt, -tilt.x * 0.09, -0.02 - tilt.y * 0.07);
      gl.uniform1f(u.uScale, zoom);
      gl.uniform1f(u.uTurn, turn);
      return u;
    };
    const box = (u: Record<string, WebGLUniformLocation>, x: number, y: number, w: number, h: number, spin = 0, size = 1) => {
      gl.uniform4f(u.uBox, x, y, w, h);
      gl.uniform2f(u.uSpin, spin, size);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    let u = place(table);
    gl.uniform4f(u.uCrop, data.crop[0], data.crop[1], data.crop[2], data.crop[3]);
    gl.uniform2f(u.uSize, W, H);
    gl.uniform2f(u.uTip, tip[0], tip[1]);
    gl.uniform1f(u.uDarkQ, dark);
    gl.uniform1f(u.uMilkQ, mid);
    gl.uniform1f(u.uWhiteQ, pale);
    gl.uniform1f(u.uFruitQ, f > 0 ? (f - 0.28) / 0.72 : -1);
    gl.uniform1f(u.uEndQ, end);
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uPour, now && now.size > 20 ? flowing : 0);
    box(u, 0, 0, W, H);

    if (f > 0 && f < 1) {
      u = place(piece);
      data.pieces.forEach(({ rect: [ax, ay, w, h, x, y] }, k) => {
        const start = (k / N) * 0.72;
        const t = span(f, start, start + 0.28);
        if (t <= 0 || t >= 1) return;
        const fall = t < 0.72 ? 1 - (t / 0.72) ** 2 : 0.016 * Math.sin(((t - 0.72) / 0.28) * Math.PI);
        const side = k % 2 ? 1 : -1;
        const spin = fall * side * (0.9 + (k % 3) * 0.45);
        gl.uniform4f(u.uRect, ax / data.atlas[0], ay / data.atlas[1], w / data.atlas[0], h / data.atlas[1]);
        const shade = 0.5 * smooth(0, 0.05, fall) * (1 - smooth(0.03, 0.5, fall));
        if (shade > 0.01) {
          gl.uniform1f(u.uShade, shade);
          box(u, x + 6 + fall * 90, y + 10 + fall * 60, w, h, spin, 1 + fall * 0.3);
        }
        gl.uniform1f(u.uShade, 0);
        box(u, x + fall * side * 46, y - fall * 1150, w, h, spin, 1 + fall * 0.35);
      });
    }

    if (now && run < 1.03) {
      u = place(stream);
      gl.uniform3f(u.uTint, now.tint[0], now.tint[1], now.tint[2]);
      gl.uniform1f(u.uTime, time);
      const { size } = now;
      gl.uniform1f(u.uMound, flowing);
      if (flowing > 0) box(u, tip[0] - size * 1.05, tip[1] - size * 0.72, size * 2.1, size * 1.3);
      // It arrives from above, and its tail falls away once the pour ends
      const tail = at[1] / zoom + 600; // always from above the top of the screen
      gl.uniform1f(u.uMound, 0);
      gl.uniform1f(u.uTop, smooth(0.95, 1.02, run));
      gl.uniform1f(u.uEnd, 0.3 + 0.7 * smooth(0, 0.04, run));
      box(u, tip[0] - size / 2, tip[1] - tail, size, tail, 0);
    }
  }

  let raf = 0;
  let p = progress();
  const frame = (ms: number) => {
    raf = requestAnimationFrame(frame);
    p += (progress() - p) * (calm ? 1 : 0.12);
    tilt.x += (tilt.gx - tilt.x) * 0.06;
    tilt.y += (tilt.gy - tilt.y) * 0.06;
    draw(p, calm ? 0 : (ms / 1000) % 600);
  };
  const seen = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(raf);
    if (e.isIntersecting) raf = requestAnimationFrame(frame);
  });
  seen.observe(canvas);

  return () => {
    cancelAnimationFrame(raf);
    seen.disconnect();
    sized.disconnect();
    removeEventListener("pointermove", move);
    Object.keys(units).forEach((_, k) => {
      gl.activeTexture(gl.TEXTURE0 + k);
      gl.deleteTexture(gl.getParameter(gl.TEXTURE_BINDING_2D));
    });
    for (const { prog } of [table, piece, stream]) gl.deleteProgram(prog);
    gl.deleteBuffer(quad);
  };
}
