import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from "recharts";
import { Candidate, SystemStats } from "../types";
import { Award, CheckCircle, HelpCircle, TrendingUp, Users } from "lucide-react";

interface DashboardStatsProps {
  candidates: Candidate[];
}

export default function DashboardStats({ candidates }: DashboardStatsProps) {
  // Calculate system statistics
  const totalCandidates = candidates.length;
  const analyzedCandidates = candidates.filter((c) => !!c.analysis);
  const totalAnalyzed = analyzedCandidates.length;

  const stats: SystemStats = {
    totalResumes: totalCandidates,
    averageAtsScore: totalAnalyzed
      ? Math.round(analyzedCandidates.reduce((acc, c) => acc + (c.analysis?.overallScore || 0), 0) / totalAnalyzed)
      : 0,
    highestScore: totalAnalyzed
      ? Math.max(...analyzedCandidates.map((c) => c.analysis?.overallScore || 0))
      : 0,
    lowestScore: totalAnalyzed
      ? Math.min(...analyzedCandidates.map((c) => c.analysis?.overallScore || 0))
      : 0,
  };

  // 1. Chart Data: ATS Score distribution
  const scoreBuckets = [
    { name: "Excellent (80-100)", count: 0, color: "#10B981" },
    { name: "Good (60-79)", count: 0, color: "#3B82F6" },
    { name: "Average (40-59)", count: 0, color: "#F59E0B" },
    { name: "Low (<40)", count: 0, color: "#EF4444" },
  ];

  analyzedCandidates.forEach((c) => {
    const score = c.analysis?.overallScore || 0;
    if (score >= 80) scoreBuckets[0].count++;
    else if (score >= 60) scoreBuckets[1].count++;
    else if (score >= 40) scoreBuckets[2].count++;
    else scoreBuckets[3].count++;
  });

  // 2. Chart Data: Skills frequency in candidates
  const skillCounts: Record<string, number> = {};
  candidates.forEach((c) => {
    c.skills.forEach((skill) => {
      const cleanSkill = skill.trim().toUpperCase();
      if (cleanSkill) {
        skillCounts[cleanSkill] = (skillCounts[cleanSkill] || 0) + 1;
      }
    });
  });

  const skillData = Object.entries(skillCounts)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8); // Top 8 skills

  // 3. Chart Data: Match Score Category breakdown for Pie Chart
  const pieData = scoreBuckets.filter((bucket) => bucket.count > 0);

  return (
    <div className="space-y-6">
      {/* KPI Stats widgets */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl shadow-lg border border-slate-200/60 dark:border-slate-700/50 flex items-center space-x-4 shadow-slate-900/5 dark:shadow-slate-950/20">
          <div className="p-3 bg-blue-500/10 text-blue-600 dark:text-blue-400 rounded-2xl">
            <Users size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Total Resumes</p>
            <h3 className="text-2xl font-bold font-display text-slate-800 dark:text-white">{stats.totalResumes}</h3>
            <p className="text-xs text-slate-500 mt-1">{totalAnalyzed} analyzed</p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl shadow-lg border border-slate-200/60 dark:border-slate-700/50 flex items-center space-x-4 shadow-slate-900/5 dark:shadow-slate-950/20">
          <div className="p-3 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-2xl">
            <TrendingUp size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Avg ATS Score</p>
            <h3 className="text-2xl font-bold font-display text-slate-800 dark:text-white">
              {stats.averageAtsScore}%
            </h3>
            <div className="w-24 bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
              <div 
                className="bg-emerald-500 h-full" 
                style={{ width: `${stats.averageAtsScore}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl shadow-lg border border-slate-200/60 dark:border-slate-700/50 flex items-center space-x-4 shadow-slate-900/5 dark:shadow-slate-950/20">
          <div className="p-3 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 rounded-2xl">
            <Award size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Highest Score</p>
            <h3 className="text-2xl font-bold font-display text-slate-800 dark:text-white">
              {totalAnalyzed ? `${stats.highestScore}%` : "N/A"}
            </h3>
            <p className="text-xs text-slate-500 mt-1">Excellent match</p>
          </div>
        </div>

        <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl shadow-lg border border-slate-200/60 dark:border-slate-700/50 flex items-center space-x-4 shadow-slate-900/5 dark:shadow-slate-950/20">
          <div className="p-3 bg-amber-500/10 text-amber-600 dark:text-amber-400 rounded-2xl">
            <HelpCircle size={24} />
          </div>
          <div>
            <p className="text-xs font-medium text-slate-400 uppercase tracking-wider">Lowest Score</p>
            <h3 className="text-2xl font-bold font-display text-slate-800 dark:text-white">
              {totalAnalyzed ? `${stats.lowestScore}%` : "N/A"}
            </h3>
            <p className="text-xs text-slate-500 mt-1">Needs improvement</p>
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      {totalAnalyzed > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* ATS compatibility Area Chart */}
          <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/60 dark:border-slate-700/50 shadow-lg shadow-slate-900/5 dark:shadow-slate-950/20">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4 font-display">
              ATS Compatibility Distribution
            </h4>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={scoreBuckets}>
                  <defs>
                    <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-slate-100 dark:stroke-slate-700/40" />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: "rgba(15, 23, 42, 0.9)", 
                      borderRadius: "16px", 
                      border: "none",
                      color: "#fff"
                    }} 
                  />
                  <Area type="monotone" dataKey="count" name="Candidates" stroke="#6366F1" strokeWidth={2} fillOpacity={1} fill="url(#colorCount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Key Skills Frequency Bar Chart */}
          <div className="bg-white dark:bg-[#1E293B] p-6 rounded-3xl border border-slate-200/60 dark:border-slate-700/50 shadow-lg shadow-slate-900/5 dark:shadow-slate-950/20">
            <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-200 mb-4 font-display">
              Candidate Pool - Top Extracted Skills
            </h4>
            <div className="h-64 w-full">
              {skillData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={skillData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-slate-100 dark:stroke-slate-700/40" />
                    <XAxis type="number" stroke="#94A3B8" fontSize={11} tickLine={false} allowDecimals={false} />
                    <YAxis dataKey="name" type="category" stroke="#94A3B8" fontSize={10} width={100} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: "rgba(15, 23, 42, 0.9)", 
                        borderRadius: "16px", 
                        border: "none",
                        color: "#fff"
                      }} 
                    />
                    <Bar dataKey="count" name="Resumes" fill="#6366F1" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full flex items-center justify-center text-slate-400 dark:text-slate-600 text-sm">
                  No skills detected in resume files yet.
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#1E293B] p-10 rounded-3xl border border-slate-200/60 dark:border-slate-700/50 shadow-lg text-center text-slate-500 max-w-lg mx-auto mt-6 shadow-slate-900/5 dark:shadow-slate-950/20">
          <p className="font-medium text-slate-600 dark:text-slate-400">No Analytics Available</p>
          <p className="text-xs text-slate-400 mt-1">
            Please upload a resume and match it against a job description to populate dashboard analytics, compatibility distribution curves, and skills charts.
          </p>
        </div>
      )}
    </div>
  );
}
