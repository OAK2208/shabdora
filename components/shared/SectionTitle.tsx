import React from "react";

interface SectionTitleProps {
  children: React.ReactNode;
  className?: string;
}

export default function SectionTitle({ children, className = "" }: SectionTitleProps) {
  return (
    <h3
      className={`text-[10px] font-bold tracking-wider text-muted-foreground/80 uppercase select-none px-2.5 py-1.5 ${className}`}
    >
      {children}
    </h3>
  );
}
