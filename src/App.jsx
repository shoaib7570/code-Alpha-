import { useState, useEffect } from "react";
import AboutAlpha from "./components/AboutAlpha";
import SalesAnalyzer from "./components/SalesAnalyzer";
import LinearTrainer from "./components/LinearTrainer";
import TitanicExplorer from "./components/TitanicExplorer";
import TitanicClassifier from "./components/TitanicClassifier";
import StockForecaster from "./components/StockForecaster";
import SentimentAnalyzer from "./components/SentimentAnalyzer";
import SubmissionHelper from "./components/SubmissionHelper";
import AICoach from "./components/AICoach";
import DataExplorer from "./components/DataExplorer";
import DistributionVisualizer from "./components/DistributionVisualizer";
import MongoDbPortal from "./components/MongoDbPortal";
import DatasetUploader from "./components/DatasetUploader";
import LoginPage from "./components/LoginPage";
import InternshipApplication from "./components/InternshipApplication";
import ApplicationStatusDashboard from "./components/ApplicationStatusDashboard";
import { useTheme } from "./ThemeContext";

import {
  LayoutDashboard,
  Database,
  Sliders,
  TrendingUp,
  Smile,
  Compass,
  FileCheck2,
  LineChart,
  GitBranch,
  Table,
  Shield,
  Bot,
  Sun,
  Moon,
  RefreshCw,
  Wifi,
  User,
  LogIn,
  LogOut,
  Mail,
  UserCheck
} from "lucide-react";

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  
  // Define menu items precisely: Dashboard, Exploratory Analysis, Regression Models, Forecasting, and Sentiment Engine
  const [activeTab, setActiveTab ] = useState("dashboard"); 
  const [dashboardSubTab, setDashboardSubTab] = useState("overview"); // overview, submissions
  const [exploratorySubTab, setExploratorySubTab] = useState("multi-explorer"); // multi-explorer, sales-analyzer, titanic-explorer
  const [regressionSubTab, setRegressionSubTab] = useState("linear-trainer"); // linear-trainer, logistic-classifier
  
  const [showAiCoach, setShowAiCoach] = useState(true);
  const [shortcutToast, setShortcutToast] = useState(null);

  // User authentication session details (default is the initial default sandbox account)
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem("coding_alpha_user_email") || "sr4802086@gmail.com");
  const [userName, setUserName] = useState(() => localStorage.getItem("coding_alpha_user_name") || "Developer Candidate");
  const [showLoginPopover, setShowLoginPopover] = useState(false);

  // Interactive front gating authentication page states
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem("coding_alpha_is_logged_in") === "true";
  });
  const [userProfile, setUserProfile] = useState(null);

  const fetchUserProfile = async (email) => {
    try {
      const response = await fetch(`/api/auth/user-status?email=${encodeURIComponent(email)}`);
      const data = await response.json();
      if (data.success && data.user) {
        setUserProfile(data.user);
      }
    } catch (e) {
      console.warn("Error fetching user profile from MongoDB:", e);
    }
  };

  useEffect(() => {
    if (isLoggedIn && userEmail) {
      fetchUserProfile(userEmail);
    }
  }, [isLoggedIn, userEmail]);

  const handleLogin = (email, name, userPayload) => {
    setUserEmail(email);
    setUserName(name);
    localStorage.setItem("coding_alpha_user_email", email);
    localStorage.setItem("coding_alpha_user_name", name);
    localStorage.setItem("coding_alpha_is_logged_in", "true");
    setIsLoggedIn(true);
    if (userPayload) {
      setUserProfile(userPayload);
    } else {
      fetchUserProfile(email);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("coding_alpha_is_logged_in");
    setIsLoggedIn(false);
    setUserProfile(null);
    setShortcutToast("🔓 Logged out of Academic Sandbox session!");
    setTimeout(() => setShortcutToast(null), 3000);
  };

  // MongoDB Workspace Synchronization Engine
  const [syncStatus, setSyncStatus] = useState("idle"); // idle, loading, saved, error
  const [syncError, setSyncError] = useState("");
  const [initialLoadDone, setInitialLoadDone] = useState(false);

  // Load saved workspace state from MongoDB on first mount or whenever the logged-in email changes
  useEffect(() => {
    async function fetchWorkspaceState() {
      setInitialLoadDone(false);
      setSyncStatus("loading");
      try {
        const response = await fetch(`/api/mongodb/workspace?userId=${encodeURIComponent(userEmail)}`);
        const data = await response.json();
        if (data.success && data.workspace) {
          const state = data.workspace;
          if (state.activeTab) setActiveTab(state.activeTab);
          if (state.dashboardSubTab) setDashboardSubTab(state.dashboardSubTab);
          if (state.exploratorySubTab) setExploratorySubTab(state.exploratorySubTab);
          if (state.regressionSubTab) setRegressionSubTab(state.regressionSubTab);
        }
        setSyncStatus("saved");
      } catch (err) {
        console.error("Workspace initial fetch failure:", err);
        setSyncStatus("error");
        setSyncError(err.message || "Failed to contact database sync API");
      } finally {
        setInitialLoadDone(true);
      }
    }
    fetchWorkspaceState();
  }, [userEmail]);

  // Persist updated workspace variables when state layout tags change
  useEffect(() => {
    if (!initialLoadDone) return;

    let isSubscribed = true;
    const debouncedSave = setTimeout(async () => {
      setSyncStatus("loading");
      try {
        const response = await fetch("/api/mongodb/workspace", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: userEmail,
            state: {
              activeTab,
              dashboardSubTab,
              exploratorySubTab,
              regressionSubTab,
              isDark
            }
          })
        });
        const result = await response.json();
        if (result.success) {
          if (isSubscribed) {
            setSyncStatus("saved");
            setSyncError("");
          }
        } else {
          if (isSubscribed) {
            setSyncStatus("error");
            setSyncError(result.error || "Workspace update declined by database policy");
          }
        }
      } catch (err) {
        if (isSubscribed) {
          setSyncStatus("error");
          setSyncError(err.message || "Database middleware fetch failure");
        }
      }
    }, 1000); // 1s Debounce protects pool socket allocation from spamming

    return () => {
      isSubscribed = false;
      clearTimeout(debouncedSave);
    };
  }, [activeTab, dashboardSubTab, exploratorySubTab, regressionSubTab, isDark, initialLoadDone, userEmail]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Trigger on Ctrl+Enter or Cmd+Enter
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        
        let dispatchTab = "";
        let tooltipText = "✨ Triggered Workbench Executable!";
        
        if (activeTab === "dashboard") {
          if (dashboardSubTab === "submissions") {
            dispatchTab = "submissions";
            tooltipText = "📋 Refreshing compliance criteria validation...";
          } else {
            tooltipText = "✨ Dashboard Overview Active - Explore Internship Tracks!";
          }
        } else if (activeTab === "exploratory-analysis") {
          if (exploratorySubTab === "multi-explorer") {
            dispatchTab = "explorer";
            tooltipText = "🗄️ Querying interactive student schemas...";
          } else if (exploratorySubTab === "sales-analyzer") {
            dispatchTab = "p1";
            tooltipText = "📝 Applying Sales Pipeline Cleaning & Updates...";
          } else {
            dispatchTab = "p3";
            tooltipText = "🔍 Computing Titanic Passenger Imputation & Heatmaps...";
          }
        } else if (activeTab === "regression-models") {
          if (regressionSubTab === "linear-trainer") {
            dispatchTab = "p2";
            tooltipText = "⚡ Simulating Linear Regression Fitting Loop...";
          } else {
            dispatchTab = "p4";
            tooltipText = "🧪 Simulating Logistic Passenger Classification...";
          }
        } else if (activeTab === "forecasting") {
          dispatchTab = "p5";
          tooltipText = "📊 Forecasting Time-Series Indices Trendlines...";
        } else if (activeTab === "sentiment-engine") {
          dispatchTab = "p6";
          tooltipText = "🧠 Deploying Dictionary Lexicon Sentiment scan...";
        }

        if (dispatchTab) {
          // Dispatch to window
          window.dispatchEvent(
            new CustomEvent("run-active-model", {
              detail: { activeTab: dispatchTab }
            })
          );
        }

        setShortcutToast(tooltipText);
        const timer = setTimeout(() => {
          setShortcutToast(null);
        }, 2200);
        return () => clearTimeout(timer);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeTab, dashboardSubTab, exploratorySubTab, regressionSubTab]);

  // Define details for active project to pass down to AI Coach
  let currProj = { title: "Code Alpha", id: "BRAND_HUB", context: {} };
  
  if (activeTab === "dashboard") {
    if (dashboardSubTab === "overview") {
      currProj = { 
        title: "Internship Dashboard & Overview", 
        id: "BRAND_HUB", 
        context: { focus: "organization vision, IT consultancy services, and flagship technical training" } 
      };
    } else if (dashboardSubTab === "status-dashboard") {
      currProj = {
        title: "Academic Course Enrolment & Progress Dashboard",
        id: "MODULES_PROGRESS",
        context: { focus: "academic modules tracking, enrollment progress bars, completed milestones, MongoDB persistence state" }
      };
    } else if (dashboardSubTab === "submissions") {
      currProj = { 
        title: "Guidelines & Deliverables Checkpoints", 
        id: "CHECKLISTS", 
        context: { focus: "submission guidelines, repo requirements, demo video rules" } 
      };
    } else {
      currProj = {
        title: "MongoDB Live Database Portal",
        id: "MONGODB_INTEGRATION",
        context: { focus: "real-time database management, mongo client, collections, write/read query operations, databases and records" }
      };
    }
  } else if (activeTab === "exploratory-analysis") {
    if (exploratorySubTab === "multi-explorer") {
      currProj = {
        title: "Multi-Dataset Interactive Explorer",
        id: "DATA_EXPLORER_HUB",
        context: { focus: "exploratory graphs, statistics metrics, charts visualization, interactive filters" },
      };
    } else if (exploratorySubTab === "sales-analyzer") {
      currProj = {
        title: "Sales Pipeline Explorer & Cleaner",
        id: "PROJECT_1_SALES_EDA",
        context: { focus: "descriptive statistics, data cleaning, bar charts, pie charts" },
      };
    } else if (exploratorySubTab === "titanic-explorer") {
      currProj = {
        title: "Titanic Incident Demographic Pivot",
        id: "PROJECT_3_TITANIC_EDA",
        context: { focus: "missing values imputation, Pearson correlation heatmap, age distribution histogram" },
      };
    } else if (exploratorySubTab === "dataset-visualizer") {
      currProj = {
        title: "Dataset Distribution Visualizer",
        id: "DISTRIBUTION_VISUALIZER",
        context: { focus: "histograms, density plots, scatter charts, bivariate coefficients estimation" },
      };
    } else {
      currProj = {
        title: "Custom Dataset CSV/JSON Uploader",
        id: "CUSTOM_DATA_UPLOADER",
        context: { focus: "file input, local CSV sheets, structured JSON keys, dynamic statistics profiling" },
      };
    }
  } else if (activeTab === "regression-models") {
    if (regressionSubTab === "linear-trainer") {
      currProj = {
        title: "Linear advertising spend fitting",
        id: "PROJECT_2_REGRESSION",
        context: { focus: "OLS fitting, predicting sales, gradient descent simulation, R2 coefficient" },
      };
    } else {
      currProj = {
        title: "Logistic Regression Passenger Classifier",
        id: "PROJECT_4_CLASSIFICATION",
        context: { focus: "sigmoid logistic fitting, confusion matrix evaluation, accuracy f1score, passenger predicting" },
      };
    }
  } else if (activeTab === "forecasting") {
    currProj = {
      title: "Stock Prices Forecasting Simulation",
      id: "PROJECT_5_FORECASTING",
      context: { focus: "time series analysis, SMA smoothing, exponential EMA projections, ARIMA trend horizons" },
    };
  } else if (activeTab === "sentiment-engine") {
    currProj = {
      title: "NLP Sentence Sentiment Tokenizer",
      id: "PROJECT_6_SENTIMENT",
      context: { focus: "lexicon text matches, NLP tokenizing, sentiment scores, Twitter post categorizers" },
    };
  }

  if (!isLoggedIn) {
    return (
      <LoginPage 
        onLogin={handleLogin} 
        defaultEmail={userEmail} 
        defaultName={userName} 
      />
    );
  }

  return (
    <div id="applet-dashboard" className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans transition-colors duration-200 selection:bg-indigo-600 selection:text-white text-slate-800 dark:text-slate-100">
      {/* Top Professional Header Navigation */}
      <header id="top-hdr" className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex items-center justify-between shrink-0 sticky top-0 z-20 shadow-xs">
        <div id="hdr-left" className="flex items-center gap-3">
          <div id="brand-emblem" className="w-9 h-9 bg-indigo-600 hover:scale-105 transition-transform text-white rounded-lg flex items-center justify-center font-bold text-sm tracking-wider">
            CA
          </div>
          <div>
            <div id="brand-lbl" className="text-sm font-bold leading-tight text-slate-800 dark:text-slate-100 uppercase tracking-wide">Code Alpha</div>
            <div id="course-lbl" className="text-[10px] text-indigo-600 dark:text-indigo-400 font-bold uppercase tracking-wider font-mono">Data Science Internship Sandbox</div>
          </div>
        </div>

        <div id="hdr-right" className="flex items-center gap-3">
          {/* MongoDB Sync Indicator */}
          <div 
            id="db-sync-badge-widget"
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider font-mono border rounded-lg shadow-xs select-none transition-all duration-350 ${
              syncStatus === "loading"
                ? "bg-amber-50/50 border-amber-200 text-amber-700 dark:bg-amber-955/20 dark:border-amber-900/30 dark:text-amber-400"
                : syncStatus === "saved"
                ? "bg-emerald-50/50 border-emerald-200 text-emerald-700 dark:bg-emerald-955/20 dark:border-emerald-900/30 dark:text-emerald-400"
                : syncStatus === "error"
                ? "bg-red-50/50 border-red-200 text-red-700 dark:bg-red-955/20 dark:border-red-900/30 dark:text-red-400"
                : "bg-slate-50 border-slate-200 text-slate-500 dark:bg-slate-900/40 dark:border-slate-800"
            }`}
            title={syncStatus === "error" ? syncError : `All layout changes synced to MongoDB memory pipeline!`}
          >
            {syncStatus === "loading" ? (
              <RefreshCw className="w-3.5 h-3.5 text-amber-500 animate-spin shrink-0" />
            ) : syncStatus === "saved" ? (
              <Wifi className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
            ) : (
              <Database className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            )}
            <span className="text-[9px]">
              {syncStatus === "loading"
                ? "Syncing MongoDB"
                : syncStatus === "saved"
                ? "MongoDB Synced"
                : "MongoDB Offline"}
            </span>
          </div>

          {/* Global Hotkey Affordance Chip */}
          <div id="hotkey-chip" className="hidden sm:flex items-center gap-1.5 text-[9px] text-slate-450 dark:text-slate-500 font-bold uppercase tracking-wider font-mono bg-slate-105 dark:bg-slate-800/50 px-2 rounded-lg py-1 border border-slate-200/50 dark:border-slate-800">
            <kbd className="bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-705 px-1 py-0.5 rounded shadow-xs text-slate-650 dark:text-slate-300">Ctrl + Enter</kbd>
            <span>Run active task</span>
          </div>

          {/* Theme Switcher Button */}
          <button
            id="theme-toggler-btn"
            onClick={toggleTheme}
            type="button"
            className="relative p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer transition-all duration-200 flex items-center gap-2 select-none"
            title={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
          >
            <div className="relative w-4 h-4 flex items-center justify-center">
              {isDark ? (
                <Sun className="w-4 h-4 text-amber-500 transition-transform duration-350 rotate-0 scale-100" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600 dark:text-slate-300 transition-transform duration-350 rotate-360 scale-100" />
              )}
            </div>
            <span className="text-[11px] font-bold tracking-tight hidden lg:inline-block">
              {isDark ? "Dark" : "Light"}
            </span>
          </button>

          {/* User Account / Profile Dropdown Switcher */}
          <div className="relative">
            <button
              id="user-profile-menu-btn"
              onClick={() => setShowLoginPopover(!showLoginPopover)}
              type="button"
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-955 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800/80 cursor-pointer transition-all duration-200 flex items-center gap-2 select-none"
              title={`Logged in as: ${userName}`}
            >
              <div className="w-6 h-6 rounded-full bg-indigo-600 text-white font-extrabold text-[10px] flex items-center justify-center tracking-tight shrink-0">
                {userName.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase()}
              </div>
              <div className="text-left hidden md:block max-w-[130px]">
                <div className="text-[10px] font-extrabold leading-tight text-slate-800 dark:text-slate-200 truncate">{userName}</div>
                {userProfile?.appliedForInternship ? (
                  <div className="text-[8px] font-bold text-emerald-600 dark:text-emerald-400 leading-none truncate mt-0.5">
                    🎓 {userProfile.internshipDetails?.track || "Intern"}
                  </div>
                ) : (
                  <div className="text-[8px] font-mono font-bold text-slate-450 dark:text-slate-500 leading-none truncate">{userEmail}</div>
                )}
              </div>
            </button>

            {/* Account Popover Menu overlay */}
            {showLoginPopover && (
              <>
                {/* Click outside backdrop close handler */}
                <div 
                  className="fixed inset-0 z-30" 
                  onClick={() => setShowLoginPopover(false)} 
                />
                
                {/* Float Card */}
                <div 
                  id="auth-popover-card"
                  className="absolute right-0 mt-2 w-76 sm:w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-2xl p-4 shadow-xl z-40 animate-in fade-in slide-in-from-top-3 duration-250 text-xs font-semibold text-slate-755 dark:text-slate-350"
                >
                  <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3 mb-3">
                    <UserCheck className="w-5 h-5 text-indigo-600 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-slate-900 dark:text-slate-100 text-[11px] uppercase tracking-wider">User Identity Sandbox</h4>
                      <p className="text-[9px] text-slate-400">Manage synchronization profiles and database keys</p>
                    </div>
                  </div>

                  {/* Active credentials form */}
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      const formMail = e.target.elements.academic_email.value.trim();
                      const formName = e.target.elements.academic_name.value.trim() || "Developer Intern";
                      if (formMail && formMail.includes("@")) {
                        setUserEmail(formMail);
                        setUserName(formName);
                        localStorage.setItem("coding_alpha_user_email", formMail);
                        localStorage.setItem("coding_alpha_user_name", formName);
                        setShowLoginPopover(false);
                        setShortcutToast(`🔐 Switched login session to dynamic workspace: ${formMail}`);
                        setTimeout(() => setShortcutToast(null), 2500);
                      }
                    }}
                    className="space-y-3"
                  >
                    <div className="space-y-1">
                      <label htmlFor="academic_name_input" className="text-[9px] uppercase tracking-wider text-slate-400">Full Academic Name</label>
                      <input
                        id="academic_name_input"
                        name="academic_name"
                        type="text"
                        defaultValue={userName}
                        placeholder="e.g. Rachel Green"
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs font-medium text-slate-800 dark:text-slate-105 focus:outline-hidden focus:border-indigo-600"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label htmlFor="academic_mail_input" className="text-[9px] uppercase tracking-wider text-slate-400">Institutional / Student Email</label>
                      <input
                        id="academic_mail_input"
                        name="academic_email"
                        type="email"
                        defaultValue={userEmail}
                        placeholder="e.g. student@faculty.edu"
                        className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs font-medium text-slate-800 dark:text-slate-105 focus:outline-hidden focus:border-indigo-600"
                        required
                      />
                    </div>

                    {/* Preset Template Switchers */}
                    <div className="space-y-1 pt-1">
                      <span className="text-[9px] uppercase tracking-wider text-slate-400">Quick Swap Peer Profiles</span>
                      <div className="grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const email = "sr4802086@gmail.com";
                            const name = "Developer Candidate";
                            setUserEmail(email);
                            setUserName(name);
                            localStorage.setItem("coding_alpha_user_email", email);
                            localStorage.setItem("coding_alpha_user_name", name);
                            setShowLoginPopover(false);
                            setShortcutToast(`🔐 Switched to Default Sandbox Workspace!`);
                            setTimeout(() => setShortcutToast(null), 2500);
                          }}
                          className="py-1 px-1.5 bg-slate-100 dark:bg-slate-950 text-[10px] text-center font-bold text-indigo-600 dark:text-indigo-400 rounded-md hover:bg-indigo-50 border border-slate-200 dark:border-slate-800/80 cursor-pointer"
                        >
                          🎁 Default Sandbox
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const email = "jane.done@alphacollege.edu";
                            const name = "Jane Done";
                            setUserEmail(email);
                            setUserName(name);
                            localStorage.setItem("coding_alpha_user_email", email);
                            localStorage.setItem("coding_alpha_user_name", name);
                            setShowLoginPopover(false);
                            setShortcutToast(`🔐 Logged in as Jane Done`);
                            setTimeout(() => setShortcutToast(null), 2500);
                          }}
                          className="py-1 px-1.5 bg-slate-100 dark:bg-slate-950 text-[10px] text-center font-bold text-indigo-600 dark:text-indigo-400 rounded-md hover:bg-indigo-50 border border-slate-200 dark:border-slate-800/80 cursor-pointer"
                        >
                          👩‍🎓 Jane Done
                        </button>
                      </div>
                    </div>

                    {/* Actions Row */}
                    <div className="flex flex-col gap-2 pt-2 border-t border-slate-100 dark:border-slate-850">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            const originalEmail = "sr4802086@gmail.com";
                            const originalName = "Developer Candidate";
                            setUserEmail(originalEmail);
                            setUserName(originalName);
                            localStorage.setItem("coding_alpha_user_email", originalEmail);
                            localStorage.setItem("coding_alpha_user_name", originalName);
                            setShortcutToast(`🔓 Identity reset to default candidate`);
                            setTimeout(() => setShortcutToast(null), 2500);
                          }}
                          className="flex-1 py-1 px-1.5 rounded-lg border border-slate-250 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:text-slate-800 hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer text-center font-bold transition-all text-[10px]"
                        >
                          Reset Default
                        </button>
                        <button
                          type="submit"
                          className="flex-1 py-1 px-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold transition-all text-center cursor-pointer text-[10px]"
                        >
                          Save Profile
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setShowLoginPopover(false);
                          handleLogout();
                        }}
                        className="w-full py-1.5 px-2 rounded-lg bg-red-650 hover:bg-red-700 text-white font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all text-[10px]"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Sign Out of Workspace
                      </button>
                    </div>
                  </form>
                </div>
              </>
            )}
          </div>

          <button
            id="coach-drawer-trigger"
            onClick={() => setShowAiCoach(!showAiCoach)}
            type="button"
            className={`px-3 py-1.5 rounded-lg border font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer ${
              showAiCoach
                ? "bg-indigo-600 border-indigo-700 text-white shadow-xs shadow-indigo-500/10"
                : "bg-slate-150 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 hover:bg-slate-200 dark:hover:bg-slate-700 dark:hover:text-slate-100"
            }`}
          >
            <Bot className="w-4 h-4 shrink-0" /> {showAiCoach ? "AI Coach Active" : "Consult AI Coach"}
          </button>
        </div>
      </header>

      {/* Main Container Layout */}
      <div id="dashboard-wrapper" className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Left Interactive Sidebar */}
        <aside id="left-sidebar" className="w-full md:w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0 flex flex-col justify-between py-6 px-4 space-y-8 overflow-y-auto shadow-xs">
          
          {/* Main Navigation Sidebar with exactly the requested items */}
          <div id="sidebar-sec-1" className="space-y-4">
            <p className="text-[9px] uppercase font-bold text-indigo-600 dark:text-indigo-400 tracking-widest px-2.5">Menu Navigation</p>
            <div className="space-y-1">
              {[
                { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
                { id: "exploratory-analysis", label: "Exploratory Analysis", icon: Database },
                { id: "regression-models", label: "Regression Models", icon: Sliders },
                { id: "forecasting", label: "Forecasting", icon: TrendingUp },
                { id: "sentiment-engine", label: "Sentiment Engine", icon: Smile },
              ].map((tab, idx) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    id={`sidebar-tab-${tab.id}`}
                    key={idx}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-xs font-bold text-left transition-all cursor-pointer ${
                      isActive
                        ? "bg-slate-100 dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border-l-4 border-indigo-600 shadow-xs"
                        : "text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <tab.icon className={`w-4 h-4 shrink-0 ${isActive ? "text-indigo-600" : "text-slate-400"}`} />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Direct Session Control & Log Out Option in Form */}
          <div id="sidebar-session-widget" className="bg-slate-50 dark:bg-slate-950/60 p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3">
            <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-400 block tracking-wider font-mono">
              🔑 Session Monitor
            </span>
            <div className="flex items-center gap-2.5 bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-150 dark:border-slate-850 shadow-2xs">
              <div className="w-7 h-7 rounded-full bg-indigo-600 text-white font-extrabold text-[10px] flex items-center justify-center shrink-0">
                {userName ? userName.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase() : "CA"}
              </div>
              <div className="truncate text-[11px] font-semibold">
                <div className="font-extrabold text-slate-800 dark:text-slate-200 truncate">{userName}</div>
                <div className="text-[9px] text-slate-500 font-mono truncate">{userEmail}</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="w-full py-2 px-3 bg-rose-50 hover:bg-rose-100 dark:bg-red-955/20 dark:hover:bg-red-955/40 border border-rose-200 dark:border-red-900/40 text-rose-600 dark:text-rose-455 text-[11px] font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer text-center"
              title="Click here to end active session and return to Login Screen form"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out of Workspace</span>
            </button>
          </div>

          {/* Quick Shortcuts Hint */}
          <div className="hidden md:block bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-150 dark:border-slate-800/60 text-[10px] text-slate-550 dark:text-slate-400 space-y-1">
            <span className="font-bold uppercase text-slate-700 dark:text-slate-300">Keyboard Assist</span>
            <p className="leading-relaxed">Use <kbd className="bg-white dark:bg-slate-900 border px-1 rounded font-mono">Ctrl + Enter</kbd> globally to trigger active algorithms instantly.</p>
          </div>

          {/* Sidebar Global Theme Toggle Section */}
          <div id="sidebar-theme-panel" className="pt-4 border-t border-slate-200/80 dark:border-slate-800/80 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[9px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">Workspace Mode</span>
              <span className="text-[9px] font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50/80 dark:bg-slate-800/50 px-2 py-0.5 rounded-md border border-indigo-100/30 dark:border-slate-700/30 uppercase">
                {isDark ? "Dark Theme" : "Light Theme"}
              </span>
            </div>
            
            <div className="grid grid-cols-2 gap-1 bg-slate-50 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800/80">
              <button
                id="sidebar-theme-light-btn"
                type="button"
                onClick={() => { if (isDark) toggleTheme(); }}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  !isDark
                    ? "bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-100 shadow-xs border border-slate-200/50 dark:border-slate-850"
                    : "text-slate-450 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                }`}
              >
                <Sun className={`w-3.5 h-3.5 ${!isDark ? "text-amber-500" : "text-slate-450"}`} />
                <span>Light</span>
              </button>
              <button
                id="sidebar-theme-dark-btn"
                type="button"
                onClick={() => { if (!isDark) toggleTheme(); }}
                className={`py-1.5 px-2 rounded-lg text-[10px] font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  isDark
                    ? "bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-100 shadow-xs border border-slate-200/50 dark:border-slate-850"
                    : "text-slate-450 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                }`}
              >
                <Moon className={`w-3.5 h-3.5 ${isDark ? "text-indigo-550 dark:text-indigo-400" : "text-slate-450"}`} />
                <span>Dark</span>
              </button>
            </div>
          </div>

          {/* Footer Logo disclaimer */}
          <div id="sidebar-footer" className="text-center pt-4 border-t border-slate-100 dark:border-slate-850 space-y-1">
            <div className="text-[10px] text-slate-450 dark:text-slate-500 font-medium">Code Alpha 2026 Core</div>
            <div className="text-[8px] text-slate-400 dark:text-slate-600">Bridging Academics and Industry</div>
          </div>
        </aside>

        {/* Real Central Content Layout */}
        <main id="active-content-workspace" className="flex-1 overflow-y-auto p-4 md:p-8 bg-slate-50 dark:bg-slate-950 flex flex-col xl:flex-row gap-6 w-full">
          {/* Main sandbox active pane */}
          <section id="pane-main-workbench" className="flex-1 min-w-0 space-y-6">
            <div id="pane-title-card" className="border-b border-slate-200 dark:border-slate-800 pb-4 shrink-0">
              <span className="text-[9px] bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/40 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-widest font-mono">
                {activeTab === "dashboard" ? "Branding & Guidelines Hub" : "Active Data Science Workbench"}
              </span>
              <h2 id="active-pane-heading" className="text-xl md:text-2xl font-bold text-slate-800 dark:text-slate-100 tracking-tight mt-1.5 capitalize">
                {currProj.title}
              </h2>
            </div>

            {/* Render top interactive pills for Sub-tabs inside parent pages */}
            {activeTab === "dashboard" && (
              <div id="subtab-dashboard-row" className="flex flex-wrap items-center gap-2 border-b border-slate-200/50 dark:border-slate-800/80 pb-3 mb-6 bg-slate-100/50 dark:bg-slate-900/30 p-2 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                <button
                  onClick={() => setDashboardSubTab("overview")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    dashboardSubTab === "overview"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  🏢 Company Overview
                </button>
                <button
                  onClick={() => setDashboardSubTab("apply-internship")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    dashboardSubTab === "apply-internship"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  🎓 Apply for Internship
                </button>
                <button
                  onClick={() => setDashboardSubTab("status-dashboard")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    dashboardSubTab === "status-dashboard"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  📊 Modules & Progress Tracking
                </button>
                <button
                  onClick={() => setDashboardSubTab("submissions")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    dashboardSubTab === "submissions"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  📋 Submission Guidelines & Scan
                </button>
                <button
                  onClick={() => setDashboardSubTab("mongodb")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    dashboardSubTab === "mongodb"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  🔌 MongoDB Live Portal
                </button>
              </div>
            )}

            {activeTab === "exploratory-analysis" && (
              <div id="subtab-exploratory-row" className="flex flex-wrap items-center gap-2 border-b border-slate-200/50 dark:border-slate-800/80 pb-3 mb-6 bg-slate-100/50 dark:bg-slate-900/30 p-2 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                <button
                  onClick={() => setExploratorySubTab("multi-explorer")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    exploratorySubTab === "multi-explorer"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  🗄️ Interactive Data Explorer
                </button>
                <button
                  onClick={() => setExploratorySubTab("sales-analyzer")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    exploratorySubTab === "sales-analyzer"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  📈 Sales Analytics Form
                </button>
                <button
                  onClick={() => setExploratorySubTab("titanic-explorer")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    exploratorySubTab === "titanic-explorer"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  🚢 Titanic Pearson EDA
                </button>
                <button
                  onClick={() => setExploratorySubTab("dataset-visualizer")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    exploratorySubTab === "dataset-visualizer"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  📊 Dataset Distribution Visualizer
                </button>
                <button
                  onClick={() => setExploratorySubTab("custom-uploader")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    exploratorySubTab === "custom-uploader"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  📂 Custom Dataset Uploader
                </button>
              </div>
            )}

            {activeTab === "regression-models" && (
              <div id="subtab-regression-row" className="flex flex-wrap items-center gap-2 border-b border-slate-200/50 dark:border-slate-800/80 pb-3 mb-6 bg-slate-100/50 dark:bg-slate-900/30 p-2 rounded-xl border border-slate-200/40 dark:border-slate-800/40">
                <button
                  onClick={() => setRegressionSubTab("linear-trainer")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    regressionSubTab === "linear-trainer"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  ⚡ Linear Spend Optimization
                </button>
                <button
                  onClick={() => setRegressionSubTab("logistic-classifier")}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                    regressionSubTab === "logistic-classifier"
                      ? "bg-indigo-600 text-white shadow-xs"
                      : "bg-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  🧪 Titanic Passenger Logistic ML
                </button>
              </div>
            )}

            {/* Render Sandbox selection conditionally */}
            <div id="mount-active-component" className="block">
              {activeTab === "dashboard" && (
                <>
                  {dashboardSubTab === "overview" && <AboutAlpha />}
                  {dashboardSubTab === "submissions" && <SubmissionHelper />}
                  {dashboardSubTab === "mongodb" && <MongoDbPortal userEmail={userEmail} userName={userName} />}
                  {dashboardSubTab === "status-dashboard" && (
                    <ApplicationStatusDashboard 
                      userEmail={userEmail} 
                      userName={userName}
                      userProfile={userProfile}
                      onUpdateUserStatus={(updatedUser) => setUserProfile(updatedUser)}
                    />
                  )}
                  {dashboardSubTab === "apply-internship" && (
                    <InternshipApplication 
                      userEmail={userEmail} 
                      userName={userName}
                      onUpdateUserStatus={(updatedUser) => setUserProfile(updatedUser)}
                    />
                  )}
                </>
              )}
              {activeTab === "exploratory-analysis" && (
                <>
                  {exploratorySubTab === "multi-explorer" && <DataExplorer />}
                  {exploratorySubTab === "sales-analyzer" && <SalesAnalyzer />}
                  {exploratorySubTab === "titanic-explorer" && <TitanicExplorer />}
                  {exploratorySubTab === "dataset-visualizer" && <DistributionVisualizer />}
                  {exploratorySubTab === "custom-uploader" && <DatasetUploader />}
                </>
              )}
              {activeTab === "regression-models" && (
                <>
                  {regressionSubTab === "linear-trainer" && <LinearTrainer />}
                  {regressionSubTab === "logistic-classifier" && <TitanicClassifier />}
                </>
              )}
              {activeTab === "forecasting" && <StockForecaster />}
              {activeTab === "sentiment-engine" && <SentimentAnalyzer />}
            </div>
          </section>

          {/* Side AI Coach helper card panel */}
          {showAiCoach && (
            <aside id="pane-coach-sidebar" className="w-full xl:w-80 shrink-0">
              <div className="sticky top-4">
                <AICoach
                  projectId={currProj.id}
                  projectTitle={currProj.title}
                  context={currProj.context}
                />
              </div>
            </aside>
          )}
        </main>
      </div>

      {/* Modern floating shortcut toast */}
      {shortcutToast && (
        <div 
          id="global-shortcut-alert"
          className="fixed bottom-6 right-6 z-50 bg-slate-900 border border-slate-800 text-white text-xs font-bold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2.5 animate-bounce transition-all duration-300"
        >
          <div className="w-4 h-4 rounded-full bg-emerald-500 animate-pulse flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-white" />
          </div>
          <span>{shortcutToast}</span>
        </div>
      )}
    </div>
  );
}
