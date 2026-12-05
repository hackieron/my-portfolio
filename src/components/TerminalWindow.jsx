import { useEffect, useRef, useState } from "react";

const SECTIONS = ["about", "skills", "projects", "experience", "contact"];

const BOOT_SCRIPT = [
  { cmd: "whoami", out: [{ kind: "name", text: "Kier Russel Albania" }] },
  { cmd: "role", out: [{ kind: "value", text: "Full Stack Developer" }] },
  { cmd: "location", out: [{ kind: "value", text: "Philippines" }] },
  { cmd: "status", out: [{ kind: "available", text: "● Open to opportunities" }] },
];

const HELP = [
  "Available commands:",
  "  skills      jump to my tech stack",
  "  projects    see what I've built",
  "  experience  where I've worked",
  "  contact     send me a message",
  "  github      open my GitHub",
  "  ls          list sections",
  "  clear       clear the screen",
];

const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function scrollToSection(id) {
  document
    .getElementById(id)
    ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

function runCommand(raw) {
  const input = raw.trim();
  const [cmd, ...args] = input.split(/\s+/);
  const name = cmd?.toLowerCase();

  if (!name) return [];
  if (name === "help") return HELP.map((text) => ({ kind: "out", text }));
  if (name === "clear") return "clear";
  if (name === "ls") return [{ kind: "out", text: SECTIONS.join("  ") }];
  if (name === "whoami") return BOOT_SCRIPT[0].out;
  if (name === "echo") return [{ kind: "out", text: args.join(" ") }];
  if (name === "date") return [{ kind: "out", text: new Date().toString() }];

  if (name === "github") {
    window.open("https://github.com/hackieron", "_blank", "noopener");
    return [{ kind: "out", text: "Opening github.com/hackieron…" }];
  }

  if (name === "sudo" && args.join(" ") === "hire-me") {
    setTimeout(() => scrollToSection("contact"), 400);
    return [{ kind: "available", text: "Permission granted. Taking you to the contact form…" }];
  }

  const section = name === "cd" ? args[0]?.toLowerCase() : name;
  if (SECTIONS.includes(section)) {
    setTimeout(() => scrollToSection(section), 250);
    return [{ kind: "out", text: `Opening ${section}…` }];
  }

  return [{ kind: "error", text: `command not found: ${cmd}. Type "help" to see what works.` }];
}

function Line({ line }) {
  if (line.kind === "cmd") {
    return (
      <p>
        <span className="mint">$</span> {line.text}
        {line.typing && <span className="caret" aria-hidden="true" />}
      </p>
    );
  }
  if (line.kind === "name") return <h1>{line.text}</h1>;
  const className = {
    value: "terminal-value",
    available: "terminal-value available",
    error: "terminal-error",
  }[line.kind];
  return <p className={className}>{line.text}</p>;
}

function TerminalWindow() {
  // With reduced motion, skip the typing and show the finished boot output.
  const [skipBoot] = useState(prefersReducedMotion);
  const [lines, setLines] = useState(() =>
    skipBoot ? BOOT_SCRIPT.flatMap(({ cmd, out }) => [{ kind: "cmd", text: cmd }, ...out]) : []
  );
  const [booted, setBooted] = useState(skipBoot);
  const [input, setInput] = useState("");
  const history = useRef([]);
  const historyIndex = useRef(-1);
  const bodyRef = useRef(null);
  const inputRef = useRef(null);

  // Boot sequence: type each command, then print its output.
  useEffect(() => {
    if (skipBoot) return;
    let cancelled = false;

    (async () => {
      await sleep(500);
      for (const { cmd, out } of BOOT_SCRIPT) {
        for (let i = 1; i <= cmd.length; i++) {
          if (cancelled) return;
          const text = cmd.slice(0, i);
          setLines((prev) => {
            const last = prev[prev.length - 1];
            const rest = last?.typing ? prev.slice(0, -1) : prev;
            return [...rest, { kind: "cmd", text, typing: true }];
          });
          await sleep(55 + Math.random() * 60);
        }
        await sleep(220);
        if (cancelled) return;
        setLines((prev) => [...prev.slice(0, -1), { kind: "cmd", text: cmd }, ...out]);
        await sleep(260);
      }
      if (!cancelled) setBooted(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [skipBoot]);

  useEffect(() => {
    const body = bodyRef.current;
    if (body) body.scrollTop = body.scrollHeight;
  }, [lines, booted]);

  const execute = (value) => {
    const result = runCommand(value);
    if (value.trim()) history.current.push(value);
    historyIndex.current = -1;
    if (result === "clear") {
      setLines([]);
    } else {
      setLines((prev) => [...prev, { kind: "cmd", text: value }, ...result]);
    }
    setInput("");
  };

  const handleKeyDown = (e) => {
    const past = history.current;
    if (e.key === "Enter") {
      execute(input);
    } else if (e.key === "ArrowUp" && past.length) {
      e.preventDefault();
      const idx = historyIndex.current === -1 ? past.length - 1 : Math.max(0, historyIndex.current - 1);
      historyIndex.current = idx;
      setInput(past[idx]);
    } else if (e.key === "ArrowDown" && historyIndex.current !== -1) {
      e.preventDefault();
      const idx = historyIndex.current + 1;
      historyIndex.current = idx >= past.length ? -1 : idx;
      setInput(idx >= past.length ? "" : past[idx]);
    } else if (e.key === "Tab" && input) {
      const match = ["help", "clear", "github", "ls", ...SECTIONS].find((c) =>
        c.startsWith(input.toLowerCase())
      );
      if (match) {
        e.preventDefault();
        setInput(match);
      }
    }
  };

  return (
    <div className="terminal-window">
      <div className="window-header">
        <div className="window-dots">
          <span></span>
          <span></span>
          <span></span>
        </div>

        <span>kier@portfolio: ~</span>
      </div>

      <div
        className="terminal-content"
        ref={bodyRef}
        onClick={() => booted && inputRef.current?.focus({ preventScroll: true })}
      >
        {lines.map((line, i) => (
          <Line key={i} line={line} />
        ))}

        {booted && (
          <label className="terminal-prompt">
            <span className="mint">$</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder='type "help"'
              aria-label="Terminal command"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
            />
          </label>
        )}
      </div>

      {booted && (
        <div className="terminal-chips">
          {["help", "projects", "sudo hire-me"].map((cmd) => (
            <button key={cmd} type="button" onClick={() => execute(cmd)}>
              {cmd}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default TerminalWindow;
