import { useState } from "react";
import { 
  Lock, 
  Mail, 
  User, 
  ArrowRight, 
  ShieldCheck, 
  Database, 
  Sparkles, 
  Eye, 
  EyeOff,
  CheckCircle2,
  HelpCircle,
  Sliders,
  Sun,
  Moon,
  KeyRound,
  UserPlus,
  LogIn,
  LogOut,
  UserCheck
} from "lucide-react";
import { useTheme } from "../ThemeContext";

export default function LoginPage({ onLogin, defaultEmail = "", defaultName = "" }) {
  const { isDark, toggleTheme } = useTheme();
  
  // Tab Switcher state: "login" or "signup"
  const [activeTab, setActiveTab] = useState("login");
  
  // Local session cache detection
  const [cachedUserEmail, setCachedUserEmail] = useState(() => localStorage.getItem("coding_alpha_user_email") || "");
  const [cachedUserName, setCachedUserName] = useState(() => localStorage.getItem("coding_alpha_user_name") || "");
  
  // Credentials Inputs
  const [email, setEmail] = useState(defaultEmail || "sr4802086@gmail.com");
  const [name, setName] = useState(defaultName || "Developer Candidate");
  const [password, setPassword] = useState("alpha123");
  const [confirmPassword, setConfirmPassword] = useState("alpha123");
  
  // Interactive UI configurations
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [activeHelpPreset, setActiveHelpPreset] = useState(null);

  // Suggested sandbox students for speed of demonstration
  const studentPresets = [
    {
      name: "Developer Candidate",
      email: "sr4802086@gmail.com",
      role: "Integration Sandbox Admin",
      badge: "⭐ Default Admin",
      details: "Full administrative access with persistent MongoDB sync capability."
    },
    {
      name: "Jane Done",
      email: "jane.done@alphacollege.edu",
      role: "Biomedical Intern",
      badge: "👩‍🎓 Intern Alpha",
      details: "Configured sandbox tracking Titanic survival correlation analyses."
    },
    {
      name: "Alex Rivera",
      email: "alex.rivera@alphacollege.edu",
      role: "Financial Analyst Intern",
      badge: "📊 Forecasting Spec",
      details: "Configured sandbox with exponential Moving Average trend datasets."
    }
  ];

  const handlePresetSelect = (preset) => {
    setActiveTab("login");
    setName(preset.name);
    setEmail(preset.email);
    setPassword("alpha123");
    setErrorMessage("");
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    const trimmedEmail = email.trim();
    const trimmedName = name.trim();

    // Validation
    if (activeTab === "signup") {
      if (!trimmedName) {
        setErrorMessage("Please input your full legal or academic name.");
        return;
      }
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMessage("Please supply a valid institutional email address.");
      return;
    }
    if (password.length < 5) {
      setErrorMessage("Security restriction: Password must contain at least 5 character credentials.");
      return;
    }
    if (activeTab === "signup" && password !== confirmPassword) {
      setErrorMessage("Passwords do not match. Please ensure both fields are identical.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (activeTab === "signup") {
        // REGISTER REQUEST
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: trimmedName, email: trimmedEmail, password })
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to register new student profile.");
        }

        setSubmitSuccess(true);
        setTimeout(() => {
          onLogin(trimmedEmail, trimmedName);
        }, 850);
      } else {
        // LOGIN REQUEST
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: trimmedEmail, password })
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.error || "Mismatched validation credentials.");
        }

        setSubmitSuccess(true);
        setTimeout(() => {
          onLogin(data.user.email, data.user.name, data.user);
        }, 850);
      }
    } catch (err) {
      setErrorMessage(err.message || "An authentication network fault occurred. Check DB configuration.");
      setIsSubmitting(false);
    }
  };

  return (
    <div id="login-module-container" className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col md:flex-row transition-colors duration-200">
      
      {/* LEFT COLUMN: GORGEOUS EXPLANATORY DESPATCH HERO */}
      <div id="login-hero-sidebar" className="md:w-1/2 bg-gradient-to-br from-indigo-700 via-indigo-900 to-slate-950 text-white p-8 md:p-14 flex flex-col justify-between relative overflow-hidden shrink-0">
        
        {/* Background decorative grids */}
        <div className="absolute inset-0 opacity-10 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:14px_24px]" />
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-500 rounded-full blur-3xl opacity-35" />
        <div className="absolute bottom-10 right-10 w-80 h-80 bg-rose-500 rounded-full blur-3xl opacity-20" />

        {/* Brand Emblem Label */}
        <div className="flex items-center gap-3 relative z-10 select-none">
          <div className="w-10 h-10 bg-white text-indigo-900 font-black rounded-xl flex items-center justify-center shadow-lg text-base">
            CA
          </div>
          <div>
            <div className="font-extrabold text-base tracking-wider uppercase leading-tight">Code Alpha</div>
            <div className="text-[10px] text-indigo-300 font-mono tracking-widest font-bold uppercase">Academic Sandbox</div>
          </div>
        </div>

        {/* Feature List */}
        <div className="my-12 md:my-auto space-y-8 relative z-10 max-w-lg">
          <div className="space-y-3">
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight leading-tight">
              A Highly Intelligent <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 to-rose-300">Data Science & AI</span> Learning Workspace.
            </h1>
            <p className="text-slate-300 text-xs md:text-sm font-medium leading-relaxed">
              Authenticate your student profile token to synchronize real-time dataset states, train machine models, and back up active workspaces directly into our serverless database.
            </p>
          </div>

          <div className="grid gap-4 pt-4 text-xs font-semibold">
            {/* Feature 1 */}
            <div className="flex items-start gap-3 bg-white/5 hover:bg-white/10 transition-colors p-3.5 rounded-xl border border-white/5">
              <Database className="w-5 h-5 text-indigo-300 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-white mb-0.5 flex items-center gap-2">
                  Durable MongoDB State Sync 
                  <span className="bg-emerald-500/20 text-emerald-300 text-[9px] px-1.5 py-0.2 rounded">Live</span>
                </h4>
                <p className="text-[11px] text-slate-300 leading-normal">
                  Your tabs, active sub-explorers, and metrics persist under your unique profile key index. Move across workstations seamlessly.
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="flex items-start gap-3 bg-white/5 hover:bg-white/10 transition-colors p-3.5 rounded-xl border border-white/5">
              <Sliders className="w-5 h-5 text-indigo-300 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-white mb-0.5">Interactive Multi-Explorers</h4>
                <p className="text-[11px] text-slate-300 leading-normal">
                  Toggle Gaussian Normal Curves, adjust numerical frequency bins distributions, clean titanic databases, and simulate OLS advertising spend outcomes instantly.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="flex items-start gap-3 bg-white/5 hover:bg-white/10 transition-colors p-3.5 rounded-xl border border-white/5">
              <Sparkles className="w-5 h-5 text-indigo-300 shrink-0 mt-0.5" />
              <div>
                <h4 className="font-bold text-white mb-0.5">Custom AI Student Coaching</h4>
                <p className="text-[11px] text-slate-300 leading-normal">
                  Engage our context-aware intelligent AI tutor to interpret complex regression equations, diagnose outliers, and prepare test sheets.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Portal Footer Reference information */}
        <div className="text-slate-400 text-[10px] font-medium relative z-10 pt-4 flex justify-between items-center border-t border-white/10">
          <span>Logged in Client Session Cookie System</span>
          <span>v2.4.2 Production Secure</span>
        </div>
      </div>

      {/* RIGHT COLUMN: INTERACTIVE FORM CONTAINER */}
      <div id="login-form-sidebar" className="flex-1 p-6 md:p-12 flex flex-col justify-center items-center bg-white dark:bg-slate-900 border-l border-slate-200/40 dark:border-slate-800">
        
        {/* Right corner quick utility bar */}
        <div className="w-full max-w-md flex justify-between items-center mb-6">
          <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">
            DB Connection System
          </div>
          {/* Quick theme toggler in login */}
          <button
            onClick={toggleTheme}
            type="button"
            className="p-2 gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-955 text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-850 cursor-pointer text-[11px] font-bold flex items-center select-none"
            title="Toggle color theme adaptive grid"
          >
            {isDark ? <Sun className="w-3.5 h-3.5 text-amber-500" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
            <span>{isDark ? "Light" : "Dark"}</span>
          </button>
        </div>

        <div className="w-full max-w-md space-y-6">
          
          {/* Form Headers */}
          <div className="space-y-1.5 text-center md:text-left">
            <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight flex items-center justify-center md:justify-start gap-2">
              <KeyRound className="w-6 h-6 text-indigo-600" /> Code Alpha Portal
            </h2>
            <p className="text-slate-500 dark:text-slate-405 text-xs font-semibold leading-relaxed">
              Create an academic account or verify existing passwords to manage internship tracks.
            </p>
          </div>

          {/* ACTIVE CACHED SESSION CONTROLS IN FORM */}
          {cachedUserEmail && (
            <div id="cached-session-panel" className="p-4 rounded-xl border border-dashed border-indigo-200 dark:border-indigo-900 bg-indigo-50/20 dark:bg-indigo-950/5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase font-bold text-indigo-600 dark:text-indigo-400 font-mono tracking-wider flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5" /> Detected Active Session Cache
                </span>
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
              </div>
              
              <div className="flex items-center gap-3 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800 p-2.5 rounded-xl">
                <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-extrabold text-xs flex items-center justify-center border border-indigo-200/30">
                  {cachedUserName ? cachedUserName.split(" ").map(n => n[0]).join("").substring(0,2).toUpperCase() : "CA"}
                </div>
                <div className="truncate text-xs">
                  <div className="font-extrabold text-slate-900 dark:text-white truncate">{cachedUserName}</div>
                  <div className="text-[10px] text-slate-500 font-mono truncate">{cachedUserEmail}</div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    localStorage.removeItem("coding_alpha_user_email");
                    localStorage.removeItem("coding_alpha_user_name");
                    localStorage.removeItem("coding_alpha_is_logged_in");
                    setCachedUserEmail("");
                    setCachedUserName("");
                    setEmail("");
                    setName("");
                    setErrorMessage("Active session cleared successfully. You are now logged out of all local client records!");
                  }}
                  className="py-2 px-3 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-rose-600 dark:text-rose-400 rounded-lg text-xs font-bold cursor-pointer flex items-center justify-center gap-1 transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Wipe & Log Out
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogin(cachedUserEmail, cachedUserName);
                  }}
                  className="py-2 px-3 bg-indigo-650 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold cursor-pointer flex items-center justify-center gap-1 transition-all shadow-xs"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Quick Log In
                </button>
              </div>
            </div>
          )}

          {/* DUAL MODE TAB SWITCHER */}
          <div className="grid grid-cols-2 p-1.5 bg-slate-100 dark:bg-slate-950 rounded-xl border border-slate-200/60 dark:border-slate-850">
            <button
              onClick={() => {
                setActiveTab("login");
                setErrorMessage("");
              }}
              className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "login" 
                  ? "bg-white dark:bg-slate-900 text-indigo-605 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-slate-800" 
                  : "text-slate-500 hover:text-slate-805 dark:hover:text-slate-205"
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In / Login
            </button>
            <button
              onClick={() => {
                setActiveTab("signup");
                setErrorMessage("");
              }}
              className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "signup" 
                  ? "bg-white dark:bg-slate-900 text-indigo-605 dark:text-indigo-400 shadow-sm border border-slate-200/50 dark:border-slate-800" 
                  : "text-slate-500 hover:text-slate-855 dark:hover:text-slate-205"
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Create Account
            </button>
          </div>

          {/* Preset Persona Quick Buttons (ONLY show in Login mode) */}
          {activeTab === "login" && (
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 block">
                💡 Quick Start: select demo user
              </span>
              <div className="grid grid-cols-3 gap-2">
                {studentPresets.map((preset) => {
                  const isActive = email === preset.email;
                  return (
                    <button
                      key={preset.email}
                      onClick={() => handlePresetSelect(preset)}
                      type="button"
                      className={`text-left p-2.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                        isActive 
                          ? "bg-indigo-50 border-indigo-300 dark:bg-indigo-955/20 dark:border-indigo-805" 
                          : "bg-slate-50/50 border-slate-150 dark:bg-slate-950/40 dark:border-slate-850 hover:border-indigo-200"
                      }`}
                    >
                      <span className="font-black text-[10px] text-slate-800 dark:text-slate-200 truncate block">
                        {preset.name.split(" ")[0]}
                      </span>
                      <span className="text-[8px] text-slate-550 dark:text-slate-450 truncate mt-0.5">
                        {preset.email.split("@")[0]}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* MAIN AUTHENTICATION FORM */}
          <form onSubmit={handleFormSubmit} className="space-y-4">
            
            {/* Input Name - Only show on registrars / signup */}
            {activeTab === "signup" && (
              <div className="space-y-1">
                <label htmlFor="academic_name" className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 block">
                  Full Student Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="h-4 w-4" />
                  </div>
                  <input
                    id="academic_name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      setErrorMessage("");
                    }}
                    placeholder="e.g. Rachel Green"
                    className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-600 focus:bg-white dark:focus:bg-slate-900 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Input Email Address */}
            <div className="space-y-1">
              <label htmlFor="academic_email" className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 block">
                Academic / Student Email ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  id="academic_email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setErrorMessage("");
                  }}
                  placeholder="e.g. sr4802086@gmail.com"
                  className="block w-full pl-10 pr-3 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-600 focus:bg-white dark:focus:bg-slate-900 transition-colors"
                />
              </div>
            </div>

            {/* Input Password */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label htmlFor="academic_password" className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 block">
                  Password Key
                </label>
                {activeTab === "login" && (
                  <button
                    type="button"
                    onClick={() => setActiveHelpPreset(activeHelpPreset === "pw" ? null : "pw")}
                    className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-0.5"
                  >
                    <HelpCircle className="w-3 h-3" /> Preset Password?
                  </button>
                )}
              </div>

              {activeTab === "login" && activeHelpPreset === "pw" && (
                <div className="p-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 rounded-lg leading-normal mt-1 font-semibold">
                  💡 Default simulation password for student presets is <code className="bg-white dark:bg-slate-900 px-1.5 py-0.5 border font-mono rounded font-black text-indigo-600">alpha123</code>.
                </div>
              )}

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="academic_password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setErrorMessage("");
                  }}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-600 focus:bg-white dark:focus:bg-slate-900 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Confirm Password (ONLY show on signup) */}
            {activeTab === "signup" && (
              <div className="space-y-1">
                <label htmlFor="academic_confirm_password" className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-slate-500 block">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    id="academic_confirm_password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      setErrorMessage("");
                    }}
                    placeholder="••••••••"
                    className="block w-full pl-10 pr-10 py-2.5 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-800 dark:text-slate-100 focus:outline-none focus:border-indigo-600 focus:bg-white dark:focus:bg-slate-900 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* ERROR DISPLAY */}
            {errorMessage && (
              <div id="login-form-err" className="p-3 bg-red-50 dark:bg-red-955/20 border border-red-200 dark:border-red-900 text-[11px] text-red-600 dark:text-red-400 rounded-xl font-bold leading-normal">
                ⚠️ {errorMessage}
              </div>
            )}

            {/* ACTION TRIGGERS */}
            <button
              id="login-submit-btn"
              type="submit"
              disabled={isSubmitting || submitSuccess}
              className={`w-full py-3 px-4 rounded-xl font-bold text-xs text-white transition-all duration-200 shadow-sm flex items-center justify-center gap-2 cursor-pointer ${
                submitSuccess 
                  ? "bg-emerald-600" 
                  : isSubmitting 
                  ? "bg-indigo-700/80 cursor-wait" 
                  : "bg-indigo-600 hover:bg-indigo-700 hover:shadow-md hover:scale-[1.01]"
              }`}
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>
                    {activeTab === "signup" ? "Creating Profile Record..." : "Validating Academic Credentials..."}
                  </span>
                </>
              ) : submitSuccess ? (
                <>
                  <ShieldCheck className="w-5 h-5" />
                  <span>Success! Loading Sandbox...</span>
                </>
              ) : (
                <>
                  <span>
                    {activeTab === "signup" ? "Register & Enter Workbench" : "Unlock Workspace Workbench"}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Notice */}
          <div className="text-center">
            <span className="text-[10px] text-slate-400 font-semibold leading-relaxed block">
              Academic Database Sync: Your credentials are safely cross-checked on MongoDB.
            </span>
          </div>

        </div>
      </div>
    </div>
  );
}
