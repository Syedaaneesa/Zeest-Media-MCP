"use client";

import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Rocket } from 'lucide-react';
import { Button } from "@/components/ui/button";

export default function CryptoCTA1() {
  return (
    <section className="py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-linear-to-r from-[#d61a6f] to-[#086dba] px-8 py-12 md:px-16 md:py-16"
        >
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
          <div className="absolute bottom-0 left-0 w-72 h-72 bg-white/10 rounded-full blur-3xl -ml-20 -mb-20" />

          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
            <div className="text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/20 text-white mb-4">
                <Rocket className="w-4 h-4" />
                <span className="text-xs font-bold uppercase tracking-wide">Launch Ready</span>
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-white mb-3">
                Ready to Launch Your Crypto Campaign?
              </h3>
              <p className="text-white/80 text-lg max-w-xl">
                Join 1,200+ blockchain projects already amplifying their story with ZM Crypto.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 shrink-0">
              <a href={'/dashboard/sent-press-release?niche=crypto&type=new'}>
                <Button size="lg" className="bg-white text-[#D34586] hover:bg-white/90 group">
                  Get Started
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </a>
              <a href={'/aiprwriter'}>
                <Button size="lg" variant="outline" className="border-white/40 bg-black text-white hover:bg-white/20">
                  <Sparkles className="w-4 h-4 mr-2" />
                  Try AI Writer
                </Button>
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}