"use client";

import AppSidebar from '../../AppSidebar'
import { Bell, FileDown, FileSpreadsheet, Menu } from 'lucide-react'
import { formatCompactViews } from "@/lib/reportTypes";
import { useState } from 'react';

const ReportComponent = ({ pdfPreviewUrl, pdfDownloadUrl, excelDownloadUrl, user, settings, rows }: any) => {
    const [sidebarOpen, setSidebarOpen] = useState(false)
    return (
        <div className="w-full min-h-screen flex">

            <AppSidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

            {/* Overlay */}
            {sidebarOpen && (
                <div className="fixed inset-0 z-99 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
            )}

            {/* Main */}
            <div className="flex-1 flex flex-col">
                {/* Top Bar */}
                <header className="bg-white border-b border-gray-200 px-6 py-2 flex items-center justify-between sticky top-0 z-30">
                    <div className="flex items-center gap-4">
                        <button onClick={() => setSidebarOpen(true)} className="lg:hidden text-gray-500 hover:text-gray-700">
                            <Menu className="w-6 h-6" />
                        </button>
                        <div>
                            <h1 className="text-lg font-bold text-[#0B163F]">
                                Dashboard
                            </h1>
                            <p className="text-xs text-gray-400">Zeest Media</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button className="relative w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200">
                            <Bell className="w-4 h-4" />
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#D34586] rounded-full" />
                        </button>
                        <div className="w-9 h-9 rounded-full bg-[#D34586] flex items-center justify-center text-white text-sm font-bold">
                            {user?.user_metadata?.full_name?.[0] || 'A'}
                        </div>
                    </div>
                </header>

                <div className="w-full mx-auto px-6 py-3 min-h-[90vh]">
                    <div className="max-w-5xl mx-auto px-6 py-10 mt-1">
                        <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-6 flex flex-wrap items-start justify-between gap-4">
                            <div className="flex-3">
                                <h1 className="text-xl font-bold text-[#0B163F] mb-1">
                                    {settings.headline || "Distribution Report"}
                                </h1>
                                <p className="text-sm text-gray-500">
                                    {[settings.issuerName, settings.publishedDate]
                                        .filter(Boolean)
                                        .join(" · ")}
                                </p>
                                <div className="flex flex-wrap gap-8 mt-4">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                            Placements
                                        </p>
                                        <p className="text-lg font-bold text-[#0B163F]">{rows.length}</p>
                                    </div>
                                    {settings.totalReach != null && (
                                        <div>
                                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                                                Total Reach
                                            </p>
                                            <p className="text-lg font-bold text-[#0B163F]">
                                                {formatCompactViews(settings.totalReach)}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <a
                                    href={pdfDownloadUrl}
                                    target='_blank'
                                    className="flex items-center gap-2 text-sm font-semibold text-white bg-[#D34586] hover:bg-[#D34586]/90 transition-colors rounded-lg px-4 py-2"
                                >
                                    <FileDown className="w-4 h-4" /> Download PDF
                                </a>
                                <a
                                    href={excelDownloadUrl}
                                    target='_blank'
                                    className="flex items-center gap-2 text-sm font-semibold text-[#0B163F] border border-gray-200 hover:bg-gray-100 transition-colors rounded-lg px-4 py-2"
                                >
                                    <FileSpreadsheet className="w-4 h-4" /> Download Excel
                                </a>
                            </div>
                        </div>

                        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                            <iframe
                                src={pdfPreviewUrl}
                                title="Distribution Report PDF Preview"
                                className="w-full"
                                style={{ height: "100vh", border: "none", display: "block" }}
                            />
                        </div>
                        <p className="text-center text-xs text-gray-400 mt-4">
                            Can&apos;t see the preview?{" "}
                            <a href={pdfDownloadUrl} className="text-[#1676BF] hover:underline">
                                Download the PDF
                            </a>{" "}
                            instead.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ReportComponent