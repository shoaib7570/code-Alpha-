import { useState, useEffect } from "react";
import { 
  Briefcase, 
  Send, 
  Github, 
  Linkedin, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight, 
  FileText, 
  GraduationCap
} from "lucide-react";

export default function InternshipApplication({ userEmail, userName, onUpdateUserStatus }) {
  const [track, setTrack] = useState("Data Science Intern");
  const [background, setBackground] = useState("");
  const [github, setGithub] = useState("");
  const [linkedin, setLinkedin] = useState("");
  const [statement, setStatement] = useState("");
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [apiData, setApiData] = useState(null);

  // Helper to dynamically set relevant mock portfolio indicators
  const handleTrackSelect = (trackId, forcePrepopulate = false) => {
    setTrack(trackId);
    
    // Auto-populate corresponding realistic values if fields are empty, or if specifically forced
    const isBackgroundEmpty = !background.trim() || forcePrepopulate || background === "BS in Data Science & Applied Statistics" || background === "MS in Machine Learning & Neural Networks" || background === "BS in Computational Linguistics & NLP" || background === "BBA in Quantitative Finance & Forecasting";
    const isGithubEmpty = !github.trim() || forcePrepopulate || github.includes("github.com/developer/");
    const isLinkedinEmpty = !linkedin.trim() || forcePrepopulate || linkedin.includes("linkedin.com/posts/");
    const isStatementEmpty = !statement.trim() || forcePrepopulate || statement.includes("passionate about") || statement.includes("aim to implement") || statement.includes("My focus is") || statement.includes("interested in predicting");

    if (trackId === "Data Science Intern") {
      if (isBackgroundEmpty) setBackground("BS in Data Science & Applied Statistics");
      if (isGithubEmpty) setGithub("https://github.com/developer/alpha-data-science");
      if (isLinkedinEmpty) setLinkedin("https://www.linkedin.com/posts/developer-data-science-eda");
      if (isStatementEmpty) setStatement("I am highly passionate about extracting quantitative models and designing Pearson correlation heatmaps.");
    } else if (trackId === "Machine Learning Engineer") {
      if (isBackgroundEmpty) setBackground("MS in Machine Learning & Neural Networks");
      if (isGithubEmpty) setGithub("https://github.com/developer/alpha-ml-engineering");
      if (isLinkedinEmpty) setLinkedin("https://www.linkedin.com/posts/developer-ml-regression");
      if (isStatementEmpty) setStatement("I aim to implement custom loss optimization routines, design robust logistic classifiers, and estimate parameters offline.");
    } else if (trackId === "NLP & Sentiment Specialist") {
      if (isBackgroundEmpty) setBackground("BS in Computational Linguistics & NLP");
      if (isGithubEmpty) setGithub("https://github.com/developer/alpha-nlp-sentiment");
      if (isLinkedinEmpty) setLinkedin("https://www.linkedin.com/posts/developer-nlp-lexicons");
      if (isStatementEmpty) setStatement("My focus is on simulating twitter text tokens, calculating moving scoring indices, and optimizing dictionary classifiers.");
    } else if (trackId === "Financial Analyst Intern") {
      if (isBackgroundEmpty) setBackground("BBA in Quantitative Finance & Forecasting");
      if (isGithubEmpty) setGithub("https://github.com/developer/alpha-financial-forecasting");
      if (isLinkedinEmpty) setLinkedin("https://www.linkedin.com/posts/developer-financial-forecaster");
      if (isStatementEmpty) setStatement("I am interested in predicting time-series stock trends, smoothing daily fluctuations using EMA indices, and configuring ARIMA bounds.");
    }
  };

  // Prepopulate on first render with the current track
  useEffect(() => {
    if (!success && !background && !github && !linkedin) {
      handleTrackSelect(track);
    }
  }, [track]);

  // Load existing application if any on mount or when user status updates
  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await fetch(`/api/auth/user-status?email=${encodeURIComponent(userEmail)}`);
        const data = await response.json();
        if (data.success && data.user && data.user.appliedForInternship) {
          setSuccess(true);
          setApiData(data.user.internshipDetails);
          if (data.user.internshipDetails) {
            setTrack(data.user.internshipDetails.track || "Data Science Intern");
            setBackground(data.user.internshipDetails.background || "");
            setGithub(data.user.internshipDetails.github || "");
            setLinkedin(data.user.internshipDetails.linkedin || "");
            setStatement(data.user.internshipDetails.statement || "");
          }
        }
      } catch (err) {
        console.warn("Could not retrieve existing application payload:", err);
      }
    };
    if (userEmail) {
      fetchStatus();
    }
  }, [userEmail]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    if (!track) {
      setError("Please select an academic track to prioritize.");
      return;
    }
    if (!github.trim() || !github.trim().includes("github.com/")) {
      setError("Please supply a valid GitHub URL link for project assignments.");
      return;
    }
    if (!linkedin.trim() || !linkedin.trim().includes("linkedin.com/")) {
      setError("Please supply a valid LinkedIn showcase presentation URL link.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/internship/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: userEmail,
          track,
          background: background.trim(),
          github: github.trim(),
          linkedin: linkedin.trim(),
          statement: statement.trim()
        })
      });

      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.error || "Failed to persist internship application.");
      }

      setSuccess(true);
      setApiData(result.user.internshipDetails);
      
      // Update core state root
      if (onUpdateUserStatus) {
        onUpdateUserStatus(result.user);
      }
    } catch (err) {
      setError(err.message || "A validation database error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  const tracks = [
    {
      id: "Data Science Intern",
      label: "📊 Data Science & EDA",
      desc: "Perform exploratory analyses, clean datasets (Titanic, Ads Spend), and output Pearson coefficients curves."
    },
    {
      id: "Machine Learning Engineer",
      label: "⚡ Machine Learning Engineering",
      desc: "Evaluate Logistic/Linear classifiers, calculate moving averages convergence, and train offline estimators."
    },
    {
      id: "NLP & Sentiment Specialist",
      label: "🧠 Natural Language Processing (NLP)",
      desc: "Simulate social media sentiment polarity models, compute dictionaries indexes, and classify text blocks."
    },
    {
      id: "Financial Analyst Intern",
      label: "📈 Stock & Financial Forecasting",
      desc: "Train moving averages, apply Holt-Winters trend fits, and model forecasting errors bounds."
    }
  ];

  if (success && apiData) {
    return (
      <div id="application-success-view" className="bg-white dark:bg-slate-900 border border-emerald-100 dark:border-emerald-950/40 rounded-2xl p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row items-center gap-4 border-b border-slate-100 dark:border-slate-850 pb-5">
          <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div className="text-center sm:text-left">
            <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-base">
              Application Durably Registered!
            </h3>
            <p className="text-xs text-slate-500">
              Verified profile: <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{userEmail}</span>
            </p>
          </div>
          <div className="sm:ml-auto">
            <span className="bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full border border-emerald-200/40">
              ● Active Candidate
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-3 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
            <h4 className="font-bold text-slate-800 dark:text-slate-200">Chosen Career Stream</h4>
            <div className="p-3 bg-white dark:bg-slate-900 rounded-lg border border-slate-200/50 dark:border-slate-850">
              <span className="font-black text-indigo-600 dark:text-indigo-400 text-xs">
                {apiData.track}
              </span>
              <p className="text-[10px] text-slate-450 mt-1">
                Curriculum tracks synchronize automatically in the exploratory analyses and ML models panels.
              </p>
            </div>
          </div>

          <div className="space-y-3 bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-105 dark:border-slate-800">
            <h4 className="font-bold text-slate-800 dark:text-slate-200">Synchronized Links</h4>
            <div className="space-y-2">
              <a 
                href={apiData.github} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center gap-2 p-2 bg-white dark:bg-slate-900 rounded-lg border hover:border-indigo-300 dark:hover:border-indigo-900 text-slate-600 dark:text-slate-350"
              >
                <Github className="w-4 h-4 text-slate-800 dark:text-slate-100" />
                <span className="truncate font-mono text-[10px]">{apiData.github}</span>
              </a>
              <a 
                href={apiData.linkedin} 
                target="_blank" 
                rel="noreferrer"
                className="flex items-center gap-2 p-2 bg-white dark:bg-slate-900 rounded-lg border hover:border-indigo-300 dark:hover:border-indigo-900 text-slate-600 dark:text-slate-350"
              >
                <Linkedin className="w-4 h-4 text-indigo-600" />
                <span className="truncate font-mono text-[10px]">{apiData.linkedin}</span>
              </a>
            </div>
          </div>
        </div>

        {apiData.statement && (
          <div className="bg-slate-50 dark:bg-slate-950/60 p-4 rounded-xl border border-slate-100 dark:border-slate-805 text-xs">
            <h4 className="font-bold text-slate-800 dark:text-slate-200 mb-1.5 flex items-center gap-1">
              <FileText className="w-3.5 h-3.5" /> Statement of Career Purpose
            </h4>
            <p className="text-slate-600 dark:text-slate-400 bg-white dark:bg-slate-900 p-3 rounded-lg border border-slate-150 dark:border-slate-850 italic whitespace-pre-wrap">
              "{apiData.statement}"
            </p>
          </div>
        )}

        <div className="pt-2 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-450 gap-2">
          <span>Registered in Database: <b>MongoDB Live</b></span>
          <span>Applied On: {new Date(apiData.appliedAt).toLocaleString()}</span>
        </div>

        <button 
          onClick={() => {
            if (confirm("Are you sure you want to resubmit your application? This will let you update your track and links.")) {
              setSuccess(false);
            }
          }}
          className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
        >
          ✏️ Edit Application Details
        </button>
      </div>
    );
  }

  return (
    <div id="apply-for-internship-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Introduction Card */}
      <div id="apply-intro-well" className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-xs flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
            <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-sm">
              Launch Your Career at Code Alpha
            </h3>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
            Submit your candidate application details to choose an active curriculum domain. All submission details are validated and saved directly in our MongoDB sandbox storage automatically.
          </p>

          {/* Tracks Selection Grid */}
          <div className="space-y-3 pt-2">
            <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 block font-bold">
              Select Your Internship Domain
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {tracks.map((t) => {
                const isSelected = track === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => handleTrackSelect(t.id)}
                    className={`p-3 text-left rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? "bg-indigo-50 border-indigo-400 dark:bg-indigo-955/20 dark:border-indigo-805"
                        : "bg-slate-50 border-slate-150 dark:bg-slate-950/20 dark:border-slate-850 hover:border-indigo-200"
                    }`}
                  >
                    <div>
                      <span className="font-extrabold text-xs text-slate-850 dark:text-slate-250 block">
                        {t.label}
                      </span>
                      <p className="text-[10px] text-slate-455 mt-1 leading-normal">
                        {t.desc}
                      </p>
                    </div>
                    {isSelected && (
                      <span className="mt-2 text-[9px] bg-indigo-600 text-white font-extrabold uppercase px-1.5 py-0.5 rounded-sm self-start">
                        Selected Field
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-6 p-4 bg-indigo-950 text-indigo-300 rounded-xl flex items-start gap-3 border border-indigo-900">
          <GraduationCap className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="text-[10px] leading-relaxed font-semibold">
            <span className="text-white font-bold block">Automatic Evaluation Integration</span>
            Your GitHub portfolio will be automatically audited by the Live Sandbox System to trigger Letter of Recommendation (LOR) approvals upon project checklist completions.
          </div>
        </div>
      </div>

      {/* Form Submission Panel */}
      <div id="apply-submit-panel" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
        <div className="pb-3 border-b border-slate-150 dark:border-slate-800">
          <h3 className="font-extrabold text-slate-900 dark:text-slate-100 text-xs">
            Academic Portfolios Keys
          </h3>
          <p className="text-[10px] text-slate-500">
            Cross-indexed with MongoDB database collections
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-semibold text-slate-605">
          {/* Quick Prepopulate Button */}
          <div id="sandbox-prepopulate-widget" className="bg-indigo-50/50 dark:bg-indigo-950/25 p-2.5 rounded-xl border border-indigo-100/40 dark:border-indigo-900/30 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 select-none animate-pulse" />
              <span className="text-[10px] text-indigo-700 dark:text-indigo-400 font-bold block truncate">
                Need mock assets for sandbox submission?
              </span>
            </div>
            <button
              type="button"
              onClick={() => handleTrackSelect(track, true)}
              className="px-2.5 py-1 text-[10px] bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg cursor-pointer transition-all flex items-center gap-1 shrink-0 shadow-2xs hover:scale-102"
              title="Click here to dynamically replace form coordinates with premium verified mock profiles"
            >
              <span>Auto-Fill Demo</span>
            </button>
          </div>

          {/* Email read only indicator */}
          <div className="space-y-1">
            <span className="text-[10px] text-slate-400 uppercase">Applicant Email Session</span>
            <div className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-205 dark:border-slate-850 p-2 rounded-lg font-mono text-[10px] text-slate-600 dark:text-slate-400 select-none">
              {userEmail}
            </div>
          </div>

          {/* Academic Background */}
          <div className="space-y-1">
            <label htmlFor="student-back" className="text-[10px] text-slate-400 uppercase block">
              Major / Degree Programs
            </label>
            <input 
              id="student-back"
              type="text"
              required
              value={background}
              onChange={(e) => setBackground(e.target.value)}
              placeholder="e.g. BS in Data Analytics or CS Intern"
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg text-xs"
            />
          </div>

          {/* Github URL link */}
          <div className="space-y-1">
            <label htmlFor="student-github" className="text-[10px] text-slate-450 uppercase block">
              GitHub Profile / Repositories URL
            </label>
            <input 
              id="student-github"
              type="url"
              required
              value={github}
              onChange={(e) => setGithub(e.target.value)}
              placeholder="https://github.com/username/CODING-ALPHA-INTERNSHIP-TASK"
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg font-mono text-[11px] placeholder:text-slate-400"
            />
          </div>

          {/* Linkedin URL Link */}
          <div className="space-y-1">
            <label htmlFor="student-linkedin" className="text-[10px] text-slate-450 uppercase block">
              LinkedIn Post Walkthrough URL
            </label>
            <input 
              id="student-linkedin"
              type="url"
              required
              value={linkedin}
              onChange={(e) => setLinkedin(e.target.value)}
              placeholder="https://www.linkedin.com/posts/activity-..."
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg font-mono text-[11px] placeholder:text-slate-400"
            />
          </div>

          {/* Text Statement area */}
          <div className="space-y-1">
            <label htmlFor="student-statement" className="text-[10px] text-slate-400 uppercase block">
              Career Statement (Optional)
            </label>
            <textarea 
              id="student-statement"
              rows="3"
              value={statement}
              onChange={(e) => setStatement(e.target.value)}
              placeholder="Why would you like to complete an academic track here?"
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-lg font-medium text-xs resize-none"
            />
          </div>

          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-955/20 border border-red-200 text-red-650 dark:text-red-400 rounded-lg text-[11px] font-bold">
              ⚠️ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold uppercase rounded-lg text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm"
          >
            {submitting ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                <span>Registering on MongoDB Database...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>Submit Candidate Application</span>
              </>
            )}
          </button>
        </form>
      </div>

    </div>
  );
}
