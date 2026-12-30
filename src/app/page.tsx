"use client";

import { useEffect, useRef, useState } from "react";

const features = [
  {
    number: "01",
    title: "Understand requests",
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
  {
    number: "05",
    title: "Ask right questions",
    description:
      "Turn every gap into a clear follow-up question you can send straight back to the client.",
  },
  {
    number: "06",
    title: "Flag project risks",
    description:
      "Surface tight deadlines, unclear scope and budget mismatches before they become problems.",
  },
  {
    number: "07",
    title: "Plan the next steps",
    description:
      "Break the finished brief into simple phases so you know where to begin.",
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

// Tick stamp. Always green, on light and dark backgrounds.
function Logo() {
  return (
    <svg aria-hidden="true" viewBox="45 50 458 358" className="-mr-1.5 h-8 w-auto shrink-0">
      <g fill="none" stroke="#22b14c">
        <circle cx="200" cy="251" r="141" strokeWidth="21" />
        <path d="M314 236A115 115 0 1 1 264 156" strokeWidth="14" />
      </g>
      <path d="M498 54L173 224L135 196L137 318Z" fill="#22b14c" stroke="#22b14c" strokeWidth="6" strokeLinejoin="round" />
    </svg>
  );
}

// Colour and icon for each feature card, in the same order as `features`
const cardStyles = [
  {
    background: "from-[#4a0f26] via-[#8c1d40] to-[#e0567a]",
    glow: "shadow-[0_26px_40px_-20px_rgba(224,86,122,0.85)]",
    icon: "M4 5h16v11H9l-5 4z",
  },
  {
    background: "from-[#4a2a05] via-[#8a5209] to-[#e5a23a]",
    glow: "shadow-[0_26px_40px_-20px_rgba(229,162,58,0.85)]",
    icon: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm5 12 4 4",
  },
  {
    background: "from-[#171f2e] via-[#2c3a52] to-[#7b8aa6]",
    glow: "shadow-[0_26px_40px_-20px_rgba(82,100,134,0.85)]",
    icon: "M4 18a8 8 0 1 1 16 0M12 18l4-5",
  },
  {
    background: "from-[#0a3b30] via-[#0f6b50] to-[#2fbf82]",
    glow: "shadow-[0_26px_40px_-20px_rgba(34,177,76,0.85)]",
    icon: "M6 3h9l3 3v15H6zM9 11h6M9 15h6",
  },
  {
    background: "from-[#1d1650] via-[#3730a3] to-[#7c83f5]",
    glow: "shadow-[0_26px_40px_-20px_rgba(99,102,241,0.85)]",
    icon: "M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 18h.01",
  },
  {
    background: "from-[#451a12] via-[#9a3412] to-[#f4794a]",
    glow: "shadow-[0_26px_40px_-20px_rgba(244,121,74,0.85)]",
    icon: "M12 4 3 20h18zM12 10v4M12 17h.01",
  },
  {
    background: "from-[#073344] via-[#0e6680] to-[#3bb8d4]",
    glow: "shadow-[0_26px_40px_-20px_rgba(59,184,212,0.85)]",
    icon: "M5 21V4h11l-2 4 2 4H5",
  },
];

// The small animated preview at the bottom of each card
function CardDemo({ index, step }: { index: number; step: number }) {
  if (index === 0) {
    return (
      <div className="space-y-2">
        <p className="rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-xs text-[#17232d]">
          &quot;Need a site for my bakery, with online orders, before Diwali.&quot;
        </p>
        <div className="flex flex-wrap gap-1.5">
          {["Bakery website", "Online orders", "Before Diwali"].map((tag, i) => (
            <span
              key={tag}
              className={`rounded-full border border-white/30 bg-white/15 px-2 py-0.5 text-[11px] font-medium transition duration-500 ${
                step % 5 > i ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    );
  }

  if (index === 1) {
    return (
      <ul className="space-y-1.5">
        {[
          ["Pages", "Confirmed"],
          ["Deadline", "Unclear"],
          ["Budget", "Missing"],
          ["Content", "Missing"],
        ].map(([label, status], i) => (
          <li
            key={label}
            className={`flex justify-between rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-[#17232d] transition duration-500 ${
              step % 4 === i ? "scale-105 shadow-lg" : "opacity-80"
            }`}
          >
            {label}
            <span className={status === "Confirmed" ? "text-emerald-600" : "text-red-500"}>
              {status}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  if (index === 2) {
    const [score, colour, verdict] = (
      [
        [34, "#fb7185", "Needs more detail"],
        [62, "#fbbf24", "Getting there"],
        [88, "#4ade80", "Looks realistic"],
      ] as const
    )[Math.floor(step / 2) % 3];

    return (
      <div className="flex flex-col items-center gap-2">
        <div className="relative h-24 w-24">
          <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90" fill="none" strokeWidth="7">
            <circle cx="50" cy="50" r="42" stroke="rgba(255,255,255,0.18)" />
            <circle
              cx="50"
              cy="50"
              r="42"
              pathLength="100"
              stroke={colour}
              strokeLinecap="round"
              strokeDasharray={`${score} 100`}
              className="transition-all duration-700"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center text-3xl font-semibold">
            {score}
          </span>
        </div>
        <p className="text-sm font-semibold">{verdict}</p>
      </div>
    );
  }

  if (index === 4) {
    return (
      <div className="space-y-2 text-xs">
        {["When do you need it live?", "Who writes the content?", "What is your budget?"].map((question, i) => (
          <p
            key={question}
            className={`ml-auto w-fit rounded-2xl rounded-br-sm bg-white px-3 py-2 text-[#17232d] transition duration-500 ${
              step % 5 > i ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"
            }`}
          >
            {question}
          </p>
        ))}
      </div>
    );
  }

  if (index === 5) {
    return (
      <ul className="space-y-2">
        {[
          ["Tight deadline", "High"],
          ["Unclear scope", "Medium"],
          ["Content delays", "Low"],
        ].map(([risk, level], i) => (
          <li
            key={risk}
            className={`flex justify-between rounded-lg bg-white px-3 py-2 text-xs font-medium text-[#17232d] transition duration-500 ${
              step % 3 === i ? "scale-105 shadow-lg" : "opacity-80"
            }`}
          >
            {risk}
            <span className={level === "High" ? "text-red-500" : level === "Medium" ? "text-amber-600" : "text-emerald-600"}>
              {level}
            </span>
          </li>
        ))}
      </ul>
    );
  }

  if (index === 6) {
    return (
      <ol className="space-y-2">
        {["Discovery", "Design", "Build", "Launch"].map((phase, i) => (
          <li key={phase} className="flex items-center gap-3 text-xs font-semibold">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border border-white/40 transition duration-500 ${
                step % 5 > i ? "bg-white text-[#0e6680]" : "bg-white/10"
              }`}
            >
              {i + 1}
            </span>
            {phase}
          </li>
        ))}
      </ol>
    );
  }

  return (
    <div className="space-y-2 rounded-2xl bg-white p-3">
      {["Goals", "Scope", "Timeline", "Budget"].map((label, i) => (
        <div key={label} className="flex items-center gap-3">
          <span className="w-16 text-xs font-semibold text-[#17232d]">{label}</span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
            <span
              className={`block h-full rounded-full bg-emerald-500 transition-all duration-700 ${
                step % 6 > i ? "w-full" : "w-0"
              }`}
            />
          </span>
        </div>
      ))}
    </div>
  );
}

// Carousel speed, in pixels per second
const CRUISE_SPEED = 70;
// How the cards behave as they near the edges
const EDGE_TILT = 75; // degrees they turn away by the time they vanish
const EDGE_SHRINK = 0.55; // how much smaller they get

function FeatureCards() {
  const [step, setStep] = useState(4);
  const trackRef = useRef<HTMLDivElement>(null);

  // Keep the cards moving at a steady pace
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    let frame = 0;
    let last = performance.now();
    let offset = 0;

    const tick = (now: number) => {
      const seconds = Math.min((now - last) / 1000, 0.05);
      last = now;
      // After one full set, start again. The second set looks identical.
      const cards = track.children as HTMLCollectionOf<HTMLElement>;
      const setWidth = cards[features.length].offsetLeft - cards[0].offsetLeft;
      offset = (offset + CRUISE_SPEED * seconds) % setWidth;
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;

      // Turn and shrink each card according to how close it is to an edge
      const half = track.parentElement!.clientWidth / 2;
      const cardWidth = cards[0].offsetWidth;
      const cardStep = cards[1].offsetLeft - cards[0].offsetLeft;
      const flat = Math.max(cardStep * 0.3, half - cardStep); // untouched middle
      const gone = half + cardWidth / 2; // fully turned from here on

      for (const slot of cards) {
        const card = slot.firstElementChild as HTMLElement;
        const fromCentre = slot.offsetLeft - cards[0].offsetLeft + cardWidth / 2 - offset - half;
        const t = Math.min(1, Math.max(0, (Math.abs(fromCentre) - flat) / (gone - flat)));
        const side = Math.sign(fromCentre);

        // Two layers: a diagonal sheen on each card, over one see-through gradient
        // as wide as the carousel: #142139 in the middle, #3A4761 at the edges.
        const left = fromCentre - cardWidth / 2 + half;
        card.style.backgroundImage =
          "linear-gradient(160deg, rgba(255,255,255,0.22), rgba(255,255,255,0.03) 40%, rgba(255,255,255,0) 70%, rgba(255,255,255,0.08)), " +
          "linear-gradient(to right, rgba(58,71,97,0.82), rgba(20,33,57,0.88) 50%, rgba(58,71,97,0.82))";
        card.style.backgroundSize = `100% 100%, ${half * 2}px 100%`;
        card.style.backgroundPosition = `0 0, ${-left}px 0`;

        // Hinge on the inner side, so the outer side falls away into the distance
        card.style.transformOrigin = side < 0 ? "right center" : "left center";
        card.style.transform = `perspective(900px) rotateY(${side * t * EDGE_TILT}deg) scale(${1 - t * EDGE_SHRINK})`;
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    // Hold still for people who have asked for reduced motion
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setStep((s) => s + 1), 1200);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="mt-4 overflow-hidden pb-14 pt-6">
      <div ref={trackRef} className="flex w-max gap-5 will-change-transform">
        {/* Two copies of the cards, so the loop has no visible seam */}
        {[0, 1].flatMap((copy) =>
          features.map((feature, index) => {
            const style = cardStyles[index];
            return (
              <div
                key={`${copy}-${feature.number}`}
                aria-hidden={copy !== 0}
                className="flex w-64 shrink-0"
              >
                <div className="flex min-h-[24rem] w-full flex-col rounded-3xl border border-white/40 p-4 text-white shadow-[0_24px_40px_-22px_rgba(20,33,57,0.75),inset_0_1px_1px_rgba(255,255,255,0.65),inset_0_-1px_1px_rgba(255,255,255,0.25),inset_0_0_22px_rgba(255,255,255,0.14)] backdrop-blur-xl backdrop-saturate-150">
                  {/* Icon and title on one line */}
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/30 bg-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.5)]">
                      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                        <path d={style.icon} />
                      </svg>
                    </span>
                    <h3 className="text-base font-semibold leading-snug">{feature.title}</h3>
                  </div>

                  <p className="mt-3 text-[13px] leading-normal text-white/90">{feature.description}</p>

                  <div className="mt-auto flex h-36 flex-col justify-end pt-2">
                    <CardDemo index={index} step={step} />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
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
        className={`fixed left-1/2 top-5 z-50 flex w-[92%] max-w-[1600px] -translate-x-1/2 items-center justify-between overflow-hidden rounded-full border bg-gradient-to-b from-white/[0.12] via-white/[0.03] to-white/[0.01] px-5 py-2.5 transition-colors duration-300 ${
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
          className={`relative z-10 flex items-center pl-2 text-xl font-bold tracking-tight transition-colors duration-300 ${
            overDark ? "text-white" : "text-[#17232d]"
          }`}
        >
          <Logo />
          <span className="relative top-[2px]">
            BriefReady
            <span className={overDark ? "text-red-400" : "text-red-500"}>.</span>
          </span>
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
      <section className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 py-24 text-center">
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
      <section id="about" className="flex min-h-screen items-center border-y border-[#e8e4dc] bg-[#f0eee8] px-6 py-28">
        <div className="mx-auto grid w-full max-w-[1600px] gap-12 lg:gap-24 md:grid-cols-2 md:items-center">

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
      <section id="features" className="mx-auto flex min-h-screen w-full max-w-[1600px] flex-col justify-center px-6 pb-6 pt-28">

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

        <FeatureCards />
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="flex min-h-screen items-center bg-[#17232d] px-6 py-28 text-white">

        <div className="mx-auto w-full max-w-[1600px]">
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
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4">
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