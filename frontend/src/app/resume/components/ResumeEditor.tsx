import { useState, useRef, useEffect } from "react";

// ... (Keep your uid, Editable, Section, Card, Row, FieldLabel, SkillChip components exactly the same)

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function ResumeEditor({ onBack }: { onBack: () => void }) {
  const [data, setData] = useState(defaultData);
  const [view, setView] = useState("split");
  const [isSaving, setIsSaving] = useState(false);

  // ✅ LOAD DATA ON MOUNT
  useEffect(() => {
    const editId = localStorage.getItem("editing_resume_id");
    if (!editId) return;

    const allResumes = JSON.parse(localStorage.getItem("resume_dashboard") || "[]");
    const found = allResumes.find((r: any) => r.id === editId);
    
    if (found) {
      // Merge found data with defaultData to ensure no fields are missing
      setData({ ...defaultData, ...found });
    }
  }, []);

  // ✅ SAVE DATA FUNCTION
  const handleSave = () => {
    setIsSaving(true);
    const allResumes = JSON.parse(localStorage.getItem("resume_dashboard") || "[]");
    const editId = localStorage.getItem("editing_resume_id");

    const resumeToSave = {
      ...data,
      id: editId || Date.now().toString(),
      updatedAt: new Date().toLocaleDateString(),
    };

    let updatedList;
    if (editId) {
      updatedList = allResumes.map((r: any) => r.id === editId ? resumeToSave : r);
    } else {
      updatedList = [...allResumes, resumeToSave];
    }

    localStorage.setItem("resume_dashboard", JSON.stringify(updatedList));
    
    setTimeout(() => {
      setIsSaving(false);
      onBack(); // Go back to dashboard
    }, 800);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800&family=Lora:ital,wght@0,400;0,600;1,400&family=JetBrains+Mono:wght@400;500;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html, body, #root { height: 100%; }
        ::-webkit-scrollbar { width: 5px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
        [contenteditable]:empty::before {
          content: attr(data-placeholder);
          color: #374151;
          pointer-events: none;
        }
        [contenteditable]:focus { outline: none; }
        .fade-in { animation: fadeIn 0.35s ease both; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: none; } }
      `}</style>

      <div style={{ display: "flex", flexDirection: "column", height: "100vh", background: "#0F0F13", fontFamily: "'Sora', sans-serif" }}>

        {/* Topbar */}
        <div style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 24px",
          height: 60,
          background: "#131318",
          borderBottom: "1px solid rgba(255,255,255,0.06)",
          flexShrink: 0,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button 
              onClick={onBack}
              style={{ background: "none", border: "none", color: "#6B7280", cursor: "pointer", display: "flex", alignItems: "center", gap: 5, fontSize: 13 }}
            >
              ← Back
            </button>
            <div style={{ height: 20, width: 1, background: "rgba(255,255,255,0.1)" }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: "#F9FAFB" }}>{data.personal.name || "Untitled"}</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
            {/* View Switcher */}
            <div style={{ display: "flex", background: "rgba(255,255,255,0.05)", borderRadius: 7, padding: 2, gap: 2 }}>
              {["editor", "split", "preview"].map((key) => (
                <button
                  key={key}
                  onClick={() => setView(key)}
                  style={{
                    padding: "6px 16px",
                    fontSize: 11,
                    fontWeight: 600,
                    background: view === key ? "rgba(99,102,241,0.7)" : "transparent",
                    color: view === key ? "#fff" : "#6B7280",
                    border: "none",
                    borderRadius: 5,
                    cursor: "pointer",
                    textTransform: "capitalize"
                  }}
                >
                  {key}
                </button>
              ))}
            </div>

            <button
              onClick={handleSave}
              disabled={isSaving}
              style={{
                background: isSaving ? "#10B981" : "#6366F1",
                color: "white",
                border: "none",
                padding: "8px 20px",
                borderRadius: 8,
                fontSize: 13,
                fontWeight: 600,
                cursor: "pointer",
                transition: "all 0.2s"
              }}
            >
              {isSaving ? "Saving..." : "Finish & Save"}
            </button>
          </div>
        </div>

        {/* Workspace */}
        <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
          {/* Editor */}
          {(view === "editor" || view === "split") && (
            <div className="fade-in" style={{ flex: view === "split" ? "0 0 45%" : "1", background: "#131318", borderRight: view === "split" ? "1px solid rgba(255,255,255,0.06)" : "none", overflow: "hidden", display: "flex", flexDirection: "column" }}>
              <div style={{ flex: 1, overflowY: "auto" }}>
                <EditorPanel data={data} setData={setData} />
              </div>
            </div>
          )}

          {/* Preview */}
          {(view === "preview" || view === "split") && (
            <div className="fade-in" style={{ flex: 1, overflow: "auto", background: "#1E1E24", padding: "40px 20px" }}>
              <div style={{ maxWidth: 700, margin: "0 auto", boxShadow: "0 30px 100px rgba(0,0,0,0.5)", borderRadius: 4 }}>
                <PreviewPanel data={data} />
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}