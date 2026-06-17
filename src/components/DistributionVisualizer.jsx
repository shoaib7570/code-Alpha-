import { useState, useMemo, useRef, useEffect } from "react";
import { useTheme } from "../ThemeContext";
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
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  Cell,
  PieChart,
  Pie,
  ComposedChart,
} from "recharts";
import {
  UploadCloud,
  FileSpreadsheet,
  FileJson,
  Trash2,
  Sparkles,
  Calculator,
  Sliders,
  Play,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  TrendingUp,
  ThumbsUp,
  ThumbsDown,
  Smile,
  Frown,
  MessageSquare,
} from "lucide-react";

// Pre-packaged high-quality datasets for instant preview
const SAMPLE_DATASETS = {
  iris: [
    { sepal_length: 5.1, sepal_width: 3.5, petal_length: 1.4, petal_width: 0.2, species: "setosa" },
    { sepal_length: 4.9, sepal_width: 3.0, petal_length: 1.4, petal_width: 0.2, species: "setosa" },
    { sepal_length: 4.7, sepal_width: 3.2, petal_length: 1.3, petal_width: 0.2, species: "setosa" },
    { sepal_length: 4.6, sepal_width: 3.1, petal_length: 1.5, petal_width: 0.2, species: "setosa" },
    { sepal_length: 5.0, sepal_width: 3.6, petal_length: 1.4, petal_width: 0.2, species: "setosa" },
    { sepal_length: 7.0, sepal_width: 3.2, petal_length: 4.7, petal_width: 1.4, species: "versicolor" },
    { sepal_length: 6.4, sepal_width: 3.2, petal_length: 4.5, petal_width: 1.5, species: "versicolor" },
    { sepal_length: 6.9, sepal_width: 3.1, petal_length: 4.9, petal_width: 1.5, species: "versicolor" },
    { sepal_length: 5.5, sepal_width: 2.3, petal_length: 4.0, petal_width: 1.3, species: "versicolor" },
    { sepal_length: 6.5, sepal_width: 2.8, petal_length: 4.6, petal_width: 1.5, species: "versicolor" },
    { sepal_length: 6.3, sepal_width: 3.3, petal_length: 6.0, petal_width: 2.5, species: "virginica" },
    { sepal_length: 5.8, sepal_width: 2.7, petal_length: 5.1, petal_width: 1.9, species: "virginica" },
    { sepal_length: 7.1, sepal_width: 3.0, petal_length: 5.9, petal_width: 2.1, species: "virginica" },
    { sepal_length: 6.3, sepal_width: 2.9, petal_length: 5.6, petal_width: 1.8, species: "virginica" },
    { sepal_length: 6.5, sepal_width: 3.0, petal_length: 5.8, petal_width: 2.2, species: "virginica" }
  ],
  titanic: [
    { survived: 0, pclass: 3, age: 22, fare: 7.25, sex: "male", embarked: "Southampton" },
    { survived: 1, pclass: 1, age: 38, fare: 71.28, sex: "female", embarked: "Cherbourg" },
    { survived: 1, pclass: 3, age: 26, fare: 7.92, sex: "female", embarked: "Southampton" },
    { survived: 1, pclass: 1, age: 35, fare: 53.10, sex: "female", embarked: "Southampton" },
    { survived: 0, pclass: 3, age: 35, fare: 8.05, sex: "male", embarked: "Southampton" },
    { survived: 0, pclass: 3, age: 54, fare: 8.46, sex: "male", embarked: "Queenstown" },
    { survived: 0, pclass: 1, age: 54, fare: 51.86, sex: "male", embarked: "Southampton" },
    { survived: 1, pclass: 3, age: 4, fare: 21.07, sex: "female", embarked: "Southampton" },
    { survived: 1, pclass: 2, age: 27, fare: 11.13, sex: "female", embarked: "Cherbourg" },
    { survived: 1, pclass: 2, age: 14, fare: 30.07, sex: "female", embarked: "Cherbourg" },
    { survived: 0, pclass: 3, age: 20, fare: 9.84, sex: "male", embarked: "Southampton" },
    { survived: 1, pclass: 1, age: 58, fare: 26.55, sex: "female", embarked: "Southampton" },
    { survived: 0, pclass: 3, age: 39, fare: 31.27, sex: "male", embarked: "Queenstown" }
  ],
  ecommerce: [
    { satisfaction: 4, orders: 12, spent: 480, age: 24, loyalty: "Silver", segment: "Electronics" },
    { satisfaction: 5, orders: 35, spent: 2400, age: 42, loyalty: "Gold", segment: "Apparel" },
    { satisfaction: 3, orders: 4, spent: 150, age: 19, loyalty: "Standard", segment: "Books" },
    { satisfaction: 2, orders: 8, spent: 310, age: 31, loyalty: "Standard", segment: "Electronics" },
    { satisfaction: 5, orders: 48, spent: 4120, age: 38, loyalty: "Platinum", segment: "Apparel" },
    { satisfaction: 4, orders: 22, spent: 1150, age: 29, loyalty: "Gold", segment: "Home" },
    { satisfaction: 4, orders: 15, spent: 630, age: 45, loyalty: "Silver", segment: "Home" },
    { satisfaction: 1, orders: 2, spent: 45, age: 22, loyalty: "Standard", segment: "Books" },
    { satisfaction: 5, orders: 29, spent: 1850, age: 35, loyalty: "Gold", segment: "Electronics" },
    { satisfaction: 3, orders: 11, spent: 540, age: 28, loyalty: "Silver", segment: "Books" }
  ],
  reviews: [
    { feedback: "This analytical tool is amazing! It completely simplified my workspace. Highly recommend!", rating: 5, user: "Alice", module: "Regression" },
    { feedback: "Terrible experience, the regression formulas feel wrong, useless, and unhelpful.", rating: 1, user: "Bob", module: "Regression" },
    { feedback: "Good features, but the interface is a bit difficult and tedious to get running.", rating: 3, user: "Charlie", module: "EDA" },
    { feedback: "Awesome support and fast processing! Excited about the optimal clean metrics.", rating: 5, user: "David", module: "Clustering" },
    { feedback: "I feel totally lost and frustrated, struggling with standard setup bugs.", rating: 2, user: "Eva", module: "Clustering" },
    { feedback: "Absolutely loved the custom datasets. Beautiful, easy, and glad I bought it.", rating: 5, user: "Frank", module: "EDA" },
    { feedback: "Failing results, very bad experience, regret spending time on it.", rating: 1, user: "Grace", module: "Regression" },
    { feedback: "A huge defect in the core computing script. Quite unhappy.", rating: 1, user: "Harry", module: "Clustering" },
    { feedback: "Extremely happy. Optimal success and stunningly easy to use.", rating: 5, user: "Ivy", module: "EDA" },
    { feedback: "A bit difficult and confusing, but works well. Happy and satisfied overall.", rating: 4, user: "Jack", module: "EDA" },
    { feedback: "Unhelpful tutorial, broken layouts, and frustrating issues.", rating: 1, user: "Kate", module: "Clustering" },
    { feedback: "Beautiful precision. The correlation coefficient feature is excellent!", rating: 5, user: "Leo", module: "Regression" }
  ]
};

export default function DistributionVisualizer() {
  const { isDark } = useTheme();
  const fileInputRef = useRef(null);
  
  const [dataset, setDataset] = useState(SAMPLE_DATASETS.iris);
  const [datasetName, setDatasetName] = useState("Iris Flower Default Dataset");
  const [dragActive, setDragActive] = useState(false);
  const [parseError, setParseError] = useState("");
  const [notification, setNotification] = useState("");
  const [customDatasets, setCustomDatasets] = useState([]);
  
  // UI Selection State
  const [selectedNumColumn, setSelectedNumColumn] = useState("");
  const [selectedCatColumn, setSelectedCatColumn] = useState("");
  const [histogramBins, setHistogramBins] = useState(8);
  const [numericalChartView, setNumericalChartView] = useState("histogram"); // "histogram" | "descriptive" | "bellCurve"
  
  // Bivariate state
  const [scatterX, setScatterX] = useState("");
  const [scatterY, setScatterY] = useState("");

  // Regression state
  const [regressX, setRegressX] = useState("");
  const [regressY, setRegressY] = useState("");
  const [regressionPredictionInput, setRegressionPredictionInput] = useState("");
  const [isRegressionFitted, setIsRegressionFitted] = useState(true);

  // Fetch custom datasets on mount
  useEffect(() => {
    async function fetchCustomDatasets() {
      try {
        const docsRes = await fetch("/api/mongodb/documents?collection=uploaded_datasets");
        const docsData = await docsRes.json();
        if (docsData.success && docsData.documents) {
          setCustomDatasets(docsData.documents);
        }
      } catch (err) {
        console.error("Failed to load uploaded datasets from MongoDB:", err);
      }
    }
    fetchCustomDatasets();
  }, []);

  // Process data keys on dataset change
  const { numericalColumns, categoricalColumns, allColumns } = useMemo(() => {
    if (!dataset || dataset.length === 0) {
      return { numericalColumns: [], categoricalColumns: [], allColumns: [] };
    }
    const sample = dataset[0];
    const keys = Object.keys(sample);
    const numCols = [];
    const catCols = [];

    keys.forEach((key) => {
      // Check if values in this column are predominantly numerical
      const values = dataset.map((d) => d[key]).filter((v) => v !== undefined && v !== null && v !== "");
      
      let isNum = true;
      let numericHits = 0;
      
      values.slice(0, 30).forEach((val) => {
        const parsed = Number(val);
        if (!isNaN(parsed)) {
          numericHits++;
        }
      });
      
      // If at least 70% of non-empty values are parsable as numbers, treat as numerical
      if (values.length > 0 && (numericHits / Math.min(values.length, 30)) >= 0.70) {
        numCols.push(key);
      } else {
        catCols.push(key);
      }
    });

    return { 
      numericalColumns: numCols, 
      categoricalColumns: catCols, 
      allColumns: keys 
    };
  }, [dataset]);

  // Handle auto-selection of variables on loaded dataset change
  useEffect(() => {
    if (numericalColumns.length > 0) {
      setSelectedNumColumn(numericalColumns[0]);
      if (numericalColumns.length > 1) {
        setScatterX(numericalColumns[0]);
        setScatterY(numericalColumns[1]);
        setRegressX(numericalColumns[0]);
        setRegressY(numericalColumns[1]);
      } else {
        setScatterX(numericalColumns[0]);
        setScatterY(numericalColumns[0]);
        setRegressX(numericalColumns[0]);
        setRegressY(numericalColumns[0]);
      }
    } else {
      setSelectedNumColumn("");
      setScatterX("");
      setScatterY("");
      setRegressX("");
      setRegressY("");
    }

    if (categoricalColumns.length > 0) {
      setSelectedCatColumn(categoricalColumns[0]);
    } else {
      setSelectedCatColumn("");
    }
  }, [numericalColumns, categoricalColumns]);

  // --- INJECTED NLP SENTIMENT UTILITY LOGIC ---
  const POSITIVE_LEXICON = useMemo(() => [
    "amazing", "excited", "happy", "great", "optimal", "clean", "fun", "perfect", "good", "love", "awesome", 
    "simplify", "success", "successfully", "beautiful", "easy", "glad", "recommendation", "credibility", "interest", 
    "excellence", "excellent", "nice", "fantastic", "wonderful", "satisfied", "helpful", "precision", "highly", "recommend"
  ], []);

  const NEGATIVE_LEXICON = useMemo(() => [
    "tedious", "frustrated", "sad", "lost", "failing", "defect", "fail", "wrong", "issue", "bug", "crackling", 
    "unhelpful", "volatility", "unhappy", "difficult", "struggle", "struggling", "bad", "regret", "depressed", 
    "broken", "terrible", "poor", "hate", "useless", "confusing", "painful", "worst"
  ], []);

  const performNLPAnalysis = (text) => {
    const cleanText = String(text || "").toLowerCase().replace(/[^a-zA-Z\s]/g, "");
    const words = cleanText.split(/\s+/).filter(Boolean);

    const matchesPositive = [];
    const matchesNegative = [];

    words.forEach((w) => {
      // Direct prefix checks or exact word match for robust NLP
      if (POSITIVE_LEXICON.some(pos => w === pos || w.startsWith(pos))) {
        matchesPositive.push(w);
      } else if (NEGATIVE_LEXICON.some(neg => w === neg || w.startsWith(neg))) {
        matchesNegative.push(w);
      }
    });

    const score = matchesPositive.length - matchesNegative.length;
    const label = score > 0 ? "positive" : score < 0 ? "negative" : "neutral";

    return {
      score,
      label,
      matchesPositive: Array.from(new Set(matchesPositive)),
      matchesNegative: Array.from(new Set(matchesNegative)),
      wordLength: words.length,
    };
  };

  const stringColumns = useMemo(() => {
    if (!dataset || dataset.length === 0) return [];
    return allColumns.filter(col => {
      // Shouldn't be a numerical column
      if (numericalColumns.includes(col)) return false;
      return dataset.some(row => {
        const val = row[col];
        return typeof val === "string" && val.trim().length > 3;
      });
    });
  }, [allColumns, numericalColumns, dataset]);

  const [selectedSentimentTextColumn, setSelectedSentimentTextColumn] = useState("");

  useEffect(() => {
    if (stringColumns.length > 0) {
      // Find columns likely containing reviews/text, prioritizing longer text columns
      const sortedByTextLength = [...stringColumns].sort((a, b) => {
        const aSample = dataset.find(r => typeof r[a] === "string" && r[a].length > 3)?.[a] || "";
        const bSample = dataset.find(r => typeof r[b] === "string" && r[b].length > 3)?.[b] || "";
        return bSample.length - aSample.length;
      });
      setSelectedSentimentTextColumn(sortedByTextLength[0]);
    } else {
      setSelectedSentimentTextColumn("");
    }
  }, [stringColumns, dataset]);

  const sentimentAnalysisData = useMemo(() => {
    if (!selectedSentimentTextColumn || !dataset || dataset.length === 0) return [];
    return dataset.map((row, index) => {
      const text = row[selectedSentimentTextColumn];
      const analysis = performNLPAnalysis(text);
      return {
        ...row,
        __originalText: text,
        __index: index,
        __score: analysis.score,
        __label: analysis.label,
        __matchesPositive: analysis.matchesPositive,
        __matchesNegative: analysis.matchesNegative,
        __wordLength: analysis.wordLength
      };
    });
  }, [dataset, selectedSentimentTextColumn]);

  const sentimentChartData = useMemo(() => {
    if (sentimentAnalysisData.length === 0) return [];
    
    // Group by exact score to show frequency distribution
    const frequencyMap = {};
    sentimentAnalysisData.forEach(item => {
      const score = item.__score;
      frequencyMap[score] = (frequencyMap[score] || 0) + 1;
    });

    const scores = Object.keys(frequencyMap).map(Number);
    if (scores.length === 0) return [];
    const minScore = Math.min(...scores, -2);
    const maxScore = Math.max(...scores, 2);

    const chartPoints = [];
    for (let s = minScore; s <= maxScore; s++) {
      chartPoints.push({
        scoreLabel: s > 0 ? `+${s}` : `${s}`,
        scoreValue: s,
        count: frequencyMap[s] || 0,
        percentage: Math.round(((frequencyMap[s] || 0) / sentimentAnalysisData.length) * 100)
      });
    }
    return chartPoints;
  }, [sentimentAnalysisData]);

  const sentimentSummaryStats = useMemo(() => {
    if (sentimentAnalysisData.length === 0) return null;
    let positive = 0;
    let negative = 0;
    let neutral = 0;
    let totalScore = 0;

    sentimentAnalysisData.forEach(item => {
      totalScore += item.__score;
      if (item.__label === "positive") positive++;
      else if (item.__label === "negative") negative++;
      else neutral++;
    });

    const total = sentimentAnalysisData.length;
    return {
      positivePercent: Math.round((positive / total) * 100),
      neutralPercent: Math.round((neutral / total) * 100),
      negativePercent: Math.round((negative / total) * 100),
      positiveCount: positive,
      negativeCount: negative,
      neutralCount: neutral,
      avgScore: Number((totalScore / total).toFixed(2))
    };
  }, [sentimentAnalysisData]);

  // --- ORDINARY LEAST SQUARES (OLS) REGRESSION LOGIC ---
  const regressionAnalysis = useMemo(() => {
    if (!regressX || !regressY || !dataset || dataset.length < 2) {
      return null;
    }

    const xValues = dataset.map((d) => cleanNumberValue(d[regressX]));
    const yValues = dataset.map((d) => cleanNumberValue(d[regressY]));
    const n = dataset.length;

    let sumX = 0;
    let sumY = 0;
    let sumXY = 0;
    let sumXX = 0;
    let sumYY = 0;

    for (let i = 0; i < n; i++) {
      const x = xValues[i];
      const y = yValues[i];
      sumX += x;
      sumY += y;
      sumXY += x * y;
      sumXX += x * x;
      sumYY += y * y;
    }

    const meanX = sumX / n;
    const meanY = sumY / n;

    // slope m: Cov(X,Y)/Var(X)
    const slopeDenominator = n * sumXX - sumX * sumX;
    const slope = slopeDenominator === 0 ? 0 : (n * sumXY - sumX * sumY) / slopeDenominator;

    // intercept c
    const intercept = meanY - slope * meanX;

    // residuals sum of squares
    let rss = 0;
    let tss = 0;
    const fittedPoints = [];

    for (let i = 0; i < n; i++) {
      const x = xValues[i];
      const y = yValues[i];
      const yPred = slope * x + intercept;
      const residual = y - yPred;
      rss += residual * residual;
      tss += (y - meanY) * (y - meanY);

      fittedPoints.push({
        id: i + 1,
        x,
        y,
        yPred: Number(yPred.toFixed(4)),
        residual: Number(residual.toFixed(4)),
      });
    }

    const rSquared = tss === 0 ? 1 : 1 - rss / tss;
    const r = Math.sqrt(Math.max(0, rSquared)) * (slope >= 0 ? 1 : -1);
    const stdError = n <= 2 ? 0 : Math.sqrt(rss / (n - 2));

    // Standard error of the slope
    let sumSqDiffX = 0;
    for (let i = 0; i < n; i++) {
      sumSqDiffX += (xValues[i] - meanX) * (xValues[i] - meanX);
    }
    const seSlope = sumSqDiffX === 0 ? 0 : stdError / Math.sqrt(sumSqDiffX);
    const tStat = seSlope === 0 ? 0 : slope / seSlope;

    // Standard error of intercept
    const seIntercept = sumSqDiffX === 0 ? 0 : stdError * Math.sqrt((1 / n) + (meanX * meanX) / sumSqDiffX);
    const tStatIntercept = seIntercept === 0 ? 0 : intercept / seIntercept;

    const sortedPoints = [...fittedPoints].sort((a, b) => a.x - b.x);

    // Standard explanation / verbal summary
    let relationStrength = "negligible";
    const absR = Math.abs(r);
    if (absR >= 0.8) relationStrength = "extremely strong";
    else if (absR >= 0.6) relationStrength = "strong";
    else if (absR >= 0.4) relationStrength = "moderate";
    else if (absR >= 0.2) relationStrength = "weak";

    const direction = slope > 0 ? "positive" : "negative";

    return {
      slope,
      intercept,
      rSquared,
      adjustedRSquared: n <= 2 ? rSquared : 1 - ((1 - rSquared) * (n - 1)) / (n - 2),
      stdError,
      r,
      rss,
      tss,
      meanX,
      meanY,
      n,
      seSlope,
      tStat,
      seIntercept,
      tStatIntercept,
      points: fittedPoints,
      sortedPoints,
      relationStrength,
      direction
    };
  }, [regressX, regressY, dataset]);

  // Synchronize prediction inputs on regression change
  useEffect(() => {
    if (regressionAnalysis) {
      setRegressionPredictionInput(String(Number(regressionAnalysis.meanX.toFixed(2))));
    } else {
      setRegressionPredictionInput("");
    }
  }, [regressionAnalysis]);

  // Light/Dark Theme Color Map
  const themeColors = {
    grid: isDark ? "#1e293b" : "#e2e8f0",
    text: isDark ? "#94a3b8" : "#475569",
    accent: "#4f46e5", // Indigo-600
    success: "#10b981", // Emerald-500
    warning: "#f59e0b", // Amber-500
    danger: "#ef4444", // Red-550
    colors: ["#6366f1", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6", "#06b6d4", "#a855f7", "#22c55e"]
  };

  /**
   * Safe data point parser helper
   */
  const cleanNumberValue = (v) => {
    const val = Number(v);
    return isNaN(val) ? 0 : val;
  };

  /**
   * Numerical summary logic (Descriptive Statistics)
   */
  const numericalStatistics = useMemo(() => {
    if (!selectedNumColumn || !dataset || dataset.length === 0) return null;
    
    const values = dataset
      .map((d) => cleanNumberValue(d[selectedNumColumn]))
      .filter((v) => !isNaN(v))
      .sort((a, b) => a - b);

    if (values.length === 0) return null;

    const count = values.length;
    const min = values[0];
    const max = values[count - 1];
    const sum = values.reduce((acc, v) => acc + v, 0);
    const mean = sum / count;
    const range = max - min;

    // Median
    let median;
    const half = Math.floor(count / 2);
    if (count % 2 !== 0) {
      median = values[half];
    } else {
      median = (values[half - 1] + values[half]) / 2;
    }

    // Standard deviation
    const squareDiffs = values.map((val) => {
      const diff = val - mean;
      return diff * diff;
    });
    const avgSquareDiff = squareDiffs.reduce((acc, v) => acc + v, 0) / count;
    const stdDev = Math.sqrt(avgSquareDiff);

    // Mode
    const freq = {};
    let maxFreq = 0;
    let modeValue = null;
    values.forEach((v) => {
      freq[v] = (freq[v] || 0) + 1;
      if (freq[v] > maxFreq) {
        maxFreq = freq[v];
        modeValue = v;
      }
    });

    // Percentiles Q1 & Q3
    const q1 = values[Math.floor(count * 0.25)] || min;
    const q3 = values[Math.floor(count * 0.75)] || max;

    return {
      count,
      min,
      max,
      mean,
      median,
      q1,
      q3,
      stdDev,
      variance: avgSquareDiff,
      range,
      mode: maxFreq > 1 ? modeValue : "No Unique Mode"
    };
  }, [dataset, selectedNumColumn]);

  /**
   * Create accurate Histogram Bins for the active numerical variable
   */
  const histogramChartData = useMemo(() => {
    if (!selectedNumColumn || !numericalStatistics || dataset.length === 0) return [];
    
    const { min, max } = numericalStatistics;
    const values = dataset.map((d) => cleanNumberValue(d[selectedNumColumn]));
    
    const bins = [];
    const numBins = parseInt(histogramBins, 10) || 8;
    const range = max - min;
    
    if (range === 0) {
      return [{
        binLabel: `${min.toFixed(2)}`,
        frequency: values.length,
        cumulativePercent: 100
      }];
    }

    const binSize = range / numBins;

    // Initialize bins
    for (let i = 0; i < numBins; i++) {
      const start = min + i * binSize;
      const end = start + binSize;
      bins.push({
        start,
        end,
        label: `${start.toFixed(1)} - ${end.toFixed(1)}`,
        count: 0
      });
    }

    // Allocate values to proper bins
    values.forEach((val) => {
      let allocated = false;
      for (let i = 0; i < numBins; i++) {
        // Last bin is closed on both ends
        if (i === numBins - 1) {
          if (val >= bins[i].start && val <= bins[i].end) {
            bins[i].count++;
            allocated = true;
            break;
          }
        } else {
          if (val >= bins[i].start && val < bins[i].end) {
            bins[i].count++;
            allocated = true;
            break;
          }
        }
      }
      // Out-of-bounds protection fallback
      if (!allocated) {
        if (val < min) bins[0].count++;
        else if (val > max) bins[numBins - 1].count++;
      }
    });

    // Compute cumulative percentage distributions
    let cumulativeCount = 0;
    const totalCount = values.length;

    return bins.map((bin) => {
      cumulativeCount += bin.count;
      const cumulativePercent = Math.round((cumulativeCount / totalCount) * 100);
      return {
        binLabel: bin.label,
        frequency: bin.count,
        percent: Math.round((bin.count / totalCount) * 100),
        cumulativePercent
      };
    });
  }, [dataset, selectedNumColumn, numericalStatistics, histogramBins]);

  /**
   * Data preparation for the Descriptive Statistics Benchmarks Bar Chart
   */
  const descriptiveStatsChartData = useMemo(() => {
    if (!numericalStatistics) return [];
    const { min, q1, median, mean, q3, max, stdDev } = numericalStatistics;
    return [
      { name: "Minimum", value: Number(min.toFixed(3)), explanation: "The lowest starting point in the selected numeric range." },
      { name: "1st Quartile (Q1)", value: Number(q1.toFixed(3)), explanation: "The 25th percentile value - 25% of the values are below this." },
      { name: "Median (Q2)", value: Number(median.toFixed(3)), explanation: "The exact center value of your sorted data distribution." },
      { name: "Average (Mean)", value: Number(mean.toFixed(3)), explanation: "The sum of all records divided by their total count." },
      { name: "3rd Quartile (Q3)", value: Number(q3.toFixed(3)), explanation: "The 75th percentile value - 75% of the values are below this." },
      { name: "Maximum", value: Number(max.toFixed(3)), explanation: "The highest boundary in your active records." },
      { name: "Std Deviation", value: Number(stdDev.toFixed(3)), explanation: "Standard variance width measuring typical dispersion of data points." }
    ];
  }, [numericalStatistics]);

  /**
   * Data preparation for the Standard normal curve (Gaussian distribution fit)
   */
  const bellCurveChartData = useMemo(() => {
    if (!numericalStatistics) return [];
    const { mean, stdDev } = numericalStatistics;
    if (stdDev === 0) return [];

    const points = [];
    const steps = 40;
    const startX = mean - 3.2 * stdDev;
    const endX = mean + 3.2 * stdDev;
    const stepSize = (endX - startX) / steps;

    for (let i = 0; i <= steps; i++) {
      const x = startX + i * stepSize;
      const exponent = -0.5 * Math.pow((x - mean) / stdDev, 2);
      const density = (1 / (stdDev * Math.sqrt(2 * Math.PI))) * Math.exp(exponent);
      
      let sigmaLabel = "";
      // Label critical standard deviation reference lines
      if (Math.abs(x - (mean - 3 * stdDev)) < stepSize * 0.4) sigmaLabel = "-3σ";
      else if (Math.abs(x - (mean - 2 * stdDev)) < stepSize * 0.4) sigmaLabel = "-2σ";
      else if (Math.abs(x - (mean - 1 * stdDev)) < stepSize * 0.4) sigmaLabel = "-1σ";
      else if (Math.abs(x - mean) < stepSize * 0.4) sigmaLabel = "Mean (μ)";
      else if (Math.abs(x - (mean + 1 * stdDev)) < stepSize * 0.4) sigmaLabel = "+1σ";
      else if (Math.abs(x - (mean + 2 * stdDev)) < stepSize * 0.4) sigmaLabel = "+2σ";
      else if (Math.abs(x - (mean + 3 * stdDev)) < stepSize * 0.4) sigmaLabel = "+3σ";

      points.push({
        position: Number(x.toFixed(3)),
        density: Number(density.toFixed(6)),
        label: sigmaLabel
      });
    }
    return points;
  }, [numericalStatistics]);

  /**
   * Categorical unique value frequency maps
   */
  const categoricalChartData = useMemo(() => {
    if (!selectedCatColumn || !dataset || dataset.length === 0) return [];

    const counts = {};
    dataset.forEach((d) => {
      const val = d[selectedCatColumn] === undefined || d[selectedCatColumn] === null || d[selectedCatColumn] === ""
        ? "[Missing/Null]"
        : String(d[selectedCatColumn]);
      
      counts[val] = (counts[val] || 0) + 1;
    });

    const total = dataset.length;
    return Object.keys(counts).map((key) => ({
      name: key,
      value: counts[key],
      percentage: Math.round((counts[key] / total) * 100)
    })).sort((a, b) => b.value - a.value);
  }, [dataset, selectedCatColumn]);

  /**
   * Bivariate Pearson correlation logic + Scatter point array
   */
  const scatterMetricsAndData = useMemo(() => {
    if (!scatterX || !scatterY || !dataset || dataset.length === 0) {
      return { data: [], r: 0, rSquared: 0, correlationLabel: "N/A" };
    }

    const dataPoints = dataset.map((d, index) => ({
      id: index + 1,
      x: cleanNumberValue(d[scatterX]),
      y: cleanNumberValue(d[scatterY])
    }));

    const count = dataPoints.length;
    if (count < 2) {
      return { data: dataPoints, r: 0, rSquared: 0, correlationLabel: "Too few variables" };
    }

    // Compute Pearson R
    const xSum = dataPoints.reduce((acc, d) => acc + d.x, 0);
    const ySum = dataPoints.reduce((acc, d) => acc + d.y, 0);
    const xMean = xSum / count;
    const yMean = ySum / count;

    let num = 0;
    let denX = 0;
    let denY = 0;

    dataPoints.forEach((d) => {
      const diffX = d.x - xMean;
      const diffY = d.y - yMean;
      num += diffX * diffY;
      denX += diffX * diffX;
      denY += diffY * diffY;
    });

    const den = Math.sqrt(denX * denY);
    const r = den === 0 ? 0 : num / den;
    const rSquared = r * r;

    let corrLabel = "No Linear Correlation";
    const absR = Math.abs(r);
    if (absR >= 0.8) corrLabel = "Very Strong correlation";
    else if (absR >= 0.6) corrLabel = "Strong correlation";
    else if (absR >= 0.4) corrLabel = "Moderate correlation";
    else if (absR >= 0.2) corrLabel = "Weak correlation";

    const direction = r > 0 ? "Positive Correlation" : "Negative Correlation";
    const correlationLabel = absR >= 0.2 ? `${corrLabel} (${direction})` : corrLabel;

    return {
      data: dataPoints,
      r,
      rSquared,
      correlationLabel
    };
  }, [dataset, scatterX, scatterY]);

  /**
   * Trigger the native file browser pick logic
   */
  const handleSelectFileInput = () => {
    fileInputRef.current?.click();
  };

  /**
   * Process generic CSV string into JSON array of objects
   */
  const parseCSVFileString = (text, name) => {
    setParseError("");
    setNotification("");
    
    try {
      const rawLines = text.split(/\r?\n/).filter((l) => l.trim() !== "");
      if (rawLines.length < 2) {
        throw new Error("Dataset contains insufficient data (requires header row and data rows).");
      }

      // Simple regex pattern splits by commas but respects quotes
      const splitRowCSV = (row) => {
        const result = [];
        let item = "";
        let inQuotes = false;
        
        for (let i = 0; i < row.length; i++) {
          const char = row[i];
          if (char === '"') {
            inQuotes = !inQuotes;
          } else if (char === ',' && !inQuotes) {
            result.push(item.trim().replace(/^"|"$/g, ""));
            item = "";
          } else {
            item += char;
          }
        }
        result.push(item.trim().replace(/^"|"$/g, ""));
        return result;
      };

      const headers = splitRowCSV(rawLines[0]).map((h) => h.toLowerCase().trim().replace(/[\s\W]+/g, "_"));
      const finalArray = [];

      for (let i = 1; i < rawLines.length; i++) {
        const columns = splitRowCSV(rawLines[i]);
        if (columns.length === 0 || (columns.length === 1 && columns[0] === "")) continue;

        const rowObject = {};
        headers.forEach((header, index) => {
          const rawCell = columns[index] !== undefined ? columns[index].trim() : "";
          
          // Auto cast numerical strings
          if (rawCell === "") {
            rowObject[header] = null;
          } else if (!isNaN(Number(rawCell))) {
            rowObject[header] = Number(rawCell);
          } else if (rawCell.toLowerCase() === "true" || rawCell.toLowerCase() === "yes") {
            rowObject[header] = true;
          } else if (rawCell.toLowerCase() === "false" || rawCell.toLowerCase() === "no") {
            rowObject[header] = false;
          } else {
            rowObject[header] = rawCell;
          }
        });

        finalArray.push(rowObject);
      }

      if (finalArray.length === 0) {
        throw new Error("No readable records parsed from file rows.");
      }

      setDataset(finalArray);
      setDatasetName(name || "Uploaded Spreadsheet Metadata");
      setNotification(`Successfully parsed ${finalArray.length} records and ${headers.length} variable dimensions!`);
    } catch (err) {
      console.error(err);
      setParseError(err.message || "Failed to parse local CSV formatted sheet.");
    }
  };

  /**
   * Process uploaded JSON array of objects
   */
  const parseJSONFileString = (text, name) => {
    setParseError("");
    setNotification("");
    try {
      const parsed = JSON.parse(text);
      let records = [];
      
      if (Array.isArray(parsed)) {
        records = parsed;
      } else if (parsed && typeof parsed === "object") {
        // Fallback: If it's single object, wrap it, or check if it contains a root array key
        const keys = Object.keys(parsed);
        const arrayKey = keys.find((k) => Array.isArray(parsed[k]));
        if (arrayKey) {
          records = parsed[arrayKey];
        } else {
          records = [parsed];
        }
      }

      if (records.length === 0) {
        throw new Error("Target JSON element is empty or not in an array-like structure.");
      }

      setDataset(records);
      setDatasetName(name || "Uploaded JSON API payload");
      setNotification(`Cleared! Nested analytical stream parsed ${records.length} objects.`);
    } catch (err) {
      console.error(err);
      setParseError("Could not successfully parse valid raw JSON tokens. Ensure formatting is standard.");
    }
  };

  /**
   * File input event handler
   */
  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (evt) => {
      const contents = evt.target?.result;
      if (typeof contents === "string") {
        if (file.name.endsWith(".json")) {
          parseJSONFileString(contents, file.name);
        } else {
          parseCSVFileString(contents, file.name);
        }
      }
    };
    reader.readAsText(file);
  };

  /**
   * Drag-and-drop mechanics
   */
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
      const file = e.dataTransfer.files[0];
      const reader = new FileReader();
      
      reader.onload = (evt) => {
        const contents = evt.target?.result;
        if (typeof contents === "string") {
          if (file.name.endsWith(".json")) {
            parseJSONFileString(contents, file.name);
          } else {
            parseCSVFileString(contents, file.name);
          }
        }
      };
      reader.readAsText(file);
    }
  };

  /**
   * Load predefined sample helper
   */
  const loadPredefinedSample = (key, name) => {
    setDataset(SAMPLE_DATASETS[key]);
    setDatasetName(name);
    setParseError("");
    setNotification(`Switched to active preview: ${name}`);
  };

  return (
    <div id="distribution-visualizer-main" className="space-y-6">
      
      {/* Visual Header Grid Panel */}
      <div id="vis-hdr" className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mt-8 -mr-8 w-48 h-48 bg-indigo-500 rounded-full blur-3xl opacity-20 pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-extrabold uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" /> High-Performance Statistical EDA
            </div>
            <h1 className="text-2xl font-black md:text-3xl tracking-tight">
              Dataset Distribution Visualizer
            </h1>
            <p className="text-sm text-slate-305 leading-relaxed max-w-2xl">
              Inspect statistical frequencies, variance bounds, numerical CDF distributions, and Pearson correlation coefficients of custom datasets. Upload spreadsheets directly, or select standard sandboxed templates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-mono text-slate-400">Try sandboxed examples:</span>
            <button
              onClick={() => loadPredefinedSample("iris", "Iris Flower Dataset")}
              className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider rounded-lg border border-indigo-500/30 bg-indigo-550/10 hover:bg-indigo-500/20 text-indigo-305 transition-all cursor-pointer"
            >
              🌸 Iris Flowers
            </button>
            <button
              onClick={() => loadPredefinedSample("titanic", "Titanic Survivor Records")}
              className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider rounded-lg border border-emerald-500/30 bg-emerald-550/10 hover:bg-emerald-500/20 text-emerald-305 transition-all cursor-pointer"
            >
              🚢 Titanic Logs
            </button>
            <button
              onClick={() => loadPredefinedSample("ecommerce", "E-commerce Loyalty Metrics")}
              className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider rounded-lg border border-amber-500/30 bg-amber-550/10 hover:bg-amber-500/20 text-amber-305 transition-all cursor-pointer"
            >
              📈 Loyalty Sales
            </button>
            <button
              onClick={() => loadPredefinedSample("reviews", "Customer Feedback Sentiment Logs")}
              className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-wider rounded-lg border border-indigo-500/30 bg-indigo-550/10 hover:bg-indigo-500/20 text-indigo-305 transition-all cursor-pointer"
            >
              💬 Feedback Reviews
            </button>
          </div>
        </div>
      </div>

      {/* Upload and File Explorer Row */}
      <div id="upload-panel-row" className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Upload Hub Drop Target */}
        <div 
          id="dropzone-area"
          className={`lg:col-span-8 border-2 border-dashed rounded-2xl p-6 lg:p-8 flex flex-col items-center justify-center text-center transition-all cursor-pointer relative group ${
            dragActive 
              ? "border-indigo-600 bg-indigo-50/20 dark:bg-indigo-950/20" 
              : "border-slate-205 dark:border-slate-800 hover:border-indigo-500/60 hover:bg-slate-50/50 dark:hover:bg-slate-900/10 lg:min-h-[220px]"
          }`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={handleSelectFileInput}
        >
          <input
            id="hidden-uploader-picker"
            ref={fileInputRef}
            type="file"
            accept=".csv,.json"
            className="hidden"
            onChange={handleFileChange}
          />
          
          <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mb-3 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-6 h-6 animate-pulse" />
          </div>

          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Drag & Drop Dataset Spreadsheet
          </h3>
          <p className="text-xs text-slate-450 dark:text-slate-400 max-w-md mt-1 leading-relaxed">
            Support compliant standard <strong className="font-semibold text-slate-700 dark:text-slate-200">.csv</strong> tables or <strong className="font-semibold text-slate-700 dark:text-slate-200">.json</strong> arrays. Make sure your first row outlines the category label names.
          </p>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-lg text-[11px] font-bold text-indigo-600 dark:text-indigo-400 mt-4 shadow-xs">
            Or Click to Browse Local Files
          </div>

          {/* Feedback states */}
          {parseError && (
            <div className="absolute inset-x-4 bottom-3 mt-2 bg-red-50 dark:bg-red-955/20 border border-red-200 dark:border-red-900/30 p-2 rounded-lg flex items-center justify-center gap-1.5 text-red-700 dark:text-red-400 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{parseError}</span>
            </div>
          )}

          {notification && !parseError && (
            <div className="absolute inset-x-4 bottom-3 mt-2 bg-emerald-50 dark:bg-emerald-955/20 border border-emerald-200 dark:border-emerald-990/30 p-2 rounded-lg flex items-center justify-center gap-1.5 text-emerald-700 dark:text-emerald-400 text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notification}</span>
            </div>
          )}
        </div>

        {/* Selected Data Meta Summary Panel */}
        <div id="dataset-metadata-box" className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-2.5">
              <span className="text-xs text-slate-400 uppercase font-black tracking-wider">Active Workspace</span>
              <span className="px-2 py-0.5 bg-indigo-50 dark:bg-slate-800 text-indigo-700 dark:text-indigo-400 text-[9px] uppercase font-bold tracking-widest border border-indigo-100 dark:border-slate-700 rounded-md">Live parsed</span>
            </div>

            <div>
              <div className="text-xs text-slate-400">Current Dataset Name:</div>
              <div className="text-sm font-bold text-slate-850 dark:text-slate-100 truncate flex items-center gap-1.5 mt-0.5" title={datasetName}>
                <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                {datasetName}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850 rounded-xl p-3 text-center">
                <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Row Count</div>
                <div className="text-xl font-extrabold text-slate-800 dark:text-slate-200 mt-1">{dataset.length}</div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-950/40 border border-slate-100 dark:border-slate-850 rounded-xl p-3 text-center">
                <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Variables</div>
                <div className="text-xl font-extrabold text-slate-800 dark:text-slate-200 mt-1">{allColumns.length}</div>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Variables Signature</div>
              <div className="flex flex-wrap gap-1">
                {numericalColumns.map((col) => (
                  <span key={col} className="px-2 py-0.5 bg-amber-50 dark:bg-amber-955/20 border border-amber-200 dark:border-amber-900/30 text-amber-700 dark:text-amber-400 text-[10px] font-medium rounded-md">
                    #{col} (num)
                  </span>
                ))}
                {categoricalColumns.map((col) => (
                  <span key={col} className="px-2 py-0.5 bg-blue-50 dark:bg-blue-955/20 border border-blue-200 dark:border-blue-900/30 text-blue-700 dark:text-blue-400 text-[10px] font-medium rounded-md">
                    #{col} (cat)
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-850 mt-4 flex items-center justify-between">
            <span className="text-[10px] text-slate-400">Need standard iris structure?</span>
            <button
              onClick={() => {
                setDataset([]);
                setDatasetName("");
                setNotification("");
                setParseError("");
              }}
              disabled={dataset.length === 0}
              className="text-xs text-red-650 hover:text-red-540 disabled:opacity-40 font-bold flex items-center gap-1 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear Workspace
            </button>
          </div>
        </div>

      </div>

      {dataset.length > 0 ? (
        <div id="analytical-workbench" className="space-y-6">

          {/* MAIN COLUMN EXPLORER MODULE (NUMERICAL vs CATEGORICAL) */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">

            {/* NUMERICAL DISTRIBUTION ANALYSIS (HISTOGRAMS & STATISTICS) */}
            <div id="numerical-distribution-module" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 md:p-6 space-y-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-955/35 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                    1
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-850 dark:text-slate-100">
                      Continual Univariate Box & Histogram
                    </h2>
                    <p className="text-xs text-slate-400">Numerical features density & statistical summaries</p>
                  </div>
                </div>

                {/* Variable Dropdown */}
                {numericalColumns.length > 0 ? (
                  <div className="flex items-center gap-2">
                    <Sliders className="w-3.5 h-3.5 text-slate-400" />
                    <select
                      id="num-var-select"
                      value={selectedNumColumn}
                      onChange={(e) => setSelectedNumColumn(e.target.value)}
                      className="text-xs font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 p-2 rounded-lg text-slate-800 dark:text-slate-350"
                    >
                      {numericalColumns.map((col) => (
                        <option key={col} value={col}>
                          Column: {col}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <span className="text-xs text-red-500 font-semibold uppercase italic bg-red-50 p-1 rounded">No numerical variables detected!</span>
                )}
              </div>

              {selectedNumColumn && numericalStatistics ? (
                <div className="space-y-6">
                  {/* Summary Metric Badges */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
                      <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Arithmetic Mean (μ)</div>
                      <div className="text-base font-extrabold text-slate-850 dark:text-slate-100 mt-0.5 font-mono">
                        {numericalStatistics.mean.toFixed(3)}
                      </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
                      <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Sample Median</div>
                      <div className="text-base font-extrabold text-slate-850 dark:text-slate-100 mt-0.5 font-mono">
                        {numericalStatistics.median.toFixed(2)}
                      </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
                      <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Std Deviation (σ)</div>
                      <div className="text-base font-extrabold text-slate-850 dark:text-slate-100 mt-0.5 font-mono">
                        {numericalStatistics.stdDev.toFixed(3)}
                      </div>
                    </div>
                    <div className="bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-100 dark:border-slate-850">
                      <div className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Variance</div>
                      <div className="text-base font-extrabold text-slate-850 dark:text-slate-100 mt-0.5 font-mono">
                        {numericalStatistics.variance.toFixed(2)}
                      </div>
                    </div>
                  </div>

                       {/* Visualizer View Switcher Pills */}
                  <div className="flex bg-slate-100 dark:bg-slate-950 p-1.5 rounded-xl border border-slate-200/60 dark:border-slate-850 justify-center items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setNumericalChartView("histogram")}
                      className={`flex-1 py-1 px-2 text-[11px] sm:text-xs font-bold rounded-lg transition-all cursor-pointer text-center ${
                        numericalChartView === "histogram"
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                      }`}
                    >
                      📊 Histogram & Freq
                    </button>
                    <button
                      type="button"
                      onClick={() => setNumericalChartView("descriptive")}
                      className={`flex-1 py-1 px-2 text-[11px] sm:text-xs font-bold rounded-lg transition-all cursor-pointer text-center ${
                        numericalChartView === "descriptive"
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                      }`}
                    >
                      📈 Descriptive Benchmarks
                    </button>
                    <button
                      type="button"
                      onClick={() => setNumericalChartView("bellCurve")}
                      className={`flex-1 py-1 px-2 text-[11px] sm:text-xs font-bold rounded-lg transition-all cursor-pointer text-center ${
                        numericalChartView === "bellCurve"
                          ? "bg-indigo-600 text-white shadow-xs"
                          : "text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400"
                      }`}
                    >
                      🔔 Gaussian Normal Curve
                    </button>
                  </div>

                  {/* Histogram View Option Conditional Block */}
                  {numericalChartView === "histogram" && (
                    <>
                      {/* Histogram bins slide control */}
                      <div className="flex items-center justify-between bg-indigo-50/40 dark:bg-indigo-955/10 p-3 rounded-xl border border-indigo-100/50 dark:border-indigo-950/35">
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-755 dark:text-slate-350">
                          <Calculator className="w-4 h-4 text-indigo-500" />
                          Adjust Bins Frequency Partitioning:
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            id="bins-slider-ctrl"
                            type="range"
                            min="4"
                            max="20"
                            value={histogramBins}
                            onChange={(e) => setHistogramBins(parseInt(e.target.value, 10))}
                            className="w-24 sm:w-32 accent-indigo-600 scale-90"
                          />
                          <span className="font-mono text-xs font-bold text-indigo-700 bg-white dark:bg-slate-900 border px-2 py-0.5 rounded-lg">
                            {histogramBins} Bins
                          </span>
                        </div>
                      </div>

                      {/* Distribution Chart (Histogram Bar + Cumulative Line) */}
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-xs text-slate-450 dark:text-slate-505 font-semibold px-1">
                          <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 bg-indigo-650 rounded-sm"></span> Frequency Count (Bars)</span>
                          <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-rose-500 inline-block"></span> Cumulative % (Line)</span>
                        </div>
                        <div className="h-64 sm:h-72 w-full pt-2">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                              data={histogramChartData}
                              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke={themeColors.grid} />
                              <XAxis 
                                dataKey="binLabel" 
                                stroke={themeColors.text} 
                                fontSize={10} 
                                tickLine={false} 
                                tickMargin={8}
                              />
                              <YAxis 
                                yAxisId="left" 
                                stroke={themeColors.text} 
                                fontSize={10} 
                                tickLine={false}
                              />
                              <YAxis 
                                yAxisId="right" 
                                orientation="right" 
                                domain={[0, 100]}
                                stroke="#f43f5e" 
                                fontSize={10} 
                                tickLine={false}
                                unit="%"
                              />
                              <Tooltip 
                                contentStyle={{ 
                                  backgroundColor: isDark ? "#0f172a" : "#ffffff", 
                                  borderColor: themeColors.grid,
                                  borderRadius: "12px",
                                  fontSize: "11px"
                                }} 
                              />
                              <Bar 
                                yAxisId="left" 
                                dataKey="frequency" 
                                fill={themeColors.accent} 
                                radius={[4, 4, 0, 0]}
                                maxBarSize={50}
                              >
                                {histogramChartData.map((entry, index) => (
                                  <Cell 
                                    key={`cell-${index}`} 
                                    fill={index % 2 === 0 ? "url(#primaryGradient)" : "url(#secondaryGradient)"} 
                                  />
                                ))}
                              </Bar>
                              <Line 
                                yAxisId="right" 
                                type="monotone" 
                                dataKey="cumulativePercent" 
                                stroke="#f43f5e" 
                                strokeWidth={2.5} 
                                dot={{ r: 3 }}
                                activeDot={{ r: 5 }}
                              />
                              {/* Define Gradients */}
                              <defs>
                                <linearGradient id="primaryGradient" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor={themeColors.accent} stopOpacity={0.95}/>
                                  <stop offset="95%" stopColor={themeColors.accent} stopOpacity={0.4}/>
                                </linearGradient>
                                <linearGradient id="secondaryGradient" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.95}/>
                                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.4}/>
                                </linearGradient>
                              </defs>
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Descriptive summary stats bar chart */}
                  {numericalChartView === "descriptive" && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-450 dark:text-slate-505 font-semibold px-1">
                        <span>Descriptive Statistics Benchmarks</span>
                        <span className="font-mono text-[10px] text-indigo-650 dark:text-indigo-400">Values Comparison</span>
                      </div>
                      <div className="h-64 sm:h-72 w-full pt-1">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={descriptiveStatsChartData}
                            margin={{ top: 15, right: 10, left: -25, bottom: 25 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={themeColors.grid} />
                            <XAxis 
                              dataKey="name" 
                              stroke={themeColors.text} 
                              fontSize={9} 
                              tickLine={false} 
                              interval={0}
                              angle={-15}
                              tickMargin={10}
                            />
                            <YAxis 
                              stroke={themeColors.text} 
                              fontSize={9} 
                              tickLine={false}
                            />
                            <Tooltip 
                              content={({ active, payload }) => {
                                if (active && payload && payload.length) {
                                  const dataObj = payload[0].payload;
                                  return (
                                    <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-3 rounded-xl shadow-md max-w-xs text-xs space-y-1">
                                      <div className="flex items-center gap-1.5 font-bold text-slate-900 dark:text-slate-100">
                                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dataObj.color }}></span>
                                        {dataObj.name}
                                      </div>
                                      <div className="font-mono font-black text-indigo-650 dark:text-indigo-405 text-sm">
                                        {dataObj.value}
                                      </div>
                                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal">
                                        {dataObj.explanation}
                                      </p>
                                    </div>
                                  );
                                }
                                return null;
                              }}
                            />
                            <Bar 
                              dataKey="value" 
                              radius={[5, 5, 0, 0]}
                              maxBarSize={40}
                            >
                              {descriptiveStatsChartData.map((entry, index) => {
                                const colors = [
                                  "#3b82f6", // min -> blue-500
                                  "#60a5fa", // q1 -> blue-400
                                  "#10b981", // median -> emerald-500
                                  "#8b5cf6", // mean -> violet-500
                                  "#4f46e5", // q3 -> indigo-600
                                  "#ef4444", // max -> red-500
                                  "#f59e0b"  // stddev -> amber-500
                                ];
                                const col = colors[index % colors.length];
                                entry.color = col; // assign back for tooltip
                                return <Cell key={`cell-${index}`} fill={col} />;
                              })}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  )}

                  {/* Theoretical Standard normal density bell curve */}
                  {numericalChartView === "bellCurve" && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs text-slate-450 dark:text-slate-550 font-semibold px-1">
                        <span>Gaussian Density Curve Fit</span>
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 font-mono">
                          <span className="w-2 h-2 rounded-full bg-rose-550 inline-block"></span> μ={numericalStatistics.mean.toFixed(2)}, σ={numericalStatistics.stdDev.toFixed(2)}
                        </div>
                      </div>
                      <div className="h-64 sm:h-72 w-full pt-1">
                        {numericalStatistics.stdDev === 0 ? (
                          <div className="h-full flex items-center justify-center text-xs text-slate-400 italic">
                            Cannot fit a Normal Distribution curve. Standard deviation is zero.
                          </div>
                        ) : (
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart
                              data={bellCurveChartData}
                              margin={{ top: 15, right: 15, left: -25, bottom: 5 }}
                            >
                              <CartesianGrid strokeDasharray="3 3" stroke={themeColors.grid} />
                              <XAxis 
                                dataKey="position" 
                                stroke={themeColors.text} 
                                fontSize={9} 
                                tickLine={false} 
                                tickMargin={8}
                                type="number"
                                domain={["auto", "auto"]}
                              />
                              <YAxis 
                                stroke={themeColors.text} 
                                fontSize={9} 
                                tickLine={false}
                              />
                              <Tooltip 
                                content={({ active, payload }) => {
                                  if (active && payload && payload.length) {
                                    const dataObj = payload[0].payload;
                                    return (
                                      <div className="bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 p-2.5 rounded-xl shadow-md text-xs space-y-1">
                                        <div className="text-slate-400 uppercase text-[9px] font-bold tracking-wider">Gaussian Probability Fit</div>
                                        <div className="text-slate-850 dark:text-slate-100 font-bold">
                                          Value: <span className="font-mono text-indigo-600 dark:text-indigo-400">{dataObj.position}</span>
                                        </div>
                                        <div className="text-slate-850 dark:text-slate-100 font-semibold">
                                          Density: <span className="font-mono text-rose-500 dark:text-rose-400">{dataObj.density.toFixed(5)}</span>
                                        </div>
                                        {dataObj.label && (
                                          <div className="inline-block px-1.5 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-750 dark:text-indigo-400 text-[9px] rounded font-bold uppercase mt-1">
                                            Sigma Position: {dataObj.label}
                                          </div>
                                        )}
                                      </div>
                                    );
                                  }
                                  return null;
                                }}
                              />
                              <defs>
                                <linearGradient id="bellCurveGradient" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.6}/>
                                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.05}/>
                                </linearGradient>
                              </defs>
                              <Area 
                                type="monotone" 
                                dataKey="density" 
                                stroke="#f43f5e" 
                                strokeWidth={2.5}
                                fill="url(#bellCurveGradient)" 
                              />
                            </AreaChart>
                          </ResponsiveContainer>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Descriptive range table */}
                  <div className="grid grid-cols-3 gap-2 text-center pt-2">
                    <div className="px-2.5 py-2 bg-slate-50 dark:bg-slate-950/30 rounded-lg border border-slate-100 dark:border-slate-850">
                      <span className="text-[9px] uppercase tracking-wider text-slate-405 block font-semibold">Min</span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono mt-1 block">
                        {numericalStatistics.min.toFixed(2)}
                      </span>
                    </div>
                    <div className="px-2.5 py-2 bg-slate-50 dark:bg-slate-950/30 rounded-lg border border-slate-100 dark:border-slate-850">
                      <span className="text-[9px] uppercase tracking-wider text-slate-405 block font-semibold">Max</span>
                      <span className="text-xs font-bold text-slate-705 dark:text-slate-300 font-mono mt-1 block">
                        {numericalStatistics.max.toFixed(2)}
                      </span>
                    </div>
                    <div className="px-2.5 py-2 bg-slate-50 dark:bg-slate-950/30 rounded-lg border border-slate-100 dark:border-slate-850">
                      <span className="text-[9px] uppercase tracking-wider text-slate-405 block font-semibold">Skew / Range</span>
                      <span className="text-xs font-bold text-slate-700 dark:text-slate-300 font-mono mt-1 block">
                        {numericalStatistics.range.toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-48 flex items-center justify-center border border-dashed rounded-xl bg-slate-50/50 dark:bg-slate-950/10 text-slate-400 text-xs">
                  Provide numerical variables above to calculate continuous summary metrics
                </div>
              )}
            </div>

            {/* CATEGORICAL & FREQUENCY PIE CHARTS */}
            <div id="categorical-frequency-module" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 md:p-6 space-y-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-955/35 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
                    2
                  </div>
                  <div>
                    <h2 className="text-base font-extrabold text-slate-850 dark:text-slate-100">
                      Categorical Partitioning Fractions
                    </h2>
                    <p className="text-xs text-slate-400">Unique group frequencies, proportions & percentages</p>
                  </div>
                </div>

                {/* Variable Selector */}
                {categoricalColumns.length > 0 ? (
                  <div className="flex items-center gap-2">
                    <Sliders className="w-3.5 h-3.5 text-slate-400" />
                    <select
                      id="cat-var-select"
                      value={selectedCatColumn}
                      onChange={(e) => setSelectedCatColumn(e.target.value)}
                      className="text-xs font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 p-2 rounded-lg text-slate-800 dark:text-slate-350"
                    >
                      {categoricalColumns.map((col) => (
                        <option key={col} value={col}>
                          Column: {col}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <span className="text-xs text-indigo-500 font-semibold uppercase italic bg-indigo-50 p-1 rounded">No discrete columns found!</span>
                )}
              </div>

              {selectedCatColumn && categoricalChartData.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  
                  {/* Left Pie representation */}
                  <div className="md:col-span-7 h-56 sm:h-64 w-full relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={categoricalChartData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {categoricalChartData.map((entry, index) => (
                            <Cell 
                              key={`cell-${index}`} 
                              fill={themeColors.colors[index % themeColors.colors.length]} 
                            />
                          ))}
                        </Pie>
                        <Tooltip
                          contentStyle={{
                            backgroundColor: isDark ? "#0f172a" : "#ffffff",
                            borderColor: themeColors.grid,
                            borderRadius: "12px",
                            fontSize: "11px"
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    
                    {/* Ring internal label */}
                    <div className="absolute inset-0 flex flex-col justify-center items-center pointer-events-none">
                      <span className="text-[10px] uppercase font-black tracking-wider text-slate-400">Total Classes</span>
                      <span className="text-xl font-black text-slate-800 dark:text-slate-100 font-mono">
                        {categoricalChartData.length}
                      </span>
                    </div>
                  </div>

                  {/* Right frequency checklist */}
                  <div className="md:col-span-5 space-y-3 max-h-56 overflow-y-auto pr-1">
                    <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Partition Table</div>
                    <div className="space-y-2">
                      {categoricalChartData.slice(0, 8).map((cat, idx) => (
                        <div 
                          key={cat.name} 
                          className="bg-slate-50 dark:bg-slate-950/40 p-2.5 rounded-lg border border-slate-100 dark:border-slate-850 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span 
                              className="w-2.5 h-2.5 rounded-full shrink-0" 
                              style={{ backgroundColor: themeColors.colors[idx % themeColors.colors.length] }}
                            />
                            <span className="font-semibold text-slate-700 dark:text-slate-350 truncate">{cat.name}</span>
                          </div>
                          <div className="flex items-center gap-2 font-mono shrink-0">
                            <span className="text-slate-450">({cat.value} rows)</span>
                            <span className="font-extrabold text-slate-850 dark:text-indigo-400">{cat.percentage}%</span>
                          </div>
                        </div>
                      ))}
                      {categoricalChartData.length > 8 && (
                        <div className="text-[10px] text-slate-450 italic text-center p-1">
                          + {categoricalChartData.length - 8} additional classes truncated
                        </div>
                      )}
                    </div>
                  </div>

                </div>
              ) : (
                <div className="h-48 flex items-center justify-center border border-dashed rounded-xl bg-slate-50/50 dark:bg-slate-950/10 text-slate-400 text-xs">
                  Select a variable to calculate unique frequencies
                </div>
              )}
            </div>

          </div>

          {/* BIVARIATE SCATTERPOINT CORRELATION ANALYSIS (PEARSON COEFFICIENT) */}
          <div id="bivariate-scatterplot-correlation-card" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 md:p-6 space-y-6 shadow-xs">
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-955/35 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  3
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-850 dark:text-slate-100">
                    Bivariate Scatter Plot & Pearson Correlation ($r$)
                  </h2>
                  <p className="text-xs text-slate-400">Confirm linear covariance, relationships, and strength coefficients</p>
                </div>
              </div>

              {/* Var 1 and Var 2 choices */}
              {numericalColumns.length >= 2 ? (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Y-Axis:</span>
                    <select
                      id="scatter-y-select"
                      value={scatterY}
                      onChange={(e) => setScatterY(e.target.value)}
                      className="text-xs font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-205 p-1.5 rounded-lg text-slate-800 dark:text-slate-300"
                    >
                      {numericalColumns.map((col) => (
                        <option key={col} value={col}>#{col}</option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">X-Axis:</span>
                    <select
                      id="scatter-x-select"
                      value={scatterX}
                      onChange={(e) => setScatterX(e.target.value)}
                      className="text-xs font-semibold bg-slate-50 dark:bg-slate-950 border border-slate-205 p-1.5 rounded-lg text-slate-800 dark:text-slate-300"
                    >
                      {numericalColumns.map((col) => (
                        <option key={col} value={col}>#{col}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <span className="text-xs text-slate-450 italic">At least two numerical columns required to calculate coordinates.</span>
              )}

            </div>

            {/* Metrics Panel and Scatter point */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              
              <div className="lg:col-span-8 h-72 sm:h-80 w-full pt-1">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart margin={{ top: 10, right: 20, bottom: 20, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={themeColors.grid} />
                    <XAxis 
                      type="number" 
                      dataKey="x" 
                      name={scatterX} 
                      stroke={themeColors.text} 
                      fontSize={10} 
                      tickLine={false}
                      label={{ value: scatterX, position: 'insideBottom', offset: -10, fill: themeColors.text, fontSize: 10, fontWeight: "bold" }}
                    />
                    <YAxis 
                      type="number" 
                      dataKey="y" 
                      name={scatterY} 
                      stroke={themeColors.text} 
                      fontSize={10} 
                      tickLine={false}
                      label={{ value: scatterY, angle: -90, position: 'insideLeft', offset: 10, fill: themeColors.text, fontSize: 10, fontWeight: "bold" }}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: "3 3" }} 
                      contentStyle={{
                        backgroundColor: isDark ? "#0f172a" : "#ffffff",
                        borderColor: themeColors.grid,
                        borderRadius: "12px",
                        fontSize: "11px"
                      }}
                    />
                    <Scatter 
                      name="Row Records" 
                      data={scatterMetricsAndData.data} 
                      fill="#4f46e5"
                    >
                      {scatterMetricsAndData.data.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={scatterMetricsAndData.r >= 0 ? "#4f46e5" : "#f43f5e"} 
                          fillOpacity={0.7}
                          stroke={isDark ? "#ffffff" : "#000000"}
                          strokeWidth={0.5}
                          r={5}
                        />
                      ))}
                    </Scatter>
                  </ScatterChart>
                </ResponsiveContainer>
              </div>

              {/* Summary Stats explanation */}
              <div className="lg:col-span-4 space-y-4">
                
                <div className="bg-slate-50 dark:bg-slate-950/40 p-4 border border-slate-100 dark:border-slate-850/70 rounded-xl space-y-3 text-center lg:text-left">
                  <div className="text-[10px] text-slate-405 uppercase font-black tracking-wider">Correlation Strength</div>
                  <div className={`text-lg font-black ${
                    Math.abs(scatterMetricsAndData.r) >= 0.5 
                      ? "text-emerald-700 dark:text-emerald-400" 
                      : "text-slate-800 dark:text-slate-200"
                  }`}>
                    {scatterMetricsAndData.correlationLabel}
                  </div>

                  <div className="text-2xl font-black font-mono text-indigo-650 dark:text-indigo-400 flex items-baseline justify-center lg:justify-start gap-1">
                    <span className="text-xs font-semibold text-slate-400">r =</span> 
                    {scatterMetricsAndData.r.toFixed(4)}
                  </div>
                  
                  <div className="text-sm font-bold text-slate-500 font-mono flex items-baseline justify-center lg:justify-start gap-1">
                    <span className="text-[10px] text-slate-400 uppercase">R-Squared Coefficient (R²) =</span> 
                    {scatterMetricsAndData.rSquared.toFixed(4)}
                  </div>
                </div>

                <div className="text-xs text-slate-455 leading-relaxed bg-indigo-50/20 p-4 border border-indigo-100/30 rounded-xl space-y-2">
                  <div className="font-extrabold flex items-center gap-1.5 text-indigo-800 dark:text-indigo-400">
                    <TrendingUp className="w-4 h-4" /> Statistical Interpretation
                  </div>
                  <p id="bivariate-desc">
                    The Pearson $r$ value ranges between **-1.0** (perfect negative linear association) and **+1.0** (perfect positive linear correlation). An unexpected $r \approx 0$ indicates zero structural co-variance between the selected Y variable #{scatterY} and X variable #{scatterX}.
                  </p>
                </div>

              </div>

            </div>

          </div>

          {/* SECTION 4: SCROLLABLE DATA SPREADSHEET TABLE PREVIEW */}
          <div id="dynamic-dataset-spreadsheet-table" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 md:p-6 space-y-4 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-955/35 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  4
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-850 dark:text-slate-100">
                    Structured Spreadsheet Data Preview
                  </h2>
                  <p className="text-xs text-slate-400">Scrollable workspace repository grid of the first 20 records</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-slate-50 dark:bg-slate-950 text-slate-650 dark:text-slate-350 border border-slate-200 dark:border-slate-850 rounded-lg text-xs font-semibold font-mono flex items-center gap-1.5 shadow-3xs">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Showing first {Math.min(20, dataset.length)} of {dataset.length} total entries
                </span>
              </div>
            </div>

            {/* Variable Type Indicators Legend */}
            <div className="flex flex-wrap items-center gap-3 text-[10px] text-slate-450 dark:text-slate-500 pb-1">
              <span className="font-extrabold uppercase tracking-wider">Column Class Guide:</span>
              <span className="flex items-center gap-1 px-1.5 py-0.5 bg-amber-50 dark:bg-amber-955/20 border border-amber-200 dark:border-amber-900/20 text-amber-700 dark:text-amber-400 rounded">
                # Numerical variable
              </span>
              <span className="flex items-center gap-1 px-1.5 py-0.5 bg-blue-50 dark:bg-blue-955/20 border border-blue-200 dark:border-blue-900/20 text-blue-700 dark:text-blue-400 rounded">
                @ Categorical variable
              </span>
            </div>

            {/* Scrollable Container with Sticky Headers */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-inner bg-slate-50/20 dark:bg-slate-950/20">
              <div className="overflow-x-auto max-h-[380px] overflow-y-auto scrollbar-thin select-text">
                <table className="w-full text-left border-collapse table-auto">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950/70 border-b border-slate-200 dark:border-slate-800">
                      <th className="sticky top-0 left-0 z-20 bg-slate-100 dark:bg-slate-950 px-4 py-3 text-[11px] font-black text-slate-450 dark:text-slate-500 uppercase tracking-wider border-r border-slate-200 dark:border-slate-850">
                        Row ID
                      </th>
                      {allColumns.map((col) => {
                        const isNum = numericalColumns.includes(col);
                        return (
                          <th 
                            key={col} 
                            className="sticky top-0 z-10 bg-slate-50 dark:bg-slate-955/90 backdrop-blur-xs px-4 py-3 text-[11px] font-black uppercase tracking-wider text-slate-800 dark:text-slate-250 min-w-[140px]"
                          >
                            <div className="flex items-center gap-1.5">
                              <span className={`text-[10px] font-mono px-1 py-0.2 rounded font-extrabold ${
                                isNum 
                                  ? "bg-amber-100 dark:bg-amber-955/50 text-amber-700 dark:text-amber-400" 
                                  : "bg-blue-100 dark:bg-blue-955/50 text-blue-700 dark:text-blue-400"
                              }`}>
                                {isNum ? "#" : "@"}
                              </span>
                              <span className="truncate">{col}</span>
                            </div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-slate-850">
                    {dataset.slice(0, 20).map((row, index) => (
                      <tr 
                        key={index}
                        className="hover:bg-slate-100/50 dark:hover:bg-indigo-950/15 even:bg-slate-50/50 dark:even:bg-slate-950/10 transition-colors"
                      >
                        <td className="sticky left-0 bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-850 px-4 py-2.5 text-xs font-mono font-black text-slate-405 text-center">
                          {index + 1}
                        </td>
                        {allColumns.map((col) => {
                          const val = row[col];
                          const isNum = numericalColumns.includes(col);
                          
                          // Custom Formatting Logic based on Cell Data Class
                          let renderedCell;
                          if (val === null || val === undefined || val === "") {
                            renderedCell = (
                              <span className="text-slate-350 dark:text-slate-650 italic font-medium">null</span>
                            );
                          } else if (typeof val === "boolean") {
                            renderedCell = (
                              <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                                val 
                                  ? "bg-emerald-50 dark:bg-emerald-955/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/20" 
                                  : "bg-rose-50 dark:bg-rose-955/20 text-rose-700 dark:text-rose-400 border border-rose-100 dark:border-rose-900/20"
                              }`}>
                                {val ? "Yes" : "No"}
                              </span>
                            );
                          } else if (isNum) {
                            renderedCell = (
                              <span className="font-mono tracking-tight text-slate-705 dark:text-slate-300 font-medium">
                                {typeof val === "number" ? val.toLocaleString(undefined, { maximumFractionDigits: 5 }) : String(val)}
                              </span>
                            );
                          } else {
                            renderedCell = (
                              <span className="text-slate-800 dark:text-slate-300">
                                {String(val)}
                              </span>
                            );
                          }

                          return (
                            <td key={col} className="px-4 py-2.5 text-xs truncate max-w-xs">
                              {renderedCell}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Informational Hint Footer */}
            <div className="flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 pt-1">
              <span>Scroll horizontally to browse wider variable dimensions.</span>
              <span className="italic mt-1 sm:mt-0 font-medium">Tip: Clear raw workspace to upload custom spreadsheet configurations anytime.</span>
            </div>
          </div>

          {/* SECTION 5: DATASET TEXT SENTIMENT ANALYZER */}
          <div id="dataset-text-sentiment-analyzer" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 md:p-6 space-y-5 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-150 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold">
                  5
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-850 dark:text-slate-100">
                    Lexicon-Driven Text Sentiment Distribution
                  </h2>
                  <p className="text-xs text-slate-400">Natural Language Tokenizer scoring of textual dimensions</p>
                </div>
              </div>

              {/* Column Selection Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-455 dark:text-slate-500">Analyze Column:</span>
                {stringColumns.length > 0 ? (
                  <select
                    id="sentiment-column-select"
                    value={selectedSentimentTextColumn}
                    onChange={(e) => setSelectedSentimentTextColumn(e.target.value)}
                    className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    {stringColumns.map((col) => (
                      <option key={col} value={col}>
                        🔤 {col}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="px-2.5 py-1 bg-red-50 dark:bg-red-955/20 text-rose-655 dark:text-rose-450 border border-rose-100 dark:border-rose-950/30 rounded-lg text-xs font-semibold">
                    No text columns available
                  </span>
                )}
              </div>
            </div>

            {stringColumns.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-955/40 flex items-center justify-center text-slate-400 mx-auto">
                  <MessageSquare className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wide">No Eligible Text Sentences Found</h4>
                  <p className="text-xs text-slate-450 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                    This sentiment analysis algorithm scores text datasets. Load the <strong className="text-indigo-600 dark:text-indigo-400">💬 Feedback Reviews</strong> dataset in the header or upload a spreadsheet containing reviews, comments, or textual cells!
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                
                {/* Sentiment KPI Summary row */}
                {sentimentSummaryStats && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {/* Stat #1: Overall Score */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 text-center rounded-xl border border-slate-200/50 dark:border-slate-800/80 space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Avg Sentiment Score</span>
                      <div className={`text-xl font-black font-mono tracking-tight flex items-center justify-center gap-1.5 ${
                        sentimentSummaryStats.avgScore > 0 
                          ? "text-emerald-600 dark:text-emerald-400" 
                          : sentimentSummaryStats.avgScore < 0 
                            ? "text-rose-650 dark:text-rose-450" 
                            : "text-slate-600 dark:text-slate-400"
                      }`}>
                        {sentimentSummaryStats.avgScore > 0 ? `+${sentimentSummaryStats.avgScore}` : sentimentSummaryStats.avgScore}
                        {sentimentSummaryStats.avgScore > 0 ? (
                          <Smile className="w-5 h-5 text-emerald-500 shrink-0" />
                        ) : sentimentSummaryStats.avgScore < 0 ? (
                          <Frown className="w-5 h-5 text-rose-500 shrink-0" />
                        ) : (
                          <MessageSquare className="w-5 h-5 text-slate-400 shrink-0" />
                        )}
                      </div>
                    </div>

                    {/* Stat #2: Positive */}
                    <div className="p-4 bg-emerald-50/20 dark:bg-emerald-955/10 text-center rounded-xl border border-emerald-100/30 dark:border-emerald-900/10 space-y-0.5">
                      <span className="text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-450 tracking-wider">Positive Class</span>
                      <div className="text-xl font-black text-slate-850 dark:text-slate-100 font-mono tracking-tight">
                        {sentimentSummaryStats.positivePercent}%
                      </div>
                      <span className="text-[9px] text-slate-450 dark:text-slate-500">
                        ({sentimentSummaryStats.positiveCount} of {sentimentAnalysisData.length} records)
                      </span>
                    </div>

                    {/* Stat #3: Neutral */}
                    <div className="p-4 bg-slate-50 dark:bg-slate-950 text-center rounded-xl border border-slate-200/50 dark:border-slate-800/85 space-y-0.5">
                      <span className="text-[10px] uppercase font-bold text-slate-505 dark:text-slate-400 tracking-wider">Neutral Class</span>
                      <div className="text-xl font-black text-slate-850 dark:text-slate-100 font-mono tracking-tight">
                        {sentimentSummaryStats.neutralPercent}%
                      </div>
                      <span className="text-[9px] text-slate-455 dark:text-slate-500">
                        ({sentimentSummaryStats.neutralCount} of {sentimentAnalysisData.length} records)
                      </span>
                    </div>

                    {/* Stat #4: Negative */}
                    <div className="p-4 bg-rose-50/20 dark:bg-rose-955/10 text-center rounded-xl border border-rose-100/30 dark:border-rose-900/10 space-y-0.5">
                      <span className="text-[10px] uppercase font-bold text-rose-600 dark:text-rose-455 tracking-wider">Negative Class</span>
                      <div className="text-xl font-black text-slate-850 dark:text-slate-100 font-mono tracking-tight">
                        {sentimentSummaryStats.negativePercent}%
                      </div>
                      <span className="text-[9px] text-slate-450 dark:text-slate-500">
                        ({sentimentSummaryStats.negativeCount} of {sentimentAnalysisData.length} records)
                      </span>
                    </div>
                  </div>
                )}

                {/* Main Distribution Chart & Active Sentiment Rows Panel */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-1">
                  
                  {/* Left Column: Recharts Bar Chart of Scores */}
                  <div className="lg:col-span-7 bg-slate-50/40 dark:bg-slate-955/20 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-250 uppercase tracking-wide flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5" /> Score Frequency Distribution
                      </h4>
                      <span className="text-[10px] text-slate-400 font-mono">Net Sentiment Score Range</span>
                    </div>

                    <div className="h-[220px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                          data={sentimentChartData}
                          margin={{ top: 15, right: 10, left: -20, bottom: 5 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={themeColors.grid} />
                          <XAxis 
                            dataKey="scoreLabel" 
                            stroke={themeColors.text} 
                            fontSize={10} 
                            tickLine={false} 
                          />
                          <YAxis 
                            stroke={themeColors.text} 
                            fontSize={10} 
                            tickLine={false} 
                            precision={0} 
                          />
                          <Tooltip 
                            contentStyle={{
                              background: isDark ? "#0f172a" : "#ffffff",
                              borderColor: isDark ? "#334155" : "#e2e8f0",
                              borderRadius: "8px",
                              fontSize: "11px",
                              color: isDark ? "#f8fafc" : "#0f172a"
                            }}
                            cursor={{ fill: "rgba(99, 102, 241, 0.05)" }}
                          />
                          <Bar dataKey="count" radius={[5, 5, 0, 0]}>
                            {sentimentChartData.map((entry, idx) => {
                              // Dynamically color bars based on score value
                              const v = entry.scoreValue;
                              let fill = "#94a3b8"; // neutral (0)
                              if (v > 0) {
                                fill = "#10b981"; // green (positive)
                              } else if (v < 0) {
                                fill = "#f43f5e"; // red (negative)
                              }
                              return (
                                <Cell key={`cell-${idx}`} fill={fill} />
                              );
                            })}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <p className="text-[10px] text-slate-400 dark:text-slate-500 text-center leading-relaxed font-semibold">
                      Net score signifies the positive vocabulary count minus negative vocabulary hits. Symmetrical offsets align neutral baselines.
                    </p>
                  </div>

                  {/* Right Column: Active Record Highlights Tracing view */}
                  <div className="lg:col-span-5 bg-slate-50/40 dark:bg-slate-955/20 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/80 flex flex-col h-[280px]">
                    <div className="pb-2.5 border-b border-slate-200/50 dark:border-slate-850 flex items-center justify-between">
                      <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-250 uppercase tracking-wide flex items-center gap-1.5">
                        <MessageSquare className="w-3.5 h-3.5 text-indigo-500" /> Sentiment Term Log Tracing
                      </h4>
                      <span className="text-[10px] bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-1.5 py-0.5 font-bold font-mono rounded">NLP Trace</span>
                    </div>

                    {/* Scrollable Trace Panel */}
                    <div className="flex-1 overflow-y-auto scrollbar-thin divide-y divide-slate-100 dark:divide-slate-850/60 pt-2 pr-1 space-y-2">
                      {sentimentAnalysisData.slice(0, 12).map((record) => {
                        const score = record.__score;
                        
                        // Parse simple text highlighter
                        const words = String(record.__originalText || "").split(/(\s+)/);
                        const highlightedJSX = words.map((word, idx) => {
                          const clean = word.toLowerCase().replace(/[^a-z]/g, "");
                          if (POSITIVE_LEXICON.includes(clean)) {
                            return (
                              <span key={idx} className="bg-emerald-50 dark:bg-emerald-955/40 text-emerald-700 dark:text-emerald-400 font-extrabold px-1 rounded border border-emerald-100/20">
                                {word}
                              </span>
                            );
                          } else if (NEGATIVE_LEXICON.includes(clean)) {
                            return (
                              <span key={idx} className="bg-rose-50 dark:bg-rose-955/40 text-rose-700 dark:text-rose-450 font-extrabold px-1 rounded border border-rose-100/20">
                                {word}
                              </span>
                            );
                          }
                          return word;
                        });

                        return (
                          <div key={record.__index} className="py-2.5 text-xs flex flex-col gap-1">
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-[10px] font-mono font-black text-slate-400 dark:text-slate-500 uppercase">
                                Row #{record.__index + 1}
                              </span>
                              <div className="flex items-center gap-1.5">
                                {score > 0 ? (
                                  <span className="flex items-center gap-1 px-1.5 py-0.2 bg-emerald-50 dark:bg-emerald-955/20 text-emerald-700 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/20 text-[10px] font-bold rounded">
                                    <ThumbsUp className="w-2.5 h-2.5 animate-bounce" /> Score +{score}
                                  </span>
                                ) : score < 0 ? (
                                  <span className="flex items-center gap-1 px-1.5 py-0.2 bg-rose-50 dark:bg-rose-955/20 text-rose-700 dark:text-rose-450 border border-rose-100 dark:border-rose-900/20 text-[10px] font-bold rounded">
                                    <ThumbsDown className="w-2.5 h-2.5 text-rose-505" /> Score {score}
                                  </span>
                                ) : (
                                  <span className="flex items-center gap-1 px-1.5 py-0.2 bg-slate-100 dark:bg-slate-900 text-slate-650 dark:text-slate-400 border border-slate-200 dark:border-slate-800 text-[10px] font-medium rounded">
                                    Neu 0
                                  </span>
                                )}
                              </div>
                            </div>
                            <blockquote className="text-[11px] leading-relaxed text-slate-705 dark:text-slate-300 italic pl-2 border-l border-indigo-500/20 bg-slate-50/10 p-1.5 rounded">
                              "{highlightedJSX}"
                            </blockquote>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                </div>

              </div>
            )}
          </div>

          {/* SECTION 6: LINEAR REGRESSION MODELING */}
          <div id="linear-regression-modeling-section" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800/80 rounded-2xl p-5 md:p-6 space-y-5 shadow-xs">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-850 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-violet-100 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400 flex items-center justify-center font-bold">
                  6
                </div>
                <div>
                  <h2 className="text-base font-extrabold text-slate-850 dark:text-slate-100">
                    Interactive Ordinary Least Squares (OLS) Regression
                  </h2>
                  <p className="text-xs text-slate-400">Predict values, evaluate residual anomalies, and inspect continuous coefficient intercepts</p>
                </div>
              </div>

              {/* Independent and Dependent selectors */}
              {numericalColumns.length > 0 ? (
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-455 dark:text-slate-500">Dependent Variable (Y):</span>
                    <select
                      id="regress-y-select"
                      value={regressY}
                      onChange={(e) => setRegressY(e.target.value)}
                      className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-705 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    >
                      {numericalColumns.map((col) => (
                        <option key={col} value={col}>
                          🎯 {col}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold text-slate-455 dark:text-slate-500">Independent Variable (X):</span>
                    <select
                      id="regress-x-select"
                      value={regressX}
                      onChange={(e) => setRegressX(e.target.value)}
                      className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-705 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-violet-500"
                    >
                      {numericalColumns.map((col) => (
                        <option key={col} value={col}>
                          🧬 {col}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : null}
            </div>

            {numericalColumns.length === 0 ? (
              <div className="py-8 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-slate-50 dark:bg-slate-955/40 flex items-center justify-center text-slate-400 mx-auto">
                  <Calculator className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-xs font-extrabold text-slate-800 dark:text-slate-200 uppercase tracking-wide">No Continuous Regressors Available</h4>
                  <p className="text-xs text-slate-450 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                    OLS linear regression requires continuous numerical properties. Upload a compliant datasheet containing quantitative metrics to start modeling!
                  </p>
                </div>
              </div>
            ) : regressionAnalysis ? (
              <div className="space-y-6">
                
                {/* Visual Math Formula Representation */}
                <div className="p-4 bg-slate-50 dark:bg-slate-955/20 border border-slate-200/55 dark:border-slate-800 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="space-y-1 text-center md:text-left">
                    <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Estimated Model Equation</span>
                    <div className="text-sm font-bold text-slate-705 dark:text-slate-300 font-mono bg-white dark:bg-slate-950 px-3 py-1 rounded-lg border border-slate-100 dark:border-slate-850 inline-block">
                      <span className="text-violet-600 dark:text-violet-400 font-black">{regressY}</span> = ({regressionAnalysis.slope.toFixed(4)} × <span className="text-indigo-600 dark:text-indigo-400 font-black">{regressX}</span>) {regressionAnalysis.intercept >= 0 ? `+ ${regressionAnalysis.intercept.toFixed(4)}` : `- ${Math.abs(regressionAnalysis.intercept).toFixed(4)}`}
                    </div>
                  </div>
                  <div className="text-xs text-slate-450 dark:text-slate-400 leading-relaxed max-w-lg text-center md:text-left">
                    Our OLS model estimates that a single unit increase in <strong className="text-indigo-600 dark:text-indigo-400">{regressX}</strong> corresponds to a <strong className="text-violet-600 dark:text-violet-400">{Math.abs(regressionAnalysis.slope).toFixed(4)}</strong> unit {regressionAnalysis.slope >= 0 ? 'increase' : 'decrease'} in <strong className="text-violet-600 border-b border-dashed border-violet-500/40">{regressY}</strong>.
                  </div>
                </div>

                {/* Grid layout containing Plot, stats coefficients table, and dynamic predictor */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1">
                  
                  {/* Left part: Composed Chart of OLS trend line */}
                  <div className="lg:col-span-6 bg-slate-50/40 dark:bg-slate-955/20 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/80 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-extrabold text-slate-850 dark:text-slate-250 uppercase tracking-wide flex items-center gap-1.5">
                        <TrendingUp className="w-3.5 h-3.5" /> Fitted Regression & Actuals
                      </h4>
                      <span className="text-[10px] text-slate-400 font-mono">Bivariate Scatter with Trendline</span>
                    </div>

                    <div className="h-[250px] w-full pt-1">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart
                          data={regressionAnalysis.sortedPoints}
                          margin={{ top: 10, right: 10, left: -20, bottom: 10 }}
                        >
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={themeColors.grid} />
                          <XAxis 
                            type="number" 
                            dataKey="x" 
                            name={regressX} 
                            stroke={themeColors.text} 
                            fontSize={10} 
                            tickLine={false}
                            domain={['auto', 'auto']}
                          />
                          <YAxis 
                            type="number" 
                            dataKey="y" 
                            name={regressY} 
                            stroke={themeColors.text} 
                            fontSize={10} 
                            tickLine={false}
                            domain={['auto', 'auto']}
                          />
                          <Tooltip 
                            cursor={{ strokeDasharray: "3 3" }} 
                            contentStyle={{
                              background: isDark ? "#0f172a" : "#ffffff",
                              borderColor: isDark ? "#334155" : "#e2e8f0",
                              borderRadius: "8px",
                              fontSize: "11px",
                              color: isDark ? "#f8fafc" : "#0f172a"
                            }}
                          />
                          <Scatter 
                            name="Actual Row Values" 
                            dataKey="y" 
                            fill="#8b5cf6" 
                            fillOpacity={0.65} 
                          />
                          <Line 
                            name="OLS Regression Line" 
                            dataKey="yPred" 
                            stroke="#10b981" 
                            strokeWidth={3} 
                            dot={false} 
                            activeDot={false}
                          />
                          <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: '10px' }} />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="text-[10px] text-slate-450 dark:text-slate-500 font-medium text-center leading-relaxed">
                      Purple coordinates represent loaded table cells. The green solid line traces OLS predictions minimizing residual sum-of-squares (RSS = {regressionAnalysis.rss.toFixed(2)}).
                    </div>
                  </div>

                  {/* Right part: Split into diagnostic coefficient scores, and Live Predictive Simulator */}
                  <div className="lg:col-span-6 space-y-4 flex flex-col justify-between">
                    
                    {/* Diagnostics & Coefficients */}
                    <div className="bg-slate-50/40 dark:bg-slate-955/20 p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/80 space-y-3">
                      <h4 className="text-xs font-extrabold text-slate-850 dark:text-slate-250 uppercase tracking-wide flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5 text-violet-500" /> Coefficients Estimation table
                      </h4>
                      
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-200 dark:border-slate-800">
                              <th className="py-1 text-[10px] font-black uppercase text-slate-400">Parameter</th>
                              <th className="py-1 text-[10px] font-black uppercase text-slate-400 text-right">Estimate</th>
                              <th className="py-1 text-[10px] font-black uppercase text-slate-400 text-right">Std Error</th>
                              <th className="py-1 text-[10px] font-black uppercase text-slate-400 text-right">t-Stat</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-850 font-mono text-[11px] font-medium text-slate-700 dark:text-slate-350">
                            <tr>
                              <td className="py-1.5 font-bold text-slate-850 dark:text-slate-200">Intercept (β₀)</td>
                              <td className="py-1.5 text-right">{regressionAnalysis.intercept.toFixed(5)}</td>
                              <td className="py-1.5 text-right">{regressionAnalysis.seIntercept.toFixed(5)}</td>
                              <td className="py-1.5 text-right text-indigo-650 dark:text-indigo-400">{regressionAnalysis.tStatIntercept.toFixed(3)}</td>
                            </tr>
                            <tr>
                              <td className="py-1.5 font-bold text-slate-850 dark:text-slate-200">Slope (β₁ - {regressX})</td>
                              <td className="py-1.5 text-right">{regressionAnalysis.slope.toFixed(5)}</td>
                              <td className="py-1.5 text-right">{regressionAnalysis.seSlope.toFixed(5)}</td>
                              <td className="py-1.5 text-right text-indigo-650 dark:text-indigo-400">{regressionAnalysis.tStat.toFixed(3)}</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Diagnostic KPIs block */}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pt-1">
                        <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-100 dark:border-slate-850 text-center space-y-0.5">
                          <span className="text-[8px] uppercase font-black tracking-wider text-slate-400 block">R-Square (R²)</span>
                          <span className="text-sm font-black text-slate-800 dark:text-slate-200 block font-mono">{regressionAnalysis.rSquared.toFixed(4)}</span>
                        </div>
                        <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-100 dark:border-slate-850 text-center space-y-0.5">
                          <span className="text-[8px] uppercase font-black tracking-wider text-slate-400 block">Adjusted R²</span>
                          <span className="text-sm font-black text-slate-800 dark:text-slate-200 block font-mono">{regressionAnalysis.adjustedRSquared.toFixed(4)}</span>
                        </div>
                        <div className="p-2 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-100 dark:border-slate-850 text-center space-y-0.5">
                          <span className="text-[8px] uppercase font-black tracking-wider text-slate-400 block">Std Error (Sₑ)</span>
                          <span className="text-sm font-black text-slate-800 dark:text-slate-200 block font-mono">{regressionAnalysis.stdError.toFixed(4)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Interactive Live Predictive simulator tool */}
                    <div className="bg-indigo-50/10 dark:bg-indigo-950/15 p-4 rounded-xl border border-indigo-150/40 dark:border-indigo-900/30 space-y-4">
                      <div className="flex items-center justify-between border-b border-indigo-100/30 dark:border-indigo-950/40 pb-2">
                        <h4 className="text-xs font-extrabold text-indigo-800 dark:text-indigo-400 uppercase tracking-wide flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 shrink-0" /> Interactive Model Simulator
                        </h4>
                        <span className="text-[9px] bg-indigo-550/10 text-indigo-700 dark:text-indigo-400 px-2 py-0.5 rounded-full font-bold">Predictive playground</span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                        {/* Simulation variable Input field */}
                        <div className="md:col-span-6 space-y-1.5">
                          <label className="text-[10px] uppercase font-black tracking-wider text-slate-400 dark:text-slate-450 block" htmlFor="reg-predictor-input">
                            Input Value For {regressX}:
                          </label>
                          <div className="relative">
                            <input
                              id="reg-predictor-input"
                              type="number"
                              className="w-full pl-3 pr-10 py-1.5 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-black font-mono text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-violet-500"
                              value={regressionPredictionInput}
                              onChange={(e) => setRegressionPredictionInput(e.target.value)}
                              placeholder={`e.g. ${regressionAnalysis.meanX.toFixed(2)}`}
                            />
                            <button 
                              onClick={() => setRegressionPredictionInput(String(Number(regressionAnalysis.meanX.toFixed(2))))}
                              className="absolute right-2 top-1/2 -translate-y-1/2 text-[9px] font-bold text-indigo-600 bg-indigo-50 dark:bg-slate-800 dark:text-indigo-400 px-1.5 py-0.5 rounded cursor-pointer"
                              title="Reset value to average mean of quantitative sample"
                            >
                              Mean
                            </button>
                          </div>
                          <span className="text-[9px] text-slate-400 block">
                            Valid input range: [{Math.min(...dataset.map(d => cleanNumberValue(d[regressX]))).toFixed(2)}, {Math.max(...dataset.map(d => cleanNumberValue(d[regressX]))).toFixed(2)}]
                          </span>
                        </div>

                        {/* Calculated Predicted Y display */}
                        <div className="md:col-span-6 p-3 bg-white dark:bg-slate-950 border border-indigo-100/50 dark:border-indigo-900/40 rounded-xl text-center space-y-1 font-semibold">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">Predicted Output ({regressY}):</span>
                          <div className="text-xl font-black font-mono text-emerald-650 dark:text-emerald-450 tracking-tight">
                            {isNaN(Number(regressionPredictionInput)) ? (
                              <span className="text-xs text-rose-500 font-black font-sans uppercase">Invalid Input</span>
                            ) : (
                              (regressionAnalysis.slope * Number(regressionPredictionInput) + regressionAnalysis.intercept).toFixed(5)
                            )}
                          </div>
                          <span className="text-[9px] text-slate-450 block leading-relaxed font-semibold">
                            Equation: Ŷ = ({regressionAnalysis.slope.toFixed(3)} * X) + {regressionAnalysis.intercept.toFixed(3)}
                          </span>
                        </div>
                      </div>
                    </div>

                  </div>

                </div>

              </div>
            ) : (
              <div className="py-8 text-center text-xs text-slate-450 dark:text-slate-500 italic font-semibold">
                Unable to compile OLS regression data from current dataset selection. Check for missing cell variables.
              </div>
            )}
          </div>

        </div>
      ) : (
        <div id="visualizer-empty-stage" className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-2xl p-12 text-center max-w-2xl mx-auto space-y-4 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-950 mx-auto flex items-center justify-center text-slate-400">
            <UploadCloud className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-base text-slate-800 dark:text-slate-200">No Loaded Data in Workspace</h3>
            <p className="text-xs text-slate-450 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              Drag-and-drop a dataset file, or select any of our standard interactive sandbox templates in the header section above to load instant statistical distributions!
            </p>
          </div>
        </div>
      )}

    </div>
  );
}
