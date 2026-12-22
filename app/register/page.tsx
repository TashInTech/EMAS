import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { safeRedirectPath } from "@/lib/auth/safe-redirect";

export const instant = false;

export const metadata: Metadata = { title: "Create an account" };

type PageProps = { searchParams: Promise<{ next?: string }> };

export default async function RegisterPage({ searchParams }: PageProps) {
  const { next } = await searchParams;
  return <main className="auth-page"><AuthForm mode="register" nextPath={safeRedirectPath(next)} /></main>;
}
