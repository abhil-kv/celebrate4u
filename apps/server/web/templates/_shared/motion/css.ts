/**
 * Shared CSS for the 3D / motion system. Only `transform` and `opacity` are animated in loops;
 * one-time reveals may also use clip-path / filter.
 *
 * The section loop writes these CSS variables on each section box:
 *   --lc-p      scroll progress through the viewport, 0..1
 *   --lc-b      "centredness", 1 when the section sits at screen centre
 *   --lc-px/py  smoothed pointer or gyro, -1..1
 *   --lc-sx/sy  pointer position inside the box, in %
 */
export const MOTION_CSS = `
.lc-layer{position:absolute;inset:0;pointer-events:none;overflow:hidden}
[data-lc-scene]{perspective:var(--lc-persp,none);perspective-origin:50% 50%}
.lc-abs{position:absolute;pointer-events:none}
[data-lc-live="0"] *,html[data-lc-hidden="1"] [data-lc-scene] *{animation-play-state:paused !important}

@keyframes lc-swing{0%{opacity:0;filter:blur(10px);transform:perspective(700px) rotateY(70deg) translateZ(-60px)}100%{opacity:1;filter:blur(0);transform:perspective(700px) rotateY(0) translateZ(0)}}
@keyframes lc-flip3d{0%{opacity:0;transform:perspective(600px) rotateY(180deg)}100%{opacity:1;transform:perspective(600px) rotateY(0)}}
@keyframes lc-tipup{0%{opacity:0;transform:perspective(500px) rotateX(38deg) translateY(14px)}100%{opacity:1;transform:perspective(500px) rotateX(0) translateY(0)}}
@keyframes lc-focus{0%{opacity:0;filter:blur(12px);transform:perspective(700px) translateZ(-90px)}100%{opacity:1;filter:blur(0);transform:perspective(700px) translateZ(0)}}
@keyframes lc-fade3d{0%{opacity:0;transform:perspective(900px) translateZ(-24px)}100%{opacity:1;transform:perspective(900px) translateZ(0)}}
@keyframes lc-fade{0%{opacity:0}100%{opacity:1}}
@keyframes lc-clip{0%{opacity:.2;clip-path:inset(100% 0 0 0)}100%{opacity:1;clip-path:inset(0 0 0 0)}}
@keyframes lc-extend{0%{transform:scaleX(0)}100%{transform:scaleX(1)}}

@keyframes lc-float{0%{transform:translate3d(0,0,0);opacity:0}15%{opacity:var(--o,.8)}85%{opacity:var(--o,.8)}100%{transform:translate3d(var(--dx,12px),var(--dy,-90px),0);opacity:0}}
@keyframes lc-fall{0%{transform:translate3d(0,0,0) rotate(0);opacity:0}12%{opacity:var(--o,.8)}88%{opacity:var(--o,.8)}100%{transform:translate3d(var(--dx,30px),calc(var(--lc-h,600px) * 1.1),0) rotate(var(--rot,200deg));opacity:0}}
@keyframes lc-twinkle{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:var(--o,1);transform:scale(1.15)}}
@keyframes lc-sway{0%,100%{transform:rotate(calc(var(--amp,5deg) * -1))}50%{transform:rotate(var(--amp,5deg))}}
@keyframes lc-pend{0%,100%{transform:rotateZ(calc(var(--amp,10deg) * -1)) rotateX(6deg)}50%{transform:rotateZ(var(--amp,10deg)) rotateX(-6deg)}}
@keyframes lc-flicker{0%,100%{opacity:.95;transform:scale(1)}20%{opacity:.75;transform:scale(.95)}45%{opacity:1;transform:scale(1.05)}70%{opacity:.82;transform:scale(.97)}}
@keyframes lc-pulse{0%,100%{opacity:var(--lo,.5)}50%{opacity:var(--hi,.9)}}
@keyframes lc-breathe{0%,100%{transform:scale(1)}50%{transform:scale(var(--k,1.04))}}
@keyframes lc-spinx{to{transform:rotateX(360deg)}}
@keyframes lc-tumble{0%{transform:rotateX(70deg) rotateY(0) rotateZ(0)}100%{transform:rotateX(70deg) rotateY(360deg) rotateZ(360deg)}}
@keyframes lc-beam{0%,100%{opacity:var(--lo,.15);transform:translateX(-3%) skewX(-12deg)}50%{opacity:var(--hi,.4);transform:translateX(3%) skewX(-12deg)}}
@keyframes lc-shoot{0%,86%{opacity:0;transform:translate3d(0,0,0) rotate(var(--ang,32deg))}88%{opacity:1}100%{opacity:0;transform:translate3d(var(--len,420px),calc(var(--len,420px) * .62),0) rotate(var(--ang,32deg))}}
@keyframes lc-floor{from{transform:translateY(0)}to{transform:translateY(var(--cell,48px))}}
@keyframes lc-wave{0%,100%{transform:translateX(-2%) skewY(-1.5deg)}50%{transform:translateX(2%) skewY(1.5deg)}}
@keyframes lc-glide{0%,100%{transform:translate3d(-14px,0,0)}50%{transform:translate3d(14px,-8px,0)}}
@keyframes lc-shimmer{0%{transform:translateX(-120%)}100%{transform:translateX(120%)}}
@keyframes lc-glow{0%,100%{opacity:.55}50%{opacity:1}}
@keyframes lc-drawin{to{stroke-dashoffset:0}}
@keyframes lc-rethread{0%{stroke-dashoffset:0}100%{stroke-dashoffset:-24}}
@keyframes lc-ring-lit{0%{opacity:.12}100%{opacity:1}}
@keyframes lc-ptravel{0%{transform:translateY(0);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translateY(var(--run,300px));opacity:0}}
@keyframes lc-curtain-l{0%,18%{transform:scaleX(1)}100%{transform:scaleX(0)}}
@keyframes lc-intro-out{0%,72%{opacity:1}100%{opacity:0;visibility:hidden}}
@keyframes lc-seal{0%,12%{transform:scale(1) rotate(0);opacity:1}30%{transform:scale(1.22) rotate(-6deg);opacity:1}46%,100%{transform:scale(.4) rotate(14deg);opacity:0}}
@keyframes lc-flap{0%,40%{transform:rotateX(0)}100%{transform:rotateX(180deg)}}
@keyframes lc-cardout{0%,45%{transform:translateY(8%) scale(.92)}100%{transform:translateY(-62%) scale(1.04)}}
@keyframes lc-unroll{0%{clip-path:inset(0 0 100% 0)}100%{clip-path:inset(0 0 0 0)}}

.lc-panel{position:absolute;pointer-events:none;z-index:0;box-sizing:border-box;border-radius:var(--t-radius,12px)}
.lc-panel-glass{background:linear-gradient(135deg,rgba(255,255,255,.14),rgba(255,255,255,.04));border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 10px 30px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.25)}
.lc-panel-glass.lc-light{background:linear-gradient(135deg,rgba(255,255,255,.78),rgba(255,255,255,.42));border-color:rgba(255,255,255,.9);box-shadow:0 10px 28px rgba(60,70,100,.14),inset 0 1px 0 #fff}
.lc-panel-paper{background:var(--t-surface,#fff);box-shadow:0 1px 1px rgba(0,0,0,.06),0 6px 14px rgba(40,50,40,.08),0 18px 30px rgba(40,50,40,.06);border-radius:4px 4px 4px 14px}
.lc-panel-paper::after{content:"";position:absolute;right:0;bottom:0;width:26px;height:26px;background:linear-gradient(315deg,rgba(0,0,0,.14) 0,rgba(0,0,0,.05) 38%,transparent 52%),linear-gradient(315deg,var(--t-bg,#fff) 50%,transparent 51%);border-radius:0 0 4px 0}
.lc-panel-patch{background:var(--t-surface);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 2px 0 rgba(0,0,0,.35),0 4px 0 rgba(0,0,0,.28),0 6px 0 rgba(0,0,0,.2),0 14px 22px rgba(0,0,0,.35)}
.lc-panel-patch svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.lc-panel-plain{background:var(--t-surface);box-shadow:0 8px 22px rgba(0,0,0,.22);border:1px solid rgba(255,255,255,.08)}
.lc-panel[data-hover="1"] .lc-stitch{animation:lc-rethread .9s linear infinite}
.lc-glare{position:absolute;pointer-events:none;overflow:hidden;z-index:4}
.lc-glare>i{position:absolute;inset:-10% -60%;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.42) 50%,transparent 62%);will-change:transform}
.lc-glare.lc-holo>i{background:linear-gradient(105deg,transparent 28%,rgba(255,90,200,.28) 40%,rgba(80,200,255,.34) 50%,rgba(255,230,90,.28) 60%,transparent 72%);mix-blend-mode:screen}
.lc-shadow-ellipse{position:absolute;pointer-events:none;border-radius:50%;background:radial-gradient(closest-side,rgba(0,0,0,.34),transparent);filter:blur(3px)}
@keyframes lc-flipdigit{0%{transform:perspective(500px) rotateX(-88deg);opacity:.3}100%{transform:perspective(500px) rotateX(0);opacity:1}}
.lc-fd{display:inline-block;position:relative;padding:.1em .2em;border-radius:.16em;background:linear-gradient(to bottom,rgba(255,255,255,.12) 50%,rgba(0,0,0,.2) 50%);box-shadow:0 .08em .2em rgba(0,0,0,.35)}
.lc-fd::after{content:"";position:absolute;left:0;right:0;top:50%;height:1px;background:rgba(0,0,0,.5)}
.lc-fd-go{animation:lc-flipdigit .5s cubic-bezier(.2,.7,.2,1)}
.lc-extrude{text-shadow:0 1px 0 var(--ex1,#b8892a),0 2px 0 var(--ex2,#9a6f1c),0 3px 0 var(--ex3,#7d5a15),0 4px 0 var(--ex4,#62460f),0 5px 6px rgba(0,0,0,.45),0 10px 18px rgba(0,0,0,.35)}
.lc-emboss{box-shadow:calc(var(--lc-px,0) * -1px) calc(var(--lc-py,0) * -1px + 1px) 0 rgba(255,255,255,.4),calc(var(--lc-px,0) * 1px) calc(var(--lc-py,0) * 1px - 1px) 0 rgba(0,0,0,.45)}
.lc-press:active{scale:.95;filter:brightness(.9)}
@keyframes lc-shadowsway{0%,100%{transform:translateX(-9px) scaleX(1)}50%{transform:translateX(9px) scaleX(.86)}}
@keyframes lc-pulsebeat{0%,100%{scale:1}50%{scale:1.03}}
@keyframes lc-ringlight{0%{opacity:.08}100%{opacity:1}}
.lc-gl{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:5}
.lc-gl>i{position:absolute;top:-10%;bottom:-10%;left:-40%;width:80%;background:linear-gradient(105deg,transparent 30%,rgba(255,255,255,.42) 50%,transparent 70%);transform:translateX(calc(var(--lc-px,0) * 60% + (var(--lc-p,.5) - .5) * 220%));will-change:transform}
.lc-gl.lc-holo>i{background:linear-gradient(105deg,transparent 22%,rgba(255,90,200,.3) 36%,rgba(80,200,255,.36) 50%,rgba(255,230,90,.3) 64%,transparent 78%);mix-blend-mode:screen}
.lc-foil{position:absolute;pointer-events:none;overflow:hidden;border-style:solid;border-color:transparent;-webkit-mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0);mask:linear-gradient(#000 0 0) padding-box exclude,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.lc-foil>i{position:absolute;inset:0;width:45%;background:linear-gradient(105deg,transparent,rgba(255,244,200,.95),transparent);animation:lc-shimmer 4.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.lc-anim,.lc-anim *{animation:none !important}}
`;
