"use client";

import { motion } from 'framer-motion';
import { Calendar, Mail, Phone, Share2, Printer } from 'lucide-react';
import { format } from 'date-fns';
const PressContentClient = ({ pressRelease, error }: { pressRelease: any; error: any }) => {

  const formattedDate = pressRelease?.created_at
    ? format(
      new Date(pressRelease.created_at),
      "MMMM d, yyyy"
    )
    : "";


  return (
    <div className="max-w-6xl mx-auto pt-8 grid grid-cols-1 lg:grid-cols-4 gap-10">

      {/* Article */}
      <motion.article
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="lg:col-span-3"
      >

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-bold text-[#0B163F] leading-tight mb-3">
          {pressRelease.title}
        </h1>

        {/* Featured Image */}
        {!error && pressRelease?.featured_image && (
          <div className="mb-8 rounded-lg overflow-hidden border border-gray-100 shadow-sm">
            <img
              src={"/api/images?url=" + pressRelease.featured_image}
              alt={pressRelease.title}
              className="w-full object-cover max-h-105"
            />
          </div>
        )}
        {/* Meta row */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 pb-6 mb-6 border-b border-gray-200">
          <div className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            <span>{pressRelease.publish_type == "instant" ? "Instant" : formattedDate}</span>
          </div>
          <span className="text-gray-300">|</span>
          <span className="font-semibold text-[#0B163F]">{pressRelease.company_name}</span>
          {pressRelease.publish_type !== "instant" && <>
            <span className="text-gray-300">|</span>
            <span>{pressRelease.timezone}</span>
          </>
          }

          <div className="flex items-center gap-3">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-2 text-sm cursor-pointer text-gray-500 hover:text-[#0B163F] transition-colors border border-gray-200 rounded px-3 py-1.5"
            >
              <Printer className="w-4 h-4" />
              <span className="sm:inline">Print</span>
            </button>
            {pressRelease.status === "draft" && (
              <button
                onClick={() => window.location.href = `/dashboard/sent-press-release?id=${pressRelease.id}&type=edit&method=${pressRelease.method}`}
                className="flex items-center gap-2 text-sm cursor-pointer text-white bg-[#D34586] hover:bg-[#D34586]/90 transition-colors rounded px-3 py-1.5"
              >
                <span className="sm:inline">Pay & Publish</span>
              </button>
            )}
            {pressRelease.status === "published" && (
              <button
                onClick={() => window.navigator.share ? window.navigator.share({
                  title: pressRelease.title,
                  text: pressRelease.summary || '',
                  url: window.location.href
                }) : window.location.href = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                className="flex items-center gap-2 text-sm cursor-pointer text-white bg-[#D34586] hover:bg-[#D34586]/90 transition-colors rounded px-3 py-1.5"
              >
                <Share2 className="w-4 h-4" />
                <span className="sm:inline">Share</span>
              </button>
            )}
          </div>

        </div>

        {/* summary */}
        {pressRelease.summary && (
          <p className="text-sm font-normal mb-6 leading-relaxed">
           {pressRelease.summary}
          </p>
        )}
        {/* Body Content */}
        <div
          className="
              text-gray-700 text-base text-wrap leading-loose wrap-break-word
              [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-[#0B163F] [&_h1]:mt-8 [&_h1]:mb-4
              [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-[#0B163F] [&_h2]:mt-6 [&_h2]:mb-3
              [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-[#0B163F] [&_h3]:mt-5 [&_h3]:mb-2
              [&_p]:mb-5 [&_p]:text-gray-700
              [&_strong]:font-bold [&_strong]:text-[#0B163F]
              [&_img]:rounded-lg [&_img]:shadow-sm [&_img]:my-6 [&_img]:max-w-full [&_img]:border [&_img]:border-gray-100
              [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-5 [&_ul]:space-y-2
              [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-5 [&_ol]:space-y-2
              [&_li]:text-gray-700
              [&_a]:text-[#1676BF] [&_a]:underline [&_a]:hover:text-[#D34586]
              [&_blockquote]:border-l-4 [&_blockquote]:border-[#D34586] [&_blockquote]:pl-5 [&_blockquote]:italic [&_blockquote]:text-gray-600 [&_blockquote]:my-6
            "
          dangerouslySetInnerHTML={{ __html: pressRelease.content }}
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
        <div className="mt-8 mb-4 p-4 bg-gray-50 rounded-lg border border-gray-100">
          <p className="text-xs text-gray-400 leading-relaxed">
            This press release was distributed by Zeest AI Media Suite. The issuer is solely responsible for the content of this announcement.
            © {new Date().getFullYear()} {pressRelease.company_name}. All rights reserved.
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
            Zeest Media Newsroom
          </p>

        </div>
      </motion.aside>

   </div>
  )
}

export default PressContentClient; 


