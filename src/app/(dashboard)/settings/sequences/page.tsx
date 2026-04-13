import { getSequencesAction } from "@/app/actions/sequences";
import { Plus, Settings, Play, Square } from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

export default async function SequencesListPage() {
  const result = await getSequencesAction();
  const sequences = result.success ? result.data : [];

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Settings className="w-6 h-6 text-indigo-400" />
            Automated Sequences
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Build and manage event-driven outbound email campaigns.
          </p>
        </div>
        
        <Link 
          href="/settings/sequences/new"
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" />
          Create Sequence
        </Link>
      </div>

      {sequences.length === 0 ? (
        <div className="border border-dashed border-slate-700 bg-slate-800/20 rounded-xl p-12 text-center flex flex-col items-center">
          <Settings className="w-12 h-12 text-slate-600 mb-4" />
          <h3 className="text-lg font-semibold text-white">No sequences found</h3>
          <p className="text-slate-400 text-sm mt-1 mb-6 max-w-sm">
            Create your first automated email drip sequence to start engaging contacts consistently.
          </p>
          <Link 
            href="/settings/sequences/new"
            className="bg-slate-800 hover:bg-slate-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors border border-slate-700"
          >
            Get Started
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {sequences.map((seq: any) => (
            <Link 
              key={seq.id} 
              href={`/settings/sequences/${seq.id}`}
              className="group block"
            >
              <div className="bg-slate-800 border border-slate-700 rounded-xl p-5 hover:border-indigo-500/50 transition-colors shadow-sm h-full flex flex-col">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold text-slate-200 group-hover:text-indigo-400 transition-colors">
                    {seq.name}
                  </h3>
                  {seq.isActive ? (
                    <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                      <Play className="w-3 h-3" /> Active
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[10px] uppercase tracking-wider font-bold text-slate-400 bg-slate-700 rounded-full px-2 py-0.5">
                      <Square className="w-3 h-3" /> Paused
                    </span>
                  )}
                </div>
                
                <p className="text-sm text-slate-400 mb-6 line-clamp-2 min-h-[40px]">
                  {seq.description || "No description provided."}
                </p>
                
                <div className="mt-auto pt-4 border-t border-slate-700/50 flex justify-between items-center text-xs text-slate-500">
                  <span>Updated {formatDistanceToNow(new Date(seq.updatedAt), { addSuffix: true })}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
