"use client";

import React from "react";
import { motion } from "framer-motion";
import Logo from "@/components/shared/Logo";

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background select-none">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="flex flex-col items-center gap-4"
      >
        <Logo showText={true} className="scale-110" />
        <div className="relative mt-2 h-1.5 w-28 overflow-hidden rounded-full bg-muted">
          <motion.div
            initial={{ left: "-100%" }}
            animate={{ left: "100%" }}
            transition={{
              repeat: Infinity,
              duration: 1.5,
              ease: "easeInOut",
            }}
            className="absolute top-0 bottom-0 w-1/2 rounded-full bg-primary"
          />
        </div>
      </motion.div>
    </div>
  );
}
