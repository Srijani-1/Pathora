import { useState } from "react";

export default function ResumeAnalyzer() {
  const [file, setFile] = useState<File | null>(null);
  const [resumeId, setResumeId] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  // STEP 1: UPLOAD ONLY
  const handleUpload = async () => {
    if (!file) return;

    setLoading(true);

    const formData = new FormData();
    formData.append("file", file);

    const res = await fetch("http://127.0.0.1:8000/ai/upload-resume", {
      method: "POST",
      body: formData,
    });

    const data = await res.json();

    setResumeId(data.resume_id);

    // SAVE LOCALLY (IMPORTANT)
    localStorage.setItem("resume_id", data.resume_id);

    setLoading(false);
  };

  // STEP 2: ANALYZE SAVED RESUME
  const handleAnalyze = async () => {
    if (!resumeId) return;

    setLoading(true);

    const res = await fetch(
      `http://127.0.0.1:8000/ai/analyze-resume/${resumeId}`,
      {
        method: "POST",
      }
    );

    const result = await res.json();
    setData(result);

    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-xl w-full space-y-4">

        <h1 className="text-xl font-bold">Resume Analyzer</h1>

        {/* FILE UPLOAD */}
        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />

        <button
          onClick={handleUpload}
          className="w-full bg-blue-600 text-white py-2 rounded"
        >
          Upload Resume
        </button>

        {/* SHOW ID */}
        {resumeId && (
          <p className="text-sm text-green-600">
            Saved Resume ID: {resumeId}
          </p>
        )}

        {/* ANALYZE */}
        <button
          onClick={handleAnalyze}
          disabled={!resumeId}
          className="w-full bg-black text-white py-2 rounded"
        >
          Analyze Resume
        </button>

        {/* RESULT */}
        {data && (
          <div className="p-4 border rounded">
            <h2 className="font-bold">Score: {data.score}</h2>
            <p>{data.summary}</p>
          </div>
        )}
      </div>
    </div>
  );
}