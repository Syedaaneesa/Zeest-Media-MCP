"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Globe,
  FileText,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  ShoppingBag,
  ChevronRight,
  ChevronLeft,
  Search,
  Loader,
  ChevronDown,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Orders } from "@/context/GuestPosts";
import axios from "axios";
import { toast } from "sonner";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Input } from "../ui/input";

const statusConfig: any = {
  pending: { label: "Pending", color: "#F59E0B", bg: "#FEF3C7", icon: Clock },
  in_progress: { label: "In Progress", color: "#1676BF", bg: "#DBEAFE", icon: Loader2 },
  published: { label: "Published", color: "#10B981", bg: "#D1FAE5", icon: CheckCircle },
  rejected: { label: "Rejected", color: "#EF4444", bg: "#FEE2E2", icon: XCircle },
};

const ALL_STATUSES = ['all', 'draft', 'pending', 'scheduled', 'published', 'rejected'];

const statusColors: Record<string, string> = {
  draft: 'bg-gray-100 text-gray-600',
  pending: 'bg-yellow-100 text-yellow-700',
  scheduled: 'bg-blue-100 text-blue-700',
  published: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
};


export default function AdminGuestPosts() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [guestPosts, setGuestPosts] = useState<Orders[]>([]);
  const [loading, setLoading] = useState(false);
  const hasOrders = guestPosts && guestPosts.length > 0;
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [parentloadingProcess, setParentLoadingProcess] = useState(false);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, [currentPage, search, statusFilter]);

  const filteredGuestPosts = guestPosts.filter((gp) => {
    const matchSearch =
      !search ||
      gp.user?.user_metadata?.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      gp.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
      gp.total?.toString().includes(search.toLowerCase()) ||
      gp.coupon?.toLowerCase().includes(search.toLowerCase()) ||
      gp.paypal_order_id?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || gp.status === statusFilter;

    return matchSearch && matchStatus;
  });


  const totalPages = Math.ceil(filteredGuestPosts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;

  const paginatedReleases = filteredGuestPosts.slice(
    startIndex,
    startIndex + itemsPerPage
  );


  useEffect(() => {
    const fetchGuestPosts = async () => {
      setLoading(true);
      try {
        const response = await fetch('/api/admin/guest-posts');
        if (response.ok) {
          const data = await response.json();
          setGuestPosts(data.data);
        }
      } catch (error) {
        console.error('Error fetching guest posts:', error);
      }
      setLoading(false);
    }
    fetchGuestPosts();
  }, []);


  const updateStatus = async (id: string, status: string, note?: string): Promise<void> => {
    try {

      setParentLoadingProcess(true);
      const response = await axios.patch(`/api/admin/guest-posts/${id}`, { status });

      if (response.status == 201 || response.status == 200) {
        let updatedItem: Orders | null = null;

        setGuestPosts((prev: Orders[]) => {
          const updated = prev.map((gp: Orders) => {
            if (gp.id === id) {
              updatedItem = { ...gp, status };
              return updatedItem;
            }
            return gp;
          });
          return updated;
        });

        if (updatedItem) {
          await axios.post("/api/resend/send-guest-status", {
            id: (updatedItem as Orders).user_id,
            email: (updatedItem as Orders)?.user?.email,
            status,
            total: (updatedItem as Orders).total,
            paid: (updatedItem as Orders).paid,
            coupon: (updatedItem as Orders).coupon,
            paypal_order_id: (updatedItem as Orders).paypal_order_id,
            websites: (updatedItem as Orders).websites,
            note,
            adminMessage: note,
          });
        }
        toast.success("Status Successfully Updated")
        setParentLoadingProcess(false)
      } else {
        setParentLoadingProcess(false)
        toast.error("Something Went Wrong!")
      }
    } catch (err: any) {
      console.error('Update error', err);
      setParentLoadingProcess(false)
      toast.error(err.message)
    }
  };


  return (
    <div className="w-full min-h-screen flex">

      <div className="flex-1 flex flex-col">

        {/* Content */}
        <div className="w-full px-8 py-1 min-h-[90vh]">

          {loading && (
            <div className="w-full min-h-[80vh] flex items-center justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 rounded-full border-4 border-[#D34586]/20 border-t-[#D34586]"
              />
            </div>
          )}


          {/* Filters */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search by name, total price or email..."
                className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#D34586]/20 focus:border-[#D34586]"
              />
            </div>

            <div className="flex gap-2 flex-wrap">
              {ALL_STATUSES.map(s => (
                <button
                  key={s}
                  onClick={() => setStatusFilter(s)}
                  className={`px-3 py-2 text-xs font-semibold rounded-lg capitalize transition-all ${statusFilter === s
                    ? 'bg-[#0B163F] text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                >
                  {s === 'all' ? 'All' : s.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>


          {/* Orders */}

          <div className="flex flex-col gap-2 mt-3">

            {!loading && hasOrders &&
              paginatedReleases.map((post: Orders, i: number) => (
                <motion.div
                  key={post.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="bg-white rounded-2xl border shadow-sm p-5 flex flex-col gap-5 hover:shadow transition-shadow"
                >
                  {/* User + Order Header */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      {/* User Avatar */}
                      <div className="w-9 h-9 rounded-xl overflow-hidden bg-[#0B163F]/5 shrink-0">
                        {post.user?.user_metadata?.avatar_url ? (
                          <img
                            src={post.user.user_metadata.avatar_url}
                            alt="User Image"
                            referrerPolicy="no-referrer"   // ← Add this
                            crossOrigin="anonymous"        // ← Also helpful
                            className="w-full h-full object-cover rounded-full"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[#0B163F] font-semibold text-lg">
                            {(post.user?.user_metadata?.full_name || post.user?.email || "?")[0]?.toUpperCase()}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold text-[#0B163F] truncate">
                          {post.user?.user_metadata?.full_name || "Unknown User"}
                        </p>
                        <p className="text-sm text-gray-500 truncate">
                          {post.user?.email}
                        </p>
                      </div>
                    </div>

                    {/* Right Side */}
                    <div className="flex flex-col items-end gap-2">
                      <span className="text-xl font-bold text-[#D34586]">
                        ${post.total}
                      </span>
                      <StatusDropdown
                        current={post}
                        updateStatus={updateStatus}
                      />
                    </div>
                  </div>

                  {/* Websites */}
                  <div className="grid grid-cols-1 gap-4 pt-2">
                    {post.websites?.map((website: any, idx: number) => (
                      <div key={idx} className="flex justify-between items-start gap-2 bg-gray-50 rounded-xl p-4">
                        <div className="flex-1 min-w-0">
                          <a
                            href={website.url?.startsWith("http") ? website.url : "https://" + website.url}
                            target="_blank"
                            rel="noreferrer"
                            className="text-[#1676BF] hover:underline font-medium block"
                          >
                            {website.websiteName || website.url}
                          </a>

                          {website.categories?.name && (
                            <span className="text-xs bg-[#1676BF]/10 text-[#1676BF] px-2.5 py-0.5 rounded-full mt-1.5 inline-block">
                              {website.categories.name}
                            </span>
                          )}

                        </div>

                        <div className="flex flex-col items-end gap-2 text-right shrink-0">
                          <span className="font-bold text-[#D34586] text-lg">
                            ${website.price}
                          </span>

                          <div className="flex flex-wrap gap-1.5 justify-end">
                            {website.da && (
                              <span className="text-xs bg-[#0B163F]/10 text-[#0B163F] px-2 py-0.5 rounded-full">
                                DA {website.da}
                              </span>
                            )}
                            {website.tat && (
                              <span className="text-xs bg-[#0B163F]/10 text-[#0B163F] px-2 py-0.5 rounded-full">
                                TAT {website.tat}
                              </span>
                            )}
                          </div>

                         {website.documentUrl && (
                            <a
                              href={"/api/images?url=" + website.documentUrl}
                              target="_blank"
                              className="w-fit flex items-center gap-1.5 text-xs bg-[#1676BF] hover:bg-[#085a99] text-white px-3 py-2 rounded-full transition-colors"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Document
                            </a>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              ))}

          </div>

          {/* Pagination */}
          {guestPosts.length > 0 && (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Items per page:</span>
                <Select value={String(itemsPerPage)} onValueChange={(v: string) => { setItemsPerPage(Number(v)); setCurrentPage(1); }}>
                  <SelectTrigger className="w-17.5 h-8 bg-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>

                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }

                  return (
                    <Button
                      key={pageNum}
                      variant={currentPage === pageNum ? "default" : "outline"}
                      size="icon"
                      className={`h-8 w-8 ${currentPage === pageNum ? 'bg-[#0B163F] text-white' : ''}`}
                      onClick={() => setCurrentPage(pageNum)}
                    >
                      {pageNum}
                    </Button>
                  );
                })}

                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages || totalPages === 0}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>

              <span className="text-sm text-gray-600">
                Showing {startIndex + 1}-{Math.min(startIndex + itemsPerPage, guestPosts.length)} of {guestPosts.length}
              </span>
            </div>
          )}


          {/* No Orders */}
          {!loading && !hasOrders && (
            <div className="w-full text-center py-16 bg-white rounded-2xl border">
              <div className="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-6">
                <ShoppingBag className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-[#0B163F]">
                No guest post order found
              </h3>
              <p className="text-gray-500 mb-6">
                It looks like you haven't received any guest post orders yet. Once you start receiving orders, they will appear here.
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}


function StatusDropdown({
  current,
  updateStatus,
}: {
  current: any;
  updateStatus: (id: string, status: string, note?: string,) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const statuses = ['draft', 'pending', 'scheduled', 'published', 'rejected'];
  const [loadingProcess, setLoadingProcess] = useState(false)
  const [note, setNote] = useState<string>('')

  return (
    <div className="relative ">

      <button
        onClick={() => setOpen(!open)}
        className={`flex items-center cursor-pointer gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-full capitalize ${statusColors[current.status] || 'bg-gray-100 text-gray-600'
          }`}
      >
        {loadingProcess ? <Loader size={14} className='animate-spin' /> : current?.status.replace('_', ' ') || '-'}
        <ChevronDown className="w-3 h-3" />
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -4 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -4 }}
              className="absolute left-0 top-full mt-1 z-20 bg-white border border-gray-200 rounded-xl shadow-xl py-1 min-w-37.5"
            >
              {statuses.map(s => (

                <Dialog key={s}>
                  <DialogTrigger className={`w-full flex items-center cursor-pointer gap-2 px-3 py-2 text-xs capitalize hover:bg-gray-50 ${current.status === s ? 'font-bold' : ''}`}>
                    <span
                      className={`w-2 h-2 rounded-full ${statusColors[s]?.split(' ')[0]
                        }`}
                    />
                    {s}
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Are you absolutely sure?</DialogTitle>
                      <DialogDescription>
                        The status will change to {s}
                      </DialogDescription>

                      {
                        s === "rejected" && <Input onChange={(e) => setNote(e.target.value)} placeholder='Enter Your Note' className='my-2' />
                      }

                      <div className="flex items-center justify-between">
                        <DialogClose asChild>

                          <Button variant={'secondary'} className='text-white'>Cancel</Button>
                        </DialogClose>

                        <DialogClose asChild>
                          <Button variant={'default'}
                            onClick={async () => {
                              setOpen(false);
                              setLoadingProcess(true);
                              await updateStatus(current.id, s, note);
                              setLoadingProcess(false);
                            }}
                            className='text-white'>Change</Button>
                        </DialogClose>

                      </div>
                    </DialogHeader>
                  </DialogContent>
                </Dialog>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}