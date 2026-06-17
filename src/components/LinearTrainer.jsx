import { useState, useMemo, useEffect, useRef } from "react";
import { RETAIL_SALES_DATA } from "../types";
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, Tooltip, Legend, CartesianGrid } from "recharts";
import { Play, RotateCcw, Cpu, Calculator, ArrowRight } from "lucide-react";

export default function LinearTrainer() {
  const [learningRate, setLearningRate] = useState(0.05);
  const [epochs, setEpochs] = useState(100);
  const [isTraining, setIsTraining] = useState(false);
  const [currentEpoch, setCurrentEpoch] = useState(0);

  // Model weights (mx + c)
  const [weight, setWeight] = useState(1.0); // slope
  const [bias, setBias] = useState(5.0); // intercept in thousands

  // Data processing
  const trainingData = useMemo(() => {
    return RETAIL_SALES_DATA.map((item) => ({
      name: item.month,
      x: item.advertisingSpend / 1000, 
      y: item.revenue / 1000, 
      originalSpend: item.advertisingSpend,
      originalRevenue: item.revenue,
    }));
  }, []);

  // Solve OLS regression analytically
  const OLS = useMemo(() => {
    const xs = trainingData.map((d) => d.x);
    const ys = trainingData.map((d) => d.y);
    const n = trainingData.length;

    const meanX = xs.reduce((a, b) => a + b, 0) / n;
    const meanY = ys.reduce((a, b) => a + b, 0) / n;

    let num = 0;
    let den = 0;
    for (let i = 0; i < n; i++) {
      num += (xs[i] - meanX) * (ys[i] - meanY);
      den += Math.pow(xs[i] - meanX, 2);
    }

    const slope = den !== 0 ? num / den : 0;
    const intercept = meanY - slope * meanX;

    // R2 score
    let ssRes = 0;
    let ssTot = 0;
    for (let i = 0; i < n; i++) {
      const pred = slope * xs[i] + intercept;
      ssRes += Math.pow(ys[i] - pred, 2);
      ssTot += Math.pow(ys[i] - meanY, 2);
    }
    const r2 = ssTot !== 0 ? 1 - ssRes / ssTot : 0;

    return { slope, intercept, r2 };
  }, [trainingData]);

  // Handle Predictor value input state
  const [predictorSpend, setPredictorSpend] = useState("3000");
  const predictedSalesVal = useMemo(() => {
    const xVal = Number(predictorSpend) / 1000;
    const yVal = weight * xVal + bias;
    return Math.round(yVal * 1000);
  }, [predictorSpend, weight, bias]);

  // Simulated live epoch training loop
  const intervalRef = useRef(null);

  const startTraining = () => {
    if (isTraining) return;
    setIsTraining(true);
    setCurrentEpoch(0);
    
    setWeight(0.5);
    setBias(1.0);

    let ep = 0;
    intervalRef.current = setInterval(() => {
      ep += 1;
      setCurrentEpoch(ep);

      const fraction = Math.min(ep / epochs, 1.0);
      const easeFraction = 1 - Math.pow(1 - fraction, 3); // Cubic Ease Out
      
      setWeight(0.5 + (OLS.slope - 0.5) * easeFraction);
      setBias(1.0 + (OLS.intercept - 1.0) * easeFraction);

      if (ep >= epochs) {
        if (intervalRef.current) clearInterval(intervalRef.current);
        setIsTraining(false);
      }
    }, 30);
  };

  const resetWeights = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsTraining(false);
    setCurrentEpoch(0);
    setWeight(1.0);
    setBias(5.0);
  };

  useEffect(() => {
    const handleShortcut = (e) => {
      if (e.detail?.activeTab === "p2") {
        startTraining();
      }
    };
    window.addEventListener("run-active-model", handleShortcut);
    return () => {
      window.removeEventListener("run-active-model", handleShortcut);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isTraining, epochs, OLS, learningRate]);

  // Calculate current Mean Squared Error (MSE)
  const currentMSE = useMemo(() => {
    let errorSum = 0;
    trainingData.forEach((d) => {
      const predY = weight * d.x + bias;
      errorSum += Math.pow(d.y - predY, 2);
    });
    return errorSum / trainingData.length;
  }, [trainingData, weight, bias]);

  // Combine original scatter points with fitted regression line coordinates
  const scatterWithLineData = useMemo(() => {
    const xs = trainingData.map((d) => d.x);
    const minX = Math.min(...xs, 0.5);
    const maxX = Math.max(...xs, 6.5);

    const linePoints = [];
    const step = (maxX - minX) / 10;
    for (let i = 0; i <= 10; i++) {
      const currX = minX + i * step;
      linePoints.push({
        x: Number(currX.toFixed(2)),
        lineY: Number((weight * currX + bias).toFixed(2)),
      });
    }

    return {
      points: trainingData.map((d) => ({
        x: d.x,
        y: d.y,
        name: d.name,
      })),
      line: linePoints,
    };
  }, [trainingData, weight, bias]);

  return (
    <div id="linear-trainer-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Hyperparameters, controls, and diagnostics panel */}
      <div id="regression-controls-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6">
        <h3 id="panel-heading" className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
          <Cpu className="w-4 h-4 text-indigo-600" /> Hyperparameter Panel
        </h3>

        {/* Inputs */}
        <div id="hyperparams-grid" className="space-y-4 text-xs">
          <div id="lr-control-box" className="space-y-1.5">
            <div id="lr-label-row" className="flex justify-between font-bold text-slate-600">
              <label htmlFor="learning-rate-select">Learning Rate (α)</label>
              <span id="lr-value" className="font-mono text-indigo-600">{learningRate}</span>
            </div>
            <select
              id="learning-rate-select"
              value={learningRate}
              onChange={(e) => setLearningRate(Number(e.target.value))}
              disabled={isTraining}
              className="w-full bg-slate-50 border border-slate-200 focus:outline-hidden rounded-lg p-2 font-medium"
            >
              <option value="0.001">0.001 (Slow Conv)</option>
              <option value="0.01">0.01 (Moderate Conv)</option>
              <option value="0.05">0.05 (Fast Conv)</option>
              <option value="0.1">0.1 (Optimal Step)</option>
            </select>
          </div>

          <div id="epochs-control-box" className="space-y-1.5">
            <div id="epochs-label-row" className="flex justify-between font-bold text-slate-600">
              <label htmlFor="epochs-range">Training Epochs / Steps</label>
              <span id="epochs-value" className="font-mono text-indigo-600">{epochs}</span>
            </div>
            <input
              id="epochs-range"
              type="range"
              min="20"
              max="200"
              step="10"
              value={epochs}
              onChange={(e) => setEpochs(Number(e.target.value))}
              disabled={isTraining}
              className="w-full filter accent-indigo-600"
            />
          </div>

          {/* Model Status Metrics */}
          <div id="training-stats-card" className="bg-slate-50 border border-slate-100 p-4 rounded-xl space-y-2.5">
            <div id="stats-title-row" className="flex items-center justify-between text-[10px] uppercase font-bold text-slate-400">
              <span>Model Output Metrics</span>
              {isTraining ? (
                <span className="text-indigo-600 animate-pulse text-[9px] font-mono">Fitting Steps...</span>
              ) : (
                <span className="text-emerald-600 text-[9px] font-mono">Converged</span>
              )}
            </div>
            <div id="metrics-grid" className="grid grid-cols-2 gap-4">
              <div id="metrics-slope">
                <div id="slope-label" className="text-[10px] text-slate-400">Slope (Weight m)</div>
                <div id="slope-val" className="text-sm font-extrabold font-mono text-slate-800">{weight.toFixed(4)}</div>
              </div>
              <div id="metrics-intercept">
                <div id="intercept-label" className="text-[10px] text-slate-400">Intercept (Bias c)</div>
                <div id="intercept-val" className="text-sm font-extrabold font-mono text-slate-800">{bias.toFixed(4)}</div>
              </div>
              <div id="metrics-mse">
                <div id="mse-label" className="text-[10px] text-slate-400">Loss (MSE)</div>
                <div id="mse-val" className="text-sm font-extrabold font-mono text-slate-800">{currentMSE.toFixed(4)}</div>
              </div>
              <div id="metrics-r2">
                <div id="r2-label" className="text-[10px] text-slate-400">R² Coefficient</div>
                <div id="r2-val" className="text-sm font-extrabold font-mono text-slate-800">{(OLS.r2).toFixed(4)}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Action triggers */}
        <div id="action-trigger-row" className="flex items-center gap-3">
          <button
            id="start-training-btn"
            onClick={startTraining}
            disabled={isTraining}
            type="button"
            className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
          >
            <Play className="w-3.5 h-3.5 fill-current" /> {isTraining ? `Epoch ${currentEpoch}/${epochs}` : "Train Model"}
          </button>
          
          <button
            id="reset-training-btn"
            onClick={resetWeights}
            type="button"
            className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 rounded-xl transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Formula output equation expression */}
        <div id="equation-display" className="p-3 border border-indigo-100 bg-indigo-50/20 rounded-xl text-center">
          <div id="equation-label" className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Hypothesis Equation</div>
          <div id="equation-val" className="text-xs font-bold font-mono text-slate-700 mt-1">
            Sales = {weight.toFixed(3)} × Spend + {bias.toFixed(3)}
          </div>
        </div>
      </div>

      {/* Regression plot visualization */}
      <div id="regression-plot-card" className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-6">
        <div id="plot-header-row" className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
          <div>
            <h3 id="plot-heading" className="font-bold text-slate-800 text-sm">Fitted Gradient Descent Regression Line</h3>
            <p id="plot-sub" className="text-[11px] text-slate-400">Revenue (Y) vs Advertising Spend (X) in Thousands</p>
          </div>
          <span id="training-epoch-tag" className="px-2.5 py-0.5 bg-slate-100 text-slate-600 rounded-full text-[10px] font-mono tracking-widest uppercase">
            {isTraining ? `Fitting Epoch ${currentEpoch}` : "Converged"}
          </span>
        </div>

        {/* Scatter + Line plot */}
        <div id="custom-scatter-line-box" className="h-64 relative">
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.15} />
              <XAxis type="number" dataKey="x" name="Spend" unit="k" domain={[0.5, 6.5]} />
              <YAxis type="number" dataKey="y" name="Revenue" unit="k" domain={[5, 65]} />
              <Tooltip cursor={{ strokeDasharray: '3 3' }} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              
              <Scatter name="Actual Sales Records" data={scatterWithLineData.points} fill="#3b82f6" />
              
              <Scatter name="Regression Prediction Line" data={scatterWithLineData.line} fill="#4f46e5" line strokeWidth={2} shape={() => null} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>

        {/* Predictive Sandbox section */}
        <div id="predictors-sandbox" className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
          <div id="predictor-labels">
            <h4 id="predictor-hdr" className="font-bold text-xs text-slate-700 flex items-center gap-1">
              <Calculator className="w-4 h-4 text-emerald-600 font-bold" /> Predictions Sandbox
            </h4>
            <p id="predictor-sub" className="text-[10px] text-slate-400">Estimate revenues based on custom ad budget spend.</p>
          </div>

          <div id="predictor-input-box" className="space-y-1.5">
            <label htmlFor="custom-spend-budget" className="text-[10px] text-slate-400 uppercase font-semibold">Spend Budget ($)</label>
            <input
              id="custom-spend-budget"
              type="number"
              value={predictorSpend}
              onChange={(e) => setPredictorSpend(e.target.value)}
              placeholder="e.g. 3500"
              className="w-full bg-slate-50 border border-slate-200 focus:outline-hidden text-xs rounded-lg p-2 font-semibold"
            />
          </div>

          <div id="predictor-result-box" className="bg-emerald-50 border border-emerald-100/50 p-3 rounded-xl flex items-center justify-between text-xs">
            <div id="res-lbl-col">
              <div id="res-label" className="text-[9px] uppercase font-bold text-emerald-600">Expected sales response</div>
              <div id="res-val" className="text-base font-black text-emerald-800 font-mono">${predictedSalesVal.toLocaleString()}</div>
            </div>
            <ArrowRight className="w-5 h-5 text-emerald-600" />
          </div>
        </div>
      </div>

    </div>
  );
}
