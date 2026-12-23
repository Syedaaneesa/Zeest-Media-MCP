"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Newspaper, Megaphone, Coins, BarChart3, Bitcoin, Send } from 'lucide-react';

const services = [
  {
    icon: Newspaper,
    title: 'Press Release Distribution',
    description: 'Get your crypto news published across 500+ premium blockchain and finance media outlets worldwide.',
    color: '#D34586',
  },
  {
    icon: Megaphone,
    title: 'Crypto Influencer Outreach',
    description: 'Connect with top crypto influencers on Twitter/X, YouTube, and Telegram to amplify your message.',
    color: '#1676BF',
  },
  {
    icon: Coins,
    title: 'ICO / IDO / IEO Promotion',
    description: 'Launch your token sale with maximum visibility across crypto investor communities and media.',
    color: '#10B981',
  },
  {
    icon: BarChart3,
    title: 'Exchange Listing PR',
    description: 'Announce your token listing with targeted campaigns reaching traders and investors instantly.',
    color: '#F59E0B',
  },
  {
    icon: Bitcoin,
    title: 'Crypto SEO & GEO',
    description: 'Optimize your project for both traditional search and AI engines like ChatGPT and Perplexity.',
    color: '#8B5CF6',
  },
  {
    icon: Send,
    title: 'Social & Telegram Marketing',
    description: 'Build engaged communities across Telegram, Discord, Twitter, and Reddit with targeted content.',
    color: '#D34586',
  },
];

export default function CryptoServices() {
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
            <span className="text-sm font-semibold">Our Crypto Services</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0B163F] mb-4">
            Full-Stack Crypto Marketing
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Everything you need to launch, grow, and dominate in the crypto space
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              whileHover={{ y: -6 }}
              className="group bg-gray-50 hover:bg-white border border-gray-100 hover:shadow-xl rounded-2xl p-7 transition-all duration-300"
            >
              <div
                className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                style={{ backgroundColor: `${service.color}15` }}
              >
                <service.icon className="w-7 h-7" style={{ color: service.color }} />
              </div>
              <h3 className="text-xl font-bold text-[#0B163F] mb-3">{service.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{service.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}