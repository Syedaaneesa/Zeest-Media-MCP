"use client"

import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Zap, Edit3, Layout, Newspaper } from 'lucide-react';
import { Button } from "@/components/ui/button";


const services = [
  {
    icon: Newspaper,
    image: '/website-images/PR-Distribution.webp',
    title: 'Press Release Distribution',
    description: 'Reach 500+ premium media outlets, including Yahoo Finance, MarketWatch, AP News, Business Insider, and the Financial Post. Get Results with the Publication You Need.',
    features: ['Global/National Feeds', 'Guaranteed Pickups', 'Real-time Tracking'],
    color: '#D34586',
    link: 'zm-newswire/',
    linkText: 'Explore ZM Newswire Press Release Distribution'
  },
  {
    icon: Edit3,
    image: '/website-images/content-marketing.webp',
    title: 'Content Marketing',
     description: 'Boost your search rankings (SEO) and brand presence by publishing your content on high authority websites. We help you drive highly targeted traffic straight to your website and build lasting brand authority.',
     features: ['High-Authority Blogs', 'Targeted Audience', 'SEO Benefits'],
    color: '#6C63FF',
    link: 'content-marketing/',
    linkText: 'Discover Our Content Marketing Services'
  },
  {
    icon: Sparkles,
    image: '/website-images/AI-SEO.webp',
    title: 'GEO Optimization',
    description: 'AI is the new Google, optimizing your content for next-generation AI platforms like ChatGPT, Gemini and Perplexity.',
    features: ['GEO Optimization', 'AI Content Writing', 'Keyword Research'],
    color: '#1676BF',
    link: 'aiprwriter/',
    linkText: 'Explore AI-Powered Press Release Writing'
  },
  {
    icon: Layout,
    image: '/website-images/WEB-DEV.webp',
     title: 'Custom Website Development',
    description: 'We build High-performing, fully responsive websites engineered to scale with your business and ensure a seamless user experience.',
    features: ['Responsive Design', 'SEO Friendly', 'Custom Development'],
    color: '#D34586',
    link: 'website-design-and-development/',
    linkText: 'Explore Website Design and Development Services'
  },
];

export default function ServicesSection() {
  return (
    <section className="py-24 bg-white" id="services">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1676BF]/10 text-[#1676BF] mb-6">
            <Zap className="w-4 h-4" />
            <span className="text-sm font-semibold">Our Services</span>
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold text-[#0B163F] mb-4">
           Next-Generation PR & Marketing
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Amplify Your Message Multiply Your Results
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {services.map((service, index) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="group"
            >
              <div className="bg-white rounded-3xl overflow-hidden border border-gray-100 hover:border-gray-200 hover:shadow-xl hover:shadow-gray-100 transition-all duration-500 flex flex-col h-full">
                {/* Image */}
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${service.color}cc` }}>
                      <service.icon className="w-5 h-5 text-white" />
                    </div>
                  </div>
                </div>

                <div className="p-8 flex flex-col flex-1">
                  <h3 className="text-2xl font-bold text-[#0B163F] mb-3">{service.title}</h3>
                  <p className="text-gray-600 mb-6 leading-relaxed">{service.description}</p>

                  <div className="flex flex-wrap gap-2 mb-6 mt-auto">
                    {service.features.map((feature) => (
                      <span
                        key={feature}
                        className="px-3 py-1 text-sm font-medium rounded-full bg-gray-50 border border-gray-200 text-gray-700"
                      >
                        {feature}
                      </span>
                    ))}
                  </div>

                  <a href={service.link} className="inline-flex items-center text-[#0B163F] hover:text-[#D34586] font-semibold transition-colors">
                    {/* <Button
                      variant="ghost"
                      className="group/btn text-[#0B163F] hover:text-[#D34586] p-0"
                    > */}
                      {service.linkText}
                      <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                    {/* </Button> */}
                  </a>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
