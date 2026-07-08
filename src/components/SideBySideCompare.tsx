import { Candidate } from "../types";
import { Check, X, Award, Briefcase, BookOpen, AlertTriangle } from "lucide-react";

interface SideBySideCompareProps {
  candidates: Candidate[];
  onClose: () => void;
}

export default function SideBySideCompare({ candidates, onClose }: SideBySideCompareProps) {
  const analyzedCandidates = candidates.filter((c) => !!c.analysis);

  // Score badge color mapper
  const getScoreBadge = (score: number) => {
    if (score >= 80) return "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20";
    if (score >= 60) return "bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20";
    if (score >= 40) return "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20";
    return "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20";
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-slate-200/60 dark:border-slate-700/50 pb-4">
        <div>
          <h3 className="text-lg font-bold font-display text-slate-800 dark:text-white">
            Side-by-Side Candidate Comparison
          </h3>
          <p className="text-xs text-slate-500 mt-1">Compare core qualifications, skill fits, credentials, and experience profiles.</p>
        </div>
        <button
          onClick={onClose}
          className="text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-[#1E293B] dark:hover:bg-[#1E293B]/80 text-slate-700 dark:text-slate-200 py-1.5 px-4 rounded-xl transition-colors border border-slate-200/60 dark:border-slate-700/50"
        >
          Back to List
        </button>
      </div>

      {analyzedCandidates.length === 0 ? (
        <div className="bg-amber-500/5 border border-amber-500/20 p-5 rounded-2xl flex items-start space-x-3 max-w-xl mx-auto">
          <AlertTriangle className="text-amber-500 flex-shrink-0 mt-0.5" size={18} />
          <div className="text-xs text-slate-600 dark:text-slate-400">
            <p className="font-semibold text-amber-800 dark:text-amber-400">No Screened Candidates Selected</p>
            <p className="mt-1">
              Please select checkboxes next to candidate records in the dashboard and make sure they have been evaluated/analyzed against a Job Description first to load comparison data.
            </p>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto border border-slate-200/60 dark:border-slate-700/50 rounded-3xl bg-white dark:bg-[#1E293B] shadow-xl shadow-slate-900/5 dark:shadow-slate-950/20">
          <table className="w-full border-collapse text-left text-xs min-w-[700px]">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-[#0F172A]/30 border-b border-slate-200/60 dark:border-slate-700/50">
                <th className="p-4 font-bold text-slate-400 w-1/5">Evaluation Matrix</th>
                {analyzedCandidates.map((c) => (
                  <th key={c.id} className="p-4 border-l border-slate-200/60 dark:border-slate-700/50 w-1/4">
                    <div className="space-y-1">
                      <p className="font-bold text-slate-800 dark:text-white text-sm font-display truncate">{c.name}</p>
                      <p className="text-[10px] text-indigo-500 truncate">{c.email}</p>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 dark:divide-slate-700/50">
              
              {/* Overall Score */}
              <tr>
                <td className="p-4 font-semibold text-slate-600 dark:text-slate-300">Overall ATS Score</td>
                {analyzedCandidates.map((c) => (
                  <td key={c.id} className="p-4 border-l border-slate-200/60 dark:border-slate-700/50">
                    <span className={`px-2.5 py-1 rounded-lg text-xs font-bold font-mono ${getScoreBadge(c.analysis!.overallScore)}`}>
                      {c.analysis!.overallScore}%
                    </span>
                  </td>
                ))}
              </tr>

              {/* Skills Score */}
              <tr>
                <td className="p-4 font-semibold text-slate-600 dark:text-slate-300">Skills Match Score</td>
                {analyzedCandidates.map((c) => (
                  <td key={c.id} className="p-4 border-l border-slate-200/60 dark:border-slate-700/50">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold font-mono">{c.analysis!.skillsMatchScore}%</span>
                      <div className="flex-1 bg-slate-100 dark:bg-[#0F172A] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full" style={{ width: `${c.analysis!.skillsMatchScore}%` }} />
                      </div>
                    </div>
                  </td>
                ))}
              </tr>

              {/* Experience Match */}
              <tr>
                <td className="p-4 font-semibold text-slate-600 dark:text-slate-300">Experience Score</td>
                {analyzedCandidates.map((c) => (
                  <td key={c.id} className="p-4 border-l border-slate-200/60 dark:border-slate-700/50">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold font-mono">{c.analysis!.experienceMatchScore}%</span>
                      <div className="flex-1 bg-slate-100 dark:bg-[#0F172A] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-blue-500 h-full" style={{ width: `${c.analysis!.experienceMatchScore}%` }} />
                      </div>
                    </div>
                  </td>
                ))}
              </tr>

              {/* Education Match */}
              <tr>
                <td className="p-4 font-semibold text-slate-600 dark:text-slate-300">Education Score</td>
                {analyzedCandidates.map((c) => (
                  <td key={c.id} className="p-4 border-l border-slate-200/60 dark:border-slate-700/50">
                    <div className="flex items-center space-x-2">
                      <span className="font-bold font-mono">{c.analysis!.educationMatchScore}%</span>
                      <div className="flex-1 bg-slate-100 dark:bg-[#0F172A] h-1.5 rounded-full overflow-hidden">
                        <div className="bg-indigo-500 h-full" style={{ width: `${c.analysis!.educationMatchScore}%` }} />
                      </div>
                    </div>
                  </td>
                ))}
              </tr>

              {/* Matching Skills */}
              <tr>
                <td className="p-4 font-semibold text-slate-600 dark:text-slate-300">Matching Skills</td>
                {analyzedCandidates.map((c) => (
                  <td key={c.id} className="p-4 border-l border-slate-200/60 dark:border-slate-700/50 space-y-1">
                    <div className="flex flex-wrap gap-1">
                      {c.analysis!.matchingSkills.slice(0, 8).map((skill, idx) => (
                        <span key={idx} className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-1.5 py-0.5 rounded text-[9px] font-semibold border border-emerald-500/20">
                          {skill}
                        </span>
                      ))}
                      {c.analysis!.matchingSkills.length > 8 && (
                        <span className="text-[9px] text-slate-400 font-medium pl-1">
                          +{c.analysis!.matchingSkills.length - 8} more
                        </span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Missing Skills */}
              <tr>
                <td className="p-4 font-semibold text-slate-600 dark:text-slate-300">Missing Critical Skills</td>
                {analyzedCandidates.map((c) => (
                  <td key={c.id} className="p-4 border-l border-slate-200/60 dark:border-slate-700/50 space-y-1">
                    <div className="flex flex-wrap gap-1">
                      {c.analysis!.missingSkills.length > 0 ? (
                        <>
                          {c.analysis!.missingSkills.slice(0, 6).map((skill, idx) => (
                            <span key={idx} className="bg-rose-500/10 text-rose-600 dark:text-rose-400 px-1.5 py-0.5 rounded text-[9px] font-semibold border border-rose-500/20">
                              {skill}
                            </span>
                          ))}
                          {c.analysis!.missingSkills.length > 6 && (
                            <span className="text-[9px] text-slate-400 font-medium pl-1">
                              +{c.analysis!.missingSkills.length - 6} more
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="text-[10px] text-emerald-600 font-medium">None. Complete match!</span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Education Level */}
              <tr>
                <td className="p-4 font-semibold text-slate-600 dark:text-slate-300">
                  <div className="flex items-center space-x-1">
                    <BookOpen size={13} className="text-slate-400" />
                    <span>Candidate Degree</span>
                  </div>
                </td>
                {analyzedCandidates.map((c) => (
                  <td key={c.id} className="p-4 border-l border-slate-200/60 dark:border-slate-700/50 text-[11px] leading-normal">
                    {c.education && c.education.length > 0 ? (
                      <div>
                        <p className="font-semibold text-slate-700 dark:text-[#A5B4FC]">{c.education[0].degree}</p>
                        <p className="text-slate-400">{c.education[0].institution}</p>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Not extracted</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Work Experience */}
              <tr>
                <td className="p-4 font-semibold text-slate-600 dark:text-slate-300">
                  <div className="flex items-center space-x-1">
                    <Briefcase size={13} className="text-slate-400" />
                    <span>Recent Experience</span>
                  </div>
                </td>
                {analyzedCandidates.map((c) => (
                  <td key={c.id} className="p-4 border-l border-slate-200/60 dark:border-slate-700/50 text-[11px] leading-normal">
                    {c.experience && c.experience.length > 0 ? (
                      <div>
                        <p className="font-semibold text-slate-700 dark:text-slate-300">{c.experience[0].role}</p>
                        <p className="text-indigo-500">{c.experience[0].company}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{c.experience[0].duration}</p>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Not extracted</span>
                    )}
                  </td>
                ))}
              </tr>

              {/* Achievements / Credentials */}
              <tr>
                <td className="p-4 font-semibold text-slate-600 dark:text-slate-300">
                  <div className="flex items-center space-x-1">
                    <Award size={13} className="text-slate-400" />
                    <span>Certifications</span>
                  </div>
                </td>
                {analyzedCandidates.map((c) => (
                  <td key={c.id} className="p-4 border-l border-slate-200/60 dark:border-slate-700/50 space-y-1">
                    {c.certifications && c.certifications.length > 0 ? (
                      <div className="flex flex-col gap-0.5">
                        {c.certifications.slice(0, 3).map((cert, idx) => (
                          <span key={idx} className="text-[10px] text-slate-500 truncate">• {cert}</span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400 italic">No certs found</span>
                    )}
                  </td>
                ))}
              </tr>

            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
