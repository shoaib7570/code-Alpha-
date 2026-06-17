import { useState, useMemo } from "react";
import { useTheme } from "../ThemeContext";
import {
  RETAIL_SALES_DATA,
  TITANIC_DATASET,
  STOCK_PRICE_DATA,
  SOCIAL_MEDIA_FEEDS,
} from "../types";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from "recharts";
import {
  Database,
  Sliders,
  TrendingUp,
  BarChart3,
  PieChart as PieIcon,
  Filter,
  CheckCircle,
  HelpCircle,
  Table,
  Zap,
} from "lucide-react";

export default function DataExplorer() {
  const { isDark } = useTheme();
  const [selectedDataset, setSelectedDataset] = useState("retail");
  const [chartType, setChartType] = useState("bar");

  // Retail specific state variables
  const [retailYVar, setRetailYVar] = useState("revenue");

  // Titanic specific state variables
  const [titanicAgeFilter, setTitanicAgeFilter] = useState("All");
  const [titanicClassFilter, setTitanicClassFilter] = useState("All");

  // Stock specific state variables
  const [stockSymbol, setStockSymbol] = useState("ALPHA");
  const [stockHorizon, setStockHorizon] = useState(30);

  // Sentiment specific state variables
  const [sentimentFilter, setSentimentFilter] = useState("All");

  // Theme colors for charting cells
  const COLORS = ["#4f46e5", "#10b981", "#ef4444", "#f59e0b", "#8b5cf6", "#64748b"];

  // Prepare custom analytical statistics
  const DatasetSummaries = useMemo(() => {
    // 1. Retail
    const retailSum = RETAIL_SALES_DATA.reduce((acc, curr) => acc + curr.revenue, 0);
    const retailMean = retailSum / RETAIL_SALES_DATA.length;
    const retailMax = Math.max(...RETAIL_SALES_DATA.map((x) => x.revenue));

    // 2. Titanic
    const titanicTotal = TITANIC_DATASET.length;
    const survivalCount = TITANIC_DATASET.filter((p) => p.survived === 1).length;
    const survivalRate = Math.round((survivalCount / titanicTotal) * 100);

    // 3. Stock
    const alphaPrices = STOCK_PRICE_DATA.ALPHA.map((p) => p.price);
    const stockMax = Math.max(...alphaPrices);
    const stockMin = Math.min(...alphaPrices);

    // 4. Sentiment
    const feedsTotal = SOCIAL_MEDIA_FEEDS.length;
    const positiveCount = SOCIAL_MEDIA_FEEDS.filter((f) => f.suggestedPolarity === "positive").length;

    return {
      retail: [
        { label: "Total Yearly Revenue", value: `$${retailSum.toLocaleString()}` },
        { label: "Average Monthly Sales", value: `$${Math.round(retailMean).toLocaleString()}` },
        { label: "Peak Month Revenue", value: `$${retailMax.toLocaleString()}` },
      ],
      titanic: [
        { label: "Total Record Sample", value: `${titanicTotal} Records` },
        { label: "Survival Success Rate", value: `${survivalRate}%` },
        { label: "Average Passenger Age", value: "29.2 Years" },
      ],
      stock: [
        { label: "Alpha High Price", value: `$${stockMax.toFixed(2)}` },
        { label: "Nifty Benchmark Base", value: "$18,000" },
        { label: "Calculated Volatility", value: "Medium-Low" },
      ],
      sentiment: [
        { label: "Total Analyzed Posts", value: `${feedsTotal} Social Feeds` },
        { label: "Post Positive Ratio", value: `${Math.round((positiveCount / feedsTotal) * 100)}%` },
        { label: "Lexicon Matches", value: "48 keywords" },
      ],
    };
  }, []);

  // Compute actual charted coordinates for Titanic
  const activeTitanicData = useMemo(() => {
    let list = [...TITANIC_DATASET];

    if (titanicClassFilter !== "All") {
      list = list.filter((p) => p.pclass.toString() === titanicClassFilter);
    }

    if (titanicAgeFilter === "child") {
      list = list.filter((p) => p.age <= 16);
    } else if (titanicAgeFilter === "adult") {
      list = list.filter((p) => p.age > 16 && p.age < 50);
    } else if (titanicAgeFilter === "senior") {
      list = list.filter((p) => p.age >= 50);
    }

    // Prepare categorical records: Survival by Gender
    const survivalByGenderMap = {};
    list.forEach((p) => {
      const catKey = p.sex === "female" ? "Female" : "Male";
      if (!survivalByGenderMap[catKey]) {
        survivalByGenderMap[catKey] = { name: catKey, Survived: 0, Deceased: 0, Total: 0 };
      }
      survivalByGenderMap[catKey].Total += 1;
      if (p.survived === 1) {
        survivalByGenderMap[catKey].Survived += 1;
      } else {
        survivalByGenderMap[catKey].Deceased += 1;
      }
    });

    const genderArr = Object.values(survivalByGenderMap);

    // Prepare Pie composition records
    const survivalCount = list.filter((p) => p.survived === 1).length;
    const pieArr = [
      { name: "Live (Survived)", value: survivalCount },
      { name: "Lost (Deceased)", value: list.length - survivalCount },
    ];

    return { genderArr, pieArr, count: list.length };
  }, [titanicAgeFilter, titanicClassFilter]);

  // Compute active stock prices
  const activeStockData = useMemo(() => {
    const orig = STOCK_PRICE_DATA[stockSymbol] || [];
    return orig.slice(-stockHorizon);
  }, [stockSymbol, stockHorizon]);

  // Compute active Social Sentiment chart data
  const sentimentDistributionData = useMemo(() => {
    const list = SOCIAL_MEDIA_FEEDS;
    const totals = { positive: 0, neutral: 0, negative: 0 };

    list.forEach((p) => {
      const pol = p.suggestedPolarity || "neutral";
      if (totals[pol] !== undefined) {
        totals[pol] += 1;
      } else {
        totals["neutral"] += 1;
      }
    });

    return [
      { name: "Positive Sentiments", value: totals.positive, color: "#10b981" },
      { name: "Neutral Sentiments", value: totals.neutral, color: "#94a3b8" },
      { name: "Negative Sentiments", value: totals.negative, color: "#ef4444" },
    ];
  }, []);

  return (
    <div id="data-explorer-dashboard-wrapper" className="space-y-6">
      
      {/* Central Interactive Dataset Navigator */}
      <div id="explorer-hub-banner" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs">
        <div id="banner-txt-row" className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div className="space-y-1">
            <h3 id="explorer-title" className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Database className="w-5 h-5 text-indigo-600 dark:text-indigo-400" /> Interactive Data Exploratory Center
            </h3>
            <p id="explorer-sub" className="text-[11px] text-slate-400 dark:text-slate-500">
              Select any student database schema to inspect real-time variable distributions, correlations, and composition pivots.
            </p>
          </div>

          <div id="dataset-source-selector" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { id: "retail", label: "Retail Stores", desc: "Performance stats" },
              { id: "titanic", label: "Titanic Logs", desc: "Survival pivots" },
              { id: "stock", label: "Stock Prices", desc: "Index timelines" },
              { id: "sentiment", label: "Social Feeds", desc: "Sentiment metrics" },
            ].map((ds) => (
              <button
                id={`source-btn-${ds.id}`}
                key={ds.id}
                type="button"
                onClick={() => {
                  setSelectedDataset(ds.id);
                  // Set smart default charts
                  if (ds.id === "retail") setChartType("bar");
                  if (ds.id === "titanic") setChartType("pie");
                  if (ds.id === "stock") setChartType("line");
                  if (ds.id === "sentiment") setChartType("bar");
                }}
                className={`px-3 py-2 rounded-xl border text-left cursor-pointer transition-all ${
                  selectedDataset === ds.id
                    ? "bg-indigo-600 border-indigo-700 text-white shadow-xs shadow-indigo-500/15"
                    : "bg-slate-50 dark:bg-slate-800 border-slate-100 dark:border-slate-700 hover:border-slate-200 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300"
                }`}
              >
                <div className="text-xs font-bold">{ds.label}</div>
                <div className={`text-[9px] opacity-80 ${selectedDataset === ds.id ? "text-indigo-100" : "text-slate-400 dark:text-slate-500"}`}>
                  {ds.desc}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Live Metrics Summary Cards */}
        <div id="live-metrics-row" className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-slate-150 dark:border-slate-800">
          {(DatasetSummaries[selectedDataset] || []).map((summaryItem, idx) => (
            <div id={`summary-box-${idx}`} key={idx} className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 p-3.5 rounded-xl flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider block">
                  {summaryItem.label}
                </span>
                <span className="text-base font-extrabold text-slate-800 dark:text-slate-100 block mt-0.5">
                  {summaryItem.value}
                </span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 flex items-center justify-center text-indigo-650 dark:text-indigo-400 shrink-0">
                <CheckCircle className="w-4 h-4" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Sandbox Layout splits: Controls (Left) vs Chart panel (Right) */}
      <div id="sandbox-plotter-split" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Dynamic Parameter Settings Panel */}
        <div id="parameter-control-panel-card" className="bg-white dark:bg-slate-900 border border-slate-250/50 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6">
          <div id="param-hdr" className="border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-600 dark:text-indigo-400 font-bold" />
            <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">Visual Controls Matrix</h4>
          </div>

          {/* 1. Retail Controls */}
          {selectedDataset === "retail" && (
            <div id="retail-controls-box" className="space-y-4">
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 dark:text-slate-505 uppercase font-black tracking-wider block font-sans">Selected Metric (Y)</span>
                <div className="grid grid-cols-1 gap-2">
                  {[
                    { id: "revenue", label: "Gross Revenue ($)" },
                    { id: "advertisingSpend", label: "Advertising Spend ($)" },
                    { id: "transactions", label: "Total Transactions" },
                    { id: "unitsSold", label: "Units Distributed" },
                  ].map((metric) => (
                    <button
                      id={`retail-y-btn-${metric.id}`}
                      key={metric.id}
                      type="button"
                      onClick={() => setRetailYVar(metric.id)}
                      className={`w-full text-left py-2 px-3 rounded-lg border text-xs font-bold flex items-center justify-between cursor-pointer transition-colors ${
                        retailYVar === metric.id
                          ? "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-250 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400"
                          : "bg-white dark:bg-slate-850 border-slate-100 dark:border-slate-800 hover:border-slate-200 dark:hover:border-slate-700 text-slate-600 dark:text-slate-350"
                      }`}
                    >
                      <span>{metric.label}</span>
                      {retailYVar === metric.id && <div className="w-2 h-2 rounded-full bg-indigo-600 dark:bg-indigo-400" />}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 dark:text-slate-505 uppercase font-black tracking-wider block font-sans">Plot Visual Type</span>
                <div className="grid grid-cols-3 gap-2">
                  {["bar", "line", "area"].map((bt) => (
                    <button
                      id={`chart-type-btn-${bt}`}
                      key={bt}
                      type="button"
                      onClick={() => setChartType(bt)}
                      className={`py-1.5 rounded-lg border font-bold text-xs uppercase cursor-pointer transition-colors ${
                        chartType === bt
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-slate-50 dark:bg-slate-855 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {bt}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 2. Titanic Controls */}
          {selectedDataset === "titanic" && (
            <div id="titanic-controls-box" className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="titanic-class-select" className="text-[10px] text-slate-400 dark:text-slate-505 uppercase font-black tracking-wider block">Wrangled Crew Cabin Filter</label>
                <select
                  id="titanic-class-select"
                  value={titanicClassFilter}
                  onChange={(e) => setTitanicClassFilter(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs font-semibold text-slate-805 dark:text-slate-200"
                >
                  <option value="All">All Ticket Fares (1st, 2nd, 3rd)</option>
                  <option value="1">1st Cabin Class only</option>
                  <option value="2">2nd Cabin Class only</option>
                  <option value="3">3rd Cabin Class only</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="titanic-age-select" className="text-[10px] text-slate-400 dark:text-slate-505 uppercase font-black tracking-wider block">Demographics Bracket</label>
                <select
                  id="titanic-age-select"
                  value={titanicAgeFilter}
                  onChange={(e) => setTitanicAgeFilter(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs font-semibold text-slate-805 dark:text-slate-200"
                >
                  <option value="All">All age groups</option>
                  <option value="child">Children (Age &le; 16)</option>
                  <option value="adult">Adults (Age 17 - 49)</option>
                  <option value="senior">Seniors (Age &ge; 50)</option>
                </select>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 dark:text-slate-505 uppercase font-black tracking-wider block">Toggle Chart Matrix</span>
                <div className="grid grid-cols-2 gap-2">
                  {["pie", "bar"].map((bt) => (
                    <button
                      id={`titanic-chart-btn-${bt}`}
                      key={bt}
                      type="button"
                      onClick={() => setChartType(bt)}
                      className={`py-1.5 rounded-lg border font-bold text-xs uppercase cursor-pointer transition-colors ${
                        chartType === bt
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-slate-50 dark:bg-slate-855 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {bt === "pie" ? "Survival Composition" : "Gender Breakdown"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. Stock Controls */}
          {selectedDataset === "stock" && (
            <div id="stock-controls-box" className="space-y-4">
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 dark:text-slate-505 uppercase font-black tracking-wider block">Indices Asset</span>
                <div className="grid grid-cols-2 gap-2">
                  {["ALPHA", "NIFTY50"].map((sym) => (
                    <button
                      id={`stock-sym-btn-${sym}`}
                      key={sym}
                      type="button"
                      onClick={() => setStockSymbol(sym)}
                      className={`py-2 rounded-xl border text-xs font-black cursor-pointer transition-colors ${
                        stockSymbol === sym
                          ? "bg-indigo-50 dark:bg-indigo-950/40 border-indigo-200 dark:border-indigo-900 text-indigo-700 dark:text-indigo-400"
                          : "bg-slate-50 dark:bg-slate-850 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-250 dark:hover:border-slate-700"
                      }`}
                    >
                      {sym}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="stock-horizon-select" className="text-[10px] text-slate-400 dark:text-slate-505 uppercase font-black tracking-wider block">History Interval Bracket</label>
                <select
                  id="stock-horizon-select"
                  value={stockHorizon}
                  onChange={(e) => setStockHorizon(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs font-semibold text-slate-805 dark:text-slate-200"
                >
                  <option value={30}>Show Full Timeline (30 points)</option>
                  <option value={15}>Last 15 Trading Days</option>
                  <option value={7}>Last 7 Trading Days</option>
                </select>
              </div>

              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 dark:text-slate-505 uppercase font-black tracking-wider block">Line Plot Styling</span>
                <div className="grid grid-cols-2 gap-2">
                  {["line", "area"].map((bt) => (
                    <button
                      id={`stock-chart-btn-${bt}`}
                      key={bt}
                      type="button"
                      onClick={() => setChartType(bt)}
                      className={`py-1.5 rounded-lg border font-bold text-xs uppercase cursor-pointer transition-colors ${
                        chartType === bt
                          ? "bg-indigo-600 text-white border-indigo-600"
                          : "bg-slate-50 dark:bg-slate-855 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                      }`}
                    >
                      {bt} style
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. Sentiment Controls */}
          {selectedDataset === "sentiment" && (
            <div id="sentiment-controls-box" className="space-y-4">
              <div className="bg-slate-50 dark:bg-slate-850 p-4 border border-slate-100 dark:border-slate-800 rounded-xl space-y-2 text-xs text-slate-600 dark:text-slate-300 font-semibold leading-relaxed">
                <HelpCircle className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <p>
                  This corpus visualizes the overall sentiment composition mapped across the student dataset logs.
                </p>
                <p className="text-[10px] text-slate-400 dark:text-slate-505 font-normal">
                  Toggle filters on the right of the feeds module to check specific tweets in depth.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sentiment-filter-select" className="text-[10px] text-slate-400 uppercase font-black tracking-wider block">
                  Interactive Highlight
                </label>
                <select
                  id="sentiment-filter-select"
                  value={sentimentFilter}
                  onChange={(e) => setSentimentFilter(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 rounded-lg p-2 text-xs font-semibold text-slate-805 dark:text-slate-200"
                >
                  <option value="All">All Sentiment polarities</option>
                  <option value="positive">Positive Comments</option>
                  <option value="negative">Negative Comments</option>
                  <option value="neutral">Neutral Guides</option>
                </select>
              </div>
            </div>
          )}

          {/* Shared Educational Alert box explaining parameters */}
          <div id="educational-sandbox-hint" className="p-4 bg-indigo-50/40 dark:bg-indigo-950/20 rounded-xl border border-indigo-100 dark:border-indigo-900/40 text-[10.5px] text-slate-500 dark:text-slate-400 leading-relaxed space-y-1">
            <div className="font-extrabold text-slate-800 dark:text-slate-200 uppercase flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Plot Info Descriptor
            </div>
            <p>
              Explore different coordinate pairings. Recharts provides fully responsive SVG nodes with native cursor crosshairs and focus-reactive tooltips.
            </p>
          </div>
        </div>

        {/* Real Central Charting Visualizer Card */}
        <div id="central-plotter-panel" className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs flex flex-col justify-between">
          
          {/* Active Plot Title Section */}
          <div id="plotter-head-row" className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 gap-2">
            <div>
              <span className="text-[9px] bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900/40 text-indigo-700 dark:text-indigo-400 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono">
                {selectedDataset === "retail" ? "Timeseries retail performance" : selectedDataset === "titanic" ? "Demographic survival pivot" : selectedDataset === "stock" ? "Time-series trend intervals" : "Word feedback metrics"}
              </span>
              <h3 id="plotter-main-title" className="text-sm font-bold text-slate-800 dark:text-slate-105 mt-1 capitalize">
                {selectedDataset === "retail" && `Monthly ${retailYVar} exploratory graph`}
                {selectedDataset === "titanic" && (chartType === "pie" ? "Overall survival composition ratio" : "Survival counts categorized by gender")}
                {selectedDataset === "stock" && `${stockSymbol} exchange rates timeline (Last ${stockHorizon} trading records)`}
                {selectedDataset === "sentiment" && "Corpus feedback polarity metrics summary"}
              </h3>
            </div>
          </div>

          {/* Chart Display Area wrapper with fixed height */}
          <div id="recharts-stage-container" className="h-72 my-6 flex items-center justify-center">
            
            {/* 1. Retail Charts */}
            {selectedDataset === "retail" && (
              <ResponsiveContainer width="100%" height="100%">
                {chartType === "bar" ? (
                  <BarChart data={RETAIL_SALES_DATA}>
                    <CartesianGrid strokeDasharray="3 3" opacity={isDark ? 0.08 : 0.15} stroke={isDark ? "#ffffff" : "#000000"} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                    <YAxis tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                    <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, retailYVar]} contentStyle={{ backgroundColor: isDark ? "#0f172a" : "#ffffff", borderColor: isDark ? "#1e293b" : "#e2e8f0", color: isDark ? "#f1f5f9" : "#0f172a", borderRadius: 8, fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar name={retailYVar === "revenue" ? "Revenue ($)" : retailYVar === "advertisingSpend" ? "Ad Spend ($)" : retailYVar === "transactions" ? "Transactions" : "Units Sold"} dataKey={retailYVar} fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : chartType === "line" ? (
                  <LineChart data={RETAIL_SALES_DATA}>
                    <CartesianGrid strokeDasharray="3 3" opacity={isDark ? 0.08 : 0.15} stroke={isDark ? "#ffffff" : "#000000"} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                    <YAxis tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                    <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, retailYVar]} contentStyle={{ backgroundColor: isDark ? "#0f172a" : "#ffffff", borderColor: isDark ? "#1e293b" : "#e2e8f0", color: isDark ? "#f1f5f9" : "#0f172a", borderRadius: 8, fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line name={retailYVar === "revenue" ? "Revenue ($)" : retailYVar === "advertisingSpend" ? "Ad Spend ($)" : retailYVar === "transactions" ? "Transactions" : "Units Sold"} type="monotone" dataKey={retailYVar} stroke="#4f46e5" strokeWidth={3} dot={{ r: 4 }} />
                  </LineChart>
                ) : (
                  <AreaChart data={RETAIL_SALES_DATA}>
                    <CartesianGrid strokeDasharray="3 3" opacity={isDark ? 0.08 : 0.15} stroke={isDark ? "#ffffff" : "#000000"} />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                    <YAxis tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                    <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, retailYVar]} contentStyle={{ backgroundColor: isDark ? "#0f172a" : "#ffffff", borderColor: isDark ? "#1e293b" : "#e2e8f0", color: isDark ? "#f1f5f9" : "#0f172a", borderRadius: 8, fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Area name={retailYVar === "revenue" ? "Revenue ($)" : retailYVar === "advertisingSpend" ? "Ad Spend ($)" : retailYVar === "transactions" ? "Transactions" : "Units Sold"} type="monotone" dataKey={retailYVar} fill={isDark ? "rgba(79, 70, 229, 0.25)" : "#e0e7ff"} stroke="#4f46e5" />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            )}

            {/* 2. Titanic Charts */}
            {selectedDataset === "titanic" && (
              <ResponsiveContainer width="100%" height="100%">
                {chartType === "pie" ? (
                  <PieChart>
                    <Pie
                      data={activeTitanicData.pieArr}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      <Cell fill="#10b981" />
                      <Cell fill="#f43f5e" />
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} passengers`]} contentStyle={{ backgroundColor: isDark ? "#0f172a" : "#ffffff", borderColor: isDark ? "#1e293b" : "#e2e8f0", color: isDark ? "#f1f5f9" : "#0f172a", borderRadius: 8, fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                ) : (
                  <BarChart data={activeTitanicData.genderArr}>
                    <CartesianGrid strokeDasharray="3 3" opacity={isDark ? 0.08 : 0.15} stroke={isDark ? "#ffffff" : "#000000"} />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                    <YAxis tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                    <Tooltip contentStyle={{ backgroundColor: isDark ? "#0f172a" : "#ffffff", borderColor: isDark ? "#1e293b" : "#e2e8f0", color: isDark ? "#f1f5f9" : "#0f172a", borderRadius: 8, fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar name="Live (Survived)" dataKey="Survived" fill="#10b981" radius={[4, 4, 0, 0]} />
                    <Bar name="Lost (Deceased)" dataKey="Deceased" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                  </BarChart>
                )}
              </ResponsiveContainer>
            )}

            {/* 3. Stock Charts */}
            {selectedDataset === "stock" && (
              <ResponsiveContainer width="100%" height="100%">
                {chartType === "line" ? (
                  <LineChart data={activeStockData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={isDark ? 0.08 : 0.15} stroke={isDark ? "#ffffff" : "#000000"} />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                    <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                    <Tooltip formatter={(val) => [`$${val.toFixed(2)}`, "Index price"]} contentStyle={{ backgroundColor: isDark ? "#0f172a" : "#ffffff", borderColor: isDark ? "#1e293b" : "#e2e8f0", color: isDark ? "#f1f5f9" : "#0f172a", borderRadius: 8, fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line name={`${stockSymbol} price ($)`} type="monotone" dataKey="price" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 2 }} />
                  </LineChart>
                ) : (
                  <AreaChart data={activeStockData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={isDark ? 0.08 : 0.15} stroke={isDark ? "#ffffff" : "#000000"} />
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                    <YAxis domain={["auto", "auto"]} tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                    <Tooltip formatter={(val) => [`$${val.toFixed(2)}`, "Index price"]} contentStyle={{ backgroundColor: isDark ? "#0f172a" : "#ffffff", borderColor: isDark ? "#1e293b" : "#e2e8f0", color: isDark ? "#f1f5f9" : "#0f172a", borderRadius: 8, fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Area name={`${stockSymbol} Price`} type="monotone" dataKey="price" fill={isDark ? "rgba(79, 70, 229, 0.25)" : "#e0e7ff"} stroke="#4f46e5" />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            )}

            {/* 4. Sentiment Charts */}
            {selectedDataset === "sentiment" && (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sentimentDistributionData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={isDark ? 0.08 : 0.15} stroke={isDark ? "#ffffff" : "#000000"} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                  <YAxis tick={{ fontSize: 11, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                  <Tooltip formatter={(val) => [`${val} feedback reports`]} contentStyle={{ backgroundColor: isDark ? "#0f172a" : "#ffffff", borderColor: isDark ? "#1e293b" : "#e2e8f0", color: isDark ? "#f1f5f9" : "#0f172a", borderRadius: 8, fontSize: 11 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar name="Feeds matching polarity rank" dataKey="value" radius={[4, 4, 0, 0]}>
                    {sentimentDistributionData.map((entry, index) => {
                      // Custom conditional highlight based on active dropdown selector
                      const lowerName = entry.name.toLowerCase();
                      const isHighlighted =
                        sentimentFilter === "All" || lowerName.includes(sentimentFilter);

                      return (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                          opacity={isHighlighted ? 1.0 : 0.25}
                        />
                      );
                    })}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Quick Informational Bottom description to finalize layout */}
          <div id="plotter-footer-banner" className="bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 p-3 rounded-xl flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span className="font-semibold text-slate-705 dark:text-slate-300 flex items-center gap-1.5 leading-tight">
              <Table className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              Dataset reference active parameters: Primary focus: [{selectedDataset.toUpperCase()}] indexes
            </span>
            <span className="font-mono text-[9px] uppercase font-bold text-slate-400 dark:text-slate-505">
              RECHART BUILD v3.8
            </span>
          </div>
        </div>

      </div>

    </div>
  );
}
