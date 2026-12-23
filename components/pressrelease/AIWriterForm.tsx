"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import dynamic from "next/dynamic";

const ReactQuill = dynamic(async () => {
  const { default: RQ } = await import('react-quill-new');
  return ({ forwardedRef, ...props }: any) => <RQ ref={forwardedRef} {...props} />;
}, {
  ssr: false,
  loading: () => <p>Loading editor...</p>,
});

import "react-quill-new/dist/quill.snow.css";
import axios from "axios";

export default function AIWriterForm({
  setUploadFilesPressRelease,
  onBack,
  setFormData,
}: {
  setUploadFilesPressRelease: any;
  onBack: () => void;
  setFormData: any;
}) {
  const [generating, setGenerating] = useState(false);

  const [topic, setTopic] = useState("");
  const [keyPoints, setKeyPoints] = useState("");
  const [tone, setTone] = useState("professional");
  const [companyName, setCompanyName] = useState("");
  const [imageLoading, setImageLoading] = useState(false)
  const [editorContent, setEditorContent] = useState("");
  const [linkCount, setLinkCount] = useState(0);
  const [mediaName, setMediaName] = useState("");
  const [mediaDesignation, setMediaDesignation] = useState("");
  const [mediaEmail, setMediaEmail] = useState("");
  const [mediaPhone, setMediaPhone] = useState("");
  const quillRef = useRef<any>(null);

const MAX_LINKS = 13;
  const inputCls =
    "bg-forground/10 border-forground/20 text-forground placeholder:text-forground/40 focus:border-[#D34586]";

  const handleGenerate = async () => {
    if (!topic.trim()) {
      toast.error("Please enter a topic.");
      return;
    }

    setGenerating(true);

    try {
      const res = await fetch("/api/aigenerate/version", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: topic,
          company: companyName,
          tone,
          quotes: keyPoints,

          media_contact: {
            name: mediaName,
            designation: mediaDesignation,
            email: mediaEmail,
            phone: mediaPhone,
          },
        }),
      });

      const data = await res.json();

      if (!data?.content) {
        throw new Error("No content returned");
      }

      setEditorContent(data.content);

      toast.success("Press release generated. You can edit it now.");
    } catch (err) {
      console.error(err);
      toast.error("Failed to generate document.");
    } finally {
      setGenerating(false);
    }
  };

  const countLinks = useCallback(() => {
    const quill = quillRef.current?.getEditor?.();
    if (!quill) return 0;

    const contents = quill.getContents();
    let count = 0;
    contents.ops?.forEach((op: any) => {
      if (op.attributes?.link) count++;
    });
    return count;
  }, []);



    const modules = useMemo(
      () => ({
        toolbar: {
          container: [
            [{ header: [1, 2, 3, false] }],
            ["bold", "italic", "underline", "strike"],
            [{ list: "ordered" }, { list: "bullet" }],
            ["link", "image"],
            ["clean"],
          ],
          handlers: {
       image: function () {
    const input = document.createElement("input");
    input.setAttribute("type", "file");
    input.setAttribute("accept", "image/*");
    input.click();

    input.onchange = () => {
      if (!input.files || !input.files.length) return;

      const file = input.files[0];
      const reader = new FileReader();
      const quill = (this as any).quill;

      reader.onload = (e) => {
        const base64 = e.target?.result;
        const range = quill.getSelection(true);

        quill.insertEmbed(range.index, "image", base64);
        quill.setSelection(range.index + 1);
      };

      reader.readAsDataURL(file);
    };
  },
            link: function (this: any, value: boolean | string) {
              const quill = this.quill;
  
              if (!value) {
                quill.format('link', false);
                return;
              }
  
              if (countLinks() >= MAX_LINKS) {
                alert(`Maximum ${MAX_LINKS} links allowed.`);
                return;
              }
  
              const href = prompt('Enter the URL:');
              if (href) {
                quill.format('link', href);
              }
            },
          },
        },
        clipboard: {
          matchers: [
            [
              1,
              (node: Node, delta: any) => {
                if (node.nodeName === 'IMG') {
                  const img = node as HTMLImageElement;
  
                  if (img.src && img.src.startsWith('data:')) {
                    return new delta.constructor();
                  }
  
                  return delta;
                }
  
                const ops = delta.ops.filter((op: any) => {
                  if (op.insert && op.insert.image) {
                    const imageSrc = op.insert.image;
                    if (typeof imageSrc === 'string' && imageSrc.startsWith('data:')) {
                      return false;
                    }
                  }
                  return true;
                });
  
                return new delta.constructor(ops);
              },
            ],
          ],
        },
        imageResizer: {
          keepAspectRatio: true
        }
      }), [countLinks]);
  
  


const handleUseContent = async () => {
  if (!editorContent) {
    toast.error("Generate content first.");
    return;
  }

  try {
    const res = await fetch("/api/generate-docx", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ html: editorContent, topic }),
    });

    if (!res.ok) throw new Error("Server error");
    const docxBlob = await res.blob();

const file = new File([docxBlob], "press-release.docx", {
  type: docxBlob.type,
});

setUploadFilesPressRelease(file);

    setFormData((prev: any) => ({ ...prev, method: "upload" }));
    toast.success("Word document created successfully.");
  } catch (err) {
    console.error(err);
    toast.error("Failed to create Word document.");
  }
};

  return (
    <div className="space-y-6">
      {/* Back */}
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-forground/50 hover:text-forground text-sm transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to options
      </button>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-5"
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#D34586]/20 border border-[#D34586]/40 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-[#D34586]" />
          </div>
          <div>
            <h3 className="text-forground font-bold text-lg">
              AI Press Release Writer
            </h3>
            <p className="text-forground/50 text-sm">
              Generate, edit, and use your press release.
            </p>
          </div>
        </div>

        {/* Topic */}
        <div>
          <Label className="text-forground/80 font-medium mb-1.5 block">
            What is your press release about? *
          </Label>
          <Input
            placeholder="Product launch, milestone, partnership..."
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className={inputCls}
          />
        </div>

        {/* Company */}
        <div>
          <Label className="text-forground/80 font-medium mb-1.5 block">
            Company Name *
          </Label>
          <Input
            placeholder="TechCorp, Innovate Inc..."
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className={inputCls}
          />
        </div>

        {/* Media Contact (AI ONLY) */}
        <div className="space-y-3">
          <Label className="text-forground/80 font-medium block">
            Media Contact Details{" "}
            <span className="text-forground/40">(Used only for AI, not saved)</span>
          </Label>

          <Input
            placeholder="Contact Name"
            value={mediaName}
            onChange={(e) => setMediaName(e.target.value)}
            className={inputCls}
          />

          <Input
            placeholder="Designation (PR Manager)"
            value={mediaDesignation}
            onChange={(e) => setMediaDesignation(e.target.value)}
            className={inputCls}
          />

          <Input
            placeholder="Email"
            value={mediaEmail}
            onChange={(e) => setMediaEmail(e.target.value)}
            className={inputCls}
          />

          <Input
            placeholder="Phone"
            value={mediaPhone}
            onChange={(e) => setMediaPhone(e.target.value)}
            className={inputCls}
          />
        </div>

        {/* Prompt */}
        <div>
          <Label className="text-forground/80 font-medium mb-1.5 block">
            Prompt{" "}
            <span className="text-forground/40">(Optional)</span>
          </Label>
          <Textarea
            placeholder="Facts, quotes, highlights..."
            value={keyPoints}
            onChange={(e) => setKeyPoints(e.target.value)}
            className={`${inputCls} min-h-24`}
          />
        </div>

        {/* Tone */}
        <div>
          <Label className="text-forground/80 font-medium mb-2 block">
            Tone
          </Label>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: "professional", label: "Professional" },
              { value: "exciting", label: "Exciting" },
              { value: "formal", label: "Formal" },
              { value: "conversational", label: "Conversational" },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTone(opt.value)}
                className={`p-3 rounded-xl border-2 text-left transition-all ${tone === opt.value
                  ? "border-[#D34586] bg-[#D34586]/20"
                  : "border-forground/20 bg-forground/5"
                  }`}
              >
                <p className="text-forground text-sm font-semibold">
                  {opt.label}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Generate */}
        <Button
          onClick={handleGenerate}
          disabled={generating}
          className="w-full bg-[#D34586] hover:bg-[#D34586]/90 text-forground py-6 text-base font-semibold"
        >
          {generating ? (
            <>
              <Loader2 className="w-5 h-5 mr-2 animate-spin" />
              Generating...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5 mr-2" />
              Generate with AI
            </>
          )}
        </Button>

        {/* Editor */}
        {editorContent && (
          <div className="mt-6 space-y-3">
            <Label className="text-forground/80 font-medium block">
              Preview & Edit
            </Label>

            <div className="bg-white rounded-xl overflow-hidden">
              <ReactQuill
                theme="snow"
                modules={modules}
                forwardedRef={quillRef}
                value={editorContent}
                onChange={setEditorContent}
              />
            </div>

            <Button
              onClick={handleUseContent}
              className="w-full bg-green-600 hover:bg-green-700 text-white"
            >
              Use This Content
            </Button>
          </div>
        )}
      </motion.div>
    </div>
  );
}

// "use client";

// import { useState } from 'react';
// import { motion } from 'framer-motion';
// import { Sparkles, ArrowLeft, Loader2 } from 'lucide-react';
// import { Button } from "@/components/ui/button";
// import { Input } from "@/components/ui/input";
// import { Textarea } from "@/components/ui/textarea";
// import { Label } from "@/components/ui/label";
// import { toast } from 'sonner';

// export default function AIWriterForm({ setUploadFilesPressRelease, onBack, setFormData }: { setUploadFilesPressRelease: any; onBack: () => void; setFormData: any }) {
//   const [generating, setGenerating] = useState(false);
//   const [topic, setTopic] = useState('');
//   const [keyPoints, setKeyPoints] = useState('');
//   const [tone, setTone] = useState('professional');
//   const [companyName, setCompanyName] = useState('');

//   const inputCls = "bg-forground/10 border-forground/20 text-forground placeholder:text-forground/40 focus:border-[#D34586]";

//   const handleGenerate = async () => {
//     if (!topic.trim()) {
//       toast.error('Please enter a topic.');
//       return;
//     }

//     setGenerating(true);

//     try {
//       const res = await fetch("/api/aigenerate/version", {
//         method: "POST",
//         body: JSON.stringify({
//           title: topic,
//           company: companyName,
//           tone,
//           quotes: keyPoints,
//         }),
//       });

//       const blob = await res.blob();
//       setUploadFilesPressRelease(blob);
//       setFormData((prev: any) => ({
//         ...prev,
//         method: 'upload',
//       }));
//       toast.success("Document generated");
//       return;
//     } catch (err) {
//       toast.error("Failed to generate document.");
//     }

//     setGenerating(false);
//   };

//   return (
//     <div className="space-y-6">
//       <button onClick={onBack} className="flex items-center gap-2 text-forground/50 hover:text-forground text-sm transition-colors cursor-pointer">
//         <ArrowLeft className="w-4 h-4" /> Back to options
//       </button>

//       <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
//         <div className="flex items-center gap-3 mb-2">
//           <div className="w-10 h-10 rounded-xl bg-[#D34586]/20 border border-[#D34586]/40 flex items-center justify-center">
//             <Sparkles className="w-5 h-5 text-[#D34586]" />
//           </div>
//           <div>
//             <h3 className="text-forground font-bold text-lg">AI Press Release Writer</h3>
//             <p className="text-forground/50 text-sm">Tell us your topic and we'll craft a professional release.</p>
//           </div>
//         </div>

//         <div className='mt-4'>
//           <Label className="text-forground/80 font-medium mb-1.5 block">What is your press release about? *</Label>
//           <Input placeholder="e.g. Product launch, company milestone, partnership announcement..." value={topic} onChange={e => setTopic(e.target.value)} className={inputCls} />
//         </div>

//         <div>
//           <Label className="text-forground/80 font-medium mb-1.5 block">What is your company name? *</Label>
//           <Input placeholder="e.g. TechCorp, Innovate Inc..." value={companyName} onChange={e => setCompanyName(e.target.value)} className={inputCls} />
//         </div>

//         <div>
//           <Label className="text-forground/80 font-medium mb-1.5 block">Prompt <span className="text-forground/40 font-normal">(Optional)</span></Label>
//           <Textarea placeholder="List the key facts, quotes, or talking points you want included..." value={keyPoints} onChange={e => setKeyPoints(e.target.value)} className={`${inputCls} min-h-25`} />
//         </div>

//         <div>
//           <Label className="text-forground/80 font-medium mb-2 block">Tone</Label>
//           <div className="grid grid-cols-2 gap-3">
//             {[
//               { value: 'professional', label: 'Professional', desc: 'Corporate & polished' },
//               { value: 'exciting', label: 'Exciting', desc: 'Energetic & dynamic' },
//               { value: 'formal', label: 'Formal', desc: 'Traditional & serious' },
//               { value: 'conversational', label: 'Conversational', desc: 'Friendly & approachable' },
//             ].map(opt => (
//               <button key={opt.value} type="button" onClick={() => setTone(opt.value)}
//                 className={`p-3 rounded-xl border-2 text-left transition-all ${tone === opt.value ? 'border-[#D34586] bg-[#D34586]/20' : 'border-forground/20 hover:border-forground/40 bg-forground/5'}`}>
//                 <p className="text-forground text-sm font-semibold">{opt.label}</p>
//                 <p className="text-forground/50 text-xs">{opt.desc}</p>
//               </button>
//             ))}
//           </div>
//         </div>

//         <Button onClick={handleGenerate} disabled={generating} className="w-full bg-[#D34586] hover:bg-[#D34586]/90 text-forground py-6 text-base font-semibold">
//           {generating ? (
//             <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Generating your press release...</>
//           ) : (
//             <><Sparkles className="w-5 h-5 mr-2" /> Generate with AI</>
//           )}
//         </Button>
//       </motion.div>

//     </div>
//   );
// }