import { useState, useRef, useMemo, useEffect } from "react";
import { useTheme } from "../ThemeContext";
import SearchBar from "./SearchBar";
import {
  UploadCloud,
  FileSpreadsheet,
  FileJson,
  PlusCircle,
  Download,
  RefreshCw,
  Search,
  Database,
  Trash2,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Table,
  Check,
  ChevronLeft,
  ChevronRight,
  Sliders,
  HelpCircle,
} from "lucide-react";

export default function DatasetUploader() {
  const { isDark } = useTheme();
  const fileInputRef = useRef(null);

  // General App Upload states
  const [dataset, setDataset] = useState([]);
  const [datasetName, setDatasetName] = useState("");
  const [datasetSize, setDatasetSize] = useState(0);
  const [fileFormat, setFileFormat] = useState(""); // csv, json
  const [dragActive, setDragActive] = useState(false);
  const [parseError, setParseError] = useState("");
  const [notification, setNotification] = useState("");

  // Pagination & Search Preview states
  const [searchTerm, setSearchTerm] = useState("");
  const [searchColumn, setSearchColumn] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const [leftTab, setLeftTab] = useState("preview"); // "preview" or "summary"

  // Selected column for detailed statistical metrics
  const [selectedStatColumn, setSelectedStatColumn] = useState("");

  // MongoDB active synchronization states
  const [mongoConnected, setMongoConnected] = useState(false);
  const [mongoHistory, setMongoHistory] = useState([]);
  const [mongoSyncing, setMongoSyncing] = useState(false);
  const [mongoStatusText, setMongoStatusText] = useState("Checking database pipeline...");

  // Check MongoDB connection status on startup & load saved datasets from db
  const fetchDbStatusAndList = async () => {
    try {
      const statusRes = await fetch("/api/mongodb/status");
      const statusData = await statusRes.json();
      if (statusData.connected) {
        setMongoConnected(true);
        // Load custom uploaded datasets
        const docsRes = await fetch("/api/mongodb/documents?collection=uploaded_datasets");
        const docsData = await docsRes.json();
        if (docsData.success && docsData.documents) {
          setMongoHistory(docsData.documents);
        }
        setMongoStatusText(`Connected to Compass (${statusData.databaseName})`);
      } else {
        setMongoConnected(false);
        setMongoStatusText("MongoDB Compass not connected");
      }
    } catch (err) {
      console.error("Database connection check failed:", err);
      setMongoConnected(false);
      setMongoStatusText("Offline / Standalone sandbox active");
    }
  };

  useEffect(() => {
    fetchDbStatusAndList();
  }, []);

  // Sync / Save current dataset into MongoDB
  const handleSaveToMongo = async () => {
    if (!dataset || dataset.length === 0) {
      setParseError("There is no active dataset loaded to save.");
      return;
    }
    setMongoSyncing(true);
    setNotification("");
    setParseError("");
    try {
      const payload = {
        name: datasetName || "Custom Workspace Dataset",
        format: fileFormat,
        recordCount: dataset.length,
        sizeBytes: datasetSize,
        columns: allColumns,
        data: dataset, // store whole array
        createdAt: new Date().toISOString()
      };

      const response = await fetch("/api/mongodb/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "uploaded_datasets",
          data: payload
        })
      });

      const result = await response.json();
      if (result.success) {
        setNotification(`Successfully synced '${payload.name}' directly to MongoDB Compass!`);
        // Refresh listings
        fetchDbStatusAndList();
      } else {
        throw new Error(result.error || "Save rejected by database pipeline policy.");
      }
    } catch (err) {
      console.error("Failed to upload dataset to database:", err);
      setParseError(`MongoDB Sync Failed: ${err.message}`);
    } finally {
      setMongoSyncing(false);
    }
  };

  // Delete previously saved dataset from listing/history
  const handleDeleteFromMongo = async (docId) => {
    try {
      setNotification("");
      setParseError("");
      const response = await fetch(`/api/mongodb/documents/${docId}?collection=uploaded_datasets`, {
        method: "DELETE"
      });
      const result = await response.json();
      if (result.success) {
        setMongoHistory((prev) => prev.filter((item) => item._id !== docId));
        setNotification("Permanently deleted dataset from MongoDB stash.");
      } else {
        throw new Error(result.error || "Delete rejected by database pipeline.");
      }
    } catch (err) {
      console.error("Failed to delete dataset from MongoDB:", err);
      // Fallback filter
      setMongoHistory((prev) => prev.filter((item) => item._id !== docId));
      setNotification(`Removed item locally (DB deletion failed: ${err.message})`);
    }
  };

  // Load a saved dataset from history
  const handleLoadFromHistory = (item) => {
    setParseError("");
    setNotification("");
    try {
      if (item.data && Array.isArray(item.data)) {
        setDataset(item.data);
        setDatasetName(item.name || "Loaded Past Record Data");
        setFileFormat(item.format || "json");
        setDatasetSize(item.sizeBytes || 1024);
        setCurrentPage(1);
        setSearchTerm("");
        setNotification(`Loaded dataset '${item.name}' containing ${item.data.length} records!`);
      } else {
        throw new Error("Invalid document structure: dataset arrays are empty or missing.");
      }
    } catch (err) {
      setParseError(`Failed to restore record: ${err.message}`);
    }
  };

  // Helper: clean number values
  const cleanNumberValue = (v) => {
    if (v === undefined || v === null || v === "") return 0;
    const n = Number(String(v).replace(/[^0-9.-]/g, ""));
    return isNaN(n) ? 0 : n;
  };

  // Process data keys to evaluate datatypes dynamically
  const { numericalColumns, categoricalColumns, allColumns, columnTypes } = useMemo(() => {
    if (!dataset || dataset.length === 0) {
      return { numericalColumns: [], categoricalColumns: [], allColumns: [], columnTypes: {} };
    }
    const sample = dataset[0];
    const keys = Object.keys(sample).filter((k) => !k.startsWith("__") && k !== "_id" && k !== "createdAt");
    const numCols = [];
    const catCols = [];
    const types = {};

    keys.forEach((key) => {
      // Check first 30 values in column
      const values = dataset.map((d) => d[key]).filter((v) => v !== undefined && v !== null && v !== "");
      
      let numericHits = 0;
      let booleanHits = 0;

      values.slice(0, 30).forEach((val) => {
        const strVal = String(val).toLowerCase().trim();
        if (!isNaN(Number(val))) {
          numericHits++;
        } else if (strVal === "true" || strVal === "false" || strVal === "yes" || strVal === "no") {
          booleanHits++;
        }
      });
      
      const sampleSize = Math.min(values.length, 30);
      if (sampleSize > 0 && (numericHits / sampleSize) >= 0.70) {
        numCols.push(key);
        types[key] = "Numerical";
      } else if (sampleSize > 0 && (booleanHits / sampleSize) >= 0.70) {
        types[key] = "Boolean";
        catCols.push(key);
      } else {
        types[key] = "Categorical / Text";
        catCols.push(key);
      }
    });

    return { 
      numericalColumns: numCols, 
      categoricalColumns: catCols, 
      allColumns: keys,
      columnTypes: types
    };
  }, [dataset]);

  // Handle setting default statistics column
  useEffect(() => {
    if (numericalColumns.length > 0) {
      setSelectedStatColumn(numericalColumns[0]);
    } else if (allColumns.length > 0) {
      setSelectedStatColumn(allColumns[0]);
    } else {
      setSelectedStatColumn("");
    }
  }, [numericalColumns, allColumns]);

  // Detailed statistics calculations for the chosen property
  const columnStatistics = useMemo(() => {
    if (!dataset || dataset.length === 0 || !selectedStatColumn) return null;

    const values = dataset.map((d) => d[selectedStatColumn]).filter((v) => v !== undefined && v !== null && v !== "");
    const totalCount = values.length;
    
    if (totalCount === 0) return null;

    const type = columnTypes[selectedStatColumn];

    if (type === "Numerical") {
      const numValues = values.map((v) => cleanNumberValue(v)).sort((a, b) => a - b);
      const sum = numValues.reduce((acc, curr) => acc + curr, 0);
      const mean = sum / totalCount;
      const min = numValues[0];
      const max = numValues[totalCount - 1];
      
      // Calculate Median
      let median = 0;
      const mid = Math.floor(totalCount / 2);
      if (totalCount % 2 === 0) {
        median = (numValues[mid - 1] + numValues[mid]) / 2;
      } else {
        median = numValues[mid];
      }

      // Calculate sample standard deviation
      let sumSqDiff = 0;
      numValues.forEach((v) => {
        sumSqDiff += (v - mean) * (v - mean);
      });
      const variance = totalCount > 1 ? sumSqDiff / (totalCount - 1) : 0;
      const stdDev = Math.sqrt(variance);

      return {
        type: "Numerical",
        count: totalCount,
        sum: Number(sum.toFixed(2)),
        mean: Number(mean.toFixed(3)),
        median: Number(median.toFixed(3)),
        min: Number(min.toFixed(2)),
        max: Number(max.toFixed(2)),
        stdDev: Number(stdDev.toFixed(3)),
        nullCount: dataset.length - totalCount,
      };
    } else {
      // Categorical frequency table counts
      const frequencies = {};
      values.forEach((v) => {
        const s = String(v).trim();
        frequencies[s] = (frequencies[s] || 0) + 1;
      });

      const sortedFreqs = Object.keys(frequencies).map((key) => ({
        value: key,
        count: frequencies[key],
        percent: Number(((frequencies[key] / totalCount) * 100).toFixed(1))
      })).sort((a, b) => b.count - a.count);

      return {
        type: "Categorical",
        count: totalCount,
        uniqueCount: Object.keys(frequencies).length,
        topValue: sortedFreqs[0]?.value || "N/A",
        topValueCount: sortedFreqs[0]?.count || 0,
        topValuePercent: sortedFreqs[0]?.percent || 0,
        distribution: sortedFreqs.slice(0, 5),
        nullCount: dataset.length - totalCount,
      };
    }
  }, [dataset, selectedStatColumn, columnTypes]);

  // Comprehensive statistical analysis of all columns across the dataset
  const allColumnsStatistics = useMemo(() => {
    if (!dataset || dataset.length === 0) return [];
    
    return allColumns.map((colName) => {
      const values = dataset.map((d) => d[colName]).filter((v) => v !== undefined && v !== null && v !== "");
      const totalCount = values.length;
      const type = columnTypes[colName] || "Categorical / Text";
      const nullCount = dataset.length - totalCount;
      const nullPct = ((nullCount / dataset.length) * 100).toFixed(1);

      if (totalCount === 0) {
        return {
          column: colName,
          type,
          count: 0,
          missing: `${nullCount} (${nullPct}%)`,
          mean: "—",
          median: "—",
          range: "—",
          stdDev: "—",
          details: "All cell elements are empty"
        };
      }

      if (type === "Numerical") {
        const numValues = values.map((v) => cleanNumberValue(v)).sort((a, b) => a - b);
        const sum = numValues.reduce((acc, curr) => acc + curr, 0);
        const mean = sum / totalCount;
        const min = numValues[0];
        const max = numValues[totalCount - 1];
        
        let median = 0;
        const mid = Math.floor(totalCount / 2);
        if (totalCount % 2 === 0) {
          median = (numValues[mid - 1] + numValues[mid]) / 2;
        } else {
          median = numValues[mid];
        }

        let sumSqDiff = 0;
        numValues.forEach((v) => {
          sumSqDiff += (v - mean) * (v - mean);
        });
        const variance = totalCount > 1 ? sumSqDiff / (totalCount - 1) : 0;
        const stdDev = Math.sqrt(variance);

        return {
          column: colName,
          type,
          count: totalCount,
          missing: `${nullCount} (${nullPct}%)`,
          mean: mean.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 }),
          median: median.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 }),
          range: `${min.toLocaleString()} to ${max.toLocaleString()}`,
          stdDev: stdDev.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 2 }),
          details: `Min: ${min.toLocaleString()} | Max: ${max.toLocaleString()}`
        };
      } else {
        const frequencies = {};
        values.forEach((v) => {
          const s = String(v).trim();
          frequencies[s] = (frequencies[s] || 0) + 1;
        });

        const sortedFreqs = Object.keys(frequencies).map((key) => ({
          value: key,
          count: frequencies[key],
          percent: ((frequencies[key] / totalCount) * 100).toFixed(1)
        })).sort((a, b) => b.count - a.count);

        const uniqueCount = Object.keys(frequencies).length;
        const topVal = sortedFreqs[0]?.value || "N/A";
        const topPct = sortedFreqs[0]?.percent || 0;

        return {
          column: colName,
          type,
          count: totalCount,
          missing: `${nullCount} (${nullPct}%)`,
          mean: "—",
          median: "—",
          range: `${uniqueCount} unique categories`,
          stdDev: "—",
          details: `Top: "${topVal}" (${topPct}%)`
        };
      }
    });
  }, [dataset, allColumns, columnTypes]);

  // Filter dataset rows by general query term or targeted column keyword
  const filteredDataset = useMemo(() => {
    if (!searchTerm.trim()) return dataset;
    const term = searchTerm.toLowerCase();
    return dataset.filter((row) => {
      if (searchColumn && searchColumn !== "all") {
        const val = row[searchColumn];
        return val !== undefined && val !== null && String(val).toLowerCase().includes(term);
      }
      return Object.values(row).some((val) => 
        val !== undefined && val !== null && String(val).toLowerCase().includes(term)
      );
    });
  }, [dataset, searchTerm, searchColumn]);

  // Paginated dataset window
  const paginatedRows = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredDataset.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredDataset, currentPage]);

  const totalPages = Math.ceil(filteredDataset.length / itemsPerPage) || 1;

  // Trigger Native file chooser selection
  const handleTriggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      processSelectedFile(e.target.files[0]);
    }
  };

  const processSelectedFile = (file) => {
    setParseError("");
    setNotification("");
    
    const name = file.name;
    const extension = name.substring(name.lastIndexOf(".")).toLowerCase();
    setDatasetSize(file.size);

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target.result;
      if (extension === ".csv") {
        setFileFormat("csv");
        parseCSVText(text, name);
      } else if (extension === ".json") {
        setFileFormat("json");
        parseJSONText(text, name);
      } else {
        setParseError("Unsupported file class. Please upload a structured .csv or .json table.");
      }
    };
    reader.readAsText(file);
  };

  // CSV Client-side Parser
  const parseCSVText = (text, name) => {
    try {
      const lines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
      if (lines.length < 2) {
        throw new Error("Spreadsheet contains insufficient rows. Must include headers and observation rows.");
      }

      // Regex splits columns accurately by commas while ignoring commas inside quotations
      const splitColumns = (row) => {
        const parts = [];
        let item = "";
        let inQuotes = false;
        for (let i = 0; i < row.length; i++) {
          const char = row[i];
          if (char === '"') {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            parts.push(item.trim().replace(/^"|"$/g, ""));
            item = "";
          } else {
            item += char;
          }
        }
        parts.push(item.trim().replace(/^"|"$/g, ""));
        return parts;
      };

      const rawHeaders = splitColumns(lines[0]);
      // Normalize header names to safe lowercase property metrics
      const headers = rawHeaders.map((h) => 
        h.toLowerCase().trim().replace(/[\s\W]+/g, "_")
      );

      const computedRows = [];
      for (let i = 1; i < lines.length; i++) {
        const columns = splitColumns(lines[i]);
        if (columns.length === 0 || (columns.length === 1 && columns[0] === "")) continue;

        const rowObj = {};
        headers.forEach((header, index) => {
          const rawCell = columns[index] !== undefined ? columns[index].trim() : "";
          
          if (rawCell === "") {
            rowObj[header] = null;
          } else if (!isNaN(Number(rawCell))) {
            rowObj[header] = Number(rawCell);
          } else if (rawCell.toLowerCase() === "true" || rawCell.toLowerCase() === "yes") {
            rowObj[header] = true;
          } else if (rawCell.toLowerCase() === "false" || rawCell.toLowerCase() === "no") {
            rowObj[header] = false;
          } else {
            rowObj[header] = rawCell;
          }
        });
        computedRows.push(rowObj);
      }

      if (computedRows.length === 0) {
        throw new Error("Failed to parse clean record cells from rows.");
      }

      setDataset(computedRows);
      setDatasetName(name);
      setCurrentPage(1);
      setNotification(`Import Successful! Parsed ${computedRows.length} rows and ${headers.length} attributes.`);
    } catch (err) {
      setParseError(err.message || "Failed to parse local CSV text.");
    }
  };

  // JSON Client-side Parser
  const parseJSONText = (text, name) => {
    try {
      const parsed = JSON.parse(text);
      let list = [];

      if (Array.isArray(parsed)) {
        list = parsed;
      } else if (parsed && typeof parsed === "object") {
        // Handle standard wrapped JSON collections
        const arrayKey = Object.keys(parsed).find((k) => Array.isArray(parsed[k]));
        if (arrayKey) {
          list = parsed[arrayKey];
        } else {
          list = [parsed];
        }
      }

      if (list.length === 0) {
        throw new Error("No arrays of object rows found in the JSON file.");
      }

      // Smooth type casting for numerical values nested in JSON properties
      const formatted = list.map((record) => {
        const cleanRec = {};
        Object.keys(record).forEach((key) => {
          const val = record[key];
          if (val !== null && typeof val === "string" && !isNaN(Number(val)) && val.trim() !== "") {
            cleanRec[key] = Number(val);
          } else {
            cleanRec[key] = val;
          }
        });
        return cleanRec;
      });

      setDataset(formatted);
      setDatasetName(name);
      setCurrentPage(1);
      setNotification(`Import Successful! Parsed ${formatted.length} JSON entry objects.`);
    } catch (err) {
      setParseError(`JSON parse failure: Ensure valid JSON brackets formatting. (${err.message})`);
    }
  };

  // Generate memory download files for template testing
  const downloadSampleTemplate = (type) => {
    if (type === "csv") {
      const csvStr = `month,ad_spend,leads_generated,target_met,region\nJan,1500,240,true,North\nFeb,1800,290,true,South\nMar,1200,190,false,West\nApr,2200,340,true,North\nMay,2100,310,true,East\nJun,1400,220,false,West\nJul,2500,380,true,East\nAug,1900,270,true,South\n`;
      const blob = new Blob([csvStr], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", "sales_ad_spend_sample.csv");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      const dummyObj = [
        { product: "Alpha Laptop", rev_k: 45.2, units: 120, status: "Active" },
        { product: "Beta Tablet", rev_k: 24.8, units: 95, status: "Active" },
        { product: "Gamma Phone", rev_k: 88.5, units: 230, status: "Active" },
        { product: "Delta Watch", rev_k: 12.1, units: 60, status: "Archived" },
        { product: "Epsilon Buds", rev_k: 18.6, units: 150, status: "Active" }
      ];
      const jsonStr = JSON.stringify(dummyObj, null, 2);
      const blob = new Blob([jsonStr], { type: "application/json;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", "devices_catalog_sample.json");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    setNotification("Downloaded mock sandbox template successfully! Try uploading it above.");
  };

  const handleResetDataset = () => {
    setDataset([]);
    setDatasetName("");
    setDatasetSize(0);
    setFileFormat("");
    setParseError("");
    setNotification("");
    setCurrentPage(1);
    setSearchTerm("");
    setSearchColumn("all");
  };

  return (
    <div id="dataset-uploader-container" className="space-y-6">
      
      {/* SECTION HEADER: Live DB status Indicator mapping */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h3 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 uppercase tracking-wider">
              Local File Input Integration
            </h3>
          </div>
          <p className="text-xs text-slate-450 dark:text-slate-450">
            Securely load spreadsheets or structured dictionary JSON records. Inspect analytical distributions real-time without transferring key values.
          </p>
        </div>

        {/* MongoDB Sync Info widget */}
        <div className="flex items-center gap-2.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold font-mono">
          <Database className={`w-4 h-4 ${mongoConnected ? "text-emerald-500" : "text-slate-400"}`} />
          <span className={mongoConnected ? "text-slate-700 dark:text-slate-300" : "text-slate-450"}>
            {mongoStatusText}
          </span>
          <button 
            type="button" 
            onClick={fetchDbStatusAndList} 
            className="hover:rotate-180 transition-transform duration-300 p-0.5 text-indigo-600 dark:text-indigo-400" 
            title="Refresh DB connection"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* DRAG AND DROP AREA */}
      {dataset.length === 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div 
            id="drag-drop-panel"
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={handleTriggerFileInput}
            className={`lg:col-span-8 flex flex-col items-center justify-center border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer select-none transition-all duration-200 ${
              dragActive 
                ? "border-indigo-600 bg-indigo-50/20 dark:bg-indigo-950/20 scale-[0.99]" 
                : "border-slate-250 dark:border-slate-800 hover:border-indigo-500 hover:bg-slate-100/30 dark:hover:bg-slate-900/40 bg-white dark:bg-slate-900"
            }`}
          >
            <input 
              ref={fileInputRef}
              type="file"
              accept=".csv, .json"
              className="hidden"
              onChange={handleFileChange}
            />

            <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-955/25 flex items-center justify-center text-indigo-650 dark:text-indigo-400 mb-4 transition-transform group-hover:scale-110">
              <UploadCloud className="w-8 h-8" />
            </div>

            <div className="space-y-1 max-w-md">
              <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100">
                Drag and Drop File Here
              </h4>
              <p className="text-xs text-slate-450 dark:text-slate-500 leading-relaxed">
                Choose a structured <strong className="text-slate-700 dark:text-slate-300">CSV sheet</strong> or formatted <strong className="text-slate-700 dark:text-slate-300">JSON array</strong> from your device to begin.
              </p>
              <div className="pt-2 text-[10px] text-slate-400 uppercase tracking-widest font-mono">
                Supports up to 50MB files
              </div>
            </div>
          </div>

          {/* SIDEBAR: Sandbox Templates & Saved Datasets from MongoDB */}
          <div className="lg:col-span-4 flex flex-col justify-between space-y-6">
            
            {/* Quick Test Templates box */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-100 dark:border-slate-850">
                <Sliders className="w-4 h-4 text-violet-500" />
                <h4 className="text-xs font-black uppercase text-slate-450 tracking-wider">Quick Sandbox Templates</h4>
              </div>
              <p className="text-xs text-slate-450 dark:text-slate-500 leading-relaxed">
                Don't have a structured file ready? Export a test file in one click, then upload it on the left to review metrics.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => downloadSampleTemplate("csv")}
                  className="px-3 py-2 bg-indigo-50/50 hover:bg-indigo-100/40 dark:bg-indigo-955/10 dark:hover:bg-indigo-955/20 text-indigo-600 dark:text-indigo-400 rounded-xl border border-indigo-100/30 dark:border-indigo-900/30 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Sample.CSV
                </button>
                <button
                  type="button"
                  onClick={() => downloadSampleTemplate("json")}
                  className="px-3 py-2 bg-violet-50/50 hover:bg-violet-100/40 dark:bg-violet-955/10 dark:hover:bg-violet-955/20 text-violet-600 dark:text-violet-400 rounded-xl border border-violet-100/30 dark:border-violet-900/30 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <FileJson className="w-3.5 h-3.5" /> Sample.JSON
                </button>
              </div>
            </div>

            {/* Past Uploads inside Connected MongoDB Compass */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-850">
                  <span className="text-xs font-black uppercase text-slate-450 tracking-wider flex items-center gap-1.5">
                    <Database className="w-3.5 h-3.5 text-emerald-500" /> Saved In Compass
                  </span>
                  <span className="text-[10px] bg-slate-50 dark:bg-slate-950 px-2 py-0.5 border border-slate-200 dark:border-slate-800 rounded font-bold text-slate-400 font-mono">
                    {mongoHistory.length} files
                  </span>
                </div>

                {mongoHistory.length === 0 ? (
                  <div className="py-6 text-center text-xs text-slate-450 dark:text-slate-550 italic font-semibold leading-relaxed">
                    {mongoConnected 
                      ? "Empty collection. Save uploaded datasets to listing to re-load them across sessions." 
                      : "Connect to your MongoDB Compass database to store custom raw datasets permanently."}
                  </div>
                ) : (
                  <div className="max-h-[160px] overflow-y-auto space-y-2 pr-1 divide-y divide-slate-100 dark:divide-slate-850">
                    {mongoHistory.map((item, idx) => (
                      <div key={item._id || idx} className="pt-2 flex items-center justify-between gap-2.5">
                        <div className="min-w-0 flex-1">
                          <button
                            type="button"
                            onClick={() => handleLoadFromHistory(item)}
                            className="text-left font-bold text-xs text-slate-705 dark:text-slate-350 hover:text-indigo-600 dark:hover:text-indigo-400 truncate block w-full cursor-pointer"
                          >
                            📁 {item.name}
                          </button>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {item.recordCount || 0} rows • {item.format?.toUpperCase()}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteFromMongo(item._id)}
                          className="p-1 hover:bg-rose-50 dark:hover:bg-slate-805 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                          title="Remove from listed history"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="text-[10px] text-slate-400 font-medium text-center">
                Sync saves the rows straight to 'uploaded_datasets' namespace.
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* PANEL ONCE DATASET IS UPLOADED */
        <div className="space-y-6">
          
          {/* TOP METADATA KPI STRIP */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            {/* KPI #1: File loaded */}
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-955/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                {fileFormat === "csv" ? <FileSpreadsheet className="w-5 h-5" /> : <FileJson className="w-5 h-5" />}
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">File Catalog Name</span>
                <span className="text-xs font-black text-slate-850 dark:text-slate-100 block truncate" title={datasetName}>
                  {datasetName}
                </span>
              </div>
            </div>

            {/* KPI #2: Row Count */}
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-955/20 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <Table className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Record Rows Count</span>
                <span className="text-base font-black text-slate-805 dark:text-slate-100 font-mono block">
                  {dataset.length.toLocaleString()} Obs
                </span>
              </div>
            </div>

            {/* KPI #3: Dimensions */}
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-violet-50 dark:bg-violet-955/20 text-violet-600 dark:text-violet-400 flex items-center justify-center shrink-0">
                <Sliders className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Property Metrics</span>
                <span className="text-base font-black text-slate-805 dark:text-slate-100 font-mono block">
                  {allColumns.length} Dimensions
                </span>
              </div>
            </div>

            {/* KPI #4: File size */}
            <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/80 rounded-2xl flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-slate-50 dark:bg-slate-955/45 text-slate-600 dark:text-slate-300 flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Memory Size</span>
                <span className="text-base font-black text-slate-805 dark:text-slate-100 font-mono block">
                  {(datasetSize / 1024).toFixed(2)} KB
                </span>
              </div>
            </div>

          </div>

          {/* DYNAMIC METRICS ANALYSIS ROW */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Block: Table grid or Descriptive summary metrics switcher */}
            <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-3xl p-5 md:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-3">
                
                {/* Visual custom subtab selectors */}
                <div className="flex bg-slate-100/80 dark:bg-slate-950 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800 shrink-0 self-start sm:self-center">
                  <button
                    type="button"
                    onClick={() => setLeftTab("preview")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      leftTab === "preview"
                        ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200 dark:border-slate-800/60"
                        : "text-slate-450 hover:text-slate-700 dark:hover:text-slate-300"
                    }`}
                  >
                    <Table className="w-3.5 h-3.5 animate-pulse" /> Spreadsheet Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => setLeftTab("summary")}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      leftTab === "summary"
                        ? "bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-xs border border-slate-200 dark:border-slate-800/60"
                        : "text-slate-450 hover:text-slate-700 dark:hover:text-slate-300"
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5" /> Descriptive Summary Panel
                  </button>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={handleResetDataset}
                    className="p-1 px-3 bg-rose-50 dark:bg-slate-950 hover:bg-rose-100 dark:hover:bg-slate-805 text-rose-600 dark:text-rose-400 rounded-xl border border-rose-150/50 dark:border-slate-800 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              {leftTab === "preview" ? (
                <>
                  {/* Real-time Custom Search Bar Component */}
                  <div className="pb-1.5">
                    <SearchBar
                      value={searchTerm}
                      onChange={(val) => {
                        setSearchTerm(val);
                        setCurrentPage(1);
                      }}
                      columns={allColumns}
                      selectedColumn={searchColumn}
                      onColumnChange={(colName) => {
                        setSearchColumn(colName);
                        setCurrentPage(1);
                      }}
                      totalCount={dataset.length}
                      filteredCount={filteredDataset.length}
                      placeholder="Search rows in real-time..."
                    />
                  </div>

                  {/* Table scroll layout */}
                  <div className="overflow-x-auto rounded-xl border border-slate-150 dark:border-slate-800">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-50/50 dark:bg-slate-950/50 text-slate-450 uppercase font-bold text-[9px] tracking-wider border-b border-slate-150/80 dark:border-slate-800/80">
                        <tr>
                          <th className="py-2 px-3 font-bold font-mono">Row Index</th>
                          {allColumns.map((col) => (
                            <th key={col} className="py-2 px-3 font-bold">
                              <div>{col}</div>
                              <div className={`text-[8px] font-mono capitalize px-1 py-0.2 rounded-md inline-block ${
                                columnTypes[col] === "Numerical" 
                                  ? "bg-violet-50 text-violet-700 dark:bg-violet-955/40 dark:text-violet-400" 
                                  : columnTypes[col] === "Boolean"
                                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-955/40 dark:text-emerald-400"
                                  : "bg-blue-50 text-blue-700 dark:bg-blue-955/40 dark:text-blue-400"
                              }`}>
                                {columnTypes[col]}
                              </div>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-705 dark:text-slate-300 font-medium">
                        {paginatedRows.length === 0 ? (
                          <tr>
                            <td colSpan={allColumns.length + 1} className="py-12 text-center text-slate-450 dark:text-slate-550 italic font-semibold">
                              No matching records found in this dataset columns pool.
                            </td>
                          </tr>
                        ) : (
                          paginatedRows.map((row, index) => {
                            const globalIndex = (currentPage - 1) * itemsPerPage + index + 1;
                            return (
                              <tr key={index} className="hover:bg-slate-50/60 dark:hover:bg-slate-950/30 transition-colors">
                                <td className="py-2.5 px-3 font-mono font-bold text-slate-400 dark:text-slate-500">
                                  #{globalIndex}
                                </td>
                                {allColumns.map((col) => {
                                  const cellVal = row[col];
                                  return (
                                    <td key={col} className="py-2.5 px-3 truncate max-w-[150px]" title={String(cellVal)}>
                                      {cellVal === null || cellVal === undefined ? (
                                        <span className="text-[10px] text-slate-400 italic">None</span>
                                      ) : typeof cellVal === "boolean" ? (
                                        <span className={`px-1.5 py-0.2 rounded font-bold text-[10px] ${cellVal ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40" : "bg-rose-50 text-rose-600 dark:bg-rose-955/20"}`}>
                                          {cellVal ? "True" : "False"}
                                        </span>
                                      ) : typeof cellVal === "number" ? (
                                        <span className="font-mono text-indigo-750 dark:text-indigo-400 font-semibold">
                                          {cellVal.toLocaleString()}
                                        </span>
                                      ) : (
                                        String(cellVal)
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {/* Pagination Row component */}
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <div className="text-slate-450 font-semibold">
                      Showing <span className="font-bold text-slate-700 dark:text-slate-300">{Math.min(filteredDataset.length, (currentPage - 1) * itemsPerPage + 1)}-{Math.min(filteredDataset.length, currentPage * itemsPerPage)}</span> of {filteredDataset.length} rows
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setCurrentPage((c) => Math.max(1, c - 1))}
                        disabled={currentPage === 1}
                        className="p-1 px-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl text-slate-500 dark:text-slate-400 disabled:opacity-40 cursor-pointer text-xs font-bold"
                      >
                        <ChevronLeft className="w-3.5 h-3.5 inline mr-0.5" /> Previous
                      </button>
                      <span className="font-semibold text-slate-450">
                        Page <strong className="font-bold text-slate-700 dark:text-slate-300">{currentPage}</strong> of {totalPages}
                      </span>
                      <button
                        type="button"
                        onClick={() => setCurrentPage((c) => Math.min(totalPages, c + 1))}
                        disabled={currentPage === totalPages}
                        className="p-1 px-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-xl text-slate-500 dark:text-slate-400 disabled:opacity-40 cursor-pointer text-xs font-bold"
                      >
                        Next <ChevronRight className="w-3.5 h-3.5 inline ml-0.5" />
                      </button>
                    </div>
                  </div>
                </>
              ) : (
                /* DESCRIPTIVE STATISTICS PANEL COMPONENT */
                <div className="space-y-4">
                  <div className="p-4 bg-indigo-50/15 dark:bg-indigo-955/10 border border-indigo-100/20 dark:border-indigo-900/15 rounded-2xl">
                    <span className="text-xs font-extrabold text-indigo-700 dark:text-indigo-400 block mb-1">
                      Descriptive Summary Table Analysis
                    </span>
                    <p className="text-xs text-slate-455 dark:text-slate-450 leading-relaxed">
                      This descriptive statistics summary panel provides a multi-variable comparison of your active dataset. For <strong className="text-violet-650 dark:text-violet-400">Numerical</strong> values, it tabulates real-time <strong>Mean (μ)</strong>, <strong>Median (x̃)</strong>, <strong>Standard Deviation (σ)</strong> and <strong>cumulative minimum/maximum range</strong>. For <strong className="text-blue-650 dark:text-blue-400">Categorical</strong> parameters, it describes category counts and modal characteristics.
                    </p>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-150 dark:border-slate-800">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead className="bg-slate-50/50 dark:bg-slate-950/50 text-slate-450 uppercase font-bold text-[9px] tracking-wider border-b border-slate-150/80 dark:border-slate-800/80">
                        <tr>
                          <th className="py-2.5 px-3 font-bold">Variable ID</th>
                          <th className="py-2.5 px-3 font-bold">Type</th>
                          <th className="py-2.5 px-3 font-bold text-center">Obs Count</th>
                          <th className="py-2.5 px-3 font-bold text-center">Mean (μ)</th>
                          <th className="py-2.5 px-3 font-bold text-center">Median (x̃)</th>
                          <th className="py-2.5 px-3 font-bold text-center">Std Dev (σ)</th>
                          <th className="py-2.5 px-3 font-bold">Interval Range / Key Mode</th>
                          <th className="py-2.5 px-3 font-bold text-center">Missing</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-705 dark:text-slate-300 font-medium">
                        {allColumnsStatistics.map((stat, sIdx) => (
                          <tr key={sIdx} className="hover:bg-slate-50/60 dark:hover:bg-slate-950/30 transition-colors">
                            <td className="py-3 px-3 font-bold text-slate-800 dark:text-slate-205">
                              <button
                                type="button"
                                className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-left font-bold cursor-pointer"
                                onClick={() => setSelectedStatColumn(stat.column)}
                              >
                                {stat.type === "Numerical" ? "🧬" : "🏷️"} {stat.column}
                              </button>
                            </td>
                            <td className="py-3 px-3">
                              <span className={`text-[9px] font-bold font-mono uppercase px-1.5 py-0.5 rounded ${
                                stat.type === "Numerical" 
                                  ? "bg-violet-50 text-violet-700 dark:bg-violet-955/20 dark:text-violet-400" 
                                  : stat.type === "Boolean"
                                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-955/20 dark:text-emerald-400"
                                  : "bg-blue-50 text-blue-700 dark:bg-blue-955/20 dark:text-blue-400"
                              }`}>
                                {stat.type}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-center font-mono font-bold text-slate-500">
                              {stat.count.toLocaleString()}
                            </td>
                            <td className="py-3 px-3 text-center font-mono font-bold text-indigo-650 dark:text-indigo-400">
                              {stat.mean}
                            </td>
                            <td className="py-3 px-3 text-center font-mono text-slate-730 dark:text-slate-300">
                              {stat.median}
                            </td>
                            <td className="py-3 px-3 text-center font-mono text-slate-500">
                              {stat.stdDev}
                            </td>
                            <td className="py-3 px-3">
                              <div className="font-semibold text-slate-800 dark:text-slate-100">
                                {stat.range}
                              </div>
                              <div className="text-[10px] text-slate-400 font-medium truncate max-w-[200px]" title={stat.details}>
                                {stat.details}
                              </div>
                            </td>
                            <td className="py-3 px-3 text-center font-mono text-[10px] text-slate-450 font-bold">
                              {stat.missing}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

            </div>

            {/* Right Block: Live Column Statistics Drawer */}
            <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-800 rounded-3xl p-5 md:p-6 space-y-4">
              
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-850">
                <h4 className="text-sm font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Sliders className="w-4 h-4 text-indigo-550" /> Variable Profiler
                </h4>
                <span className="text-[9px] bg-slate-50 dark:bg-slate-950 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-800 font-bold text-slate-400 uppercase tracking-widest font-mono">
                  Live Stats
                </span>
              </div>

              {/* Column selection picker */}
              <div className="space-y-1">
                <label className="text-[10px] uppercase font-bold text-slate-450 block" htmlFor="stats-column-selector">
                  Inspect Dimensional Variable:
                </label>
                <select
                  id="stats-column-selector"
                  value={selectedStatColumn}
                  onChange={(e) => setSelectedStatColumn(e.target.value)}
                  className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-705 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
                >
                  {allColumns.map((col) => (
                    <option key={col} value={col}>
                      {columnTypes[col] === "Numerical" ? "🧬" : "🏷️"} {col} ({columnTypes[col]})
                    </option>
                  ))}
                </select>
              </div>

              {/* Render dynamic metric values calculations */}
              {columnStatistics ? (
                <div className="space-y-4 pt-1">
                  
                  {columnStatistics.type === "Numerical" ? (
                    <div className="space-y-3">
                      <div className="p-3 bg-violet-50/15 dark:bg-violet-955/10 border border-violet-100/40 dark:border-violet-900/10 rounded-xl text-center space-y-0.5">
                        <span className="text-[9px] uppercase font-bold text-violet-500 tracking-wider">Arithmetic Mean (μ)</span>
                        <div className="text-xl font-black font-mono text-violet-600 dark:text-violet-400">
                          {columnStatistics.mean.toLocaleString()}
                        </div>
                      </div>

                      {/* Stat parameters table list */}
                      <div className="border border-slate-100 dark:border-slate-850 rounded-xl overflow-hidden text-xs">
                        <div className="divide-y divide-slate-100 dark:divide-slate-850 text-slate-700 dark:text-slate-300 font-medium">
                          {[
                            { label: "Sample Median (x̃)", val: columnStatistics.median },
                            { label: "Minimum Limit", val: columnStatistics.min },
                            { label: "Maximum Limit", val: columnStatistics.max },
                            { label: "Std Deviation (σ)", val: columnStatistics.stdDev },
                            { label: "Observations Evaluated", val: columnStatistics.count },
                            { label: "Missing Cell Values", val: columnStatistics.nullCount },
                          ].map((stat, sIdx) => (
                            <div key={sIdx} className="p-2.5 px-3 flex items-center justify-between hover:bg-slate-50/40 dark:hover:bg-slate-950/10">
                              <span className="text-slate-455">{stat.label}</span>
                              <span className="font-bold font-mono text-slate-805 dark:text-slate-100">
                                {stat.val.toLocaleString()}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div className="p-3 bg-blue-50/15 dark:bg-blue-955/10 border border-blue-100/40 dark:border-blue-900/10 rounded-xl text-center space-y-0.5">
                        <span className="text-[9px] uppercase font-bold text-blue-500 tracking-wider">Mode / Top Value</span>
                        <div className="text-base font-black text-blue-600 dark:text-blue-400 truncate max-w-full px-2" title={columnStatistics.topValue}>
                          "{columnStatistics.topValue}"
                        </div>
                        <span className="text-[9px] text-slate-400 block">
                          Appears {columnStatistics.topValueCount} times ({columnStatistics.topValuePercent}%)
                        </span>
                      </div>

                      <div className="space-y-2">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">Frequency Breakdowns:</span>
                        <div className="border border-slate-100 dark:border-slate-850 rounded-xl divide-y divide-slate-100 dark:divide-slate-850 text-xs">
                          {columnStatistics.distribution.map((distItem, dIdx) => (
                            <div key={dIdx} className="p-2.5 px-3 space-y-1.5 hover:bg-slate-50/40 dark:hover:bg-slate-950/10">
                              <div className="flex justify-between items-center text-xs font-bold text-slate-705 dark:text-slate-350">
                                <span className="truncate max-w-[150px]">"{distItem.value}"</span>
                                <span className="font-mono text-slate-450">{distItem.count} ({distItem.percent}%)</span>
                              </div>
                              <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-955 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-indigo-600 dark:bg-indigo-500 rounded-full" 
                                  style={{ width: `${distItem.percent}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Connected Compass Save integration banner */}
                  <div className="pt-2">
                    <button
                      type="button"
                      disabled={mongoSyncing}
                      onClick={handleSaveToMongo}
                      className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 border transition-all cursor-pointer ${
                        mongoSyncing 
                          ? "bg-slate-50 border-slate-200 text-slate-400" 
                          : "bg-emerald-600 border-emerald-700 text-white hover:bg-emerald-700 hover:scale-[1.01] shadow-xs"
                      }`}
                    >
                      {mongoSyncing ? (
                        <RefreshCw className="w-4 h-4 animate-spin" />
                      ) : (
                        <Database className="w-4 h-4" />
                      )}
                      <span>
                        {mongoSyncing ? "Syncing Compass..." : "Push to MongoDB Compass"}
                      </span>
                    </button>
                    <span className="text-[9px] text-slate-400 mt-1 block text-center italic font-semibold">
                      Will be cataloged instantly within your connected database cluster collection.
                    </span>
                  </div>

                </div>
              ) : (
                <div className="pt-8 text-center text-xs italic font-medium text-slate-400 leading-relaxed">
                  No profiles computed for this dynamic variable column.
                </div>
              )}

            </div>

          </div>

        </div>
      )}

      {/* ERROR / SUCCESS NOTIFIER BOXES */}
      {parseError && (
        <div className="p-3.5 bg-rose-50 dark:bg-rose-955/15 border border-rose-200/50 dark:border-rose-900/30 text-rose-700 dark:text-rose-400 rounded-2xl flex items-start gap-2.5 text-xs font-semibold">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
          <div>{parseError}</div>
        </div>
      )}

      {notification && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-955/15 border border-emerald-200/50 dark:border-emerald-950/30 text-emerald-700 dark:text-emerald-400 rounded-2xl flex items-start gap-2.5 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-500" />
          <div>{notification}</div>
        </div>
      )}

    </div>
  );
}
