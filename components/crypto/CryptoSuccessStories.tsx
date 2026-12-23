"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Eye, Users } from 'lucide-react';

const stories = [
  {
    company: 'NexusDeFi Protocol',
    category: 'DeFi',
    icon: TrendingUp,
    metric: '5x',
    metricLabel: 'TVL Growth in 60 Days',
    description: 'A protocol launch distributed across 500+ crypto outlets drove 5x TVL growth and listings on 3 major aggregators.',
    color: '#D34586',
  },
  {
    company: 'MetaRealm NFT',
    category: 'NFT',
    icon: Eye,
    metric: '2.5M',
    metricLabel: 'Mint Reach',
    description: 'A collection launch with influencer outreach reached 2.5M targeted users and sold out the genesis mint in 4 hours.',
    color: '#1676BF',
  },
  {
    company: 'ChainPlay Studios',
    category: 'GameFi',
    icon: Users,
    metric: '180K',
    metricLabel: 'New Community Members',
    description: 'A GameFi token announcement combined with Telegram marketing brought 180K new community members in one month.',
    color: '#10B981',
  },
];

export default function CryptoSuccessStories() {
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
            <TrendingUp className="w-4 h-4" />
            <span className="text-sm font-semibold">Success Stories</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0B163F] mb-4">
            Real Results, Real Impact
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            See how crypto projects like yours amplified their story with ZM Crypto
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {stories.map((story, index) => (
            <motion.div
              key={story.company}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              whileHover={{ y: -8 }}
              className="group bg-gray-50 hover:bg-white border border-gray-100 hover:shadow-xl rounded-3xl p-8 transition-all duration-300 flex flex-col"
            >
              <div className="flex items-center gap-3 mb-6">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{ backgroundColor: `${story.color}15` }}
                >
                  <story.icon className="w-6 h-6" style={{ color: story.color }} />
                </div>
                <div>
                  <p className="font-bold text-[#0B163F]">{story.company}</p>
                  <p className="text-xs text-gray-500">{story.category}</p>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-5xl font-bold mb-1" style={{ color: story.color }}>
                  {story.metric}
                </p>
                <p className="text-sm text-gray-500 font-medium">{story.metricLabel}</p>
              </div>

              <p className="text-gray-600 text-sm leading-relaxed flex-1">
                {story.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}