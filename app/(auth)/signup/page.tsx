"use client";

import React from "react";
import AuthLayout from "@/components/auth/AuthLayout";
import SignupForm from "@/components/auth/SignupForm";

export default function SignupPage() {
  return (
    <AuthLayout
      title="Create your Shabdora account"
      subtitle="Get started with a premium, focused environment for all your writing needs."
    >
      <SignupForm />
    </AuthLayout>
  );
}
