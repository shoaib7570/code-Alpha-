import { useState, useMemo, useEffect } from "react";
import { SOCIAL_MEDIA_FEEDS } from "../types";
import { ThumbsUp, ThumbsDown, AlignLeft, Send, Sparkles, Filter } from "lucide-react";

export default function SentimentAnalyzer() {
  const [posts] = useState(SOCIAL_MEDIA_FEEDS);
  const [filterType, setFilterType] = useState("All");
  const [customText, setCustomText] = useState("");
  
  const [activeAnalysisText, setActiveAnalysisText] = useState(
    "Bridging academic theory and industry expectations at Code Alpha has been amazing. Learning regression was easy and fun!"
  );

  useEffect(() => {
    const handleShortcut = (e) => {
      if (e.detail?.activeTab === "p6") {
        if (customText.trim()) {
          setActiveAnalysisText(customText);
          setCustomText("");
        } else {
          // Select a random student feedback log to run
          const randomIndex = Math.floor(Math.random() * posts.length);
          const randPost = posts[randomIndex];
          if (randPost) {
            setActiveAnalysisText(randPost.text);
          }
        }
      }
    };
    window.addEventListener("run-active-model", handleShortcut);
    return () => window.removeEventListener("run-active-model", handleShortcut);
  }, [customText, posts]);

  // Sentiment Lexicon lists for interactive NLP tokenization
  const POSITIVE_LEXICON = ["amazing", "excited", "happy", "great", "optimal", "clean", "fun", "perfect", "good", "love", "awesome", "simplify", "success", "successfully", "beautiful", "easy", "glad", "recommendation", "credibility", "interest", "excellence"];
  const NEGATIVE_LEXICON = ["tedious", "frustrated", "sad", "lost", "failing", "defect", "fail", "wrong", "issue", "bug", "crackling", "unhelpful", "volatility", "unhappy", "difficult", "struggle", "struggling", "bad", "regret", "depressed", "broken"];

  // Lexicon analysis calculation engine
  const performNLPAnalysis = (text) => {
    const cleanText = text.toLowerCase().replace(/[^a-zA-Z\s]/g, "");
    const words = cleanText.split(/\s+/).filter(Boolean);

    const matchesPositive = [];
    const matchesNegative = [];

    words.forEach((w) => {
      if (POSITIVE_LEXICON.includes(w)) {
        matchesPositive.push(w);
      } else if (NEGATIVE_LEXICON.includes(w)) {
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

  const activeAnalysisResult = useMemo(() => {
    return performNLPAnalysis(activeAnalysisText);
  }, [activeAnalysisText]);

  // Handle custom submit
  const analyzeCustomSentence = (e) => {
    e.preventDefault();
    if (!customText.trim()) return;
    setActiveAnalysisText(customText);
    setCustomText("");
  };

  // Filter existing feeds
  const filteredFeeds = useMemo(() => {
    return posts.filter((p) => {
      if (filterType === "All") return true;
      const res = performNLPAnalysis(p.text);
      return res.label === filterType.toLowerCase();
    });
  }, [posts, filterType]);

  // Aggregate stats
  const feedAggregateStats = useMemo(() => {
    let positive = 0;
    let negative = 0;
    let neutral = 0;

    posts.forEach((p) => {
      const res = performNLPAnalysis(p.text);
      if (res.label === "positive") positive += 1;
      else if (res.label === "negative") negative += 1;
      else neutral += 1;
    });

    const total = posts.length || 1;
    return {
      positivePercent: Math.round((positive / total) * 100),
      neutralPercent: Math.round((neutral / total) * 100),
      negativePercent: Math.round((negative / total) * 105) > 100 ? 100 : Math.round((negative / total) * 100),
      positiveCount: positive,
      negativeCount: negative,
      neutralCount: neutral,
    };
  }, [posts]);

  // Inline element highlight renderer
  const renderHighlightedText = (text) => {
    const words = text.split(/(\s+)/); // keep whitespace
    return words.map((word, idx) => {
      const clean = word.toLowerCase().replace(/[^a-z]/g, "");
      if (POSITIVE_LEXICON.includes(clean)) {
        return (
          <span key={idx} className="bg-emerald-100 text-emerald-800 px-1 py-0.5 rounded-sm font-bold border border-emerald-200" title="Positive lexicon match">
            {word}
          </span>
        );
      } else if (NEGATIVE_LEXICON.includes(clean)) {
        return (
          <span key={idx} className="bg-red-100 text-red-800 px-1 py-0.5 rounded-sm font-bold border border-red-200" title="Negative lexicon match">
            {word}
          </span>
        );
      }
      return <span key={idx}>{word}</span>;
    });
  };

  return (
    <div id="sentiment-analyzer-root" className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      
      {/* NLP Sandbox playground */}
      <div id="nlp-sandbox-card" className="lg:col-span-2 bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-6">
        <div id="nlp-header-row" className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h3 id="nlp-title" className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Sparkles className="w-4.5 h-4.5 text-indigo-600" /> NLP Lexicon Sentiment Playground
            </h3>
            <p id="nlp-sub" className="text-[11px] text-slate-400">Paste comments or tweets below to trace parsed dictionary hits</p>
          </div>
        </div>

        {/* Live Highlight view */}
        <div id="highlight-sandbox" className="p-5 bg-slate-50 border border-slate-150 rounded-2xl relative space-y-3">
          <p id="highlight-heading" className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Dynamic Tokenizer Matcher view</p>
          <blockquote id="highlighted-lyrics" className="text-sm text-slate-700 italic leading-relaxed whitespace-pre-wrap">
            {renderHighlightedText(activeAnalysisText)}
          </blockquote>
        </div>

        {/* Breakdown of findings */}
        <div id="analysis-pills-row" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div id="polarity-score-card" className="bg-slate-55 p-4 rounded-xl border border-slate-100 flex flex-col justify-between">
            <span className="text-[9px] uppercase font-bold text-slate-400 block">Polarity Compound Score</span>
            <div className="flex items-center gap-2 mt-2">
              <span className="text-xl font-black font-mono text-slate-800">
                {activeAnalysisResult.score > 0 ? `+${activeAnalysisResult.score}` : activeAnalysisResult.score}
              </span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                activeAnalysisResult.label === "positive"
                  ? "bg-emerald-100 text-emerald-800"
                  : activeAnalysisResult.label === "negative"
                  ? "bg-rose-100 text-rose-800"
                  : "bg-slate-200 text-slate-700"
              }`}>
                {activeAnalysisResult.label}
              </span>
            </div>
          </div>

          <div id="positive-match-card" className="bg-slate-55 p-4 rounded-xl border border-slate-100">
            <span className="text-[9px] uppercase font-bold text-slate-400 block flex items-center gap-1">
              <ThumbsUp className="w-3.5 h-3.5 text-emerald-600" /> Positive Hits ({activeAnalysisResult.matchesPositive.length})
            </span>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {activeAnalysisResult.matchesPositive.map((w, i) => (
                <span key={i} className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-lg border border-emerald-100 font-mono font-bold capitalize">{w}</span>
              ))}
              {activeAnalysisResult.matchesPositive.length === 0 && <span className="text-[10px] text-slate-400 italic">None matched</span>}
            </div>
          </div>

          <div id="negative-match-card" className="bg-slate-55 p-4 rounded-xl border border-slate-100">
            <span className="text-[9px] uppercase font-bold text-slate-400 block flex items-center gap-1">
              <ThumbsDown className="w-3.5 h-3.5 text-rose-600" /> Negative Hits ({activeAnalysisResult.matchesNegative.length})
            </span>
            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {activeAnalysisResult.matchesNegative.map((w, i) => (
                <span key={i} className="text-[10px] bg-rose-50 text-rose-700 px-2 py-0.5 rounded-lg border border-rose-100 font-mono font-bold capitalize">{w}</span>
              ))}
              {activeAnalysisResult.matchesNegative.length === 0 && <span className="text-[10px] text-slate-400 italic">None matched</span>}
            </div>
          </div>
        </div>

        {/* Input Text Box Form */}
        <form id="custom-sentence-form" onSubmit={analyzeCustomSentence} className="pt-4 border-t border-slate-100 space-y-3">
          <div id="sentence-input-box" className="space-y-1.5 flex-1 text-xs">
            <label htmlFor="sentence-input" className="text-slate-400 font-semibold block uppercase">Test custom sentence</label>
            <textarea
              id="sentence-input"
              rows={2}
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="e.g. The web app crashed on startup, which was highly unhelpful. But the technical helper guide was exciting..."
              className="w-full bg-slate-50 border border-slate-200 focus:outline-hidden rounded-xl p-3 text-slate-800 text-xs font-semibold"
            />
          </div>
          <button
            id="sentence-submit-btn"
            type="submit"
            className="w-full py-2.5 bg-indigo-650 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <Send className="w-3.5 h-3.5" /> Parse Text Sentiment Polarity
          </button>
        </form>
      </div>

      {/* Aggregate metrics and search database column */}
      <div id="sentiment-right-column" className="space-y-6">
        
        {/* Aggregated totals */}
        <div id="nlp-aggregates-card" className="bg-slate-50 border border-slate-150 p-5 rounded-2xl space-y-3">
          <h4 id="aggregates-heading" className="font-bold text-xs text-slate-700 flex items-center gap-1.5">
            <AlignLeft className="w-4.5 h-4.5 text-slate-600" /> Corpus Sentiment Allocations
          </h4>
          <div id="aggregates-bars" className="space-y-3.5 text-xs text-slate-500 font-semibold">
            <div id="bar-positive" className="space-y-1">
              <div className="flex justify-between">
                <span className="text-emerald-700 font-bold block">Positive posts Ratio:</span>
                <span>{feedAggregateStats.positivePercent}% ({feedAggregateStats.positiveCount})</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${feedAggregateStats.positivePercent}%` }} />
              </div>
            </div>

            <div id="bar-neutral" className="space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-600 font-bold block">Neutral posts Ratio:</span>
                <span>{feedAggregateStats.neutralPercent}% ({feedAggregateStats.neutralCount})</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-slate-400 rounded-full" style={{ width: `${feedAggregateStats.neutralPercent}%` }} />
              </div>
            </div>

            <div id="bar-negative" className="space-y-1">
              <div className="flex justify-between">
                <span className="text-rose-700 font-bold block">Negative posts Ratio:</span>
                <span>{feedAggregateStats.negativePercent}% ({feedAggregateStats.negativeCount})</span>
              </div>
              <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: `${feedAggregateStats.negativePercent}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Interactive feed list */}
        <div id="nlp-feed-card" className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col h-[356px] overflow-hidden">
          <div id="feed-header-row" className="flex items-center justify-between pb-3 border-b border-slate-100 shrink-0">
            <h4 id="feed-heading" className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Filter className="w-4 h-4 text-blue-600" /> Corpus Feeds Selector
            </h4>
            
            <select
              id="feed-picker-filter"
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="text-[10px] bg-slate-50 border border-slate-200 rounded-lg p-1.5 py-0.5 text-slate-600 font-bold"
            >
              <option value="All">All types</option>
              <option value="Positive">Positive</option>
              <option value="Neutral">Neutral</option>
              <option value="Negative">Negative</option>
            </select>
          </div>

          <div id="feed-list" className="flex-1 overflow-y-auto py-2 divide-y divide-slate-100 text-xs text-slate-600 scrollbar-thin">
            {filteredFeeds.map((feed, idx) => {
              const res = performNLPAnalysis(feed.text);
              return (
                <button
                  id={`feed-item-${feed.id}`}
                  key={idx}
                  onClick={() => setActiveAnalysisText(feed.text)}
                  type="button"
                  className="w-full py-3 text-left hover:bg-slate-55/65 px-2.5 rounded-xl block transition-colors cursor-pointer group"
                >
                  <div id={`feed-meta-${feed.id}`} className="flex items-center justify-between">
                    <span className="font-bold text-slate-800 group-hover:text-indigo-650">{feed.username}</span>
                    <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded-full uppercase ${
                      res.label === "positive"
                        ? "bg-emerald-50 border border-emerald-100 text-emerald-700"
                        : res.label === "negative"
                        ? "bg-rose-50 border border-rose-100 text-rose-700"
                        : "bg-slate-150 text-slate-600"
                    }`}>
                      {res.label}
                    </span>
                  </div>
                  <p id={`feed-text-${feed.id}`} className="text-[11px] leading-tight text-slate-400 mt-1 truncate">{feed.text}</p>
                </button>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
