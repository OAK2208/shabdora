"use client";

import React from "react";
import AuthLayout from "@/components/auth/AuthLayout";
import LoginForm from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome back to Shabdora"
      subtitle="Sign in to your account to continue working on your writing projects."
    >
      <LoginForm />
    </AuthLayout>
  );
}
