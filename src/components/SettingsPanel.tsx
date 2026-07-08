import { Settings, Info, RefreshCw, Key, Shield, HelpCircle, HardDrive } from "lucide-react";
import { useState, useEffect } from "react";

interface SettingsPanelProps {
  onClearDatabase: () => void;
}

export default function SettingsPanel({ onClearDatabase }: SettingsPanelProps) {
  const [systemHealth, setSystemHealth] = useState<any>({
    status: "loading",
    geminiConfigured: false,
    databasePath: ""
  });
  const [loading, setLoading] = useState(false);

  async function checkHealth() {
    setLoading(true);
    try {
      const res = await fetch("/api/health");
      const data = await res.json();
      setSystemHealth(data);
    } catch (err) {
      console.error(err);
      setSystemHealth({ status: "error", geminiConfigured: false });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    checkHealth();
  }, []);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="border-b border-slate-200/60 dark:border-slate-700/50 pb-4">
        <h3 className="text-lg font-bold font-display text-slate-800 dark:text-white flex items-center space-x-2">
          <Settings size={20} className="text-indigo-500" />
          <span>System Settings & ATS Manual</span>
        </h3>
        <p className="text-xs text-slate-500 mt-1">Configure parameters, inspect API configurations, and read the ATS guidelines.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* API Health & Configuration Status */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/60 dark:border-slate-700/50 shadow-lg shadow-slate-900/5 dark:shadow-slate-950/20">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4 flex items-center justify-between">
              <span className="flex items-center space-x-2">
                <Shield size={16} className="text-indigo-500" />
                <span>API & Core Integration</span>
              </span>
              <button 
                onClick={checkHealth}
                disabled={loading}
                className="text-slate-400 hover:text-indigo-500 transition-colors p-1"
                title="Refresh Health Status"
              >
                <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              </button>
            </h4>

            <div className="space-y-4">
              <div>
                <p className="text-xs text-slate-400 font-medium">Gemini 3.5 LLM Status</p>
                <div className="mt-1 flex items-center space-x-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${systemHealth.geminiConfigured ? "bg-emerald-500" : "bg-amber-500"}`} />
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    {systemHealth.geminiConfigured ? "Fully Connected (Gemini 3.5 Flash)" : "Pending Configuration"}
                  </span>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400 font-medium">Database Type</p>
                <div className="mt-1 flex items-center space-x-2 text-slate-700 dark:text-slate-300">
                  <HardDrive size={14} className="text-indigo-400" />
                  <span className="text-xs font-mono bg-slate-100 dark:bg-[#0F172A] px-2.5 py-0.5 rounded border border-slate-200/50 dark:border-slate-700/40">
                    SQLite Simulation / Document Store
                  </span>
                </div>
                <p className="text-[10px] text-slate-400 mt-1">
                  Resumes and evaluations are automatically persisted on the server filesystem.
                </p>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    if (confirm("Are you sure you want to delete all candidates and job descriptions? This cannot be undone.")) {
                      onClearDatabase();
                    }
                  }}
                  className="w-full text-xs text-rose-500 hover:text-white border border-rose-200 dark:border-rose-900/60 hover:bg-rose-500 hover:border-rose-500 py-2.5 px-3 rounded-xl font-medium transition-all"
                >
                  Clear System History
                </button>
              </div>
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-[#0F172A]/40 p-5 rounded-2xl text-xs text-slate-500 space-y-2 border border-slate-200/50 dark:border-slate-700/30">
            <div className="flex items-start space-x-2">
              <Key size={14} className="text-indigo-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-semibold text-slate-600 dark:text-slate-400">API Credentials</p>
                <p className="mt-0.5">
                  AI Studio automatically injects your <strong>GEMINI_API_KEY</strong> at runtime. You do not need to paste keys into the interface. View/manage your keys in the <strong>Settings &gt; Secrets</strong> panel of the AI Studio UI.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ATS Knowledge Manual */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/60 dark:border-slate-700/50 shadow-lg shadow-slate-900/5 dark:shadow-slate-950/20">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4 flex items-center space-x-2">
              <Info size={16} className="text-indigo-500" />
              <span>Recruitment Assistant User Manual</span>
            </h4>

            <div className="prose prose-slate dark:prose-invert max-w-none text-xs text-slate-500 dark:text-slate-400 space-y-4">
              <div>
                <h5 className="font-semibold text-slate-700 dark:text-slate-200 text-xs">1. Resume Text Extraction</h5>
                <p className="mt-1">
                  The system extracts full text from uploaded files.
                </p>
                <ul className="list-disc pl-4 mt-1 space-y-0.5">
                  <li><strong>PDF files:</strong> Decoded using standard vector text positioning tools to maintain sentence boundaries.</li>
                  <li><strong>DOCX files:</strong> Transpiled using pure HTML character runs to preserve bullets and paragraphs.</li>
                  <li><strong>Plain TXT files:</strong> Rendered directly with UTF-8 support.</li>
                </ul>
              </div>

              <div>
                <h5 className="font-semibold text-slate-700 dark:text-slate-200 text-xs">2. Dynamic Parsing & Structure</h5>
                <p className="mt-1">
                  Our core parser uses Gemini 3.5 to intelligently identify and map fields: contact details, professional experience timelines, educational histories, technical skills lists, certifications, and links. It bypasses rigid tables, headers/footers, and complex multi-column boundaries that traditional parsers usually fail on.
                </p>
              </div>

              <div>
                <h5 className="font-semibold text-slate-700 dark:text-slate-200 text-xs">3. ATS Compatibility Scoring Algorithm</h5>
                <p className="mt-1">
                  The ATS compatibility score is evaluated across five critical parameters:
                </p>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  <div className="p-3 bg-slate-50 dark:bg-[#0F172A]/40 rounded-xl border border-slate-200/50 dark:border-slate-700/30">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">Skills Match (35%)</span>
                    <p className="mt-0.5 text-[10px]">Overlapping essential skills, synonymous skill identification, and tech stack alignment.</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-[#0F172A]/40 rounded-xl border border-slate-200/50 dark:border-slate-700/30">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">Experience Match (25%)</span>
                    <p className="mt-0.5 text-[10px]">Seniority level, role responsibilities, job duration, and domain relevance.</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-[#0F172A]/40 rounded-xl border border-slate-200/50 dark:border-slate-700/30">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">Education Match (15%)</span>
                    <p className="mt-0.5 text-[10px]">Degree alignment, major relevance, and university level match.</p>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-[#0F172A]/40 rounded-xl border border-slate-200/50 dark:border-slate-700/30">
                    <span className="font-semibold text-slate-600 dark:text-slate-300">Keywords & Formatting (25%)</span>
                    <p className="mt-0.5 text-[10px]">Presence of standard job-specific terms and resume logical layout consistency.</p>
                  </div>
                </div>
              </div>

              <div>
                <h5 className="font-semibold text-slate-700 dark:text-slate-200 text-xs">4. Copyable Improved Summaries & Project Scopes</h5>
                <p className="mt-1">
                  The AI Recommendation engine analyzes skills gaps to suggest hands-on open-source projects the candidate can build. It also provides a ready-made copyable summary tailored specifically to the targeted role's keywords to help candidates land callbacks.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
