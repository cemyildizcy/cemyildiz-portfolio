import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { SETS, type SetId } from "./sets";

/**
 * One table, five painted sets. `t` runs from 0 (the whole table) to 5 (last set).
 * A set opens like an accordion when its turn comes; the camera only follows.
 */
const FOV = 20;
const TAN = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
const BASE = [3.95, 3.5, 3.6, 3.1, 2.75];
const OWNER = [0, 0, 1, 2, 2, 3, 3, 4, 4]; // which set each letter of "CemYıldız" hangs in
const OWNER_TALL = [0, 0, 1, 0, 0, 0, 1, 1, 1];

interface Shot {
  /** width and height the object needs, camera pitch, aim height, turn, scale while the table is closed */
  w: number;
  h: number;
  pitch: number;
  y: number;
  turn: number;
  small: number;
}
const SHOTS: Record<SetId, Shot> = {
  exomind: { w: 1.9, h: 2.75, pitch: 7, y: 1.22, turn: 0.26, small: 0.98 },
  rover: { w: 3.7, h: 2.35, pitch: 14, y: 0.85, turn: -0.5, small: 0.92 },
  defter: { w: 3.1, h: 2.75, pitch: 9, y: 1.12, turn: 0.3, small: 0.86 },
  deprem: { w: 3.15, h: 2.0, pitch: 15, y: 0.68, turn: 0.36, small: 0.86 },
  gundemai: { w: 2.5, h: 2.65, pitch: 9, y: 1.02, turn: 0.38, small: 0.94 },
};

const PLASMA_VERT = `varying vec3 vP;varying vec3 vN;varying vec3 vV;
void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
const PLASMA_FRAG = `uniform float uT;uniform float uPower;varying vec3 vP;varying vec3 vN;varying vec3 vV;
vec3 h3(vec3 p){p=vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6)));return -1.+2.*fract(sin(p)*43758.5453);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
return mix(mix(mix(dot(h3(i),f),dot(h3(i+vec3(1,0,0)),f-vec3(1,0,0)),u.x),mix(dot(h3(i+vec3(0,1,0)),f-vec3(0,1,0)),dot(h3(i+vec3(1,1,0)),f-vec3(1,1,0)),u.x),u.y),
mix(mix(dot(h3(i+vec3(0,0,1)),f-vec3(0,0,1)),dot(h3(i+vec3(1,0,1)),f-vec3(1,0,1)),u.x),mix(dot(h3(i+vec3(0,1,1)),f-vec3(0,1,1)),dot(h3(i+vec3(1,1,1)),f-vec3(1,1,1)),u.x),u.y),u.z);}
float thread(vec3 p,float t,float w){vec3 q=p+.42*vec3(n3(p*1.3+t*.22),n3(p*1.3+7.+t*.18),n3(p*1.3+19.));q+=.10*vec3(n3(p*5.+t*.5),n3(p*5.+31.),n3(p*5.+11.-t*.4));
float f=abs(n3(q*vec3(1.5,.62,1.5)));return w/(f+w*.55);}
void main(){vec3 p=vP*1.75;float a=thread(p,uT,.0075),b=thread(p+13.7,uT*1.15,.0065),c=thread(p*1.6+41.,uT*.9,.0035);
float hue=smoothstep(-.18,.2,n3(vP*1.1+vec3(0.,uT*.12,5.)));
vec3 amber=vec3(1.,.46,.07),cobalt=vec3(.10,.24,1.);
vec3 A=mix(amber,cobalt,hue),B=mix(cobalt,amber,hue);
vec3 col=A*pow(a,1.55)*1.25+B*pow(b,1.55)*1.1+mix(A,vec3(1.),.35)*pow(c,1.7)*.6;
col+=vec3(1.,.86,.66)*pow(min(a,2.),6.)*.045;
float fr=pow(1.-max(dot(vN,vV),0.),3.);
col=vec3(.010,.009,.016)+col*uPower*(1.-.45*fr);
gl_FragColor=vec4(col,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

const clamp = THREE.MathUtils.clamp;
const lerp = THREE.MathUtils.lerp;
const ease = (x: number) => x * x * x * (x * (x * 6 - 15) + 10);

/** The real vertical record of the station, drawn turn by turn on the drum paper. */
class Recorder {
  static TURNS = 15;
  static SPAN = 0.2;
  readonly texture: THREE.CanvasTexture;
  private ctx: CanvasRenderingContext2D;
  private drawn = 0;
  private per: number;
  constructor(private v: number[], hz: number) {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 1896;
    this.ctx = c.getContext("2d")!;
    this.per = Math.round(60 * hz);
    this.texture = new THREE.CanvasTexture(c);
    this.texture.flipY = false;
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
    this.sheet();
  }
  get length() {
    return Math.min(this.v.length, Recorder.TURNS * this.per);
  }
  private sheet() {
    const { ctx } = this;
    ctx.fillStyle = "#fbfaf4";
    ctx.fillRect(0, 0, 1024, 1896);
    for (let k = 0; k < 60; k++) {
      ctx.fillStyle = k % 10 ? "#e6e3d8" : "#c9c4b3";
      ctx.fillRect(0, (k * 1896) / 60, 1024, k % 10 ? 1.5 : 2.5);
    }
    this.drawn = 0;
  }
  /** 0..1 across the paper */
  x(i: number) {
    const s = clamp(Math.floor(i), 0, this.length - 1);
    const f = i - s;
    const a = this.v[s];
    const b = this.v[Math.min(s + 1, this.length - 1)];
    const turn = Math.floor(s / this.per);
    return 0.06 + (0.88 * (turn + 0.5)) / Recorder.TURNS + ((a + (b - a) * f) / 999) * Recorder.SPAN;
  }
  phase(i: number) {
    return (i % this.per) / this.per;
  }
  to(i: number) {
    const end = Math.floor(clamp(i, 0, this.length - 1));
    if (end < this.drawn) this.sheet();
    if (end === this.drawn) return;
    const { ctx } = this;
    ctx.strokeStyle = "#15161a";
    ctx.lineWidth = 4.4;
    ctx.lineJoin = "round";
    ctx.beginPath();
    for (let s = this.drawn; s <= end; s++) {
      const y = this.phase(s) * 1896;
      if (s === this.drawn || s % this.per === 0) ctx.moveTo(this.x(s) * 1024, y);
      else ctx.lineTo(this.x(s) * 1024, y);
    }
    ctx.stroke();
    this.drawn = end;
    this.texture.needsUpdate = true;
  }
}

export interface Masa {
  /** t: 0..5 along the table, hold: 0..1 progress through the rover's own section */
  set(t: number, hold: number): void;
  pointer(x: number, y: number): void;
  resize(): void;
  run(on: boolean): void;
  dispose(): void;
}

const loadTexture = async (url: string, srgb = true) => {
  const t = await new THREE.TextureLoader().loadAsync(url);
  t.flipY = false;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
};

const loadImage = async (url: string) => {
  const i = new Image();
  i.src = url;
  await i.decode();
  return i;
};

/** The solved page, corrected in red while the visitor watches. Coordinates are pixels of the page image. */
class RedPen {
  static W = 1200;
  static H = 1434;
  static TIME = 5.2;
  readonly texture: THREE.CanvasTexture;
  readonly tip = { x: 640, y: 1010, down: false };
  private ctx: CanvasRenderingContext2D;
  private last = -1;
  /** [start, end] in seconds, then the points of one stroke */
  private strokes: { from: number; to: number; pts: [number, number][] }[];
  constructor(private sheet: HTMLImageElement, private note: HTMLImageElement) {
    const c = document.createElement("canvas");
    c.width = RedPen.W;
    c.height = RedPen.H;
    this.ctx = c.getContext("2d")!;
    this.texture = new THREE.CanvasTexture(c);
    this.texture.flipY = false;
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.anisotropy = 8;
    const ring: [number, number][] = Array.from({ length: 40 }, (_, i) => {
      const a = -2.2 + (i / 39) * Math.PI * 2.16;
      const grow = 1 + i * 0.0022;
      return [574 + Math.cos(a) * 58 * grow, 704 + Math.sin(a) * 78 * grow];
    });
    this.strokes = [
      { from: 0.3, to: 0.75, pts: [[52, 452], [82, 492], [138, 400]] },
      { from: 1.1, to: 1.35, pts: [[56, 662], [132, 746]] },
      { from: 1.5, to: 1.75, pts: [[134, 658], [54, 750]] },
      { from: 2.1, to: 2.9, pts: ring },
    ];
    this.draw(RedPen.TIME);
  }
  /** Draws the page as it looks after `time` seconds. */
  draw(time: number) {
    const now = Math.min(RedPen.TIME, Math.max(0, time));
    if (now === this.last) return;
    this.last = now;
    const { ctx, tip } = this;
    ctx.drawImage(this.sheet, 0, 0, RedPen.W, RedPen.H);
    ctx.strokeStyle = "#b30b1a";
    ctx.lineWidth = 13;
    ctx.lineCap = ctx.lineJoin = "round";
    tip.down = false;
    let next: [number, number] | undefined;
    for (const { from, to, pts } of this.strokes) {
      const k = clamp((now - from) / (to - from), 0, 1) * (pts.length - 1);
      if (now <= from) {
        next ??= pts[0];
        continue;
      }
      ctx.beginPath();
      ctx.moveTo(...pts[0]);
      let [x, y] = pts[0];
      for (let i = 1; i < pts.length && i - 1 < k; i++) {
        const f = Math.min(1, k - i + 1);
        x = lerp(pts[i - 1][0], pts[i][0], f);
        y = lerp(pts[i - 1][1], pts[i][1], f);
        ctx.lineTo(x, y);
      }
      ctx.stroke();
      tip.x = x;
      tip.y = y;
      if (now < to) tip.down = true;
    }
    // two handwritten lines, revealed as they are written
    [[3.2, 4.2, 850, 924, 880], [4.3, 5.1, 924, 1010, 755]].forEach(([from, to, top, bottom, right]) => {
      const k = clamp((now - from) / (to - from), 0, 1);
      if (!k) return void (next ??= [235, bottom - 20]);
      const x = 225 + (right - 225) * k;
      ctx.drawImage(this.note, 0, top, x, bottom - top, 0, top, x, bottom - top);
      tip.x = x;
      tip.y = bottom - 26 + Math.sin(now * 38) * (k < 1 ? 14 : 0);
      if (k < 1) tip.down = true;
    });
    if (!tip.down && next) [tip.x, tip.y] = next;
    this.texture.needsUpdate = true;
  }
}

export async function createMasa(canvas: HTMLCanvasElement): Promise<Masa> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const base = "/masa/";
  const [gltf, sheet, note, news, screen, wave, ...ao] = await Promise.all([
    loader.loadAsync(`${base}masa.glb`),
    loadImage(`${base}defter.webp`),
    loadImage(`${base}defter-not.webp`),
    loadTexture(`${base}news.webp`),
    loadTexture(`${base}screen.webp`),
    fetch(`${base}anto.json`).then((r) => r.json() as Promise<{ hz: number; v: number[] }>),
    ...SETS.map((s) => loadTexture(`${base}ao-${s.id}.webp`, false)),
  ]);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.42;
  const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 90);

  const key = new THREE.DirectionalLight("#fffaf3", 3.0);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.025;
  key.shadow.radius = 5;
  scene.add(key, key.target);

  // ---- painted sweeps
  const profile: [number, number][] = [[60, 0], [-1.7, 0]];
  for (let i = 1; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2);
    profile.push([-1.7 - 1.4 * Math.sin(a), 1.4 - 1.4 * Math.cos(a)]);
  }
  profile.push([-3.1, 26]);
  const sweep = new THREE.BufferGeometry();
  {
    const pos: number[] = [];
    const nor: number[] = [];
    const idx: number[] = [];
    profile.forEach(([z, y], i) => {
      const a = i <= 1 ? 0 : i >= profile.length - 2 ? Math.PI / 2 : ((i - 1) / 12) * (Math.PI / 2);
      for (const x of [-0.5, 0.5]) {
        pos.push(x, y, z);
        nor.push(0, Math.cos(a), Math.sin(a));
      }
      if (i) {
        const b = i * 2;
        idx.push(b - 2, b - 1, b, b - 1, b + 1, b);
      }
    });
    sweep.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    sweep.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    sweep.setIndex(idx);
  }
  const panels = SETS.map((s) => {
    const m = new THREE.Mesh(sweep, new THREE.MeshStandardMaterial({ color: s.paint, roughness: 0.95, envMapIntensity: 0.9 }));
    m.receiveShadow = true;
    scene.add(m);
    return m;
  });

  // ---- objects
  const root = gltf.scene;
  // looked up once: objects leave the loaded root as they take their place on the table
  const named = new Map<string, THREE.Object3D>();
  root.traverse((o) => void (named.has(o.name) || named.set(o.name, o)));
  const node = (n: string) => {
    const o = named.get(n);
    if (!o) throw new Error(`masa.glb has no "${n}"`);
    return o;
  };
  const mesh = (n: string) => node(n) as THREE.Mesh;
  root.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    o.castShadow = o.receiveShadow = true;
  });
  const plasma = new THREE.ShaderMaterial({
    vertexShader: PLASMA_VERT,
    fragmentShader: PLASMA_FRAG,
    uniforms: { uT: { value: 3 }, uPower: { value: 1 } },
  });
  // The model is quantised, so give the shader real coordinates back.
  const lamp = mesh("lamp_plasma");
  lamp.geometry = lamp.geometry.clone();
  {
    lamp.updateMatrix();
    const src = lamp.geometry.getAttribute("position");
    const out = new Float32Array(src.count * 3);
    const v = new THREE.Vector3();
    for (let i = 0; i < src.count; i++) v.fromBufferAttribute(src, i).applyMatrix4(lamp.matrix).toArray(out, i * 3);
    lamp.geometry.setAttribute("position", new THREE.BufferAttribute(out, 3));
    lamp.position.set(0, 0, 0);
    lamp.quaternion.identity();
    lamp.scale.set(1, 1, 1);
    lamp.geometry.computeVertexNormals();
  }
  lamp.material = plasma;
  const pane = new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.04, transparent: true, opacity: 0.1, envMapIntensity: 2.2, depthWrite: false });
  mesh("lamp_glass").material = pane;
  mesh("lamp_glass").castShadow = false;

  const redPen = new RedPen(sheet, note);
  mesh("defter_page").material = new THREE.MeshStandardMaterial({ map: redPen.texture, roughness: 0.85, color: "#e9ebf0" });
  const pencil = node("defter_pen");
  let writing = RedPen.TIME;

  mesh("news_top").material = new THREE.MeshStandardMaterial({ map: news, roughness: 0.9 });
  mesh("phone_screen").material = new THREE.MeshStandardMaterial({ color: "#000", emissive: "#fff", emissiveMap: screen, emissiveIntensity: 0.95, roughness: 0.12 });
  const recorder = new Recorder(wave.v, wave.hz);
  mesh("drum_paper").material = new THREE.MeshStandardMaterial({ map: recorder.texture, roughness: 0.82, side: THREE.DoubleSide });

  const shadowPlane = new THREE.PlaneGeometry(5, 5).rotateX(-Math.PI / 2);
  // PlaneGeometry has v up, the baked maps are stored top row first
  const objects = SETS.map((s, i) => {
    const g = new THREE.Group();
    const o = node(s.id);
    o.position.set(0, 0, 0);
    ao[i].flipY = true;
    ao[i].needsUpdate = true;
    const contact = new THREE.Mesh(
      shadowPlane,
      new THREE.MeshBasicMaterial({ color: "#05070c", alphaMap: ao[i], transparent: true, opacity: 0.62, depthWrite: false, toneMapped: false }),
    );
    contact.position.y = 0.006;
    contact.renderOrder = 1;
    g.add(o, contact);
    scene.add(g);
    return g;
  });
  const glowA = new THREE.PointLight("#ff9a2e", 0, 7, 2);
  const glowB = new THREE.PointLight("#3c62ff", 0, 7, 2);
  glowA.position.set(-0.95, 1.1, 0.75);
  glowB.position.set(0.95, 1.5, -0.7);
  objects[0].add(glowA, glowB);

  const wheels = ["wheel_rf", "wheel_rb", "wheel_lf", "wheel_lb"].map(node);
  const rover = node("rover");
  const head = node("mast_head");
  const shoulder = node("arm_shoulder");
  const elbow = node("arm_elbow");
  const armYaw = node("arm_yaw");
  const drum = node("drum");
  const pen = node("pen");
  const phone = node("phone");
  const shoulder0 = shoulder.rotation.x;
  const elbow0 = elbow.rotation.x;

  // ---- letters
  const letters = Array.from({ length: 9 }, (_, i) => {
    const m = mesh(`L${i}`);
    const box = new THREE.Box3().setFromObject(m);
    const holder = new THREE.Group();
    m.position.x -= (box.min.x + box.max.x) / 2;
    m.removeFromParent();
    m.material = new THREE.MeshStandardMaterial({ color: "#fff", roughness: 0.6 });
    holder.add(m);
    scene.add(holder);
    return { holder, width: box.max.x - box.min.x, mat: m.material as THREE.MeshStandardMaterial, dx: 0, y: 0, owner: 0, scale: 1 };
  });

  let W = 1;
  let H = 1;
  let tall = false;
  let closedScale = 1;
  const closedWidths = () => BASE.map((b) => b * closedScale);

  function typeset() {
    const gap = 0.15;
    const widths = closedWidths();
    const centre = (k: number) => widths.slice(0, k).reduce((a, b) => a + b, 0) + widths[k] / 2;
    const rows = tall ? [[0, 1, 2], [3, 4, 5, 6, 7, 8]] : [[0, 1, 2, 3, 4, 5, 6, 7, 8]];
    const span = tall ? widths[0] + widths[1] : widths.reduce((a, b) => a + b, 0);
    rows.forEach((row, r) => {
      const word = tall ? 0 : 0.62;
      const natural = row.reduce((a, i) => a + letters[i].width, 0) + gap * (row.length - 1) + word;
      const scale = (span * (tall ? 0.86 : 0.93)) / natural;
      let x = (span - natural * scale) / 2;
      row.forEach((i) => {
        const l = letters[i];
        l.owner = (tall ? OWNER_TALL : OWNER)[i];
        l.scale = scale;
        l.dx = x + (l.width * scale) / 2 - centre(l.owner);
        l.y = tall ? (r ? 3.35 : 5.35) : 2.95;
        l.mat.color.set(SETS[l.owner].letter);
        x += (l.width + gap + (!tall && i === 2 ? 0.62 : 0)) * scale;
      });
    });
  }

  let tTarget = 0;
  let t = 0;
  let holdTarget = 0;
  let hold = 0;
  const mouse = new THREE.Vector2();
  const look = new THREE.Vector2();
  let running = false;
  let raf = 0;
  let last = 0;
  let clock = 0;
  let sample = 4200;
  let slow = 0;
  let ratio = 1;

  function fit(w: number, h: number, shareW: number, shareH: number) {
    const aspect = W / H;
    return Math.max(w / shareW / aspect, h / shareH) / (2 * TAN);
  }

  function place() {
    const closed = closedWidths();
    const open = SETS.map((_, i) => ease(clamp(1 - Math.abs(t - (i + 1)), 0, 1)));
    const hero = ease(clamp(1 - t, 0, 1));
    const shareW = tall ? 0.88 : 0.47;
    // on a phone the text needs about 390 px at the bottom, the object gets what is left
    const free = tall ? clamp((H - 390) / H, 0.26, 0.53) : 1;
    const shareH = tall ? Math.min(0.37, free * 0.8) : 0.7;
    const wide = closed.map((_, i) => {
      const s = SHOTS[SETS[i].id];
      return Math.max(9, fit(s.w, s.h, shareW, shareH) * 2 * TAN * (W / H) * 2.3);
    });
    const widths = closed.map((c, i) => lerp(c, wide[i], open[i]));
    const total = widths.reduce((a, b) => a + b, 0);
    let x = 0;
    const centres = widths.map((w) => {
      const c = x + w / 2;
      x += w;
      return c;
    });

    // camera: weighted between the table shot and the open sets
    let wx = 0;
    let wd = 0;
    let wp = 0;
    let wy = 0;
    let sum = 0;
    const add = (k: number, cx: number, d: number, pitch: number, y: number) => {
      wx += k * cx;
      wd += k * d;
      wp += k * pitch;
      wy += k * y;
      sum += k;
    };
    const heroSpan = tall ? closed[0] + closed[1] : closed.reduce((a, b) => a + b, 0);
    const heroX = tall ? (widths[0] + widths[1]) / 2 : total / 2;
    if (hero > 0) add(hero, heroX, tall ? heroSpan / (2 * TAN * (W / H)) : Math.max(heroSpan / (2 * TAN * (W / H)), 7.6 / (2 * TAN)), 6, tall ? 2.6 : 2.0);
    open.forEach((k, i) => {
      if (!k) return;
      const s = SHOTS[SETS[i].id];
      add(k, centres[i], fit(s.w, s.h, shareW, shareH), s.pitch, s.y);
    });
    wx /= sum;
    wd /= sum;
    wp /= sum;
    wy /= sum;
    const stationShare = 1 - hero;
    const pitch = THREE.MathUtils.degToRad(wp - look.y * 1.6);
    const yaw = THREE.MathUtils.degToRad(look.x * (2.4 - hero * 1.2));
    camera.position.set(wx + wd * Math.sin(yaw) * Math.cos(pitch), wy + wd * Math.sin(pitch), wd * Math.cos(yaw) * Math.cos(pitch));
    camera.lookAt(wx, wy, 0);
    const shiftX = tall ? 0 : 0.215 * stationShare;
    const shiftY = tall ? (free / 2 - 0.5) * stationShare : -0.02 * stationShare;
    camera.setViewOffset(W, H, -shiftX * W, -shiftY * H, W, H);

    panels.forEach((p, i) => {
      let left = centres[i] - widths[i] / 2;
      let right = centres[i] + widths[i] / 2;
      if (i === 0) left -= 60;
      if (i === panels.length - 1) right += 60;
      p.position.x = (left + right) / 2;
      p.scale.x = right - left;
    });
    objects.forEach((g, i) => {
      const s = SHOTS[SETS[i].id];
      const k = open[i];
      g.position.set(centres[i], 0, lerp(0.35, 0, k));
      g.scale.setScalar(lerp(s.small * closedScale, 1, k));
      g.rotation.y = lerp(s.turn * 0.62, s.turn, k);
    });
    letters.forEach((l) => {
      l.holder.position.set(centres[l.owner] + l.dx, l.y + (1 - hero) * 7.5, -2.35);
      l.holder.scale.setScalar(l.scale);
      l.holder.visible = hero > 0.01;
    });

    // the rover really drives: its wheels turn by the distance it covers
    const drive = t <= 1 ? 0 : t < 2 ? -2.6 * Math.sin(Math.PI * Math.min(1, t - 1)) ** 2 : 0;
    const roll = drive + (0.7 * hold - 0.4) * open[1];
    rover.position.x = roll;
    wheels.forEach((w) => (w.rotation.z = -roll / 0.36));

    const half = lerp(5.2, tall ? 5.5 : heroSpan / 2 + 1, hero);
    const sc = key.shadow.camera;
    if (Math.abs(sc.right - half) > 0.01) {
      sc.left = -half;
      sc.right = half;
      sc.top = lerp(4.5, tall ? 8 : 6, hero);
      sc.bottom = -3.5;
      sc.near = 1;
      sc.far = 34;
      sc.updateProjectionMatrix();
    }
    key.position.set(wx - 5.2, 10.5, 9.5);
    key.target.position.set(wx, 0.8, -0.8);
  }
  function animate(dt: number) {
    const near = (i: number, d = 1) => Math.abs(t - i) < d;
    plasma.uniforms.uT.value = clock * 0.55;
    const flick = 0.86 + 0.14 * Math.sin(clock * 2.3) * Math.sin(clock * 3.7 + 1);
    glowA.intensity = 9 * flick;
    glowB.intensity = 13 * (1.9 - flick);
    if (near(2)) {
      head.rotation.y = look.x * 0.75;
      head.rotation.x = -look.y * 0.22;
      const wave1 = near(2, 0.4) ? hold : 0;
      shoulder.rotation.x = shoulder0 + 0.12 * Math.sin(clock * 0.6) + wave1 * 0.35;
      elbow.rotation.x = elbow0 + 0.16 * Math.sin(clock * 0.6 + 1) - wave1 * 0.3;
      armYaw.rotation.y = look.x * 0.2;
    }
    if (near(4)) sample = sample + dt * wave.hz * 13 >= recorder.length - 2 ? 700 : sample + dt * wave.hz * 13;
    recorder.to(sample);
    pen.position.x = -0.12 + (recorder.x(sample) - 0.5) * 1.72;
    drum.rotation.x = Math.PI * 2 * (1 - recorder.phase(sample)) - THREE.MathUtils.degToRad(274.6);
    phone.rotation.y = near(5) ? look.x * 0.16 : 0;
    // the correction starts when the notebook opens and is written again after a pause
    if (near(3, 0.45)) writing = writing > RedPen.TIME + 6 ? 0 : writing + dt;
    else if (near(3)) writing = t < 3 ? 0 : RedPen.TIME;
    else writing = RedPen.TIME;
    redPen.draw(writing);
    const far = 1 - Math.exp(-dt * (redPen.tip.down ? 60 : 9));
    pencil.position.x += ((redPen.tip.x / RedPen.W - 0.5) * 1.93 - pencil.position.x) * far;
    pencil.position.y += ((1 - redPen.tip.y / RedPen.H) * 2.31 + 0.01 - pencil.position.y) * far;
    pencil.position.z += ((redPen.tip.down ? 0.046 : 0.13) - pencil.position.z) * far;
  }

  function frame(now: number) {
    raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const k = 1 - Math.exp(-dt * 9);
    t = Math.abs(tTarget - t) > 0.0004 ? lerp(t, tTarget, k) : tTarget;
    hold = lerp(hold, holdTarget, k);
    look.lerp(mouse, 1 - Math.exp(-dt * 4));
    clock += dt;
    place();
    animate(dt);
    renderer.render(scene, camera);
    // give weak GPUs fewer pixels instead of fewer frames
    slow = dt > 0.028 ? slow + 1 : Math.max(0, slow - 0.5);
    if (slow > 24 && ratio > 0.9) {
      ratio = Math.max(0.85, ratio * 0.8);
      slow = 0;
      renderer.setPixelRatio(ratio);
      renderer.setSize(W, H, false);
    }
  }

  const api: Masa = {
    set(nt, nh) {
      tTarget = nt;
      holdTarget = nh;
    },
    pointer(x, y) {
      mouse.set(clamp(x, -1, 1), clamp(y, -1, 1));
    },
    resize() {
      W = canvas.clientWidth || 1;
      H = canvas.clientHeight || 1;
      tall = W / H < 0.9;
      closedScale = 1;
      ratio = Math.min(window.devicePixelRatio || 1, tall ? 2 : 1.75);
      renderer.setPixelRatio(ratio);
      renderer.setSize(W, H, false);
      camera.aspect = W / H;
      typeset();
    },
    run(on) {
      if (on === running) return;
      running = on;
      if (on) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      } else cancelAnimationFrame(raf);
    },
    dispose() {
      api.run(false);
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat()) m.dispose();
      });
      for (const x of [news, screen, recorder.texture, redPen.texture, ...ao, env, pmrem, key.shadow]) x.dispose();
      scene.clear();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
  api.resize();
  place();
  animate(0);
  await renderer.compileAsync(scene, camera);
  renderer.render(scene, camera);
  return api;
}
