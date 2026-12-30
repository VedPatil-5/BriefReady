"use client";

import { useEffect, useRef, useState } from "react";

const features = [
  {
    number: "01",
    title: "Understand the request",
    description:
      "Turn vague client messages into clearly defined project requirements. Identify what the client actually wants, not just what they happened to mention.",
  },
  {
    number: "02",
    title: "Find what's missing",
    description:
      "Spot unanswered questions, unclear expectations and potential contradictions before development begins.",
  },
  {
    number: "03",
    title: "Evaluate feasibility",
    description:
      "Assess the project's scope, technical complexity, budget and timeline to understand whether the project is realistic.",
  },
  {
    number: "04",
    title: "Build a proper brief",
    description:
      "Bring everything together into an organised, actionable project brief that you can review, edit and share.",
  },
];

// Shape of the glass, in pixels
const BEZEL = 22; // width of the curved rim
const RIM_BEND = 10; // extra bending at the very edge
const MAGNIFY = 0.12; // gentle magnification through the middle

// Draws a displacement map shaped like a rounded blob of glass.
// Red holds the horizontal shift, green the vertical shift.
function createLensMap(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const image = ctx.createImageData(width, height);
  const radius = height / 2;
  const maxShift = MAGNIFY * radius + RIM_BEND;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = x + 0.5;
      const dx = px - Math.min(Math.max(px, radius), width - radius);
      const dy = y + 0.5 - radius;
      const dist = Math.hypot(dx, dy) || 1;
      const edge = Math.max(0, Math.min(1, 1 - (radius - dist) / BEZEL));
      const inside = Math.max(0, Math.min(1, radius - dist)); // fade at the outline
      const shift =
        (MAGNIFY * Math.min(dist, radius) + RIM_BEND * edge ** 2.5) * inside;
      const amount = (shift / maxShift) * 127;
      const i = (y * width + x) * 4;

      image.data[i] = 128 - (dx / dist) * amount;
      image.data[i + 1] = 128 - (dy / dist) * amount;
      image.data[i + 2] = 128;
      image.data[i + 3] = 255;
    }
  }

  ctx.putImageData(image, 0, 0);
  return { url: canvas.toDataURL(), width, height };
}

export default function Home() {
  const navRef = useRef<HTMLElement>(null);
  const [overDark, setOverDark] = useState(false);
  const [lens, setLens] = useState<ReturnType<typeof createLensMap>>(null);

  // Rebuild the lens map whenever the navbar changes size
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return;

    const observer = new ResizeObserver(() => {
      setLens(createLensMap(nav.offsetWidth, nav.offsetHeight));
    });
    observer.observe(nav);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const darkSection = document.getElementById("how-it-works");
    if (!darkSection) return;

    const handleScroll = () => {
      const navRect = navRef.current?.getBoundingClientRect();
      const navCenterY = navRect ? navRect.top + navRect.height / 2 : 48;
      const sectionRect = darkSection.getBoundingClientRect();
      setOverDark(
        sectionRect.top <= navCenterY && sectionRect.bottom >= navCenterY
      );
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

  const labelShadow = overDark
    ? "0 1px 10px rgba(23,35,45,0.9), 0 0 4px rgba(23,35,45,0.75)"
    : "0 0 6px rgba(248,246,241,0.95), 0 0 14px rgba(248,246,241,0.85), 0 1px 2px rgba(255,255,255,0.9)";

  return (
    <main className="min-h-screen overflow-x-clip bg-[#f8f6f1] text-[#17232d]">

      {/* Hidden SVG edge-lens + chromatic aberration filter */}
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <filter id="liquid-glass" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            {lens && (
              <feImage href={lens.url} x="0" y="0" width={lens.width} height={lens.height} preserveAspectRatio="none" result="lensMap" />
            )}

            {/* Each colour bends a slightly different amount */}
            <feDisplacementMap in="SourceGraphic" in2="lensMap" scale="30" xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="red" />
            <feDisplacementMap in="SourceGraphic" in2="lensMap" scale="28" xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="green" />
            <feDisplacementMap in="SourceGraphic" in2="lensMap" scale="26" xChannelSelector="R" yChannelSelector="G" />
            <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="blue" />

            <feBlend in="red" in2="green" mode="screen" result="rg" />
            <feBlend in="rg" in2="blue" mode="screen" />
          </filter>
        </defs>
      </svg>

      {/* NAVBAR */}
      <nav
        ref={navRef}
        style={{
          backdropFilter: "url(#liquid-glass) blur(0.3px) saturate(160%) brightness(1.03)",
          WebkitBackdropFilter: "blur(3px) saturate(185%)",
        }}
        className={`fixed left-1/2 top-5 z-50 flex w-[92%] max-w-5xl -translate-x-1/2 items-center justify-between overflow-hidden rounded-full border bg-gradient-to-b from-white/[0.12] via-white/[0.03] to-white/[0.01] px-5 py-2.5 transition-colors duration-300 ${
          overDark
            ? "border-white/25 shadow-[0_18px_40px_-10px_rgba(0,0,0,0.55),inset_2px_3px_4px_-2px_rgba(255,255,255,0.7),inset_-2px_-3px_5px_-2px_rgba(255,255,255,0.45),inset_0_0_14px_rgba(255,255,255,0.12)]"
            : "border-white/60 shadow-[0_0_0_0.5px_rgba(23,35,45,0.12),0_18px_36px_-12px_rgba(23,35,45,0.28),0_4px_10px_-4px_rgba(23,35,45,0.12),inset_2px_3px_4px_-2px_rgba(255,255,255,0.95),inset_-2px_-3px_5px_-2px_rgba(255,255,255,0.85),inset_0_-8px_14px_-10px_rgba(23,35,45,0.22),inset_0_0_14px_rgba(255,255,255,0.3)]"
        }`}
      >
        {/* Curved glare across the upper half, like light on a dome */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-5 top-[2px] h-[30%] rounded-full bg-gradient-to-b from-white/20 to-transparent"
        />

        <a
          href="/"
          style={{ textShadow: labelShadow }}
          className={`relative z-10 pl-2 text-xl font-bold tracking-tight transition-colors duration-300 ${
            overDark ? "text-white" : "text-[#17232d]"
          }`}
        >
          BriefReady
          <span className={overDark ? "text-red-400" : "text-red-500"}>.</span>
        </a>

        <div className="relative z-10 hidden items-center gap-1 md:flex">
          {[
            { label: "Features", href: "#features" },
            { label: "How it works", href: "#how-it-works" },
            { label: "About", href: "#about" },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              style={{ textShadow: labelShadow }}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold transition duration-200 ${
                overDark
                  ? "text-white hover:bg-white/15 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.35)]"
                  : "text-[#17232d] hover:bg-white/25 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.75)]"
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>

        <a
          href="/workspace"
          className={`relative z-10 rounded-full px-5 py-2.5 text-sm font-medium transition duration-200 ${
            overDark
              ? "bg-white text-[#17232d] shadow-[0_4px_14px_rgba(0,0,0,0.35)] hover:bg-red-500 hover:text-white"
              : "bg-[#17232d] text-white shadow-[0_4px_12px_rgba(23,35,45,0.22),inset_0_1px_0_rgba(255,255,255,0.25)] hover:bg-red-500 hover:shadow-[0_6px_16px_rgba(239,68,68,0.35),inset_0_1px_0_rgba(255,255,255,0.3)]"
          }`}
        >
          Open Workspace →
        </a>
      </nav>

      {/* HERO */}
      <section className="relative mx-auto flex min-h-[85vh] max-w-5xl flex-col items-center justify-center px-6 py-24 text-center">
        {/* Soft background light blobs so the glass navbar has color to refract */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-10 left-1/4 -z-10 h-64 w-64 rounded-full bg-red-200/35 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-1/4 top-4 -z-10 h-64 w-64 rounded-full bg-amber-100/50 blur-3xl"
        />

        <p className="mb-7 text-sm font-semibold uppercase tracking-[0.25em] text-red-500">
          Your AI project brief assistant
        </p>

        <h1 className="max-w-4xl text-5xl font-semibold leading-[1.1] tracking-tight md:text-7xl">
          Turn vague ideas into
          <span className="block text-red-500">clear plans.</span>
        </h1>

        <p className="mt-8 max-w-2xl text-lg leading-relaxed text-gray-600 md:text-xl">
          Every great website starts with a great brief. BriefReady helps
          freelancers transform unclear client requests into structured,
          actionable project plans.
        </p>

        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <a
            href="/workspace"
            className="rounded-full bg-red-500 px-8 py-4 font-medium text-white shadow-lg shadow-red-500/20 transition hover:-translate-y-1 hover:bg-red-600"
          >
            Create a project brief →
          </a>

          <a
            href="#how-it-works"
            className="rounded-full border border-gray-300 px-8 py-4 font-medium transition hover:border-[#17232d]"
          >
            See how it works
          </a>
        </div>

        <p className="mt-16 text-xs font-medium uppercase tracking-widest text-gray-400">
          Less ambiguity. Better planning. Stronger projects.
        </p>
      </section>

      {/* ABOUT */}
      <section id="about" className="border-y border-[#e8e4dc] bg-[#f0eee8] px-6 py-28">
        <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2 md:items-center">

          <div>
            <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-red-500">
              The problem
            </p>

            <h2 className="text-4xl font-semibold leading-tight md:text-5xl">
              &quot;I just need a simple website.&quot;
            </h2>

            <p className="mt-6 text-lg leading-relaxed text-gray-600">
              Sounds simple enough. Until you start asking questions.
              How many pages? What functionality? Who provides the content?
              What&apos;s the deadline? What does the client actually expect?
            </p>

            <p className="mt-5 text-lg leading-relaxed text-gray-600">
              A vague request can quickly turn into an unclear project,
              unexpected work and misaligned expectations.
            </p>
          </div>

          <div className="rounded-3xl border border-white bg-white/70 p-8 shadow-sm md:p-10">
            <p className="text-sm font-semibold uppercase tracking-widest text-gray-400">
              The BriefReady approach
            </p>

            <h3 className="mt-5 text-3xl font-semibold">
              Clarity before code.
            </h3>

            <p className="mt-5 leading-relaxed text-gray-600">
              BriefReady analyses the request, identifies missing information,
              evaluates potential challenges and helps you create a project
              brief before development even begins.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Understand the client's expectations",
                "Identify missing requirements",
                "Expose potential project risks",
                "Create an actionable project plan",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-100 text-sm text-red-500">
                    ✓
                  </span>
                  <span className="text-sm font-medium">{item}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-28">

        <div className="max-w-2xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-red-500">
            What BriefReady does
          </p>

          <h2 className="text-4xl font-semibold leading-tight md:text-5xl">
            Everything you need to get a project off to the right start.
          </h2>

          <p className="mt-6 text-lg leading-relaxed text-gray-600">
            From the first client message to a structured project brief,
            every step is designed to reduce uncertainty.
          </p>
        </div>

        <div className="mt-16 grid gap-5 md:grid-cols-2">
          {features.map((feature) => (
            <div
              key={feature.number}
              className="group rounded-3xl border border-[#e7e3dc] bg-white/50 p-8 transition duration-300 hover:-translate-y-1 hover:border-red-200 hover:bg-white hover:shadow-xl hover:shadow-gray-200/40"
            >
              <span className="text-sm font-semibold text-red-500">
                {feature.number}
              </span>

              <h3 className="mt-8 text-2xl font-semibold">
                {feature.title}
              </h3>

              <p className="mt-4 leading-relaxed text-gray-600">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="bg-[#17232d] px-6 py-28 text-white">

        <div className="mx-auto max-w-6xl">
          <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-red-400">
            The workflow
          </p>

          <h2 className="max-w-2xl text-4xl font-semibold leading-tight md:text-5xl">
            From a client message to a project-ready brief.
          </h2>

          <div className="mt-16 grid gap-12 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Paste the request",
                description:
                  "Start with the client's original message. No complicated setup required.",
              },
              {
                number: "02",
                title: "Analyse and refine",
                description:
                  "Review extracted requirements, identify gaps and clarify unanswered questions.",
              },
              {
                number: "03",
                title: "Get your brief",
                description:
                  "Generate an organised project brief ready for review and planning.",
              },
            ].map((step) => (
              <div key={step.number} className="border-t border-white/20 pt-6">
                <span className="text-sm font-semibold text-red-400">
                  STEP {step.number}
                </span>

                <h3 className="mt-6 text-2xl font-semibold">
                  {step.title}
                </h3>

                <p className="mt-4 leading-relaxed text-gray-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-6 py-28 text-center">
        <p className="mb-5 text-sm font-semibold uppercase tracking-widest text-red-500">
          Ready when you are
        </p>

        <h2 className="mx-auto max-w-3xl text-4xl font-semibold leading-tight md:text-6xl">
          Start your next project with a little more clarity.
        </h2>

        <p className="mx-auto mt-6 max-w-xl text-lg text-gray-600">
          Give your ideas some structure. Let BriefReady help you
          figure out what comes next.
        </p>

        <a
          href="/workspace"
          className="mt-10 inline-block rounded-full bg-red-500 px-9 py-4 font-medium text-white shadow-lg shadow-red-500/20 transition hover:-translate-y-1 hover:bg-red-600"
        >
          Get started with BriefReady →
        </a>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-[#e8e4dc] px-8 py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
          <p className="text-xl font-bold">
            BriefReady<span className="text-red-500">.</span>
          </p>

          <p className="text-sm text-gray-500">
            Clarity before code.
          </p>

          <p className="text-xs text-gray-400">
            © 2026 BriefReady
          </p>
        </div>
      </footer>

    </main>
  );
}