import { registerAction } from "../actions";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-white tracking-tight">Create your account</h2>
        <p className="text-slate-400 text-sm">Start your AINAR workspace — free, no credit card required.</p>
      </div>

      <form action={registerAction} className="space-y-5">
        <div className="space-y-2">
          <label htmlFor="name" className="block text-sm font-medium text-slate-300">
            Full name
          </label>
          <input
            id="name"
            name="name"
            type="text"
            placeholder="Ahmed Al-Rashidi"
            required
            className="w-full h-11 rounded-lg border border-slate-700 bg-slate-800/60 px-4 text-sm text-white placeholder-slate-500 shadow-sm transition-all duration-150
              focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950 focus:border-indigo-500
              hover:border-slate-600"
          />
        </div>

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
          <label htmlFor="password" className="block text-sm font-medium text-slate-300">
            Password
          </label>
          <input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            placeholder="At least 8 characters"
            className="w-full h-11 rounded-lg border border-slate-700 bg-slate-800/60 px-4 text-sm text-white placeholder-slate-500 shadow-sm transition-all duration-150
              focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950 focus:border-indigo-500
              hover:border-slate-600"
          />
          <p className="text-xs text-slate-500">Minimum 8 characters.</p>
        </div>

        <button
          type="submit"
          className="w-full h-11 rounded-lg bg-indigo-600 text-white text-sm font-semibold shadow-lg shadow-indigo-500/25 transition-all duration-150
            hover:bg-indigo-500 active:scale-[0.98]
            focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-slate-950"
        >
          Create Account
        </button>

        <p className="text-xs text-slate-500 text-center">
          By creating an account, you agree to our{" "}
          <span className="text-indigo-400 hover:text-indigo-300 cursor-pointer">Terms of Service</span>
          {" "}and{" "}
          <span className="text-indigo-400 hover:text-indigo-300 cursor-pointer">Privacy Policy</span>.
        </p>
      </form>

      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-800" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-slate-950 px-3 text-slate-500">Already have an account?</span>
        </div>
      </div>

      <div className="text-center">
        <Link
          href="/login"
          className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors focus:outline-none focus:underline"
        >
          Sign in instead →
        </Link>
      </div>
    </div>
  );
}
