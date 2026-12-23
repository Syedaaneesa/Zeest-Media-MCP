"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { FileText, Sparkles, Globe, BarChart3 } from 'lucide-react';

const steps = [
  { icon: FileText, title: 'Submit Your Release', description: 'Upload your crypto press release or let our AI writer craft a Web3-ready draft in minutes.', color: '#D34586' },
  { icon: Sparkles, title: 'Crypto Optimization', description: 'We optimize for crypto SEO, GEO, and editorial quality with crypto-native language.', color: '#1676BF' },
  { icon: Globe, title: 'Crypto Distribution', description: 'Your story goes live across 500+ premium crypto and blockchain media outlets worldwide.', color: '#D34586' },
  { icon: BarChart3, title: 'Track & Report', description: 'Monitor pickups, investor reach, and community engagement in real-time on your dashboard.', color: '#1676BF' },
];

export default function CryptoHowItWorks() {
  return (
    <section className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D34586]/10 text-[#D34586] mb-6">
            <span className="text-sm font-semibold">Simple Process</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0B163F] mb-4">
            How It Works
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            From submission to publication in four simple steps
          </p>
        </motion.div>

        <div className="relative">
          <div className="hidden lg:block absolute top-12 left-[12.5%] right-[12.5%] h-0.5 bg-linear-to-r from-[#D34586]/30 via-[#1676BF]/30 to-[#D34586]/30" />

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, index) => (
              <motion.div
                key={step.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative text-center"
              >
                <div className="relative inline-flex items-center justify-center w-24 h-24 rounded-full bg-white border-2 border-gray-100 shadow-lg mb-6 z-10">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center" style={{ backgroundColor: `${step.color}15` }}>
                    <step.icon className="w-7 h-7" style={{ color: step.color }} />
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[#0B163F] text-white text-sm font-bold flex items-center justify-center shadow-lg">
                    {index + 1}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-[#0B163F] mb-2">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed text-sm">{step.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
