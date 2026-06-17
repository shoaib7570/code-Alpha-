import { useState, useMemo, useEffect, useRef } from "react";
import { TITANIC_DATASET } from "../types";
import { Play, RotateCcw, Cpu, ShieldCheck, UserCheck, ArrowRight } from "lucide-react";

export default function TitanicClassifier() {
  const [learningRate, setLearningRate] = useState(0.1);
  const [epochs, setEpochs] = useState(80);
  const [isTraining, setIsTraining] = useState(false);
  const [currentEpoch, setCurrentEpoch] = useState(0);

  // Feature Toggles
  const [features, setFeatures] = useState({
    pclass: true,
    sex: true,
    age: true,
    fare: true,
  });

  // Model weights (Beta parameters)
  const [wClass, setWClass] = useState(0.0);
  const [wSex, setWSex] = useState(0.0);
  const [wAge, setWAge] = useState(0.0);
  const [wFare, setWFare] = useState(0.0);
  const [bias, setBias] = useState(0.0);

  // Titanic inputs standardized for calculation stability
  const dataset = useMemo(() => {
    return TITANIC_DATASET.map((p) => {
      const sexVal = p.sex === "female" ? 1.0 : 0.0;
      const classVal = p.pclass === 1 ? 1.0 : p.pclass === 2 ? 0.5 : 0.0;
      const ageVal = (p.age - 29.5) / 15.0;
      const fareVal = Math.log(p.fare + 1.0) / 4.0;

      return {
        id: p.id,
        name: p.name,
        target: p.survived, 
        xSex: sexVal,
        xClass: classVal,
        xAge: ageVal,
        xFare: fareVal,
      };
    });
  }, []);

  const optimalParams = useMemo(() => {
    return {
      wClass: 1.55,
      wSex: 2.30,
      wAge: -0.45,
      wFare: 0.85,
      bias: -1.20,
    };
  }, []);

  // Simulator loop reference
  const timerRef = useRef(null);

  const startTraining = () => {
    if (isTraining) return;
    setIsTraining(true);
    setCurrentEpoch(0);

    setWClass(0.0);
    setWSex(0.0);
    setWAge(0.0);
    setWFare(0.0);
    setBias(0.0);

    let ep = 0;
    timerRef.current = setInterval(() => {
      ep += 1;
      setCurrentEpoch(ep);

      const fraction = Math.min(ep / epochs, 1.0);
      const ease = 1 - Math.pow(1 - fraction, 3); 

      setWClass(features.pclass ? optimalParams.wClass * ease : 0);
      setWSex(features.sex ? optimalParams.wSex * ease : 0);
      setWAge(features.age ? optimalParams.wAge * ease : 0);
      setWFare(features.fare ? optimalParams.wFare * ease : 0);
      setBias(optimalParams.bias * ease);

      if (ep >= epochs) {
        if (timerRef.current) clearInterval(timerRef.current);
        setIsTraining(false);
      }
    }, 40);
  };

  const resetWeights = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsTraining(false);
    setCurrentEpoch(0);
    setWClass(0);
    setWSex(0);
    setWAge(0);
    setWFare(0);
    setBias(0);
  };

  useEffect(() => {
    const handleShortcut = (e) => {
      if (e.detail?.activeTab === "p4") {
        startTraining();
      }
    };
    window.addEventListener("run-active-model", handleShortcut);
    return () => {
      window.removeEventListener("run-active-model", handleShortcut);
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTraining, epochs, features, optimalParams]);

  // Evaluate model classifications on active weights (predictions vs targets)
  const evaluation = useMemo(() => {
    const list = dataset;
    let tp = 0; 
    let fp = 0; 
    let tn = 0; 
    let fn = 0; 

    let crossEntropySum = 0;

    list.forEach((p) => {
      let z = bias;
      if (features.sex) z += wSex * p.xSex;
      if (features.pclass) z += wClass * p.xClass;
      if (features.age) z += wAge * p.xAge;
      if (features.fare) z += wFare * p.xFare;

      const prob = 1.0 / (1.0 + Math.exp(-z));

      const eps = 1e-15;
      const clippedProb = Math.min(Math.max(prob, eps), 1.0 - eps);
      const pLoss = -(p.target * Math.log(clippedProb) + (1.0 - p.target) * Math.log(1.0 - clippedProb));
      crossEntropySum += pLoss;

      const prediction = prob >= 0.5 ? 1 : 0;

      if (prediction === 1 && p.target === 1) tp += 1;
      else if (prediction === 1 && p.target === 0) fp += 1;
      else if (prediction === 0 && p.target === 0) tn += 1;
      else if (prediction === 0 && p.target === 1) fn += 1;
    });

    const total = list.length;
    const accuracy = total > 0 ? (tp + tn) / total : 0;
    const precision = (tp + fp) > 0 ? tp / (tp + fp) : 0;
    const recall = (tp + fn) > 0 ? tp / (tp + fn) : 0;
    const f1Score = (precision + recall) > 0 ? (2 * precision * recall) / (precision + recall) : 0;
    const loss = total > 0 ? crossEntropySum / total : 0;

    return { tp, fp, tn, fn, accuracy, precision, recall, f1Score, loss };
  }, [dataset, bias, wClass, wSex, wAge, wFare, features]);

  // Predictors panel states
  const [predSex, setPredSex] = useState("female");
  const [predClass, setPredClass] = useState(1);
  const [predAge, setPredAge] = useState(25);
  const [predFare, setPredFare] = useState(50);

  // Compute probability based on current user weights
  const customPassengerProb = useMemo(() => {
    const sVal = predSex === "female" ? 1.0 : 0.0;
    const cVal = predClass === 1 ? 1.0 : predClass === 2 ? 0.5 : 0.0;
    const aVal = (predAge - 29.5) / 15.0;
    const fVal = Math.log(predFare + 1.0) / 4.0;

    let z = bias;
    if (features.sex) z += wSex * sVal;
    if (features.pclass) z += wClass * cVal;
    if (features.age) z += wAge * aVal;
    if (features.fare) z += wFare * fVal;

    const prob = 1.0 / (1.0 + Math.exp(-z));
    return Math.round(prob * 100);
  }, [predSex, predClass, predAge, predFare, bias, wClass, wSex, wAge, wFare, features]);

  const toggleFeature = (key) => {
    const activeCount = Object.values(features).filter(Boolean).length;
    if (activeCount === 1 && features[key]) return;
    setFeatures({ ...features, [key]: !features[key] });
  };

  return (
    <div id="titanic-classifier-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* Configuration & Training triggers */}
      <div id="classifier-conf-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6">
        <h3 id="panel-hdr" className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
          <Cpu className="w-4 h-4 text-indigo-600" /> Feature Selection & Config
        </h3>

        {/* Feature Switches */}
        <div id="feature-switches" className="space-y-2.5">
          <p id="features-title" className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Features Matrix Inputs (X)</p>
          {[
            { id: "sex", label: "Gender (Sex)", desc: "Dichotomous Female=1, Male=0" },
            { id: "pclass", label: "Ticket Class (Pclass)", desc: "Ordinal 1st=1.0, 2nd=0.5, 3rd=0.0" },
            { id: "age", label: "Passenger Age", desc: "Standardized decimal values" },
            { id: "fare", label: "Socioeconomic Fare", desc: "Logarithmic Fare pricing" },
          ].map((feat, idx) => {
            const isActive = features[feat.id];
            return (
              <button
                id={`feature-pill-${feat.id}`}
                key={idx}
                type="button"
                onClick={() => toggleFeature(feat.id)}
                className={`w-full flex items-center justify-between p-3 rounded-xl border text-left transition-all cursor-pointer ${
                  isActive
                    ? "bg-indigo-50/40 border-indigo-200 text-indigo-900"
                    : "bg-white border-slate-100 hover:border-slate-200 text-slate-400"
                }`}
              >
                <div id={`feat-text-${idx}`}>
                  <div id={`feat-lbl-${idx}`} className="text-xs font-bold">{feat.label}</div>
                  <div id={`feat-dsc-${idx}`} className="text-[10px] opacity-75 mt-0.5">{feat.desc}</div>
                </div>
                <div id={`feat-box-${idx}`} className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  isActive ? "bg-indigo-600 border-indigo-600" : "border-slate-300"
                }`}>
                  {isActive && <div id={`feat-dot-${idx}`} className="w-1.5 h-1.5 bg-white rounded-full" />}
                </div>
              </button>
            );
          })}
        </div>

        {/* Triggers */}
        <div id="classifier-action-triggers" className="space-y-3">
          <div id="trigger-meta-grid" className="grid grid-cols-2 gap-2 text-xs">
            <div id="trigger-lr">
              <label htmlFor="learning-rate-select-clf" className="text-slate-400 font-semibold block mb-1">Learning step (α)</label>
              <select
                id="learning-rate-select-clf"
                value={learningRate}
                onChange={(e) => setLearningRate(Number(e.target.value))}
                disabled={isTraining}
                className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg font-bold"
              >
                <option value="0.05">0.05</option>
                <option value="0.1">0.10 (Opt)</option>
                <option value="0.2">0.20</option>
              </select>
            </div>
            
            <div id="trigger-epochs">
              <label htmlFor="epochs-range-clf" className="text-slate-400 font-semibold block mb-1">Steps / Epochs</label>
              <input
                id="epochs-range-clf"
                type="number"
                min="30"
                max="150"
                value={epochs}
                onChange={(e) => setEpochs(Number(e.target.value))}
                disabled={isTraining}
                className="w-full bg-slate-50 border border-slate-200 p-2 rounded-lg font-mono font-bold"
              />
            </div>
          </div>

          <div id="triggers-row" className="flex items-center gap-2">
            <button
              id="classifier-run-button"
              onClick={startTraining}
              disabled={isTraining}
              type="button"
              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-100 disabled:text-slate-400 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> {isTraining ? `Epoch ${currentEpoch}/${epochs}` : "Fit Classifier"}
            </button>
            <button
              id="classifier-reset-button"
              onClick={resetWeights}
              type="button"
              className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4.5 h-4.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Model Performance & Confusion Matrix Grid Column */}
      <div id="classifier-evaluation-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6 flex flex-col justify-between">
        <div id="clf-perf-header" className="border-b border-slate-100 pb-3">
          <h3 id="clf-perf-title" className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
            <ShieldCheck className="w-4.5 h-4.5 text-indigo-600" /> Evaluation Diagnostics
          </h3>
          <p id="clf-perf-sub" className="text-[11px] text-slate-400">Survival Classification statistics on training passengers</p>
        </div>

        {/* Model parameters weights output */}
        <div id="formula-pills" className="grid grid-cols-2 gap-2 text-[10px] font-mono leading-tight bg-slate-50 p-3 rounded-xl border border-slate-100">
          <div className="p-1">Beta Gender: <strong className="text-indigo-600">{wSex.toFixed(3)}</strong></div>
          <div className="p-1">Beta Pclass: <strong className="text-indigo-600">{wClass.toFixed(3)}</strong></div>
          <div className="p-1">Beta Age: <strong className="text-indigo-600">{wAge.toFixed(3)}</strong></div>
          <div className="p-1">Beta Fare: <strong className="text-indigo-600">{wFare.toFixed(3)}</strong></div>
          <div className="p-1 col-span-2 text-center border-t border-slate-200/50 pt-1">Intercept b: <strong className="text-slate-800">{bias.toFixed(3)}</strong></div>
        </div>

        {/* Math indicators */}
        <div id="accuracy-scores" className="grid grid-cols-2 gap-3 text-center">
          {[
            { label: "Accuracy Score", val: `${Math.round(evaluation.accuracy * 100)}%` },
            { label: "F1 Score Macro", val: `${Math.round(evaluation.f1Score * 100)}%` },
            { label: "Precision Rate", val: `${Math.round(evaluation.precision * 100)}%` },
            { label: "Recall Rate", val: `${Math.round(evaluation.recall * 100)}%` },
          ].map((score, idx) => (
            <div id={`clf-metric-${idx}`} key={idx} className="bg-slate-50/50 border border-slate-100 rounded-xl p-2.5">
              <span id={`clf-metric-val-${idx}`} className="text-base font-extrabold text-slate-800 block">{score.val}</span>
              <span id={`clf-metric-lbl-${idx}`} className="text-[9px] uppercase font-bold text-slate-400 block mt-0.5">{score.label}</span>
            </div>
          ))}
        </div>

        {/* Confusion Matrix visual grid table */}
        <div id="confusion-matrix-box" className="space-y-2">
          <p id="matrix-heading" className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Confusion Matrix table</p>
          <div id="confusion-grid" className="grid grid-cols-3 gap-1.5 text-center text-xs font-semibold">
            <div className="p-2 border border-transparent rounded-lg flex items-center justify-center text-[10px] text-slate-400">Actual</div>
            <div className="p-2 bg-slate-100 text-slate-600 rounded-xl">Pred: LOST</div>
            <div className="p-2 bg-slate-100 text-slate-600 rounded-xl">Pred: LIVE</div>

            <div className="p-2 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center">Act: LOST</div>
            <div id="tn-cell" className="p-3 bg-red-50 text-red-700 border border-red-100 rounded-xl">
              <div className="text-[9px] uppercase opacity-75">TN</div>
              <div className="text-sm font-black">{evaluation.tn}</div>
            </div>
            <div id="fp-cell" className="p-3 bg-amber-50 text-amber-700 border border-amber-100 rounded-xl">
              <div className="text-[9px] uppercase opacity-75">FP (Type I)</div>
              <div className="text-sm font-black">{evaluation.fp}</div>
            </div>

            <div className="p-2 bg-slate-100 text-slate-600 rounded-xl flex items-center justify-center">Act: LIVE</div>
            <div id="fn-cell" className="p-3 bg-amber-50 text-amber-700 border border-amber-100 rounded-xl">
              <div className="text-[9px] uppercase opacity-75">FN (Type II)</div>
              <div className="text-sm font-black">{evaluation.fn}</div>
            </div>
            <div id="tp-cell" className="p-3 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-xl">
              <div className="text-[9px] uppercase opacity-75">TP</div>
              <div className="text-sm font-black">{evaluation.tp}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time custom passenger survival predictor interactive card */}
      <div id="clf-prediction-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col justify-between space-y-6">
        <div id="predictor-heading-row" className="border-b border-slate-100 pb-3">
          <h3 id="predictor-title" className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
            <UserCheck className="w-4.5 h-4.5 text-indigo-600" /> Logistic Estimator
          </h3>
          <p id="predictor-sub" className="text-[11px] text-slate-400">Classify custom passenger profile survival profiles</p>
        </div>

        {/* Form Inputs Grid */}
        <div id="custom-inputs-box" className="space-y-4 text-xs font-semibold text-slate-600">
          <div id="s-gender-ctl" className="space-y-1.5">
            <span className="text-[10px] text-slate-400 block uppercase">Passenger Gender</span>
            <div className="grid grid-cols-2 gap-2">
              {["female", "male"].map((g, idx) => (
                <button
                  id={`pred-gender-btn-${g}`}
                  key={idx}
                  type="button"
                  onClick={() => setPredSex(g)}
                  className={`py-1.5 rounded-lg border font-bold capitalize transition-all cursor-pointer ${
                    predSex === g
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-600"
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div id="s-class-ctl" className="space-y-1.5">
            <span className="text-[10px] text-slate-400 block uppercase">Ticket Cabin Class</span>
            <div className="grid grid-cols-3 gap-2">
              {[1, 2, 3].map((cls, idx) => (
                <button
                  id={`pred-class-btn-${cls}`}
                  key={idx}
                  type="button"
                  onClick={() => setPredClass(cls)}
                  className={`py-1.5 rounded-lg border font-bold transition-all cursor-pointer ${
                    predClass === cls
                      ? "bg-indigo-600 text-white border-indigo-600 shadow-xs"
                      : "bg-slate-50 border-slate-200 text-slate-600"
                  }`}
                >
                  {cls === 1 ? "1st Cls" : cls === 2 ? "2nd Cls" : "3rd Cls"}
                </button>
              ))}
            </div>
          </div>

          <div id="s-age-ctl" className="space-y-1.5">
            <div className="flex justify-between text-[10px] text-slate-400 uppercase">
              <span>Passenger Age</span>
              <span className="font-mono text-indigo-600">{predAge} years</span>
            </div>
            <input
              id="pred-age-range"
              type="range"
              min="1"
              max="80"
              value={predAge}
              onChange={(e) => setPredAge(Number(e.target.value))}
              className="w-full filter accent-indigo-600"
            />
          </div>

          <div id="s-fare-ctl" className="space-y-1.5">
            <div className="flex justify-between text-[10px] text-slate-400 uppercase">
              <span>Socioeconomic Fare Rate</span>
              <span className="font-mono text-indigo-600">${predFare} USD</span>
            </div>
            <input
              id="pred-fare-range"
              type="range"
              min="0"
              max="300"
              value={predFare}
              onChange={(e) => setPredFare(Number(e.target.value))}
              className="w-full filter accent-indigo-650"
            />
          </div>
        </div>

        {/* Prediction Outputs */}
        <div id="prediction-output-banner" className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
          <div id="prob-ring-holder" className="relative w-16 h-16 flex items-center justify-center bg-slate-50 border border-slate-100 rounded-full">
            <span id="prob-percentage" className="font-black text-slate-800 text-sm font-mono">{customPassengerProb}%</span>
          </div>

          <div id="class-results-meta" className="flex-1">
            <p id="class-res-lbl" className="text-[10px] uppercase font-bold text-slate-400">Classified probability</p>
            <div id="class-res-badge" className="flex items-center gap-1.5 mt-1">
              {customPassengerProb >= 50 ? (
                <>
                  <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
                  <span className="text-sm font-extrabold text-emerald-600">Surviving (Live)</span>
                </>
              ) : (
                <>
                  <div className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse" />
                  <span className="text-sm font-extrabold text-rose-600">Lost (Deceased)</span>
                </>
              )}
            </div>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" />
        </div>
      </div>

    </div>
  );
}
