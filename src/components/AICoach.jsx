import { useState } from "react";
import { Sparkles, Code, Video, Bot, Send, Copy, Check, Info, Loader2, RefreshCw } from "lucide-react";

export default function AICoach({ projectId, projectTitle, context }) {
  const [messages, setMessages] = useState([
    {
      role: "coach",
      text: `Hello there! I'm your Code Alpha AI Coach. 🌸 

I can explain the statistical foundations of **${projectTitle}**, provide you with complete Python scripts using libraries specified in your guidelines (like Scikit-Learn, Pandas, NumPy, or NLTK), or help you plan your required LinkedIn video presentation.

What can I assist you with today?`,
    },
  ]);
  const [inputVal, setInputVal] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const quickPrompts = [
    { label: "Generate local Python code", text: "Please generate a complete, pristine Python code script to reproduce this project using Scikit-Learn/Pandas/Matplotlib. Include mock data or comments on how to load CSV, data clean, visualize, and train.", icon: Code },
    { label: "Explain mathematical foundation", text: "What are the core mathematical or statistical concepts behind this project? Please explain them simply with a focus on real-world industry application.", icon: Info },
    { label: "Tips for my LinkedIn video", text: "I need to record a short demonstration video of my work on this project to post on LinkedIn. What are the best talking points, outline, and hashtags I should use to impress managers?", icon: Video },
  ];

  const handleSend = async (messageText) => {
    if (!messageText.trim() || isLoading) return;

    const newMessages = [...messages, { role: "user", text: messageText }];
    setMessages(newMessages);
    setInputVal("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/ai-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId,
          prompt: messageText,
          context,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to contact academic coach backend.");
      }

      setMessages((prev) => [...prev, { role: "coach", text: data.text }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "coach",
          text: `⚠️ **Tutor system error**: ${err.message || "Make sure your API key is configured in the Settings > Secrets menu in the settings panel."}`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const copyToClipboard = (text, msgIdx) => {
    navigator.clipboard.writeText(text);
    setCopiedId(msgIdx);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const formatText = (text) => {
    const parts = text.split("```");
    return parts.map((part, idx) => {
      if (idx % 2 === 1) {
        const lines = part.split("\n");
        const lang = lines[0].trim();
        const code = lines.slice(1).join("\n");
        return (
          <div key={idx} className="my-4 border border-slate-700/60 rounded-xl overflow-hidden shadow-xs">
            <div className="bg-slate-800 px-4 py-1.5 flex justify-between items-center text-xs text-slate-300 font-mono border-b border-slate-700/60">
              <span>{lang || "code"}</span>
              <button
                onClick={() => copyToClipboard(code, idx)}
                type="button"
                className="hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
               >
                {copiedId === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                {copiedId === idx ? "Copied" : "Copy"}
              </button>
            </div>
            <pre className="bg-slate-900 p-4 text-xs font-mono text-emerald-400 overflow-x-auto whitespace-pre leading-relaxed">
              <code>{code}</code>
            </pre>
          </div>
        );
      } else {
        return (
          <div key={idx} className="whitespace-pre-wrap leading-relaxed space-y-2">
            {part.split("\n\n").map((para, pIdx) => {
              if (para.startsWith("-") || para.startsWith("*")) {
                return (
                  <ul key={pIdx} className="list-disc list-inside pl-2 space-y-1 my-2">
                    {para.split("\n").map((li, lIdx) => (
                      <li key={lIdx}>{li.replace(/^[-*]\s*/, "")}</li>
                    ))}
                  </ul>
                );
              }
              return <p key={pIdx}>{para}</p>;
            })}
          </div>
        );
      }
    });
  };

  return (
    <div id="ai-coach-card" className="bg-slate-900 text-slate-100 rounded-3xl p-6 shadow-xl border border-slate-800 flex flex-col h-[580px] overflow-hidden">
      {/* Header */}
      <div id="ai-coach-header" className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-indigo-600/15 border border-indigo-500/30 rounded-xl text-indigo-400 shrink-0">
            <Bot className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="font-bold text-sm tracking-wide text-slate-200">Code Alpha AI Coach</h3>
            <p className="text-[10px] text-indigo-400 font-medium">Expert Academic Grounding Assistant</p>
          </div>
        </div>
        <button
          onClick={() => setMessages([{ role: "coach", text: "Academy Coach session reset. Ask me anything!" }])}
          type="button"
          title="Reset tutor chat logs"
          className="text-slate-500 hover:text-slate-300 transition-colors p-1.5 rounded-lg hover:bg-slate-800"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Messages */}
      <div id="ai-coach-body" className="flex-1 overflow-y-auto py-4 space-y-4 pr-1 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((msg, idx) => (
          <div
            id={`ai-coach-msg-${idx}`}
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-xs leading-relaxed border ${
                msg.role === "user"
                  ? "bg-indigo-600 text-white border-indigo-500 rounded-br-none ml-auto"
                  : "bg-slate-950 text-slate-300 border-slate-800/80 rounded-bl-none"
              }`}
            >
              {formatText(msg.text)}
            </div>
          </div>
        ))}
        {isLoading && (
          <div id="ai-coach-loading" className="flex justify-start">
            <div className="bg-slate-950 text-slate-300 border border-slate-800/80 rounded-2xl rounded-bl-none px-4 py-3 text-xs flex items-center gap-2">
              <Loader2 className="w-4.5 h-4.5 animate-spin text-indigo-500" />
              <span>Alpha Mentor is analyzing project data formulas...</span>
            </div>
          </div>
        )}
      </div>

      {/* Quick Prompts */}
      {messages.length === 1 && (
        <div id="ai-coach-prompts" className="pb-3 grid grid-cols-1 gap-2 border-t border-slate-800 pt-3">
          <p className="text-[9px] text-slate-500 uppercase font-semibold tracking-wider">Suggested Actions:</p>
          {quickPrompts.map((p, i) => (
            <button
              id={`quick-prompt-btn-${i}`}
              key={i}
              onClick={() => handleSend(p.text)}
              type="button"
              className="flex items-center gap-2 p-2 rounded-xl text-[11px] text-left text-slate-400 bg-slate-950/40 hover:bg-slate-950 border border-slate-800/60 hover:border-slate-800 hover:text-slate-200 transition-all cursor-pointer"
            >
              <p.icon className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span className="truncate">{p.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <form
        id="ai-coach-input-form"
        onSubmit={(e) => {
          e.preventDefault();
          handleSend(inputVal);
        }}
        className="flex items-center gap-2 pt-3 border-t border-slate-800"
      >
        <input
          id="ai-coach-text-input"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
              e.preventDefault();
              handleSend(inputVal);
            }
          }}
          placeholder={`Ask about ${projectTitle} statistics or Python scripts...`}
          disabled={isLoading}
          className="flex-1 bg-slate-950 border border-slate-800 hover:border-slate-700 focus:border-indigo-500 focus:outline-hidden text-xs rounded-xl px-3 py-2.5 text-slate-100 disabled:opacity-50"
        />
        <button
          id="ai-coach-send-btn"
          type="submit"
          disabled={!inputVal.trim() || isLoading}
          className="p-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white rounded-xl disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
