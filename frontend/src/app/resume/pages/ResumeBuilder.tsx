import React, { useState, useEffect, useRef } from "react";
import html2pdf from "html2pdf.js";
import { 
  Plus, Trash2, Download, ArrowLeft, Save, 
  Briefcase, GraduationCap, Code, Trophy, User, 
  PlusCircle, Award, Target, MapPin, Mail, Phone, Globe, Layout, CheckCircle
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
  const [data, setData] = useState<ResumeData>({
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
  });

  useEffect(() => {
    const editId = localStorage.getItem("editing_resume_id");
    if (!editId) return;
    const all = JSON.parse(localStorage.getItem("resume_dashboard") || "[]");
    const found = all.find((r: any) => r.id === editId);
    if (found) setData({ ...data, ...found });
  }, []);

  const handleSave = () => {
    setIsSaving(true);
    const all = JSON.parse(localStorage.getItem("resume_dashboard") || "[]");
    const updatedResume = { ...data, updatedAt: new Date().toLocaleDateString() };
    const index = all.findIndex((r: any) => r.id === data.id);
    const newList = index > -1 ? all.map((r: any) => r.id === data.id ? updatedResume : r) : [...all, updatedResume];
    localStorage.setItem("resume_dashboard", JSON.stringify(newList));
    setTimeout(() => { setIsSaving(false); onBack(); }, 800);
  };

  const addItem = (section: keyof ResumeData, template: any) => {
    setData(prev => ({ ...prev, [section]: [...(prev[section] as any[]), { ...template, id: Date.now().toString() }] }));
  };

  const removeItem = (section: keyof ResumeData, id: string) => {
    setData(prev => ({ ...prev, [section]: (prev[section] as any[]).filter(i => i.id !== id) }));
  };

  const updateItem = (section: keyof ResumeData, id: string, field: string, val: string) => {
    setData(prev => ({ ...prev, [section]: (prev[section] as any[]).map(i => i.id === id ? { ...i, [field]: val } : i) }));
  };

  const downloadPDF = () => {
    if (!previewRef.current) return;
    html2pdf().set({ 
      margin: 0, 
      filename: `${data.name || 'resume'}.pdf`, 
      html2canvas: { scale: 2, useCORS: true }, 
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' } 
    }).from(previewRef.current).save();
  };

  return (
    <div className="flex h-screen bg-[#F8FAFC] dark:bg-[#0F0F13] overflow-hidden font-sans text-slate-900">
      
      {/* EDITOR PANEL */}
      <div className="w-[500px] overflow-y-auto bg-white dark:bg-[#131318] border-r dark:border-slate-800 shadow-2xl p-6 space-y-8 scrollbar-hide pb-20">
        
        <div className="flex justify-between items-center sticky top-0 bg-white dark:bg-[#131318] py-2 z-10 border-b dark:border-slate-800 mb-4">
          <button onClick={onBack} className="text-slate-500 hover:text-indigo-600 font-bold flex items-center gap-1">
            <ArrowLeft size={16}/> Back
          </button>
          <div className="flex gap-2">
            <button onClick={handleSave} className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg font-bold text-sm shadow-lg shadow-indigo-500/20">
              {isSaving ? "Saving..." : "Save"}
            </button>
            <button onClick={downloadPDF} className="bg-slate-900 dark:bg-slate-800 text-white px-4 py-1.5 rounded-lg font-bold text-sm">
              PDF
            </button>
          </div>
        </div>

        {/* TEMPLATE SELECTOR */}
        <section className="space-y-3">
          <SectionHeader icon={<Layout size={18}/>} title="Select Template" />
          <div className="grid grid-cols-3 gap-2">
            {['modern', 'minimal', 'columns', 'sidebar', 'executive'].map((t) => (
              <button 
                key={t}
                onClick={() => setData({...data, templateId: t})}
                className={`text-[10px] py-2 px-1 rounded-lg border-2 font-bold uppercase transition-all ${data.templateId === t ? 'border-indigo-600 bg-indigo-50 text-indigo-600' : 'border-slate-100 dark:border-slate-800 text-slate-400'}`}
              >
                {t}
              </button>
            ))}
          </div>
        </section>

        {/* PERSONAL INFO */}
        <section className="space-y-4">
          <SectionHeader icon={<User size={18}/>} title="Personal Details" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Name" value={data.name} onChange={v => setData({...data, name: v})} />
            <Input label="Email" value={data.email} onChange={v => setData({...data, email: v})} />
            <Input label="Phone" value={data.phone} onChange={v => setData({...data, phone: v})} />
            <Input label="Location" value={data.address} onChange={v => setData({...data, address: v})} />
          </div>
          <textarea
            className="w-full p-3 border dark:border-slate-800 dark:bg-[#1E1E24] rounded-xl text-sm outline-none focus:ring-1 focus:ring-indigo-500 min-h-[80px]"
            placeholder="Summary" value={data.summary} onChange={e => setData({...data, summary: e.target.value})}
          />
        </section>

        {/* WORK EXPERIENCE */}
        <SectionContainer title="Experience" icon={<Briefcase size={18}/>} onAdd={() => addItem('experience', { role: '', company: '', duration: '', desc: '' })}>
          {data.experience.map(exp => (
            <EditorCard key={exp.id} onRemove={() => removeItem('experience', exp.id)}>
              <input placeholder="Role" className="w-full bg-transparent font-bold outline-none mb-1 text-sm" value={exp.role} onChange={e => updateItem('experience', exp.id, 'role', e.target.value)} />
              <input placeholder="Company" className="w-full text-xs bg-transparent outline-none mb-1" value={exp.company} onChange={e => updateItem('experience', exp.id, 'company', e.target.value)} />
              <textarea placeholder="Description" className="w-full text-[11px] bg-transparent outline-none h-16" value={exp.desc} onChange={e => updateItem('experience', exp.id, 'desc', e.target.value)} />
            </EditorCard>
          ))}
        </SectionContainer>

        {/* PROJECTS */}
        <SectionContainer title="Projects" icon={<Code size={18}/>} onAdd={() => addItem('projects', { name: '', tech: '', desc: '' })}>
          {data.projects.map(p => (
            <EditorCard key={p.id} onRemove={() => removeItem('projects', p.id)}>
              <input placeholder="Project Name" className="w-full bg-transparent font-bold text-xs" value={p.name} onChange={e => updateItem('projects', p.id, 'name', e.target.value)} />
              <input placeholder="Tech stack" className="w-full bg-transparent text-[10px] text-indigo-500" value={p.tech} onChange={e => updateItem('projects', p.id, 'tech', e.target.value)} />
            </EditorCard>
          ))}
        </SectionContainer>

        {/* CERTIFICATES */}
        <SectionContainer title="Certificates" icon={<Trophy size={18}/>} onAdd={() => addItem('certificates', { title: '', issuer: '', date: '' })}>
          {data.certificates.map(c => (
            <EditorCard key={c.id} onRemove={() => removeItem('certificates', c.id)}>
              <input placeholder="Title" className="w-full bg-transparent text-xs font-bold" value={c.title} onChange={e => updateItem('certificates', c.id, 'title', e.target.value)} />
            </EditorCard>
          ))}
        </SectionContainer>

        {/* ACHIEVEMENTS */}
        <SectionContainer title="Achievements" icon={<Target size={18}/>} onAdd={() => addItem('achievements', { text: '' })}>
          {data.achievements.map(a => (
            <EditorCard key={a.id} onRemove={() => removeItem('achievements', a.id)}>
              <input placeholder="Achievement" className="w-full bg-transparent text-xs" value={a.text} onChange={e => updateItem('achievements', a.id, 'text', e.target.value)} />
            </EditorCard>
          ))}
        </SectionContainer>

        {/* LANGUAGES */}
        <SectionContainer title="Languages" icon={<Globe size={18}/>} onAdd={() => addItem('languages', { name: '', level: 'Native' })}>
          {data.languages.map(l => (
            <div key={l.id} className="flex gap-2 mb-2 group">
              <input placeholder="Lang" className="flex-1 bg-slate-50 dark:bg-slate-800 p-2 rounded text-xs" value={l.name} onChange={e => updateItem('languages', l.id, 'name', e.target.value)} />
              <button onClick={() => removeItem('languages', l.id)} className="text-red-400 group-hover:block hidden"><Trash2 size={14}/></button>
            </div>
          ))}
        </SectionContainer>

        {/* SKILLS */}
        <SectionContainer title="Skills" icon={<Award size={18}/>} onAdd={() => {}}>
           <div className="flex flex-wrap gap-2">
              {data.skills.map(s => <Chip key={s.id} label={s.name} onRemove={() => removeItem('skills', s.id)} />)}
              <input onKeyDown={e => { if(e.key === 'Enter' && e.currentTarget.value) { addItem('skills', { name: e.currentTarget.value }); e.currentTarget.value = ''; } }} placeholder="+ Skill" className="text-xs bg-transparent border-b outline-none w-16 p-1" />
           </div>
        </SectionContainer>

      </div>

      {/* PREVIEW PANEL */}
      <div className="flex-1 flex justify-center items-start p-10 bg-slate-200 dark:bg-[#0F0F13] overflow-y-auto">
        <div ref={previewRef} className="shadow-2xl">
          <RenderTemplate data={data} />
        </div>
      </div>
    </div>
  );
}

// --- TEMPLATE ENGINE ---

const RenderTemplate = ({ data }: { data: ResumeData }) => {
  switch (data.templateId) {
    case 'minimal': return <MinimalTemplate data={data} />;
    case 'columns': return <ColumnsTemplate data={data} />;
    case 'sidebar': return <SidebarTemplate data={data} />;
    case 'executive': return <ExecutiveTemplate data={data} />;
    default: return <ModernTemplate data={data} />;
  }
};

// --- INDIVIDUAL TEMPLATE COMPONENTS ---

const ModernTemplate = ({ data }: { data: ResumeData }) => (
  <div className="w-[800px] bg-white p-12 min-h-[1050px] font-serif text-black">
    <div className="text-center border-b-2 border-black pb-6 mb-6">
      <h1 className="text-4xl font-black uppercase tracking-tighter">{data.name || "NAME"}</h1>
      <div className="flex justify-center gap-4 text-[10px] font-bold text-slate-500 uppercase">
        <span>{data.email}</span> <span>{data.phone}</span> <span>{data.address}</span>
      </div>
    </div>
    <div className="space-y-6">
      <PreviewSection title="Experience">
        {data.experience.map(e => (
          <div key={e.id} className="mb-4">
            <div className="flex justify-between font-bold text-sm uppercase"><span>{e.role}</span><span>{e.duration}</span></div>
            <div className="italic text-indigo-700 font-bold text-xs mb-1">{e.company}</div>
            <p className="text-slate-600 text-xs text-justify">{e.desc}</p>
          </div>
        ))}
      </PreviewSection>
      <div className="grid grid-cols-2 gap-8">
        <div>
          <PreviewSection title="Education">
            {data.education.map(edu => <div key={edu.id} className="text-xs mb-2"><b>{edu.degree}</b><br/>{edu.school}</div>)}
          </PreviewSection>
          <PreviewSection title="Languages">
            <div className="flex flex-wrap gap-2 text-xs">{data.languages.map(l => <span key={l.id}>{l.name} ({l.level})</span>)}</div>
          </PreviewSection>
        </div>
        <div>
          <PreviewSection title="Skills">
             <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs">{data.skills.map(s => <span key={s.id}>• {s.name}</span>)}</div>
          </PreviewSection>
          <PreviewSection title="Achievements">
             {data.achievements.map(a => <div key={a.id} className="text-xs mb-1">• {a.text}</div>)}
          </PreviewSection>
        </div>
      </div>
    </div>
  </div>
);

const MinimalTemplate = ({ data }: { data: ResumeData }) => (
  <div className="w-[800px] bg-white p-12 min-h-[1050px] font-sans text-slate-800">
    <div className="mb-10 flex justify-between items-end border-b pb-6">
      <div>
        <h1 className="text-2xl font-light tracking-widest uppercase mb-1">{data.name || "NAME"}</h1>
        <p className="text-[10px] text-slate-400">{data.email} | {data.phone}</p>
      </div>
      <div className="text-[10px] text-slate-400 uppercase tracking-widest">Résumé</div>
    </div>
    <div className="grid grid-cols-4 gap-10">
      <div className="space-y-8">
        <div><h4 className="text-[10px] font-black uppercase mb-3 text-slate-300">Skills</h4>
        {data.skills.map(s => <div key={s.id} className="text-[10px] mb-1">{s.name}</div>)}</div>
        <div><h4 className="text-[10px] font-black uppercase mb-3 text-slate-300">Languages</h4>
        {data.languages.map(l => <div key={l.id} className="text-[10px] mb-1">{l.name}</div>)}</div>
      </div>
      <div className="col-span-3 space-y-8">
        <div><h4 className="text-[10px] font-black uppercase mb-4 text-indigo-600">Profile</h4><p className="text-xs leading-relaxed">{data.summary}</p></div>
        <div><h4 className="text-[10px] font-black uppercase mb-4 text-indigo-600">Work Experience</h4>
          {data.experience.map(e => <div key={e.id} className="mb-6"><h3 className="font-bold text-xs">{e.role} @ {e.company}</h3><p className="text-[10px] text-slate-400 mb-2 uppercase">{e.duration}</p><p className="text-xs text-slate-600">{e.desc}</p></div>)}
        </div>
      </div>
    </div>
  </div>
);

const ColumnsTemplate = ({ data }: { data: ResumeData }) => (
  <div className="w-[800px] bg-white flex min-h-[1050px] font-sans">
    <div className="w-1/3 bg-slate-100 p-8 space-y-8 border-r">
      <div className="mb-10">
        <h1 className="text-xl font-black uppercase mb-4 leading-tight">{data.name || "NAME"}</h1>
        <div className="text-[10px] space-y-2 opacity-70 font-bold uppercase">
          <p className="flex items-center gap-2"><Mail size={10}/> {data.email}</p>
          <p className="flex items-center gap-2"><Phone size={10}/> {data.phone}</p>
        </div>
      </div>
      <div>
        <h3 className="text-[10px] font-black uppercase border-b border-black pb-2 mb-4">Skills</h3>
        <div className="space-y-1">{data.skills.map(s => <div key={s.id} className="text-[10px] font-bold uppercase tracking-tighter opacity-70">{s.name}</div>)}</div>
      </div>
      <div>
        <h3 className="text-[10px] font-black uppercase border-b border-black pb-2 mb-4">Certificates</h3>
        {data.certificates.map(c => <div key={c.id} className="text-[10px] mb-2">{c.title}</div>)}
      </div>
    </div>
    <div className="w-2/3 p-10 space-y-8 text-black">
      <PreviewSection title="Experience">
        {data.experience.map(e => (
          <div key={e.id} className="mb-6">
            <h3 className="font-black text-xs uppercase tracking-tight">{e.role}</h3>
            <p className="text-[10px] font-bold text-indigo-600 mb-2">{e.company} | {e.duration}</p>
            <p className="text-xs text-slate-600">{e.desc}</p>
          </div>
        ))}
      </PreviewSection>
      <PreviewSection title="Key Projects">
        {data.projects.map(p => <div key={p.id} className="mb-3 text-xs"><b>{p.name}</b>: {p.tech}</div>)}
      </PreviewSection>
    </div>
  </div>
);

const SidebarTemplate = ({ data }: { data: ResumeData }) => (
  <div className="w-[800px] bg-white min-h-[1050px] font-sans flex border-l-[16px] border-indigo-600">
    <div className="flex-1 p-12 space-y-8">
      <div className="mb-10">
        <h1 className="text-4xl font-black mb-2">{data.name || "NAME"}</h1>
        <p className="text-sm font-bold text-indigo-600">{data.email} • {data.phone}</p>
      </div>
      <PreviewSection title="Professional Background">
        {data.experience.map(e => (
          <div key={e.id} className="mb-6 relative pl-6 border-l">
            <div className="absolute w-2 h-2 bg-indigo-600 rounded-full -left-[5px] top-1"></div>
            <h3 className="font-bold text-sm uppercase">{e.role}</h3>
            <div className="text-[10px] font-bold text-slate-400 mb-2 uppercase">{e.company} | {e.duration}</div>
            <p className="text-xs text-slate-600">{e.desc}</p>
          </div>
        ))}
      </PreviewSection>
    </div>
    <div className="w-64 bg-slate-50 p-8 space-y-8">
       <PreviewSection title="Tools"><div className="space-y-1">{data.skills.map(s => <div key={s.id} className="text-xs font-bold uppercase tracking-tighter opacity-70"># {s.name}</div>)}</div></PreviewSection>
       <PreviewSection title="Languages"><div className="space-y-1">{data.languages.map(l => <div key={l.id} className="text-xs font-bold uppercase tracking-tighter opacity-70"># {l.name}</div>)}</div></PreviewSection>
    </div>
  </div>
);

const ExecutiveTemplate = ({ data }: { data: ResumeData }) => (
  <div className="w-[800px] bg-[#FAF9F6] p-16 min-h-[1050px] font-serif text-slate-900 border-x-[1px] border-slate-300">
    <div className="flex justify-between items-center mb-12 border-b border-black pb-8">
      <h1 className="text-3xl font-bold tracking-tight uppercase">{data.name || "NAME"}</h1>
      <div className="text-[10px] text-right font-bold uppercase tracking-widest text-slate-400">
        <p>{data.email}</p><p>{data.address}</p>
      </div>
    </div>
    <div className="space-y-10">
      <div><h2 className="text-xs font-black uppercase mb-4 tracking-[0.3em]">Summary</h2><p className="text-sm italic font-medium">{data.summary}</p></div>
      <div><h2 className="text-xs font-black uppercase mb-4 tracking-[0.3em]">Chronology</h2>
        {data.experience.map(e => <div key={e.id} className="mb-6"><div className="flex justify-between font-bold text-sm"><span>{e.role}</span><span>{e.duration}</span></div><div className="text-xs font-bold text-indigo-900 mb-2 uppercase">{e.company}</div><p className="text-[11px] leading-relaxed">{e.desc}</p></div>)}
      </div>
      <div className="grid grid-cols-2 gap-8">
          <div><h2 className="text-xs font-black uppercase mb-4 tracking-[0.3em]">Highlights</h2>{data.achievements.map(a => <div key={a.id} className="text-xs mb-1">• {a.text}</div>)}</div>
          <div><h2 className="text-xs font-black uppercase mb-4 tracking-[0.3em]">Credentials</h2>{data.certificates.map(c => <div key={c.id} className="text-xs mb-1"><b>{c.title}</b></div>)}</div>
      </div>
    </div>
  </div>
);

// --- REUSABLE COMPONENTS ---

const PreviewSection = ({ title, children }: any) => (
  <div className="mb-6">
    <h2 className="text-[10px] font-black uppercase tracking-[0.2em] text-indigo-600 mb-3 border-b border-indigo-100 pb-1">{title}</h2>
    {children}
  </div>
);

const Input = ({ label, value, onChange }: any) => (
  <div className="space-y-1">
    <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest ml-1">{label}</label>
    <input className="w-full p-2 bg-slate-50 dark:bg-[#1E1E24] border dark:border-slate-800 rounded-lg text-xs outline-none focus:ring-1 focus:ring-indigo-500 transition-all" value={value} onChange={(e)=>onChange(e.target.value)} />
  </div>
);

const SectionHeader = ({ icon, title }: any) => (
  <div className="flex items-center gap-2 text-indigo-600 font-black uppercase tracking-widest text-[11px]">
    {icon} <span>{title}</span>
  </div>
);

const SectionContainer = ({ title, icon, onAdd, children }: any) => (
  <div className="space-y-4">
    <div className="flex justify-between items-center">
      <SectionHeader icon={icon} title={title} />
      {onAdd && <button onClick={onAdd} className="text-indigo-500 hover:scale-110 transition-transform"><PlusCircle size={20}/></button>}
    </div>
    {children}
  </div>
);

const EditorCard = ({ children, onRemove }: any) => (
  <div className="p-4 border dark:border-slate-800 rounded-2xl relative group bg-white dark:bg-[#131318]">
    <button onClick={onRemove} className="absolute -top-2 -right-2 bg-white dark:bg-slate-800 shadow-md border p-1 rounded-full text-red-500 opacity-0 group-hover:opacity-100 transition-opacity z-10"><Trash2 size={12}/></button>
    {children}
  </div>
);

const Chip = ({ label, onRemove }: any) => (
  <span className="bg-indigo-50 dark:bg-slate-800 text-indigo-600 px-3 py-1 rounded-full text-[10px] font-bold flex items-center gap-2">
    {label} <button onClick={onRemove}><Trash2 size={10}/></button>
  </span>
);
const handleSave = () => {
  // 1. Get existing resumes from the dashboard
  const allResumes = JSON.parse(localStorage.getItem("resume_dashboard") || "[]");
  
  // 2. Prepare the updated object
  const updatedResume = { 
    ...data, // Current builder state
    updatedAt: new Date().toLocaleDateString() 
  };
  
  // 3. Find if this resume already exists in the list
  const index = allResumes.findIndex((r: any) => r.id === data.id);
  
  let newList;
  if (index > -1) {
    // Replace existing
    newList = allResumes.map((r: any) => r.id === data.id ? updatedResume : r);
  } else {
    // Add as new (this happens when creating from scratch)
    newList = [updatedResume, ...allResumes];
  }

  // 4. Write back to the exact same key the dashboard uses
  localStorage.setItem("resume_dashboard", JSON.stringify(newList));
  
  // 5. Navigate back
  onBack();
};