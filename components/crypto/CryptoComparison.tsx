"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Check, X, Trophy } from 'lucide-react';

const features = [
  { name: 'Crypto-Specific Outlets', zm: 'Upto 500+', traditional: '0-5' },
  { name: 'Web3 Audience Targeting', zm: true, traditional: false },
  { name: 'GEO for AI Search', zm: true, traditional: false, highlight: true },
  { name: 'Telegram / Discord Syndication', zm: true, traditional: false },
  { name: 'Crypto Influencer Outreach', zm: true, traditional: false },
  { name: 'Starting Price', zm: '$1899', traditional: '$2499' },
  { name: 'Crypto-Savvy Editors', zm: true, traditional: false },
  { name: 'Real-Time Analytics', zm: true, traditional: true },
];

export default function CryptoComparison() {
  return (
    <section className="py-24 bg-gray-50">
      <div className="max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D34586]/10 text-[#D34586] mb-6">
            <Trophy className="w-4 h-4" />
            <span className="text-sm font-semibold">The Difference</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0B163F] mb-4">
            Crypto PR vs Traditional PR
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Why crypto projects need a crypto-native distribution partner
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100"
        >
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left p-6 text-gray-500 font-medium">Feature</th>
                  <th className="px-6 py-3 text-center">
                    <div className="inline-flex flex-col items-center">
                      <div className="px-4 py-2 bg-linear-to-r from-[#D34586] to-[#1676BF] rounded-xl mb-2">
                        <span className="text-white font-bold">ZM Crypto</span>
                      </div>
                      <span className="text-xs text-gray-400">Recommended</span>
                    </div>
                  </th>
                  <th className="px-6 py-3 text-center text-gray-700 font-semibold">Traditional PR</th>
                </tr>
              </thead>
              <tbody>
                {features.map((feature, index) => (
                  <motion.tr
                    key={feature.name}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className={`border-b border-gray-50 hover:bg-gray-50/50 transition-colors ${feature.highlight ? 'bg-[#D34586]/5' : ''}`}
                  >
                    <td className="p-6 font-medium text-gray-800">
                      <div className="flex items-center gap-2">
                        {feature.name}
                        {feature.highlight && (
                          <span className="px-2 py-1 text-xs font-bold bg-[#D34586] text-white rounded-full">Exclusive</span>
                        )}
                      </div>
                    </td>
                    <td className="p-6 text-center">
                      {typeof feature.zm === 'boolean' ? (
                        feature.zm ? (
                          <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-sm text-green-600">
                            Yes
                          </div>
                        ) : (
                          <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-100 text-sm text-red-600">
                            No
                          </div>
                        )
                      ) : (
                        <span className="font-bold text-[#0B163F]">{feature.zm}</span>
                      )}
                    </td>
                    <td className="p-6 text-center">
                      {typeof feature.traditional === 'boolean' ? (
                        feature.traditional ? (
                          <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-green-100 text-sm text-green-600">
                            Yes
                          </div>
                        ) : (
                          <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-red-100 text-sm text-red-600">
                            No
                          </div>
                        )
                      ) : (
                        <span className="text-gray-600">{feature.traditional}</span>
                      )}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </div>
    </section>
  );
}