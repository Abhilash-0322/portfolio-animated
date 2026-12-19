"use client";

import { useEffect, useRef } from "react";

// Each vertex belongs to a strand on a twisted, breathing torus.
// The last two groups are diffuse dust and fine outer flight paths.
const vertex = `
precision highp float;
attribute vec4 seed;
uniform float time, density, pulse;
uniform vec2 pointer;
varying vec4 color;
const float TAU = 6.2831853;
mat2 spin(float a) {
  return mat2(cos(a),sin(a),-sin(a),cos(a));
}
void main() {
 float t = time * .21;
 float a = seed.x * TAU + t*.55;
 float b = seed.y * TAU;
 float r = seed.z;
 float k = seed.w;
 float tube = .257 + .078*sin(3.*a-t*2.) + .035*cos(5.*a+t);
 float sweep = b + 2.*a + .5*sin(a*3. + t) - t;
 float w = tube*(.87+.08*sin(6.*b+2.*a+t)+r*.009);
 float radius = .594 + .042*sin(3.*a+t) + w*cos(sweep);
 float z = .105*sin(2.*a-t)+w*sin(sweep)*.96;
 float intensity = (.45+.55*pow(abs(cos(b*6.)),4.))*(.56+.44*sin(5.*b+a*2.+t));
 float extra = 0.;
 if(k > .79) {
    float fuzz = pow(abs(r),2.)*.36;
    radius += fuzz*cos(b*28.+a);
    z += fuzz*sin(b*28.+a);
    intensity = .65 - .35*abs(r);
    extra = pow(fract(seed.y*815.4),8.)*1.5;
 }
 vec3 p = vec3(radius*cos(a),radius*sin(a),z);
 p.yz = spin(.89+.11*sin(t)+pointer.y*.12)*p.yz;
 p.xz = spin(.13*sin(t*1.1)+pointer.x*.15)*p.xz;
 p.xy = spin(.57+.08*sin(t*.65))*p.xy;
 if(k > .93) {
    float path = floor(b*1.1);
    float arc = a+t*.17*path;
    p = vec3(cos(arc),sin(arc),0.)*(.91+.04*path+r*.0015);
    p.yz = spin(1.17+.23*cos(path*3.+t*.35))*p.yz;
    p.xy = spin(.65+.48*sin(path*7.+t*.24))*p.xy;
    extra = -.32;
    intensity = .26+.31*pow(max(0.,sin(a*3.+path+t*2.)),7.);
 }
 p.xy *= 1.0 + .10*p.z + pulse*.021;
 gl_Position = vec4(p.xy*.85+pointer*.018, 0., 1.);
 gl_PointSize = max(1.,density*(1.17 + extra + .32*p.z));
 float v = smoothstep(-.6,.5,p.y-.5*p.x + .15*sin(2.*a + t));
 vec3 rgb = mix(vec3(.18,.39,1.),vec3(.60,.19,1.),v);
 rgb = mix(rgb,vec3(1.,.24,.63),smoothstep(.14,.67,p.x+.32*p.y+.19*sin(t+1.7))*v);
 rgb = mix(rgb,vec3(.65,.87,1.),pow(max(0.,sin(3.*a+b+t)),10.)*.65);
 float light = intensity * (.93 + .35*p.z + .22*sin(b*4.+t) + pulse*.16);
 color = vec4(rgb * light, 1.);
}
`;
const fragment = `
precision mediump float;
varying vec4 color;
void main() {
 vec2 d=gl_PointCoord-vec2(.5);
 float falloff=1.-smoothstep(.03,.25,dot(d,d));
 gl_FragColor = vec4(color.rgb*falloff,falloff*.32);
}`;

export function Orbit({
  paused,
  audio,
}: {
  paused: boolean;
  audio: React.RefObject<HTMLAudioElement>;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stop = useRef(paused);
  stop.current = paused;
  useEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext("webgl", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
    });
    if (!gl) return;
    const program = gl.createProgram()!;
    for (const [kind, source] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ] as const) {
      const shader = gl.createShader(kind)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn(gl.getShaderInfoLog(shader));
        return;
      }
      gl.attachShader(program, shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    const count = window.innerWidth < 650 ? 96000 : 245000;
    const seeds = new Float32Array(count * 4);
    let n = 731;
    const random = () => (n = (n * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < count; i++) {
      const group = random(),
        y = random();
      seeds.set(
        [
          random(),
          group < 0.68 ? Math.floor(y * 122) / 122 : y,
          random() * 2 - 1,
          group,
        ],
        i * 4,
      );
    }
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, seeds, gl.STATIC_DRAW);
    const attr = gl.getAttribLocation(program, "seed");
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, 4, gl.FLOAT, false, 0, 0);
    const uniforms = ["time", "density", "pointer", "pulse"].map((key) =>
      gl.getUniformLocation(program, key),
    );
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      elapsed = 0,
      frame = 0,
      last = 0,
      visible = true;
    function move(e: PointerEvent) {
      tx = (e.clientX / window.innerWidth) * 2 - 1;
      ty = 1 - (e.clientY / window.innerHeight) * 2;
    }
    const draw = (now: number, force = false) => {
      if (!force && (stop.current || !visible || now - last < 32)) return;
      elapsed += Math.min(48, now - last) * 0.001;
      last = now;
      x += (tx - x) * 0.065;
      y += (ty - y) * 0.065;
      const player = audio.current;
      const phase =
        player && !player.paused
          ? (player.currentTime * Number(player.dataset.bpm)) / 60
          : 0;
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uniforms[0], elapsed);
      gl.uniform1f(uniforms[1], el.width / (count < 100000 ? 535 : 740));
      gl.uniform2f(uniforms[2], x, y);
      gl.uniform1f(uniforms[3], phase ? Math.exp(-6 * (phase % 1)) : 0);
      gl.drawArrays(gl.POINTS, 0, count);
      el.dataset.ready = "true";
    };
    function tick(now: number) {
      draw(now);
      frame = requestAnimationFrame(tick);
    }
    const size = new ResizeObserver(() => {
      el.width = el.height = Math.min(
        1600,
        Math.round(el.clientWidth * Math.max(1.4, window.devicePixelRatio)),
      );
      gl.viewport(0, 0, el.width, el.height);
      draw(performance.now(), true);
    });
    size.observe(el);
    const watcher = new IntersectionObserver(([row]) => {
      visible = row.isIntersecting;
    });
    watcher.observe(el);
    window.addEventListener("pointermove", move);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      watcher.disconnect();
      size.disconnect();
      window.removeEventListener("pointermove", move);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [audio]);
  return <canvas ref={canvas} className="orbit" aria-hidden="true" />;
}
