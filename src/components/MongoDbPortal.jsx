import { useState, useEffect } from "react";
import { 
  Database, 
  Server, 
  Wifi, 
  WifiOff, 
  CheckCircle, 
  AlertCircle, 
  Plus, 
  RefreshCw, 
  FileJson, 
  KeyRound 
} from "lucide-react";

export default function MongoDbPortal({ userEmail = "sr4802086@gmail.com", userName = "Developer Candidate" }) {
  const [status, setStatus] = useState({
    loading: true,
    configured: false,
    connected: false,
    databaseName: "",
    serverVersion: "",
    connectionError: "",
    isInMemoryMock: false,
    isFellBackToLocal: false,
    fallbackWarning: "",
  });

  const [collections, setCollections] = useState(["submissions", "test_collection", "workspace_logs"]);
  const [activeCollection, setActiveCollection] = useState("submissions");
  const [documents, setDocuments] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(false);
  const [docsError, setDocsError] = useState("");

  // Insertion Form State
  const [formType, setFormType] = useState("submission_test"); // submission_test, simple_log, custom_json
  const [studentName, setStudentName] = useState(userName);
  const [studentTracks, setStudentTracks] = useState("Machine Learning");
  const [customKeyValues, setCustomKeyValues] = useState(`{\n  "message": "Hello from MongoDB!",\n  "importance": "high"\n}`);
  const [isInserting, setIsInserting] = useState(false);
  const [insertSuccess, setInsertSuccess] = useState(null);
  const [insertError, setInsertError] = useState("");

  // Keep studentName template updated if the session active user changes
  useEffect(() => {
    if (userName) {
      setStudentName(userName);
    }
  }, [userName]);

  // Load status and documents
  useEffect(() => {
    checkConnectionStatus();
  }, []);

  useEffect(() => {
    if (status.connected) {
      loadCollectionDocuments();
    }
  }, [activeCollection, status.connected]);

  const checkConnectionStatus = async () => {
    setStatus(prev => ({ ...prev, loading: true }));
    try {
      const response = await fetch("/api/mongodb/status");
      const data = await response.json();
      setStatus({
        loading: false,
        configured: data.configured,
        connected: data.connected,
        databaseName: data.databaseName || "",
        serverVersion: data.serverVersion || "",
        connectionError: data.connectionError || "",
        isInMemoryMock: !!data.isInMemoryMock,
        isFellBackToLocal: !!data.isFellBackToLocal,
        fallbackWarning: data.fallbackWarning || "",
      });
    } catch (err) {
      setStatus({
        loading: false,
        configured: false,
        connected: false,
        databaseName: "",
        serverVersion: "",
        connectionError: err.message || "Failed to contact proxy API endpoint",
        isInMemoryMock: false,
      });
    }
  };

  const loadCollectionDocuments = async () => {
    setLoadingDocs(true);
    setDocsError("");
    try {
      const response = await fetch(`/api/mongodb/documents?collection=${activeCollection}`);
      const data = await response.json();
      if (data.success) {
        setDocuments(data.documents || []);
      } else {
        setDocsError(data.error || "Failed to retrieve documents");
      }
    } catch (err) {
      setDocsError(err.message || "Network error loading documents");
    } finally {
      setLoadingDocs(false);
    }
  };

  const handleInsertDocument = async (e) => {
    e.preventDefault();
    setIsInserting(true);
    setInsertError("");
    setInsertSuccess(null);

    let dataToSubmit = {};

    if (formType === "submission_test") {
      if (!studentName.trim()) {
        setInsertError("Candidate name is required.");
        setIsInserting(false);
        return;
      }
      dataToSubmit = {
        student_name: studentName,
        assigned_track: studentTracks,
        phase: "Integration Sandbox",
        environment: "Cloud Run Container",
        developer_email: userEmail,
      };
    } else if (formType === "simple_log") {
      dataToSubmit = {
        event: "DB_HEARTBEAT_DIAGNOSTICS",
        status: "SUCCESSFUL_WRITE",
        runtime: "Node.js ESM Express Pipeline",
        connection_verified: true,
      };
    } else {
      // Parse custom JSON
      try {
        dataToSubmit = JSON.parse(customKeyValues);
      } catch (err) {
        setInsertError("Malformed Custom JSON: " + err.message);
        setIsInserting(false);
        return;
      }
    }

    try {
      const response = await fetch("/api/mongodb/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: activeCollection,
          data: dataToSubmit
        }),
      });

      const result = await response.json();
      if (result.success) {
        setInsertSuccess(`Document successfully written! ID: ${result.insertedId}`);
        // Reset form inputs
        setStudentName("");
        // Reload documents list
        loadCollectionDocuments();
      } else {
        setInsertError(result.error || "Failed to store document in database.");
      }
    } catch (err) {
      setInsertError(err.message || "Failed to contact database middleware proxy.");
    } finally {
      setIsInserting(false);
    }
  };

  return (
    <div id="mongodb-portal-root" className="grid grid-cols-1 xl:grid-cols-3 gap-6 animate-fade-in">
      
      {/* 1. Connection Status Card */}
      <div id="db-status-card" className="xl:col-span-1 space-y-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Database Monitor
            </h3>
            <button 
              onClick={checkConnectionStatus}
              title="Refresh connection status"
              className="p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 dark:text-slate-500 hover:text-indigo-600 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${status.loading ? "animate-spin" : ""}`} />
            </button>
          </div>

          {/* Connected Indicator */}
          {status.loading ? (
            <div className="py-6 flex flex-col items-center justify-center space-y-2 text-slate-400">
              <div className="w-5 h-5 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
              <span className="text-[10px] uppercase font-bold tracking-wider font-mono">Pinging MongoDB...</span>
            </div>
          ) : status.connected ? (
            <div className="space-y-4">
              {status.isFellBackToLocal && (
                <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/40 text-amber-850 dark:text-amber-450 text-xs font-semibold p-4 rounded-xl flex items-start gap-3 shadow-xs">
                  <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <h5 className="font-bold text-amber-900 dark:text-amber-300">Resilient Sandbox Fallback Active</h5>
                    <p className="text-[10px] leading-relaxed font-medium">
                      {status.fallbackWarning}
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-xl p-4 flex items-start gap-3">
                <Wifi className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <h4 className="font-bold text-emerald-800 dark:text-emerald-400">
                    {status.isInMemoryMock ? "In-Memory MongoDB Sandbox Active" : "Database Connected"}
                  </h4>
                  <p className="text-emerald-700/80 dark:text-emerald-500/80 leading-relaxed font-semibold">
                    {status.isInMemoryMock 
                      ? "A real, active MongoDB database is running inside the application container memory. Zero-configuration read/writes are ready!" 
                      : "The Express application has successfully established a TCP connection with your MongoDB server cluster."}
                  </p>
                </div>
              </div>

              <div className="text-xs space-y-2.5 font-bold text-slate-650 dark:text-slate-400 bg-slate-50 dark:bg-slate-950 p-4 border border-slate-250 dark:border-slate-850 rounded-xl font-mono">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 uppercase text-[9px]">Server Dialect:</span>
                  <span className="text-indigo-600 dark:text-indigo-400">MongoDB Core</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 uppercase text-[9px]">Active DB:</span>
                  <span className="text-slate-700 dark:text-slate-200">{status.databaseName}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 uppercase text-[9px]">Server Version:</span>
                  <span className="text-slate-700 dark:text-slate-200">{status.serverVersion || "N/A"}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-amber-50 dark:bg-amber-950/25 border border-amber-200/40 dark:border-amber-950/40 rounded-xl p-4 flex items-start gap-3">
                <WifiOff className="w-5 h-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
                <div className="text-xs space-y-1">
                  <h4 className="font-bold text-amber-850 dark:text-amber-400">No Connection Active</h4>
                  <p className="text-amber-700 dark:text-amber-500 font-semibold leading-relaxed">
                    The backend server cannot communicate with MongoDB. Please provide a valid MONGODB_URI connection string to start writing documents.
                  </p>
                </div>
              </div>

              {status.connectionError && (
                <div className="text-[10px] leading-relaxed select-all bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/30 rounded-xl p-3 text-red-800 dark:text-red-400 font-mono break-all whitespace-pre-wrap">
                  <strong className="block text-red-900 dark:text-red-300 font-sans font-bold uppercase mb-1">Diagnostic Output:</strong>
                  {status.connectionError}
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2. Credentials Instructions Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-xs flex items-center gap-2 uppercase tracking-wide">
            <KeyRound className="w-4 h-4 text-slate-450" /> Integration Tutorial
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
            To hook your own Atlas cluster or serverless MongoDB database to this workflow, perform these two simple steps:
          </p>
          <ol className="list-decimal list-inside text-xs text-slate-600 dark:text-slate-400 space-y-2.5 font-semibold">
            <li>
              Copy your connection string from MongoDB Atlas Console (e.g., <code className="bg-slate-100 dark:bg-slate-800 border px-1 rounded font-mono text-[10px]">mongodb+srv://...</code>).
            </li>
            <li>
              Click on the <strong className="text-slate-805 dark:text-indigo-400">Settings</strong> menu in the upper-right area of the AI Studio window, go to the <strong className="text-slate-805 dark:text-indigo-400">Secrets</strong> panel, and add your secret with key:
              <div className="mt-1 bg-slate-50 dark:bg-slate-950 p-2 border border-slate-200 dark:border-slate-800 rounded font-mono text-[11px] text-indigo-600 dark:text-indigo-400 text-center select-all">
                MONGODB_URI
              </div>
            </li>
          </ol>
          <div className="pt-2 border-t border-slate-100 dark:border-slate-850/60 flex items-center gap-2 text-[10px] text-slate-400 font-medium">
            <CheckCircle className="w-3.5 h-3.5 text-indigo-500" />
            <span>Connection automatically hot-reloads on runtime credentials change.</span>
          </div>
        </div>
      </div>

      {/* 2. Interactive Document Writer column */}
      <div id="db-form-card" className="xl:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-5">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
          <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-2">
            <Plus className="w-4 h-4 text-emerald-600" /> Sandbox Write Console
          </h3>
          <p className="text-[11px] text-slate-400 mt-1">Insert live records directly into the collection</p>
        </div>

        {/* Collection Selector */}
        <div className="space-y-1.5">
          <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Target Collection</label>
          <div className="flex gap-2">
            <select
              value={activeCollection}
              onChange={(e) => {
                setActiveCollection(e.target.value);
                setInsertSuccess(null);
                setInsertError("");
              }}
              className="flex-1 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl font-semibold text-xs text-slate-700 dark:text-slate-200"
            >
              {collections.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <button
              onClick={() => {
                const name = prompt("Enter a custom collection name:");
                if (name && name.trim()) {
                  const cleaned = name.trim().toLowerCase().replace(/[^a-z0-9_-]/g, "");
                  if (cleaned && !collections.includes(cleaned)) {
                    setCollections(prev => [...prev, cleaned]);
                    setActiveCollection(cleaned);
                  }
                }
              }}
              className="bg-slate-100 dark:bg-slate-800 text-slate-650 dark:text-slate-300 px-3 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-bold"
            >
              + Create
            </button>
          </div>
        </div>

        {/* Payload options tabs */}
        <div className="space-y-1.5">
          <label className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block">Document Structure Template</label>
          <div className="grid grid-cols-3 gap-1 bg-slate-100 dark:bg-slate-950 p-1 border border-slate-200/50 dark:border-slate-850 rounded-xl">
            {[
              { id: "submission_test", label: "Student ID" },
              { id: "simple_log", label: "Sys Log" },
              { id: "custom_json", label: "Raw JSON" },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFormType(tab.id);
                  setInsertSuccess(null);
                  setInsertError("");
                }}
                className={`py-1.5 text-[10px] font-bold rounded-lg cursor-pointer ${
                  formType === tab.id
                    ? "bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 shadow-xs text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form Body conditional */}
        <form onSubmit={handleInsertDocument} className="space-y-4 pt-1">
          {formType === "submission_test" && (
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase font-bold">Intern Candidate Name</label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="e.g. Satoshi Nakamoto"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-xl text-xs text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase font-bold">Assigned Fellowship track</label>
                <select
                  value={studentTracks}
                  onChange={(e) => setStudentTracks(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-2 rounded-xl text-xs text-slate-800 dark:text-slate-100"
                >
                  <option value="Machine Learning">Machine Learning</option>
                  <option value="Data Analytics">Data Analytics</option>
                  <option value="Quantitative Finance">Quantitative Finance</option>
                  <option value="NLP Foundations">NLP Foundations</option>
                </select>
              </div>
            </div>
          )}

          {formType === "simple_log" && (
            <div className="bg-slate-50 dark:bg-slate-950 p-4 border border-slate-200 dark:border-slate-850 rounded-xl space-y-2 text-xs font-semibold text-slate-500">
              <span className="text-[10px] font-bold text-slate-400 block uppercase tracking-wider">Payload Preview:</span>
              <div className="space-y-1 text-[11px] font-mono text-slate-600 dark:text-slate-350 bg-white dark:bg-slate-900 border p-2.5 rounded-lg">
                <div>"event": "DB_HEARTBEAT_DIAGNOSTICS"</div>
                <div>"status": "SUCCESSFUL_WRITE"</div>
                <div>"runtime": "Node.js ESM Express Pipeline"</div>
                <div>"connection_verified": true</div>
              </div>
            </div>
          )}

          {formType === "custom_json" && (
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase font-bold block">Raw Document JSON</label>
              <textarea
                value={customKeyValues}
                onChange={(e) => setCustomKeyValues(e.target.value)}
                rows={5}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-3 rounded-xl font-mono text-xs text-slate-800 dark:text-slate-100"
              />
            </div>
          )}

          {/* Action Button */}
          <button
            type="submit"
            disabled={isInserting || !status.connected}
            className="w-full py-2.5 rounded-xl font-bold text-xs bg-indigo-650 hover:bg-indigo-600 text-white disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1 shadow-md hover:shadow-lg transition-all"
          >
            {isInserting ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Writing to Mongo...</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Insert Document</span>
              </>
            )}
          </button>
        </form>

        {/* Action result alerts */}
        {insertSuccess && (
          <div className="bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200/40 text-emerald-800 dark:text-emerald-400 text-xs font-semibold p-3.5 rounded-xl flex items-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{insertSuccess}</span>
          </div>
        )}
        {insertError && (
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200/40 text-red-800 dark:text-red-400 text-xs font-semibold p-3.5 rounded-xl flex items-start gap-2 max-w-full overflow-hidden break-all">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{insertError}</span>
          </div>
        )}
      </div>

      {/* 3. Collection Documents Observer Column */}
      <div id="db-viewer-card" className="xl:col-span-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col h-[520px] overflow-hidden">
        <div className="border-b border-slate-100 dark:border-slate-800 pb-3 shrink-0 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-sm flex items-center gap-2">
              <FileJson className="w-4 h-4 text-slate-450" /> Live Records Viewer
            </h3>
            <p className="text-[11px] text-slate-400 mt-1">
              Documents inside <code className="bg-slate-100 dark:bg-slate-800 px-1 rounded font-mono text-indigo-600 dark:text-indigo-400">{activeCollection}</code>
            </p>
          </div>
          <button 
            type="button"
            onClick={loadCollectionDocuments}
            disabled={loadingDocs || !status.connected}
            className="p-1 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-700 disabled:opacity-40"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingDocs ? "animate-spin" : ""}`} />
          </button>
        </div>

        {/* Content Box */}
        <div className="flex-1 overflow-y-auto mt-4 space-y-3.5 pr-1">
          {!status.connected ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-450 space-y-2">
              <WifiOff className="w-8 h-8 text-slate-305 dark:text-slate-655" />
              <div className="text-xs font-bold uppercase tracking-wider">No Active Database Session</div>
              <p className="text-[11px] leading-relaxed text-slate-500 font-semibold">
                Documents read/write queries require setting up the <code className="bg-slate-105 border px-1 rounded font-mono">MONGODB_URI</code> variable in Settings secrets.
              </p>
            </div>
          ) : loadingDocs ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-2">
              <div className="w-5 h-5 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
              <span className="text-[10px] uppercase font-bold font-mono tracking-widest">Running collection aggregates...</span>
            </div>
          ) : docsError ? (
            <div className="bg-red-50 dark:bg-red-950/25 border border-red-200/40 text-red-800 dark:text-red-400 text-xs p-3.5 rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <span>{docsError}</span>
            </div>
          ) : documents.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-450 space-y-2">
              <FileJson className="w-8 h-8 text-indigo-400 opacity-60" />
              <div className="text-xs font-bold uppercase tracking-wider">Collection is Empty</div>
              <p className="text-[11px] text-slate-500 font-semibold leading-relaxed">
                No entries present in collection <strong className="text-slate-705 dark:text-slate-350">{activeCollection}</strong> yet. Use the Console on the left to write your first entry!
              </p>
            </div>
          ) : (
            documents.map((doc, idx) => (
              <div 
                key={doc._id || idx}
                className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl p-3 text-[11px] font-mono hover:border-slate-300 dark:hover:border-slate-700 transition-colors space-y-2"
              >
                <div className="flex justify-between items-center text-slate-400 border-b pb-1 dark:border-slate-900 leading-none">
                  <span>ID: {String(doc._id || idx).substring(0, 16)}...</span>
                  <span className="text-[9px]">{new Date(doc.timestamp).toLocaleTimeString()}</span>
                </div>
                <div className="space-y-1.5 font-bold font-sans text-slate-755 dark:text-slate-300">
                  {Object.entries(doc)
                    .filter(([key]) => key !== "_id" && key !== "timestamp")
                    .map(([key, val]) => (
                      <div key={key} className="flex justify-between gap-2">
                        <span className="text-slate-400 font-mono text-[10px] uppercase shrink-0">{key}:</span>
                        <span className="truncate text-slate-750 dark:text-slate-200">{String(val)}</span>
                      </div>
                    ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
