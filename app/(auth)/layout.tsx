"use client";

import React from "react";
import { RequireGuest } from "@/features/auth/auth-guards";

export default function AuthLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RequireGuest>{children}</RequireGuest>;
}
