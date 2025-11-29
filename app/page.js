"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import {
  Phone,
  Activity,
  AlertTriangle,
  Brain,
  Cpu,
  GitBranch,
  Github,
  Mic,
  Users,
  ArrowRight,
  Radio,
} from "lucide-react";

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

const sectionTransition = { duration: 0.6, ease: "easeOut" };

const navItems = [
  { id: "hero", label: "Overview" },
  { id: "problem", label: "Problem" },
  { id: "engine", label: "Engine" },
  { id: "realism", label: "Psychological Realism" },
  { id: "tech", label: "Tech Stack" },
  { id: "business", label: "Use Cases" },
  { id: "setup", label: "Setup" },
  { id: "team", label: "Team" },
];

export default function Home() {
  const [activeSection, setActiveSection] = useState("hero");

  // 🔊 Global funny click sound (every click)
  const clickSoundRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const audio = new Audio("/sounds/funny-click.mp3");
    audio.volume = 0.4;
    clickSoundRef.current = audio;

    const handleClick = () => {
      if (!clickSoundRef.current) return;
      // restart so rapid clicks still sound
      clickSoundRef.current.currentTime = 0;
      clickSoundRef.current.play().catch(() => {});
    };

    document.addEventListener("click", handleClick);

    return () => {
      document.removeEventListener("click", handleClick);
    };
  }, []);

  // Panic Engine state
  const [panicLevel, setPanicLevel] = useState(83); // 0–100
  const panicMode = panicLevel >= 90;

  // Mic status: "pending" | "live" | "fallback"
  const [micStatus, setMicStatus] = useState("pending");

  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const micStreamRef = useRef(null);
  const rafRef = useRef(null);
  const lastLoudAtRef = useRef(
    typeof performance !== "undefined" ? performance.now() : Date.now()
  );

  // Scroll spy for navbar
  useEffect(() => {
    const handleScroll = () => {
      const sections = navItems
        .map((item) => {
          const el = document.getElementById(item.id);
          if (!el) return null;
          const rect = el.getBoundingClientRect();
          return { id: item.id, top: rect.top };
        })
        .filter(Boolean);

      const current = sections
        .filter((s) => s.top <= 140)
        .sort((a, b) => b.top - a.top)[0];

      if (current && current.id !== activeSection) {
        setActiveSection(current.id);
      }
    };

    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [activeSection]);

  // Panic Engine – Mic + Hybrid Behavior
  useEffect(() => {
    if (typeof window === "undefined" || !navigator.mediaDevices) {
      setMicStatus("fallback");
      return;
    }

    let cancelled = false;

    const setupMic = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (cancelled) return;

        const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        const analyser = audioCtx.createAnalyser();
        analyser.fftSize = 2048;
        const source = audioCtx.createMediaStreamSource(stream);
        source.connect(analyser);

        audioCtxRef.current = audioCtx;
        analyserRef.current = analyser;
        micStreamRef.current = stream;
        setMicStatus("live");

        const bufferLength = analyser.fftSize;
        const dataArray = new Uint8Array(bufferLength);

        const tick = () => {
          if (!analyserRef.current) return;
          analyserRef.current.getByteTimeDomainData(dataArray);

          // Rough volume detection
          let sum = 0;
          for (let i = 0; i < bufferLength; i += 16) {
            const v = dataArray[i] - 128;
            sum += Math.abs(v);
          }
          const avg = sum / (bufferLength / 16);
          const now =
            typeof performance !== "undefined" ? performance.now() : Date.now();

          if (avg > 6) {
            // user speaking
            lastLoudAtRef.current = now;
            setPanicLevel((prev) => Math.max(25, prev - 1.5)); // calm down
          } else {
            // silence
            const silenceMs = now - lastLoudAtRef.current;
            if (silenceMs > 3000) {
              // more than 3s silence → strong panic increase
              setPanicLevel((prev) => Math.min(100, prev + 2.5));
            } else {
              // between 0–3s silence → slowly drift toward baseline
              setPanicLevel((prev) => {
                if (prev > 60) return prev - 0.7;
                if (prev < 40) return prev + 0.3;
                return prev;
              });
            }
          }

          rafRef.current = requestAnimationFrame(tick);
        };

        rafRef.current = requestAnimationFrame(tick);
      } catch (err) {
        console.warn("Mic permission denied or unavailable, using fallback demo.", err);
        setMicStatus("fallback");
      }
    };

    setupMic();

    return () => {
      cancelled = true;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (analyserRef.current) analyserRef.current.disconnect();
      if (audioCtxRef.current) audioCtxRef.current.close();
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  // Manual demo actions
  const handleCalmDemo = () => {
    setPanicLevel(45);
    const now =
      typeof performance !== "undefined" ? performance.now() : Date.now();
    lastLoudAtRef.current = now;
  };

  const handlePanicDemo = () => {
    // Kick into panic. Engine will slowly bring it down if you "talk".
    setPanicLevel(96);
    if (micStatus !== "live") {
      // Fallback: auto reduce after few seconds so it feels dynamic
      setTimeout(() => {
        setPanicLevel((prev) => Math.max(70, prev - 15));
      }, 4000);
    }
  };

  const panicIndexDisplay = Math.round(panicLevel);

  return (
    <div className="relative">
      {/* Panic overlay glow */}
      {panicMode && (
        <div className="pointer-events-none fixed inset-0 z-30 bg-red-500/10 mix-blend-screen" />
      )}

      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-slate-950/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-fuchsia-500 text-slate-950">
              <Phone className="h-5 w-5" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-semibold tracking-wider text-slate-100">
                CrisisCall
              </span>
              <span className="text-[11px] text-slate-400">
                AI Stress Inoculation Platform
              </span>
            </div>
          </div>

          <nav className="hidden items-center gap-5 text-xs font-medium text-slate-300 md:flex">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className={`rounded-full px-3 py-1 text-[11px] tracking-wide transition ${
                  activeSection === item.id
                    ? "bg-gradient-to-r from-cyan-500 to-fuchsia-500 text-slate-950 font-semibold shadow-md shadow-cyan-500/30"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href="https://github.com/Dupahar/crisis-call-murf-agent"
              target="_blank"
              className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-1.5 text-[11px] font-semibold text-slate-900 transition hover:bg-white"
            >
              <Github className="h-4 w-4" />
              View GitHub
            </a>
          </nav>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
        {/* HERO SECTION */}
        <motion.section
          id="hero"
          initial="hidden"
          animate="visible"
          variants={fadeInUp}
          transition={sectionTransition}
          className="mb-16 grid gap-10 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] md:items-center"
        >
          {/* Left: Text */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/5 px-3 py-1 text-xs text-emerald-300">
              <Activity className="h-3 w-3" />
              <span>We don&apos;t just simulate calls. We measure grace under pressure.</span>
            </div>

            <h1 className="text-balance text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl">
              Stress Inoculation for{" "}
              <span className="gradient-text">Life-Or-Death Calls</span>
            </h1>

            <p className="max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              CrisisCall is a browser-based Stress Inoculation Platform designed to train
              emergency dispatchers, suicide prevention volunteers, and high-stakes corporate
              teams. It replaces expensive human actors with hyper-realistic, latency-responsive
              AI agents.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#engine"
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-cyan-500 to-fuchsia-500 px-4 py-2 text-xs font-semibold text-slate-950 shadow-lg shadow-cyan-500/25 transition hover:shadow-fuchsia-500/40"
              >
                Explore Dynamic Escalation
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://github.com/Dupahar/crisis-call-murf-agent"
                target="_blank"
                className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-900"
              >
                <Github className="h-3.5 w-3.5" />
                Open Source Agent
              </a>
            </div>

            <div className="flex flex-wrap gap-4 text-[11px] text-slate-400">
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Sub-500ms voice response</span>
              </div>
              <div className="flex items-center gap-2">
                <Radio className="h-3 w-3 text-cyan-400" />
                <span>Latency-responsive panic engine</span>
              </div>
              <div className="flex items-center gap-2">
                <Cpu className="h-3 w-3 text-fuchsia-400" />
                <span>Powered by GPT-4o-mini & Murf Falcon</span>
              </div>
            </div>

            {/* Panic Engine Controls + Mic Status */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-300">
              <button
                type="button"
                onClick={handleCalmDemo}
                className={`rounded-full border px-3 py-1 transition ${
                  !panicMode
                    ? "border-emerald-400/70 bg-emerald-500/10 text-emerald-200 shadow-sm shadow-emerald-500/30"
                    : "border-slate-600 hover:border-emerald-400/70 hover:text-emerald-200"
                }`}
              >
                Calm Response Demo
              </button>
              <button
                type="button"
                onClick={handlePanicDemo}
                className={`rounded-full border px-3 py-1 transition ${
                  panicMode
                    ? "border-red-500/80 bg-red-500/10 text-red-200 shadow-sm shadow-red-500/40"
                    : "border-slate-600 hover:border-red-500/80 hover:text-red-200"
                }`}
              >
                Panic Mode Demo
              </button>

              <span
                className={`ml-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] ${
                  micStatus === "live"
                    ? "border-emerald-400/50 bg-emerald-500/10 text-emerald-200"
                    : micStatus === "fallback"
                    ? "border-amber-400/50 bg-amber-500/10 text-amber-200"
                    : "border-slate-700 bg-slate-800 text-slate-300"
                }`}
              >
                <Mic className="h-3 w-3" />
                {micStatus === "live"
                  ? "Mic: Live (Hybrid Engine)"
                  : micStatus === "fallback"
                  ? "Mic: Off • Auto Demo"
                  : "Mic: Initializing…"}
              </span>
            </div>
          </div>

          {/* Right: Simulated Call Card */}
          <motion.div
            className={`glass-card relative overflow-hidden p-5 shadow-2xl ${
              panicMode ? "panic-pulse ring-2 ring-red-500 shadow-red-500/70" : ""
            }`}
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(239,68,68,0.15),_transparent_55%)]" />
            <div className="relative space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-red-400">
                    Live Simulation
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-50">
                    Incoming Crisis Call
                  </p>
                  <p className="text-xs text-slate-400">Scenario: Suicidal Caller – Urban Flat</p>
                </div>
                <div className="flex items-center gap-2 rounded-full bg-slate-900/80 px-3 py-1 text-[10px] text-slate-300">
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      panicMode ? "bg-red-400 animate-ping" : "bg-emerald-400 animate-pulse"
                    }`}
                  />
                  <span>Stress Load: {panicIndexDisplay}%</span>
                </div>
              </div>

              {/* Fake call waveform */}
              <div
                className={`relative mt-2 h-20 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800/80 p-3 ${
                  panicMode ? "wave-shake" : ""
                }`}
              >
                <div className="mb-1 flex items-center justify-between text-[11px] text-slate-400">
                  <span>Anjali – Caller</span>
                  <span>
                    {panicMode ? "00:19 • Screaming" : "00:12 • Escalating"}
                  </span>
                </div>
                <div className="flex h-10 items-end gap-[3px]">
                  {Array.from({ length: 32 }).map((_, i) => (
                    <motion.div
                      key={i}
                      className={`w-[3px] rounded-full ${
                        panicMode ? "bg-red-500" : "bg-red-500/70"
                      }`}
                      animate={{
                        height: panicMode
                          ? [
                              8 + (i % 6) * 6,
                              18 + (i % 7) * 7,
                              6 + (i % 5) * 5,
                              20 + (i % 8) * 6,
                            ]
                          : [
                              6 + (i % 5) * 4,
                              10 + (i % 7) * 6,
                              4 + (i % 4) * 3,
                              12 + (i % 6) * 4,
                            ],
                      }}
                      transition={{
                        duration: panicMode ? 0.45 : 1.2,
                        repeat: Infinity,
                        repeatType: "reverse",
                        delay: i * 0.03,
                      }}
                    />
                  ))}
                </div>
              </div>

              {/* Latency feedback */}
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div
                  className={`rounded-xl p-3 ${
                    panicMode
                      ? "bg-red-950/70 border border-red-500/60 shadow-sm shadow-red-500/40"
                      : "bg-slate-900/80"
                  }`}
                >
                  <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-slate-300">
                    <Mic className="h-3 w-3 text-cyan-400" />
                    Response Time
                  </p>
                  <p className="text-lg font-semibold text-slate-50">
                    {panicMode ? "5.2s" : "3.7s"}
                  </p>
                  <p className="text-[10px] text-red-400">
                    {panicMode
                      ? "Severe hesitation • Caller is screaming"
                      : "Hesitation detected • Escalating panic"}
                  </p>
                </div>
                <div
                  className={`rounded-xl p-3 ${
                    panicMode
                      ? "bg-red-950/80 border border-red-500/70 shadow-sm shadow-red-500/50"
                      : "bg-slate-900/80"
                  }`}
                >
                  <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold text-slate-300">
                    <AlertTriangle className="h-3 w-3 text-red-400" />
                    Panic Index
                  </p>
                  <p className="text-lg font-semibold text-red-400">
                    {panicIndexDisplay}%
                  </p>
                  <p className="text-[10px] text-slate-400">
                    {panicMode ? "RED ALERT • UI in full panic" : "Scream risk • UI pulses red"}
                  </p>
                </div>
              </div>

              <div className="mt-2 rounded-2xl border border-red-500/30 bg-red-500/5 px-3 py-2 text-[11px] text-red-300">
                If you hesitate &gt; 3s, Anjali screams, the UI turns red, and your cognitive
                load spikes. Silence becomes the enemy you must learn to manage.
              </div>
            </div>
          </motion.div>
        </motion.section>

        {/* PROBLEM SECTION */}
        <Section
          id="problem"
          icon={AlertTriangle}
          label="The Problem"
          title="The 'Silence' Gap in High-Stakes Communication"
          gradient="from-red-500/40 to-orange-500/20"
        >
          <div className="grid gap-6 md:grid-cols-3">
            <ProblemCard
              title="Passive Theory"
              description="Reading manuals and watching lectures teaches protocols, not emotional regulation. When someone is screaming, your brain doesn’t care what page 47 said."
              badge="Zero emotional rehearsal"
            />
            <ProblemCard
              title="Human Roleplay"
              description="Hiring trained actors is expensive, unscalable, and inconsistent. Different actors, different moods, different performance quality."
              badge="High cost • Low repeatability"
            />
            <ProblemCard
              title="The Gap"
              description="There is no scalable way to train people to think clearly under auditory pressure. And the moment of silence between 'Hello?' and 'What happened?' is where panic explodes."
              badge="The Silence Gap"
            />
          </div>
        </Section>

        {/* SOLUTION / ENGINE SECTION */}
        <Section
          id="engine"
          icon={Brain}
          label="Dynamic Escalation Engine"
          title="A Voice That Adapts to Your Stress, Not a Script"
          gradient="from-cyan-500/40 to-fuchsia-500/20"
        >
          <div className="grid gap-6 md:grid-cols-2">
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              transition={sectionTransition}
              className="space-y-4 rounded-3xl bg-slate-900/70 p-5"
            >
              <h3 className="text-sm font-semibold text-slate-100">
                Real-time behavioral feedback loop
              </h3>
              <p className="text-sm text-slate-300">
                CrisisCall doesn&apos;t just play audio files. It measures how you respond to
                stress in real time and adapts the scenario accordingly.
              </p>

              <ul className="space-y-3 text-sm text-slate-300">
                <li className="flex gap-3">
                  <div className="mt-1 h-6 w-6 flex-shrink-0 rounded-full bg-emerald-500/15 text-emerald-300 flex items-center justify-center text-[10px]">
                    &lt;2s
                  </div>
                  <div>
                    <p className="font-medium text-emerald-300">Calm & Fast</p>
                    <p className="text-slate-400">
                      If you respond in under 2 seconds with clarity, the AI de-escalates, provides
                      information, and rewards composure.
                    </p>
                  </div>
                </li>
                <li className="flex gap-3">
                  <div className="mt-1 h-6 w-6 flex-shrink-0 rounded-full bg-red-500/15 text-red-300 flex items-center justify-center text-[10px]">
                    &gt;3s
                  </div>
                  <div>
                    <p className="font-medium text-red-300">Hesitation & Silence</p>
                    <p className="text-slate-400">
                      If you pause for more than 3 seconds, the caller panics, screams, and the
                      difficulty increases. Your stress physiology is being trained, not just your
                      memory.
                    </p>
                  </div>
                </li>
              </ul>

              <div className="rounded-2xl border border-slate-700/80 bg-slate-900/90 p-3 text-xs text-slate-300">
                <span className="font-semibold text-cyan-300">Result: </span>
                Highly personalized, high-fidelity stress training that scales infinitely across
                teams, countries, and use cases.
              </div>
            </motion.div>

            {/* Simple Flow Visualization */}
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              transition={{ ...sectionTransition, delay: 0.1 }}
              className="glass-card relative overflow-hidden p-5"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_55%)]" />
              <div className="relative space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
                  Behavioral Logic Diagram
                </p>

                <div className="space-y-4 text-xs text-slate-200">
                  <FlowStep
                    label="1. Listen"
                    text="Deepgram Nova-2 transcribes your voice in real-time."
                  />
                  <FlowStep
                    label="2. Interpret"
                    text="GPT-4o-mini analyzes content, timing, and emotional context."
                  />
                  <FlowStep
                    label="3. React"
                    text="Murf Falcon streams back an emotionally aligned voice in under 500ms."
                  />
                </div>

                <div className="mt-2 rounded-2xl border border-cyan-500/40 bg-slate-950/80 p-3 text-[11px] text-slate-300">
                  In a crisis, every 100ms matters. CrisisCall turns latency itself into a training
                  variable, not a technical limitation.
                </div>
              </div>
            </motion.div>
          </div>
        </Section>

        {/* PSYCHOLOGICAL REALISM SECTION */}
        <Section
          id="realism"
          icon={Mic}
          label="Psychological Realism"
          title="Why Murf Falcon Makes Silence Terrifying Again"
          gradient="from-indigo-500/40 to-purple-500/20"
        >
          <div className="grid gap-6 md:grid-cols-[1.3fr_0.9fr]">
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              transition={sectionTransition}
              className="space-y-4 rounded-3xl bg-slate-900/80 p-5"
            >
              <p className="text-sm text-slate-300">
                In a crisis, silence isn&apos;t neutral. It&apos;s gasoline.
              </p>
              <p className="text-sm text-slate-300">
                Standard TTS engines inject a robotic 1.5–2 second pause before speaking. That
                tiny delay is enough to remind the trainee that they&apos;re talking to a
                computer, not a human in danger. Immersion breaks. Adrenaline drops.
              </p>
              <p className="text-sm text-slate-300">
                Murf Falcon&apos;s streaming capability eliminates that gap, achieving sub-500ms
                latency. The caller talks over you, interrupts you, and breathes like a real person.
              </p>
              <div className="grid gap-3 text-xs text-slate-200 sm:grid-cols-2">
                <LatencyCard
                  title="Standard TTS"
                  value="~1.8s"
                  subtitle="Robotic silence before response."
                  tone="bad"
                />
                <LatencyCard
                  title="Murf Falcon"
                  value="&lt;500ms"
                  subtitle="Human-like overlap & interruptibility."
                  tone="good"
                />
              </div>
              <p className="text-xs text-slate-400">
                This is the difference between practicing lines and practicing{" "}
                <span className="text-slate-100">grace under pressure</span>.
              </p>
            </motion.div>

            {/* Panic Mode Demo Explanation */}
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              transition={{ ...sectionTransition, delay: 0.1 }}
              className="glass-card relative overflow-hidden p-5"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,_rgba(239,68,68,0.28),_transparent_55%)]" />
              <div className="relative space-y-3 text-xs text-slate-200">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-red-300">
                  Panic Mode – Demo Script
                </p>
                <ol className="space-y-2 list-decimal list-inside text-[11px]">
                  <li>
                    Click <span className="font-semibold text-slate-50">“Initiate Link”</span>.
                  </li>
                  <li>
                    Say:{" "}
                    <span className="font-mono text-slate-100">
                      &quot;112, what is your emergency?&quot;
                    </span>
                  </li>
                  <li>
                    <span className="font-semibold text-emerald-300">Test 1 – Fast:</span> Reply
                    immediately. Anjali calms down.
                  </li>
                  <li>
                    <span className="font-semibold text-red-300">Test 2 – Slow:</span> Wait 5s in
                    silence. Anjali screams and the UI pulses red.
                  </li>
                </ol>
                <div className="mt-2 rounded-xl border border-red-500/40 bg-red-500/10 px-3 py-2 text-[11px] text-red-200">
                  The silence itself becomes a training tool. Trainees learn to manage panic,
                  not just follow scripts.
                </div>
              </div>
            </motion.div>
          </div>
        </Section>

        {/* TECH STACK SECTION */}
        <Section
          id="tech"
          icon={Cpu}
          label="Tech Stack"
          title="Built on a Low-Latency, Voice-First Architecture"
          gradient="from-emerald-500/35 to-cyan-500/20"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <StackColumn
              title="Intelligence & Voice"
              items={[
                {
                  title: "OpenAI GPT-4o-mini",
                  desc: "Low-latency LLM for conversation control, scenario logic, and escalation rules.",
                },
                {
                  title: "Murf Falcon API (Streaming TTS)",
                  desc: "Hyper-realistic, interruptible voice for callers. Latency is low enough to feel human.",
                },
                {
                  title: "Deepgram Nova-2 (Real-time ASR)",
                  desc: "Realtime transcription of dispatcher speech to drive escalation logic.",
                },
              ]}
            />
            <StackColumn
              title="Frontend & Infrastructure"
              items={[
                {
                  title: "Next.js 14 + React",
                  desc: "App Router, server components, and SEO-friendly static export.",
                },
                {
                  title: "TailwindCSS + Framer Motion",
                  desc: "Cinematic UI with declarative animations and micro-interactions.",
                },
                {
                  title: "Custom Panic Logic (React hooks)",
                  desc: "Client-side state machine that tracks hesitation and drives UI changes.",
                },
              ]}
            />
          </div>
        </Section>

        {/* BUSINESS SECTION */}
        <Section
          id="business"
          icon={GitBranch}
          label="Business Viability"
          title="From 911 Dispatch to Cyber Crisis War Games"
          gradient="from-amber-500/35 to-orange-500/15"
        >
          <div className="grid gap-5 md:grid-cols-3">
            <UseCaseCard
              title="B2G – Government & Public Safety"
              tag="911 / 112 / Hostage Units"
              points={[
                "Dispatch training with live panic drills.",
                "Hostage negotiation scenario rotations.",
                "Standardized competency benchmarks for recruits.",
              ]}
            />
            <UseCaseCard
              title="B2B – Corporate & Cyber"
              tag="PR & Incident Response"
              points={[
                "Simulated PR crisis calls with journalists.",
                "Cyber breach disclosure negotiations.",
                "Board-level rehearsal for catastrophic events.",
              ]}
            />
            <UseCaseCard
              title="Healthcare & Telemedicine"
              tag="ER & Telehealth"
              points={[
                "ER triage communication drills.",
                "Telehealth crisis calls for mental health.",
                "Bedside manner training under time pressure.",
              ]}
            />
          </div>

          <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4 text-xs text-emerald-100">
            CrisisCall bridges the gap between passive learning and expensive human roleplay—
            delivering a low-cost, high-impact solution to a global training deficit.
          </div>
        </Section>

        {/* SETUP SECTION */}
        <Section
          id="setup"
          icon={Activity}
          label="Setup & Installation"
          title="From Git Clone to Live Simulation in Minutes"
          gradient="from-sky-500/40 to-violet-500/20"
        >
          <div className="grid gap-5 md:grid-cols-[1.1fr_0.9fr]">
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              transition={sectionTransition}
              className="space-y-3 rounded-3xl bg-slate-900/80 p-5 text-xs text-slate-200"
            >
              <StepBlock
                step="01"
                title="Clone Repository"
                code={`git clone https://github.com/Dupahar/crisis-call-murf-agent.git
cd crisis-call-murf-agent`}
              />
              <StepBlock
                step="02"
                title="Install Dependencies"
                code={`npm install`}
              />
              <StepBlock
                step="03"
                title=".env.local Configuration"
                code={`MURF_API_KEY=your_murf_key
MURF_API_SECRET=your_murf_secret
DEEPGRAM_API_KEY=your_deepgram_key
OPENAI_API_KEY=your_openai_key`}
              />
              <StepBlock
                step="04"
                title="Run Development Server"
                code={`npm run dev`}
              />
            </motion.div>

            {/* Small info card */}
            <motion.div
              variants={fadeInUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.3 }}
              transition={{ ...sectionTransition, delay: 0.1 }}
              className="glass-card relative overflow-hidden p-5 text-xs text-slate-200"
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.18),_transparent_60%)]" />
              <div className="relative space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-sky-300">
                  Hackathon Demo Tips
                </p>
                <ul className="space-y-2 text-[11px] text-slate-200">
                  <li>✔ Show both fast and slow response behaviors.</li>
                  <li>✔ Explain latency visually and verbally.</li>
                  <li>✔ Tie every technical choice to psychological realism.</li>
                  <li>
                    ✔ End with &quot;We don&apos;t just simulate calls. We measure grace under
                    pressure.&quot;
                  </li>
                </ul>
              </div>
            </motion.div>
          </div>
        </Section>

        {/* TEAM SECTION */}
        <Section
          id="team"
          icon={Users}
          label="Team"
          title="The Builders Behind CrisisCall"
          gradient="from-fuchsia-500/35 to-sky-500/20"
        >
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-4">
            <TeamCard
              name="Adil Mahajan"
              role="AI & Voice Integration"
              blurb="Leads the integration of Murf Falcon, Deepgram, and GPT-4o-mini into a cohesive stress engine."
            />
            <TeamCard
              name="Avichal Badyal"
              role="Product & Frontend"
              blurb="Owns the experience layer, from high-fidelity UI to narrative flow for demos and judges."
            />
            <TeamCard
              name="Tavishi Amla"
              role="Research & Psychology"
              blurb="Aligns escalation patterns with real-world crisis communication and psychological realism."
            />
            <TeamCard
              name="Gourav Sharma"
              role="Systems & DevOps"
              blurb="Keeps the stack performant, observable, and ready to scale beyond the hackathon."
            />
          </div>
        </Section>

        {/* FOOTER */}
        <footer className="mt-12 border-t border-slate-800/80 pt-6 text-[11px] text-slate-500">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <p>
              Built for hackathon demos •{" "}
              <span className="text-slate-300">
                CrisisCall – AI-Powered Stress Inoculation Platform
              </span>
            </p>
            <p className="text-slate-500">
              MIT Licensed • GitHub:{" "}
              <a
                href="https://github.com/Dupahar/crisis-call-murf-agent"
                target="_blank"
                className="text-sky-400 hover:underline"
              >
                Dupahar/crisis-call-murf-agent
              </a>
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}

/* --------- REUSABLE COMPONENTS --------- */

function Section({ id, icon: Icon, label, title, gradient, children }) {
  return (
    <motion.section
      id={id}
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.25 }}
      transition={sectionTransition}
      className="mb-14 scroll-mt-24"
    >
      <div
        className={`relative mb-5 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-950/80 px-3 py-1 text-[11px] text-slate-300`}
      >
        <div
          className={`absolute inset-0 -z-10 rounded-full bg-gradient-to-r ${gradient} opacity-40`}
        />
        <Icon className="h-3.5 w-3.5 text-slate-100" />
        <span className="uppercase tracking-[0.22em]">{label}</span>
      </div>
      <h2 className="mb-4 text-xl font-semibold tracking-tight text-slate-50 sm:text-2xl">
        {title}
      </h2>
      {children}
    </motion.section>
  );
}

function ProblemCard({ title, description, badge }) {
  return (
    <div className="glass-card flex flex-col justify-between p-4 text-xs text-slate-200">
      <div>
        <p className="text-sm font-semibold text-slate-50">{title}</p>
        <p className="mt-2 text-[11px] leading-relaxed text-slate-300">
          {description}
        </p>
      </div>
      <div className="mt-3 inline-flex max-w-[85%] items-center gap-2 rounded-full bg-slate-900/80 px-3 py-1 text-[10px] text-slate-300">
        <Activity className="h-3 w-3 text-slate-400" />
        <span>{badge}</span>
      </div>
    </div>
  );
}

function FlowStep({ label, text }) {
  return (
    <div className="flex gap-3">
      <div className="mt-[2px] flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-slate-900/80 text-[10px] text-sky-300">
        {label}
      </div>
      <p className="text-[11px] leading-relaxed text-slate-200">{text}</p>
    </div>
  );
}

function LatencyCard({ title, value, subtitle, tone }) {
  const toneClasses =
    tone === "good"
      ? "border-emerald-500/40 bg-emerald-500/5 text-emerald-100"
      : "border-red-500/40 bg-red-500/5 text-red-100";

  return (
    <div className={`rounded-2xl border px-3 py-3 ${toneClasses}`}>
      <p className="text-[11px] font-semibold">{title}</p>
      <p
        className="mt-1 text-lg font-semibold"
        dangerouslySetInnerHTML={{ __html: value }}
      />
      <p className="text-[10px] opacity-80">{subtitle}</p>
    </div>
  );
}

function StackColumn({ title, items }) {
  return (
    <div className="space-y-3 rounded-3xl bg-slate-900/80 p-5 text-xs text-slate-200">
      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
        {title}
      </p>
      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.title}
            className="rounded-2xl border border-slate-800 bg-slate-950/60 p-3"
          >
            <p className="text-[12px] font-semibold text-slate-50">{item.title}</p>
            <p className="mt-1 text-[11px] text-slate-300">{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function UseCaseCard({ title, tag, points }) {
  return (
    <div className="glass-card flex h-full flex-col justify-between p-4 text-xs text-slate-200">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-400">
          {tag}
        </p>
        <p className="mt-1 text-sm font-semibold text-slate-50">{title}</p>
        <ul className="mt-3 space-y-2 text-[11px] text-slate-300">
          {points.map((p) => (
            <li key={p} className="flex gap-2">
              <span className="mt-[5px] h-1 w-1 flex-shrink-0 rounded-full bg-slate-400" />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function StepBlock({ step, title, code }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
          Step {step}
        </span>
        <span className="font-semibold text-slate-200">{title}</span>
      </div>
      <pre className="mt-2 overflow-x-auto rounded-xl bg-slate-900/90 p-2 font-mono text-[11px] text-slate-200">
        {code}
      </pre>
    </div>
  );
}

function TeamCard({ name, role, blurb }) {
  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className="glass-card flex h-full flex-col justify-between p-4 text-xs text-slate-200"
    >
      <div>
        <div className="mb-2 flex items-center gap-2">
          <div className="h-8 w-8 rounded-2xl bg-gradient-to-tr from-cyan-500 to-fuchsia-500 text-[11px] text-slate-950 flex items-center justify-center font-semibold">
            {name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-50">{name}</p>
            <p className="text-[11px] text-slate-400">{role}</p>
          </div>
        </div>
        <p className="text-[11px] leading-relaxed text-slate-300">{blurb}</p>
      </div>
    </motion.div>
  );
}
