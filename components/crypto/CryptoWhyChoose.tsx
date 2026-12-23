"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { Globe2, Zap, BarChart3, ShieldCheck, Users, Headphones } from 'lucide-react';

const reasons = [
  {
    icon: Globe2,
    title: 'Crypto-Native Network',
    description: 'Direct relationships with the top crypto and blockchain publications - not just general finance outlets.',
    color: '#1676BF',
  },
  {
    icon: Zap,
    title: 'GEO for AI Search',
    description: 'We optimize releases to appear in ChatGPT, Perplexity, and Gemini when investors ask about your project.',
    color: '#D34586',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description: 'Track pickups, investor reach, and engagement across every outlet in your live dashboard.',
    color: '#10B981',
  },
  {
    icon: ShieldCheck,
    title: 'Editorial Quality',
    description: 'Every release is reviewed by crypto-savvy editors before going live to ensure professional quality.',
    color: '#F59E0B',
  },
  {
    icon: Users,
    title: 'Web3 Audience Targeting',
    description: 'Reach the right investors and community members with precision targeting by chain and niche.',
    color: '#8B5CF6',
  },
  {
    icon: Headphones,
    title: 'Dedicated Crypto Support',
    description: 'A dedicated account manager who understands blockchain guides you through every campaign.',
    color: '#022dd1',
  },
];

export default function CryptoWhyChoose() {
  return (
    <section className="py-24 bg-[#0B163F] relative overflow-hidden">
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-0 w-96 h-96 bg-[#D34586]/10 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-[#1676BF]/10 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D34586]/20 text-[#D34586] text-sm font-semibold mb-4 border border-[#D34586]/30">
            Why ZM Crypto
          </span>
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-4">
            Why Choose <span className="text-[#D34586]">ZM Crypto</span>?
          </h2>
          <p className="text-white/60 text-lg max-w-2xl mx-auto">
            We don't just distribute press releases - we build your project's presence across the entire crypto media landscape.
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {reasons.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="group bg-white/5 backdrop-blur-xl border border-white/10 hover:bg-white/10 rounded-2xl p-6 transition-all duration-300"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                style={{ backgroundColor: `${item.color}25` }}
              >
                <item.icon className="w-6 h-6" style={{ color: item.color }} />
              </div>
              <h3 className="text-white font-bold text-base mb-2">{item.title}</h3>
              <p className="text-white/60 text-sm leading-relaxed">{item.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}