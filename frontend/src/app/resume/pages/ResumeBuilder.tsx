import React, { useState, useEffect, useRef } from "react";
import html2pdf from "html2pdf.js/dist/html2pdf.bundle.min.js";
import {
  Plus, Trash2, Download, ArrowLeft, Save,
  Briefcase, GraduationCap, Code, Trophy, User,
  PlusCircle, Award, Target, MapPin, Mail, Phone, Globe, Layout, CheckCircle,
  FileText, Loader2, X   // ✅ ADD THESE
} from "lucide-react";

// --- TYPES ---
interface Experience { id: string; role: string; company: string; duration: string; desc: string }
interface Education { id: string; school: string; degree: string; duration: string }
interface Project { id: string; name: string; tech: string; desc: string }
interface Certificate { id: string; title: string; issuer: string; date: string }
interface Achievement { id: string; text: string }
interface Language { id: string; name: string; level: string }
interface Skill { id: string; name: string }

interface ResumeData {
  id: string;
  templateId: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  summary: string;
  skills: Skill[];
  languages: Language[];
  experience: Experience[];
  education: Education[];
  projects: Project[];
  certificates: Certificate[];
  achievements: Achievement[];
}

export default function ResumeBuilder({ onBack }: { onBack: () => void }) {
  const previewRef = useRef<HTMLDivElement>(null);
  const [isSaving, setIsSaving] = useState(false);
  
  const initialState: ResumeData = {
    id: Date.now().toString(),
    templateId: "modern",
    name: "",
    email: "",
    phone: "",
    address: "",
    summary: "",
    skills: [],
    languages: [],
    experience: [],
    education: [],
    projects: [],
    certificates: [],
    achievements: []
  };

  const [data, setData] = useState<ResumeData>(initialState);

  // ✅ LOAD DATA ON MOUNT
  useEffect(() => {
    const editId = localStorage.getItem("editing_resume_id");
    if (!editId) return;

    const all = JSON.parse(localStorage.getItem("resume_dashboard") || "[]");
    const found = all.find((r: any) => r.id === editId);

    if (found) {
      setData({
        ...initialState,
        ...found,
        skills: found.skills || [],
        languages: found.languages || [],
        experience: found.experience || [],
        education: found.education || [],
        projects: found.projects || [],
        certificates: found.certificates || [],
        achievements: found.achievements || []
      });
    }
  }, []);

  // ✅ PERSISTENT SAVE
  const handleSave = () => {
    setIsSaving(true);
    const all = JSON.parse(localStorage.getItem("resume_dashboard") || "[]");
    
    const updatedResume = { 
      ...data, 
      updatedAt: new Date().toLocaleDateString(),
      isExternalFile: false 
    };

    const index = all.findIndex((r: any) => r.id === data.id);
    const newList = index > -1 
      ? all.map((r: any) => r.id === data.id ? updatedResume : r)
      : [updatedResume, ...all];

    localStorage.setItem("resume_dashboard", JSON.stringify(newList));
    
    setTimeout(() => { 
      setIsSaving(false); 
      onBack(); 
    }, 600);
  };

  // ✅ HELPER FUNCTIONS
  const addItem = (section: keyof ResumeData, template: any) => {
    setData(prev => ({ 
      ...prev, 
      [section]: [...(prev[section] as any[]), { ...template, id: Math.random().toString(36).substr(2, 9) }] 
    }));
  };

  const removeItem = (section: keyof ResumeData, id: string) => {
    setData(prev => ({ 
      ...prev, 
      [section]: (prev[section] as any[]).filter(i => i.id !== id) 
    }));
  };

  const updateItem = (section: keyof ResumeData, id: string, field: string, val: string) => {
    setData(prev => ({ 
      ...prev, 
      [section]: (prev[section] as any[]).map(i => i.id === id ? { ...i, [field]: val } : i) 
    }));
  };

  const downloadPDF = async () => {
  if (!previewRef.current) {
    console.error("Preview not found");
    return;
  }

  try {
    const element = previewRef.current;

    // 🔥 clone node to avoid UI scaling issues
    const clone = element.cloneNode(true) as HTMLElement;

    clone.style.transform = "scale(1)";
    clone.style.transformOrigin = "top left";
    clone.style.width = "800px";
    clone.style.background = "white";
    clone.style.padding = "0";

    document.body.appendChild(clone);

    const opt = {
      margin: 0,
      filename: `${data.name || "Resume"}.pdf`,
      image: { type: "jpeg", quality: 1 },
      html2canvas: {
        scale: 3, // 🔥 HIGH QUALITY
        useCORS: true,
        scrollY: 0
      },
      jsPDF: {
        unit: "px",
        format: [800, 1130], // exact resume size
        orientation: "portrait"
      }
    };

    await html2pdf()
      .set(opt)
      .from(clone)
      .save();

    document.body.removeChild(clone);

  } catch (err) {
    console.error("PDF Error:", err);
  }
};
  return (
    <div className="flex h-screen bg-[#F8FAFC] dark:bg-[#09090B] overflow-hidden font-sans text-slate-900">
      
      {/* ──────────────────────────────────────────────────────────────
          LEFT PANEL: EDITOR
      ────────────────────────────────────────────────────────────── */}
      <div className="w-[550px] overflow-y-auto bg-white dark:bg-[#121217] border-r dark:border-white/5 shadow-2xl p-8 space-y-10 scrollbar-hide pb-32">
        
        <header className="flex justify-between items-center sticky top-0 bg-white/80 dark:bg-[#121217]/80 backdrop-blur-md py-4 z-20 border-b dark:border-white/5 mb-6">
          <button onClick={onBack} className="text-slate-500 hover:text-indigo-600 font-bold flex items-center gap-2 transition-colors">
            <ArrowLeft size={18}/> <span>Dashboard</span>
          </button>
          <div className="flex gap-3">
            <button 
                onClick={handleSave} 
                disabled={isSaving}
                className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl font-bold text-sm shadow-lg shadow-indigo-600/20 transition-all disabled:opacity-50"
            >
              {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16}/>}
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button onClick={downloadPDF} className="flex items-center gap-2 bg-slate-900 dark:bg-white dark:text-black text-white px-5 py-2 rounded-xl font-bold text-sm hover:opacity-90 transition-all">
              <Download size={16}/> PDF
            </button>
          </div>
        </header>

        {/* TEMPLATE PICKER */}
        <section className="space-y-4">
          <SectionHeader icon={<Layout size={18}/>} title="Template Style" />
          <div className="grid grid-cols-3 gap-3">
            {['modern', 'minimal', 'columns', 'sidebar', 'executive'].map((t) => (
              <button 
                key={t}
                onClick={() => setData({...data, templateId: t})}
                className={`text-[11px] py-3 px-2 rounded-xl border-2 font-black uppercase tracking-wider transition-all ${data.templateId === t ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600' : 'border-slate-100 dark:border-white/5 text-slate-400'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </section>

        {/* CONTACT INFO */}
        <section className="space-y-4">
          <SectionHeader icon={<User size={18}/>} title="Identity" />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Full Name" value={data.name} onChange={(v: string) => setData({...data, name: v})} />
            <Input label="Email Address" value={data.email} onChange={(v: string) => setData({...data, email: v})} />
            <Input label="Phone Number" value={data.phone} onChange={(v: string) => setData({...data, phone: v})} />
            <Input label="Location" value={data.address} onChange={(v: string) => setData({...data, address: v})} />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Professional Summary</label>
            <textarea
              className="w-full p-4 border dark:border-white/5 dark:bg-[#18181F] rounded-2xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/50 min-h-[120px] resize-none transition-all dark:text-white"
              placeholder="Briefly describe your career goals and key achievements..." 
              value={data.summary} 
              onChange={e => setData({...data, summary: e.target.value})}
            />
          </div>
        </section>

        {/* EXPERIENCE SECTION */}
        <SectionContainer title="Experience" icon={<Briefcase size={18}/>} onAdd={() => addItem('experience', { role: '', company: '', duration: '', desc: '' })}>
          {data.experience.map(exp => (
            <EditorCard key={exp.id} onRemove={() => removeItem('experience', exp.id)}>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <input placeholder="Role / Position" className="bg-transparent font-bold outline-none text-sm text-slate-900 dark:text-white border-b dark:border-white/5 pb-1" value={exp.role} onChange={e => updateItem('experience', exp.id, 'role', e.target.value)} />
                <input placeholder="Company" className="bg-transparent font-bold outline-none text-sm text-indigo-600 border-b dark:border-white/5 pb-1" value={exp.company} onChange={e => updateItem('experience', exp.id, 'company', e.target.value)} />
              </div>
              <input placeholder="Duration (e.g., 2020 - Present)" className="w-full text-xs bg-transparent outline-none mb-3 text-slate-400" value={exp.duration} onChange={e => updateItem('experience', exp.id, 'duration', e.target.value)} />
              <textarea placeholder="Key responsibilities and impacts..." className="w-full text-xs bg-transparent outline-none h-24 text-slate-600 dark:text-slate-400 resize-none" value={exp.desc} onChange={e => updateItem('experience', exp.id, 'desc', e.target.value)} />
            </EditorCard>
          ))}
        </SectionContainer>

        {/* EDUCATION SECTION */}
        <SectionContainer title="Education" icon={<GraduationCap size={18}/>} onAdd={() => addItem('education', { school: '', degree: '', duration: '' })}>
          {data.education.map(edu => (
            <EditorCard key={edu.id} onRemove={() => removeItem('education', edu.id)}>
              <input placeholder="Degree / Field of Study" className="w-full bg-transparent font-bold text-sm dark:text-white mb-2" value={edu.degree} onChange={e => updateItem('education', edu.id, 'degree', e.target.value)} />
              <div className="grid grid-cols-2 gap-2">
                <input placeholder="School/University" className="text-xs bg-transparent text-indigo-500 font-medium" value={edu.school} onChange={e => updateItem('education', edu.id, 'school', e.target.value)} />
                <input placeholder="Graduation Year" className="text-xs bg-transparent text-slate-400 text-right" value={edu.duration} onChange={e => updateItem('education', edu.id, 'duration', e.target.value)} />
              </div>
            </EditorCard>
          ))}
        </SectionContainer>

        {/* PROJECTS SECTION */}
        <SectionContainer title="Projects" icon={<Code size={18}/>} onAdd={() => addItem('projects', { name: '', tech: '', desc: '' })}>
          {data.projects.map(p => (
            <EditorCard key={p.id} onRemove={() => removeItem('projects', p.id)}>
              <input placeholder="Project Name" className="w-full bg-transparent font-bold text-sm dark:text-white mb-1" value={p.name} onChange={e => updateItem('projects', p.id, 'name', e.target.value)} />
              <input placeholder="Technologies used (React, Node.js...)" className="w-full bg-transparent text-xs text-indigo-500 mb-2" value={p.tech} onChange={e => updateItem('projects', p.id, 'tech', e.target.value)} />
              <textarea placeholder="Description of what you built..." className="w-full text-xs bg-transparent outline-none h-16 text-slate-500 resize-none" value={p.desc} onChange={e => updateItem('projects', p.id, 'desc', e.target.value)} />
            </EditorCard>
          ))}
        </SectionContainer>

        {/* SKILLS SECTION */}
        <SectionContainer title="Skills & Competencies" icon={<Award size={18}/>} onAdd={null}>
           <div className="flex flex-wrap gap-2 p-4 bg-slate-50 dark:bg-[#18181F] rounded-2xl border dark:border-white/5">
              {data.skills.map(s => <Chip key={s.id} label={s.name} onRemove={() => removeItem('skills', s.id)} />)}
              <input 
                onKeyDown={e => { 
                    if(e.key === 'Enter' && e.currentTarget.value.trim()) { 
                        addItem('skills', { name: e.currentTarget.value.trim() }); 
                        e.currentTarget.value = ''; 
                    } 
                }} 
                placeholder="Add skill + Enter" 
                className="text-xs bg-transparent outline-none flex-1 min-w-[100px] p-1 dark:text-white" 
              />
           </div>
        </SectionContainer>

        {/* LANGUAGES */}
        <SectionContainer title="Languages" icon={<Globe size={18}/>} onAdd={() => addItem('languages', { name: '', level: 'Professional' })}>
          <div className="grid grid-cols-2 gap-3">
            {data.languages.map(l => (
              <div key={l.id} className="flex items-center gap-2 bg-slate-50 dark:bg-[#18181F] p-3 rounded-xl border dark:border-white/5 group">
                <input placeholder="Language" className="flex-1 bg-transparent text-xs font-bold dark:text-white outline-none" value={l.name} onChange={e => updateItem('languages', l.id, 'name', e.target.value)} />
                <button onClick={() => removeItem('languages', l.id)} className="text-red-400 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={14}/></button>
              </div>
            ))}
          </div>
        </SectionContainer>

      </div>

      {/* ──────────────────────────────────────────────────────────────
          RIGHT PANEL: PREVIEW
      ────────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex justify-center items-start p-12 bg-slate-200 dark:bg-[#050505] overflow-y-auto">
        <div ref={previewRef}>
    <div className="shadow-lg transform scale-[0.95] origin-top">
     <RenderTemplate data={data} />
    </div>
  </div>
      </div>
    </div>
  );
}

// --- TEMPLATE COMPONENTS ---

const RenderTemplate = ({ data }: { data: ResumeData }) => {
  switch (data.templateId) {
    case 'minimal': return <MinimalTemplate data={data} />;
    case 'columns': return <ColumnsTemplate data={data} />;
    case 'sidebar': return <SidebarTemplate data={data} />;
    case 'executive': return <ExecutiveTemplate data={data} />;
    default: return <ModernTemplate data={data} />;
  }
};

const ModernTemplate = ({ data }: { data: ResumeData }) => (
  <div className="w-[800px] bg-white p-14 min-h-[1032px] font-serif text-slate-900">
    <header className="text-center border-b-2 border-slate-900 pb-8 mb-8">
      <h1 className="text-5xl font-black uppercase tracking-tighter mb-4">{data.name || "YOUR NAME"}</h1>
      <div className="flex justify-center gap-6 text-[11px] font-bold text-slate-500 uppercase tracking-widest">
        <span className="flex items-center gap-1"><Mail size={12}/> {data.email}</span>
        <span className="flex items-center gap-1"><Phone size={12}/> {data.phone}</span>
        <span className="flex items-center gap-1"><MapPin size={12}/> {data.address}</span>
      </div>
    </header>
    
    <div className="space-y-8">
      {data.summary && (
        <PreviewSection title="Summary">
          <p className="text-sm leading-relaxed text-slate-700 text-justify italic">{data.summary}</p>
        </PreviewSection>
      )}

      <PreviewSection title="Experience">
        {data.experience.map(e => (
          <div key={e.id} className="mb-6">
            <div className="flex justify-between font-black text-sm uppercase mb-1">
              <span>{e.role}</span>
              <span className="text-slate-400">{e.duration}</span>
            </div>
            <div className="text-indigo-600 font-bold text-xs uppercase tracking-wider mb-2">{e.company}</div>
            <p className="text-slate-600 text-[13px] leading-relaxed whitespace-pre-line">{e.desc}</p>
          </div>
        ))}
      </PreviewSection>

      <div className="grid grid-cols-2 gap-12 pt-4">
        <div className="space-y-8">
          <PreviewSection title="Education">
            {data.education.map(edu => (
              <div key={edu.id} className="mb-4">
                <h4 className="font-bold text-sm">{edu.degree}</h4>
                <p className="text-xs text-slate-500">{edu.school} | {edu.duration}</p>
              </div>
            ))}
          </PreviewSection>
          <PreviewSection title="Skills">
             <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold uppercase tracking-tight">
               {data.skills.map(s => <span key={s.id} className="flex items-center gap-1"><CheckCircle size={10} className="text-indigo-600"/> {s.name}</span>)}
             </div>
          </PreviewSection>
        </div>

        <div className="space-y-8">
          <PreviewSection title="Projects">
            {data.projects.map(p => (
              <div key={p.id} className="mb-4">
                <h4 className="font-bold text-sm">{p.name}</h4>
                <p className="text-[10px] text-indigo-500 font-bold uppercase mb-1">{p.tech}</p>
                <p className="text-xs text-slate-500">{p.desc}</p>
              </div>
            ))}
          </PreviewSection>
        </div>
      </div>
    </div>
  </div>
);

const MinimalTemplate = ({ data }: { data: ResumeData }) => (
  <div className="w-[800px] bg-white p-16 min-h-[1032px] font-sans text-slate-800">
    <div className="mb-12 flex justify-between items-end border-b border-slate-100 pb-10">
      <div>
        <h1 className="text-4xl font-light tracking-[0.2em] uppercase mb-3">{data.name || "NAME"}</h1>
        <div className="flex gap-4 text-[11px] text-slate-400 font-medium">
          <span>{data.email}</span><span>/</span><span>{data.phone}</span><span>/</span><span>{data.address}</span>
        </div>
      </div>
    </div>
    <div className="grid grid-cols-12 gap-16">
      <div className="col-span-4 space-y-10">
        <PreviewSection title="Expertise">
          <div className="space-y-2 uppercase tracking-tighter text-[11px] font-bold">
            {data.skills.map(s => <div key={s.id} className="text-slate-500 border-l-2 border-slate-100 pl-3">{s.name}</div>)}
          </div>
        </PreviewSection>
        <PreviewSection title="Languages">
          <div className="space-y-2 text-xs font-medium">
            {data.languages.map(l => <div key={l.id}>{l.name} — <span className="text-slate-400">{l.level}</span></div>)}
          </div>
        </PreviewSection>
      </div>
      <div className="col-span-8 space-y-12">
        <div>
          <h4 className="text-[11px] font-black uppercase tracking-widest mb-6 text-indigo-600">Background</h4>
          <p className="text-[13px] leading-loose text-slate-600">{data.summary}</p>
        </div>
        <div>
          <h4 className="text-[11px] font-black uppercase tracking-widest mb-8 text-indigo-600">Experience</h4>
          {data.experience.map(e => (
            <div key={e.id} className="mb-10">
              <h3 className="font-black text-sm mb-1">{e.role}</h3>
              <div className="flex justify-between text-[11px] font-bold text-slate-400 uppercase mb-4">
                <span>{e.company}</span>
                <span>{e.duration}</span>
              </div>
              <p className="text-[13px] text-slate-500 leading-relaxed">{e.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

const ColumnsTemplate = ({ data }: { data: ResumeData }) => (
  <div className="w-[800px] bg-white flex min-h-[1032px] font-sans text-slate-900 shadow-inner">
    {/* Left Column */}
    <div className="w-[280px] bg-slate-900 p-10 text-white space-y-10">
      <div className="mb-12">
        <h1 className="text-3xl font-black uppercase leading-none mb-6 tracking-tighter">{data.name || "NAME"}</h1>
        <div className="space-y-4 text-[11px] font-medium opacity-80 uppercase tracking-widest">
          <p className="flex items-center gap-3"><Mail size={14} className="text-indigo-400"/> {data.email}</p>
          <p className="flex items-center gap-3"><Phone size={14} className="text-indigo-400"/> {data.phone}</p>
          <p className="flex items-center gap-3"><MapPin size={14} className="text-indigo-400"/> {data.address}</p>
        </div>
      </div>

      <PreviewSection title="Skills">
        <div className="flex flex-wrap gap-2 pt-2">
          {data.skills.map(s => <span key={s.id} className="bg-white/10 px-2 py-1 rounded text-[10px] uppercase font-black">{s.name}</span>)}
        </div>
      </PreviewSection>

      <PreviewSection title="Education">
        {data.education.map(edu => (
          <div key={edu.id} className="mb-4">
            <h4 className="text-xs font-black uppercase text-indigo-400">{edu.degree}</h4>
            <p className="text-[10px] opacity-70">{edu.school}</p>
          </div>
        ))}
      </PreviewSection>
    </div>

    {/* Right Column */}
    <div className="flex-1 p-14 space-y-12">
      <section>
        <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-indigo-600 mb-6 border-b pb-2">Profile</h2>
        <p className="text-[13px] leading-relaxed text-slate-600">{data.summary}</p>
      </section>

      <section>
        <h2 className="text-[11px] font-black uppercase tracking-[0.3em] text-indigo-600 mb-8 border-b pb-2">Experience</h2>
        {data.experience.map(e => (
          <div key={e.id} className="mb-8">
            <div className="flex justify-between items-baseline mb-2">
              <h3 className="font-black text-sm uppercase">{e.role}</h3>
              <span className="text-[10px] font-bold text-slate-400">{e.duration}</span>
            </div>
            <p className="text-xs font-black text-indigo-600 mb-3 uppercase tracking-tighter">{e.company}</p>
            <p className="text-[13px] text-slate-600 leading-relaxed">{e.desc}</p>
          </div>
        ))}
      </section>
    </div>
  </div>
);

const SidebarTemplate = ({ data }: { data: ResumeData }) => (
  <div className="w-[800px] bg-white min-h-[1032px] font-sans flex border-l-[20px] border-indigo-600">
    <div className="flex-1 p-16 space-y-12">
      <header>
        <h1 className="text-6xl font-black tracking-tighter mb-4 text-slate-900">{data.name || "NAME"}</h1>
        <div className="flex gap-4 text-xs font-black text-indigo-600 uppercase tracking-widest">
          <span>{data.email}</span><span>•</span><span>{data.phone}</span>
        </div>
      </header>

      <section>
        <h2 className="text-xs font-black uppercase tracking-[0.4em] text-slate-300 mb-8 border-b pb-2">Professional Background</h2>
        {data.experience.map(e => (
          <div key={e.id} className="mb-10 relative pl-8 border-l-2 border-slate-100">
            <div className="absolute w-3 h-3 bg-indigo-600 rounded-full -left-[7px] top-1 shadow-lg shadow-indigo-600/30"></div>
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-black text-sm uppercase text-slate-900">{e.role}</h3>
              <span className="text-[10px] font-bold text-slate-400">{e.duration}</span>
            </div>
            <div className="text-xs font-bold text-indigo-600 mb-4 tracking-tight uppercase">{e.company}</div>
            <p className="text-[13px] text-slate-500 leading-relaxed text-justify">{e.desc}</p>
          </div>
        ))}
      </section>
    </div>
    
    <aside className="w-[260px] bg-slate-50 p-12 space-y-10 border-l border-slate-100">
       <PreviewSection title="Expertise">
         <div className="space-y-4">
           {data.skills.map(s => (
             <div key={s.id} className="text-xs font-black uppercase tracking-tighter text-slate-600 border-b border-white pb-2 flex items-center gap-2">
               <CheckCircle size={14} className="text-indigo-600" /> {s.name}
             </div>
           ))}
         </div>
       </PreviewSection>

       <PreviewSection title="Academic">
          {data.education.map(edu => (
            <div key={edu.id} className="mb-6">
              <h4 className="text-[11px] font-black uppercase text-slate-900">{edu.degree}</h4>
              <p className="text-[10px] text-slate-400 mt-1">{edu.school}</p>
            </div>
          ))}
       </PreviewSection>
    </aside>
  </div>
);

const ExecutiveTemplate = ({ data }: { data: ResumeData }) => (
  <div className="w-[800px] bg-[#FAF9F6] p-20 min-h-[1032px] font-serif text-slate-900 border-x border-slate-200">
    <div className="flex justify-between items-end mb-16 border-b-2 border-slate-900 pb-12">
      <h1 className="text-5xl font-bold tracking-tight uppercase text-slate-900">{data.name || "NAME"}</h1>
      <div className="text-[10px] text-right font-black uppercase tracking-widest text-slate-400 space-y-1">
        <p>{data.email}</p>
        <p>{data.address}</p>
        <p>{data.phone}</p>
      </div>
    </div>
    
    <div className="space-y-12">
      <section>
        <h2 className="text-[11px] font-black uppercase mb-6 tracking-[0.5em] text-indigo-900">Executive Summary</h2>
        <p className="text-base italic font-medium leading-relaxed text-slate-700 border-l-4 border-indigo-100 pl-6">{data.summary}</p>
      </section>

      <section>
        <h2 className="text-[11px] font-black uppercase mb-8 tracking-[0.5em] text-indigo-900">Career History</h2>
        {data.experience.map(e => (
          <div key={e.id} className="mb-10">
            <div className="flex justify-between font-bold text-base mb-1">
              <span>{e.role}</span>
              <span className="text-slate-400 font-serif italic text-sm">{e.duration}</span>
            </div>
            <div className="text-xs font-black text-indigo-800 mb-4 uppercase tracking-[0.1em]">{e.company}</div>
            <p className="text-sm leading-loose text-slate-600 text-justify">{e.desc}</p>
          </div>
        ))}
      </section>

      <div className="grid grid-cols-2 gap-16 border-t border-slate-200 pt-12">
          <div>
            <h2 className="text-[11px] font-black uppercase mb-6 tracking-[0.3em] text-indigo-900">Strategic Skills</h2>
            <div className="grid grid-cols-1 gap-2">
              {data.skills.map(s => <div key={s.id} className="text-xs font-bold uppercase tracking-tight text-slate-600">• {s.name}</div>)}
            </div>
          </div>
          <div>
            <h2 className="text-[11px] font-black uppercase mb-6 tracking-[0.3em] text-indigo-900">Academic Background</h2>
            {data.education.map(edu => (
              <div key={edu.id} className="mb-4">
                <div className="font-bold text-sm">{edu.degree}</div>
                <div className="text-xs text-slate-400 font-serif italic">{edu.school}</div>
              </div>
            ))}
          </div>
      </div>
    </div>
  </div>
);

// --- REUSABLE COMPONENTS ---

const SectionHeader = ({ icon, title }: any) => (
  <div className="flex items-center gap-2 text-indigo-600 font-black uppercase tracking-widest text-[11px]">
    {icon} <span>{title}</span>
  </div>
);

const SectionContainer = ({ title, icon, onAdd, children }: any) => (
  <div className="space-y-6">
    <div className="flex justify-between items-center border-b dark:border-white/5 pb-2">
      <SectionHeader icon={icon} title={title} />
      {onAdd && (
        <button onClick={onAdd} className="p-1 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 rounded-lg hover:scale-110 transition-all">
          <Plus size={18} strokeWidth={3}/>
        </button>
      )}
    </div>
    {children}
  </div>
);

const EditorCard = ({ children, onRemove }: any) => (
  <div className="p-6 border dark:border-white/5 rounded-2xl relative group bg-slate-50 dark:bg-[#18181F] transition-all hover:border-indigo-500/30">
    <button onClick={onRemove} className="absolute -top-3 -right-3 bg-white dark:bg-slate-800 shadow-xl border dark:border-white/10 p-1.5 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-all z-10 hover:scale-110"><Trash2 size={14}/></button>
    {children}
  </div>
);

const PreviewSection = ({ title, children }: any) => (
  <div className="mb-6">
    <h2 className="text-[11px] font-black uppercase tracking-[0.2em] text-indigo-600 mb-5 border-b border-indigo-50 pb-2">{title}</h2>
    {children}
  </div>
);

const Input = ({ label, value, onChange }: any) => (
  <div className="space-y-2">
    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{label}</label>
    <input 
        className="w-full p-3.5 bg-slate-50 dark:bg-[#18181F] border dark:border-white/5 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-slate-900 dark:text-white" 
        value={value || ""} 
        onChange={(e)=>onChange(e.target.value)} 
    />
  </div>
);

const Chip = ({ label, onRemove }: any) => (
  <span className="bg-indigo-600 text-white px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-2 shadow-lg shadow-indigo-600/20">
    {label} 
    <button onClick={onRemove} className="hover:text-red-200 transition-colors"><X size={12}/></button>
  </span>
);

//const Loader2 = ({ size, className }: any) => <Loader2 size={size} className={className} />;
//const X = ({ size }: any) => <X size={size} />;
