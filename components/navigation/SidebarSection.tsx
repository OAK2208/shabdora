import React from "react";
import SectionTitle from "@/components/shared/SectionTitle";

interface SidebarSectionProps {
  title: string;
  children: React.ReactNode;
  className?: string;
}

export default function SidebarSection({
  title,
  children,
  className = "",
}: SidebarSectionProps) {
  return (
    <div className={`flex flex-col gap-1 ${className}`}>
      <SectionTitle>{title}</SectionTitle>
      <div className="flex flex-col gap-[2px]">{children}</div>
    </div>
  );
}
