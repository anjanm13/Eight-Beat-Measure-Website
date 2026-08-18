"use client";

import { useEffect, useRef } from "react";

interface InteractiveLogoProps {
  size?: number;
  className?: string;
}

// A proximity-reactive, extruded version of the logo mark.
//
// The source art is a flat silhouette PNG, so instead of drawing the image we
// use it as a mask and paint our own surfaces through it. That buys two things
// a tilted <img> can't have: real thickness (a stack of masked layers pushed
// back in Z, shaded darker toward the back) and a specular highlight that moves
// across the face as the cursor moves, which is what actually sells "solid
// object" rather than "sheet of paper".
const INFLUENCE_RADIUS = 460; // px from center where the field begins
const MAX_TILT = 22; // degrees at full proximity
const EASE = 0.12; // lerp factor per frame — lower is floatier
const DEPTH_LAYERS = 30; // extrusion slices; more = smoother sides, more nodes
const DEPTH_RATIO = 0.22; // thickness as a fraction of the logo's size
// Resting pose: square to the viewer. The extrusion sits directly behind the
// face at this angle and only reveals itself as the cursor turns the mark.
const REST_RX = 0;
const REST_RY = 0;

export function InteractiveLogo({ size = 200, className }: InteractiveLogoProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const tilt = tiltRef.current;
    if (!wrap || !tilt) return;

    // Pointer-driven motion is meaningless on touch, and unwelcome for anyone
    // who has asked the OS for less movement.
    const canHover = window.matchMedia("(hover: hover)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || reduced) return;

    let pointerX = 0;
    let pointerY = 0;
    let hasPointer = false;
    let raf = 0;

    const cur = { rx: REST_RX, ry: REST_RY, s: 1, glow: 0 };
    const tgt = { rx: REST_RX, ry: REST_RY, s: 1, glow: 0 };

    const onMove = (e: MouseEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      hasPointer = true;
    };

    const frame = () => {
      raf = requestAnimationFrame(frame);

      if (hasPointer) {
        const r = wrap.getBoundingClientRect();
        // Off-screen (or not laid out yet) means nothing to react to.
        const onScreen = r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;

        const dx = pointerX - (r.left + r.width / 2);
        const dy = pointerY - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy);

        const p = onScreen ? Math.max(0, 1 - dist / INFLUENCE_RADIUS) : 0;
        // smoothstep, so the outer edge of the field eases in instead of snapping
        const falloff = p * p * (3 - 2 * p);

        // Cursor influence is applied on top of the resting pose, so the mark
        // leans away from its idle angle rather than snapping to a flat zero.
        tgt.ry = REST_RY + clamp((dx / (r.width / 2 || 1)) * MAX_TILT * falloff);
        tgt.rx = REST_RX + clamp(-(dy / (r.height / 2 || 1)) * MAX_TILT * falloff);
        tgt.s = 1 + 0.06 * falloff;
        tgt.glow = falloff;
      }

      cur.rx += (tgt.rx - cur.rx) * EASE;
      cur.ry += (tgt.ry - cur.ry) * EASE;
      cur.s += (tgt.s - cur.s) * EASE;
      cur.glow += (tgt.glow - cur.glow) * EASE;

      tilt.style.transform = `rotateX(${cur.rx.toFixed(2)}deg) rotateY(${cur.ry.toFixed(
        2
      )}deg) scale(${cur.s.toFixed(3)})`;

      // One fixed key light, upper-left. As the mark turns under it the gradient
      // angle swings the opposite way, which is what a real surface does — much
      // steadier to look at than a hotspot chasing the cursor around the face.
      const angle = 145 + cur.ry * 1.6 - cur.rx * 1.1;
      tilt.style.setProperty("--light", `${angle.toFixed(1)}deg`);
      tilt.style.setProperty("--glow", cur.glow.toFixed(3));

      // Contact shadow leans opposite the tilt — that counter-motion reads as depth.
      // It lives on the outer wrapper on purpose: a filter on the same element as
      // transform-style:preserve-3d forces it to flatten, which would collapse the
      // whole extrusion into a single plane.
      wrap.style.filter = `drop-shadow(${(-cur.ry * 0.9).toFixed(1)}px ${(
        cur.rx * 0.9 + 6
      ).toFixed(1)}px ${(12 + 10 * cur.glow).toFixed(0)}px rgba(0, 0, 0, 0.55))`;
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(frame);

    return () => {
      window.removeEventListener("mousemove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  const thickness = size * DEPTH_RATIO;

  const maskStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    WebkitMaskImage: "url(/logo.png)",
    maskImage: "url(/logo.png)",
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
  };

  return (
    <div ref={wrapRef} className={className} style={{ willChange: "filter" }}>
      <div style={{ perspective: 800 }}>
        <div
          ref={tiltRef}
          style={{
            position: "relative",
            width: size,
            height: size,
            transformStyle: "preserve-3d",
            willChange: "transform",
          // Sensible resting values before the first animation frame lands.
          ["--light" as string]: "145deg",
          ["--glow" as string]: "0",
        }}
      >
        {/* Extrusion: slices pushed back in Z, darkening toward the rear so the
            side walls shade like a solid body when the mark turns. */}
        {Array.from({ length: DEPTH_LAYERS }, (_, i) => {
          const t = i / (DEPTH_LAYERS - 1); // 0 = just behind the face, 1 = deepest
          // The side walls bottom out at mid-grey, not black. On a dark hero a
          // near-black extrusion just disappears into the background and the
          // thickness stops reading at all.
          const shade = Math.round(205 - 110 * Math.pow(t, 0.7));
          return (
            <div
              key={i}
              style={{
                ...maskStyle,
                background: `rgb(${shade}, ${shade}, ${shade})`,
                transform: `translateZ(${(-thickness * t).toFixed(2)}px)`,
              }}
            />
          );
        })}

        {/* Face: lit from the key light, bright edge to shadow edge. */}
        <div
          style={{
            ...maskStyle,
            background:
              "linear-gradient(var(--light), #ffffff 0%, #f4f4f4 30%, #cfcfcf 58%, #9d9d9d 82%, #767676 100%)",
          }}
        />

        {/* Warm bounce along the shadow side. Deliberately constant rather than
            tied to cursor proximity — a mark that brightens as you approach reads
            as something emitting light, which is the uncanny part. Held steady it
            just looks like warm stage light kicking back off the floor. */}
        <div
          style={{
            ...maskStyle,
            background:
              "linear-gradient(var(--light), rgba(247,105,2,0) 62%, rgba(247,105,2,0.18) 90%, rgba(247,105,2,0.28) 100%)",
            transform: "translateZ(0.4px)",
          }}
          />
        </div>
      </div>
    </div>
  );
}

function clamp(deg: number) {
  return Math.max(-MAX_TILT, Math.min(MAX_TILT, deg));
}
