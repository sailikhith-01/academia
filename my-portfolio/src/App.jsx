import { useEffect, useState, useRef } from "react";
import heroPhoto from "./assets/hero.jpeg";

// ==========================================
// APPROVED & UNTOUCHED PORTFOLIO CONTENT
// ==========================================
const PROFILE = {
  name: "Sai Likhith",
  email: "likhithsai774@gmail.com",
  github: "https://github.com/sailikhith-01",
  linkedin: "https://www.linkedin.com/in/sai-likhith-55a3a440b/",
};

const CURRENT_YEAR = new Date().getFullYear();

const PROJECTS = [
  {
    number: "01",
    title: "Student Grade Improvement System",
    category: "AI-powered academic platform",
    description:
      "A student advisory app that evaluates performance and creates personalized remediation plans with AI-generated study guidance.",
    stack: ["Python", "Streamlit", "SQLite", "LLMs"],
    accent: "#a3e635",
    visual: "grades",
    href: `${PROFILE.github}/student_grade_improvement_ai_system`,
  },
  {
    number: "02",
    title: "JARVIS Voice Assistant",
    category: "Voice + Generative AI",
    description:
      "A Python desktop assistant combining speech recognition, spoken responses, AI conversations, web search, and Wikipedia summaries.",
    stack: ["Python", "SpeechRecognition", "OpenRouter"],
    accent: "#c4b5fd",
    visual: "voice",
    href: `${PROFILE.github}/VoiceAssisstanceWithLLM`,
  },
  {
    number: "03",
    title: "Blood Donation & Request Portal",
    category: "Python · donor and recipient management",
    description:
      "A command-line portal for donor and recipient registration, blood requests, donor availability, request decisions, and inventory reports.",
    stack: ["Python", "CLI", "JSON"],
    accent: "#fb7185",
    visual: "blood",
    href: `${PROFILE.github}/Blood_Donation_Protal`,
  },
  {
    number: "04",
    title: "Hostel Management System",
    category: "Full-stack platform · hostel operations",
    description:
      "A full-stack hostel platform covering room allocation, complaints, fines, gate logs, and roommate matching through dashboards and ML services.",
    stack: ["Next.js", "Express", "FastAPI", "PostgreSQL"],
    accent: "#60a5fa",
    visual: "hostel",
    href: `${PROFILE.github}/Hostel_Management_System`,
  },
  {
    number: "05",
    title: "Cycle Tyre Pressure Monitor",
    category: "Connected product concept",
    description:
      "A TypeScript project exploring a digital experience for monitoring bicycle tyre pressure.",
    stack: ["TypeScript", "Product UI", "Monitoring"],
    accent: "#60a5fa",
    visual: "monitor",
    href: `${PROFILE.github}/CycleTyrePressureMonitoringSystem`,
  },
];

const FOCUS_AREAS = [
  {
    index: "01",
    title: "Machine learning",
    detail: "Model development, classification, and applied data science.",
    tags: ["Python", "Data Science", "Predictive models"],
    color: "#a3e635",
  },
  {
    index: "02",
    title: "Generative AI",
    detail: "Building helpful AI experiences with LLMs, prompts, and RAG.",
    tags: ["LLMs", "RAG", "Prompt design"],
    color: "#c4b5fd",
  },
  {
    index: "03",
    title: "Computer vision",
    detail: "Exploring visual understanding and object detection workflows.",
    tags: ["Object Detection", "Vision", "Inference"],
    color: "#67e8f9",
  },
  {
    index: "04",
    title: "Software engineering",
    detail: "Connecting intelligent features to usable, maintainable products.",
    tags: ["API Development", "React", "Python"],
    color: "#fb923c",
  },
];

const JOURNEY = [
  {
    label: "FOUNDATIONS",
    title: "Python, data & problem solving",
    text: "Building a practical base through Python development, data science projects, and machine learning fundamentals.",
    color: "#a3e635",
  },
  {
    label: "APPLIED ML",
    title: "Models with a real purpose",
    text: "Exploring classification, sentiment analysis, speech recognition, and object detection through hands-on work.",
    color: "#67e8f9",
  },
  {
    label: "GENERATIVE AI",
    title: "From language models to RAG",
    text: "Creating useful AI experiences with LLMs and retrieval-augmented generation, including voice-first interaction.",
    color: "#c4b5fd",
  },
  {
    label: "ENGINEERING",
    title: "Shipping the whole experience",
    text: "Bringing ideas together with API development and thoughtful interfaces in applications people can use.",
    color: "#fb923c",
  },
];

function ArrowIcon({ className = "h-4 w-4" }) {
  return (
    <svg aria-hidden="true" className={className} fill="none" viewBox="0 0 20 20">
      <path
        d="M4.5 15.5 15 5m0 0H6m9 0v9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
    </svg>
  );
}

/**
 * ScrollProgressiveText Component
 * Builds up text character-by-character as you scroll down the page.
 * Completes text generation by the time the element reaches the half-screen mark (50% viewport).
 * Displays a natural blinking typewriter caret at the active typing edge while generating.
 */
function ScrollProgressiveText({
  text,
  className = "",
  as = "span",
  minProgress = 0,
}) {
  const containerRef = useRef(null);
  const [progress, setProgress] = useState(1);
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    let animId = null;

    const onScroll = () => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const windowH = window.innerHeight;

      // Starts generating when element enters bottom of screen (88% of viewport)
      // Completes generation by the half page mark (50% of viewport)
      const startTrigger = windowH * 0.88;
      const finishTrigger = windowH * 0.50;

      let p = (startTrigger - rect.top) / (startTrigger - finishTrigger);
      p = Math.max(0, Math.min(1, p));
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1) {
        p = 1;
      }

      const effective = minProgress + p * (1 - minProgress);
      setProgress(effective);
      setIsTyping(p > 0.02 && p < 0.99);
    };

    const handle = () => {
      if (animId) cancelAnimationFrame(animId);
      animId = requestAnimationFrame(onScroll);
    };

    onScroll();
    window.addEventListener("scroll", handle, { passive: true });
    window.addEventListener("resize", handle);

    return () => {
      if (animId) cancelAnimationFrame(animId);
      window.removeEventListener("scroll", handle);
      window.removeEventListener("resize", handle);
    };
  }, [minProgress]);

  const charCount = Math.floor(progress * text.length);
  const visible = text.slice(0, charCount);
  const hidden = text.slice(charCount);

  const Tag = as;

  return (
    <Tag ref={containerRef} className={`relative inline ${className}`}>
      <span>{visible}</span>
      {/* Typewriter active typing caret */}
      {isTyping && (
        <span
          aria-hidden="true"
          className="inline-block w-[2.5px] h-[0.95em] translate-y-[1px] ml-[1px] bg-red-400 rounded-sm animate-pulse shadow-[0_0_8px_#ef4444]"
        />
      )}
      {/* Invisible ghost characters keep layout completely stable with zero CLS */}
      <span className="opacity-0 select-none pointer-events-none">{hidden}</span>
    </Tag>
  );
}

function Header() {
  const links = [
    ["Work", "#work"],
    ["Focus", "#focus"],
    ["Journey", "#journey"],
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.07] bg-[#080a10]/85 backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12"
      >
        <a className="group flex items-center gap-3" href="#top">
          <span className="grid h-8 w-8 place-items-center rounded-lg border border-red-500/30 bg-red-500/10 font-mono text-xs font-bold text-red-400 transition group-hover:border-red-400/60">
            SL
          </span>
          <span className="text-sm font-semibold tracking-wide text-white/90">
            sai likhith<span className="text-red-500">.</span>
          </span>
        </a>
        <div className="flex items-center gap-5 sm:gap-8">
          <ul className="hidden items-center gap-7 text-xs font-medium text-white/55 sm:flex">
            {links.map(([label, href]) => (
              <li key={label}>
                <a className="transition hover:text-white" href={href}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <a
            className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-semibold text-red-300 transition hover:border-red-400 hover:bg-red-500/20 hover:text-white"
            href="#contact"
          >
            Let&apos;s talk <ArrowIcon className="h-3.5 w-3.5" />
          </a>
        </div>
      </nav>
    </header>
  );
}

function Hero() {
  return (
    <section
      id="top"
      className="relative isolate min-h-screen overflow-hidden px-5 pb-20 pt-28 sm:px-8 sm:pt-32 lg:px-12 lg:pb-24 lg:pt-36 flex flex-col justify-center"
    >
      <div aria-hidden="true" className="hero-grid absolute inset-0 -z-10" />

      {/* Massive Bold Background Typography: SAI LIKHITH behind the portrait photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 z-0 flex items-center justify-center overflow-hidden opacity-[0.22] select-none"
      >
        <span className="font-extrabold uppercase tracking-[-0.04em] text-red-600 leading-none text-[clamp(6rem,19vw,22rem)] font-sans whitespace-nowrap text-center filter blur-[0.5px]">
          SAI LIKHITH
        </span>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-20 -z-10 h-[36rem] w-[36rem] rounded-full bg-red-600/[0.12] blur-[140px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-48 top-80 -z-10 h-[32rem] w-[32rem] rounded-full bg-orange-600/[0.08] blur-[150px]"
      />

      <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
        <div>
          {/* Status Badge */}
          <div className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-red-500/30 bg-red-500/[0.08] px-3.5 py-1.5 text-[11px] font-medium tracking-wide text-red-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-50" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red-400" />
            </span>
            <ScrollProgressiveText text="SOFTWARE ENGINEERING · AI / ML" minProgress={0.4} />
          </div>

          <p className="mb-2 font-mono text-xs uppercase tracking-widest text-red-400">
            <ScrollProgressiveText text="HELLO, I'M" minProgress={0.4} />
          </p>

          {/* Hero Name / Headline */}
          <h1 className="text-[clamp(3.5rem,8.5vw,7.2rem)] font-black uppercase leading-[0.92] tracking-[-0.05em] text-white">
            <ScrollProgressiveText text="SAI LIKHITH." minProgress={0.4} />
          </h1>

          {/* Bio text generating on scroll */}
          <div className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
            <ScrollProgressiveText
              text="I'm a developer drawn to the space between solid software and applied AI — from machine learning and RAG to the APIs and interfaces that make ideas useful."
              minProgress={0.25}
            />
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a
              className="group inline-flex items-center gap-2.5 rounded-xl bg-red-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-red-600/30 transition-all hover:bg-red-500"
              href="#work"
            >
              Explore my work
              <ArrowIcon className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </a>
            <a
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3 text-sm font-medium text-white transition hover:border-white/30 hover:bg-white/[0.08]"
              href="#contact"
            >
              Get in touch
            </a>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-x-7 gap-y-3 border-t border-white/[0.08] pt-6">
            <a
              className="inline-flex items-center gap-2 text-xs text-white/55 transition hover:text-white"
              href={PROFILE.github}
              rel="noreferrer"
              target="_blank"
            >
              <span className="font-mono text-red-400">GH</span>
              GitHub
              <ArrowIcon className="h-3 w-3 opacity-50" />
            </a>
            <a
              className="inline-flex items-center gap-2 text-xs text-white/55 transition hover:text-white"
              href={PROFILE.linkedin}
              rel="noreferrer"
              target="_blank"
            >
              <span className="font-mono text-red-400">in</span>
              LinkedIn
              <ArrowIcon className="h-3 w-3 opacity-50" />
            </a>
            <span className="font-mono text-[10px] tracking-wide text-white/30">
              PYTHON / ML / GEN AI
            </span>
          </div>
        </div>

        {/* Hero Photo - using user's photo in src/assets/hero.jpeg */}
        <div className="relative mx-auto w-full max-w-[460px] lg:ml-auto">
          <div
            aria-hidden="true"
            className="absolute -inset-6 rounded-[2.5rem] bg-gradient-to-tr from-red-600/25 via-orange-500/15 to-purple-600/20 blur-3xl"
          />

          <div className="relative rounded-[2rem] border border-white/15 bg-[#0b0e17]/90 p-3.5 shadow-[0_30px_100px_rgba(0,0,0,0.8)] backdrop-blur-md">
            {/* Tech Corner Accents */}
            <div className="absolute -left-1.5 -top-1.5 h-4 w-4 border-l-2 border-t-2 border-red-500" />
            <div className="absolute -right-1.5 -top-1.5 h-4 w-4 border-r-2 border-t-2 border-red-500" />
            <div className="absolute -bottom-1.5 -left-1.5 h-4 w-4 border-b-2 border-l-2 border-red-500" />
            <div className="absolute -bottom-1.5 -right-1.5 h-4 w-4 border-b-2 border-r-2 border-red-500" />

            <div className="relative overflow-hidden rounded-[1.4rem] border border-white/[0.1] bg-[#111520]">
              <div aria-hidden="true" className="portrait-grid absolute inset-0 z-10 opacity-35" />
              <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#080a10] via-transparent to-transparent opacity-80" />

              <div className="absolute left-4 top-4 z-20 flex items-center gap-2 rounded-full border border-white/15 bg-[#080a10]/80 px-3 py-1.5 backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-red-500 shadow-[0_0_8px_#ef4444]" />
                <span className="font-mono text-[9px] font-semibold tracking-wider text-white">
                  SAI LIKHITH / DEV
                </span>
              </div>

              {/* Photo from src/assets/hero.jpeg */}
              <img
                alt="Sai Likhith"
                className="aspect-[4/4.8] w-full object-cover object-top filter contrast-105"
                decoding="async"
                fetchPriority="high"
                src={heroPhoto}
                onError={(e) => {
                  e.currentTarget.src = "https://github.com/sailikhith-01.png";
                }}
              />

              <div className="absolute bottom-4 left-4 right-4 z-20 rounded-xl border border-white/10 bg-[#080a10]/85 p-3 backdrop-blur-md">
                <p className="font-mono text-[9px] uppercase tracking-widest text-red-400">
                  DEVELOPER PROFILE
                </p>
                <p className="mt-0.5 text-base font-bold text-white">
                  Sai Likhith
                </p>
                <p className="text-xs text-slate-300">
                  Software Engineering · AI / ML
                </p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between px-2 text-[10px] text-white/45">
              <span className="font-mono">GITHUB: @sailikhith-01</span>
              <span className="font-mono text-red-400">ONLINE</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function ProjectArtwork({ project }) {
  return (
    <div
      aria-hidden="true"
      className="project-art relative flex h-44 items-center justify-center overflow-hidden border-b border-white/[0.07] sm:h-52"
      style={{ "--project-color": project.accent }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_80%,var(--project-color)_0%,transparent_62%)] opacity-[0.14]" />
      <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(rgba(255,255,255,0.045)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.045)_1px,transparent_1px)] [background-size:28px_28px]" />
      <span className="absolute left-5 top-4 font-mono text-[9px] tracking-[0.2em] text-white/40">
        PROJECT / {project.number}
      </span>
      <span
        className="absolute right-5 top-4 h-1.5 w-1.5 rounded-full"
        style={{ backgroundColor: project.accent, boxShadow: `0 0 12px ${project.accent}` }}
      />
      {project.visual === "grades" && (
        <div className="relative w-[68%] max-w-[250px] rounded-xl border border-white/10 bg-[#10151b]/90 p-3 shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[9px] text-white/50">LEARNING PLAN</span>
            <span className="rounded-full bg-lime-300/10 px-2 py-1 font-mono text-[8px] text-lime-200">AI READY</span>
          </div>
          <div className="space-y-2">
            {[68, 87, 52].map((width, index) => (
              <div key={width} className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full" style={{ backgroundColor: project.accent, opacity: 1 - index * 0.2 }} />
                <span className="h-1.5 flex-1 rounded-full bg-white/[0.08]">
                  <span className="block h-full rounded-full" style={{ backgroundColor: project.accent, opacity: 0.75, width: `${width}%` }} />
                </span>
                <span className="font-mono text-[8px] text-white/40">{width}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {project.visual === "voice" && (
        <div className="relative flex h-24 items-center gap-1">
          {[18, 30, 50, 36, 68, 42, 84, 55, 32, 63, 42, 22, 46, 70, 32, 18].map((height, index) => (
            <span
              key={`${height}-${index}`}
              className="w-1.5 rounded-full"
              style={{ height: `${height}%`, backgroundColor: project.accent, opacity: 0.45 + (index % 4) * 0.12 }}
            />
          ))}
          <span className="absolute left-1/2 top-1/2 grid h-14 w-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-violet-200/30 bg-[#100e18]/90 shadow-[0_0_40px_rgba(196,181,253,0.22)]">
            <span className="h-4 w-4 rounded-full bg-violet-200 shadow-[0_0_20px_rgba(196,181,253,0.85)]" />
          </span>
        </div>
      )}
      {project.visual === "blood" && (
        <div className="relative w-[72%] max-w-[270px] rounded-xl border border-white/10 bg-[#160f14]/90 p-4 shadow-2xl">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono text-[9px] tracking-wide text-white/55">BLOOD INVENTORY</span>
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: project.accent, boxShadow: `0 0 12px ${project.accent}` }} />
          </div>
          <div className="grid grid-cols-4 gap-2">
            {["A+", "B+", "O+", "AB+"].map((group) => (
              <span
                key={group}
                className="grid h-10 place-items-center rounded-lg border font-mono text-[10px]"
                style={{ borderColor: `${project.accent}35`, color: project.accent, backgroundColor: `${project.accent}0d` }}
              >
                {group}
              </span>
            ))}
          </div>
          <div className="mt-4 flex items-center gap-2 border-t border-white/[0.08] pt-3">
            <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: project.accent }} />
            <span className="font-mono text-[8px] tracking-wide text-white/45">DONORS · REQUESTS · STATUS</span>
          </div>
        </div>
      )}
      {project.visual === "hostel" && (
        <div className="relative w-[76%] max-w-[290px] rounded-xl border border-white/10 bg-[#0e131b]/95 p-3 shadow-2xl">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <span className="font-mono text-[9px] tracking-wide text-white/55">HOSTEL OVERVIEW</span>
            <span className="rounded border border-blue-200/20 px-1.5 py-0.5 font-mono text-[7px] text-blue-200">ADMIN</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {["ROOMS", "ALLOCATIONS", "MATCHING"].map((item, index) => (
              <div key={item} className="rounded-md border border-white/[0.07] bg-white/[0.025] p-2">
                <span className="block font-mono text-[7px] tracking-wide text-white/40">{item}</span>
                <span className="mt-1 block h-1 rounded-full" style={{ width: `${55 + index * 15}%`, backgroundColor: project.accent, opacity: 0.75 }} />
              </div>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2 rounded-md border border-white/[0.07] bg-white/[0.025] px-2 py-2">
            <span className="grid h-5 w-5 place-items-center rounded bg-blue-200/10 font-mono text-[8px] text-blue-200">ML</span>
            <span className="font-mono text-[8px] text-white/45">ROOMMATE MATCHING SERVICE</span>
          </div>
        </div>
      )}
      {project.visual === "monitor" && (
        <div className="relative w-[60%] max-w-[220px] rounded-xl border border-white/10 bg-[#0d131b]/90 p-4">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[9px] text-white/50">TYRE PRESSURE</span>
            <span className="h-1.5 w-1.5 rounded-full bg-blue-300" />
          </div>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-4xl font-light tracking-tight text-white">42</span>
            <span className="mb-1.5 font-mono text-[9px] text-white/40">PSI</span>
            <svg className="ml-auto h-10 w-16" fill="none" viewBox="0 0 64 40">
              <path d="M2 33 14 25 24 28 35 12 45 18 62 4" stroke={project.accent} strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}

function ProjectCard({ project }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0c0f16] transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-[#0e121a]">
      <ProjectArtwork project={project} />
      <div className="p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-4">
          <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/40">{project.category}</span>
          <a
            aria-label={`View ${project.title} on GitHub`}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 text-white/55 transition group-hover:border-white/25 group-hover:text-white"
            href={project.href}
            rel="noreferrer"
            target="_blank"
          >
            <ArrowIcon className="h-3.5 w-3.5" />
          </a>
        </div>
        <h3 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
          <ScrollProgressiveText text={project.title} minProgress={0.4} />
        </h3>
        <div className="mt-2 min-h-[3.25rem] text-sm leading-6 text-slate-400">
          <ScrollProgressiveText text={project.description} minProgress={0.25} />
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {project.stack.map((item) => (
            <span key={item} className="rounded-md border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 font-mono text-[9px] tracking-wide text-white/55">
              {item}
            </span>
          ))}
        </div>
      </div>
    </article>
  );
}

function Work() {
  return (
    <section id="work" className="px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-10 flex flex-col justify-between gap-5 sm:mb-14 sm:flex-row sm:items-end">
          <div>
            <p className="mb-3 font-mono text-[10px] tracking-[0.22em] text-red-400">GITHUB / PUBLIC PROJECTS</p>
            <h2 className="text-4xl font-semibold tracking-[-0.045em] text-white sm:text-5xl">
              <ScrollProgressiveText text="Projects with a purpose." minProgress={0.3} />
            </h2>
          </div>
          <a
            className="inline-flex w-fit items-center gap-2 text-sm text-white/55 transition hover:text-red-300"
            href={`${PROFILE.github}?tab=repositories`}
            rel="noreferrer"
            target="_blank"
          >
            More on GitHub <ArrowIcon className="h-4 w-4" />
          </a>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {PROJECTS.map((project) => (
            <ProjectCard key={project.number} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}

function Focus() {
  return (
    <section id="focus" className="relative overflow-hidden border-y border-white/[0.07] bg-[#0a0d13] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <div aria-hidden="true" className="absolute -right-24 top-0 h-96 w-96 rounded-full bg-red-600/[0.06] blur-[100px]" />
      <div className="relative mx-auto max-w-7xl">
        <div className="mb-12 max-w-2xl">
          <p className="mb-3 font-mono text-[10px] tracking-[0.22em] text-red-400">WHAT I LIKE TO BUILD</p>
          <h2 className="text-4xl font-semibold tracking-[-0.045em] text-white sm:text-5xl">
            <ScrollProgressiveText text="The intersection is the interesting part." minProgress={0.3} />
          </h2>
          <div className="mt-4 max-w-xl text-sm leading-7 text-slate-400 sm:text-base">
            <ScrollProgressiveText
              text="A practical mix of intelligent systems and product engineering — curious by default, focused on making technology genuinely useful."
              minProgress={0.25}
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {FOCUS_AREAS.map((area) => (
            <article
              key={area.index}
              className="group rounded-xl border border-white/[0.08] bg-[#0d1017] p-5 transition hover:border-white/20 sm:p-6"
            >
              <div className="flex items-start justify-between gap-4">
                <span className="font-mono text-[10px] tracking-wide" style={{ color: area.color }}>{area.index} / 04</span>
                <span className="mt-1 h-2 w-2 rounded-sm transition group-hover:rotate-45" style={{ backgroundColor: area.color, boxShadow: `0 0 12px ${area.color}66` }} />
              </div>
              <h3 className="mt-7 text-xl font-semibold tracking-tight text-white">
                <ScrollProgressiveText text={area.title} minProgress={0.4} />
              </h3>
              <div className="mt-2 max-w-md text-sm leading-6 text-slate-400">
                <ScrollProgressiveText text={area.detail} minProgress={0.25} />
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {area.tags.map((tag) => (
                  <span key={tag} className="rounded-md bg-white/[0.045] px-2.5 py-1 font-mono text-[9px] text-white/55">{tag}</span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function Journey() {
  return (
    <section id="journey" className="px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
      <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-24">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p className="mb-3 font-mono text-[10px] tracking-[0.22em] text-red-400">A BUILDING PRACTICE</p>
          <h2 className="text-4xl font-semibold leading-tight tracking-[-0.045em] text-white sm:text-5xl">
            <ScrollProgressiveText text="Learning by making things." minProgress={0.3} />
          </h2>
          <div className="mt-5 max-w-sm text-sm leading-7 text-slate-400">
            <ScrollProgressiveText
              text="My work follows the questions I'm curious about — how models learn, how systems connect, and how software can help someone."
              minProgress={0.25}
            />
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {["Explore", "Prototype", "Build", "Improve"].map((step, index) => (
              <span key={step} className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 font-mono text-[9px] uppercase tracking-wide text-white/55">
                <span className="text-red-400">0{index + 1}</span> {step}
              </span>
            ))}
          </div>
        </div>
        <ol className="relative border-l border-white/[0.12] pl-7 sm:pl-10">
          {JOURNEY.map((item, index) => (
            <li
              key={item.label}
              className={`relative ${index === JOURNEY.length - 1 ? "pb-0" : "pb-12 sm:pb-16"}`}
            >
              <span
                aria-hidden="true"
                className="absolute -left-[2.02rem] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[#080a10] sm:-left-[2.58rem]"
                style={{ backgroundColor: item.color, boxShadow: `0 0 14px ${item.color}99` }}
              />
              <p className="font-mono text-[9px] tracking-[0.2em]" style={{ color: item.color }}>{item.label}</p>
              <h3 className="mt-3 text-xl font-medium tracking-tight text-white sm:text-2xl">
                <ScrollProgressiveText text={item.title} minProgress={0.35} />
              </h3>
              <div className="mt-3 max-w-xl text-sm leading-7 text-slate-400">
                <ScrollProgressiveText text={item.text} minProgress={0.25} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <footer id="contact" className="relative overflow-hidden border-t border-white/[0.08] bg-[#0a0d13] px-5 pb-8 pt-20 sm:px-8 sm:pt-28 lg:px-12">
      <div aria-hidden="true" className="absolute -bottom-64 left-1/2 h-[32rem] w-[48rem] -translate-x-1/2 rounded-full bg-red-600/[0.06] blur-[110px]" />
      <div className="relative mx-auto max-w-7xl">
        <div className="grid gap-12 pb-16 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="mb-4 font-mono text-[10px] tracking-[0.22em] text-red-400">HAVE A GOOD PROBLEM?</p>
            <h2 className="max-w-3xl text-5xl font-semibold leading-[1.04] tracking-[-0.055em] text-white sm:text-6xl lg:text-7xl">
              <ScrollProgressiveText text="Let's build something useful." minProgress={0.35} />
            </h2>
            <a
              className="mt-7 inline-flex items-center gap-2 text-base text-white/70 transition hover:text-red-300"
              href={`mailto:${PROFILE.email}`}
            >
              {PROFILE.email} <ArrowIcon className="h-4 w-4" />
            </a>
          </div>
          <div className="flex flex-wrap gap-2 md:justify-end">
            {[
              ["GitHub", PROFILE.github],
              ["LinkedIn", PROFILE.linkedin],
              ["Email", `mailto:${PROFILE.email}`],
            ].map(([label, href]) => (
              <a
                key={label}
                className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-4 py-3 text-xs font-medium text-white/65 transition hover:border-white/25 hover:text-white"
                href={href}
                rel={label === "Email" ? undefined : "noreferrer"}
                target={label === "Email" ? undefined : "_blank"}
              >
                {label}
                <ArrowIcon className="h-3 w-3 opacity-60" />
              </a>
            ))}
          </div>
        </div>
        <div className="flex flex-col justify-between gap-3 border-t border-white/[0.08] pt-5 text-[10px] text-white/35 sm:flex-row sm:items-center">
          <p>© {CURRENT_YEAR} Sai Likhith</p>
          <p className="font-mono tracking-wide">MADE WITH CURIOSITY / BUILT FOR WHAT&apos;S NEXT</p>
          <a className="transition hover:text-white/70" href="#top">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  useEffect(() => {
    document.title = `${PROFILE.name} — Software Engineer & AI/ML Developer`;
  }, []);

  return (
    <div className="portfolio-root min-h-screen scroll-smooth bg-[#080a10] font-sans text-white antialiased selection:bg-red-500 selection:text-white">
      <style>{`
        html { scroll-behavior: smooth; scroll-padding-top: 5rem; }
        .hero-grid, .portrait-grid {
          background-image:
            linear-gradient(rgba(255,255,255,.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,.03) 1px, transparent 1px);
          background-size: 46px 46px;
          mask-image: linear-gradient(to bottom, black, transparent 88%);
        }
        .portrait-grid { background-size: 30px 30px; mask-image: linear-gradient(130deg, black, transparent 75%); }
        .project-art { background-color: color-mix(in srgb, var(--project-color) 4%, #0c0f16); }
        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
          .portfolio-root *, .portfolio-root *::before, .portfolio-root *::after {
            animation-duration: .01ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: .01ms !important;
          }
        }
      `}</style>
      <Header />
      <main>
        <Hero />
        <Work />
        <Focus />
        <Journey />
      </main>
      <Contact />
    </div>
  );
}
