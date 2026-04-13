import React, { useState, useEffect } from "react";
import { 
  Plus, 
  Layout, 
  FileText, 
  Edit3, 
  Trash2, 
  Clock, 
  Upload, 
  Search, 
  Loader2,
  AlertCircle,
  X,
  FileUp,
  ChevronRight
} from "lucide-react";

interface ResumeDashboardProps {
  onCreate: () => void;
  onEdit: () => void;
}

export default function ResumeDashboard({ onCreate, onEdit }: ResumeDashboardProps) {
  const [resumes, setResumes] = useState<any[]>([]);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  
  // Custom Modal State
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [resumeToDelete, setResumeToDelete] = useState<any>(null);

  // Load resumes from local storage
  useEffect(() => {
    const loadResumes = () => {
      const stored = localStorage.getItem("resume_dashboard");
      if (stored) {
        setResumes(JSON.parse(stored));
      }
    };
    loadResumes();
    window.addEventListener("storage", loadResumes);
    return () => window.removeEventListener("storage", loadResumes);
  }, []);

  const handleCreateNew = () => {
    localStorage.removeItem("editing_resume_id");
    onCreate();
  };

  const handleEdit = (id: string) => {
    localStorage.setItem("editing_resume_id", id);
    onEdit();
  };

  // Open Custom Modal
  const triggerDeleteModal = (resume: any) => {
    setResumeToDelete(resume);
    setShowDeleteModal(true);
  };

  // Execute actual deletion
  const executeDelete = () => {
    if (!resumeToDelete) return;

    const updated = resumes.filter((r) => r.id !== resumeToDelete.id);
    setResumes(updated);
    localStorage.setItem("resume_dashboard", JSON.stringify(updated));
    
    if (localStorage.getItem("editing_resume_id") === resumeToDelete.id) {
      localStorage.removeItem("editing_resume_id");
    }

    setShowDeleteModal(false);
    setResumeToDelete(null);
  };

  // ✅ UPLOAD LOGIC: Fixed to ensure full context is saved
  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileNameNoExt = file.name.replace(/\.[^/.]+$/, "");
    const newResume = {
      id: Date.now().toString(),
      name: fileNameNoExt,
      email: "", 
      phone: "", 
      address: "", 
      summary: `Uploaded from ${file.name}. Click edit to modify.`, 
      templateId: "modern",
      skills: [], 
      languages: [], 
      experience: [], 
      education: [], 
      projects: [], 
      certificates: [], 
      achievements: [], 
      updatedAt: new Date().toLocaleDateString(),
      isExternalFile: true, 
      score: null
    };

    const updated = [newResume, ...resumes];
    setResumes(updated);
    localStorage.setItem("resume_dashboard", JSON.stringify(updated));
    e.target.value = "";
  };

  const handleAnalyze = async (id: string) => {
    setAnalyzingId(id);
    // Simulate AI extraction delay
    setTimeout(() => {
      const updated = resumes.map((r) => 
        r.id === id ? { ...r, score: Math.floor(Math.random() * 30) + 70 } : r
      );
      setResumes(updated);
      localStorage.setItem("resume_dashboard", JSON.stringify(updated));
      setAnalyzingId(null);
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#09090B] p-6 md:p-12 transition-colors duration-500 font-sans">
      
      {/* ──────────────────────────────────────────────────────────────
          MODAL: PERMANENT DELETE CONFIRMATION
      ────────────────────────────────────────────────────────────── */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300"
            onClick={() => setShowDeleteModal(false)}
          />
          <div className="relative bg-white dark:bg-[#121217] w-full max-w-md rounded-3xl p-8 shadow-2xl border border-slate-200 dark:border-white/10 animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-start mb-6">
              <div className="w-14 h-14 bg-red-50 dark:bg-red-500/10 rounded-2xl flex items-center justify-center text-red-600">
                <AlertCircle size={32} />
              </div>
              <button 
                onClick={() => setShowDeleteModal(false)}
                className="p-2 hover:bg-slate-100 dark:hover:bg-white/5 rounded-full transition-colors text-slate-400"
              >
                <X size={20} />
              </button>
            </div>

            <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">Delete Resume?</h3>
            <p className="text-slate-500 dark:text-slate-400 leading-relaxed mb-8">
              This will permanently remove <span className="font-semibold text-slate-900 dark:text-white">"{resumeToDelete?.name}"</span>. 
              You cannot undo this action.
            </p>

            <div className="flex gap-3">
              <button 
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-4 bg-slate-100 dark:bg-white/5 text-slate-700 dark:text-slate-200 rounded-2xl font-bold hover:bg-slate-200 dark:hover:bg-white/10 transition-all"
              >
                Keep it
              </button>
              <button 
                onClick={executeDelete}
                className="flex-1 py-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold shadow-lg shadow-red-600/20 transition-all active:scale-95"
              >
                Delete Forever
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ──────────────────────────────────────────────────────────────
          MAIN DASHBOARD UI
      ────────────────────────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto">
        {/* TOP BAR */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-8 mb-16">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="h-1 w-8 bg-indigo-600 rounded-full"></span>
              <span className="text-xs font-black uppercase tracking-widest text-indigo-600">Pathora Resume Hub</span>
            </div>
            <h1 className="text-5xl font-black text-slate-900 dark:text-white tracking-tighter">
              My <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">Documents</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 mt-3 text-lg font-medium">
              Create, analyze, and manage your professional identities.
            </p>
          </div>

          <div className="flex items-center gap-4 w-full lg:w-auto">
            <label className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-4 bg-white dark:bg-[#121217] border border-slate-200 dark:border-white/10 rounded-2xl font-bold cursor-pointer hover:border-indigo-500 transition-all shadow-sm group">
              <Upload size={20} className="text-indigo-600 group-hover:-translate-y-1 transition-transform" />
              <span className="dark:text-slate-200">Upload PDF</span>
              <input type="file" accept=".pdf,.docx" className="hidden" onChange={handleUpload} />
            </label>
            <button
              onClick={handleCreateNew}
              className="flex-1 lg:flex-none flex items-center justify-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold transition-all shadow-xl shadow-indigo-600/20 active:scale-95"
            >
              <Plus size={20} strokeWidth={3} />
              Create New
            </button>
          </div>
        </div>

        {/* CONTENT GRID */}
        {resumes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 bg-white dark:bg-[#121217] border-2 border-dashed border-slate-200 dark:border-white/5 rounded-[3rem]">
            <div className="w-24 h-24 bg-indigo-50 dark:bg-indigo-500/5 text-indigo-600 rounded-[2rem] flex items-center justify-center mb-6">
              <FileUp size={44} />
            </div>
            <h3 className="text-2xl font-bold text-slate-900 dark:text-white">No resumes yet</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-2 mb-10 text-center max-w-sm font-medium">
              Upload a resume to analyze it or start from scratch.
            </p>
            <button onClick={handleCreateNew} className="flex items-center gap-2 text-indigo-600 font-black hover:gap-4 transition-all">
              Start Building <ChevronRight size={20} />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {resumes.map((resume) => (
              <div
                key={resume.id}
                className="group relative bg-white dark:bg-[#121217] border border-slate-200 dark:border-white/5 rounded-[2rem] overflow-hidden transition-all duration-500 hover:shadow-2xl dark:hover:shadow-indigo-500/10 flex flex-col"
              >
                {/* Thumbnail Area */}
                <div className="aspect-[4/5] bg-slate-50 dark:bg-[#18181F] p-10 relative flex items-center justify-center overflow-hidden">
                  <FileText size={90} className="text-slate-200 dark:text-slate-800 group-hover:text-indigo-500/20 group-hover:scale-110 transition-all duration-700 ease-out" />
                  
                  <div className="absolute top-5 left-5 flex flex-col gap-2">
                    {resume.isExternalFile && (
                      <span className="bg-white/80 dark:bg-black/40 backdrop-blur-md text-slate-900 dark:text-indigo-400 text-[10px] px-3 py-1.5 rounded-full font-black uppercase tracking-tighter border border-slate-200 dark:border-white/10 shadow-sm">Imported</span>
                    )}
                    {resume.score && (
                      <span className="bg-emerald-500 text-white text-[10px] px-3 py-1.5 rounded-full font-black shadow-lg shadow-emerald-500/30">Score: {resume.score}%</span>
                    )}
                  </div>
                </div>

                {/* Info Area */}
                <div className="p-7">
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white truncate mb-1">
                    {resume.name || "Untitled"}
                  </h3>

                  <div className="flex items-center gap-2 text-slate-400 text-xs font-semibold uppercase tracking-widest">
                    <Clock size={14} />
                    <span>{resume.updatedAt}</span>
                  </div>

                  <div className="flex flex-col gap-3 mt-8">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(resume.id)}
                        className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-slate-900 dark:bg-white text-white dark:text-black rounded-2xl text-sm font-bold transition-all hover:bg-indigo-600 dark:hover:bg-indigo-500 hover:text-white active:scale-95"
                      >
                        <Edit3 size={16} /> Edit
                      </button>
                      <button
                        onClick={() => triggerDeleteModal(resume)}
                        className="p-3.5 bg-slate-50 dark:bg-white/5 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-2xl transition-all"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>

                    <button
                      onClick={() => handleAnalyze(resume.id)}
                      disabled={analyzingId === resume.id}
                      className="w-full flex items-center justify-center gap-2 py-3.5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/5 rounded-2xl text-sm font-bold transition-all disabled:opacity-50"
                    >
                      {analyzingId === resume.id ? (
                        <Loader2 size={16} className="animate-spin text-indigo-600" />
                      ) : (
                        <Search size={16} className="text-indigo-600" />
                      )}
                      Analyze Performance
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}