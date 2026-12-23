"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Calendar, ArrowRight, BookOpen, Search, X, Loader2 } from "lucide-react";
import { format, subDays, subWeeks, subMonths } from "date-fns";
import { stripHtml } from "string-strip-html";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationLink,
    PaginationNext,
    PaginationPrevious,
} from "@/components/ui/pagination";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition, useEffect } from "react";

type PressReleaseType = {
    id: number;
    date: string;
    slug: string;
    title: { rendered: string };
    excerpt: { rendered: string };
    content?: { rendered: string };
    featured_image?: string;
    acf_logo_url?: string;
    _embedded?: any;
};

export default function NewsRoomClient({
    posts,
    currentPage,
    totalPages,
    searchQuery = "",
    fromDate = "",
    toDate = "",
}: {
    posts: PressReleaseType[];
    currentPage: number;
    totalPages: number;
    searchQuery?: string;
    fromDate?: string;
    toDate?: string;
}) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [isPending, startTransition] = useTransition();

    const [search, setSearch] = useState(searchQuery || "");
    const [datePreset, setDatePreset] = useState("all");
    const [dateFrom, setDateFrom] = useState(fromDate || "");
    const [dateTo, setDateTo] = useState(toDate || "");
    const [showCustomDialog, setShowCustomDialog] = useState(false);

    useEffect(() => {
        setSearch(searchQuery || "");
        setDateFrom(fromDate || "");
        setDateTo(toDate || "");
    }, [searchQuery, fromDate, toDate]);

    const updateFilters = (newSearch: string, newFrom: string = "", newTo: string = "") => {
        const params = new URLSearchParams(searchParams?.toString() || "");

        if (newSearch.trim()) params.set("search", newSearch.trim());
        else params.delete("search");

        if (newFrom) params.set("from", newFrom);
        else params.delete("from");

        if (newTo) params.set("to", newTo);
        else params.delete("to");

        params.set("page", "1");

        startTransition(() => {
            router.push(`/newsroom?${params.toString()}`, { scroll: false });
        });
    };

    const handleSearchSubmit = () => {
        updateFilters(search, dateFrom, dateTo);
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "Enter") handleSearchSubmit();
    };

    const applyDatePreset = (preset: string) => {
        setDatePreset(preset);

        if (preset === "custom") {
            setShowCustomDialog(true);
            return;
        }

        // For presets (24h, week, month, all)
        const today = new Date().toISOString().split("T")[0];
        let from = "";
        let to = "";

        switch (preset) {
            case "24h":
                from = subDays(new Date(), 1).toISOString().split("T")[0];
                to = today;
                break;
            case "week":
                from = subWeeks(new Date(), 1).toISOString().split("T")[0];
                to = today;
                break;
            case "month":
                from = subMonths(new Date(), 1).toISOString().split("T")[0];
                to = today;
                break;
            case "all":
            default:
                from = "";
                to = "";
        }

        setDateFrom(from);
        setDateTo(to);
        updateFilters(search, from, to);
    };

    const applyCustomRange = () => {
        setShowCustomDialog(false);
        setDatePreset("custom");
        updateFilters(search, dateFrom, dateTo);
    };

    const clearCustomRange = () => {
        setShowCustomDialog(false);
        setDatePreset("all");
        setDateFrom("");
        setDateTo("");
        updateFilters(search, "", "");
    };

    const handleDialogClose = (open: boolean) => {
        setShowCustomDialog(open);
        if (!open && datePreset === "custom" && !fromDate && !toDate) {
            setDatePreset("all");
        }
    };
    return (
        <div className="w-full my-10">
            {/* Filters */}
            <div className="max-w-6xl mx-auto px-6 transform -translate-y-22">
                

                <div className=" bg-white rounded-2xl p-5 shadow-sm">
                    <div className="w-full flex items-center justify-center">
                    <div className="w-full flex flex-col md:flex-row gap-4 items-center">
                        {/* Search */}
                        <div className="relative flex-1 w-full flex gap-2">
                            <div className="relative flex-1">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <Input
                                    placeholder="Search press releases..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    className="pl-11 h-12 rounded-xl border-slate-200"
                                    disabled={isPending}
                                />
                            </div>
                            <button
                                onClick={handleSearchSubmit}
                                disabled={isPending}
                                className="h-12 px-6 cursor-pointer bg-[#D34586] hover:bg-[#c13a7a] text-white rounded-xl flex items-center justify-center transition-colors disabled:opacity-70"
                            >
                                {
                                    isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <Search className="w-5 h-5" />
                                }
                            </button>
                        </div>

                        {/* Date Preset */}
                        <div className="w-full md:w-64">
                            <Select value={datePreset} onValueChange={applyDatePreset}>
                                <SelectTrigger className="h-22 p-4 py-6 rounded-xl border-slate-200 cursor-pointer w-full">
                                    <SelectValue placeholder="Select Time Range" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Time</SelectItem>
                                    <SelectItem value="24h">Past 24 Hours</SelectItem>
                                    <SelectItem value="week">Past Week</SelectItem>
                                    <SelectItem value="month">Past Month</SelectItem>
                                    <SelectItem value="custom">
                                        Custom Range
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>
                </div>

            </div>

            {/* Custom Date Range Dialog */}
            <Dialog open={showCustomDialog} onOpenChange={handleDialogClose}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2">
                            <Calendar className="w-5 h-5" />
                            Custom Date Range
                        </DialogTitle>
                    </DialogHeader>

                    <div className="grid grid-cols-2 gap-4 py-4">
                        <div>
                            <label className="text-sm text-gray-500 mb-1 block">From</label>
                            <Input
                                type="date"
                                value={dateFrom}
                                onChange={(e) => setDateFrom(e.target.value)}
                                className="h-12"
                            />
                        </div>
                        <div>
                            <label className="text-sm text-gray-500 mb-1 block">To</label>
                            <Input
                                type="date"
                                value={dateTo}
                                onChange={(e) => setDateTo(e.target.value)}
                                className="h-12"
                            />
                        </div>
                    </div>

                    <DialogFooter className="flex gap-3">
                        <button
                            onClick={clearCustomRange}
                            className="px-5 py-2.5 text-sm border rounded-xl hover:bg-gray-50"
                        >
                            Clear
                        </button>
                        <button
                            onClick={applyCustomRange}
                            className="px-6 py-2.5 bg-[#D34586] text-white rounded-xl hover:bg-[#c13a7a]"
                        >
                            Apply Filter
                        </button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Posts List */}
            <div className="max-w-4xl mx-auto px-6 transform -translate-y-16">
                {posts.length === 0 ? (
                    <div className="text-center py-24">
                        <p className="text-gray-500 text-lg">
                            No press releases found for the selected period.
                        </p>
                    </div>
                ) : (
                    <div className="flex flex-col gap-5">
                        {posts.map((post, index) => {
                            const featuredImage = post.featured_image || post.acf_logo_url || "/logo/rocket-logo.png";
                            const author = post._embedded?.author?.[0]?.name || "Zeest Media";
                            const excerpt = stripHtml(
                                post.excerpt?.rendered || post.content?.rendered || ""
                            ).result.slice(0, 140).trim();

                            const date = post.date ? format(new Date(post.date), "MMM d, yyyy") : "";

                            return (
                                <motion.div
                                    key={post.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: index * 0.05 }}
                                >
                                    <Link
                                        href={`/newsroom/${post.slug}`}
                                        className="group flex flex-col sm:flex-row gap-4 border-b border-black/20 hover:bg-slate-50 rounded-xl p-3 transition-all duration-200"
                                    >
                                        <div className="w-32 h-32 shrink-0 overflow-hidden rounded-lg bg-slate-100">
                                            <img
                                                src={featuredImage}
                                                alt={stripHtml(post.title.rendered).result}
                                                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                                            />
                                        </div>

                                        <div className="flex-1 py-1">
                                            <h2
                                                className="text-lg font-bold text-[#0B163F] mb-3 line-clamp-2 group-hover:text-[#D34586] transition-colors"
                                                dangerouslySetInnerHTML={{ __html: post.title.rendered }}
                                            />
                                            <p className="text-gray-500 text-sm leading-relaxed mb-4">
                                                {excerpt}...
                                            </p>

                                            <div className="flex items-center justify-between text-xs text-gray-400">
                                                <div className="flex items-center gap-4">
                                                    <div className="flex items-center gap-1">
                                                        <img src="/logo/rocket-logo.png" alt="Zeest Media Logo" className="w-4 h-4 object-contain" />
                                                        <span>{author}</span>
                                                    </div>
                                                    <div className="flex items-center gap-1">
                                                        <Calendar className="w-3.5 h-3.5" />
                                                        <span>{date}</span>
                                                    </div>
                                                </div>

                                                <div className="text-[#D34586] font-semibold flex items-center gap-1 group-hover:gap-2 transition-all">
                                                    Read <ArrowRight className="w-4 h-4" />
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Pagination - Keep updated with current filters */}
            {totalPages > 1 && (
                <div className="my-10 flex justify-center transform -translate-y-12">
                    <Pagination>
                        <PaginationContent>
                            <PaginationItem>
                                <PaginationPrevious
                                    href={
                                        currentPage > 1
                                            ? `/newsroom?page=${currentPage - 1}${searchQuery ? `&search=${searchQuery}` : ""}${dateFrom ? `&from=${dateFrom}` : ""}${dateTo ? `&to=${dateTo}` : ""}`
                                            : "#"
                                    }
                                />
                            </PaginationItem>

                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                                .filter((p) => p === 1 || p === totalPages || (p >= currentPage - 2 && p <= currentPage + 2))
                                .map((p) => (
                                    <PaginationItem key={p}>
                                        <PaginationLink
                                            href={`/newsroom?page=${p}${searchQuery ? `&search=${searchQuery}` : ""}${dateFrom ? `&from=${dateFrom}` : ""}${dateTo ? `&to=${dateTo}` : ""}`}
                                            isActive={p === currentPage}
                                        >
                                            {p}
                                        </PaginationLink>
                                    </PaginationItem>
                                ))}

                            <PaginationItem>
                                <PaginationNext
                                    href={
                                        currentPage < totalPages
                                            ? `/newsroom?page=${currentPage + 1}${searchQuery ? `&search=${searchQuery}` : ""}${dateFrom ? `&from=${dateFrom}` : ""}${dateTo ? `&to=${dateTo}` : ""}`
                                            : "#"
                                    }
                                />
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </div>
            )}
        </div>
    );
}