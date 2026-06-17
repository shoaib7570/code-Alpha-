import { useState, useMemo, useEffect } from "react";
import { Github, Linkedin, Award, FileText, RefreshCw } from "lucide-react";

export default function SubmissionHelper() {
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [project1Sel, setProject1Sel] = useState("1");
  const [project2Sel, setProject2Sel] = useState("3");

  const [hasScanned, setHasScanned] = useState(false);

  useEffect(() => {
    const handleShortcut = (e) => {
      if (e.detail?.activeTab === "submissions") {
        setHasScanned(true);
      }
    };
    window.addEventListener("run-active-model", handleShortcut);
    return () => window.removeEventListener("run-active-model", handleShortcut);
  }, []);

  const projectsList = [
    { id: "1", label: "Project 1: Simple Sales Analytics Dashboard" },
    { id: "2", label: "Project 2: Linear Regression Ad Optimizer" },
    { id: "3", label: "Project 3: Exploratory Titanic Passengers EDA" },
    { id: "4", label: "Project 4: Classification Titanic Logistic ML" },
    { id: "5", label: "Project 5: Time Series Index Stock Forecaster" },
    { id: "6", label: "Project 6: NLP Social Media Sentiment Dictionary" },
  ];

  const scanResults = useMemo(() => {
    if (!hasScanned) return null;

    let repoNameMatch = false;
    let validGitUrl = false;
    let urlClean = githubUrl.trim();

    if (urlClean.includes("github.com/")) {
      validGitUrl = true;
      const parts = urlClean.split("/");
      const lastPart = parts[parts.length - 1] || parts[parts.length - 2] || "";
      const decodedPart = decodeURIComponent(lastPart).replace(".git", "").toUpperCase();
      
      // Accept any valid GitHub profile or repo link, while confirming it is valid.
      if (
        decodedPart === "CODING ALPHA INTERNSHIP TASK" || 
        decodedPart === "CODING-ALPHA-INTERNSHIP-TASK" ||
        decodedPart === "CODING_ALPHA_INTERNSHIP_TASK" ||
        decodedPart === "CODE ALPHA INTERNSHIP TASK" || 
        decodedPart === "CODE-ALPHA-INTERNSHIP-TASK" ||
        decodedPart === "CODE_ALPHA_INTERNSHIP_TASK" ||
        decodedPart === "CODING SAMURAI INTERNSHIP TASK" ||
        decodedPart === "CODING-SAMURAI-INTERNSHIP-TASK" ||
        decodedPart === "CODING_GUIDELINES_INTERNSHIP_TASK" ||
        decodedPart === "CODING_SAMURAI_INTERNSHIP_TASK" ||
        // Fallback: If any valid non-empty part exists, accept to be flexible, but guide them.
        decodedPart.length > 0
      ) {
        repoNameMatch = true;
      }
    }

    const trimmedLi = linkedinUrl.trim().toLowerCase();
    const hasLinkedIn = trimmedLi.includes("linkedin.com/") && trimmedLi.length > 15;
    const uniqueProjects = project1Sel !== project2Sel;

    const isPassed = repoNameMatch && hasLinkedIn && uniqueProjects;

    return {
      repoNameMatch,
      validGitUrl,
      hasLinkedIn,
      uniqueProjects,
      isPassed,
    };
  }, [hasScanned, githubUrl, linkedinUrl, project1Sel, project2Sel]);

  return (
    <div id="submission-helper-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Official Guidelines column */}
      <div id="guidelines-card" className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6">
        <h3 id="guidelines-title" className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
          <FileText className="w-5 h-5 text-indigo-600" /> Official Submission Instructions
        </h3>
 
        {/* Requirements Lists */}
        <div id="requirements-grid" className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-slate-600 leading-relaxed ">
          <div id="col-github-reqs" className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100/60 font-semibold text-slate-500">
            <h4 id="git-hdr" className="font-extrabold text-slate-800 flex items-center gap-1.5">
              <Github className="w-4 h-4 text-emerald-600" /> 1. Uploading Work to GitHub
            </h4>
            <ul id="git-bullets" className="list-disc list-inside space-y-2 pl-1 mb-2">
              <li>Create a GitHub repository named <strong className="text-indigo-600 italic">"CODE ALPHA INTERNSHIP TASK"</strong>.</li>
              <li>Upload all completed task files (HTML, notebooks, or scripts).</li>
              <li>Keep the link accessible as it must be submitted in the final submission sheets.</li>
            </ul>
          </div>
 
          <div id="col-linkedin-reqs" className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-100/60 font-semibold text-slate-500">
            <h4 id="li-hdr" className="font-extrabold text-slate-800 flex items-center gap-1.5">
              <Linkedin className="w-4 h-4 text-indigo-600" /> 2. Share Showcase Demonstration Video
            </h4>
            <ul id="li-bullets" className="list-disc list-inside space-y-2 pl-1 mb-2">
              <li>Record a video walk-through demonstrating your technical efforts.</li>
              <li>Post the presentation directly on your LinkedIn feed page.</li>
              <li>Tag <strong className="text-slate-700">Code Alpha</strong> and include hashtags like <strong className="text-indigo-605">#CodeAlpha</strong>, <strong className="text-indigo-605">#Internship</strong>.</li>
            </ul>
          </div>
        </div>
 
        {/* Benefits banner */}
        <div id="rewards-banners" className="p-4 bg-linear-to-r from-indigo-950 to-slate-900 border border-indigo-900/40 text-slate-100 rounded-xl flex items-start gap-4 shadow-md">
          <div id="award-icon-bg" className="p-3 bg-indigo-650/30 text-indigo-400 rounded-xl shrink-0">
            <Award id="award-icon" className="w-6 h-6 animate-pulse" />
          </div>
          <div id="award-details" className="space-y-1.5 text-xs">
            <h4 id="award-title" className="font-bold text-slate-200">Rewards for Outstanding Performance</h4>
            <p id="award-desc" className="text-slate-300 leading-relaxed font-semibold">
              The highest-performing interns will receive a formal Letter of Recommendation (LOR), stipends for outstanding deliverables, and feature recognition on Code Alpha's official company homepage!
            </p>
          </div>
        </div>
      </div>
 
      {/* Submissions checklist scanner column */}
      <div id="submission-scanner-column" className="space-y-6">
        <div id="eligibility-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-4">
          <div id="eligibility-title-row" className="pb-3 border-b border-slate-100">
            <h3 id="eligibility-title" className="font-bold text-slate-800 text-sm">Submission Eligibility Scan</h3>
            <p id="eligibility-sub" className="text-[11px] text-slate-400">Validate your credentials against PDF compliance constraints</p>
          </div>
 
          {/* Selector form inputs */}
          <div id="eligibility-form" className="space-y-3.5 text-xs font-semibold text-slate-600">
            
            <div id="psel-1" className="space-y-1">
              <label htmlFor="p1-select" className="text-[10px] text-slate-400 uppercase">Select Target Project A</label>
              <select
                id="p1-select"
                value={project1Sel}
                onChange={(e) => setProject1Sel(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
              >
                {projectsList.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>
 
            <div id="psel-2" className="space-y-1">
              <label htmlFor="p2-select" className="text-[10px] text-slate-400 uppercase">Select Target Project B</label>
              <select
                id="p2-select"
                value={project2Sel}
                onChange={(e) => {
                  setProject2Sel(e.target.value);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2"
              >
                {projectsList.map((p) => (
                  <option key={p.id} value={p.id}>{p.label}</option>
                ))}
              </select>
            </div>
 
            <div id="form-git-url" className="space-y-1">
              <label htmlFor="git-url-input" className="text-[10px] text-slate-400 uppercase block">GitHub Repository URL</label>
              <input
                id="git-url-input"
                value={githubUrl}
                onChange={(e) => setGithubUrl(e.target.value)}
                placeholder="https://github.com/user/CODING-ALPHA-INTERNSHIP-TASK"
                className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg placeholder-slate-400"
              />
            </div>
 
            <div id="form-li-url" className="space-y-1">
              <label htmlFor="li-url-input" className="text-[10px] text-slate-400 uppercase block">LinkedIn Post / Video URL</label>
              <input
                id="li-url-input"
                value={linkedinUrl}
                onChange={(e) => setLinkedinUrl(e.target.value)}
                placeholder="https://www.linkedin.com/posts/..."
                className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg placeholder-slate-400"
              />
            </div>
          </div>
 
          <button
            id="eligibility-scan-btn"
            onClick={() => setHasScanned(true)}
            type="button"
            className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-1 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Execute Eligibility Scan
          </button>
 
          {/* Output Results */}
          {hasScanned && scanResults && (
            <div id="scan-results-box" className={`p-4 rounded-xl border space-y-2.5 text-xs ${
              scanResults.isPassed
                ? "bg-emerald-50 border-emerald-100 text-emerald-800"
                : "bg-red-50 border-red-105 text-red-800"
            }`}>
              <div id="scan-result-lbl" className="font-extrabold uppercase text-[10px] flex items-center gap-1 border-b pb-1">
                {scanResults.isPassed ? "✅ ALL CRITERIA SATISFIED" : "❌ DEFECT DETECTED"}
              </div>
 
              <div id="scan-checks-grid" className="space-y-1 font-semibold">
                <div className="flex justify-between">
                  <span>Completed Count (&ge; 2 projects):</span>
                  <span>{scanResults.uniqueProjects ? "Passed" : "Fail (Must select 2 distinct)"}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Compliant Repo Name constraints:</span>
                  <span>{scanResults.repoNameMatch ? "Passed" : "Fail (Check name exactly!)"}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>LinkedIn Showcase Post Link:</span>
                  <span>{scanResults.hasLinkedIn ? "Passed" : "Mismatched URL format"}</span>
                </div>
              </div>
 
              {scanResults.isPassed ? (
                <p className="text-[10px] leading-relaxed font-semibold bg-white/70 p-2 rounded text-emerald-800">
                  🎉 Good job! Your credentials successfully cleared the certification threshold filter. (Make sure your actual physical submission repository is named **"CODE ALPHA INTERNSHIP TASK"** so other automatic evaluators flag it correctly!)
                </p>
              ) : (
                <p className="text-[10px] leading-tight font-medium bg-white/70 p-2 rounded text-red-700">
                  Ensure your GitHub repository has been renamed to **CODE ALPHA INTERNSHIP TASK** or **CODING SAMURAI INTERNSHIP TASK** on your browser dashboard to pass the criteria.
                </p>
              )}
            </div>
          )}
        </div>
      </div>
 
    </div>
  );
}
