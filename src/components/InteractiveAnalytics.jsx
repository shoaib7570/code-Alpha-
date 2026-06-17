import React, { useState, useMemo } from "react";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell, Legend, PieChart, Pie, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";
import { 
  TrendingUp, Award, CheckCircle2, ClipboardList, Flame, 
  BarChart3, PieChart as PieIcon, LineChart as LineIcon, ShieldCheck
} from "lucide-react";

export default function InteractiveAnalytics({ enrolledTracker = [], submissions = [], activeTrack = "" }) {
  const [activeChartTab, setActiveChartTab] = useState("time-curve"); // "time-curve", "module-bars", "domain-radar", "status-pie"

  // 1. Calculate General Status Numbers:
  const totalCompletedTasks = useMemo(() => {
    return enrolledTracker.reduce((sum, mod) => sum + (mod.completedTasks?.length || 0), 0);
  }, [enrolledTracker]);

  const maxPossibleTasks = useMemo(() => {
    return enrolledTracker.reduce((sum, mod) => sum + (mod.tasks?.length || 3), 0) || 9;
  }, [enrolledTracker]);

  const overallProgressPercent = useMemo(() => {
    const activeTrackModules = enrolledTracker.filter(m => m.track === activeTrack);
    if (!activeTrackModules.length) return 0;
    const sum = activeTrackModules.reduce((acc, m) => acc + (m.progress || 0), 0);
    return Math.round(sum / activeTrackModules.length);
  }, [enrolledTracker, activeTrack]);

  // 2. Data Preparation for Chart 1: Progress Over Time (Cumulative tasks)
  // We model a 30-day curriculum track. The user's completed tasks are mapped to actual progress dates.
  const timeCurveData = useMemo(() => {
    const days = [1, 5, 10, 15, 20, 25, 30];
    let runningCompletedSum = 0;
    
    // Distribute actual completed tasks over the timeline to produce a progressive curve
    // If they have completed 0 tasks, we map a baseline.
    const completedCount = totalCompletedTasks;
    const projectRatio = completedCount / (maxPossibleTasks || 9);

    return days.map((day, idx) => {
      // Linear model + current completed tasks ratio mapping
      const baselineIdeal = Math.round((day / 30) * maxPossibleTasks);
      const actualCumulative = Math.min(
        completedCount, 
        Math.round((day / 30) * completedCount + (idx === days.length - 1 ? 0 : Math.sin(idx) * 0.4))
      );

      return {
        day: `Day ${day}`,
        "Your Completed Tasks": actualCumulative,
        "Target Recommended Fit": baselineIdeal,
      };
    });
  }, [totalCompletedTasks, maxPossibleTasks]);

  // 3. Data Preparation for Chart 2: Module Mastery Bars
  // Compares progress (0-100%) for each module in the currently viewed track
  const moduleMasteryData = useMemo(() => {
    const activeTrackModules = enrolledTracker.filter(m => m.track === activeTrack);
    if (activeTrackModules.length === 0) {
      // Fallback templates from current active track
      return [
        { name: "Module 1", Progress: 0, "Tasks Checked": 0 },
        { name: "Module 2", Progress: 0, "Tasks Checked": 0 },
        { name: "Module 3", Progress: 0, "Tasks Checked": 0 }
      ];
    }
    return activeTrackModules.map(m => {
      // Shorten titles if too long for labels
      let name = m.title || "Module";
      if (name.length > 25) {
        name = name.slice(0, 22) + "...";
      }
      return {
        name,
        Progress: m.progress || 0,
        "Tasks Checked": m.completedTasks?.length || 0,
        fullTitle: m.title
      };
    });
  }, [enrolledTracker, activeTrack]);

  // 4. Data Preparation for Chart 3: Domain Competency (Specialization profile)
  // Evaluates state of completed tasks across all Code Alpha tracks
  const domainCompetencyData = useMemo(() => {
    const tracks = ["Data Science Intern", "Machine Learning Engineer", "NLP & Sentiment Specialist", "Financial Analyst Intern"];
    return tracks.map(trackName => {
      const trackMods = enrolledTracker.filter(m => m.track === trackName);
      const completed = trackMods.reduce((sum, m) => sum + (m.completedTasks?.length || 0), 0);
      const totalAvailable = trackMods.reduce((sum, m) => sum + (m.tasks?.length || 3), 0) || 9;
      
      let scorePercent = totalAvailable > 0 ? Math.round((completed / totalAvailable) * 100) : 0;
      
      // If none are enrolled yet, give a small 5% visual base to represent exploratory potential
      if (scorePercent === 0 && trackMods.length > 0) {
        scorePercent = 5;
      }

      // Map track names to shorter domain labels
      const shortLabels = {
        "Data Science Intern": "Data Science",
        "Machine Learning Engineer": "Machine Learning",
        "NLP & Sentiment Specialist": "NLP & Sentiment",
        "Financial Analyst Intern": "Financial Analytics"
      };

      return {
        subject: shortLabels[trackName] || trackName,
        "Mastery %": scorePercent,
        fullTrack: trackName
      };
    });
  }, [enrolledTracker]);

  // 5. Data Preparation for Chart 4: Submission Status Metrics
  // Calculates proportion of Approved, Under Review, Pending, or unsubmitted items
  const submissionPieData = useMemo(() => {
    const approved = submissions.filter(s => s.status === "Approved").length;
    const reviewing = submissions.filter(s => s.status === "Under Review").length;
    const pending = submissions.filter(s => s.status === "Pending").length;
    
    // We assume every track has 3 primary modules. Unsubmitted modules are the rest!
    const activeTrackModulesCount = 3;
    const totalSubmitted = approved + reviewing + pending;
    const unsubmitted = Math.max(0, activeTrackModulesCount - totalSubmitted);

    return [
      { name: "Approved", value: approved, color: "#10b981" },
      { name: "Under Review", value: reviewing, color: "#3b82f6" },
      { name: "Pending Approval", value: pending, color: "#f59e0b" },
      { name: "Unsubmitted Milestone", value: unsubmitted, color: "#94a3b8" }
    ].filter(item => item.value > 0);
  }, [submissions]);

  // Color arrays for the interactive bars
  const BAR_COLORS = ["#6366f1", "#4f46e5", "#4338ca", "#3730a3"];

  return (
    <div id="interactive-analytics-component" className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white space-y-6 text-left shadow-lg">
      
      {/* Top Banner and Metric Badges */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1 px-1.5 text-[9px] font-bold uppercase tracking-wider bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded-md">
              BI TELEMETRY ENGINE
            </span>
          </div>
          <h3 className="text-base font-black flex items-center gap-2 text-slate-100">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Interactive Internship Analytics
          </h3>
          <p className="text-[11px] text-slate-400">
            Real-time analytics comparing model completion ratios, curriculum tracking, and code reviewer validations.
          </p>
        </div>

        {/* Quick KPI stats blocks */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 lg:gap-3 shrink-0">
          <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/80 text-left min-w-[110px]">
            <span className="text-[9px] uppercase font-bold text-slate-500 block">Overall Target</span>
            <span className="text-sm font-black text-indigo-400 font-mono">{overallProgressPercent}%</span>
            <span className="text-[8px] text-slate-400 block mt-0.5">Track Completed</span>
          </div>

          <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/80 text-left min-w-[110px]">
            <span className="text-[9px] uppercase font-bold text-slate-500 block">Checklists Filled</span>
            <span className="text-sm font-black text-emerald-400 font-mono">
              {totalCompletedTasks} <span className="text-[10px] text-slate-500 font-normal">/ {maxPossibleTasks}</span>
            </span>
            <span className="text-[8px] text-slate-400 block mt-0.5">Academic Tasks done</span>
          </div>

          <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/80 text-left min-w-[110px]">
            <span className="text-[9px] uppercase font-bold text-slate-500 block">Submissions Logged</span>
            <span className="text-sm font-black text-amber-400 font-mono">
              {submissions.length} <span className="text-[10px] text-slate-500 font-normal">Passed</span>
            </span>
            <span className="text-[8px] text-slate-400 block mt-0.5">Reviewer feedback done</span>
          </div>

          <div className="bg-slate-950/40 p-2.5 rounded-xl border border-slate-800/80 text-left min-w-[110px]">
            <span className="text-[9px] uppercase font-bold text-slate-500 block">Active Stream</span>
            <span className="text-xs font-black text-slate-200 truncate block mt-0.5" title={activeTrack || "None"}>
              {activeTrack ? activeTrack.split(" ")[0] : "None"} ...
            </span>
            <span className="text-[8px] text-slate-400 block">Target Curriculum</span>
          </div>
        </div>
      </div>

      {/* Chart Selector Interface Tab Buttons */}
      <div className="flex flex-wrap gap-1.5 bg-slate-950 p-1 rounded-xl border border-slate-800">
        <button
          onClick={() => setActiveChartTab("time-curve")}
          className={`flex-1 min-w-[125px] px-3 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeChartTab === "time-curve" 
              ? "bg-indigo-600 text-white shadow-md font-extrabold"
              : "text-slate-410 hover:text-slate-200 hover:bg-slate-900/50"
          }`}
        >
          <LineIcon className="w-3.5 h-3.5" />
          <span>Progress Timeline</span>
        </button>

        <button
          onClick={() => setActiveChartTab("module-bars")}
          className={`flex-1 min-w-[125px] px-3 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeChartTab === "module-bars" 
              ? "bg-indigo-600 text-white shadow-md font-extrabold"
              : "text-slate-415 hover:text-slate-200 hover:bg-slate-900/50"
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          <span>Module Mastery %</span>
        </button>

        <button
          onClick={() => setActiveChartTab("domain-radar")}
          className={`flex-1 min-w-[125px] px-3 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeChartTab === "domain-radar" 
              ? "bg-indigo-600 text-white shadow-md font-extrabold"
              : "text-slate-415 hover:text-slate-200 hover:bg-slate-900/50"
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span>Domain Competency</span>
        </button>

        <button
          onClick={() => setActiveChartTab("status-pie")}
          className={`flex-1 min-w-[125px] px-3 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeChartTab === "status-pie" 
              ? "bg-indigo-600 text-white shadow-md font-extrabold"
              : "text-slate-415 hover:text-slate-200 hover:bg-slate-900/50"
          }`}
        >
          <PieIcon className="w-3.5 h-3.5" />
          <span>Submission Status</span>
        </button>
      </div>

      {/* Main Responsive Chart Container Stage */}
      <div className="bg-slate-950/60 border border-slate-800/80 rounded-2xl p-4 md:p-5 h-[280px] flex flex-col justify-center relative">
        <ResponsiveContainer width="100%" height="100%">
          
          {/* View 1: Progress Over Time Spline Area Chart */}
          {activeChartTab === "time-curve" && (
            <AreaChart data={timeCurveData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="day" stroke="#64748b" style={{ fontSize: 10, fontWeight: "600" }} />
              <YAxis stroke="#64748b" domain={[0, maxPossibleTasks]} style={{ fontSize: 10, fontWeight: "600" }} />
              <Tooltip 
                contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "10px", color: "#fff", fontSize: 11 }}
                itemStyle={{ fontWeight: "bold" }}
              />
              <Legend wrapperStyle={{ fontSize: 10, fontWeight: "bold", paddingTop: 10 }} />
              <Area type="monotone" dataKey="Your Completed Tasks" stroke="#6366f1" strokeWidth={2.5} fillOpacity={1} fill="url(#colorActual)" />
              <Area type="monotone" dataKey="Target Recommended Fit" stroke="#10b981" strokeWidth={1.5} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorTarget)" />
            </AreaChart>
          )}

          {/* View 2: Module Progress Mastery Bar Chart */}
          {activeChartTab === "module-bars" && (
            <BarChart data={moduleMasteryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="name" stroke="#64748b" style={{ fontSize: 9, fontWeight: "600" }} />
              <YAxis stroke="#64748b" domain={[0, 100]} style={{ fontSize: 10, fontWeight: "600" }} />
              <Tooltip 
                contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "10px", color: "#fff", fontSize: 11 }}
                formatter={(value, name) => [value + (name === "Progress" ? "%" : " tasks"), name]}
              />
              <Legend wrapperStyle={{ fontSize: 10, fontWeight: "bold", paddingTop: 10 }} />
              <Bar dataKey="Progress" radius={[4, 4, 0, 0]} maxBarSize={45}>
                {moduleMasteryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                ))}
              </Bar>
              <Bar dataKey="Tasks Checked" fill="#10b981" maxBarSize={20} radius={[3, 3, 0, 0]} />
            </BarChart>
          )}

          {/* View 3: Domain Competency Radar Chart */}
          {activeChartTab === "domain-radar" && (
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={domainCompetencyData}>
              <PolarGrid stroke="#334155" />
              <PolarAngleAxis dataKey="subject" stroke="#94a3b8" style={{ fontSize: 9, fontWeight: "700" }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#475569" style={{ fontSize: 8 }} />
              <Radar name="Completion Mastery %" dataKey="Mastery %" stroke="#818cf8" fill="#6366f1" fillOpacity={0.25} />
              <Tooltip contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "10px", color: "#fff", fontSize: 11 }} />
              <Legend wrapperStyle={{ fontSize: 10, fontWeight: "bold", paddingTop: 5 }} />
            </RadarChart>
          )}

          {/* View 4: Submission Funnel Status Pie Chart */}
          {activeChartTab === "status-pie" && (
            <PieChart>
              <Pie
                data={submissionPieData}
                cx="50%"
                cy="45%"
                innerRadius={55}
                outerRadius={80}
                paddingAngle={4}
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                style={{ fontSize: 9, fontWeight: "750" }}
              >
                {submissionPieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", borderRadius: "10px", color: "#fff", fontSize: 11 }}
                formatter={(value) => [`${value} Assignment(s)`, "Total"]}
              />
              <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: 9, fontWeight: "bold" }} height={36} />
            </PieChart>
          )}
          
        </ResponsiveContainer>
      </div>

      {/* Analytics Insights Explanation Footer Banner */}
      <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800 flex items-start gap-2.5 text-[11px] leading-relaxed text-slate-350">
        <div className="p-1 px-1.5 bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 rounded-md font-mono text-[9px] font-bold uppercase mt-0.5 shrink-0">
          ADVICE
        </div>
        <p className="font-semibold text-slate-400">
          {activeChartTab === "time-curve" && "This dynamic area chart estimates your learning intensity on the Code Alpha curriculum dashboard. Progress is simulated progressively as you complete your specific course checklist items."}
          {activeChartTab === "module-bars" && "Your active syllabus module mastery score. Triggering 'Instant Fill' handles checklist updates under your target MongoDB profile to immediately lock in a 100% mastery score."}
          {activeChartTab === "domain-radar" && "The radar map scores your cross-disciplinary readiness across all Code Alpha internships. Completing tasks in other Specialization tracks automatically updates your balance vector."}
          {activeChartTab === "status-pie" && "This donut representation outlines the formal Code Alpha graduation review stage. Log a new GitHub deliverable or complete target checklists to shift unsubmitted modules into reviewer pending states."}
        </p>
      </div>

    </div>
  );
}
