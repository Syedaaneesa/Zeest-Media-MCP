"use client";

import { motion } from 'framer-motion';
import { ArrowRight, Zap, Clock } from 'lucide-react';
import { Button } from "@/components/ui/button";

export default function CryptoCTA2() {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-[#0B163F] px-8 py-12 md:px-16 md:py-14 border border-[#0B163F]"
        >
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-80 h-80 bg-[#D34586]/15 rounded-full blur-3xl -mt-32" />

          <div className="relative z-10 flex flex-col items-center text-center gap-6">

            <div>
              <h3 className="text-3xl md:text-4xl font-bold text-white mb-3">
                Start in Minutes, Not Weeks
              </h3>
              <p className="text-white/70 text-lg max-w-2xl">
                Submit your release and our crypto-savvy team handles the rest. Distribution begins within 24 hours.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-white/50 text-sm">
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#D34586]" /> No credit card required
              </span>
              <span className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#1676BF]" /> Cancel anytime
              </span>
            </div>

            <a href="/dashboard/sent-press-release?niche=crypto&type=new">
              <Button size="lg" className="bg-[#D34586] hover:bg-[#D34586]/90 text-white group">
                Submit Your Press Release
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}