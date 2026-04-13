"use client";

import { useActionState } from "react";
import { loginAction } from "../actions";
import Link from "next/link";

export default function LoginPage() {
  const [state, formAction] = useActionState(loginAction, { error: null });

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-white tracking-tight">Welcome back</h2>
        <p className="text-slate-400 text-sm">Sign in to your AINAR workspace.</p>
      </div>

      <form action={formAction} className="space-y-5">
        <div className="space-y-2">
          <label htmlFor="email" className="block text-sm font-medium text-slate-300">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            placeholder="you@company.com"
            required
            className="w-full h-11 rounded-lg border border-slate-700 bg-slate-800/60 px-4 text-sm text-white placeholder-slate-500 shadow-sm transition-all duration-150
              focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950 focus:border-indigo-500
              hover:border-slate-600"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label htmlFor="password" className="block text-sm font-medium text-slate-300">
              Password
            </label>
            <button type="button" className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors focus:outline-none focus:underline">
              Forgot password?
            </button>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            required
            className="w-full h-11 rounded-lg border border-slate-700 bg-slate-800/60 px-4 text-sm text-white placeholder-slate-500 shadow-sm transition-all duration-150
              focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950 focus:border-indigo-500
              hover:border-slate-600"
          />
        </div>

        {state.error && (
          <div className="text-sm font-medium text-red-500">
            {state.error}
          </div>
        )}

        <button
          type="submit"
          className="w-full h-11 rounded-lg bg-indigo-600 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition-all duration-150
            hover:bg-indigo-500 active:scale-[0.98]
            focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950"
        >
          Sign In
        </button>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-800" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-slate-950 px-3 text-slate-500">Don&apos;t have an account?</span>
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/register"
          className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors focus:outline-none focus:underline"
        >
          Create a free account →
        </Link>
      </div>
    </div>
  );
}
