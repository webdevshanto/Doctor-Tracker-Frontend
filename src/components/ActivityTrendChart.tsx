"use client";

// Draws the illustrative activity trend in the landing-page workspace preview.
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "motion/react";

const trendPath = "M4 48 52 45 93 47 132 32 173 40 211 24 250 35 290 15 329 27 370 10 416 17";

export function ActivityTrendChart() {
  const chartRef = useRef<SVGSVGElement>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const svg = chartRef.current;
    const line = svg?.querySelector<SVGPathElement>("[data-trend-line]");
    const area = svg?.querySelector<SVGPathElement>("[data-trend-area]");
    const graph = svg?.querySelector<SVGGElement>("[data-trend-motion]");
    const points = svg?.querySelectorAll<SVGCircleElement>("[data-trend-point]");

    if (!svg || !line || !area || !graph || !points?.length || shouldReduceMotion) return;

    const context = gsap.context(() => {
      const length = line.getTotalLength();

      gsap.set(line, { strokeDasharray: length, strokeDashoffset: length });
      gsap.to(line, {
        strokeDashoffset: 0,
        duration: 1.65,
        ease: "power2.out",
      });
      gsap.fromTo(
        area,
        { opacity: 0 },
        { opacity: 1, duration: 1.1, delay: 0.35, ease: "sine.out" },
      );
      gsap.fromTo(
        points,
        { opacity: 0, scale: 0, transformOrigin: "center center" },
        {
          opacity: 1,
          scale: 1,
          duration: 0.35,
          stagger: 0.12,
          delay: 0.85,
          ease: "back.out(1.6)",
        },
      );
      gsap.to(graph, {
        y: -2,
        duration: 2,
        delay: 1.7,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
      });
    }, svg);

    return () => context.revert();
  }, [shouldReduceMotion]);

  return (
    <svg
      aria-label="Illustrative activity trend"
      className="mt-3 h-16 w-full overflow-visible"
      fill="none"
      ref={chartRef}
      role="img"
      viewBox="0 0 420 64"
    >
      <defs>
        <linearGradient id="activity-area" x1="210" x2="210" y1="8" y2="62" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5eead4" stopOpacity=".22" />
          <stop offset="1" stopColor="#5eead4" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="activity-line" x1="4" x2="416" y1="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop stopColor="#99f6e4" />
          <stop offset="1" stopColor="#2dd4bf" />
        </linearGradient>
      </defs>
      <path d="M0 49h420M0 31h420M0 13h420" stroke="white" strokeDasharray="2 7" strokeOpacity=".12" />
      <g data-trend-motion>
        <path
          d={`${trendPath} L416 62 L4 62 Z`}
          data-trend-area
          fill="url(#activity-area)"
          opacity=".65"
        />
        <path
          d={trendPath}
          data-trend-line
          stroke="url(#activity-line)"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.5"
        />
        {[132, 211, 290, 370].map((x, index) => {
          const y = [32, 24, 15, 10][index];
          return (
            <circle
              cx={x}
              cy={y}
              data-trend-point
              fill="#99f6e4"
              key={x}
              r="3.5"
            />
          );
        })}
      </g>
    </svg>
  );
}
