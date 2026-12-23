"use client";
import { motion } from "framer-motion";
import { FileBarChart } from "lucide-react";
import {
  Calendar,
  Share2,
  Printer,
  FileDown,
  FileSpreadsheet,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

import { format } from "date-fns";

type ReportInfo = {
  sourceFileUrl: string | null;
  sourceFileName: string | null;
} | null;

const PressContent = ({
  pressRelease,
  reportInfo = null,
}: {
  pressRelease: any;
  error: any;
  reportInfo?: ReportInfo;
}) => {

  const { user } = useAuth();
  const isSuperAdmin = user?.app_metadata?.role === "super-admin";
  const isSales = user?.app_metadata?.role === "sales";
  const canEditReport = isSuperAdmin || isSales;
  const formattedDate = pressRelease?.created_at
    ? format(
      new Date(pressRelease.created_at),
      "MMMM d, yyyy"
    )
    : "";

  const featuredImage =
    pressRelease?.featured_image || pressRelease?.acf_logo_url ||
    "https://zeestmedia.com/website-images/newsroom.webp";

  return (
    <div className="py-10 grid grid-cols-1 lg:grid-cols-4 gap-10">

      {/* Article */}
      <motion.article
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="lg:col-span-3"
      >

        {/* Date */}


        {/* Title */}
        <h1 className="text-xl sm:text-3xl md:text-4xl font-bold text-[#0B163F] leading-tight mb-6"
          dangerouslySetInnerHTML={{
            __html:
              pressRelease.title
          }}
        />
        {/* {pressRelease.title}
        </h1> */}

        {/* Featured Image */}
        {featuredImage && (
          <div className="mb-8 rounded-2xl overflow-hidden">

            <img
              src={featuredImage}
              alt={pressRelease.title}
              className="w-full object-contain max-h-125"
            />

          </div>
        )}

        {/* Meta */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-gray-200">

          <div className="flex items-center justify-center gap-3 text-sm text-gray-500">

            <span>
              Published by
            </span>

            <span className="font-semibold text-[#0B163F]">
              {pressRelease.company_name}
            </span>

            <div className="flex items-center gap-2 text-sm text-[#D34586] font-medium">

              <Calendar className="w-4 h-4" />

              <span>{formattedDate}</span>

            </div>
          </div>



          <div className="flex items-center gap-3">
            {canEditReport && (
              <div className="flex justify-end">
                <a
                  href={`/admin/press-report/${pressRelease.slug}`}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-white bg-[#0B163F] hover:bg-[#0B163F]/90 transition-colors rounded-lg px-4 py-2"
                >
                  <FileBarChart className="w-4 h-4" />
                  Edit &amp; Download Report
                </a>
              </div>
            )}

            {/* Print */}
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 text-sm cursor-pointer text-gray-500 hover:text-[#0B163F] transition-colors border border-gray-200 rounded-lg px-4 py-2"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>

            {/* Share */}
            <button
              onClick={() => {

                if (navigator.share) {
                  navigator.share({
                    title:
                      pressRelease.title,
                    text:
                      pressRelease.summary,
                    url:
                      window.location.href,
                  });
                } else {
                  window.open(
                    `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                      window.location.href
                    )}`,
                    "_blank"
                  );
                }
              }}
              className="flex items-center gap-2 text-sm cursor-pointer text-white bg-[#D34586] hover:bg-[#D34586]/90 transition-colors rounded-lg px-4 py-2"
            >
              <Share2 className="w-4 h-4" />
              Share
            </button>

          </div>
        </div>

        {/* Summary */}
        {/* {pressRelease.summary && (
          <div className="mb-8">

            <p className="text-lg leading-relaxed text-gray-600 font-medium border-l-4 border-[#D34586] pl-5 italic">
              {pressRelease.summary}
            </p>

          </div>
        )} */}

        <div
          className="wp-content
    prose prose-lg max-w-none
    wrap-break-word
    prose-headings:text-[#0B163F]
    prose-headings:font-bold
    prose-p:text-gray-700
    prose-p:leading-loose
    prose-a:text-[#1676BF]
    prose-a:no-underline
    hover:prose-a:text-[#D34586]
    prose-strong:text-[#0B163F]
    prose-img:rounded-xl
    prose-img:shadow-md
    prose-img:border
    prose-blockquote:border-[#D34586]
    prose-blockquote:text-gray-600
    prose-li:text-gray-700
    prose-table:w-full
    prose-td:border
    prose-th:border
    prose-th:bg-gray-50
  "
          dangerouslySetInnerHTML={{
            __html: pressRelease.content,
          }}
        />


        {
          pressRelease?.upload_file_press_release && (() => {
            const file = pressRelease.upload_file_press_release;

            const isPDF =
              (typeof file === "string" && file.includes(".pdf")) ||
              (typeof file === "object" && file?.name?.includes(".pdf"));

            const fileURL =
              typeof file === "string" ? "/api/images?url=" + file : URL.createObjectURL(file);

            return (
              <div className="mt-6">
                {isPDF ? (
                  <iframe
                    src={fileURL}
                    title="Press Release Attachment"
                    className="w-full h-screen border border-gray-200 rounded-lg"
                  />
                ) : (
                  <div className="">
                    <p className="text-md text-foreground font-semibold mb-2">
                      Attached File:
                    </p>

                    <a
                      href={fileURL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className='text-sm bg-primary mt-4 py-2 px-4 rounded-md font-medium text-white'
                    >
                      {"Download " + (file?.name || "Attachment")}
                    </a>
                  </div>
                )}
              </div>
            );
          })()
        }

        {/* Disclaimer */}
        <div className="mt-10 p-5 bg-gray-50 rounded-xl border border-gray-100">

          <p className="text-xs text-gray-400 leading-relaxed">

            This press release is provided by the issuer.
            The statements and opinions expressed are those
            of the author and do not necessarily reflect the
            views of Zeest Media.

            <br />
            <br />

            © {new Date().getFullYear()}{" "}
            {pressRelease.company_name}. All rights reserved.

          </p>
        </div>
      </motion.article>

      {/* Sidebar */}
      <motion.aside
        initial={{ opacity: 0, x: 16 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
        className="lg:col-span-1 space-y-6"
      >

        {/* Company Card */}
        <div className="border border-gray-200 rounded-2xl overflow-hidden">

          <div className="bg-gray-50 px-5 py-4 border-b border-gray-200">

            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">
              About the Publisher
            </p>

          </div>

          <div className="p-5">

            <div className="flex items-center gap-3 mb-4">

              <div className="w-12 h-12 rounded-xl bg-[#0B163F]/5 flex items-center justify-center p-2">

                <img src="/logo/rocket-logo.png" alt="Zeest Media Logo Icon" />

              </div>

              <div>

                <p className="font-bold text-[#0B163F]">
                  {pressRelease.company_name}
                </p>

                <p className="text-sm text-gray-500">
                  Press Release Publisher
                </p>

              </div>

            </div>


          </div>
        </div>

        {/* Release Info */}
        <div className="border border-gray-200 rounded-2xl overflow-hidden">

          <div className="bg-gray-50 px-5 py-4 border-b border-gray-200">

            <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">
              Release Info
            </p>

          </div>

          <div className="p-5 space-y-4 text-sm">

            <div className="flex justify-between gap-4">

              <span className="text-gray-400">
                Published
              </span>

              <span className="font-medium text-[#0B163F] text-right">
                {formattedDate}
              </span>

            </div>

            <div className="flex justify-between gap-4">

              <span className="text-gray-400">
                Language
              </span>

              <span className="font-medium text-[#0B163F]">
                English
              </span>

            </div>

            <div className="flex justify-between gap-4">

              <span className="text-gray-400">
                Release ID
              </span>

              <span className="font-mono text-gray-500">
                #{pressRelease.id}
              </span>

            </div>

          </div>
        </div>

        {/* Distributed By */}
        <div className="border border-gray-200 rounded-2xl p-6 text-center">

          <p className="text-xs text-gray-400 mb-3">
            Distributed via
          </p>

          <img
            src="/logo/logo.png"
            alt="Zeest Media"
            className="h-8 w-auto object-contain mx-auto"
          />

          <p className="text-xs text-gray-400 mt-3">
            ZM Newswire Newsroom
          </p>

        </div>
      </motion.aside>
    </div>
  );
};

export default PressContent;