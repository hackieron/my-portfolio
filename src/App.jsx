import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

import NavBar from "./components/NavBar";
import Hero from "./components/Hero";
import SystemInfo from "./components/SystemInfo";
import Experience from "./components/Experience";
import Contact from "./components/Contact";
import Projects from "./components/Projects";

import "./App.css";

// Sections open like a window: a slight scale-up from the top edge.
const fadeUp = {
  hidden: { opacity: 0, y: 24, scale: 0.97 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const fadeIn = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { duration: 0.8, ease: "easeOut" } },
};

function AnimatedSection({ children, variants = fadeUp }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.15 }}
      variants={variants}
      style={{ transformOrigin: "top center" }}
    >
      {children}
    </motion.div>
  );
}

// A dot grid that is only visible around the pointer.
function CursorGrid() {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(pointer: fine)").matches) return;
    let frame = 0;
    const onMove = (e) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        el.style.setProperty("--mx", `${e.clientX}px`);
        el.style.setProperty("--my", `${e.clientY}px`);
      });
    };
    window.addEventListener("pointermove", onMove);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <div className="cursor-grid" ref={ref} aria-hidden="true" />;
}

function App() {
  return (
    <div className="desktop">
      <CursorGrid />
      <NavBar />

      <main>
        <AnimatedSection variants={fadeIn}>
          <Hero />
        </AnimatedSection>

        <AnimatedSection>
          <SystemInfo />
        </AnimatedSection>

        <AnimatedSection>
          <Projects />
        </AnimatedSection>

        <AnimatedSection>
          <Experience />
        </AnimatedSection>

        <AnimatedSection>
          <Contact />
        </AnimatedSection>
      </main>
    </div>
  );
}

export default App;