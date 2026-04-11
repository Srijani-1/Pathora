import React, { useState, useEffect } from "react";
import { Plus, Layout, FileText, Edit3, Trash2, Clock, Upload } from "lucide-react";
import { useTheme } from "next-themes";

interface ResumeDashboardProps {
  onCreate: () => void;
  onEdit: () => void;
}

export default function ResumeDashboard({ onCreate, onEdit }: ResumeDashboardProps) {
  const [resumes, setResumes] = useState<any[]>([]);
  const { theme } = useTheme();

  // ✅ LOAD DATA
  useEffect(() => {
    const loadResumes = () => {
      const stored = localStorage.getItem("resume_dashboard");
      if (stored) {
        setResumes(JSON.parse(stored));
      } else {
        setResumes([]);
      }
    };

    loadResumes();
    // Listen for changes from other tabs/components
    window.addEventListener("storage", loadResumes);
    return () => window.removeEventListener("storage", loadResumes);
  }, []);

  // ✅ EDIT
  const handleEdit = (id: string) => {
    localStorage.setItem("editing_resume_id", id);
    onEdit();
  };

  // ✅ CREATE NEW
  const handleCreateNew = () => {
    localStorage.removeItem("editing_resume_id");
    onCreate();
  };

  // ✅ DELETE
  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this resume?")) {
      const updated = resumes.filter((r) => r.id !== id);
      setResumes(updated);
      localStorage.setItem("resume_dashboard", JSON.stringify(updated));
    }
  };

  // ✅ 🔥 UPLOAD FILE & SAVE DATA
  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileNameNoExt = file.name.replace(/\.[^/.]+$/, "");

    // Create a data structure that matches your ResumeBuilder's state
    const newResume = {
      id: Date.now().toString(),
      name: fileNameNoExt,
      email: "", 
      phone: "",
      address: "",
      summary: `Uploaded from ${file.name}`,
      templateId: "modern",
      skills: [],
      languages: [],
      experience: [],
      education: [],
      projects: [],
      certificates: [],
      achievements: [],
      updatedAt: new Date().toLocaleDateString(),
      isExternalFile: true // Flag to identify it was an upload
    };

    const updated = [newResume, ...resumes];
    setResumes(updated);
    localStorage.setItem("resume_dashboard", JSON.stringify(updated));
    
    // Optional: Auto-open the editor for the uploaded file
    // handleEdit(newResume.id); 
  };

  // ✅ 🔥 RENAME
  const handleRename = (id: string) => {
    const currentResume = resumes.find(r => r.id === id);
    const newName = prompt("Enter new resume name:", currentResume?.name);
    if (!newName) return;

    const updated = resumes.map((r) =>
      r.id === id ? { ...r, name: newName, updatedAt: new Date().toLocaleDateString() } : r
    );

    setResumes(updated);
    localStorage.setItem("resume_dashboard", JSON.stringify(updated));
  };

  return (
    <div className="min-h-screen transition-colors duration-300 bg-slate-50 dark:bg-[#0F0F13] p-6 md:p-12">
      <div className="max-w-7xl mx-auto">

        {/* HEADER */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
          <div>
            <h1 className="text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-2">
              My{" "}
              <span className="text-indigo-600 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-indigo-400 dark:to-purple-400">
                Resumes
              </span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">
              Manage and refine your professional profiles.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleCreateNew}
              className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition-all shadow-lg shadow-indigo-500/20 active:scale-95"
            >
              <Plus size={20} strokeWidth={3} />
              Create New
            </button>

            <label className="flex items-center gap-2 px-6 py-3 bg-white dark:bg-[#131318] border border-slate-200 dark:border-slate-800 rounded-xl font-bold cursor-pointer hover:border-indigo-500 transition">
              <Upload size={18} />
              Upload
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={handleUpload}
              />
            </label>
          </div>
        </div>

        {/* GRID */}
        {resumes.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-white dark:bg-[#131318]">
            <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-500 rounded-full flex items-center justify-center mb-4">
              <Layout size={32} />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">No resumes found</h3>
            <p className="text-slate-500 dark:text-slate-400 mt-2 mb-8 text-center">Start by creating your first professional resume.</p>
            <button onClick={handleCreateNew} className="text-indigo-600 dark:text-indigo-400 font-bold hover:underline">Get Started →</button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {resumes.map((resume) => (
              <div
                key={resume.id}
                className="group bg-white dark:bg-[#131318] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden hover:border-indigo-500/50 transition-all duration-300 hover:shadow-xl dark:hover:shadow-indigo-500/10 flex flex-col"
              >
                {/* Card Preview Area */}
                <div className="aspect-[4/5] bg-slate-100 dark:bg-[#1E1E24] p-4 relative flex items-center justify-center overflow-hidden">
                  <FileText size={80} className="text-slate-300 dark:text-slate-700 opacity-50 group-hover:scale-110 transition-transform duration-500" />
                  {resume.isExternalFile && (
                    <div className="absolute top-3 right-3 bg-indigo-500 text-white text-[10px] px-2 py-1 rounded-md font-bold uppercase">Imported</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-white/80 dark:from-[#131318] to-transparent" />
                </div>

                {/* Card Info Area */}
                <div className="p-5">
                  <h3
                    onDoubleClick={() => handleRename(resume.id)}
                    className="text-lg font-bold text-slate-900 dark:text-white truncate cursor-pointer group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors"
                  >
                    {resume.name || "Untitled Resume"}
                  </h3>

                  <div className="flex items-center gap-2 text-slate-400 dark:text-slate-500 text-xs mt-2">
                    <Clock size={14} />
                    <span>Updated {resume.updatedAt}</span>
                  </div>

                  <div className="flex gap-3 mt-6">
                    <button
                      onClick={() => handleEdit(resume.id)}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-indigo-600 text-white rounded-lg text-sm font-bold transition-all"
                    >
                      <Edit3 size={16} /> Edit
                    </button>

                    <button
                      onClick={() => handleDelete(resume.id)}
                      className="p-2.5 border border-slate-200 dark:border-slate-800 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-lg transition-all"
                    >
                      <Trash2 size={18} />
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