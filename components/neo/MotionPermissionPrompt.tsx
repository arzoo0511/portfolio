"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sparkles, X } from "lucide-react";
import { useDeviceTilt } from "./useDeviceTilt";

const STORAGE_KEY = "tilt-prompt-seen";

/**
 * MotionPermissionPrompt — a small, dismissible, one-time pill shown only
 * on touch devices that need an explicit gesture to unlock motion sensors
 * (iOS Safari). Declining or dismissing just means the site keeps working
 * via its existing touch-drag fallback — nothing breaks either way.
 */
export default function MotionPermissionPrompt() {
  const { permission, requestPermission } = useDeviceTilt();
  const [isTouch, setIsTouch] = useState(false);
  const [seen, setSeen] = useState(true);

  useEffect(() => {
    setIsTouch(window.matchMedia("(hover: none) and (pointer: coarse)").matches);
    setSeen(!!localStorage.getItem(STORAGE_KEY));
  }, []);

  const dismiss = () => {
    setSeen(true);
    localStorage.setItem(STORAGE_KEY, "1");
  };

  const enable = async () => {
    await requestPermission();
    dismiss();
  };

  const show = isTouch && permission === "prompt" && !seen;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 30 }}
          transition={{ delay: 1.4, duration: 0.5, ease: "easeOut" }}
          className="glass fixed bottom-5 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-3 rounded-full px-5 py-3 shadow-2xl"
        >
          <Sparkles className="h-4 w-4 shrink-0 text-gold" />
          <button
            onClick={enable}
            data-cursor=""
            className="font-mono text-[11px] uppercase tracking-[0.15em] text-white/85"
          >
            Enable tilt effects
          </button>
          <button
            onClick={dismiss}
            aria-label="Dismiss"
            className="text-white/40 transition-colors hover:text-white/70"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
