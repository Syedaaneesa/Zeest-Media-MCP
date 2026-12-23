"use client"


import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import WhyChooseZeest from '@/components/zm-newswire/WhyChooseUs';
import PricingComponent from './PricingComponent';
import FAQ from './FAQ';

export default function Pricing() {
  return (
    <div className="min-h-screen bg-gray-50 pb-16 pt-2">

      <div className="max-w-7xl mx-auto px-6 mt-10">

        {/* Pricing Cards */}
        <PricingComponent />

        <WhyChooseZeest />


        {/* All Features Comparison */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white rounded-3xl p-8 lg:p-12 shadow-xl border border-gray-100 mb-24"
        >
          <h2 className="text-3xl font-bold text-[#0B163F] text-center mb-12">
            What's Included in Every Package
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              'Professional Content Review',
              'Media Monitoring',
              'Social Media Sharing',
              'GEO/SEO optimization',
              'Mobile-Responsive Format',
              'Permanent Archive Link',
              'Brand Logo Inclusion',
              'Multimedia Support',
              'Analytics Dashboard Access',
            ].map((feature, i) => (
              <motion.div
                key={feature}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3"
              >
                <div className="w-6 h-6 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                  <Check className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-gray-700">{feature}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>



       <FAQ />

      </div>
    </div>
  );
}
