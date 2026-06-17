import { useState, useMemo } from "react";
import { Search, X, Filter, ChevronDown, Check, Info } from "lucide-react";

/**
 * A highly polished, custom Search Bar component for real-time dataset filtering.
 * Supports universal searching or targeting specific attributes/columns,
 * clear query helpers, and live result counts.
 */
export default function SearchBar({
  value,
  onChange,
  columns = [],
  selectedColumn = "all",
  onColumnChange,
  totalCount = 0,
  filteredCount = 0,
  placeholder = "Search rows...",
  id = "universal-search-bar"
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const activeColumnLabel = useMemo(() => {
    if (!selectedColumn || selectedColumn === "all") return "All Columns";
    return columns.find((c) => c === selectedColumn) || selectedColumn;
  }, [selectedColumn, columns]);

  return (
    <div id={id} className="w-full flex flex-col md:flex-row md:items-center gap-3 bg-slate-50/50 dark:bg-slate-950/40 p-3 rounded-2xl border border-slate-200/60 dark:border-slate-800/80">
      
      {/* Search Input Box */}
      <div className="relative flex-1">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center pointer-events-none">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500" />
        </div>
        
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-9 pr-8 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-medium text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
        />

        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
            title="Clear search"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      {/* Column Target Select Dropdown */}
      {columns.length > 0 && (
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="w-full md:w-auto flex items-center justify-between gap-2 px-3 py-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 shadow-xs transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-1.5 text-slate-450 dark:text-slate-505">
              <Filter className="w-3.5 h-3.5" /> Scope:
            </span>
            <span className="text-slate-800 dark:text-slate-100 max-w-[120px] truncate">
              {activeColumnLabel}
            </span>
            <ChevronDown className={`w-3.5 h-3.5 text-slate-450 transition-transform duration-200 ${dropdownOpen ? "rotate-180" : ""}`} />
          </button>

          {dropdownOpen && (
            <>
              {/* Backing screen click interceptor */}
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute right-0 mt-1.5 w-56 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-xl shadow-lg shadow-slate-200/40 dark:shadow-black/40 z-50 py-1.5 max-h-60 overflow-y-auto">
                <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-widest border-b border-slate-100 dark:border-slate-850 mb-1">
                  Filter Coordinates
                </div>
                
                <button
                  type="button"
                  onClick={() => {
                    onColumnChange("all");
                    setDropdownOpen(false);
                  }}
                  className={`w-full text-left px-3 py-1.5 text-xs font-semibold flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors ${
                    selectedColumn === "all" ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50/20" : "text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <span>All Columns (Universal)</span>
                  {selectedColumn === "all" && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>

                {columns.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => {
                      onColumnChange(col);
                      setDropdownOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs font-semibold flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-850 transition-colors ${
                      selectedColumn === col ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50/20" : "text-slate-700 dark:text-slate-300"
                    }`}
                  >
                    <span className="truncate max-w-[160px]">{col}</span>
                    {selectedColumn === col && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Real-time search status counters */}
      <div className="flex items-center justify-between md:justify-end gap-2 text-xs font-medium text-slate-500 dark:text-slate-400 border-t md:border-t-0 border-slate-100 dark:border-slate-850 pt-2 md:pt-0 shrink-0 select-none">
        <span className="text-[10px] bg-slate-100 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 text-slate-650 dark:text-slate-350 px-2 py-0.5 rounded-md font-mono font-bold leading-tight flex items-center gap-1">
          <Info className="w-3 h-3 text-slate-405 dark:text-slate-400 shrink-0" />
          {value ? (
            <>
              Matched: <strong className="text-indigo-600 dark:text-indigo-400 font-extrabold">{filteredCount.toLocaleString()}</strong> / {totalCount.toLocaleString()}
            </>
          ) : (
            <>
              Total rows: <strong className="text-slate-700 dark:text-slate-200 font-extrabold">{totalCount.toLocaleString()}</strong>
            </>
          )}
        </span>
      </div>

    </div>
  );
}
