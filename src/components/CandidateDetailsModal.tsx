import { useState } from "react";
import { Candidate, AnalysisResult } from "../types";
import { 
  X, Mail, Phone, Linkedin, Github, Globe, Award, Copy, Check,
  Briefcase, BookOpen, MessageSquare, ListTodo, Clipboard, Sparkles
} from "lucide-react";

interface CandidateDetailsModalProps {
  candidate: Candidate;
  onClose: () => void;
}

export default function CandidateDetailsModal({ candidate, onClose }: CandidateDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<"skills" | "tips" | "projects" | "interview" | "raw">("skills");
  const [copied, setCopied] = useState(false);

  const { analysis } = candidate;

  // Render overall score indicator styling
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-500 border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20";
    if (score >= 60) return "text-blue-500 border-blue-500 bg-blue-50 dark:bg-blue-950/20";
    if (score >= 40) return "text-amber-500 border-amber-500 bg-amber-50 dark:bg-amber-950/20";
    return "text-rose-500 border-rose-500 bg-rose-50 dark:bg-rose-950/20";
  };

  const handleCopySummary = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!analysis) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A]/85 backdrop-blur-md flex justify-center items-center p-4 overflow-y-auto animate-fade-in">
      <div className="bg-white dark:bg-[#1E293B] rounded-3xl shadow-2xl w-full max-w-5xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200/60 dark:border-slate-700/50">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-200/60 dark:border-slate-700/50 flex justify-between items-start bg-slate-50/50 dark:bg-[#0F172A]/30">
          <div>
            <div className="flex items-center space-x-3">
              <h2 className="text-xl font-bold font-display text-slate-800 dark:text-white">
                {candidate.name}
              </h2>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold font-mono ${getScoreColor(analysis.overallScore)}`}>
                Score: {analysis.overallScore}%
              </span>
            </div>
            
            <p className="text-xs text-indigo-500 font-semibold mt-1">
              Screened against: <span className="font-semibold">{analysis.jobTitle}</span>
            </p>

            {/* Candidate Contacts */}
            <div className="flex flex-wrap gap-4 mt-3 text-slate-500 text-xs">
              {candidate.email && (
                <span className="flex items-center space-x-1.5">
                  <Mail size={13} className="text-slate-400" />
                  <span>{candidate.email}</span>
                </span>
              )}
              {candidate.phone && (
                <span className="flex items-center space-x-1.5">
                  <Phone size={13} className="text-slate-400" />
                  <span>{candidate.phone}</span>
                </span>
              )}
              <div className="flex items-center space-x-3">
                {candidate.links?.linkedin && (
                  <a href={candidate.links.linkedin} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-500 transition-colors">
                    <Linkedin size={15} />
                  </a>
                )}
                {candidate.links?.github && (
                  <a href={candidate.links.github} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors">
                    <Github size={15} />
                  </a>
                )}
                {candidate.links?.portfolio && (
                  <a href={candidate.links.portfolio} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-indigo-500 transition-colors">
                    <Globe size={15} />
                  </a>
                )}
              </div>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 bg-slate-100 dark:bg-[#0F172A] hover:bg-slate-200 dark:hover:bg-[#0F172A]/80 text-slate-500 hover:text-slate-800 dark:hover:text-white rounded-full transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* ATS Score Breakdown Card Grid */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: "Skills Match", value: analysis.skillsMatchScore, color: "text-emerald-500 bg-emerald-500/10" },
              { label: "Experience Match", value: analysis.experienceMatchScore, color: "text-blue-500 bg-blue-500/10" },
              { label: "Education Match", value: analysis.educationMatchScore, color: "text-indigo-500 bg-indigo-500/10" },
              { label: "Keywords Score", value: analysis.keywordMatchScore, color: "text-purple-500 bg-purple-500/10" },
              { label: "Formatting Score", value: analysis.formattingScore, color: "text-amber-500 bg-amber-500/10" },
            ].map((metric) => (
              <div key={metric.label} className="bg-slate-50 dark:bg-[#0F172A]/40 p-3.5 rounded-2xl border border-slate-200/50 dark:border-slate-700/30 text-center">
                <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">{metric.label}</span>
                <div className="flex items-center justify-center space-x-1.5 mt-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${metric.color.split(" ")[0]}`} />
                  <span className="text-lg font-bold font-mono text-slate-800 dark:text-white">{metric.value}%</span>
                </div>
                <div className="w-full bg-slate-200 dark:bg-[#0F172A] h-1 rounded-full mt-2 overflow-hidden border border-transparent dark:border-slate-700/30">
                  <div className={`h-full ${metric.color.split(" ")[0].replace("text-", "bg-")}`} style={{ width: `${metric.value}%` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-slate-200/60 dark:border-slate-700/50">
            {[
              { id: "skills", label: "Skills Overlap", icon: ListTodo },
              { id: "tips", label: "ATS Optimization", icon: Sparkles },
              { id: "projects", label: "Bridges & Credentials", icon: Award },
              { id: "interview", label: "Interview Coaching", icon: MessageSquare },
              { id: "raw", label: "CV Timeline", icon: Briefcase },
            ].map((tab) => {
              const IconComponent = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center space-x-2 pb-3 px-4 font-bold text-xs border-b-2 transition-all ${
                    activeTab === tab.id
                      ? "border-indigo-500 text-indigo-500 dark:text-indigo-400"
                      : "border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  }`}
                >
                  <IconComponent size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content Panels */}
          <div className="space-y-4">
            {/* 1. Skills Overlap Tab */}
            {activeTab === "skills" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Matching Skills */}
                <div className="p-5 bg-emerald-500/5 dark:bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                  <h4 className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider mb-3">
                    Matching Skills ({analysis.matchingSkills.length})
                  </h4>
                  {analysis.matchingSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.matchingSkills.map((s, idx) => (
                        <span key={idx} className="bg-emerald-50 dark:bg-[#0F172A] border border-emerald-500/20 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded text-[11px] font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No overlapping skills matching the Job Description.</p>
                  )}
                </div>

                {/* Missing Skills */}
                <div className="p-5 bg-rose-500/5 dark:bg-rose-500/10 border border-rose-500/20 rounded-2xl">
                  <h4 className="text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider mb-3">
                    Detected Gaps / Missing Skills ({analysis.missingSkills.length})
                  </h4>
                  {analysis.missingSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.missingSkills.map((s, idx) => (
                        <span key={idx} className="bg-rose-50 dark:bg-[#0F172A] border border-rose-500/20 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded text-[11px] font-medium">
                          {s}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-emerald-600 font-medium">Excellent work! No missing critical skills found.</p>
                  )}
                </div>

                {/* Additional Skills */}
                <div className="p-5 bg-slate-50/50 dark:bg-[#0F172A]/40 border border-slate-200/50 dark:border-slate-700/30 rounded-2xl md:col-span-2">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
                        Extra Unrequested Candidate Skills
                      </h4>
                      {analysis.additionalSkills.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.additionalSkills.map((s, idx) => (
                            <span key={idx} className="bg-slate-100 dark:bg-[#0F172A] border border-slate-200/60 dark:border-slate-700/50 text-slate-600 dark:text-slate-300 px-2.5 py-0.5 rounded text-[10px]">
                              {s}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400">None detected.</p>
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider mb-2">
                        Suggested Priority Skills to Learn
                      </h4>
                      {analysis.suggestedSkillsToLearn.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {analysis.suggestedSkillsToLearn.map((s, idx) => (
                            <span key={idx} className="bg-amber-500/10 border border-amber-500/20 text-amber-700 dark:text-amber-300 px-2.5 py-0.5 rounded text-[10px] font-semibold">
                              {s}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-400">Ready for job deployment!</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. ATS Optimization Tab */}
            {activeTab === "tips" && (
              <div className="space-y-5">
                {/* Improvement Tips */}
                <div className="bg-white dark:bg-[#1E293B] p-5 border border-slate-200/60 dark:border-slate-700/50 rounded-2xl shadow-md shadow-slate-900/5 dark:shadow-slate-950/20 space-y-3">
                  <h4 className="text-xs font-bold text-indigo-500 uppercase tracking-wider flex items-center space-x-1">
                    <Sparkles size={14} />
                    <span>Actionable Resume Improvement Tips</span>
                  </h4>
                  <ul className="space-y-2">
                    {analysis.recommendations.tips.map((tip, idx) => (
                      <li key={idx} className="text-xs text-slate-600 dark:text-slate-400 flex items-start space-x-2">
                        <span className="text-indigo-400 mt-0.5 font-bold font-mono">{(idx + 1).toString().padStart(2, '0')}.</span>
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Missing Keywords pills */}
                {analysis.recommendations.missingKeywords && analysis.recommendations.missingKeywords.length > 0 && (
                  <div className="bg-white dark:bg-[#1E293B] p-5 border border-slate-200/60 dark:border-slate-700/50 rounded-2xl shadow-md shadow-slate-900/5 dark:shadow-slate-950/20">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                      Missing Critical ATS Keywords (Incorporate these)
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {analysis.recommendations.missingKeywords.map((kw, idx) => (
                        <span key={idx} className="bg-indigo-505/10 text-indigo-600 dark:text-indigo-400 font-mono px-2.5 py-0.5 rounded text-[10px] border border-indigo-500/20">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Copyable Summary */}
                <div className="bg-indigo-500/5 dark:bg-[#0F172A]/40 border border-indigo-500/10 p-5 rounded-2xl relative">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Tailormade Professional Summary (Copy to Resume)
                    </h4>
                    <button
                      onClick={() => handleCopySummary(analysis.recommendations.betterSummary)}
                      className="text-xs text-indigo-500 hover:text-indigo-700 dark:hover:text-indigo-300 flex items-center space-x-1 border border-indigo-200 dark:border-indigo-900/60 px-2.5 py-0.5 rounded-xl bg-white dark:bg-[#1E293B] transition-all shadow-sm"
                    >
                      {copied ? (
                        <>
                          <Check size={12} className="text-emerald-500" />
                          <span className="text-emerald-500 font-medium">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Copy Summary</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed italic bg-white dark:bg-[#1E293B] p-3.5 rounded-xl border border-indigo-500/20 dark:border-slate-700/50">
                    "{analysis.recommendations.betterSummary}"
                  </p>
                </div>
              </div>
            )}

            {/* 3. Bridges & Credentials Tab */}
            {activeTab === "projects" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Suggested Projects */}
                <div className="bg-white dark:bg-[#1E293B] p-5 border border-slate-200/60 dark:border-slate-700/50 rounded-2xl shadow-md shadow-slate-900/5 dark:shadow-slate-950/20 space-y-3">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Gap-Bridging Project Recommendations
                  </h4>
                  {analysis.recommendations.suggestedProjects && analysis.recommendations.suggestedProjects.length > 0 ? (
                    <ul className="space-y-3">
                      {analysis.recommendations.suggestedProjects.map((proj, idx) => (
                        <li key={idx} className="bg-slate-50 dark:bg-[#0F172A]/40 p-3.5 rounded-xl text-xs border border-slate-200/50 dark:border-slate-700/30">
                          <span className="font-semibold text-slate-700 dark:text-slate-200">Recommendation {idx + 1}</span>
                          <p className="text-slate-500 mt-1 leading-relaxed">{proj}</p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400">No gap-bridging projects required; experience level is outstanding.</p>
                  )}
                </div>

                {/* Recommended Certifications */}
                <div className="bg-white dark:bg-[#1E293B] p-5 border border-slate-200/60 dark:border-slate-700/50 rounded-2xl shadow-md shadow-slate-900/5 dark:shadow-slate-950/20 space-y-3">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Recommended Professional Certifications
                  </h4>
                  {analysis.recommendations.recommendedCertifications && analysis.recommendations.recommendedCertifications.length > 0 ? (
                    <ul className="space-y-3">
                      {analysis.recommendations.recommendedCertifications.map((cert, idx) => (
                        <li key={idx} className="bg-slate-50 dark:bg-[#0F172A]/40 p-3.5 rounded-xl text-xs border border-slate-200/50 dark:border-slate-700/30 flex items-start space-x-2.5">
                          <Award size={15} className="text-amber-500 mt-0.5 flex-shrink-0" />
                          <div className="text-slate-600 dark:text-slate-300">{cert}</div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400">No professional certifications suggested.</p>
                  )}
                </div>
              </div>
            )}

            {/* 4. Interview Coaching Tab */}
            {activeTab === "interview" && (
              <div className="bg-white dark:bg-[#1E293B] p-5 border border-slate-200/60 dark:border-slate-700/50 rounded-2xl shadow-md shadow-slate-900/5 dark:shadow-slate-950/20 space-y-4">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1.5">
                  <MessageSquare size={14} className="text-indigo-500" />
                  <span>Custom Gaps-Based Mock Interview Prep</span>
                </h4>
                <p className="text-xs text-slate-500 leading-relaxed">
                  The following mock questions address the skills and experiences requested by the Job Description that appear weaker or omitted in the resume. Study these to handle interview evaluations.
                </p>

                <div className="space-y-4 pt-1">
                  {analysis.recommendations.interviewPrep.map((item, idx) => (
                    <div key={idx} className="border-l-2 border-indigo-500 bg-slate-50/50 dark:bg-[#0F172A]/40 p-3.5 rounded-r-xl space-y-1 text-xs">
                      <span className="font-bold text-indigo-500">Q{idx + 1}. Mock Interview Scenario</span>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed italic">{item}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 5. Timeline CV View Tab */}
            {activeTab === "raw" && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* CV Experience timeline */}
                <div className="md:col-span-2 bg-white dark:bg-[#1E293B] p-5 border border-slate-200/60 dark:border-slate-700/50 rounded-2xl shadow-md shadow-slate-900/5 dark:shadow-slate-950/20 space-y-4">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1.5">
                    <Briefcase size={14} />
                    <span>Work Experience Timeline</span>
                  </h4>

                  {candidate.experience && candidate.experience.length > 0 ? (
                    <div className="relative border-l border-slate-200 dark:border-slate-700/50 pl-4 space-y-5 ml-2">
                      {candidate.experience.map((exp, idx) => (
                        <div key={idx} className="relative">
                          <div className="absolute -left-[21px] top-1 w-2.5 h-2.5 bg-indigo-500 rounded-full border border-white dark:border-[#1E293B]" />
                          <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {exp.role} at <span className="text-indigo-500">{exp.company}</span>
                          </p>
                          <span className="text-[10px] text-slate-400 font-medium">{exp.duration}</span>
                          <p className="text-xs text-slate-500 mt-1 whitespace-pre-line leading-relaxed">
                            {exp.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">No experience timeline items parsed.</p>
                  )}
                </div>

                {/* CV Education, projects, languages */}
                <div className="md:col-span-1 space-y-5">
                  <div className="bg-white dark:bg-[#1E293B] p-5 border border-slate-200/60 dark:border-slate-700/50 rounded-2xl shadow-md shadow-slate-900/5 dark:shadow-slate-950/20 space-y-3">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center space-x-1.5">
                      <BookOpen size={14} />
                      <span>Education Details</span>
                    </h4>

                    {candidate.education && candidate.education.length > 0 ? (
                      <div className="space-y-3">
                        {candidate.education.map((edu, idx) => (
                          <div key={idx} className="text-xs border-b border-slate-100 dark:border-slate-700/50 pb-2 last:border-0 last:pb-0">
                            <p className="font-semibold text-slate-700 dark:text-[#A5B4FC]">{edu.degree}</p>
                            <p className="text-slate-500">{edu.institution}</p>
                            {edu.year && <span className="text-[10px] text-slate-400">{edu.year}</span>}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">No parsed education history.</p>
                    )}
                  </div>

                  {candidate.projects && candidate.projects.length > 0 && (
                    <div className="bg-white dark:bg-[#1E293B] p-5 border border-slate-200/60 dark:border-slate-700/50 rounded-2xl shadow-md shadow-slate-900/5 dark:shadow-slate-950/20 space-y-3">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Key Projects
                      </h4>
                      <div className="space-y-2">
                        {candidate.projects.map((proj, idx) => (
                          <div key={idx} className="text-xs">
                            <p className="font-semibold text-slate-700 dark:text-slate-300">{proj.name}</p>
                            <p className="text-slate-500 text-[11px] leading-relaxed mt-0.5">{proj.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {candidate.languages && candidate.languages.length > 0 && (
                    <div className="bg-white dark:bg-[#1E293B] p-5 border border-slate-200/60 dark:border-slate-700/50 rounded-2xl shadow-md shadow-slate-900/5 dark:shadow-slate-950/20 space-y-2">
                      <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Languages Spoken
                      </h4>
                      <div className="flex flex-wrap gap-1">
                        {candidate.languages.map((lang, idx) => (
                          <span key={idx} className="bg-slate-100 dark:bg-[#0F172A] text-slate-600 dark:text-slate-300 px-2.5 py-0.5 rounded text-[10px] border border-slate-200/60 dark:border-slate-700/40">
                            {lang}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 border-t border-slate-200/60 dark:border-slate-700/50 flex justify-between items-center bg-slate-50/50 dark:bg-[#0F172A]/30">
          <span className="text-[10px] text-slate-400 font-mono">
            ID: {candidate.id} | Parsed from: {candidate.fileName}
          </span>
          <div className="flex space-x-2">
            <button
              onClick={() => window.print()}
              className="text-xs bg-slate-200 hover:bg-slate-300 dark:bg-[#0F172A] dark:hover:bg-[#0F172A]/80 text-slate-700 dark:text-slate-200 font-bold py-1.5 px-4 rounded-xl transition-all shadow-sm cursor-pointer"
            >
              Print Evaluation Form
            </button>
            <button
              onClick={() => {
                const blob = new Blob([JSON.stringify(candidate, null, 2)], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `${candidate.name.replace(/\s+/g, "_")}_ATS_Analysis.json`;
                a.click();
              }}
              className="text-xs bg-indigo-500 hover:bg-indigo-600 text-white font-bold py-1.5 px-4 rounded-xl transition-all shadow-sm cursor-pointer"
            >
              Export JSON Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
