"use client";

import { useActionState } from "react";
import Image from "next/image";
import { login, type LoginState } from "./actions";
import { Lock, Mail } from "lucide-react";

const initial: LoginState = {};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(login, initial);

  return (
    <div className="flex min-h-screen items-center justify-center bg-surface-base p-6">
      <div className="neu-raised w-full max-w-md rounded-2xl p-6 sm:p-8">
        <div className="mb-8 flex flex-col items-center text-center">
          <Image
            src="/logo.png"
            alt="StockPilot logo"
            width={64}
            height={64}
            className="neu-raised mb-4 h-16 w-16 rounded-2xl object-cover"
          />
          <h1 className="text-[22px] font-semibold tracking-[-0.01em] text-on-surface">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-on-surface-variant">
            Sign in to your StockPilot workspace
          </p>
        </div>

        <form action={formAction} className="flex flex-col gap-5">
          <label className="flex flex-col gap-2">
            <span className="label-caps text-on-surface-variant">Email</span>
            <div className="neu-inset flex h-12 items-center gap-3 rounded-lg px-4">
              <Mail className="h-4 w-4 text-on-surface-variant" />
              <input
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@store.com"
                className="w-full bg-transparent text-sm text-on-surface outline-none placeholder:text-on-surface-variant"
              />
            </div>
          </label>

          <label className="flex flex-col gap-2">
            <span className="label-caps text-on-surface-variant">Password</span>
            <div className="neu-inset flex h-12 items-center gap-3 rounded-lg px-4">
              <Lock className="h-4 w-4 text-on-surface-variant" />
              <input
                name="password"
                type="password"
                required
                autoComplete="current-password"
                placeholder="••••••••"
                className="w-full bg-transparent text-sm text-on-surface outline-none placeholder:text-on-surface-variant"
              />
            </div>
          </label>

          {state.error ? (
            <p className="neu-inset rounded-lg px-4 py-2 text-sm font-medium text-danger">
              {state.error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={pending}
            className="neu-btn-primary mt-2 h-12 rounded-lg text-sm font-bold disabled:opacity-60"
          >
            {pending ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-on-surface-variant">
          Demo · pius@gmail.com / 12345678 · jamal@gmail.com / 12345678
        </p>
      </div>
    </div>
  );
}
