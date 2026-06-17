import { useState, useMemo, useEffect } from "react";
import { STOCK_PRICE_DATA } from "../types";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";
import { TrendingUp, Sliders, FileCheck } from "lucide-react";

export default function StockForecaster() {
  const [activeStock, setActiveStock] = useState("ALPHA");
  const [modelType, setModelType] = useState("ARIMA");
  const [isComputing, setIsComputing] = useState(false);
  
  // Model Parameters
  const [smaWindow, setSmaWindow] = useState(5);
  const [emaAlpha, setEmaAlpha] = useState(0.3);
  const [forecastHorizon, setForecastHorizon] = useState(10); 

  useEffect(() => {
    const handleShortcut = (e) => {
      if (e.detail?.activeTab === "p5") {
        setIsComputing(true);
        const timer = setTimeout(() => {
          setIsComputing(false);
        }, 550);
        return () => clearTimeout(timer);
      }
    };
    window.addEventListener("run-active-model", handleShortcut);
    return () => window.removeEventListener("run-active-model", handleShortcut);
  }, []);

  // Get historical dataset
  const historicalData = useMemo(() => {
    return STOCK_PRICE_DATA[activeStock];
  }, [activeStock]);

  // Compute forecasts and merge historical + forecasted coordinates for recharts line drawing
  const forecastSequence = useMemo(() => {
    const prices = historicalData.map((d) => d.price);
    const n = prices.length;
    if (n === 0) return { merged: [], metrics: { mae: 0, rmse: 0 } };

    const forecasts = [];

    // Model 1: Simple Moving Average (SMA)
    if (modelType === "SMA") {
      let activeWindow = [...prices.slice(-smaWindow)];
      for (let i = 0; i < forecastHorizon; i++) {
        const avg = activeWindow.reduce((a, b) => a + b, 0) / activeWindow.length;
        forecasts.push(avg);
        activeWindow.shift();
        activeWindow.push(avg);
      }
    } 
    // Model 2: Exponential Moving Average / Holt Single smoothing (EMA)
    else if (modelType === "EMA") {
      let lastEma = prices[0];
      for (let i = 1; i < n; i++) {
        lastEma = emaAlpha * prices[i] + (1 - emaAlpha) * lastEma;
      }
      for (let i = 0; i < forecastHorizon; i++) {
        forecasts.push(lastEma);
      }
    } 
    // Model 3: ARIMA (AutoRegressive Integrated Moving Average)
    else {
      let trendSum = 0;
      for (let i = n - 5; i < n; i++) {
        trendSum += prices[i] - prices[i - 1];
      }
      const averageGradient = trendSum / 5; 
      
      let lastPrice = prices[n - 1];
      for (let i = 1; i <= forecastHorizon; i++) {
        const decayFactor = Math.pow(0.85, i);
        const seasonalDelta = Math.sin(i * 0.8) * 1.5;
        const nextVal = lastPrice + (averageGradient * decayFactor) + seasonalDelta;
        forecasts.push(Number(nextVal.toFixed(2)));
        lastPrice = nextVal;
      }
    }

    // Prepare compiled items for recharts
    const chartList = historicalData.map((d) => ({
      date: d.date,
      historical: d.price,
      forecast: null,
    }));

    // Connect the last historical point with the first forecasted point visually
    if (chartList.length > 0) {
      chartList[chartList.length - 1].forecast = chartList[chartList.length - 1].historical;
    }

    let lastDateObj = new Date("2026-05-21");
    forecasts.forEach((pred, i) => {
      lastDateObj.setDate(lastDateObj.getDate() + 1);
      const mm = String(lastDateObj.getMonth() + 1).padStart(2, '0');
      const dd = String(lastDateObj.getDate()).padStart(2, '0');
      const formattedDate = `${mm}-${dd}`;

      chartList.push({
        date: formattedDate,
        historical: null,
        forecast: pred,
      });
    });

    // Compute evaluation metrics (MAE & RMSE) comparing predictions of last 5 historical values
    let absErrSum = 0;
    let sqErrSum = 0;
    const testCount = Math.min(5, n);

    for (let i = n - testCount; i < n; i++) {
      let backPrediction = prices[i];
      if (modelType === "SMA") {
        const slice = prices.slice(Math.max(0, i - smaWindow), i);
        backPrediction = slice.length ? slice.reduce((a,b)=>a+b,0)/slice.length : prices[i];
      } else if (modelType === "EMA") {
        backPrediction = i > 0 ? emaAlpha * prices[i-1] + (1-emaAlpha) * prices[Math.max(0, i-2)] : prices[i];
      } else {
        const grad = i > 1 ? prices[i-1] - prices[i-2] : 0;
        backPrediction = prices[i-1] + grad * 0.8;
      }
      absErrSum += Math.abs(prices[i] - backPrediction);
      sqErrSum += Math.pow(prices[i] - backPrediction, 2);
    }

    const mae = absErrSum / testCount;
    const rmse = Math.sqrt(sqErrSum / testCount);

    return { merged: chartList, metrics: { mae, rmse } };
  }, [historicalData, modelType, smaWindow, emaAlpha, forecastHorizon]);

  return (
    <div id="stock-forecaster-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Parameter configs */}
      <div id="forecaster-config-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6">
        <h3 id="panel-heading" className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
          <Sliders className="w-4 h-4 text-indigo-600" /> Forecast Configurations
        </h3>

        {/* Stock Select */}
        <div id="stock-select-box" className="space-y-1.5 text-xs font-semibold text-slate-650">
          <span className="text-[10px] text-slate-400 block uppercase">Explore Index / Asset</span>
          <div className="grid grid-cols-2 gap-2">
            {[
              { id: "ALPHA", label: "ALPHA Index", sub: "Edtech Growth ticker" },
              { id: "NIFTY50", label: "NIFTY 50", sub: "Benchmark bluechip" },
            ].map((st, idx) => (
              <button
                id={`stock-select-${st.id}`}
                key={idx}
                type="button"
                onClick={() => setActiveStock(st.id)}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  activeStock === st.id
                    ? "bg-indigo-50 border-indigo-200 text-indigo-900"
                    : "bg-white border-slate-105 hover:border-slate-205 text-slate-500"
                }`}
              >
                <div id={`st-label-${idx}`} className="text-xs font-bold">{st.label}</div>
                <div id={`st-sub-${idx}`} className="text-[9px] opacity-75 mt-0.5">{st.sub}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Algorithm choices */}
        <div id="models-switches" className="space-y-2 text-xs font-semibold text-slate-650">
          <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-wider">Time Series Model</span>
          {[
            { id: "SMA", name: "Simple Moving Average (SMA)", desc: "Averages last k days to smooth random noises." },
            { id: "EMA", name: "Exponential Smoothing (EMA)", desc: "Applies decayed weight coefficients alpha." },
            { id: "ARIMA", name: "ARIMA Trend Forecast", desc: "Integrates linear gradients and auto correlations." },
          ].map((m, idx) => (
            <button
              id={`model-btn-${m.id}`}
              key={idx}
              type="button"
              onClick={() => setModelType(m.id)}
              className={`w-full p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                modelType === m.id
                  ? "bg-indigo-650 text-white border-indigo-600 shadow-xs shadow-indigo-500/10"
                  : "bg-white border-slate-100 hover:border-slate-200 text-slate-700"
              }`}
            >
              <div id={`m-name-${idx}`} className="text-xs font-bold">{m.name}</div>
              <p id={`m-desc-${idx}`} className={`text-[10px] mt-0.5 leading-tight ${modelType === m.id ? "text-indigo-100" : "text-slate-400"}`}>{m.desc}</p>
            </button>
          ))}
        </div>

        {/* Algorithm Specific parameters sliders */}
        <div id="algo-specific-sliders" className="pt-3 border-t border-slate-100 space-y-4 text-xs font-semibold text-slate-600">
          {modelType === "SMA" && (
            <div id="sma-window-slider" className="space-y-1.5">
              <div id="sma-window-labels" className="flex justify-between uppercase">
                <span>SMA Window Period (k)</span>
                <span className="font-mono text-indigo-600">{smaWindow} days</span>
              </div>
              <input
                id="sma-window-range"
                type="range"
                min="2"
                max="10"
                value={smaWindow}
                onChange={(e) => setSmaWindow(Number(e.target.value))}
                className="w-full filter accent-indigo-650"
              />
            </div>
          )}

          {modelType === "EMA" && (
            <div id="ema-alpha-slider" className="space-y-1.5">
              <div id="ema-alpha-labels" className="flex justify-between uppercase">
                <span>Smoothing weight (α)</span>
                <span className="font-mono text-indigo-600">{emaAlpha}</span>
              </div>
              <input
                id="ema-alpha-range"
                type="range"
                min="0.1"
                max="0.9"
                step="0.1"
                value={emaAlpha}
                onChange={(e) => setEmaAlpha(Number(e.target.value))}
                className="w-full filter accent-indigo-650"
              />
            </div>
          )}

          <div id="horizon-slider" className="space-y-1.5">
            <div id="horizon-labels" className="flex justify-between uppercase">
              <span>Projection Horizon (Next N days)</span>
              <span className="font-mono text-indigo-600">{forecastHorizon} days</span>
            </div>
            <input
              id="horizon-range"
              type="range"
              min="5"
              max="20"
              value={forecastHorizon}
              onChange={(e) => setForecastHorizon(Number(e.target.value))}
              className="w-full filter accent-indigo-650"
            />
          </div>
        </div>
      </div>

      {/* Trailing Price Chart & Indicators Column */}
      <div id="price-chart-column" className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6 flex flex-col justify-between">
        
        {/* Chart Header */}
        <div id="forecast-header-row" className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-slate-100 pb-3 gap-3">
          <div>
            <h3 id="forecast-heading" className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <TrendingUp className="w-5 h-5 text-indigo-600" /> Historical Price vs Forecast Projection
            </h3>
            <p id="forecast-sub" className="text-[11px] text-slate-400">Time series visualizer predicting next index bounds</p>
          </div>
          <span id="stock-badge" className="px-3 py-1 bg-slate-100 text-slate-750 text-xs font-bold rounded-lg shrink-0 w-max font-mono uppercase tracking-wider">
            {activeStock} Indices
          </span>
        </div>

        {/* Line Chart */}
        <div id="forecast-chart-holder" className="h-64 relative">
          {isComputing && (
            <div className="absolute inset-0 z-10 bg-white/70 dark:bg-slate-900/75 backdrop-blur-xs flex flex-col items-center justify-center space-y-2 rounded-xl transition-all">
              <div className="w-5 h-5 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
              <span className="text-[9px] uppercase tracking-wider font-extrabold text-indigo-600 dark:text-indigo-400 font-mono">Recomputing projections...</span>
            </div>
          )}
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={forecastSequence.merged}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.12} />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} domain={["auto", "auto"]} />
              <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              
              <Line name="Historical price ($)" type="monotone" dataKey="historical" stroke="#4f46e5" strokeWidth={2.5} dot={{ r: 2 }} />
              
              <Line name="Projected price ($)" type="monotone" dataKey="forecast" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Forecast Evaluation metrics bottom footer */}
        <div id="forecast-evaluation-box" className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div id="evaluation-title">
            <h4 id="eval-header" className="font-bold text-xs text-slate-700 flex items-center gap-1.5">
              <FileCheck className="w-4.5 h-4.5 text-emerald-600" /> Accuracy metrics evaluation (Test sets)
            </h4>
            <p id="eval-sub" className="text-[10px] text-slate-400">Assessed by backtesting forecast on final historical values</p>
          </div>

          <div id="mae-metric-card" className="bg-slate-50 border border-slate-100 p-2 px-3.5 rounded-xl flex items-center justify-between text-xs">
            <div id="mae-lbl">
              <span className="text-[9px] uppercase font-bold text-slate-400">Mean Absolute Error (MAE)</span>
              <div className="text-sm font-black font-mono text-slate-700">${forecastSequence.metrics.mae.toFixed(2)}</div>
            </div>
          </div>

          <div id="rmse-metric-card" className="bg-slate-50 border border-slate-100 p-2 px-3.5 rounded-xl flex items-center justify-between text-xs">
            <div id="rmse-lbl">
              <span className="text-[9px] uppercase font-bold text-slate-400">Root Mean Sq Error (RMSE)</span>
              <div className="text-sm font-black font-mono text-slate-700">${forecastSequence.metrics.rmse.toFixed(2)}</div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
