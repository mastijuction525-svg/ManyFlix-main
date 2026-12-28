import { AnimatePresence, motion } from "framer-motion";
import { useToast } from "../lib/hooks";

export default function ToastHost() {
  const toast = useToast();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[90] flex justify-center md:bottom-10">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="glass-strong rounded-full px-5 py-2.5 font-mono2 text-[11px] uppercase tracking-[0.18em] text-ink shadow-2xl"
          >
            {toast.text}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
