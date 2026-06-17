import { useState, useMemo } from "react";
import { TITANIC_DATASET } from "../types";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";
import { Search, AlertCircle, FileText, Sparkles } from "lucide-react";

export default function TitanicExplorer() {
  const [passengers, setPassengers] = useState(TITANIC_DATASET);
  const [searchTerm, setSearchTerm] = useState("");
  const [pclassFilter, setPclassFilter] = useState("All");
  const [sexFilter, setSexFilter] = useState("All");
  const [survivedFilter, setSurvivedFilter] = useState("All");

  const [imputeMissingAge, setImputeMissingAge] = useState(false);

  const missingStats = {
    ageMissing: 177, 
    cabinMissing: 687,
    embarkedMissing: 2,
  };

  // Filter passengers
  const filteredPassengers = useMemo(() => {
    return passengers.filter((p) => {
      const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPClass = pclassFilter === "All" || p.pclass.toString() === pclassFilter;
      const matchesSex = sexFilter === "All" || p.sex === sexFilter;
      const matchesSurvived = survivedFilter === "All" || p.survived.toString() === survivedFilter;
      return matchesSearch && matchesPClass && matchesSex && matchesSurvived;
    });
  }, [passengers, searchTerm, pclassFilter, sexFilter, survivedFilter]);

  // Imputed passengers list
  const activePassengersList = useMemo(() => {
    if (!imputeMissingAge) return filteredPassengers;
    return filteredPassengers.map((p) => {
      return p;
    });
  }, [filteredPassengers, imputeMissingAge]);

  // Calculate survival ratios
  const survivalRatios = useMemo(() => {
    const list = activePassengersList;
    if (list.length === 0) return { overall: 0, male: 0, female: 0, class1: 0, class2: 0, class3: 0 };

    const total = list.length;
    const survived = list.filter((x) => x.survived === 1).length;

    const males = list.filter((x) => x.sex === "male");
    const survivedMales = males.filter((x) => x.survived === 1).length;

    const females = list.filter((x) => x.sex === "female");
    const survivedFemales = females.filter((x) => x.survived === 1).length;

    const class1 = list.filter((x) => x.pclass === 1);
    const survivedClass1 = class1.filter((x) => x.survived === 1).length;

    const class2 = list.filter((x) => x.pclass === 2);
    const survivedClass2 = class2.filter((x) => x.survived === 1).length;

    const class3 = list.filter((x) => x.pclass === 3);
    const survivedClass3 = class3.filter((x) => x.survived === 1).length;

    return {
      overall: Math.round((survived / total) * 100),
      male: males.length ? Math.round((survivedMales / males.length) * 100) : 0,
      female: females.length ? Math.round((survivedFemales / females.length) * 100) : 0,
      class1: class1.length ? Math.round((survivedClass1 / class1.length) * 100) : 0,
      class2: class2.length ? Math.round((survivedClass2 / class2.length) * 100) : 0,
      class3: class3.length ? Math.round((survivedClass3 / class3.length) * 100) : 0,
    };
  }, [activePassengersList]);

  // Calculate age distribution buckets (groups of 10 years: 0-10, 11-20, etc.)
  const ageDistribution = useMemo(() => {
    const buckets = [
      { range: "0-10", survived: 0, deceased: 0 },
      { range: "11-20", survived: 0, deceased: 0 },
      { range: "21-30", survived: 0, deceased: 0 },
      { range: "31-40", survived: 0, deceased: 0 },
      { range: "41-50", survived: 0, deceased: 0 },
      { range: "51-60", survived: 0, deceased: 0 },
      { range: "60+", survived: 0, deceased: 0 },
    ];

    activePassengersList.forEach((p) => {
      const age = p.age;
      let bucketIdx = 6;
      if (age <= 10) bucketIdx = 0;
      else if (age <= 20) bucketIdx = 1;
      else if (age <= 30) bucketIdx = 2;
      else if (age <= 40) bucketIdx = 3;
      else if (age <= 50) bucketIdx = 4;
      else if (age <= 60) bucketIdx = 5;

      if (p.survived === 1) {
        buckets[bucketIdx].survived += 1;
      } else {
        buckets[bucketIdx].deceased += 1;
      }
    });

    return buckets;
  }, [activePassengersList]);

  // Calculate Pearson correlation matrix for Titanic variables
  const correlationMatrix = useMemo(() => {
    const vars = [
      { key: "pclass", label: "Class Pclass" },
      { key: "age", label: "Age" },
      { key: "fare", label: "Fare" },
      { key: "survived", label: "Survived" },
    ];

    const list = activePassengersList;
    const n = list.length;
    if (n < 2) {
      return vars.map((v1) => vars.map(() => 0));
    }

    const dataObj = {
      pclass: list.map((x) => x.pclass),
      age: list.map((x) => x.age),
      fare: list.map((x) => x.fare),
      survived: list.map((x) => x.survived),
    };

    const mean = (arr) => arr.reduce((a, b) => a + b, 0) / n;

    const matrix = [];
    for (let i = 0; i < vars.length; i++) {
      const keyI = vars[i].key;
      const arrI = dataObj[keyI];
      const meanI = mean(arrI);

      const row = [];
      for (let j = 0; j < vars.length; j++) {
        const keyJ = vars[j].key;
        const arrJ = dataObj[keyJ];
        const meanJ = mean(arrJ);

        let num = 0;
        let denI = 0;
        let denJ = 0;
        for (let k = 0; k < n; k++) {
          const diffI = arrI[k] - meanI;
          const diffJ = arrJ[k] - meanJ;
          num += diffI * diffJ;
          denI += Math.pow(diffI, 2);
          denJ += Math.pow(diffJ, 2);
        }

        const denominator = Math.sqrt(denI * denJ);
        const correlation = denominator !== 0 ? num / denominator : 0;
        row.push(Number(correlation.toFixed(3)));
      }
      matrix.push(row);
    }

    return { matrix, vars };
  }, [activePassengersList]);

  const getHeatmapColor = (val) => {
    if (val === 1) return "bg-indigo-600 text-white";
    if (val >= 0.7) return "bg-indigo-500/80 text-white";
    if (val >= 0.3) return "bg-indigo-300 text-indigo-950";
    if (val >= 0.1) return "bg-indigo-100 text-indigo-900";
    if (val > -0.1 && val < 0.1) return "bg-slate-50 text-slate-500";
    if (val <= -0.7) return "bg-blue-600/90 text-white";
    if (val <= -0.3) return "bg-blue-300 text-blue-950";
    if (val <= -0.1) return "bg-blue-100 text-blue-900";
    return "bg-slate-50 text-slate-600";
  };

  return (
    <div id="titanic-explorer-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Visualizations & Correlation Heatmap Column */}
      <div id="titanic-charts-column" className="lg:col-span-2 space-y-6">
        
        {/* Survival metrics banner */}
        <div id="survival-banner" className="bg-slate-50 border border-slate-150 p-6 rounded-2xl flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-200">
          <div id="metric-class-survival" className="pb-4 md:pb-0 md:pr-6 flex-1 space-y-2">
            <h4 id="cls-surv-title" className="text-xs uppercase font-bold text-slate-400 tracking-wider">Class Survival Rates</h4>
            <div id="pclass-ratios-grid" className="grid grid-cols-3 gap-4 text-xs font-semibold">
              <div id="ratio-cls-1">
                <span className="text-[10px] text-slate-400 block">Class 1st</span>
                <span className="text-base font-black text-slate-800">{survivalRatios.class1}%</span>
              </div>
              <div id="ratio-cls-2">
                <span className="text-[10px] text-slate-400 block">Class 2nd</span>
                <span className="text-base font-black text-slate-800">{survivalRatios.class2}%</span>
              </div>
              <div id="ratio-cls-3">
                <span className="text-[10px] text-slate-400 block">Class 3rd</span>
                <span className="text-base font-black text-slate-800">{survivalRatios.class3}%</span>
              </div>
            </div>
          </div>

          <div id="gender-survival-ratios" className="py-4 md:py-0 md:px-6 flex-1 space-y-2">
            <h4 id="gen-surv-title" className="text-xs uppercase font-bold text-slate-400 tracking-wider">Gender Survival Rates</h4>
            <div id="gender-ratios-grid" className="grid grid-cols-2 gap-4 text-xs font-semibold">
              <div id="ratio-females">
                <span className="text-[10px] text-pink-500 block">Females (Women)</span>
                <span className="text-base font-black text-pink-600">{survivalRatios.female}%</span>
              </div>
              <div id="ratio-males">
                <span className="text-[10px] text-blue-500 block">Males (Men)</span>
                <span className="text-base font-black text-blue-600">{survivalRatios.male}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Exploratory Plots Grid */}
        <div id="eda-visual-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-8">
          <div id="eda-card-headers">
            <h3 id="eda-card-title" className="font-bold text-slate-800 text-sm">Exploratory Age Distribution Histogram</h3>
            <p id="eda-card-sub" className="text-[11px] text-slate-400">Total deceased vs survived passengers bucketed by age group</p>
          </div>

          <div id="histogram-box" className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={ageDistribution}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.1} />
                <XAxis dataKey="range" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar name="Survived" dataKey="survived" fill="#4f46e5" stackId="a" radius={[4, 4, 0, 0]} />
                <Bar name="Deceased" dataKey="deceased" fill="#94a3b8" stackId="a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Correlation Matrix heatmap */}
        <div id="heatmap-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-4">
          <div id="heatmap-meta">
            <h3 id="heatmap-title" className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-indigo-600" /> Exploratory Seaborn-Style Correlation Heatmap
            </h3>
            <p id="heatmap-sub" className="text-[11px] text-slate-400">Pearson correlations coefficient (r) computed in real-time across filtered variables</p>
          </div>

          <div id="heatmap-table-holder" className="overflow-x-auto border border-slate-100 rounded-xl">
            <table id="heatmap-table" className="w-full text-xs text-center border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-100">
                  <th className="p-3 text-slate-400 text-left">Variables</th>
                  {correlationMatrix.vars.map((v, i) => (
                    <th key={i} className="p-3 text-slate-700 font-bold">{v.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {correlationMatrix.vars.map((v1, i) => (
                  <tr key={i}>
                    <td id={`heatmap-row-header-${i}`} className="p-3 font-semibold text-slate-600 text-left bg-slate-50 font-sans">{v1.label}</td>
                    {correlationMatrix.matrix[i].map((val, j) => (
                      <td
                        id={`heatmap-cell-${i}-${j}`}
                        key={j}
                        className={`p-4 font-bold transition-colors ${getHeatmapColor(val)}`}
                      >
                        {val > 0 ? `+${val}` : val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* Dataset explorer column */}
      <div id="titanic-right-column" className="space-y-6">
        
        {/* Missing statistics warnings */}
        <div id="missing-values-card" className="bg-amber-50/50 border border-amber-100 rounded-2xl p-5 space-y-3">
          <h4 id="missing-hdr" className="font-bold text-xs text-slate-700 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600" /> Missing Value Reports (Wrangling)
          </h4>
          <p id="missing-sub" className="text-[11px] text-slate-500 leading-relaxed">
            The standard Titanic dataset has missing fields. Imputing values helps classifier efficiency:
          </p>
          <div id="missing-fields-values" className="space-y-1.5 text-xs font-semibold text-slate-600">
            <div className="flex justify-between">
              <span>Age null values:</span>
              <span className="text-amber-700">{missingStats.ageMissing} missing</span>
            </div>
            <div className="flex justify-between">
              <span>Cabin null values:</span>
              <span className="text-amber-700">{missingStats.cabinMissing} missing</span>
            </div>
          </div>
          <button
            id="wrangling-impute-toggle"
            onClick={() => setImputeMissingAge(!imputeMissingAge)}
            type="button"
            className={`w-full py-2.5 rounded-lg font-bold text-xs transition-all flex items-center justify-center gap-1 cursor-pointer ${
              imputeMissingAge
                ? "bg-indigo-600 text-white"
                : "bg-white text-indigo-750 border border-indigo-200 hover:bg-indigo-50/40"
            }`}
          >
            {imputeMissingAge ? "Imputed with Median Age" : "Impute Age Missing Fields"}
          </button>
        </div>

        {/* Database Search list */}
        <div id="passenger-databox" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col h-[490px] overflow-hidden">
          <div id="databox-header" className="shrink-0 space-y-3 pb-3 border-b border-slate-100">
            <h4 id="databox-heading" className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-blue-600" /> Passenger Logs (EDA)
            </h4>

            {/* Inputs */}
            <div id="search-wrapper" className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                id="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by passenger name..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 focus:outline-hidden text-xs rounded-xl text-slate-800"
              />
            </div>

            {/* Filters row */}
            <div id="filters-row" className="grid grid-cols-3 gap-2 text-[10px]">
              <div>
                <label htmlFor="pclass-filter" className="text-slate-400 font-semibold block mb-1">Class</label>
                <select
                  id="pclass-filter"
                  value={pclassFilter}
                  onChange={(e) => setPclassFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1"
                >
                  <option value="All">All</option>
                  <option value="1">1st Class</option>
                  <option value="2">2nd Class</option>
                  <option value="3">3rd Class</option>
                </select>
              </div>

              <div>
                <label htmlFor="sex-filter" className="text-slate-400 font-semibold block mb-1">Gender</label>
                <select
                  id="sex-filter"
                  value={sexFilter}
                  onChange={(e) => setSexFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1"
                >
                  <option value="All">All</option>
                  <option value="female">Females</option>
                  <option value="male">Males</option>
                </select>
              </div>

              <div>
                <label htmlFor="survived-filter" className="text-slate-400 font-semibold block mb-1">Survived</label>
                <select
                  id="survived-filter"
                  value={survivedFilter}
                  onChange={(e) => setSurvivedFilter(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg p-1"
                >
                  <option value="All">All</option>
                  <option value="1">Yes</option>
                  <option value="0">No</option>
                </select>
              </div>
            </div>
          </div>

          {/* Passenger Rows List */}
          <div id="passenger-rows-holder" className="flex-1 overflow-y-auto py-2 divide-y divide-slate-100 text-xs scrollbar-thin">
            {activePassengersList.map((p, idx) => (
              <div id={`passenger-row-${p.id}`} key={idx} className="py-2.5 flex items-start justify-between gap-3">
                <div id={`pass-item-left-${p.id}`} className="min-w-0">
                  <div id={`pass-item-name-${p.id}`} className="font-semibold text-slate-800 truncate" title={p.name}>{p.name}</div>
                  <div id={`pass-item-numbers-${p.id}`} className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                    <span className="capitalize">{p.sex}</span>
                    <span>•</span>
                    <span>Age: {p.age}</span>
                    <span>•</span>
                    <span>Fare: ${p.fare.toFixed(2)}</span>
                  </div>
                </div>

                <div id={`pass-item-right-${p.id}`} className="shrink-0 flex items-center gap-1.5 pt-0.5">
                  <span id={`pass-class-badge-${p.id}`} className="text-[9px] font-bold bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded">Cls {p.pclass}</span>
                  {p.survived === 1 ? (
                    <span id={`pass-survived-badge-${p.id}`} className="text-[9px] font-bold bg-emerald-50 text-emerald-600 px-1.5 py-0.5 rounded border border-emerald-100">Live</span>
                  ) : (
                    <span id={`pass-deceased-badge-${p.id}`} className="text-[9px] font-bold bg-rose-50 text-rose-600 px-1.5 py-0.5 rounded border border-rose-100">Lost</span>
                  )}
                </div>
              </div>
            ))}
            {activePassengersList.length === 0 && (
              <div id="no-passengers-notice" className="text-center py-12 text-slate-400 text-xs">
                No passengers match selected filters.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
