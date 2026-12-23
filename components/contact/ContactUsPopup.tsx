"use client"

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, Loader2, DollarSign, Globe, User, Mail, Phone, Building2, FileText, Send } from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from 'sonner';
import axios from 'axios';
import Turnstile from "react-turnstile";

type Regions = {
  id: string;
  label: string;
}
const regions: Regions[] = [
  { id: 'european', label: 'European' },
  { id: 'asian', label: 'Asian' },
  { id: 'uk', label: 'UK' },
  { id: 'gulf', label: 'Gulf' },
  { id: 'china', label: 'China' },
  { id: 'japan', label: 'Japan' },
];


export default function ConatctUsPopup({ open, onClose }: any) {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");

  const handleSubmit = async (e: any) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) {
      toast.error('Please fill in all required fields.');
      return;
    }

    if (!turnstileToken) {
      toast.error("Please complete the verification.");
      return;
    }

    await axios.post("/api/resend/send-contact", { ...form, turnstileToken });

    setSubmitting(true);
    await new Promise(r => setTimeout(r, 1500));
    setSubmitting(false);
    setSubmitted(true);
    toast.success("Message sent! We'll get back to you shortly.");
  };

  const handleClose = () => {
    onClose();
    setTimeout(() => { setSubmitted(false); setForm({ name: '', email: '', subject: '', message: '' }); }, 300);
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed top-20 inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
            className="relative bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto z-10"
          >

            <div className="sticky top-0 z-10 bg-white rounded-t-3xl px-8 pt-8 pb-4 border-b border-gray-100">
              <div className="flex items-start justify-between">
                <div>
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#D34586]/10 text-[#D34586] text-xs font-semibold mb-2">
                    <DollarSign className="w-3.5 h-3.5" /> Contact Us
                  </div>
                  <h2 className="text-2xl font-bold text-[#0B163F]">Send Us a Message</h2>
                  <p className="text-gray-500 text-sm mt-1">Fill out the form and our team will respond within 24 hours.</p>
                </div>
                <button onClick={handleClose}
                  className="w-9 h-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors ml-4 shrink-0">
                  <X className="w-4 h-4 text-gray-600" />
                </button>
              </div>
            </div>
            {/* Form */}
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <div className="bg-white rounded-3xl p-10 shadow-xl border border-gray-100">
                {submitted ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
                      <CheckCircle className="w-10 h-10 text-green-600" />
                    </div>
                    <h3 className="text-xl font-bold text-[#0B163F] mb-2">Message Received!</h3>
                    <p className="text-gray-500">We'll be in touch shortly. Thank you!</p>
                    <Button className="mt-6 bg-[#D34586] hover:bg-[#D34586]/90 text-white"
                      onClick={() => { setSubmitted(false); setForm({ name: '', email: '', subject: '', message: '' }); }}>
                      Send Another
                    </Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-[#0B163F] font-medium mb-1.5 block">Name *</Label>
                        <Input placeholder="Your name" value={form.name}
                          onChange={e => setForm({ ...form, name: e.target.value })}
                          className="border-gray-200 focus:border-[#D34586]" />
                      </div>
                      <div>
                        <Label className="text-[#0B163F] font-medium mb-1.5 block">Email *</Label>
                        <Input type="email" placeholder="your@email.com" value={form.email}
                          onChange={e => setForm({ ...form, email: e.target.value })}
                          className="border-gray-200 focus:border-[#D34586]" />
                      </div>
                    </div>
                    <div>
                      <Label className="text-[#0B163F] font-medium mb-1.5 block">Subject</Label>
                      <Input placeholder="How can we help?" value={form.subject}
                        onChange={e => setForm({ ...form, subject: e.target.value })}
                        className="border-gray-200 focus:border-[#D34586]" />
                    </div>
                    <div>
                      <Label className="text-[#0B163F] font-medium mb-1.5 block">Message *</Label>
                      <Textarea placeholder="Tell us more about your inquiry..." value={form.message}
                        onChange={e => setForm({ ...form, message: e.target.value })}
                        className="border-gray-200 focus:border-[#D34586] min-h-35" />
                    </div>
                    <Turnstile
                      sitekey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
                      onVerify={(token) => {
                        setTurnstileToken(token);
                      }}
                      onExpire={() => {
                        setTurnstileToken("");
                      }}
                    />
                    <Button type="submit" disabled={submitting}
                      className="w-full bg-[#D34586] hover:bg-[#D34586]/90 text-white py-6 text-base">
                      {submitting ? (
                        <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Sending...</>
                      ) : (
                        <><Send className="w-5 h-5 mr-2" /> Send Message</>
                      )}
                    </Button>
                  </form>
                )}
              </div>
            </motion.div>


          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}