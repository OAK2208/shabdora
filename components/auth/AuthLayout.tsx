"use client";

import React from "react";
import Logo from "@/components/shared/Logo";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { motion } from "framer-motion";

interface AuthLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle: string;
}

export default function AuthLayout({ children, title, subtitle }: AuthLayoutProps) {
  return (
    <div className="min-h-screen w-full flex flex-col justify-between bg-background text-foreground font-sans relative overflow-hidden">
      {/* Theme toggle positioner */}
      <div className="absolute top-4 right-4 z-10">
        <ThemeToggle />
      </div>

      {/* Main card box */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="w-full max-w-[420px] space-y-6"
        >
          {/* Logo and Headings */}
          <div className="flex flex-col items-center text-center space-y-2 select-none">
            <Logo showText={true} className="scale-105" />
            <div className="space-y-1 pt-2">
              <h2 className="text-xl font-extrabold tracking-tight font-heading text-foreground">
                {title}
              </h2>
              <p className="text-xs text-muted-foreground max-w-[320px]">
                {subtitle}
              </p>
            </div>
          </div>

          {/* Form wrapper */}
          <div className="rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-[0_4px_12px_rgba(0,0,0,0.015)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.2)]">
            {children}
          </div>
        </motion.div>
      </div>

      {/* Basic semantic footer */}
      <footer className="py-6 text-center text-[10px] text-muted-foreground border-t border-border/40 select-none">
        <p>© {new Date().getFullYear()} Shabdora. All rights reserved.</p>
      </footer>
    </div>
  );
}
