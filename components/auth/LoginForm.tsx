"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/features/auth/auth-hooks";
import { loginSchema } from "@/features/auth/auth-utils";
import OAuthButtons from "./OAuthButtons";
import { Eye, EyeOff, Mail, Lock, AlertCircle, Check } from "lucide-react";

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const typeParam = searchParams?.get("type");

  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(
    typeParam === "recovery"
      ? "Password recovery link verified. Please log in or update your credentials."
      : null
  );

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    mode: "onChange",
  });

  const onSubmit = async (values: LoginFormValues) => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const { error } = await login(values.email, values.password);

    if (error) {
      const message = error.message || "";
      if (message.includes("Invalid login credentials") || message.includes("invalid_credentials")) {
        setErrorMsg("Incorrect email or password. Please try again.");
      } else if (message.includes("Email not confirmed")) {
        setErrorMsg("Please verify your email address before logging in.");
      } else if (message.includes("Network request failed") || message.includes("fetch")) {
        setErrorMsg("Network failure. Please check your internet connection.");
      } else {
        setErrorMsg(error.message || "An unexpected error occurred. Please try again.");
      }
    } else {
      router.push("/");
    }
  };

  return (
    <div className="space-y-4">
      {errorMsg && (
        <div className="rounded-xl border border-destructive/20 bg-destructive/5 p-3.5 flex items-start gap-2.5 text-xs font-bold text-destructive">
          <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
          <span className="leading-normal">{errorMsg}</span>
        </div>
      )}

      {successMsg && (
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 flex items-start gap-2.5 text-xs font-bold text-primary">
          <Check className="h-4 w-4 shrink-0 mt-0.5" />
          <span className="leading-normal">{successMsg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Email */}
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-xs font-bold text-foreground">
            Email address
          </label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              id="email"
              type="email"
              placeholder="name@example.com"
              {...register("email")}
              disabled={isSubmitting}
              className={`w-full rounded-xl border bg-background pl-10 pr-4.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:border-primary transition-all shadow-[0_1px_2px_rgba(0,0,0,0.01)] ${
                errors.email
                  ? "border-destructive/40 focus:ring-destructive/30 focus:border-destructive"
                  : "border-border focus:ring-primary/45"
              }`}
            />
          </div>
          {errors.email && (
            <p className="text-[11px] font-bold text-destructive">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="text-xs font-bold text-foreground">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-primary hover:underline focus:outline-none focus:ring-1 focus:ring-primary/45 rounded px-1"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              {...register("password")}
              disabled={isSubmitting}
              className={`w-full rounded-xl border bg-background pl-10 pr-10 py-2.5 text-sm text-foreground focus:outline-none focus:ring-1 focus:border-primary transition-all shadow-[0_1px_2px_rgba(0,0,0,0.01)] ${
                errors.password
                  ? "border-destructive/40 focus:ring-destructive/30 focus:border-destructive"
                  : "border-border focus:ring-primary/45"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              disabled={isSubmitting}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer focus:outline-none focus:ring-1 focus:ring-primary/45 rounded p-0.5"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </button>
          </div>
          {errors.password && (
            <p className="text-[11px] font-bold text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground py-2.5 text-sm font-semibold transition-all duration-150 hover:bg-primary/95 hover:shadow-[0_2px_8px_rgba(47,143,131,0.15)] focus:outline-none focus:ring-2 focus:ring-ring cursor-pointer shadow-[0_1px_2px_rgba(0,0,0,0.02)] disabled:opacity-50 disabled:cursor-not-allowed h-10 mt-6"
        >
          {isSubmitting ? (
            <svg
              className="animate-spin h-4.5 w-4.5 text-primary-foreground"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          ) : (
            <span>Log In</span>
          )}
        </button>
      </form>

      <OAuthButtons />

      <p className="text-center text-xs text-muted-foreground select-none pt-2">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-primary hover:underline focus:outline-none focus:ring-1 focus:ring-primary/45 rounded px-1">
          Sign Up
        </Link>
      </p>
    </div>
  );
}
