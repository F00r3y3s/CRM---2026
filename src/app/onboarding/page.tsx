"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { createWorkspaceAction } from "@/actions/tenant.action";
// Using shadcn dummy imports, assuming they exist or standard HTML if missing.
// We'll use standard HTML/Tailwind for safety if full library isn't registered yet.

const schema = z.object({
  companyName: z.string().min(2, { message: "Company name must be at least 2 characters." }),
});

export default function OnboardingPage() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { companyName: "" },
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setLoading(true);
    setError(null);

    // Mock userId since we aren't wired fully to next-auth in this step yet.
    // In actual implementation, we'd pull from useSession() or pass via Server Context.
    const userId = "TEMP_MOCK_USER_ID"; 
    
    const result = await createWorkspaceAction(data, userId);

    setLoading(false);

    if (result.success) {
      window.location.href = "/dashboard";
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <div className="w-full max-w-md space-y-8 bg-white dark:bg-slate-900 p-8 rounded-xl shadow-lg border border-slate-200 dark:border-slate-800">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Welcome to AINAR
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Let's set up your workspace to get started.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-md text-sm border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label htmlFor="companyName" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
              Company Name
            </label>
            <div className="mt-1">
              <input
                {...register("companyName")}
                type="text"
                className="block w-full rounded-md border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border dark:bg-slate-800 dark:border-slate-700 dark:text-white"
                placeholder="Acme Corp"
              />
              {errors.companyName && (
                <p className="mt-1 text-sm text-red-600">{errors.companyName.message}</p>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full justify-center rounded-md border border-transparent bg-indigo-600 py-2 px-4 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:bg-indigo-400 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? "Creating..." : "Create Workspace"}
          </button>
        </form>
      </div>
    </div>
  );
}
