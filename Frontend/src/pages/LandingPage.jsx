import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Bot,
  Braces,
  Check,
  Circle,
  Code2,
  Command,
  FolderKanban,
  Play,
  Sparkles,
  Terminal,
} from "lucide-react";
import { Link } from "react-router";

const Brand = ({ light = false }) => (
  <Link to="/" className="flex items-center gap-2.5" aria-label="Hexora IDE home">
    <span
      className={`grid h-9 w-9 place-items-center rounded-xl ${
        light ? "bg-white/15 text-white" : "bg-[#ed6336] text-white"
      }`}
    >
      <Braces size={19} strokeWidth={2.2} />
    </span>
    <span
      className={`text-[17px] font-semibold tracking-[-0.06em] ${
        light ? "text-white" : "text-[#29221e]"
      }`}
    >
      hexora<span className={light ? "text-white/60" : "text-[#ed6336]"}>.</span>
    </span>
  </Link>
);

const EditorPreview = () => (
  <div className="relative mx-auto w-full max-w-[670px]">
    <div className="absolute -inset-6 rounded-[2rem] bg-[radial-gradient(ellipse_at_center,rgba(233,110,66,0.17),transparent_68%)]" />
    <div className="relative overflow-hidden rounded-[18px] border border-[#453b34] bg-[#191816] text-[#ece8df] shadow-[0_35px_80px_-28px_rgba(74,48,31,0.52)]">
      <div className="flex h-11 items-center gap-3 border-b border-white/[0.07] px-4">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-[#ee705a]" />
          <span className="h-2 w-2 rounded-full bg-[#e8b65b]" />
          <span className="h-2 w-2 rounded-full bg-[#84a477]" />
        </div>
        <span className="flex-1 text-center font-mono text-[10px] text-[#999188]">
          meadow-app <span className="text-[#68625b]">/</span> src
        </span>
        <span className="flex items-center gap-1.5 rounded-md bg-[#25231f] px-2 py-1 font-mono text-[9px] text-[#c5bdb3]">
          <Circle size={6} fill="#91aa7d" className="text-[#91aa7d]" />
          main
        </span>
      </div>

      <div className="grid min-h-[310px] grid-cols-[116px_minmax(0,1fr)] sm:grid-cols-[145px_minmax(0,1fr)_190px]">
        <div className="border-r border-white/[0.06] px-3 py-4">
          <p className="mb-3 font-mono text-[9px] uppercase tracking-[0.13em] text-[#746e65]">
            Explorer
          </p>
          <p className="mb-2 flex items-center gap-1.5 font-mono text-[10px] text-[#c9c1b7]">
            <FolderKanban size={11} className="text-[#e77a50]" />
            meadow-app
          </p>
          <div className="space-y-2 pl-3 font-mono text-[9px] text-[#898279]">
            <p className="flex items-center gap-1.5">
              <span className="text-[#d39863]">⌄</span> src
            </p>
            <p className="flex items-center gap-1.5 pl-2 text-[#e2a377]">
              <Code2 size={10} /> App.jsx
            </p>
            <p className="flex items-center gap-1.5 pl-2">
              <Code2 size={10} className="text-[#88a9bd]" /> styles.css
            </p>
            <p className="flex items-center gap-1.5">
              <span className="text-[#d39863]">›</span> public
            </p>
            <p className="flex items-center gap-1.5">
              <Terminal size={10} className="text-[#91aa7d]" /> package.json
            </p>
          </div>
        </div>

        <div className="min-w-0 px-3 py-4 sm:px-5">
          <div className="mb-4 flex items-center gap-2 border-b border-white/[0.06] pb-2.5 font-mono text-[9px] text-[#b8afa4]">
            <Code2 size={11} className="text-[#e2a377]" />
            App.jsx
            <span className="ml-auto text-[#777068]">×</span>
          </div>
          <div className="space-y-1.5 overflow-hidden font-mono text-[9px] leading-[1.65] sm:text-[10px]">
            <p>
              <span className="text-[#8f83c6]">import</span>{" "}
              <span className="text-[#e4c28d]">{"{ useState }"}</span>{" "}
              <span className="text-[#8f83c6]">from</span>{" "}
              <span className="text-[#9bb17f]">'react'</span>
            </p>
            <p className="pt-2">
              <span className="text-[#8f83c6]">function</span>{" "}
              <span className="text-[#e8bd7c]">Welcome</span>() {"{"}
            </p>
            <p className="pl-4 text-[#888178]">
              <span className="text-[#8f83c6]">const</span> [ready, setReady] =
            </p>
            <p className="pl-7 text-[#bcb3a8]">useState(false)</p>
            <p className="pl-4 pt-1 text-[#8f83c6]">
              return <span className="text-[#c5a0be]">(</span>
            </p>
            <p className="pl-7 text-[#e5a377]">&lt;main className=</p>
            <p className="pl-10 text-[#9bb17f]">"your-next-idea"&gt;</p>
            <p className="pl-10 text-[#bcb3a8]">
              &lt;h1&gt;Hello, tomorrow.&lt;/h1&gt;
            </p>
            <p className="pl-7 text-[#e5a377]">&lt;/main&gt;</p>
            <p className="pl-4 text-[#c5a0be]">)</p>
            <p className="text-[#bcb3a8]">{"}"}</p>
            <p className="pt-1 text-[#777068]">// ship something wonderful</p>
          </div>
          <div className="mt-5 flex items-center gap-2 border-t border-white/[0.06] pt-3 font-mono text-[9px] text-[#8a837a]">
            <Terminal size={11} />
            Ready when you are
            <span className="ml-auto flex items-center gap-1 text-[#91aa7d]">
              <Check size={10} /> no errors
            </span>
          </div>
        </div>

        <div className="hidden border-l border-white/[0.06] px-3 py-4 sm:block">
          <p className="mb-3 flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.12em] text-[#aaa196]">
            <Sparkles size={11} className="text-[#f08b5b]" /> Hexora AI
          </p>
          <div className="rounded-lg border border-white/[0.07] bg-[#22201d] p-2.5">
            <p className="font-mono text-[9px] leading-relaxed text-[#c5bcb1]">
              What are we making today?
            </p>
          </div>
          <div className="mt-3 rounded-lg bg-[#29231f] p-2.5">
            <p className="font-mono text-[9px] leading-relaxed text-[#c5bcb1]">
              A landing page for a tiny plant shop. Make it feel like spring.
            </p>
          </div>
          <div className="mt-3 flex gap-2">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-md bg-[#593a2d] text-[#f19a6f]">
              <Bot size={12} />
            </span>
            <p className="font-mono text-[9px] leading-relaxed text-[#aaa196]">
              On it — I’ll start with a fresh, leafy layout.
            </p>
          </div>
          <div className="mt-4 flex items-center gap-1.5 rounded-md border border-white/[0.08] px-2 py-1.5 font-mono text-[8px] text-[#716a62]">
            Ask Hexora AI <Sparkles size={10} className="ml-auto" />
          </div>
        </div>
      </div>
    </div>

    <div className="absolute -bottom-5 -left-2 flex items-center gap-2 rounded-xl border border-[#f1e7db] bg-[#fffdf8] px-3 py-2.5 shadow-[0_12px_30px_-14px_rgba(77,47,28,0.35)] sm:-left-7">
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#f7e9dd] text-[#dc6138]">
        <Play size={13} fill="currentColor" />
      </span>
      <span>
        <span className="block text-[10px] font-semibold text-[#302821]">
          Preview is live
        </span>
        <span className="block text-[9px] text-[#8b7f74]">Changes appear as you build</span>
      </span>
      <span className="ml-1 h-1.5 w-1.5 rounded-full bg-[#7e9a6f]" />
    </div>
  </div>
);

const features = [
  {
    icon: Sparkles,
    title: "A thoughtful AI partner",
    description:
      "Describe what you have in mind. Hexora helps you shape it, write it, and keep moving.",
    label: "IDEAS → CODE",
  },
  {
    icon: FolderKanban,
    title: "Your projects, in order",
    description:
      "Keep every experiment and big idea in one calm, organized workspace.",
    label: "ONE WORKSPACE",
  },
  {
    icon: Play,
    title: "See it come to life",
    description:
      "Build and preview in the same place, so the distance between thought and making stays small.",
    label: "MAKE → PREVIEW",
  },
];

const LandingPage = () => (
  <main className="min-h-screen overflow-hidden bg-[#fbf8f2] text-[#29221e] selection:bg-[#f5c2a8] selection:text-[#33231b]">
    <header className="sticky top-0 z-30 border-b border-[#e9e1d7]/80 bg-[#fbf8f2]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-[72px] max-w-[1240px] items-center justify-between px-5 sm:px-8">
        <Brand />
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          <a className="text-[13px] text-[#766c62] transition hover:text-[#29221e]" href="#features">
            Features
          </a>
          <a className="text-[13px] text-[#766c62] transition hover:text-[#29221e]" href="#workflow">
            How it works
          </a>
          <a className="text-[13px] text-[#766c62] transition hover:text-[#29221e]" href="#why-hexora">
            Our approach
          </a>
        </nav>
        <div className="flex items-center gap-2.5">
          <Link
            to="/auth?mode=login"
            className="rounded-full px-3 py-2 text-[13px] font-medium text-[#51463e] transition hover:bg-[#f1ebe2]"
          >
            Log in
          </Link>
          <Link
            to="/auth?mode=register"
            className="group flex items-center gap-2 rounded-full bg-[#e96034] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_5px_14px_-7px_rgba(200,81,43,0.8)] transition hover:bg-[#d95029] sm:px-5 sm:text-[13px]"
          >
            Get started
            <ArrowUpRight size={14} className="transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>
      </div>
    </header>

    <section className="relative mx-auto grid max-w-[1240px] items-center gap-14 px-5 pb-24 pt-16 sm:px-8 sm:pt-20 lg:min-h-[640px] lg:grid-cols-[0.9fr_1.1fr] lg:gap-8 lg:pb-28 lg:pt-14">
      <div className="relative z-10 max-w-[530px]">
        <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#e9ddd0] bg-[#fffdf8] px-3 py-1.5 text-[10px] font-medium tracking-[0.02em] text-[#786b60] shadow-sm sm:text-[11px]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#e86a3b]" />
          A little more magic in your making
        </div>
        <h1 className="max-w-[560px] font-serif text-[clamp(3.2rem,7vw,5.7rem)] leading-[0.98] tracking-[-0.055em] text-[#2b241f]">
          Your next big idea
          <span className="mt-1 block italic text-[#e46238]">starts right here.</span>
        </h1>
        <p className="mt-6 max-w-[425px] text-[15px] leading-[1.8] text-[#756a60] sm:text-[16px]">
          A more human way to build with code. Bring your ideas, pair up with AI,
          and make something you&apos;re proud of.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to="/auth?mode=register"
            className="group inline-flex items-center gap-3 rounded-full bg-[#e96034] px-5 py-3.5 text-[13px] font-semibold text-white shadow-[0_10px_24px_-14px_rgba(200,81,43,0.9)] transition hover:-translate-y-0.5 hover:bg-[#d95029]"
          >
            Start building free
            <ArrowRight size={15} className="transition group-hover:translate-x-1" />
          </Link>
          <a
            href="#workflow"
            className="inline-flex items-center gap-2 rounded-full px-4 py-3 text-[13px] font-medium text-[#64584e] transition hover:bg-[#f1ebe2]"
          >
            <span className="grid h-7 w-7 place-items-center rounded-full border border-[#e6dcd0] bg-[#fffdf8]">
              <Play size={10} fill="currentColor" />
            </span>
            Take a look around
          </a>
        </div>
        <div className="mt-7 flex items-center gap-2 text-[11px] text-[#93877a]">
          <Check size={13} className="text-[#7f936d]" />
          Free to get started <span className="text-[#d4c9bd]">·</span> No setup maze
        </div>
      </div>

      <div className="relative px-2 pb-5 pt-4 sm:px-8 lg:px-0">
        <div className="absolute -right-20 top-0 h-56 w-56 rounded-full bg-[#f3dccd]/55 blur-3xl" />
        <EditorPreview />
      </div>

      <a
        href="#features"
        className="absolute bottom-8 left-8 hidden items-center gap-2 text-[10px] uppercase tracking-[0.17em] text-[#9a8d80] lg:flex"
      >
        Scroll a little
        <ArrowDown size={12} />
      </a>
      <div className="pointer-events-none absolute -left-48 top-20 h-[480px] w-[480px] rounded-full border border-[#f0e9df] opacity-70" />
    </section>

    <section className="border-y border-[#ece4da] bg-[#f7f2e9]" aria-label="Made for making">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-center gap-x-10 gap-y-4 px-5 py-6 text-center sm:px-8 lg:justify-between">
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#9a8c7e]">
          Your new favorite place to
        </span>
        {["Think in code", "Build with a copilot", "Keep ideas moving"].map((item) => (
          <span key={item} className="flex items-center gap-2 text-[12px] text-[#655a50]">
            <span className="h-1 w-1 rounded-full bg-[#e1764f]" />
            {item}
          </span>
        ))}
      </div>
    </section>

    <section id="features" className="mx-auto max-w-[1240px] px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-[600px] text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d86b45]">
          A workspace with room to think
        </p>
        <h2 className="mt-4 font-serif text-4xl leading-tight tracking-[-0.04em] text-[#2b241f] sm:text-5xl">
          Less wrestling with tools.
          <span className="block italic text-[#a06e50]">More making things.</span>
        </h2>
        <p className="mx-auto mt-5 max-w-[480px] text-[14px] leading-7 text-[#796e63]">
          The pieces you need to bring a thought to life, gathered in one friendly
          place.
        </p>
      </div>
      <div className="mt-14 grid gap-4 md:grid-cols-3">
        {features.map(({ icon: Icon, title, description, label }, index) => (
          <article
            key={title}
            className={`group rounded-[20px] border p-6 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-26px_rgba(67,48,34,0.3)] sm:p-7 ${
              index === 1
                ? "border-[#ead9ca] bg-[#f5eadf]"
                : "border-[#ece4da] bg-[#fffdf8]"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="grid h-11 w-11 place-items-center rounded-[13px] bg-[#f4e3d6] text-[#d9683d] transition group-hover:bg-[#e96034] group-hover:text-white">
                <Icon size={19} strokeWidth={1.8} />
              </span>
              <span className="font-mono text-[9px] tracking-[0.08em] text-[#a99b8c]">
                0{index + 1} / {label}
              </span>
            </div>
            <h3 className="mt-8 font-serif text-[25px] tracking-[-0.03em] text-[#302821]">
              {title}
            </h3>
            <p className="mt-3 max-w-[300px] text-[13px] leading-6 text-[#796e63]">
              {description}
            </p>
            <div className="mt-7 flex items-center gap-2 text-[11px] font-medium text-[#a55e42]">
              Made to work together
              <ArrowRight size={12} className="transition group-hover:translate-x-1" />
            </div>
          </article>
        ))}
      </div>
    </section>

    <section id="workflow" className="border-y border-[#ece4da] bg-[#f4eee5]">
      <div className="mx-auto grid max-w-[1240px] items-center gap-14 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="max-w-[490px]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#d86b45]">
            A softer starting point
          </p>
          <h2 className="mt-4 font-serif text-4xl leading-[1.1] tracking-[-0.04em] text-[#2b241f] sm:text-[48px]">
            Start with a thought.
            <span className="block italic text-[#a06e50]">See where it takes you.</span>
          </h2>
          <p className="mt-5 max-w-[420px] text-[14px] leading-7 text-[#796e63]">
            You don&apos;t need a perfect plan. Just open a project, tell Hexora
            what you&apos;re imagining, and shape it one small step at a time.
          </p>
          <Link
            to="/auth?mode=register"
            className="mt-7 inline-flex items-center gap-2 text-[13px] font-semibold text-[#d65e36] hover:text-[#ab4426]"
          >
            Find your flow <ArrowUpRight size={15} />
          </Link>
        </div>
        <div className="relative mx-auto w-full max-w-[520px]">
          <div className="absolute -inset-4 rounded-[28px] bg-[#e7d4c1]/50 blur-2xl" />
          <div className="relative rounded-[22px] border border-[#e9dfd3] bg-[#fffdf8] p-5 shadow-[0_26px_60px_-36px_rgba(74,48,31,0.35)] sm:p-7">
            <div className="flex items-center justify-between border-b border-[#eee7de] pb-4">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f5e5d7] text-[#d86b45]">
                  <Command size={15} />
                </span>
                <span className="text-[12px] font-semibold text-[#3d332b]">A small idea</span>
              </div>
              <span className="rounded-full bg-[#f1eee5] px-2.5 py-1 text-[9px] text-[#777467]">
                just getting started
              </span>
            </div>
            <div className="mt-5 rounded-xl bg-[#f7f2e9] p-4 sm:p-5">
              <div className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#e96034] text-white">
                  <Sparkles size={14} />
                </span>
                <p className="text-[12px] leading-6 text-[#655a50]">
                  Help me make a little corner of the internet for my weekend
                  ceramics studio.
                </p>
              </div>
            </div>
            <div className="my-4 flex items-center gap-2 text-[9px] uppercase tracking-[0.15em] text-[#a79a8d]">
              <span className="h-px flex-1 bg-[#eee7de]" />
              A first step
              <span className="h-px flex-1 bg-[#eee7de]" />
            </div>
            <div className="flex gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#ede9df] text-[#77775f]">
                <Bot size={15} />
              </span>
              <p className="text-[12px] leading-6 text-[#655a50]">
                Let&apos;s give it a warm welcome. I can set up a simple page with
                your story, a gallery, and a way to get in touch.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between rounded-lg border border-[#eee7de] px-3 py-2.5">
              <span className="text-[10px] text-[#a59a8f]">Ask for a first draft...</span>
              <span className="grid h-6 w-6 place-items-center rounded-md bg-[#e96034] text-white">
                <ArrowRight size={12} />
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="why-hexora" className="mx-auto max-w-[1240px] px-5 py-20 sm:px-8 sm:py-28">
      <div className="rounded-[26px] bg-[#d95a32] px-6 py-12 text-center text-white sm:px-12 sm:py-16">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10">
          <Braces size={19} />
        </span>
        <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#ffe0ce]">
          Your canvas is ready
        </p>
        <h2 className="mx-auto mt-3 max-w-[650px] font-serif text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">
          Make something only you could make.
        </h2>
        <p className="mx-auto mt-4 max-w-[420px] text-[13px] leading-6 text-white/75">
          Bring your curiosity. We&apos;ll bring the workspace.
        </p>
        <Link
          to="/auth?mode=register"
          className="group mt-7 inline-flex items-center gap-2 rounded-full bg-[#fff9f1] px-5 py-3 text-[12px] font-semibold text-[#a34327] transition hover:-translate-y-0.5 hover:bg-white"
        >
          Let&apos;s make it
          <ArrowRight size={14} className="transition group-hover:translate-x-1" />
        </Link>
      </div>
    </section>

    <footer className="border-t border-[#ece4da]">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-5 px-5 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <Brand />
        <p className="text-[11px] text-[#968a7e]">
          A little space to build what&apos;s next.
        </p>
        <Link
          to="/auth?mode=login"
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#74685d] transition hover:text-[#d65e36]"
        >
          Open your workspace <ArrowUpRight size={12} />
        </Link>
      </div>
    </footer>
  </main>
);

export default LandingPage;
