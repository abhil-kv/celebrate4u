'use client';

/**
 * Optional WebGL layer (§3: allowed only for wedding-03 and wedding-07). Loaded lazily by
 * `WebGLBackdrop`, so it is never part of the initial bundle, and only on desktop at `full`.
 * Raw WebGL with one fragment shader: no library. Renders at half resolution, ~30 fps, and
 * only while the section is on screen and the tab is visible.
 */

import React, { useEffect, useRef } from 'react';
import { addTask } from './loop';
import { pointer } from './pointer';

const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const HEAD = `precision mediump float;
uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.+7.;a*=.5;}return v;}
`;

export const SHADERS = {
  /** Slow coloured nebula behind the mandala. */
  nebula: `${HEAD}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  vec2 p=(uv-.5)*vec2(r.x/r.y,1.)*2.;
  p+=m*.08;
  float f=fbm(p*1.4+t*.03);
  float g=fbm(p*2.1-t*.02+f);
  vec3 col=mix(c1,c2,f)+c3*g*.6;
  float vig=smoothstep(1.4,.2,length(p));
  float a=vig*.7;
  gl_FragColor=vec4(min(col*vig*.55,vec3(a)),a);
}`,
  /** Coloured caustic light patches on a floor plane. */
  caustics: `${HEAD}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  vec2 q=uv*vec2(r.x/r.y,1.)*6.+m*.4;
  float a=0.;
  for(int i=0;i<4;i++){
    float fi=float(i);
    q+=vec2(sin(q.y*1.3+t*.4+fi),cos(q.x*1.1-t*.35+fi))*.6;
    a+=abs(sin(q.x)+sin(q.y));
  }
  a=pow(clamp(a*.18,0.,1.),3.);
  vec3 col=mix(c1,c2,uv.x)+c3*uv.y*.5;
  float fade=smoothstep(0.,.55,1.-uv.y);
  float al=a*fade*.8;
  gl_FragColor=vec4(min(col*al,vec3(al)),al);
}`,
} as const;

export type ShaderKind = keyof typeof SHADERS;

function hexToRgb(
  value: string,
  fallback: [number, number, number],
): [number, number, number] {
  const v = value.trim();
  const m = /^#([0-9a-f]{6})$/i.exec(v);
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export default function ShaderCanvas({
  kind,
  vars,
}: {
  kind: ShaderKind;
  vars: [string, string, string];
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', {
      alpha: true,
      antialias: false,
      premultipliedAlpha: true,
    });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, SHADERS[kind]));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = (name: string) => gl.getUniformLocation(prog, name);
    const style = getComputedStyle(canvas);
    const col = vars.map((v, i) =>
      hexToRgb(
        style.getPropertyValue(v),
        [
          [1, 0.7, 0.2],
          [0.9, 0.3, 0.5],
          [0.2, 0.9, 0.8],
        ][i] as [number, number, number],
      ),
    );
    gl.uniform3fv(u('c1'), col[0]);
    gl.uniform3fv(u('c2'), col[1]);
    gl.uniform3fv(u('c3'), col[2]);

    const resize = () => {
      const w = Math.max(2, Math.round(canvas.clientWidth * 0.5));
      const h = Math.max(2, Math.round(canvas.clientHeight * 0.5));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(u('r'), w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let stop: (() => void) | null = null;
    let frame = 0;
    const draw = (time: number) => {
      if (++frame % 2) return;
      gl.uniform1f(u('t'), time / 1000);
      gl.uniform2f(u('m'), pointer.x, -pointer.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !stop) stop = addTask(draw);
      else if (!e.isIntersecting && stop) {
        stop();
        stop = null;
      }
    });
    io.observe(canvas);

    return () => {
      stop?.();
      io.disconnect();
      ro.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [kind, vars]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}
    />
  );
}
