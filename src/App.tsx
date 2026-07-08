import React, { useState, useEffect, useRef } from "react";
import { Candidate, JobDescription } from "./types";
import DashboardStats from "./components/DashboardStats";
import SettingsPanel from "./components/SettingsPanel";
import CandidateDetailsModal from "./components/CandidateDetailsModal";
import SideBySideCompare from "./components/SideBySideCompare";
import { 
  Upload, Search, FileText, ChevronRight, Briefcase, Plus, AlertCircle,
  TrendingUp, Trash2, ShieldCheck, Sun, Moon, HelpCircle, Loader2, Sparkles, CheckSquare
} from "lucide-react";

export default function App() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [jds, setJds] = useState<JobDescription[]>([]);
  const [selectedJdId, setSelectedJdId] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"resumes" | "analytics" | "manual">("resumes");
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  
  // Modals & Panels State
  const [selectedCandidate, setSelectedCandidate] = useState<Candidate | null>(null);
  const [selectedCompareIds, setSelectedCompareIds] = useState<string[]>([]);
  const [showCompareView, setShowCompareView] = useState<boolean>(false);

  // Search & Filters State
  const [searchTerm, setSearchTerm] = useState("");
  const [scoreFilter, setScoreFilter] = useState<"all" | "high" | "mid" | "low">("all");

  // Loaders
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [savingJd, setSavingJd] = useState(false);
  const [screeningIds, setScreeningIds] = useState<string[]>([]);

  // Input Fields
  const [jdTitle, setJdTitle] = useState("");
  const [jdText, setJdText] = useState("");
  const [isAddingJd, setIsAddingJd] = useState(false);

  // Custom Toast State
  const [toasts, setToasts] = useState<{ id: string; message: string; type: "success" | "error" | "info" }[]>([]);

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Trigger custom toast alert
  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // 1. Fetch initial data from server
  async function loadData() {
    try {
      const cRes = await fetch("/api/candidates");
      const cData = await cRes.json();
      setCandidates(cData);

      const jRes = await fetch("/api/jds");
      const jData = await jRes.json();
      setJds(jData);
      
      if (jData.length > 0) {
        setSelectedJdId(jData[0].id);
      }
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
      showToast("Could not communicate with the backend. Make sure the server is booted.", "error");
    }
  }

  useEffect(() => {
    loadData();
    // Load theme from localStorage if any
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "light" || savedTheme === "dark") {
      setTheme(savedTheme);
    }
  }, []);

  // Update HTML class for dark theme
  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  // Toggle Theme
  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  // 2. Clear entire database helper
  async function clearAllDatabase() {
    try {
      const candidatesToDel = [...candidates];
      const jdsToDel = [...jds];
      
      // Delete candidates
      for (const cand of candidatesToDel) {
        await fetch(`/api/candidates/${cand.id}`, { method: "DELETE" });
      }
      
      // Delete JDs
      for (const jd of jdsToDel) {
        await fetch(`/api/jds/${jd.id}`, { method: "DELETE" });
      }

      setCandidates([]);
      setJds([]);
      setSelectedJdId("");
      setSelectedCompareIds([]);
      showToast("Cleared system database and files successfully", "success");
    } catch (err) {
      console.error(err);
      showToast("Failed to clear some tables", "error");
    }
  }

  // 3. Delete Candidate
  async function handleDeleteCandidate(id: string) {
    try {
      const res = await fetch(`/api/candidates/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      
      setCandidates((prev) => prev.filter((c) => c.id !== id));
      setSelectedCompareIds((prev) => prev.filter((cid) => cid !== id));
      showToast("Candidate removed successfully", "success");
    } catch (err) {
      showToast("Failed to remove candidate profile", "error");
    }
  }

  // 4. Save Job Description
  async function handleAddJobDescription(e: React.FormEvent) {
    e.preventDefault();
    if (!jdText.trim()) return;

    setSavingJd(true);
    try {
      const res = await fetch("/api/jds", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: jdTitle, text: jdText }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to parse job description");
      }

      const newJd = await res.json();
      setJds((prev) => [newJd, ...prev]);
      setSelectedJdId(newJd.id);
      setJdTitle("");
      setJdText("");
      setIsAddingJd(false);
      showToast(`Extracted job profile successfully: ${newJd.title}`, "success");
    } catch (error: any) {
      showToast(error.message || "Failed to compile Job Description", "error");
    } finally {
      setSavingJd(false);
    }
  }

  // 5. File Upload Handler (PDF/DOCX/TXT)
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    setUploadStatus(`Reading ${files.length} resume(s)...`);

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploadStatus(`Parsing file ${i + 1}/${files.length}: ${file.name}...`);

      try {
        const base64Data = await convertToBase64(file);
        const res = await fetch("/api/upload-resume", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            fileName: file.name,
            fileType: file.type,
            fileData: base64Data,
          }),
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Failed to upload file");
        }

        const candidate = await res.json();
        setCandidates((prev) => [candidate, ...prev]);
        showToast(`Parsed resume details: ${candidate.name}`, "success");
      } catch (err: any) {
        console.error(err);
        showToast(`Error reading ${file.name}: ${err.message}`, "error");
      }
    }

    setUploading(false);
    setUploadStatus("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Helper to convert File to Base64 String
  const convertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = reader.result as string;
        // Strip the data:application/pdf;base64, header prefix to get raw base64 body
        const rawBase64 = base64String.split(",")[1];
        resolve(rawBase64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // 6. Run Screening & ATS Match
  async function handleScreenCandidate(candId: string) {
    if (!selectedJdId) {
      showToast("Please add or select a Job Description first.", "info");
      return;
    }

    setScreeningIds((prev) => [...prev, candId]);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ candidateId: candId, jdId: selectedJdId }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Analysis failed");
      }

      const updatedCandidate = await res.json();
      setCandidates((prev) => prev.map((c) => (c.id === candId ? updatedCandidate : c)));
      showToast(`Evaluated ${updatedCandidate.name} against Job Description!`, "success");
    } catch (err: any) {
      console.error(err);
      showToast(err.message || "Failed to analyze resume match.", "error");
    } finally {
      setScreeningIds((prev) => prev.filter((id) => id !== candId));
    }
  }

  // Drag & drop support
  const [dragActive, setDragActive] = useState(false);
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFiles = Array.from(e.dataTransfer.files) as File[];
      setUploading(true);
      setUploadStatus(`Processing ${droppedFiles.length} dropped file(s)...`);

      for (let i = 0; i < droppedFiles.length; i++) {
        const file = droppedFiles[i];
        try {
          const base64Data = await convertToBase64(file);
          const res = await fetch("/api/upload-resume", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              fileName: file.name,
              fileType: file.type,
              fileData: base64Data,
            }),
          });
          
          if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error || "Parser failed");
          }
          
          const candidate = await res.json();
          setCandidates((prev) => [candidate, ...prev]);
          showToast(`Parsed resume details: ${candidate.name}`, "success");
        } catch (err: any) {
          showToast(`Could not parse ${file.name}: ${err.message}`, "error");
        }
      }
      setUploading(false);
      setUploadStatus("");
    }
  };

  // Compare candidates checklist trigger
  const handleSelectCompare = (candId: string) => {
    setSelectedCompareIds((prev) => {
      if (prev.includes(candId)) {
        return prev.filter((id) => id !== candId);
      } else {
        if (prev.length >= 4) {
          showToast("You can compare up to 4 candidates side-by-side.", "info");
          return prev;
        }
        return [...prev, candId];
      }
    });
  };

  // Searching & Filtering list
  const filteredCandidates = candidates.filter((c) => {
    const matchSearch = 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.skills.some((s) => s.toLowerCase().includes(searchTerm.toLowerCase()));

    if (!matchSearch) return false;

    if (scoreFilter === "all") return true;
    
    const score = c.analysis?.overallScore || 0;
    if (scoreFilter === "high") return score >= 80;
    if (scoreFilter === "mid") return score >= 55 && score < 80;
    if (scoreFilter === "low") return score > 0 && score < 55;
    
    return true;
  });

  const activeJd = jds.find((j) => j.id === selectedJdId);

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-[#0F172A] font-sans text-slate-700 dark:text-slate-200 transition-colors duration-200">
      
      {/* Dynamic Toast Messages */}
      <div className="fixed top-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div 
            key={toast.id}
            className={`pointer-events-auto max-w-sm p-4 rounded-2xl shadow-xl border text-xs font-semibold flex items-center space-x-2.5 animate-slide-in ${
              toast.type === "success" 
                ? "bg-emerald-50 dark:bg-emerald-950/90 text-emerald-800 dark:text-emerald-300 border-emerald-100 dark:border-emerald-900/50"
                : toast.type === "error"
                ? "bg-rose-50 dark:bg-rose-950/90 text-rose-800 dark:text-rose-300 border-rose-100 dark:border-rose-900/50"
                : "bg-indigo-50 dark:bg-indigo-950/90 text-indigo-800 dark:text-indigo-300 border-indigo-100 dark:border-indigo-900/50"
            }`}
          >
            {toast.type === "success" && <ShieldCheck size={16} className="text-emerald-500" />}
            {toast.type === "error" && <AlertCircle size={16} className="text-rose-500" />}
            {toast.type === "info" && <HelpCircle size={16} className="text-indigo-500" />}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {/* Persistent Sticky Navbar */}
      <nav className="sticky top-0 z-40 bg-white/80 dark:bg-[#1E293B]/85 backdrop-blur-md border-b border-slate-200/60 dark:border-slate-700/50 shadow-sm shadow-slate-900/5 dark:shadow-slate-950/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center text-white shadow-lg shadow-indigo-500/25">
                <Sparkles size={18} />
              </div>
              <div>
                <span className="text-sm font-bold font-display tracking-tight text-slate-800 dark:text-white">Freaky's Resume Screener</span>
                <p className="text-[10px] text-slate-400 dark:text-slate-400 font-mono tracking-widest leading-none mt-0.5">ATS SCREENER</p>
              </div>
            </div>

            {/* Menu options */}
            <div className="flex items-center space-x-1">
              {[
                { id: "resumes", label: "Evaluations & Pools" },
                { id: "analytics", label: "Dashboard Analytics" },
                { id: "manual", label: "Documentation" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id as any);
                    setShowCompareView(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold tracking-tight transition-all border ${
                    activeTab === tab.id && !showCompareView
                      ? "bg-indigo-500/10 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-500/20 shadow-xs"
                      : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/50"
                  }`}
                >
                  {tab.label}
                </button>
              ))}

              <div className="h-4 w-px bg-slate-200 dark:bg-slate-800 mx-2" />

              <button 
                onClick={toggleTheme}
                className="p-2 text-slate-400 hover:text-indigo-500 dark:hover:text-indigo-400 transition-colors rounded-lg"
                title="Toggle Theme"
              >
                {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header Landing Panel */}
        <div className="mb-8">
          <h1 className="text-2xl font-black font-display tracking-tight text-slate-800 dark:text-white">
            AI Resume Screening & Skill Matching System
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Accelerate your recruiting workflow with semantic ATS scoring, instant skill overlap matrices, and detailed interview coaching scenarios powered by Gemini.
          </p>
        </div>

        {/* Dynamic Side-by-Side compare View Override */}
        {showCompareView ? (
          <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/60 dark:border-slate-700/50 shadow-xl shadow-slate-900/5 dark:shadow-slate-950/20">
            <SideBySideCompare 
              candidates={candidates.filter((c) => selectedCompareIds.includes(c.id))} 
              onClose={() => setShowCompareView(false)} 
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Sidebar Pane: Job Descriptions Workspace */}
            <div className="lg:col-span-4 space-y-6">
              
              <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/60 dark:border-slate-700/50 shadow-md shadow-slate-900/5 dark:shadow-slate-950/20">
                <div className="flex justify-between items-center mb-4 border-b border-slate-100 dark:border-slate-700/50 pb-2">
                  <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center space-x-1.5">
                    <Briefcase size={13} className="text-indigo-500" />
                    <span>Role Profiles</span>
                  </h3>
                  <button
                    onClick={() => setIsAddingJd(!isAddingJd)}
                    className="text-[10px] font-bold text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center space-x-1"
                  >
                    <Plus size={11} />
                    <span>{isAddingJd ? "Cancel" : "Add Role"}</span>
                  </button>
                </div>

                {isAddingJd ? (
                  <form onSubmit={handleAddJobDescription} className="space-y-4">
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Role Title</label>
                      <input 
                        type="text" 
                        placeholder="e.g. Senior Full Stack Engineer"
                        value={jdTitle}
                        onChange={(e) => setJdTitle(e.target.value)}
                        className="w-full mt-1 px-3 py-2 text-xs bg-slate-50 dark:bg-[#0F172A] border border-slate-200/60 dark:border-slate-700/50 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-100"
                        required
                      />
                    </div>
                    <div>
                      <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Job Description Text</label>
                      <textarea
                        rows={7}
                        placeholder="Paste full responsibilities, experience thresholds, and skill sets here..."
                        value={jdText}
                        onChange={(e) => setJdText(e.target.value)}
                        className="w-full mt-1 p-3 text-xs bg-slate-50 dark:bg-[#0F172A] border border-slate-200/60 dark:border-slate-700/50 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-100 resize-none leading-relaxed"
                        required
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={savingJd}
                      className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 disabled:bg-indigo-400/80 text-white font-semibold text-xs rounded-xl flex items-center justify-center space-x-1.5 transition-colors shadow-sm"
                    >
                      {savingJd ? (
                        <>
                          <Loader2 size={13} className="animate-spin" />
                          <span>Extracting Skills (Gemini)...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles size={13} />
                          <span>Compile & Save Role Profile</span>
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <div className="space-y-4">
                    {jds.length > 0 ? (
                      <div>
                        <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Target Job Profile</label>
                        <select
                          value={selectedJdId}
                          onChange={(e) => setSelectedJdId(e.target.value)}
                          className="w-full mt-1 px-3 py-2 text-xs bg-slate-50 dark:bg-[#0F172A] border border-slate-200/60 dark:border-slate-700/50 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-100 font-medium"
                        >
                          {jds.map((j) => (
                            <option key={j.id} value={j.id}>{j.title}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <div className="text-center p-6 bg-slate-50 dark:bg-[#0F172A]/30 rounded-xl text-xs text-slate-400 border border-dashed border-slate-200/60 dark:border-slate-700">
                        <AlertCircle size={20} className="mx-auto mb-2 text-indigo-400" />
                        <p>No job descriptions compiled yet.</p>
                        <button
                          onClick={() => setIsAddingJd(true)}
                          className="mt-2 text-[10px] font-bold text-indigo-500 hover:underline"
                        >
                          Add one now
                        </button>
                      </div>
                    )}

                    {/* Active Job Profile visual details */}
                    {activeJd && (
                      <div className="bg-slate-50 dark:bg-[#0F172A]/40 p-4 border border-slate-200/60 dark:border-slate-700/30 rounded-2xl space-y-3">
                        <div className="flex justify-between items-start">
                          <span className="text-[9px] uppercase font-bold tracking-widest text-indigo-500 font-mono bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded">Extracted Details</span>
                          <button
                            onClick={async () => {
                              if (confirm("Delete this Job Description?")) {
                                const id = activeJd.id;
                                await fetch(`/api/jds/${id}`, { method: "DELETE" });
                                setJds((prev) => prev.filter((j) => j.id !== id));
                                if (jds.length > 1) {
                                  setSelectedJdId(jds.find(j => j.id !== id)?.id || "");
                                } else {
                                  setSelectedJdId("");
                                }
                                showToast("Removed job description", "success");
                              }
                            }}
                            className="text-slate-400 hover:text-rose-500 transition-colors p-1"
                            title="Delete JD"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold text-slate-400">Experience Threshold</p>
                          <p className="text-xs font-semibold mt-0.5">{activeJd.experienceRequired}</p>
                        </div>

                        <div>
                          <p className="text-[10px] font-bold text-slate-400">Extracted Skills Checklist ({activeJd.extractedSkills.length})</p>
                          <div className="flex flex-wrap gap-1 mt-1.5">
                            {activeJd.extractedSkills.map((s, idx) => (
                              <span key={idx} className="bg-slate-100 dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded text-[9px] border border-slate-200/60 dark:border-slate-700/40">
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Right Pane: Dynamic Navigation Workspace */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* Resumes Pool Workspace */}
              {activeTab === "resumes" && (
                <div className="space-y-6">
                  
                  {/* Interactive Drag & Drop Box */}
                  <div 
                    onDragEnter={handleDrag}
                    onDragOver={handleDrag}
                    onDragLeave={handleDrag}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all duration-200 ${
                      dragActive 
                        ? "border-indigo-500 bg-indigo-500/10" 
                        : "border-slate-200 dark:border-slate-700/50 bg-white dark:bg-[#1E293B] hover:border-indigo-400 hover:bg-slate-50 dark:hover:bg-[#1E293B]/70 shadow-lg shadow-slate-900/5 dark:shadow-slate-950/20"
                    }`}
                  >
                    <input 
                      type="file" 
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                      multiple
                      accept=".pdf,.docx,.txt"
                      className="hidden" 
                    />
                    
                    <div className="space-y-3">
                      <div className="w-12 h-12 bg-indigo-500/10 text-indigo-500 rounded-xl flex items-center justify-center mx-auto shadow-sm">
                        <Upload size={20} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          Drag & drop resume files here, or <span className="text-indigo-500 underline">browse</span>
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1">
                          Supports PDF, DOCX, or TXT formats. Max 4 files at once.
                        </p>
                      </div>
                    </div>

                    {uploading && (
                      <div className="mt-4 p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl flex items-center justify-center space-x-2 text-xs font-medium text-indigo-600 dark:text-indigo-300 animate-pulse">
                        <Loader2 size={14} className="animate-spin" />
                        <span>{uploadStatus}</span>
                      </div>
                    )}
                  </div>

                  {/* Search, Filter & Bulk Compare Bar */}
                  <div className="bg-white dark:bg-[#1E293B] p-4 rounded-3xl border border-slate-200/60 dark:border-slate-700/50 shadow-md shadow-slate-900/5 dark:shadow-slate-950/20 flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="flex flex-1 items-center space-x-2.5 max-w-md">
                      <div className="relative flex-1">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search candidates by name, email, or skill..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-[#0F172A] border border-slate-200/60 dark:border-slate-700/50 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-100"
                        />
                      </div>
                      <select
                        value={scoreFilter}
                        onChange={(e) => setScoreFilter(e.target.value as any)}
                        className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-[#0F172A] border border-slate-200/60 dark:border-slate-700/50 rounded-xl focus:outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-100 font-semibold"
                      >
                        <option value="all">All Match Scores</option>
                        <option value="high">Excellent (&ge;80%)</option>
                        <option value="mid">Good/Average (55%-79%)</option>
                        <option value="low">Needs Improve (&lt;55%)</option>
                      </select>
                    </div>

                    {selectedCompareIds.length > 0 && (
                      <button
                        onClick={() => setShowCompareView(true)}
                        className="text-xs bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-1.5 px-4 rounded-xl shadow-md transition-colors flex items-center space-x-1.5 self-start md:self-auto"
                      >
                        <CheckSquare size={13} />
                        <span>Compare Selected Resumes ({selectedCompareIds.length})</span>
                      </button>
                    )}
                  </div>

                  {/* Resumes grid lists */}
                  {filteredCandidates.length > 0 ? (
                    <div className="bg-white dark:bg-[#1E293B] rounded-3xl border border-slate-200/60 dark:border-slate-700/50 overflow-hidden shadow-lg shadow-slate-900/5 dark:shadow-slate-950/20">
                      <div className="divide-y divide-slate-200/60 dark:divide-slate-700/50">
                        {filteredCandidates.map((c) => {
                          const isScreening = screeningIds.includes(c.id);
                          const isSelectedForCompare = selectedCompareIds.includes(c.id);

                          return (
                            <div key={c.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-[#0F172A]/40 transition-colors">
                              
                              <div className="flex items-start space-x-3.5">
                                {/* Compare Selector checkbox */}
                                <input
                                  type="checkbox"
                                  checked={isSelectedForCompare}
                                  onChange={() => handleSelectCompare(c.id)}
                                  className="w-3.5 h-3.5 mt-1 text-indigo-500 border-slate-300 rounded focus:ring-indigo-500 dark:border-slate-700 cursor-pointer"
                                />

                                <div className="space-y-1.5 max-w-lg">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 font-display">
                                      {c.name}
                                    </h4>
                                    <span className="text-[9px] font-mono text-slate-400 bg-slate-100 dark:bg-[#0F172A] px-1.5 py-0.5 rounded border border-slate-200/60 dark:border-slate-700/40">
                                      {c.fileName}
                                    </span>
                                  </div>

                                  <p className="text-[10px] text-slate-400 font-semibold truncate">
                                    {c.email || "No contact email"} | {c.phone || "No contact phone"}
                                  </p>

                                  {/* Top extracted skills */}
                                  <div className="flex flex-wrap gap-1">
                                    {c.skills.slice(0, 5).map((s, idx) => (
                                      <span key={idx} className="bg-slate-100 dark:bg-[#0F172A] text-slate-500 dark:text-slate-300 px-2 py-0.5 rounded text-[9px] border border-slate-200/60 dark:border-slate-700/40">
                                        {s}
                                      </span>
                                    ))}
                                    {c.skills.length > 5 && (
                                      <span className="text-[9px] text-slate-400 self-center pl-1">
                                        +{c.skills.length - 5} skills
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Candidate scores & operations */}
                              <div className="flex items-center space-x-3 self-end md:self-auto">
                                {c.analysis ? (
                                  <div className="text-right">
                                    <button
                                      onClick={() => setSelectedCandidate(c)}
                                      className="flex items-center space-x-1.5 px-3.5 py-1.5 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-xl hover:bg-indigo-500/20 font-semibold text-xs border border-indigo-500/25 transition-all shadow-xs"
                                    >
                                      <span>Match: <strong className="font-mono">{c.analysis.overallScore}%</strong></span>
                                      <ChevronRight size={13} />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => handleScreenCandidate(c.id)}
                                    disabled={isScreening || !selectedJdId}
                                    className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 disabled:bg-slate-200 dark:disabled:bg-[#1E293B] disabled:text-slate-400 font-semibold text-xs text-white rounded-xl flex items-center space-x-1 transition-colors shadow-sm cursor-pointer"
                                  >
                                    {isScreening ? (
                                      <>
                                        <Loader2 size={12} className="animate-spin" />
                                        <span>Screening (Gemini)...</span>
                                      </>
                                    ) : (
                                      <>
                                        <TrendingUp size={12} />
                                        <span>Screen Candidate</span>
                                      </>
                                    )}
                                  </button>
                                )}

                                <button
                                  onClick={() => handleDeleteCandidate(c.id)}
                                  className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-lg transition-colors"
                                  title="Remove resume"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>

                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="text-center p-12 bg-white dark:bg-slate-900/40 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs max-w-md mx-auto">
                      <FileText size={32} className="mx-auto mb-3 text-indigo-400" />
                      <p className="font-bold text-slate-600 dark:text-slate-300 text-xs">No resumes available</p>
                      <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                        Please upload some candidates' PDF/DOCX resumes above or refine your search parameters.
                      </p>
                    </div>
                  )}

                </div>
              )}

              {/* Analytics tab layout */}
              {activeTab === "analytics" && (
                <div className="bg-white dark:bg-slate-900/40 p-6 rounded-2xl border border-slate-100 dark:border-slate-800/80 shadow-xs">
                  <DashboardStats candidates={candidates} />
                </div>
              )}

              {/* Documentation tab layout */}
              {activeTab === "manual" && (
                <SettingsPanel onClearDatabase={clearAllDatabase} />
              )}

            </div>
          </div>
        )}
      </main>

      {/* Candidate Details modal overlay */}
      {selectedCandidate && (
        <CandidateDetailsModal 
          candidate={selectedCandidate} 
          onClose={() => setSelectedCandidate(null)} 
        />
      )}
    </div>
  );
}
