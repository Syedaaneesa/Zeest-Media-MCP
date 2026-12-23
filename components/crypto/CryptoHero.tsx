"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Bitcoin, Coins, TrendingUp } from 'lucide-react';
import { Button } from "@/components/ui/button";

export default function CryptoHero() {
  return (
    <section className="bg-[#0B163F] pt-28 pb-10 relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-0 w-96 h-96 bg-[#D34586]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-[#1676BF]/15 rounded-full blur-3xl" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-150 h-px bg-linear-to-r from-transparent via-[#D34586]/30 to-transparent" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D34586]/20 text-[#D34586] mb-6 border border-[#D34586]/30"
        >
          <Sparkles className="w-4 h-4" />
          <span className="text-sm font-semibold">ZM Crypto</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-4xl lg:text-5xl font-bold text-white mb-3 leading-[1.1]"
        >
          Choose Your <span className="text-[#D34586]">Distribution Package</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-xl text-white/70 max-w-2xl mx-auto mb-6"
        >
          Transparent pricing for blockchain, Web3, DeFi, NFT, and crypto projects.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex flex-wrap justify-center gap-4"
        >
          <a href={'https://calendly.com/zeestmedia-info/30min'} target="_blank" rel="noopener noreferrer">
            <Button size="lg" className="bg-[#D34586] hover:bg-[#D34586]/90 text-white">
              Book a Meeting
            </Button>
          </a>
          <a href="#pricing">
            <Button size="lg" variant="outline" className="border-white/20 text-black hover:bg-white hover:text-[#0B163F]">
              View Pricing
            </Button>
          </a>
        </motion.div>

        {/* Trust signals */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex flex-wrap justify-center gap-8 mt-8"
        >
          <div className="flex items-center gap-2 text-white/60 text-sm">
            <Bitcoin className="w-5 h-5 text-[#D34586]" />
            <span>Crypto-Native Distribution</span>
          </div>
          <div className="flex items-center gap-2 text-white/60 text-sm">
            <Coins className="w-5 h-5 text-[#1676BF]" />
            <span>Web3 Audience Targeting</span>
          </div>
          <div className="flex items-center gap-2 text-white/60 text-sm">
            <TrendingUp className="w-5 h-5 text-[#D34586]" />
            <span>Guaranteed Pickups</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}