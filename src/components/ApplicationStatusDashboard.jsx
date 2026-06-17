import { useState, useEffect } from "react";
import { 
  CheckCircle2, 
  Hourglass, 
  BookOpen, 
  Sparkles, 
  GraduationCap, 
  RefreshCw, 
  Database,
  ArrowRight,
  TrendingUp,
  Award,
  Play,
  Check,
  Plus,
  Lock,
  ChevronRight,
  UserCheck,
  Clock,
  Send,
  ExternalLink,
  FileCode
} from "lucide-react";
import InteractiveAnalytics from "./InteractiveAnalytics";

/**
 * Default course modules lookup map grouped by track.
 */
const MODULES_BY_TRACK = {
  "Data Science Intern": [
    {
      id: "ds_eda",
      title: "Exploratory Data Analysis & Dataset Cleaning",
      duration: "Week 1-2",
      desc: "Perform advanced raw files scrubbing, estimate statistics distributions, and compute correlation matrices.",
      tasks: [
        "Eliminate null rows and standardize titanic attributes",
        "Generate correlation heatmap diagrams",
        "Render distribution bars for statistical features"
      ],
      progress: 0
    },
    {
      id: "ds_viz",
      title: "Interactive Data Visualizations & Aesthetics",
      duration: "Week 2-3",
      desc: "Assemble responsive scatter plots, dynamic multi-line series charts, and custom tooltip overlays using Recharts.",
      tasks: [
        "Craft responsive charts with dual axis scaling",
        "Establish animated transitions for data state updates",
        "Implement custom color themes matching the dashboard"
      ],
      progress: 0
    },
    {
      id: "ds_features",
      title: "Feature Engineering & Dimensionality",
      duration: "Week 3-4",
      desc: "Normalize quantitative data spreads, engineer custom variables, and resolve multi-collinearity bounds.",
      tasks: [
        "Perform min-max normalization on dataset values",
        "Derive interactive multi-variable indices",
        "Verify variance inflation criteria parameters"
      ],
      progress: 0
    }
  ],
  "Machine Learning Engineer": [
    {
      id: "ml_regression",
      title: "Linear Regression & Curve Fit Optimization",
      duration: "Week 1-2",
      desc: "Program linear algorithms to calculate best-fit intercept slopes, standard error boundaries, and r-squared weights.",
      tasks: [
        "Write custom derivative calculations for best-fit lines",
        "Analyze residuals variance spreads",
        "Render linear trends over custom spend variables"
      ],
      progress: 0
    },
    {
      id: "ml_classification",
      title: "Logistic Classifiers & Probability Models",
      duration: "Week 2-3",
      desc: "Implement sigmoid function logic, compute conditional log-likelihood arrays, and build robust classifications.",
      tasks: [
        "Code standard math sigmoid formulas",
        "Define predictive classification risk boundaries",
        "Validate true positive recall capabilities"
      ],
      progress: 0
    },
    {
      id: "ml_evaluation",
      title: "Loss Optimization & Model Valuation Metrics",
      duration: "Week 3-4",
      desc: "Audit accuracy parameters, map ROC curves boundaries, and optimize weights via negative binary log entropy loops.",
      tasks: [
        "Assemble 2x2 confusion matrix statistics",
        "Implement iterative descent step optimizations",
        "Visualize dynamic boundary updates on scatter plots"
      ],
      progress: 0
    }
  ],
  "NLP & Sentiment Specialist": [
    {
      id: "nlp_tok",
      title: "Text Tokenization & Parsing Algorithms",
      duration: "Week 1-2",
      desc: "Strip punctuations, isolate grammatical tokens, exclude noisy stop-words, and construct responsive lexical states.",
      tasks: [
        "Structure custom string scanning tokenizers",
        "Compile lexicon matches with weight dictionaries",
        "Handle case folds and special character exclusions"
      ],
      progress: 0
    },
    {
      id: "nlp_polarity",
      title: "Custom Lexicon Polarity Estimation",
      duration: "Week 2-3",
      desc: "Calculate moving sentiment scores, handle intense sentiment modifiers, and summarize text block polarity spreads.",
      tasks: [
        "Integrate scoring multipliers for modifiers",
        "Graph statistical sentiment frequency charts",
        "Output real-time text analysis logs"
      ],
      progress: 0
    },
    {
      id: "nlp_prediction",
      title: "Stream Analysis & Trend Modeling",
      duration: "Week 3-4",
      desc: "Synthesize temporal text sequences, compute moving sentiment bounds, and map correlations to external variables.",
      tasks: [
        "Smooth daily text indices charts with EMA",
        "Synthesize sentiment logs with timestamp metadata",
        "Verify correlation against quantitative targets"
      ],
      progress: 0
    }
  ],
  "Financial Analyst Intern": [
    {
      id: "fin_smoothing",
      title: "Fluctuation Smoothing & Volatility Trends",
      duration: "Week 1-2",
      desc: "Configure multi-period exponential moving averages (EMA), map standard deviation bounds, and manage weekend gaps.",
      tasks: [
        "Write exponential weighting recurrence loops",
        "Graph upper and lower Bollinger-style ranges",
        "Establish interpolation values for missing intervals"
      ],
      progress: 0
    },
    {
      id: "fin_holt",
      title: "Holt-Winters Trend Parameter Estimation",
      duration: "Week 2-3",
      desc: "Model dynamic levels and slope modifiers over asset graphs, tracking historical absolute errors.",
      tasks: [
        "Derive alpha and beta parameter sensitivity bounds",
        "Calculate historical residuals variance",
        "Evaluate double exponential trend-line fits"
      ],
      progress: 0
    },
    {
      id: "fin_forecast",
      title: "Confidence Bands & Trend Forecasting",
      duration: "Week 3-4",
      desc: "Compute multi-period future trajectory vectors, determine confidence spread indices, and audit accuracy constraints.",
      tasks: [
        "Generate multi-day price projection bands",
        "Plot shaded 95% confidence intervals",
        "Validate forecast errors bounds via MSE charts"
      ],
      progress: 0
    }
  ]
};

// Generic alternative tracks when user has not yet applied or registered
const ALL_TRACKS_IDS = Object.keys(MODULES_BY_TRACK);

export default function ApplicationStatusDashboard({ userEmail, userName, userProfile, onUpdateUserStatus }) {
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [dbState, setDbState] = useState(null);
  const [enrolledTracker, setEnrolledTracker] = useState([]);
  
  // Track selected tab to filter modules visual grid
  const [activeFilterTrack, setActiveFilterTrack] = useState("");

  // Target task assignment submission states
  const [submissions, setSubmissions] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [selModuleId, setSelModuleId] = useState("");
  const [subGithub, setSubGithub] = useState("");
  const [subNotes, setSubNotes] = useState("");

  const appliedDetails = userProfile?.internshipDetails || null;
  const isApplied = !!userProfile?.appliedForInternship;
  const currentTrackName = appliedDetails?.track || "Unapplied Candidate Support";

  // Pre-load enrolled modules and assignments on mount or change of user profile
  useEffect(() => {
    if (userEmail) {
      loadModulesProgress();
      loadSubmissions(userEmail);
    }
  }, [userEmail, isApplied, currentTrackName]);

  // Set the default track filter based on what the candidate applied for
  useEffect(() => {
    if (isApplied && currentTrackName && ALL_TRACKS_IDS.includes(currentTrackName)) {
      setActiveFilterTrack(currentTrackName);
    } else {
      setActiveFilterTrack(ALL_TRACKS_IDS[0]);
    }
  }, [isApplied, currentTrackName]);

  // Handle loading submitted assignments
  const loadSubmissions = async (email) => {
    try {
      const resp = await fetch(`/api/internship/submissions?email=${encodeURIComponent(email)}`);
      const data = await resp.json();
      if (data.success && data.submittedAssignments) {
        setSubmissions(data.submittedAssignments);
      }
    } catch (err) {
      console.warn("Error retrieving module submission logs:", err);
    }
  };

  // Handle posting a new submission
  const handleAssignmentSubmit = async (e) => {
    e.preventDefault();
    if (!selModuleId) {
      setErrorMsg("Please select a target module to submit an assignment for.");
      return;
    }
    if (!subGithub.trim() || !subGithub.includes("github.com")) {
      setErrorMsg("Please provide a valid GitHub repository or document URL.");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");

    // Find module title
    const modTemplate = MODULES_BY_TRACK[activeFilterTrack]?.find(m => m.id === selModuleId) || 
                       Object.values(MODULES_BY_TRACK).flat().find(m => m.id === selModuleId);
    
    if (!modTemplate) {
      setErrorMsg("Selected module template is invalid.");
      setSubmitting(false);
      return;
    }

    try {
      const resp = await fetch("/api/internship/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          submission: {
            moduleId: selModuleId,
            moduleTitle: modTemplate.title,
            githubUrl: subGithub.trim(),
            notes: subNotes.trim(),
            status: "Pending" // Initial status when a student uploads code.
          }
        })
      });
      const data = await resp.json();
      if (data.success) {
        setSuccessMsg(`Assignment for "${modTemplate.title}" submitted successfully!`);
        setSubGithub("");
        setSubNotes("");
        setSelModuleId("");
        // Reload list
        await loadSubmissions(userEmail);
        setTimeout(() => setSuccessMsg(""), 5050);
      } else {
        throw new Error(data.error || "Submission trigger failed");
      }
    } catch (err) {
      setErrorMsg("Failed to upload assignment: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const loadModulesProgress = async () => {
    setLoading(true);
    setErrorMsg("");
    try {
      const resp = await fetch(`/api/internship/modules?email=${encodeURIComponent(userEmail)}`);
      const data = await resp.json();
      if (data.success && data.enrolledModules && data.enrolledModules.length > 0) {
        setEnrolledTracker(data.enrolledModules);
      } else {
        // Prepare initial template list of modules based on the candidate's chosen track
        const defaultTrack = isApplied && ALL_TRACKS_IDS.includes(currentTrackName)
          ? currentTrackName
          : "Data Science Intern";
          
        const initialList = MODULES_BY_TRACK[defaultTrack].map(m => ({
          ...m,
          track: defaultTrack,
          enrolledAt: new Date().toISOString()
        }));
        setEnrolledTracker(initialList);
      }
    } catch (err) {
      console.warn("Error fetching persistent modules, falling back to local simulation:", err);
      // Fallback local mockup
      const currentSelectionTrack = isApplied && ALL_TRACKS_IDS.includes(currentTrackName)
        ? currentTrackName
        : "Data Science Intern";
      setEnrolledTracker(MODULES_BY_TRACK[currentSelectionTrack].map(m => ({
        ...m,
        track: currentSelectionTrack,
        enrolledAt: new Date().toISOString()
      })));
    } finally {
      setLoading(false);
    }
  };

  const saveModulesProgress = async (updatedList) => {
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const resp = await fetch("/api/internship/modules", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          enrolledModules: updatedList
        })
      });
      const data = await resp.json();
      if (data.success) {
        setSuccessMsg("Progress saved successfully to MongoDB database!");
        setTimeout(() => setSuccessMsg(""), 4000);
      } else {
        throw new Error(data.error || "Save endpoint unsuccessful");
      }
    } catch (err) {
      console.warn("Could not synchronize progress to server collection:", err);
      setErrorMsg("Progress updated locally. Could not save to database proxy: " + err.message);
    }
  };

  const handleTaskToggle = (moduleId, taskIndex) => {
    const listCopy = enrollAndLoadIfMissing();
    const updated = listCopy.map(m => {
      if (m.id === moduleId) {
        const itemTasks = m.tasks || [];
        const taskName = itemTasks[taskIndex];
        
        // Track completed checklist
        const prevCompleted = m.completedTasks || [];
        let newCompleted;
        if (prevCompleted.includes(taskName)) {
          newCompleted = prevCompleted.filter(t => t !== taskName);
        } else {
          newCompleted = [...prevCompleted, taskName];
        }

        // Calculate progress percentage based on task completion
        const calculatedProgress = itemTasks.length > 0 
          ? Math.round((newCompleted.length / itemTasks.length) * 100)
          : 100;

        return {
          ...m,
          completedTasks: newCompleted,
          progress: calculatedProgress
        };
      }
      return m;
    });

    setEnrolledTracker(updated);
    saveModulesProgress(updated);
  };

  const handleQuickComplete = (moduleId) => {
    const listCopy = enrollAndLoadIfMissing();
    const updated = listCopy.map(m => {
      if (m.id === moduleId) {
        return {
          ...m,
          completedTasks: [...(m.tasks || [])],
          progress: 100
        };
      }
      return m;
    });
    setEnrolledTracker(updated);
    saveModulesProgress(updated);
  };

  const enrollAndLoadIfMissing = () => {
    // Ensure that if the current filter track is not yet represented in enrolledTracker, we pre-insert it
    const hasAnyForFiltered = enrolledTracker.some(m => m.track === activeFilterTrack);
    if (!hasAnyForFiltered) {
      const newModules = MODULES_BY_TRACK[activeFilterTrack].map(m => ({
        ...m,
        track: activeFilterTrack,
        enrolledAt: new Date().toISOString(),
        progress: 0,
        completedTasks: []
      }));
      const merged = [...enrolledTracker, ...newModules];
      return merged;
    }
    return enrolledTracker;
  };

  const handleEnrollAllTrackModules = (trackName) => {
    const duplicateCheck = enrolledTracker.some(m => m.track === trackName);
    if (duplicateCheck) {
      setSuccessMsg(`Already enrolled in ${trackName} curriculum!`);
      setTimeout(() => setSuccessMsg(""), 3000);
      return;
    }

    const newModules = MODULES_BY_TRACK[trackName].map(m => ({
      ...m,
      track: trackName,
      progress: 0,
      completedTasks: [],
      enrolledAt: new Date().toISOString()
    }));

    const combined = [...enrolledTracker, ...newModules];
    setEnrolledTracker(combined);
    saveModulesProgress(combined);
    setSuccessMsg(`Successfully enrolled in ${trackName} program! Start completing tasks now.`);
    setTimeout(() => setSuccessMsg(""), 4000);
  };

  const handleWipeProgress = () => {
    if (confirm("Reset all academic modules progress bars value to 0% and clear your checklist?")) {
      const reset = enrolledTracker.map(m => ({
        ...m,
        progress: 0,
        completedTasks: []
      }));
      setEnrolledTracker(reset);
      saveModulesProgress(reset);
    }
  };

  // Calculations for overall track progress
  const filteredTrackerModules = enrolledTracker.filter(m => m.track === activeFilterTrack);
  const activeTracksCount = enrolledTracker.reduce((acc, current) => {
    if (!acc.includes(current.track)) acc.push(current.track);
    return acc;
  }, []);

  const overallProgressPercent = filteredTrackerModules.length > 0 
    ? Math.round(filteredTrackerModules.reduce((sum, m) => sum + (m.progress || 0), 0) / filteredTrackerModules.length)
    : 0;

  return (
    <div id="course-grad-tracker-dashboard" className="space-y-6">
      
      {/* Dynamic Header Badge showing status of the Application */}
      <div id="app-status-bar" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 md:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-[10px] tracking-wider uppercase bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/50 px-2.5 py-0.5 rounded-full font-bold text-indigo-600 dark:text-indigo-400">
                Application Status Monitor
              </span>
              {isApplied ? (
                <span className="text-[10px] tracking-wider uppercase bg-emerald-50 dark:bg-emerald-950/20 px-2 py-0.5 rounded-full font-extrabold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Active Candidate
                </span>
              ) : (
                <span className="text-[10px] tracking-wider uppercase bg-amber-50 dark:bg-amber-950/20 px-2 py-0.5 rounded-full font-extrabold text-amber-600 dark:text-amber-400">
                  ⚠️ Form Incomplete
                </span>
              )}
            </div>
            
            <div className="flex items-center gap-2.5 mt-1">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-lg shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="text-left">
                <h3 className="font-extrabold text-slate-800 dark:text-slate-100 text-sm">
                  {isApplied ? `Enrolled Program: ${currentTrackName}` : "Pre-enrolled Temporary Curriculum Playground"}
                </h3>
                <p className="text-[11px] text-slate-650 dark:text-slate-400 font-medium">
                  {isApplied 
                    ? `Applicant Account: ${userEmail} (Registered in live MongoDB Sandbox)`
                    : "Fill out the 'Apply for Internship' tab first to locks in your durable target academic stream."
                  }
                </p>
              </div>
            </div>
          </div>

          <div id="quick-actions-sync" className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                loadModulesProgress();
                loadSubmissions(userEmail);
              }}
              disabled={loading}
              className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-[10px] font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition-colors"
              title="Queries MongoDB to fetch actual progress bars save point"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-indigo-500 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh Status</span>
            </button>
            <button
              onClick={handleWipeProgress}
              className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 rounded-lg text-[10px] font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5 cursor-pointer transition-colors"
              title="Clears all steps completion checks"
            >
              Reset All
            </button>
          </div>
        </div>

        {/* Global Progress Card for active candidate track */}
        <div className="mt-5 p-4 bg-slate-50 dark:bg-slate-950/60 border border-slate-150 dark:border-slate-850 rounded-xl space-y-3">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-700 dark:text-slate-350 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              <span>Current Curriculum Focus: <b>{activeFilterTrack}</b></span>
            </span>
            <span className="text-indigo-650 dark:text-indigo-400 font-extrabold bg-white dark:bg-slate-900 py-0.5 px-2 rounded-md border border-slate-200 dark:border-slate-800">
              {overallProgressPercent}% Track Complete
            </span>
          </div>
          
          <div className="w-full bg-slate-200 dark:bg-slate-850 h-2.5 rounded-full overflow-hidden shadow-inner flex">
            <div 
              className="bg-gradient-to-r from-indigo-500 via-indigo-650 to-emerald-500 h-full rounded-full transition-all duration-500"
              style={{ width: `${overallProgressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] text-slate-450 pt-1">
            <span className="flex items-center gap-1">
              <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
              Progress: {filteredTrackerModules.filter(m => m.progress === 100).length} of {filteredTrackerModules.length || 3} certified modules completed
            </span>
            <span>Requirement: Achieve 100% on active target track to trigger recommendation document</span>
          </div>
        </div>

        {/* Notification overlays inline */}
        {successMsg && (
          <div className="mt-3 p-3 bg-emerald-50 dark:bg-emerald-950/25 border border-emerald-250 dark:border-emerald-850 text-emerald-700 dark:text-emerald-400 text-xs rounded-lg font-bold flex items-center gap-1.5 animate-fade-in">
            <CheckCircle2 className="w-4 h-4" />
            <span>{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="mt-3 p-3 bg-rose-50 dark:bg-rose-950/25 border border-rose-250 dark:border-rose-855 text-rose-700 dark:text-rose-400 text-xs rounded-lg font-bold flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse"></span>
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Grid of Track Selection Tabs in dashboard to explore options */}
      <div className="space-y-2">
        <span className="text-[10px] uppercase font-bold tracking-wider text-slate-450 block">
          Filter / Browse Enrolled Modules & Curriculum Streams
        </span>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {ALL_TRACKS_IDS.map((trId) => {
            const hasAppliedToIt = isApplied && currentTrackName === trId;
            const hasEnrolledAnyInIt = enrolledTracker.some(m => m.track === trId);
            const isSelected = activeFilterTrack === trId;
            
            return (
              <button
                key={trId}
                onClick={() => setActiveFilterTrack(trId)}
                className={`p-3 text-left rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected 
                    ? "bg-indigo-650 hover:bg-indigo-700 border-indigo-700 text-white shadow-xs" 
                    : "bg-white hover:bg-slate-50 dark:bg-slate-905 dark:hover:bg-slate-900 border-slate-205 dark:border-slate-805 text-slate-800 dark:text-slate-200"
                }`}
              >
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider opacity-80 block">
                    {trId.replace(" Intern", "").replace(" Engineer", "")}
                  </span>
                  <span className="text-[11px] font-black block mt-1 line-clamp-1">
                    {trId}
                  </span>
                </div>
                
                <div className="mt-3 flex items-center justify-between text-[10px] width-full">
                  {hasAppliedToIt ? (
                    <span className={`px-1.5 py-0.5 rounded-xs font-black uppercase text-[8px] ${isSelected ? "bg-white text-indigo-700" : "bg-indigo-100 text-indigo-700"}`} title="Target Major">
                      ★ Active
                    </span>
                  ) : hasEnrolledAnyInIt ? (
                    <span className="opacity-75 font-semibold text-[8px]">Enrolled</span>
                  ) : (
                    <span className="opacity-50 text-[8px]">Not Enrolled</span>
                  )}
                  
                  {/* Plus enroll shortcut */}
                  {!hasEnrolledAnyInIt && !isSelected && (
                    <span 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEnrollAllTrackModules(trId);
                      }}
                      className="p-1 hover:bg-indigo-50 hover:text-indigo-700 rounded-sm"
                      title="Enroll in all course modules of this track"
                    >
                      <Plus className="w-3 h-3" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Core Modules Progress Bars List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-850 dark:text-slate-150 text-sm flex items-center gap-1.5">
            <BookOpen className="w-4 h-4 text-indigo-600" />
            Active modules under <b>{activeFilterTrack}</b>
          </h3>
          
          {!enrolledTracker.some(m => m.track === activeFilterTrack) && (
            <button
              onClick={() => handleEnrollAllTrackModules(activeFilterTrack)}
              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-[10px] cursor-pointer flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Enrol in Modules
            </button>
          )}
        </div>

        {/* Warning if they are looking at a track that isn't their chosen internship domain */}
        {isApplied && currentTrackName !== activeFilterTrack && (
          <div className="p-3 bg-indigo-50/40 dark:bg-indigo-950/15 text-indigo-600 dark:text-indigo-400 text-[11px] rounded-xl border border-dashed border-indigo-200/50 flex items-center justify-between gap-2 font-medium">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600 animate-spin" />
              Note: Your declared candidate track is actually <b>{currentTrackName}</b>. However, you are welcome to browse and study alternate streams!
            </span>
            <button
              onClick={() => handleEnrollAllTrackModules(activeFilterTrack)}
              className="px-2 py-0.5 bg-indigo-100 text-indigo-800 rounded-md hover:bg-indigo-200 text-[10px]"
            >
              Express Enroll
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(MODULES_BY_TRACK[activeFilterTrack] || []).map((moduleTemplate) => {
            // Find active enrolled status record
            const enrolledRecord = enrolledTracker.find(m => m.id === moduleTemplate.id);
            const isEnrolled = !!enrolledRecord;
            const progressVal = isEnrolled ? (enrolledRecord.progress || 0) : 0;
            const completedTaskNames = isEnrolled ? (enrolledRecord.completedTasks || []) : [];
            const isCompleted = progressVal === 100;

            return (
              <div 
                key={moduleTemplate.id} 
                className={`bg-white dark:bg-slate-900 border rounded-2xl p-5 space-y-4 flex flex-col justify-between shadow-2xs hover:scale-102 transition-all duration-200 ${
                  isCompleted 
                    ? "border-emerald-200 dark:border-emerald-900 shadow-md shadow-emerald-500/5" 
                    : isEnrolled 
                      ? "border-amber-200/80 dark:border-indigo-900" 
                      : "border-slate-200 dark:border-slate-800 opacity-80"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-400 font-mono tracking-wider font-bold">
                      {moduleTemplate.duration}
                    </span>
                    {isCompleted ? (
                      <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 uppercase tracking-wide text-[9px]">
                        <Check className="w-2.5 h-2.5" /> Passed
                      </span>
                    ) : isEnrolled ? (
                      <span className="bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold px-2 py-0.5 rounded-full uppercase tracking-wide text-[9px]">
                        Studying
                      </span>
                    ) : (
                      <span className="bg-slate-100 dark:bg-slate-950 text-slate-500 font-bold px-2 py-0.5 rounded-full uppercase tracking-wide text-[9px] flex items-center gap-1">
                        <Lock className="w-2.5 h-2.5" /> Locked
                      </span>
                    )}
                  </div>

                  <div className="text-left">
                    <h4 className="font-extrabold text-slate-850 dark:text-slate-100 text-xs tracking-tight line-clamp-1">
                      {moduleTemplate.title}
                    </h4>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal mt-1 min-h-[40px]">
                      {moduleTemplate.desc}
                    </p>
                  </div>

                  {/* Tasks Completion Checklist */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">
                      Enroled Tasks Checklist
                    </span>
                    <div className="space-y-1.5">
                      {moduleTemplate.tasks.map((taskStr, taskIdx) => {
                        const isTaskDone = completedTaskNames.includes(taskStr);
                        return (
                          <div 
                            key={taskIdx}
                            onClick={() => {
                              if (!isEnrolled) {
                                handleEnrollAllTrackModules(activeFilterTrack);
                              } else {
                                handleTaskToggle(moduleTemplate.id, taskIdx);
                              }
                            }}
                            className={`p-2 rounded-lg border text-[10px] flex items-start gap-2 cursor-pointer transition-all ${
                              isTaskDone 
                                ? "bg-emerald-50/40 dark:bg-emerald-950/10 border-emerald-200/50 text-emerald-700 dark:text-emerald-400" 
                                : "bg-slate-50 dark:bg-slate-950/20 border-slate-150 dark:border-slate-850 hover:bg-slate-100 text-slate-700 dark:text-slate-300"
                            }`}
                          >
                            <div className={`w-3.5 h-3.5 rounded-xs border text-white flex items-center justify-center shrink-0 mt-0.5 ${
                              isTaskDone 
                                ? "bg-emerald-505 border-emerald-505" 
                                : "bg-white dark:bg-slate-900 border-slate-300"
                            }`}>
                              {isTaskDone && <Check className="w-2.5 h-2.5 text-indigo-650 font-black" />}
                            </div>
                            <span className={`leading-snug ${isTaskDone ? "line-through opacity-75" : ""}`}>
                              {taskStr}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Progress bar in form inside module card */}
                <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="text-slate-450">Module Progress</span>
                    <span className="font-extrabold text-slate-800 dark:text-slate-200">{progressVal}%</span>
                  </div>

                  <div className="w-full bg-slate-105 dark:bg-slate-950 h-1.5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full transition-all duration-300 ${
                        isCompleted ? "bg-emerald-505" : "bg-indigo-605"
                      }`}
                      style={{ width: `${progressVal}%` }}
                    />
                  </div>

                  <div className="flex items-center gap-1.5 pt-1.5">
                    {isEnrolled ? (
                      <button
                        onClick={() => handleQuickComplete(moduleTemplate.id)}
                        disabled={isCompleted}
                        className={`w-full py-1.5 px-2.5 rounded-lg text-[10px] font-bold text-center transition-all ${
                          isCompleted
                            ? "bg-slate-50 text-slate-400 border border-slate-205 cursor-not-allowed"
                            : "bg-indigo-100 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-400 hover:bg-indigo-200 cursor-pointer"
                        }`}
                      >
                        {isCompleted ? "Fully Mastered" : "Instant Fill Clear"}
                      </button>
                    ) : (
                      <button
                        onClick={() => handleEnrollAllTrackModules(activeFilterTrack)}
                        className="w-full py-1.5 px-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-[10px] font-extrabold text-center transition-all cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3 h-3" /> Enroll Track
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Interactive Telemetry & Recharts Analysis Panel */}
      <InteractiveAnalytics 
        enrolledTracker={enrolledTracker} 
        submissions={submissions} 
        activeTrack={activeFilterTrack} 
      />

      {/* Module Submission History & Interactive Submission Panel */}
      <div id="module-submissions-session-panel" className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Left Column: Form to post a new assignment */}
        <div id="new-assignment-form-card" className="xl:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-3xs text-left">
          <div className="pb-3 border-b border-slate-100 dark:border-slate-800">
            <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-250 flex items-center gap-1.5">
              <Send className="w-4 h-4 text-indigo-650" />
              Submit Assignment Code
            </h4>
            <p className="text-[10px] text-slate-450 mt-1">Upload files or repositories for formal committee assessment.</p>
          </div>

          <form onSubmit={handleAssignmentSubmit} className="space-y-4 text-xs font-semibold text-slate-650">
            {/* Form Warning/State Banner */}
            {!isApplied && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 rounded-lg text-[10px] leading-tight font-medium">
                ⚠️ Your official internship stream is unconfirmed. You can submit practice files under <strong className="font-bold">{activeFilterTrack}</strong>.
              </div>
            )}

            <div className="space-y-1">
              <label htmlFor="submit-module-id" className="text-[10px] uppercase text-slate-450 block">Target Syllabus Module</label>
              <select
                id="submit-module-id"
                value={selModuleId}
                onChange={(e) => setSelModuleId(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-805 rounded-lg p-2.5 text-slate-800 dark:text-slate-150"
                required
              >
                <option value="">-- Choose Module --</option>
                {(MODULES_BY_TRACK[activeFilterTrack] || []).map((m) => {
                  const isModCompleted = enrolledTracker.find(r => r.id === m.id)?.progress === 100;
                  return (
                    <option key={m.id} value={m.id}>
                      {m.title} {isModCompleted ? " (✓ Checklist Complete)" : ""}
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="submit-github-url" className="text-[10px] uppercase text-slate-450 block">GitHub Repository / File Delivery URL</label>
              <input
                id="submit-github-url"
                value={subGithub}
                onChange={(e) => setSubGithub(e.target.value)}
                type="url"
                placeholder="https://github.com/developer/project-repository"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-805 rounded-lg p-2.5 text-slate-800 dark:text-slate-150 font-mono text-[10px] placeholder-slate-400"
                required
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="submit-notes" className="text-[10px] uppercase text-slate-450 block">Developer Notes & Implementation Summarizes (Optional)</label>
              <textarea
                id="submit-notes"
                value={subNotes}
                onChange={(e) => setSubNotes(e.target.value)}
                placeholder="Declare any special loss algorithms tested, r-squared bounds achieved, or issues experienced here..."
                rows="3"
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-205 dark:border-slate-805 rounded-lg p-2.5 text-slate-800 dark:text-slate-150 leading-relaxed placeholder-slate-400 font-medium"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 transition-all shadow-xs"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Registering Deliverable...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Task Assignment</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Submission list with Pending, Under Review, Approved status logs */}
        <div id="assignment-submissions-log-card" className="xl:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4 shadow-3xs text-left flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <h4 className="font-extrabold text-sm text-slate-800 dark:text-slate-250 flex items-center gap-1.5">
                  <FileCode className="w-4 h-4 text-indigo-650" />
                  Live Module Submission History
                </h4>
                <p className="text-[10px] text-slate-450 mt-1">Official real-time review tracks linked to the sandbox database.</p>
              </div>

              {/* Status Counter Chips */}
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200/50">
                  {submissions.filter(s => s.status === "Pending").length} Pending
                </span>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-405 border border-blue-200/50">
                  {submissions.filter(s => s.status === "Under Review").length} Reviewing
                </span>
                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50">
                  {submissions.filter(s => s.status === "Approved").length} Passed
                </span>
              </div>
            </div>

            {/* List block */}
            {submissions.length === 0 ? (
              <div className="py-12 text-center text-slate-400 space-y-2">
                <Clock className="w-8 h-8 text-slate-300 mx-auto stroke-1" />
                <p className="text-xs font-semibold">No assignment files logged for this candidate session.</p>
                <p className="text-[10px] text-slate-450">Select a syllabus module on the left side to register your first code review milestone.</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
                {submissions.map((sub) => {
                  const isApproved = sub.status === "Approved";
                  const isUnderReview = sub.status === "Under Review";
                  const isPending = sub.status === "Pending";

                  return (
                    <div 
                      key={sub.id} 
                      className={`p-3.5 border rounded-xl space-y-2.5 transition-all hover:border-slate-300 dark:hover:border-slate-700 ${
                        isApproved 
                          ? "bg-emerald-50/10 dark:bg-emerald-950/5 border-emerald-100 dark:border-emerald-900/50" 
                          : isUnderReview 
                            ? "bg-blue-50/10 dark:bg-blue-950/5 border-blue-100 dark:border-blue-900/50"
                            : "bg-slate-50/40 dark:bg-slate-950/10 border-slate-200 dark:border-slate-800"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <span className="text-[8px] font-mono font-bold tracking-widest text-slate-400 uppercase">
                            MODULE SPECIFICATION ID: {sub.moduleId}
                          </span>
                          <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-100">
                            {sub.moduleTitle}
                          </h5>
                        </div>

                        {/* Custom Visual Badges based on assessment state */}
                        {isApproved && (
                          <span className="shrink-0 text-[10px] font-extrabold bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400 px-2.5 py-0.5 rounded-full border border-emerald-200/50 flex items-center gap-1 font-mono uppercase">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            Approved
                          </span>
                        )}
                        {isUnderReview && (
                          <span className="shrink-0 text-[10px] font-extrabold bg-blue-50 dark:bg-blue-955/25 text-blue-600 dark:text-blue-400 px-2.5 py-0.5 rounded-full border border-blue-250/50 flex items-center gap-1 font-mono uppercase">
                            <RefreshCw className="w-3 h-3 text-blue-500 animate-spin" />
                            Under Review
                          </span>
                        )}
                        {isPending && (
                          <span className="shrink-0 text-[10px] font-extrabold bg-amber-50 dark:bg-amber-955/25 text-amber-600 dark:text-amber-400 px-2.5 py-0.5 rounded-full border border-amber-250/50 flex items-center gap-1 font-mono uppercase animate-pulse">
                            <Clock className="w-3 h-3 text-amber-500" />
                            Pending
                          </span>
                        )}
                      </div>

                      {/* Links and text */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[10px] font-semibold text-slate-500 pt-1 border-t border-slate-100/60 dark:border-slate-850">
                        <div>
                          <span className="text-[8px] uppercase text-slate-400 block mb-0.5">Submitted Repository</span>
                          <a 
                            href={sub.githubUrl} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1 font-mono max-w-full truncate"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{sub.githubUrl}</span>
                          </a>
                        </div>
                        <div>
                          <span className="text-[8px] uppercase text-slate-400 block mb-0.5">Uploaded Date</span>
                          <span className="text-slate-600 dark:text-slate-300 font-mono">
                            {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : "Date unavailable"}
                          </span>
                        </div>
                      </div>

                      {sub.notes && (
                        <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-lg text-[10px] text-slate-600 dark:text-slate-350 italic leading-relaxed border border-slate-100 dark:border-slate-900 font-medium">
                          <strong className="not-italic text-slate-400 block text-[8px] uppercase font-bold tracking-wider mb-0.5">Developer Comment Notes:</strong>
                          "{sub.notes}"
                        </div>
                      )}

                      {/* Evaluator Panel */}
                      <div className="bg-indigo-50/30 dark:bg-indigo-950/10 p-2.5 rounded-lg text-[10px] border border-indigo-100/30 dark:border-indigo-900/30 space-y-1">
                        <span className="text-slate-450 font-bold uppercase text-[8px] tracking-wider block">
                          Academic Committee feedback & assessment:
                        </span>
                        <p className="text-slate-750 dark:text-slate-300 leading-normal font-medium">
                          {sub.feedback}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[9px] text-slate-450 font-medium">
            <span>Clicking "Refresh Status" in the header pulls latest grading logs.</span>
            <span>Code Alpha Evaluation Criteria Spec-V2.1</span>
          </div>
        </div>

      </div>

      {/* Graduation Target checklist summary criteria */}
      <div id="lor-requisites-view" className="bg-linear-to-r from-indigo-950 via-slate-950 to-slate-900 border border-indigo-900 rounded-2xl p-6 text-white space-y-4">
        <div id="lor-req-head" className="flex items-center gap-2.5">
          <div id="lor-badge-ico" className="w-9 h-9 rounded-xl bg-indigo-900/55 text-indigo-400 border border-indigo-505 flex items-center justify-center shadow-md">
            <Award className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h4 id="lor-hdr-txt" className="font-extrabold text-xs">Official Recommendation Release Parameters</h4>
            <p id="lor-desc-sub" className="text-[10px] text-indigo-300">Achieve verified curriculum completions to claim academic credentials.</p>
          </div>
        </div>

        <div id="lor-grid-steps" className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[11px] pt-2">
          {/* Step 1 */}
          <div id="lor-step-card-1" className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <span className="text-[9px] text-indigo-400 font-mono font-bold block uppercase">Requirement 1</span>
              <strong className="text-white block font-bold">Declare Internship Stream</strong>
              <p className="text-[10px] text-slate-300">Submit the candidacy application details form with matching links.</p>
            </div>
            <div className="pt-2 flex items-center gap-1.5">
              {isApplied ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Met
                </span>
              ) : (
                <span className="text-amber-400 font-bold flex items-center gap-1">
                  <Hourglass className="w-3.5 h-3.5" /> Pending Application
                </span>
              )}
            </div>
          </div>

          {/* Step 2 */}
          <div id="lor-step-card-2" className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <span className="text-[9px] text-indigo-400 font-mono font-bold block uppercase">Requirement 2</span>
              <strong className="text-white block font-bold">Enrol & Active Study Status</strong>
              <p className="text-[10px] text-slate-300">Formally enroll in active academic courses to spawn progress tracking bars.</p>
            </div>
            <div className="pt-2 flex items-center gap-1.5">
              {enrolledTracker.length > 0 ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Met ({activeTracksCount.length} active tracks)
                </span>
              ) : (
                <span className="text-amber-400 font-bold flex items-center gap-1">
                  <Hourglass className="w-3.5 h-3.5" /> 0 Enrolled Modules
                </span>
              )}
            </div>
          </div>

          {/* Step 3 */}
          <div id="lor-step-card-3" className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <span className="text-[9px] text-indigo-400 font-mono font-bold block uppercase">Requirement 3</span>
              <strong className="text-white block font-bold">Complete Active Checklist Tasks</strong>
              <p className="text-[10px] text-slate-300">Click deliverables checkbox steps to boost the progress metric to 100%.</p>
            </div>
            <div className="pt-2 flex items-center gap-1.5">
              {overallProgressPercent === 100 ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 100% Mastered!
                </span>
              ) : (
                <span className="text-indigo-300 font-bold flex items-center gap-1">
                  <Hourglass className="w-3.5 h-3.5 animate-pulse" /> {overallProgressPercent}% Complete
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
