"use client";

import React from "react";

export default function QuickActions() {
  React.useEffect(() => {
    const h3Elements = document.querySelectorAll("h3");
    
    h3Elements.forEach((h3) => {
      const text = h3.textContent || "";
      if (
        text.includes("Quick Actions") || 
        text.includes("choose a quick template") || 
        text.includes("Or choose a quick template")
      ) {
        const parent = h3.closest(".space-y-4") || h3.closest(".space-y-6");
        if (parent) {
          (parent as HTMLElement).style.display = "none";
        }
      }
    });
  }, []);

  return null;
}
