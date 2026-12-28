import { motion } from "framer-motion";
import { useEffect, useState } from "react";

export default function Splash() {
  const [done, setDone] = useState(
    () => typeof sessionStorage !== "undefined" && sessionStorage.getItem("mfx-splash") === "1"
  );

  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => {
      sessionStorage.setItem("mfx-splash", "1");
      setDone(true);
    }, 1900);
    return () => clearTimeout(t);
  }, [done]);

  if (done) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-bg"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, ease: "easeInOut" }}
    >
      <div className="relative overflow-hidden">
        <div className="aurora-blob left-1/2 top-1/2 h-[40vh] w-[60vw] -translate-x-1/2 -translate-y-1/2 bg-aur-violet/25" />
        <div className="aurora-blob right-0 top-0 h-[30vh] w-[30vw] bg-aur-cyan/15" />
        <div className="aurora-blob bottom-0 left-0 h-[30vh] w-[30vw] bg-aur-pink/15" />

        <div className="relative flex flex-col items-center gap-5">
          <div className="flex overflow-hidden">
            {"MANYFLIX".split("").map((ch, i) => (
              <motion.span
                key={i}
                initial={{ y: "110%", opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.12 + i * 0.055, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="font-display text-4xl font-extrabold tracking-[0.18em] aurora-text sm:text-6xl"
              >
                {ch}
              </motion.span>
            ))}
          </div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8, duration: 0.5 }}
            className="eyebrow !tracking-[0.5em]"
          >
            The classic cinema universe
          </motion.p>
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.85, duration: 0.9, ease: "easeInOut" }}
            className="h-px w-44 origin-left bg-gradient-to-r from-aur-violet via-aur-cyan to-aur-pink"
          />
        </div>
      </div>
    </motion.div>
  );
}
