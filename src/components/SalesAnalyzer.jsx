import React, { useState, useMemo } from "react";
import { useTheme } from "../ThemeContext";
import { RETAIL_SALES_DATA } from "../types";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, LineChart, Line } from "recharts";
import { FileSpreadsheet, Plus, Trash2, Sliders, Check } from "lucide-react";

export default function SalesAnalyzer() {
  const { isDark } = useTheme();
  const [salesList, setSalesList] = useState(RETAIL_SALES_DATA);
  const [dataCleanOptions, setDataCleanOptions] = useState({
    removeOutliers: false,
    imputeNulls: false,
    deduplicate: false,
  });

  const [newMonth, setNewMonth] = useState("");
  const [newSpend, setNewSpend] = useState("");
  const [newRevenue, setNewRevenue] = useState("");
  const [newTrans, setNewTrans] = useState("");
  const [newUnits, setNewUnits] = useState("");

  const [editingIndex, setEditingIndex] = useState(null);

  // Apply real-time data cleaning based on state settings
  const cleanedData = useMemo(() => {
    let result = [...salesList];

    // 1. Deduplicate months
    if (dataCleanOptions.deduplicate) {
      const seen = new Set();
      result = result.filter((item) => {
        if (seen.has(item.month)) {
          return false;
        }
        seen.add(item.month);
        return true;
      });
    }

    // 2. Handle / Fill null values
    if (dataCleanOptions.imputeNulls) {
      const validRevenue = result.filter((x) => x.revenue > 0).map((x) => x.revenue);
      const meanRevenue = validRevenue.length ? validRevenue.reduce((a, b) => a + b, 0) / validRevenue.length : 15000;
      
      const validSpend = result.filter((x) => x.advertisingSpend > 0).map((x) => x.advertisingSpend);
      const meanSpend = validSpend.length ? validSpend.reduce((a, b) => a + b, 0) / validSpend.length : 2000;

      result = result.map((item) => ({
        ...item,
        revenue: item.revenue === 0 ? Math.round(meanRevenue) : item.revenue,
        advertisingSpend: item.advertisingSpend === 0 ? Math.round(meanSpend) : item.advertisingSpend,
        transactions: item.transactions === 0 ? Math.round(result.reduce((s,o)=>s+o.transactions,0)/result.length) : item.transactions,
        unitsSold: item.unitsSold === 0 ? Math.round(result.reduce((s,o)=>s+o.unitsSold,0)/result.length) : item.unitsSold,
      }));
    }

    // 3. Remove/Winsorize outliers
    if (dataCleanOptions.removeOutliers) {
      const revenues = result.map((x) => x.revenue);
      const mean = revenues.reduce((a, b) => a + b, 0) / revenues.length;
      const variance = revenues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / revenues.length;
      const sd = Math.sqrt(variance);

      result = result.map((item) => {
        const dev = Math.abs(item.revenue - mean);
        if (dev > 1.8 * sd) {
          const cappedValue = Math.round(item.revenue > mean ? mean + 1.2 * sd : mean - 1.2 * sd);
          return { ...item, revenue: cappedValue, outlier: true };
        }
        return item;
      });
    }

    return result;
  }, [salesList, dataCleanOptions]);

  // Compute actual basic statistics on the active cleaned dataset
  const stats = useMemo(() => {
    const list = cleanedData;
    if (list.length === 0) return { mean: 0, median: 0, mode: 0, sd: 0, sum: 0, max: 0, min: 0 };

    const revenues = list.map((x) => x.revenue).sort((a, b) => a - b);
    const sum = revenues.reduce((a, b) => a + b, 0);
    const mean = sum / list.length;

    // Median
    const mid = Math.floor(revenues.length / 2);
    const median = revenues.length % 2 !== 0 ? revenues[mid] : (revenues[mid - 1] + revenues[mid]) / 2;

    // Mode
    const freq = {};
    let maxFreq = 0;
    let mode = revenues[0];
    revenues.forEach((val) => {
      const rounded = Math.round(val / 1000) * 1000;
      freq[rounded] = (freq[rounded] || 0) + 1;
      if (freq[rounded] > maxFreq) {
        maxFreq = freq[rounded];
        mode = rounded;
      }
    });

    // Standard Deviation
    const sqDiff = revenues.map((v) => Math.pow(v - mean, 2));
    const variance = sqDiff.reduce((a, b) => a + b, 0) / list.length;
    const sd = Math.sqrt(variance);

    const min = revenues[0];
    const max = revenues[revenues.length - 1];

    return { mean, median, mode, sd, sum, min, max };
  }, [cleanedData]);

  const handleAddRow = (e) => {
    e.preventDefault();
    if (!newMonth) return;
    const newItem = {
      month: newMonth,
      advertisingSpend: Number(newSpend) || 0,
      revenue: Number(newRevenue) || 0,
      transactions: Number(newTrans) || 0,
      unitsSold: Number(newUnits) || 0,
    };
    setSalesList([...salesList, newItem]);
    setNewMonth("");
    setNewSpend("");
    setNewRevenue("");
    setNewTrans("");
    setNewUnits("");
  };

  const handleDeleteRow = (idx) => {
    setSalesList(salesList.filter((_, i) => i !== idx));
  };

  const toggleClean = (key) => {
    setDataCleanOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const loadDefectiveData = () => {
    setSalesList([
      { month: "Jan", advertisingSpend: 1500, revenue: 12500, transactions: 440, unitsSold: 880 },
      { month: "Jan", advertisingSpend: 1500, revenue: 12500, transactions: 440, unitsSold: 880 }, // Duplicate Row
      { month: "Feb", advertisingSpend: 2000, revenue: 15800, transactions: 530, unitsSold: 1060 },
      { month: "Mar", advertisingSpend: 0, revenue: 0, transactions: 0, unitsSold: 0 }, // Missing Year Start Entry (Null entry)
      { month: "Apr", advertisingSpend: 3500, revenue: 26000, transactions: 880, unitsSold: 1820 },
      { month: "May", advertisingSpend: 4000, revenue: 29500, transactions: 990, unitsSold: 2100 },
      { month: "Jun", advertisingSpend: 1200, revenue: 9800, transactions: 350, unitsSold: 710 },
      { month: "Jul", advertisingSpend: 3000, revenue: 22000, transactions: 740, unitsSold: 1500 },
      { month: "Aug", advertisingSpend: 2500, revenue: 19500, transactions: 660, unitsSold: 1330 },
      { month: "Sep", advertisingSpend: 2200, revenue: 18100, transactions: 610, unitsSold: 1220 },
      { month: "Oct", advertisingSpend: 4500, revenue: 35000, transactions: 1100, unitsSold: 2350 },
      { month: "Nov", advertisingSpend: 5000, revenue: 42000, transactions: 1450, unitsSold: 3100 },
      { month: "Dec", advertisingSpend: 6000, revenue: 110000, transactions: 1900, unitsSold: 4200 }, // Massive Outlier error
    ]);
  };

  return (
    <div id="sales-analyzer-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Visualizations & Basic Stats Column */}
      <div id="sales-left-column" className="lg:col-span-2 space-y-6">
        
        {/* Statistics Banner */}
        <div id="stats-grid" className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Sum Total Revenue", num: `$${stats.sum.toLocaleString()}`, color: "text-indigo-600 bg-indigo-50 border-indigo-100" },
            { label: "Mean (Average)", num: `$${Math.round(stats.mean).toLocaleString()}`, color: "text-blue-600 bg-blue-50 border-blue-100" },
            { label: "Median Sales", num: `$${Math.round(stats.median).toLocaleString()}`, color: "text-emerald-600 bg-emerald-50 border-emerald-100" },
            { label: "Std Deviation sd", num: `$${Math.round(stats.sd).toLocaleString()}`, color: "text-purple-600 bg-purple-50 border-purple-100" },
          ].map((stat, idx) => (
            <div id={`stat-box-${idx}`} key={idx} className={`p-4 rounded-xl border ${stat.color} shadow-xs space-y-1`}>
              <div id={`stat-label-${idx}`} className="text-[10px] uppercase font-bold tracking-wider opacity-75">{stat.label}</div>
              <div id={`stat-num-${idx}`} className="text-lg font-extrabold tracking-tight">{stat.num}</div>
            </div>
          ))}
        </div>

        {/* Recharts Grid */}
        <div id="sales-charts-container" className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-6">
          <div id="charts-label-row" className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
            <h3 id="charts-header" className="font-bold text-slate-800 dark:text-slate-100 text-sm">Monthly Revenue vs Advertising Spend</h3>
            <span id="cleaning-indicator" className="text-[10px] bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded-full font-medium uppercase font-mono">
              {cleanedData.length} records active
            </span>
          </div>

          <div id="charts-wrapper" className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div id="combo-chart-box" className="h-64 space-y-2">
              <p id="bar-chart-title" className="text-xs font-semibold text-slate-500 dark:text-slate-400 text-center">Revenue/Spend Bars</p>
              <ResponsiveContainer width="100%" height="90%">
                <BarChart data={cleanedData}>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                  <YAxis tick={{ fontSize: 10, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                  <Tooltip contentStyle={{ backgroundColor: isDark ? "#0f172a" : "#ffffff", borderColor: isDark ? "#1e293b" : "#e2e8f0", color: isDark ? "#f1f5f9" : "#0f172a", fontSize: 11, borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar name="Revenue" dataKey="revenue" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                  <Bar name="Ad Spend" dataKey="advertisingSpend" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div id="metric-line-box" className="h-64 space-y-2">
              <p id="line-chart-title" className="text-xs font-semibold text-slate-500 dark:text-slate-400 text-center">Transactions & Units Sold</p>
              <ResponsiveContainer width="100%" height="90%">
                <LineChart data={cleanedData}>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                  <YAxis tick={{ fontSize: 10, fill: isDark ? "#94a3b8" : "#475569" }} stroke={isDark ? "#334155" : "#cbd5e1"} />
                  <Tooltip contentStyle={{ backgroundColor: isDark ? "#0f172a" : "#ffffff", borderColor: isDark ? "#1e293b" : "#e2e8f0", color: isDark ? "#f1f5f9" : "#0f172a", fontSize: 11, borderRadius: 8 }} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line name="Transactions" type="monotone" dataKey="transactions" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} />
                  <Line name="Units Sold" type="monotone" dataKey="unitsSold" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Data cleaning exercises */}
        <div id="cleaning-module-box" className="bg-indigo-50/40 border border-indigo-100 rounded-2xl p-6 space-y-4">
          <div id="cleaning-header" className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-indigo-100/50 pb-3">
            <div id="cleaning-header-txt">
              <h3 id="cleaning-hdr" className="font-bold text-slate-800 text-sm flex items-center gap-2">
                <Sliders className="w-4 h-4 text-indigo-600" /> Data Cleaning Sandbox
              </h3>
              <p id="cleaning-sub" className="text-[11px] text-slate-500">Practice standard wrangling steps to adjust raw statistics.</p>
            </div>
            <button
              id="bad-data-inject-btn"
              onClick={loadDefectiveData}
              type="button"
              className="text-xs font-semibold text-indigo-700 hover:text-indigo-900 px-3 py-1.5 bg-indigo-100 hover:bg-indigo-200/80 rounded-xl transition-all cursor-pointer"
            >
              Inject Defective Internship Data
            </button>
          </div>

          <div id="cleaning-controls" className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                id: "deduplicate",
                label: "Deduplicate Months",
                desc: "Merge/drop duplicated rows.",
                active: dataCleanOptions.deduplicate,
              },
              {
                id: "imputeNulls",
                label: "Impute Missing Values",
                desc: "Fills empty $0 values with column average.",
                active: dataCleanOptions.imputeNulls,
              },
              {
                id: "removeOutliers",
                label: "Winsorize Outliers",
                desc: "Clips extreme spikes (Dec errors) within 1.8 SD.",
                active: dataCleanOptions.removeOutliers,
              },
            ].map((option, idx) => (
              <button
                id={`clean-pref-${option.id}`}
                key={idx}
                type="button"
                onClick={() => toggleClean(option.id)}
                className={`flex flex-col text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                  option.active
                    ? "bg-indigo-600 border-indigo-600 text-white shadow-xs shadow-indigo-500/10"
                    : "bg-white border-slate-100 hover:border-slate-200 text-slate-700"
                }`}
              >
                <div id={`clean-label-row-${idx}`} className="flex items-center justify-between w-full font-bold text-xs">
                  <span>{option.label}</span>
                  {option.active && <Check className="w-3.5 h-3.5 text-white shrink-0" />}
                </div>
                <p id={`clean-desc-${idx}`} className={`text-[10px] leading-tight mt-1.5 ${option.active ? "text-indigo-100" : "text-slate-400"}`}>
                  {option.desc}
                </p>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Dataset Sandbox Grid Column */}
      <div id="sales-right-column" className="space-y-6">
        <div id="data-tables-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col h-[522px] overflow-hidden">
          <div id="table-header-row" className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
            <h3 id="table-heading" className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Store Sales Table
            </h3>
            <span id="row-count-badge" className="text-[10px] font-mono text-slate-500">{salesList.length} rows</span>
          </div>

          {/* Dataset list */}
          <div id="table-rows-wrapper" className="flex-1 overflow-y-auto py-2 divide-y divide-slate-100 text-xs text-slate-600 scrollbar-thin">
            {salesList.map((item, idx) => (
              <div id={`table-row-${idx}`} key={idx} className="py-2.5 flex items-center justify-between gap-2.5 group">
                <div id={`row-meta-${idx}`} className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span id={`row-month-${idx}`} className="font-bold text-slate-800 shrink-0">{item.month}</span>
                    {item.revenue === 0 && (
                      <span id={`row-null-badge-${idx}`} className="text-[9px] font-mono bg-amber-50 text-amber-700 px-1 py-0.2 rounded border border-amber-200 shrink-0">Null</span>
                    )}
                    {item.outlier && (
                      <span id={`row-outlier-badge-${idx}`} className="text-[9px] font-mono bg-red-50 text-red-700 px-1 py-0.2 rounded border border-red-200 shrink-0">Winsorized</span>
                    )}
                  </div>
                  <div id={`row-numbers-${idx}`} className="grid grid-cols-2 gap-x-2 mt-1 text-[10px] text-slate-400">
                    <span className="truncate">Spend: <strong className="text-slate-600">${item.advertisingSpend.toLocaleString()}</strong></span>
                    <span className="truncate">Revenue: <strong className="text-slate-600">${item.revenue.toLocaleString()}</strong></span>
                  </div>
                </div>
                <div id={`row-actions-${idx}`} className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    id={`delete-row-btn-${idx}`}
                    type="button"
                    onClick={() => handleDeleteRow(idx)}
                    className="p-1 px-1.5 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded-lg cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add dataset entry */}
          <form id="add-sales-form" onSubmit={handleAddRow} className="pt-3 border-t border-slate-100 shrink-0 space-y-2.5">
            <h4 id="form-heading" className="text-[11px] font-bold text-slate-700 uppercase tracking-wide">Add/Append Data Row</h4>
            <div id="form-inputs-grid" className="grid grid-cols-2 gap-2">
              <input
                id="add-month-input"
                value={newMonth}
                onChange={(e) => setNewMonth(e.target.value)}
                placeholder="Month (e.g. Dec)"
                required
                className="bg-slate-50 border border-slate-200 hover:border-slate-300 focus:outline-hidden text-xs rounded-lg p-1.5 py-1 text-slate-800"
              />
              <input
                id="add-revenue-input"
                type="number"
                value={newRevenue}
                onChange={(e) => setNewRevenue(e.target.value)}
                placeholder="Revenue ($)"
                required
                className="bg-slate-50 border border-slate-200 hover:border-slate-300 focus:outline-hidden text-xs rounded-lg p-1.5 py-1 text-slate-800"
              />
              <input
                id="add-spend-input"
                type="number"
                value={newSpend}
                onChange={(e) => setNewSpend(e.target.value)}
                placeholder="Spend ($)"
                required
                className="bg-slate-50 border border-slate-200 hover:border-slate-300 focus:outline-hidden text-xs rounded-lg p-1.5 py-1 text-slate-800"
              />
              <input
                id="add-trans-input"
                type="number"
                value={newTrans}
                onChange={(e) => setNewTrans(e.target.value)}
                placeholder="Trans"
                required
                className="bg-slate-50 border border-slate-200 hover:border-slate-300 focus:outline-hidden text-xs rounded-lg p-1.5 py-1 text-slate-800"
              />
            </div>
            <div id="form-third-row" className="grid grid-cols-2 gap-2 items-center">
              <input
                id="add-units-input"
                type="number"
                value={newUnits}
                onChange={(e) => setNewUnits(e.target.value)}
                placeholder="Units Sold"
                required
                className="bg-slate-50 border border-slate-200 hover:border-slate-300 focus:outline-hidden text-xs rounded-lg p-1.5 py-1 text-slate-800"
              />
              <button
                id="add-row-apply-btn"
                type="submit"
                className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg font-bold text-xs hover:shadow-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Append Row
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
