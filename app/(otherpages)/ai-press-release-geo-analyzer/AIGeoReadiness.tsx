"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Sparkles,
  Copy,
  ArrowRight,
  Loader2,
  RefreshCw,
  CheckCircle,
  FileText,
  Target,
  AlertTriangle,
  ListChecks,
  Pencil,
  Scan,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import LoginClient from "../auth/login/LoginClient";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import MarkdownPreview from "@uiw/react-markdown-preview";

// Dynamically import ReactQuill (your previous pattern)
const ReactQuill = dynamic(
  async () => {
    const { default: RQ } = await import("react-quill-new");
    return ({ forwardedRef, ...props }: any) => (
      <RQ ref={forwardedRef} {...props} />
    );
  },
  {
    ssr: false,
    loading: () => (
      <div className="min-h-80 flex items-center justify-center border rounded-md bg-gray-50 text-gray-400">
        Loading editor...
      </div>
    ),
  }
);

// Import Quill styles
import "react-quill-new/dist/quill.snow.css";
import { Marked } from "marked";

const modules = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ["bold", "italic", "underline", "strike"],
    [{ list: "ordered" }, { list: "bullet" }],
    ["link"],
    ["clean"],
  ],
};

const formats = [
  "header",
  "bold",
  "italic",
  "underline",
  "strike",
  "list",
  "link",
];

export default function AIGeoReadiness() {
  const [draft, setDraft] = useState("");
  const [result, setResult] = useState<{
    score: number;
    analysis: string;
    flags: string[];
    optimized: string;
  } | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isUsed, setIsUsed] = useState(false);
  const [remaining, setRemaining] = useState(0);
  const [didShowLogin, setDidShowLogin] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [usage, setUsage] = useState<{
    request_count: number;
    last_reset: string;
  } | null>(null);

  // Refs for Quill instances (optional but useful)
  const draftQuillRef = useRef<any>(null);
  const optimizedQuillRef = useRef<any>(null);

  const supabase = getSupabaseBrowserClient();

  useEffect(() => {
    const init = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const { data, error } = await supabase
          .from("ai_press_release_usage")
          .select("request_count, last_reset")
          .eq("user_id", user.id)
          .single();

        if (!error && data) {
          setUsage(data);
          const count = Number(data.request_count || 0);
          setRemaining(count >= 10 ? 0 : 10 - count);
        } else {
          setRemaining(10);
          setUsage({ request_count: 0, last_reset: new Date().toISOString() });
        }
      } else {
        setRemaining(1);
      }

      const alreadyUsed = localStorage.getItem("ai-geo-request");
      if (alreadyUsed && !user) {
        setIsUsed(true);
      }
    };

    init();
  }, []);

  // Helper: get plain text length from HTML
  const getPlainTextLength = (html: string) => {
    if (!html) return 0;
    const temp = document.createElement("div");
    temp.innerHTML = html;
    return (temp.textContent || temp.innerText || "").trim().length;
  };

  const handleAnalyze = async () => {
    const plainLength = getPlainTextLength(draft);

    if (!draft.trim() || plainLength < 150) {
      toast.error(
        "Please paste a press release draft (at least 150 characters)."
      );
      return;
    }

    const alreadyUsed = localStorage.getItem("ai-geo-request");
    if (alreadyUsed && !user) {
      toast.error(
        "You have already used your free analysis. Please log in to analyze more."
      );
      setIsUsed(true);
      return;
    }

    if (remaining <= 0) {
      toast.error("You have reached your weekly limit for GEO analyses.");
      return;
    }

    setIsGenerating(true);
    setResult(null);

    try {
      const res = await fetch("/api/aienhance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ draft }), // still send HTML — your API can strip/convert if needed
      });

      const data = await res.json();

      if (data.success && data.result) {
        setRemaining((prev) => Math.max(0, prev - 1));
        setResult(data.result);

        if (!user) {
          setDidShowLogin(true);
          localStorage.setItem("ai-geo-request", "true");
          setIsUsed(true);
        }

        toast.success("GEO analysis complete!");
      } else {
        toast.error(data?.error || "Something went wrong");
      }
    } catch (error) {
      toast.error("Failed to analyze. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (!result?.optimized) return;

    try {
      // Prefer the current content from the Quill editor (user may have edited it)
      const currentContent =
        optimizedQuillRef.current?.getEditor?.()?.root?.innerHTML ||
        result.optimized;

      // Create both HTML and plain text
      const temp = document.createElement("div");
      temp.innerHTML = currentContent;
      const plainText = temp.textContent || temp.innerText || "";

      const htmlBlob = new Blob([currentContent], { type: "text/html" });
      const plainTextBlob = new Blob([plainText], { type: "text/plain" });

      const clipboardItem = new ClipboardItem({
        "text/html": htmlBlob,
        "text/plain": plainTextBlob,
      });

      await navigator.clipboard.write([clipboardItem]);
      toast.success("Optimized press release copied!");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      // Fallback for older browsers
      try {
        await navigator.clipboard.writeText(
          result.optimized.replace(/<[^>]*>/g, "")
        );
        toast.success("Copied as plain text");
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch {
        toast.error("Failed to copy");
      }
    }
  };

  const scoreColor =
    result && result.score >= 80
      ? "text-green-500"
      : result && result.score >= 55
        ? "text-yellow-500"
        : "text-red-500";

  return (
    <div className="relative min-h-screen pb-16">
      {/* Hero */}
      <div className="relative bg-[#0B163F] pt-32 pb-14 overflow-hidden">
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D34586]/20 text-[#D34586] mb-6 border border-[#D34586]/30">
              <Target className="w-4 h-4" />
              <span className="text-sm font-semibold">Free AI Tool</span>
            </div>
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-6">
              AI Press Release {" "}
              <span className="text-[#D34586]">GEO Analyzer</span>
            </h1>
            <p className="text-xl text-white/70 max-w-2xl mx-auto">
              Paste your draft. Get a 0–100 score on whether ChatGPT, Perplexity
              & Gemini will extract and cite it , then receive an optimized
              version.
            </p>
            <div className="flex flex-wrap items-center gap-4 justify-center">

              <Button
                onClick={() => window.scrollTo(0, 380)}
                size="lg"
                className="transition-all bg-primary text-white mt-8"
              >
                <Scan size={16} /> Analyze My Release
              </Button>
              <a href="/aiprwriter">
              <Button
                size="lg"
                className="transition-all bg-primary text-white mt-8"
                >
                <Pencil size={16} /> AI Press Release Writer
              </Button>
                </a>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-3">
        <div className="grid lg:grid-cols-2 gap-8">
          {/* ========== INPUT SIDE (Quill) ========== */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
              <h2 className="text-xl font-bold text-[#0B163F] mb-6">
                Paste Your Draft Press Release
              </h2>

              <div className="space-y-6">
                <div>
                  <Label className="text-[#0B163F] mb-2 block font-medium">
                    Full Draft *
                  </Label>

                  <div className="quill-wrapper border border-gray-200 rounded-md overflow-hidden focus-within:border-[#D34586] focus-within:ring-1 focus-within:ring-[#D34586]">
                    <ReactQuill
                      forwardedRef={draftQuillRef}
                      theme="snow"
                      value={draft}
                      onChange={setDraft}
                      modules={modules}
                      formats={formats}
                      placeholder="Paste the complete press release draft here... You can also format text, add links, etc."
                      className="min-h-80"
                    />
                  </div>

                  <p className="text-xs text-gray-400 mt-2">
                    Minimum ~150 characters recommended for meaningful analysis.
                    Links and basic formatting are supported.
                  </p>
                </div>

                <Button
                  onClick={handleAnalyze}
                  disabled={isGenerating || !draft.trim()}
                  className="w-full bg-[#D34586] hover:bg-[#D34586]/90 text-white py-6 text-lg group"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Analyzing GEO Readiness...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Score & Optimize
                    </>
                  )}
                </Button>

                {/* Usage indicators (same as before) */}
                {usage && user ? (
                  <p className="text-sm text-gray-500 mt-2 flex items-center gap-2 justify-center">
                    <Button variant="outline">🪙 {remaining}</Button>
                    {remaining === 0
                      ? "Please wait until your limit resets."
                      : `You can run ${remaining} more analyses this week.`}
                  </p>
                ) : isUsed && !user ? (
                  <div className="flex items-center gap-2 justify-center">
                    <Button variant="outline">🪙 0</Button>
                    <p className="text-sm text-gray-500 text-center">
                      Please{" "}
                      <a
                        href={`/auth/login?redirect=${encodeURIComponent(
                          "/ai-press-release-geo-analyzer"
                        )}`}
                        className="text-primary hover:underline"
                      >
                        log in
                      </a>{" "}
                      to analyze more.
                    </p>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 justify-center">
                    <Button variant="outline">🪙 1</Button>
                    <p className="text-sm text-gray-500 text-center">
                      <a
                        href={`/auth/login?redirect=${encodeURIComponent(
                          "/ai-press-release-geo-analyzer"
                        )}`}
                        className="text-primary hover:underline"
                      >
                        Log in
                      </a>{" "}
                      to track usage and run more analyses.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* ========== OUTPUT SIDE ========== */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <div className="bg-white rounded-3xl sm:p-6 shadow-xl border border-gray-100 h-full relative flex flex-col">
              {didShowLogin && (
                <div className="w-full min-h-screen absolute top-0 left-0 z-20 bg-white/95">
                  <LoginClient />
                </div>
              )}

              <div className="flex sm:flex-row flex-col gap-2 items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-[#0B163F]">
                  GEO Score & Optimized Release
                </h2>
                {result && (
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopy}
                      className="text-gray-600"
                    >
                      {copied ? (
                        <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4 mr-2" />
                      )}
                      {copied ? "Copied!" : "Copy Optimized"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleAnalyze}
                      className="text-gray-600"
                    >
                      <RefreshCw className="w-4 h-4 mr-2" />
                      Re-analyze
                    </Button>
                  </div>
                )}
              </div>

              <div className="bg-gray-50 rounded-2xl p-6 min-h-105 border border-gray-100 flex-1 overflow-y-auto">
                {isGenerating ? (
                  <div className="flex flex-col items-center justify-center h-full py-16">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                      className="w-16 h-16 rounded-full border-4 border-[#D34586]/20 border-t-[#D34586] mb-4"
                    />
                    <p className="text-gray-500">
                      Scoring & optimizing for LLMs...
                    </p>
                  </div>
                ) : result ? (
                  <div className="space-y-6">
                    {/* Score */}
                    <div className="text-center">
                      <div className={`text-6xl font-bold ${scoreColor} mb-1`}>
                        {result.score}
                      </div>
                      <p className="text-sm text-gray-500">GEO Readiness Score</p>
                    </div>

                    {/* Analysis */}
                    {result.analysis && (
                      <div>
                        <h3 className="font-semibold text-[#0B163F] mb-2 flex items-center gap-2">
                          <Target className="w-4 h-4" /> Analysis
                        </h3>
                        <p className="text-sm text-gray-700 whitespace-pre-wrap">
                          {result.analysis}
                        </p>
                      </div>
                    )}

                    {/* Flags */}
                    {result.flags?.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-[#0B163F] mb-2 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-500" />{" "}
                          Promotional Fluff Flagged
                        </h3>
                        <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
                          {result.flags.map((flag, i) => (
                            <li key={i}>{flag}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Optimized Version - also Quill (editable) */}
                    <div>
                      <h3 className="font-semibold text-[#0B163F] mb-3 flex items-center gap-2">
                        <ListChecks className="w-4 h-4" /> Optimized Press
                        Release
                        <span className="text-xs font-normal text-gray-400 ml-2">
                          (you can edit before copying)
                        </span>
                      </h3>

                      <div className="quill-wrapper border border-gray-200 rounded-md overflow-hidden bg-white">
                        {/* Markdown show */}
                        <MarkdownPreview
                          source={result.optimized}
                          className="min-h-80 p-4 bg-white text-foreground"
                          style={{
                            background: "transparent",
                            color: "inherit",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-full py-16 text-center">
                    <div className="w-20 h-20 rounded-full bg-[#D34586]/10 flex items-center justify-center mb-4">
                      <Target className="w-10 h-10 text-[#D34586]" />
                    </div>
                    <p className="text-gray-500 mb-2">
                      Your GEO score and optimized release will appear here
                    </p>
                    <p className="text-gray-400 text-sm">
                      Paste a draft and click Score & Optimize
                    </p>
                  </div>
                )}
              </div>

              {result && (
                <div className="mt-6 p-4 rounded-xl bg-[#0B163F] text-white">
                  <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between">
                    <div>
                      <p className="font-semibold">Ready to distribute?</p>
                      <p className="text-white/60 text-sm">
                        Reach 150M+ readers with Zeest Media
                      </p>
                    </div>
                    <a
                      onClick={async () => await handleCopy()}
                      href="/dashboard/sent-press-release?type=new"
                      className="flex items-center justify-center gap-2 rounded py-1.5 px-3 bg-[#D34586] hover:bg-[#D34586]/90 text-white"
                    >
                      Submit to Distribute
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Optional: small global style tweak for Quill height */}
      <style jsx global>{`
        .quill-wrapper .ql-container {
          min-height: 280px;
          font-size: 15px;
        }
        .quill-wrapper .ql-editor {
          min-height: 280px;
        }
        .quill-wrapper .ql-toolbar {
          border-top-left-radius: 6px;
          border-top-right-radius: 6px;
          background: #fafafa;
        }
      `}</style>
    </div>
  );
}

// "use client";

// import { useState, useEffect } from "react";
// import { motion } from "framer-motion";
// import {
//   Sparkles,
//   Copy,
//   ArrowRight,
//   Loader2,
//   RefreshCw,
//   CheckCircle,
//   FileText,
//   Target,
//   AlertTriangle,
//   ListChecks,
// } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { Textarea } from "@/components/ui/textarea";
// import { Label } from "@/components/ui/label";
// import { toast } from "sonner";
// import MarkdownPreview from "@uiw/react-markdown-preview";
// import { marked } from "marked";
// import LoginClient from "../auth/login/LoginClient";
// import { getSupabaseBrowserClient } from "@/lib/supabase";

// export default function AIGeoReadiness() {
//   const [draft, setDraft] = useState("");
//   const [result, setResult] = useState<{
//     score: number;
//     analysis: string;
//     flags: string[];
//     optimized: string;
//   } | null>(null);
//   const [isGenerating, setIsGenerating] = useState(false);
//   const [copied, setCopied] = useState(false);
//   const [isUsed, setIsUsed] = useState(false);
//   const [remaining, setRemaining] = useState(0);
//   const [didShowLogin, setDidShowLogin] = useState(false);
//   const [user, setUser] = useState<any>(null);
//   const [usage, setUsage] = useState<{
//     request_count: number;
//     last_reset: string;
//   } | null>(null);

//   const supabase = getSupabaseBrowserClient();

//   useEffect(() => {
//     const init = async () => {
//       const {
//         data: { user },
//       } = await supabase.auth.getUser();
//       setUser(user);

//       if (user) {
//         const { data, error } = await supabase
//           .from("ai_press_release_usage")
//           .select("request_count, last_reset")
//           .eq("user_id", user.id)
//           .single();

//         if (!error && data) {
//           setUsage(data);
//           const count = Number(data.request_count || 0);
//           setRemaining(count >= 10 ? 0 : 10 - count);
//         } else {
//           setRemaining(10);
//         }
//       } else {
//         setRemaining(1);
//       }

//       const alreadyUsed = localStorage.getItem("ai-geo-request");
//       if (alreadyUsed && !user) {
//         setIsUsed(true);
//       }
//     };

//     init();
//   }, []);

//   const handleAnalyze = async () => {
//     if (!draft.trim() || draft.trim().length < 150) {
//       toast.error("Please paste a press release draft (at least 150 characters).");
//       return;
//     }

//     const alreadyUsed = localStorage.getItem("ai-geo-request");
//     if (alreadyUsed && !user) {
//       toast.error(
//         "You have already used your free analysis. Please log in to analyze more."
//       );
//       setIsUsed(true);
//       return;
//     }

//     if (remaining <= 0) {
//       toast.error("You have reached your weekly limit for GEO analyses.");
//       return;
//     }

//     setIsGenerating(true);
//     setResult(null);

//     try {
//       const res = await fetch("/api/aienhance", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ draft }),
//       });

//       const data = await res.json();

//       if (data.success && data.result) {
//         setRemaining((prev) => Math.max(0, prev - 1));
//         setResult(data.result);

//         if (!user) {
//           setDidShowLogin(true);
//           localStorage.setItem("ai-geo-request", "true");
//           setIsUsed(true);
//         }

//         toast.success("GEO analysis complete!");
//       } else {
//         toast.error(data?.error || "Something went wrong");
//       }
//     } catch (error) {
//       toast.error("Failed to analyze. Please try again.");
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   const handleCopy = async () => {
//     if (!result?.optimized) return;

//     try {
//       const htmlContent = await marked(result.optimized);
//       const plainText = result.optimized.replace(/[*_~`]/g, "");

//       const htmlBlob = new Blob([htmlContent], { type: "text/html" });
//       const plainTextBlob = new Blob([plainText], { type: "text/plain" });

//       const clipboardItem = new ClipboardItem({
//         "text/html": htmlBlob,
//         "text/plain": plainTextBlob,
//       });

//       await navigator.clipboard.write([clipboardItem]);
//       toast.success("Optimized press release copied!");
//       setCopied(true);
//       setTimeout(() => setCopied(false), 2000);
//     } catch (err) {
//       toast.error("Failed to copy");
//     }
//   };

//   const scoreColor =
//     result && result.score >= 80
//       ? "text-green-500"
//       : result && result.score >= 55
//       ? "text-yellow-500"
//       : "text-red-500";

//   return (
//     <div className="relative min-h-screen pb-16">
//       {/* Hero */}
//       <div className="relative bg-[#0B163F] pt-32 pb-14 overflow-hidden">
//         <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//           >
//             <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D34586]/20 text-[#D34586] mb-6 border border-[#D34586]/30">
//               <Target className="w-4 h-4" />
//               <span className="text-sm font-semibold">Free AI Tool</span>
//             </div>
//             <h1 className="text-5xl lg:text-6xl font-bold text-white mb-6">
//               AI GEO-Readiness{" "}
//               <span className="text-[#D34586]">Scorer</span>
//             </h1>
//             <p className="text-xl text-white/70 max-w-2xl mx-auto">
//               Paste your draft. Get a 0–100 score on whether ChatGPT, Perplexity
//               & Gemini will extract and cite it , then receive an optimized
//               version.
//             </p>

//             <Button
//               onClick={() => window.scrollTo(0, 380)}
//               size="lg"
//               className="transition-all bg-primary text-white mt-8"
//             >
//               <FileText size={16} /> Analyze My Release
//             </Button>
//           </motion.div>
//         </div>
//       </div>

//       <div className="max-w-7xl mx-auto px-6 mt-3">
//         <div className="grid lg:grid-cols-2 gap-8">
//           {/* Input */}
//           <motion.div
//             initial={{ opacity: 0, x: -20 }}
//             animate={{ opacity: 1, x: 0 }}
//             transition={{ delay: 0.2 }}
//           >
//             <div className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100">
//               <h2 className="text-xl font-bold text-[#0B163F] mb-6">
//                 Paste Your Draft Press Release
//               </h2>

//               <div className="space-y-6">
//                 <div>
//                   <Label className="text-[#0B163F] mb-2 block font-medium">
//                     Full Draft *
//                   </Label>
//                   <Textarea
//                     placeholder="Paste the complete press release draft here..."
//                     value={draft}
//                     onChange={(e) => setDraft(e.target.value)}
//                     className="border-gray-200 focus:border-[#D34586] focus:ring-[#D34586] min-h-80"
//                   />
//                   <p className="text-xs text-gray-400 mt-2">
//                     Minimum ~150 characters recommended for meaningful analysis.
//                   </p>
//                 </div>

//                 <Button
//                   onClick={handleAnalyze}
//                   disabled={isGenerating || !draft.trim()}
//                   className="w-full bg-[#D34586] hover:bg-[#D34586]/90 text-white py-6 text-lg group"
//                 >
//                   {isGenerating ? (
//                     <>
//                       <Loader2 className="w-5 h-5 mr-2 animate-spin" />
//                       Analyzing GEO Readiness...
//                     </>
//                   ) : (
//                     <>
//                       <Sparkles className="w-5 h-5 mr-2" />
//                       Score & Optimize
//                     </>
//                   )}
//                 </Button>

//                 {usage && user ? (
//                   <p className="text-sm text-gray-500 mt-2 flex items-center gap-2 justify-center">
//                     <Button variant="outline">🪙 {remaining}</Button>
//                     {remaining === 0
//                       ? "Please wait until your limit resets."
//                       : `You can run ${remaining} more analyses this week.`}
//                   </p>
//                 ) : isUsed && !user ? (
//                   <div className="flex items-center gap-2 justify-center">
//                     <Button variant="outline">🪙 0</Button>
//                     <p className="text-sm text-gray-500 text-center">
//                       Please{" "}
//                       <a
//                         href={`/auth/login?redirect=${encodeURIComponent(
//                           "/aigeoreadiness"
//                         )}`}
//                         className="text-primary hover:underline"
//                       >
//                         log in
//                       </a>{" "}
//                       to analyze more.
//                     </p>
//                   </div>
//                 ) : (
//                   <div className="flex items-center gap-2 justify-center">
//                     <Button variant="outline">🪙 1</Button>
//                     <p className="text-sm text-gray-500 text-center">
//                       <a
//                         href={`/auth/login?redirect=${encodeURIComponent(
//                           "/aigeoreadiness"
//                         )}`}
//                         className="text-primary hover:underline"
//                       >
//                         Log in
//                       </a>{" "}
//                       to track usage and run more analyses.
//                     </p>
//                   </div>
//                 )}
//               </div>
//             </div>
//           </motion.div>

//           {/* Output */}
//           <motion.div
//             initial={{ opacity: 0, x: 20 }}
//             animate={{ opacity: 1, x: 0 }}
//             transition={{ delay: 0.3 }}
//           >
//             <div className="bg-white rounded-3xl sm:p-6 shadow-xl border border-gray-100 h-full relative flex flex-col">
//               {didShowLogin && (
//                 <div className="w-full min-h-screen absolute top-0 left-0 z-20 bg-white/95">
//                   <LoginClient />
//                 </div>
//               )}

//               <div className="flex sm:flex-row flex-col gap-2 items-center justify-between mb-6">
//                 <h2 className="text-xl font-bold text-[#0B163F]">
//                   GEO Score & Optimized Release
//                 </h2>
//                 {result && (
//                   <div className="flex gap-2">
//                     <Button
//                       variant="outline"
//                       size="sm"
//                       onClick={handleCopy}
//                       className="text-gray-600"
//                     >
//                       {copied ? (
//                         <CheckCircle className="w-4 h-4 mr-2 text-green-500" />
//                       ) : (
//                         <Copy className="w-4 h-4 mr-2" />
//                       )}
//                       {copied ? "Copied!" : "Copy Optimized"}
//                     </Button>
//                     <Button
//                       variant="outline"
//                       size="sm"
//                       onClick={handleAnalyze}
//                       className="text-gray-600"
//                     >
//                       <RefreshCw className="w-4 h-4 mr-2" />
//                       Re-analyze
//                     </Button>
//                   </div>
//                 )}
//               </div>

//               <div className="bg-gray-50 rounded-2xl p-6 min-h-105 border border-gray-100 flex-1 overflow-y-auto">
//                 {isGenerating ? (
//                   <div className="flex flex-col items-center justify-center h-full py-16">
//                     <motion.div
//                       animate={{ rotate: 360 }}
//                       transition={{
//                         duration: 2,
//                         repeat: Infinity,
//                         ease: "linear",
//                       }}
//                       className="w-16 h-16 rounded-full border-4 border-[#D34586]/20 border-t-[#D34586] mb-4"
//                     />
//                     <p className="text-gray-500">
//                       Scoring & optimizing for LLMs...
//                     </p>
//                   </div>
//                 ) : result ? (
//                   <div className="space-y-6">
//                     {/* Score */}
//                     <div className="text-center">
//                       <div
//                         className={`text-6xl font-bold ${scoreColor} mb-1`}
//                       >
//                         {result.score}
//                       </div>
//                       <p className="text-sm text-gray-500">GEO Readiness Score</p>
//                     </div>

//                     {/* Analysis */}
//                     {result.analysis && (
//                       <div>
//                         <h3 className="font-semibold text-[#0B163F] mb-2 flex items-center gap-2">
//                           <Target className="w-4 h-4" /> Analysis
//                         </h3>
//                         <p className="text-sm text-gray-700 whitespace-pre-wrap">
//                           {result.analysis}
//                         </p>
//                       </div>
//                     )}

//                     {/* Flags */}
//                     {result.flags?.length > 0 && (
//                       <div>
//                         <h3 className="font-semibold text-[#0B163F] mb-2 flex items-center gap-2">
//                           <AlertTriangle className="w-4 h-4 text-amber-500" />{" "}
//                           Promotional Fluff Flagged
//                         </h3>
//                         <ul className="list-disc list-inside text-sm text-gray-700 space-y-1">
//                           {result.flags.map((flag, i) => (
//                             <li key={i}>{flag}</li>
//                           ))}
//                         </ul>
//                       </div>
//                     )}

//                     {/* Optimized Version */}
//                     <div>
//                       <h3 className="font-semibold text-[#0B163F] mb-3 flex items-center gap-2">
//                         <ListChecks className="w-4 h-4" /> Optimized Press
//                         Release
//                       </h3>
//                       <div className="prose prose-sm max-w-none">
//                         <MarkdownPreview
//                           source={
//                             !user
//                               ? result.optimized.slice(0, 1400) + "..."
//                               : result.optimized
//                           }
//                           style={{
//                             background: "transparent",
//                             color: "inherit",
//                           }}
//                         />
//                       </div>
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="flex flex-col items-center justify-center h-full py-16 text-center">
//                     <div className="w-20 h-20 rounded-full bg-[#D34586]/10 flex items-center justify-center mb-4">
//                       <Target className="w-10 h-10 text-[#D34586]" />
//                     </div>
//                     <p className="text-gray-500 mb-2">
//                       Your GEO score and optimized release will appear here
//                     </p>
//                     <p className="text-gray-400 text-sm">
//                       Paste a draft and click Score & Optimize
//                     </p>
//                   </div>
//                 )}
//               </div>

//               {result && (
//                 <div className="mt-6 p-4 rounded-xl bg-[#0B163F] text-white">
//                   <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center justify-between">
//                     <div>
//                       <p className="font-semibold">Ready to distribute?</p>
//                       <p className="text-white/60 text-sm">
//                         Reach 150M+ readers with Zeest Media
//                       </p>
//                     </div>
//                     <a
//                       onClick={async () => await handleCopy()}
//                       href="/dashboard/sent-press-release?type=new"
//                       className="flex items-center justify-center gap-2 rounded py-1.5 px-3 bg-[#D34586] hover:bg-[#D34586]/90 text-white"
//                     >
//                       Submit to Distribute
//                       <ArrowRight className="w-4 h-4 ml-2" />
//                     </a>
//                   </div>
//                 </div>
//               )}
//             </div>
//           </motion.div>
//         </div>
//       </div>
//     </div>
//   );
// }