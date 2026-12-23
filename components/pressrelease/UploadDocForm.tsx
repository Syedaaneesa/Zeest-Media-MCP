"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Upload, X, CheckCircle, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import mammoth from "mammoth";

export default function UploadDocForm({
  uploadFiles,
  setUploadFiles,
  setFormData,
  postId,
}: {
  uploadFiles: string | File | null;
  setUploadFiles: React.Dispatch<React.SetStateAction<string | File | null>>;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  postId: string | null;
}) {
  const [loading, setLoading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState("");
  const [isDragOver, setIsDragOver] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [docHtml, setDocHtml] = useState("");

  const fileRef = useRef<HTMLInputElement>(null);

  const acceptedTypes = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];

  const getFileUrl = () => {
    if (!uploadFiles) return "";
    return typeof uploadFiles === "string"
      ? "/api/images?url=" + uploadFiles
      : URL.createObjectURL(uploadFiles as File);
  };

  const isPDF = () => {
    if (!uploadFiles) return false;
    return typeof uploadFiles === "string"
      ? uploadFiles.endsWith(".pdf")
      : uploadFiles.type === "application/pdf";
  };

  const handleFile = async (f: File | null) => {
    if (!f) return;

    if (!acceptedTypes.includes(f.type)) {
      toast.error("Please upload a PDF or Word (.docx) file.");
      return;
    }

    if (f.size > 10 * 1024 * 1024) {
      toast.error("File size must be under 10MB.");
      return;
    }

    setLoading(true);
    setUploadFiles(f);
    setLoading(false);

    toast.success("File uploaded successfully!");
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOver(false);
    const f = e.dataTransfer.files?.[0];
    if (f) handleFile(f);
  };

  const handlePreview = async () => {
    if (!uploadFiles) return;

    try {
      setLoading(true);

      // PDF → simple iframe
      if (isPDF()) {
        setPreviewOpen(true);
        return;
      }

      // DOCX → convert to HTML
      if (typeof uploadFiles !== "string") {
        const arrayBuffer = await uploadFiles.arrayBuffer();
        const result = await mammoth.convertToHtml({ arrayBuffer });

        setDocHtml(result.value);
        setPreviewOpen(true);
      } else {
        // If already uploaded URL (string)
        toast.error("Preview not available for uploaded DOCX URL");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to preview document");
    } finally {
      setLoading(false);
    }
  };

  const deleteFile = () => {
    setLoading(true);

    if (typeof uploadFiles === "string") {
      fetch("/api/images/delete-file", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ filePath: uploadFiles, postId }),
      })
        .then((res) => {
          if (!res.ok) throw new Error("Delete failed");
          return res.json();
        })
        .then(() => {
          setLoading(false);
          setUploadFiles(null);
          setUploadedUrl("");
          setFormData((prev: any) => ({
            ...prev,
            upload_file_press_release: null,
          }));
          toast.success("File removed");
        })
        .catch(() => {
          setLoading(false);
          toast.error("Failed to delete file");
        });

      return;
    }

    setLoading(false);
    setUploadFiles(null);
    setUploadedUrl("");
    toast("File removed");
  };

  const fileIcon =
    typeof uploadFiles === "string"
      ? uploadFiles.endsWith(".pdf")
        ? "📄"
        : "📝"
      : uploadFiles?.name?.endsWith(".pdf")
      ? "📄"
      : "📝";



  return (
    <div className="space-y-6 mt-5">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-5"
      >
        {/* Header */}
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 rounded-xl bg-[#10B981]/20 border border-[#10B981]/40 flex items-center justify-center">
            <Upload className="w-5 h-5 text-[#10B981]" />
          </div>
          <div>
            <h3 className="text-forground font-bold text-lg">
              Upload Your Document
            </h3>
            <p className="text-forground/50 text-sm">
              Supports PDF and Word (.docx) files up to 10MB
            </p>
          </div>
        </div>

        {/* Upload Area */}
        <div className="relative w-full">
          {!uploadFiles ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              onClick={() => fileRef.current?.click()}
              className={`cursor-pointer border-2 min-h-75 border-dashed rounded-2xl p-12 text-center transition-all ${
                isDragOver
                  ? "border-[#10B981] bg-[#10B981]/10"
                  : "border-forground/20 hover:border-forground/40 hover:bg-forground/5"
              }`}
            >
              <Upload className="w-12 h-12 text-forground/30 mx-auto mb-4" />
              <p className="text-forground font-semibold">
                Drag & drop your file here
              </p>
              <p className="text-forground/40 text-sm mb-4">
                or click to browse
              </p>
              <span className="text-xs border px-4 py-2 rounded-full text-forground/60">
                PDF, DOCX - Max 10MB
              </span>

              <Input
                ref={fileRef}
                type="file"
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={(e) =>
                  handleFile(e.target.files?.[0] || null)
                }
              />
            </div>
          ) : (
            <div className="bg-forground/5 border rounded-2xl p-5 flex gap-4 items-center">
              <div className="text-4xl">{fileIcon}</div>

              <div className="flex-1">
                <p className="font-semibold truncate">
                  {typeof uploadFiles === "string"
                    ? uploadFiles.split("/").pop()
                    : uploadFiles?.name}
                </p>

                <p className="text-xs text-forground/50">
                  {(
                    (typeof uploadFiles === "string"
                      ? 0
                      : uploadFiles?.size) / 1024
                  ).toFixed(1)}{" "}
                  KB
                </p>

                <div className="flex gap-2 mt-2">
                  <button
                    onClick={handlePreview}
                    className="text-xs font-bold flex gap-1 items-center cursor-pointer text-primary py-1 rounded-lg bg-forground/10 hover:bg-forground/20"
                  >
                    <Eye className="w-4 h-4 inline-block mr-1" />
                    Preview
                  </button>
                </div>

                {!loading && uploadedUrl && (
                  <div className="flex items-center gap-2 mt-2">
                    <CheckCircle className="w-3 h-3 text-green-500" />
                    <span className="text-xs text-green-500">
                      Upload complete
                    </span>
                  </div>
                )}
              </div>

              <button
                onClick={deleteFile}
                className="w-8 h-8 flex cursor-pointer items-center justify-center rounded-full bg-forground/10 hover:bg-forground/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {loading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/20 backdrop-blur">
              <div className="w-12 h-12 border-4 border-pink-300 border-t-pink-600 rounded-full animate-spin" />
            </div>
          )}
        </div>
      </motion.div>

      {previewOpen && (
        <div className="fixed inset-0 z-101 flex items-center justify-center bg-black/60 backdrop-blur">
          <div className="bg-background w-[90%] max-w-5xl h-[85%] rounded-2xl flex flex-col overflow-hidden">
            
            {/* Header */}
            <div className="flex justify-between p-4 border-b">
              <h4 className="font-semibold">Document Preview</h4>
              <button className="cursor-pointer" onClick={() => setPreviewOpen(false)}>
                <X />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-auto p-6 bg-forground/5">
              {isPDF() ? (
                <iframe
                  src={getFileUrl()}
                  className="w-full h-full"
                />
              ) : (
                <div
                  className="prose max-w-none"
                  dangerouslySetInnerHTML={{ __html: docHtml }}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}



// "use client";

// import { useState, useRef } from 'react';
// import { motion } from 'framer-motion';
// import { Upload, X, CheckCircle } from 'lucide-react';
// import { Input } from "@/components/ui/input";
// import { toast } from 'sonner';

// export default function UploadDocForm({ uploadFiles, setUploadFiles, setFormData, postId }: { uploadFiles: string | File | null; setUploadFiles: React.Dispatch<React.SetStateAction<string | File | null>>; setFormData: React.Dispatch<React.SetStateAction<any>>; postId: string | null }) {
//   const [loading, setLoading] = useState(false);
//   const [uploadedUrl, setUploadedUrl] = useState('');
//   const [isDragOver, setIsDragOver] = useState(false);
//   const fileRef = useRef<HTMLInputElement>(null);

//   const acceptedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

//   const handleFile = async (f: File | null) => {
//     if (!f) return;
//     if (!acceptedTypes.includes(f.type)) { toast.error('Please upload a PDF or Word (.docx) file.'); return; }
//     if (f.size > 10 * 1024 * 1024) { toast.error('File size must be under 10MB.'); return; }
//     setLoading(true);
//     setUploadFiles(f);
//     setLoading(false);
//     toast.success('File uploaded successfully!');
//   };

//   const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
//     e.preventDefault();
//     setIsDragOver(false);
//     const f = e.dataTransfer.files?.[0];
//     if (f) handleFile(f);
//   };


//   const deleteFile = () => {
//     setLoading(true);
//     if (typeof uploadFiles === "string") {

//       // Fetch request to delete the file from the server
//       fetch('/api/images/delete-file', {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({ filePath: uploadFiles, postId: postId }),
//       })
//         .then(response => {
//           if (!response.ok) {
//             throw new Error('Failed to delete file');
//           }
//           return response.json();
//         })
//         .then(data => {
//           setLoading(false);
//           setUploadFiles(null);
//           setUploadedUrl('');
//           setFormData((prev: any) => ({ ...prev, upload_file_press_release: null }));
//           toast.success('File removed');
//           return;
//         }
//         )
//         .catch(error => {
//           setLoading(false);
//           console.error('Error deleting file:', error);
//           toast.error('Failed to delete file');
//         });
//       return;
//     }
//     setLoading(false);
//     setUploadFiles(null);
//     setUploadedUrl('');
//     toast('File removed');
//   };


//   const fileIcon = typeof uploadFiles === 'string' ? (uploadFiles.endsWith('.pdf') ? '📄' : '📝') : (uploadFiles?.name?.endsWith('.pdf') ? '📄' : '📝');

//   return (
//     <div className="space-y-6 mt-5">

//       <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
//         <div className="flex items-center gap-3 mb-2">
//           <div className="w-10 h-10 rounded-xl bg-[#10B981]/20 border border-[#10B981]/40 flex items-center justify-center">
//             <Upload className="w-5 h-5 text-[#10B981]" />
//           </div>
//           <div>
//             <h3 className="text-forground font-bold text-lg">Upload Your Document</h3>
//             <p className="text-forground/50 text-sm">Supports PDF and Word (.docx) files up to 10MB</p>
//           </div>
//         </div>

//         <div className="relative w-full min-h-75">


//           {/* Drop Zone */}
//           {!uploadFiles ? (
//             <div
//               onDragOver={e => { e.preventDefault(); setIsDragOver(true); }}
//               onDragLeave={() => setIsDragOver(false)}
//               onDrop={handleDrop}
//               onClick={() => fileRef.current?.click()}
//               className={`cursor-pointer border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${isDragOver ? 'border-[#10B981] bg-[#10B981]/10' : 'border-forground/20 hover:border-forground/40 hover:bg-forground/5'
//                 }`}
//             >
//               <Upload className="w-12 h-12 text-forground/30 mx-auto mb-4" />
//               <p className="text-forground font-semibold mb-1">Drag & drop your file here</p>
//               <p className="text-forground/40 text-sm mb-4">or click to browse</p>
//               <span className="px-4 py-2 rounded-full border border-forground/20 text-forground/60 text-xs">PDF, DOCX - Max 10MB</span>
//               <Input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleFile(e.target.files?.[0] || null)} />
//             </div>
//           ) : (
//             <div className="bg-forground/5 border border-forground/10 rounded-2xl p-5 flex items-center gap-4">
//               <div className="text-4xl">{fileIcon}</div>
//               <div className="flex-1 min-w-0">
//                 <a href={typeof uploadFiles === 'string' ? "/api/images?url=" + uploadFiles : URL.createObjectURL(uploadFiles as File)} target="_blank" rel="noopener noreferrer" className="text-forground font-semibold truncate">
//                   {typeof uploadFiles === 'string' ? uploadFiles.split('/').pop() : uploadFiles?.name}
//                 </a>
//                 <p className="text-forground/40 text-xs">
//                   {(typeof uploadFiles === 'string' ? 0 : uploadFiles?.size / 1024).toFixed(1)} KB
//                 </p>

//                 {!loading && uploadedUrl && (
//                   <div className="flex items-center gap-2 mt-2">
//                     <CheckCircle className="w-3.5 h-3.5 text-[#10B981]" />
//                     <span className="text-[#10B981] text-xs">Upload complete</span>
//                   </div>
//                 )}
//               </div>
//               <button onClick={() => deleteFile()} className="w-8 cursor-pointer h-8 rounded-full bg-forground/10 hover:bg-forground/20 flex items-center justify-center transition-colors">
//                 <X className="w-4 h-4 text-forground/60" />
//               </button>
//             </div>
//           )}

//           {loading && (
//             <div className="absolute top-0 left-0 w-full min-h-75 flex items-center justify-center rounded-2xl bg-background/20 backdrop-blur-2xl">
//               <div className="w-16 h-16 rounded-full border-4 border-[#D34586]/20 border-t-[#D34586] mb-4 animate-spin flex items-center justify-center" /></div>
//           )}

//         </div>
//       </motion.div>
//     </div>
//   );
// }