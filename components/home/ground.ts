// The printed ground behind the home page: a grainy gradient that runs from one
// section's ink to the next, one sun that travels down the whole page, and the
// ribbed glass over the name. Everything is one full-screen shader.

import { clamp, ease, lerp } from "@/components/showcase/stage";
import { css, ink, type RGB } from "./ink";

export type InkKey = "hi" | "mid" | "hot" | "lo" | "paper";

/** The hero writes here; the shader reads it. */
export const hero = {
  on: false,
  top: 0,
  /** Centre and half width of the glass, rib width (px) and bend. */
  x: 0,
  half: 0,
  rib: 24,
  bend: 1.6,
  /** 0 = letters, 1 = the letters pulled into full-height bars. */
  melt: 0,
  /** 0 = solid, 1 = gone. */
  fade: 0,
  mid: 0,
  text: null as HTMLCanvasElement | null,
  dirty: false,
};

/** Extra radius for the sun, in px. Sections use it to make the sun react. */
export const sunKick = { r: 0 };

const FRAG = `#version 300 es
precision highp float;
out vec4 o;
uniform vec2 uView; uniform float uDpr, uT, uHard, uScroll;
uniform float uY[8]; uniform vec3 uC[8]; uniform vec3 uB[8];
uniform vec4 uSun; uniform float uSolid; uniform vec3 uSunA, uSunB;
uniform vec3 uLo, uHot, uPaper;
uniform float uHero, uTop, uMelt, uFade, uMid; uniform vec4 uGlass;
uniform sampler2D uText;
float hash(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float bars(float y,float t){ float s=fract((y+uScroll)/22.); float w=1.2/22.; return max((1.-smoothstep(t-w,t+w,abs(s-.5)*2.*(1.+w)))*smoothstep(0.,.03,t),smoothstep(.96,1.,t)); }
float mask(vec2 p){
  p.y-=uTop; p.y=mix(p.y,uMid,uMelt);
  vec2 uv=p/uView; if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.) return 0.;
  return texture(uText,uv).r;
}
void main(){
  vec2 p=vec2(gl_FragCoord.x,uView.y*uDpr-gl_FragCoord.y)/uDpr;
  float g=hash(floor(gl_FragCoord.xy)+.5);
  vec2 q=p; float rib=0., in_=0.;
  if(uHero>.5){
    float d=abs(p.x-uGlass.x);
    in_=smoothstep(uGlass.y+1.,uGlass.y-1.,d)*step(uTop-1.,p.y)*step(p.y,uTop+uView.y);
    rib=fract((p.x-uGlass.x)/uGlass.z);
    q.x+=in_*(rib-.5)*uGlass.z*uGlass.w*(1.-uFade);
  }
  // the ground
  float wave=sin(q.x/uView.x*4.2+uT*.16)*26.+sin(q.x/uView.x*9.-uT*.1)*9.;
  float y=q.y+wave*(1.-uHard);
  vec3 col=uC[0], bloom=uB[0];
  for(int i=0;i<7;i++){
    float t=clamp((y-uY[i])/max(uY[i+1]-uY[i],.001),0.,1.);
    float soft=smoothstep(0.,1.,t+(g-.5)*.3*t*(1.-t)*4.);
    float k=mix(soft,bars(q.y,t),uHard);
    col=mix(col,uC[i+1],k); bloom=mix(bloom,uB[i+1],k);
  }
  vec2 v=q/uView;
  float b=.5+.5*sin(v.x*2.4+uT*.13+sin(v.y*2.1-uT*.09)*1.3)*sin(v.y*1.9+uScroll*.0006+1.);
  col=mix(col,bloom,b*b*.34*(1.-uHard)*smoothstep(64.,260.,p.y)); // flat under the navbar, to match it
  // the sun
  if(uSun.w>.002){
    float d=length(q-uSun.xy)-uSun.z;
    float t=clamp((q.y-uSun.y+uSun.z)/(2.*uSun.z),0.,1.);
    vec3 s=mix(uSunA,uSunB,mix(smoothstep(.15,1.,t+(g-.5)*.3),0.,uHard));
    float a=smoothstep(.8,-.8,d);
    a*=mix(1.,1.-step(.5,t)*bars(q.y,(t-.5)*1.4),uHard*(1.-uSolid));
    float halo=exp(-max(d,0.)/uSun.z*3.2)*.42*(1.-uHard);
    col=mix(col,uSunA,halo*(.75+g*.5)*uSun.w);
    col=mix(col,s,a*uSun.w);
  }
  // the name
  if(uHero>.5 && uFade<1.){
    float keep=step(uFade,g*.98+.02);
    float shift=in_*uGlass.z*.16+uMelt*5.;
    float ghost=mask(q+vec2(shift,shift*.4))*keep;
    float ink=mask(q)*keep;
    col=mix(col,uHot,ghost*max(in_,uMelt)); col=mix(col,uLo,ink);
  }
  // light on the glass
  in_*=1.-uFade;
  if(in_>0.){
    float e=abs(rib-.5)*2.;
    col=mix(col,uLo,in_*pow(e,5.)*.16);
    col=mix(col,uPaper,in_*smoothstep(.0,.10,rib)*smoothstep(.34,.10,rib)*.24);
  }
  col+=(g-.5)*.075*(1.-uHard);
  o=vec4(col,1.);
}`;

const BLOOM: Record<InkKey, InkKey> = { hi: "hot", mid: "lo", hot: "mid", lo: "mid", paper: "hi" };
type Stop = { y: number; c: RGB; b: RGB };

/** Two stops per section; the space between sections is where one ink becomes the next. */
function readStops(sections: HTMLElement[]) {
  const stops: Stop[] = [];
  let was: InkKey | null = null;
  for (const el of sections) {
    const r = el.getBoundingClientRect();
    const a = el.dataset.ground as InkKey;
    const z = (el.dataset.groundEnd as InkKey) || a;
    // butter to eggplant goes by way of raspberry, or it turns to mud
    if (was && was !== a && was !== "mid" && a !== "mid" && !(was === "paper" && a === "hi") && !(was === "hi" && a === "paper")) {
      const y = (stops[stops.length - 1].y + r.top) / 2;
      stops.push({ y, c: ink.hot, b: ink.mid });
    }
    stops.push({ y: r.top, c: ink[a], b: ink[BLOOM[a]] });
    if (z !== a) stops.push({ y: r.bottom - 1, c: ink[a], b: ink[BLOOM[a]] });
    stops.push({ y: r.bottom, c: ink[z], b: ink[BLOOM[z]] });
    was = z;
  }
  return stops;
}

function colourAt(stops: Stop[], y: number): RGB {
  if (!stops.length || y <= stops[0].y) return stops[0]?.c ?? ink.hi;
  for (let i = 0; i < stops.length - 1; i++) {
    const [a, b] = [stops[i], stops[i + 1]];
    if (y >= a.y && y < b.y) {
      const t = ease(clamp((y - a.y) / (b.y - a.y || 1)));
      return a.c.map((v, k) => lerp(v, b.c[k], t)) as RGB;
    }
  }
  return stops[stops.length - 1].c;
}
const bright = (c: RGB) => (c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114) / 255;

export function createGround(canvas: HTMLCanvasElement, root: HTMLElement) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, powerPreference: "high-performance" });
  let prog: WebGLProgram | null = null;
  const u: Record<string, WebGLUniformLocation | null> = {};
  if (gl) {
    const make = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    prog = gl.createProgram()!;
    gl.attachShader(prog, make(gl.VERTEX_SHADER, "#version 300 es\nvoid main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0.,1.);}"));
    gl.attachShader(prog, make(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("The home page background could not be drawn; using flat colours.", gl.getProgramInfoLog(prog));
      prog = null;
    } else {
      gl.useProgram(prog);
      gl.bindVertexArray(gl.createVertexArray());
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 1, 1, 0, gl.RED, gl.UNSIGNED_BYTE, new Uint8Array([0]));
      for (const [k, v] of [
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
    }
  }
  const at = (n: string) => (u[n] ??= gl!.getUniformLocation(prog!, n));
  const f1 = (n: string, v: number) => gl!.uniform1f(at(n), v);
  const c3 = (n: string, c: RGB) => gl!.uniform3f(at(n), c[0] / 255, c[1] / 255, c[2] / 255);

  let W = 1;
  let H = 1;
  let dpr = 1;
  let nav = "";
  const ys = new Float32Array(8);
  const cs = new Float32Array(24);
  const bs = new Float32Array(24);

  return {
    ok: !!prog,
    resize() {
      W = document.documentElement.clientWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, W < 768 ? 1.5 : 1.25);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    },
    frame(t: number, still: boolean) {
      const sections = [...root.querySelectorAll<HTMLElement>("[data-ground]")];
      const stops = readStops(sections);
      if (!stops.length) return;
      // The hero stops updating once it is off screen, so after a jump its last pose is stale.
      const heroHere = hero.on && sections[0].getBoundingClientRect().bottom > 0;

      /* the navbar sits on whatever is printed under it */
      const covers = [...root.querySelectorAll<HTMLElement>("[data-cover]")].map((el) => ({ el, r: el.getBoundingClientRect() }));
      let under = colourAt(stops, 34);
      for (const c of covers) if (c.r.top <= 34 && c.r.bottom > 34) under = ink[c.el.dataset.cover as InkKey];
      const header = document.querySelector<HTMLElement>("header");
      const next = heroHere && hero.melt < 0.02 && hero.top > -window.innerHeight * 0.5 ? "transparent" : css(under);
      if (header && next !== nav) {
        nav = next;
        header.style.setProperty("--nav-bg", next);
        header.style.setProperty("--nav-ink", bright(under) > 0.5 ? "var(--lo)" : "var(--paper)");
      }
      if (!gl || !prog) return;
      if (covers.some((c) => c.r.top <= 0 && c.r.bottom >= H)) return; // nothing of it would show

      /* the eight stops around the screen */
      let from = 0;
      while (from < stops.length - 1 && stops[from + 1].y < 0) from++;
      for (let i = 0; i < 8; i++) {
        const s = stops[Math.min(from + i, stops.length - 1)];
        ys[i] = from + i < stops.length ? s.y : s.y + (i + 1) * 9999;
        for (let k = 0; k < 3; k++) {
          cs[i * 3 + k] = s.c[k] / 255;
          bs[i * 3 + k] = s.b[k] / 255;
        }
      }

      /* the sun slides from one section's seat to the next as the join crosses the screen */
      const seats = [...root.querySelectorAll<HTMLElement>("[data-sun]")].map((el) => {
        const r = el.getBoundingClientRect();
        const sec = el.closest<HTMLElement>("[data-ground]")!;
        const [a, b] = el.dataset.sun!.split(",") as [InkKey, InkKey];
        return { x: r.left + r.width / 2, y: r.top + r.height / 2, r: r.width / 2, end: sec.getBoundingClientRect().bottom, a: ink[a], b: ink[b], on: el.dataset.dim === "true" ? 0 : 1, solid: el.dataset.solid ? 1 : 0 };
      });
      let sun = seats[0];
      for (let i = 0; i < seats.length - 1; i++) {
        const k = ease(clamp(1 - seats[i].end / H));
        if (k <= 0) break;
        const [m, n] = [sun, seats[i + 1]];
        sun = {
          ...n,
          x: lerp(m.x, n.x, k),
          y: lerp(m.y, n.y, k),
          r: lerp(m.r, n.r, k),
          on: lerp(m.on, n.on, k),
          solid: lerp(m.solid, n.solid, k),
          a: m.a.map((v, j) => lerp(v, n.a[j], k)) as RGB,
          b: m.b.map((v, j) => lerp(v, n.b[j], k)) as RGB,
        };
      }

      gl.viewport(0, 0, canvas.width, canvas.height);
      if (hero.dirty && hero.text) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, hero.text);
        hero.dirty = false;
      }
      gl.uniform2f(at("uView"), W, H);
      f1("uDpr", dpr);
      f1("uT", still ? 0 : t);
      f1("uHard", ink.hard);
      f1("uScroll", window.scrollY);
      gl.uniform1fv(at("uY"), ys);
      gl.uniform3fv(at("uC"), cs);
      gl.uniform3fv(at("uB"), bs);
      gl.uniform4f(at("uSun"), sun?.x ?? 0, sun?.y ?? 0, Math.max(1, (sun?.r ?? 1) + sunKick.r), sun?.on ?? 0);
      f1("uSolid", sun?.solid ?? 0);
      c3("uSunA", sun?.a ?? ink.hot);
      c3("uSunB", sun?.b ?? ink.hi);
      c3("uLo", ink.lo);
      c3("uHot", ink.hot);
      c3("uPaper", ink.paper);
      f1("uHero", heroHere && hero.text ? 1 : 0);
      f1("uTop", hero.top);
      f1("uMelt", hero.melt);
      f1("uFade", hero.fade);
      f1("uMid", hero.mid);
      gl.uniform4f(at("uGlass"), hero.x, hero.half, hero.rib, hero.bend);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      const header = document.querySelector<HTMLElement>("header");
      header?.style.removeProperty("--nav-bg");
      header?.style.removeProperty("--nav-ink");
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
