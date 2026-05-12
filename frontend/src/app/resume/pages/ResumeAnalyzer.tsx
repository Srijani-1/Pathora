import React, { useState } from "react";
import { 
  Upload, BrainCircuit, Loader2, Sparkles, 
  CheckCircle2, AlertTriangle, Search, Zap, ChevronRight 
} from "lucide-react";

interface AnalysisData {
  score: number;
  summary: string;
  strengths: string[];
  improvements: string[];
  missing_keywords: string[];
}

export default function ResumeAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [data, setData] = useState<AnalysisData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFullAnalysis = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    
    try {
      const formData = new FormData();
      formData.append("file", file);

      // We hit your EXACT python route: /ai/analyze-resume
      const res = await fetch("http://127.0.0.1:8000/ai/analyze-resume", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Server error. Check if your Python backend is running.");
      
      const result = await res.json();
      console.log("AI Results Received:", result);
      setData(result);
    } 
      catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#09090B] text-slate-900 dark:text-white p-6 md:p-12 font-sans">
      <div className="max-w-5xl mx-auto">
        
        {/* HEADER */}
        <div className="flex items-center gap-3 mb-10">
          <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-600/20">
            <Zap className="text-white fill-white" size={24} />
          </div>
          <h1 className="text-2xl font-black uppercase tracking-tight">AI<span className="text-indigo-600">Audit</span></h1>
        </div>

        {!data ? (
          /* --- UPLOAD BOX --- */
          <div className="max-w-md mx-auto bg-white dark:bg-[#121217] p-8 rounded-[32px] border dark:border-white/5 shadow-2xl">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold">Resume Scan</h2>
              <p className="text-sm text-slate-500 mt-2">Get instant feedback from our AI expert.</p>
            </div>

            <div className="relative group border-2 border-dashed border-slate-200 dark:border-white/10 rounded-2xl p-10 hover:border-indigo-500 transition-all text-center bg-slate-50/50 dark:bg-white/5">
              <input 
                type="file" 
                accept=".pdf,.txt"
                onChange={(e) => setFile(e.target.files?.[0] || null)} 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
              />
              <Upload className="mx-auto text-slate-400 group-hover:text-indigo-500 mb-2 transition-colors" size={40} />
              <p className="text-sm font-bold truncate">{file ? file.name : "Select Resume (PDF)"}</p>
            </div>

            {error && <p className="text-red-500 text-xs text-center mt-4 font-bold">{error}</p>}

            <button 
              onClick={handleFullAnalysis} 
              disabled={!file || loading} 
              className="w-full mt-6 py-4 rounded-2xl font-black uppercase text-[10px] tracking-widest bg-indigo-600 text-white flex items-center justify-center gap-2 shadow-xl shadow-indigo-600/30 hover:bg-indigo-700 transition-all disabled:opacity-50"
            >
              {loading ? <Loader2 className="animate-spin" size={18}/> : "Analyze Now"}
            </button>
          </div>
        ) : (
          /* --- THE SCORECARD RESULTS --- */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-6 duration-700">
            
            {/* SCORE COLUMN */}
            <div className="space-y-6">
              <div className="bg-white dark:bg-[#121217] p-8 rounded-[32px] border dark:border-white/5 shadow-xl text-center">
                <h3 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-6">Match Score</h3>
                <div className="relative flex items-center justify-center mb-4">
                  <svg className="w-40 h-40 -rotate-90">
                    <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100 dark:text-white/5" />
                    <circle cx="80" cy="80" r="70" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={440} strokeDashoffset={440 - (440 * data.score) / 100} className="text-indigo-600 transition-all duration-1000" strokeLinecap="round" />
                  </svg>
                  <span className="absolute text-5xl font-black tracking-tighter">{data.score}</span>
                </div>
                <div className="inline-block px-4 py-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 rounded-full text-[10px] font-black uppercase">
                  {data.score > 75 ? "Excellent Match" : "Needs Optimization"}
                </div>
              </div>

              {/* Reset Button */}
              <button 
                onClick={() => {setData(null); setFile(null);}}
                className="w-full py-4 border-2 border-slate-200 dark:border-white/5 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:bg-slate-50 transition-all"
              >
                Scan Another Resume
              </button>
            </div>

            {/* FEEDBACK COLUMN */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Summary */}
              <div className="bg-indigo-600 p-8 rounded-[32px] text-white shadow-xl shadow-indigo-600/20 relative overflow-hidden">
                <Sparkles className="absolute right-[-10px] top-[-10px] opacity-20" size={100} />
                <h3 className="text-[10px] font-black uppercase tracking-widest opacity-70 mb-2">AI Summary</h3>
                <p className="text-lg font-medium leading-relaxed italic relative z-10">"{data.summary}"</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Strengths */}
                <div className="bg-white dark:bg-[#121217] p-8 rounded-[32px] border dark:border-white/5">
                  <h3 className="text-emerald-500 text-[11px] font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                    <CheckCircle2 size={16}/> Strengths
                  </h3>
                  <ul className="space-y-4">
                    {data.strengths.map((s, i) => (
                      <li key={i} className="flex gap-3 text-sm text-slate-600 dark:text-slate-400">
                        <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" /> {s}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Improvements (Lacking Stuff) */}
                <div className="bg-white dark:bg-[#121217] p-8 rounded-[32px] border dark:border-white/5">
                  <h3 className="text-amber-500 text-[11px] font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                    <AlertTriangle size={16}/> Lacking / Improvements
                  </h3>
                  <ul className="space-y-4">
                    {data.improvements.map((imp, i) => (
                      <li key={i} className="flex gap-3 text-sm text-slate-600 dark:text-slate-400">
                        <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 shrink-0" /> {imp}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Keywords */}
              <div className="bg-white dark:bg-[#121217] p-8 rounded-[32px] border dark:border-white/5">
                <h3 className="text-slate-400 text-[11px] font-black uppercase tracking-widest mb-6 flex items-center gap-2">
                  <Search size={16}/> Missing Keywords
                </h3>
                <div className="flex flex-wrap gap-2">
                  {data.missing_keywords.map((kw, i) => (
                    <span key={i} className="px-3 py-1.5 bg-red-50 dark:bg-red-500/5 text-red-600 dark:text-red-400 text-[11px] font-bold rounded-lg border border-red-100 dark:border-red-900/20">
                      + {kw}
                    </span>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}