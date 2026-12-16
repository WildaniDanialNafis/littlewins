"use client";

import { useCallback, useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";

import { useAuth } from "@/components/auth/auth-provider";
import { getSafeRedirect, validateLoginForm } from "../utils";

export function useLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, user, hydrated } = useAuth();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(() => typeof window === "undefined" ? true : navigator.onLine);

  const busy = submitting || !hydrated;

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (!hydrated || !user) return;
    router.replace(getSafeRedirect(searchParams.get("next"), user.role));
  }, [hydrated, router, searchParams, user]);

  const clearFeedback = useCallback(() => {
    setError(null);
    setInfo(null);
  }, []);

  const submit = useCallback(async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    clearFeedback();

    const validation = validateLoginForm({ username, password });
    if (validation.error || !validation.username) {
      setError(validation.error);
      return;
    }

    setSubmitting(true);
    try {
      const loggedInUser = await login(validation.username, password, remember);
      router.replace(getSafeRedirect(searchParams.get("next"), loggedInUser.role));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal. Silakan coba lagi.");
    } finally {
      setSubmitting(false);
    }
  }, [busy, clearFeedback, login, password, remember, router, searchParams, username]);

  return {
    user,
    username,
    password,
    remember,
    showPassword,
    submitting,
    busy,
    error,
    info,
    isOnline,
    requestedPath: searchParams.get("next"),
    returnLabel: searchParams.get("next")
      ? searchParams.get("next")!.replace(/^\//, "").replaceAll("/", " · ").replaceAll("-", " ")
      : null,
    updateUsername: (value: string) => { setUsername(value); clearFeedback(); },
    updatePassword: (value: string) => { setPassword(value); clearFeedback(); },
    toggleRemember: (value: boolean) => { setRemember(value); clearFeedback(); },
    togglePassword: () => setShowPassword((value) => !value),
    submit,
    showForgotPasswordMessage: () => setInfo("Pemulihan password belum diaktifkan pada versi ini."),
  };
}
