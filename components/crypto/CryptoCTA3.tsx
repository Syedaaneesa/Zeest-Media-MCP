"use client";

import { motion } from 'framer-motion';
import { ArrowRight, Trophy } from 'lucide-react';
import { Button } from "@/components/ui/button";

export default function CryptoCTA3() {
  return (
    <section className="py-12 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl border-2 border-[#D34586]/20 bg-linear-to-br from-[#D34586]/5 to-[#1676BF]/5 px-8 py-12 md:px-16 md:py-14"
        >
          <div className="grid md:grid-cols-2 gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#D34586]/10 text-[#D34586] mb-5">
                <Trophy className="w-4 h-4" />
                <span className="text-sm font-semibold">Your Success Awaits</span>
              </div>
              <h3 className="text-3xl md:text-4xl font-bold text-[#0B163F] mb-4 leading-tight">
                Become Our Next <span className="text-[#D34586]">Success Story</span>
              </h3>
              <p className="text-gray-600 text-lg mb-8">
                From token launches to protocol announcements, we've helped 1,200+ crypto projects reach the right investors and communities. Yours could be next.
              </p>
              <a href="/dashboard/sent-press-release?niche=crypto&type=new">
                <Button size="lg" className="bg-[#0B163F] hover:bg-[#0B163F]/90 text-white group">
                  Start Your Campaign
                  <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </a>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { value: '5x', label: 'Average TVL Growth', color: '#D34586' },
                { value: '200M+', label: 'Investors Reached', color: '#1676BF' },
                { value: '500+', label: 'Crypto Outlets', color: '#D34586' },
                { value: '98%', label: 'Client Satisfaction', color: '#1676BF' },
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white rounded-2xl p-6 text-center shadow-sm border border-gray-100"
                >
                  <p className="text-3xl font-bold mb-1" style={{ color: stat.color }}>{stat.value}</p>
                  <p className="text-gray-500 text-xs font-medium">{stat.label}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}