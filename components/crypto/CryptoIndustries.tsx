"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Coins, Layers, Gamepad2, Network, Boxes, Wallet, Wifi, Server } from 'lucide-react';

const industries = [
  { icon: Coins, title: 'DeFi', description: 'Lending, DEXs, yield aggregators, and decentralized financial protocols.', color: '#D34586' },
  { icon: Boxes, title: 'NFT', description: 'Marketplaces, collections, gaming assets, and digital ownership platforms.', color: '#1676BF' },
  { icon: Gamepad2, title: 'GameFi', description: 'Play-to-earn, metaverse games, and blockchain gaming ecosystems.', color: '#10B981' },
  { icon: Layers, title: 'Layer 1 / Layer 2', description: 'Blockchains, scaling solutions, and infrastructure protocols.', color: '#F59E0B' },
  { icon: Network, title: 'Metaverse', description: 'Virtual worlds, digital land, and immersive 3D experiences.', color: '#8B5CF6' },
  { icon: Server, title: 'DAOs', description: 'Decentralized autonomous organizations and governance platforms.', color: '#D34586' },
  { icon: Wallet, title: 'Wallets & Tools', description: 'Crypto wallets, portfolio trackers, and developer tooling.', color: '#1676BF' },
  { icon: Wifi, title: 'Web3 Infrastructure', description: 'Oracles, node providers, indexing, and cross-chain bridges.', color: '#10B981' },
];

export default function CryptoIndustries() {
  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1676BF]/10 text-[#1676BF] mb-6">
            <span className="text-sm font-semibold">Who We Serve</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0B163F] mb-4">
            Every Corner of Crypto
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            From DeFi to GameFi - we speak fluent Web3
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5">
          {industries.map((industry, index) => (
            <motion.div
              key={industry.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.06 }}
              whileHover={{ y: -6 }}
              className="group bg-white hover:bg-gray-50 border border-gray-100 hover:shadow-lg rounded-2xl p-6 transition-all duration-300"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                style={{ backgroundColor: `${industry.color}15` }}
              >
                <industry.icon className="w-6 h-6" style={{ color: industry.color }} />
              </div>
              <h3 className="text-lg font-bold text-[#0B163F] mb-2">{industry.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{industry.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

