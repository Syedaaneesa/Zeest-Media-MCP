"use client";


import { motion } from 'framer-motion';
import { Newspaper, Globe, Rocket, Trophy } from 'lucide-react';

const stats = [
  { label: 'Crypto Media Outlets', value: 500, suffix: '+', icon: Newspaper, color: '#D34586' },
  { label: 'Crypto Investors Reached', value: 200, suffix: 'M+', icon: Globe, color: '#1676BF' },
  { label: 'Projects Launched', value: 1200, suffix: '+', icon: Rocket, color: '#D34586' },
  { label: 'Client Satisfaction', value: 98, suffix: '%', icon: Trophy, color: '#1676BF' },
];


export default function CryptoStats() {
  return (
    <section className="pb-20 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0B163F] mb-3">
            Built for the Crypto Ecosystem
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Trusted by leading blockchain projects worldwide
          </p>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-2xl p-8 text-center border border-gray-100 shadow-sm hover:shadow-lg transition-all duration-300"
            >
              <div
                className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center"
                style={{ backgroundColor: `${stat.color}15` }}
              >
                <stat.icon className="w-7 h-7" style={{ color: stat.color }} />
              </div>
              <div className="text-4xl font-bold text-[#0B163F] mb-1">
                {stat.value}{stat.suffix}
              </div>
              <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}