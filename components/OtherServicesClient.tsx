"use client";

import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle, ChevronDown, ChevronUp, DollarSign } from 'lucide-react';
import Technologies from '@/components/otherserices/Technologies';

const services = [
  {
    id: 'web-dev',
    title: 'Custom Website Development',
    tagline: 'Fully tailored websites built from the ground up',
    image: '/website-images/Custom-Website-Development.webp',
    description: 'Design and develop custom websites that are fast, functional and beautiful. Whether it’s a landing page or an entire application, you can rest assured your brand is represented through each and every pixel.',
    features: ['Custom UI/UX Design', 'Mobile-First & Responsive', 'SEO Optimized', 'Performance Tuned', 'CMS Integration', 'Ongoing Support'],
    color: '#0B163F',
    accent: '#1676BF',
  },
  {
    id: 'wordpress',
    title: 'WordPress Development',
    tagline: 'Powerful, flexible WordPress sites & plugins',
    image: '/website-images/WP-development.webp',
    description: 'WordPress websites of all varieties from basic blog sites to advanced WooCommerce solutions. Our custom website designs use the latest versions of WordPress, themes, and plugins.',
    features: ['Custom Theme Development', 'WooCommerce Stores', 'Plugin Development', 'Speed Optimization', 'Security Hardening', 'WordPress Migration'],
    color: '#21759B',
    accent: '#21759B',
  },
  {
    id: 'react',
    title: 'React.js Development',
    tagline: 'Fast, interactive SPAs & component libraries',
    image: '/website-images/React-js-development.webp',
    description: 'Create fast-loading single page applications and highly dynamic UI using React. We build highly scalable React component architecture for state-of-the-art web products.',
    features: ['SPA & PWA Development', 'Component Libraries', 'State Management', 'API Integration', 'Testing & QA', 'Performance Audits'],
    color: '#61DAFB',
    accent: '#0B163F',
  },
  {
    id: 'nextjs',
    title: 'Next.js Development',
    tagline: 'SSR, SSG & full-stack web apps at scale',
    image: '/website-images/Next-js-Development.webp',
    description: 'Get the most out of Next.js, taking advantage of Server-Side Rendering (SSR), Static Site Generation, and API routes. Best suited for SEO-sensitive applications and e-commerce.',
    features: ['Server-Side Rendering', 'Static Site Generation', 'Edge Functions', 'App Router Architecture', 'Vercel Deployment', 'Headless CMS'],
    color: '#000000',
    accent: '#D34586',
  },
  {
    id: 'ecommerce',
    title: 'E-Commerce Solutions',
    tagline: 'Online stores built to convert and scale',
    image: '/website-images/E-Commerce-Solutions.webp',
    description: 'Custom e-commerce solutions built on popular frameworks such as Shopify and WooCommerce. Or take advantage of our expertise to create something completely custom.',
    features: ['Shopify Development', 'WooCommerce', 'Custom Checkout', 'Payment Integration', 'Inventory Management', 'Analytics & Tracking'],
    color: '#96BF48',
    accent: '#96BF48',
  },
  {
    id: 'landing',
    title: 'Landing Page Design',
    tagline: 'High-converting pages that capture leads',
    image: '/website-images/Landing-Page-Design.webp',
    description: 'Build conversion-driven landing pages designed to get results. Our custom landing pages include engaging content and powerful A/B testing capabilities.',
    features: ['CRO-Focused Design', 'A/B Testing Ready', 'Lead Capture Forms', 'Fast Load Times', 'Analytics Integration', 'Unlimited Revisions'],
    color: '#D34586',
    accent: '#D34586',
  },
];

const faqs = [
  { q: 'How long does a typical website project take?', a: 'Most projects range from 1-4 weeks depending on complexity. A landing page can be ready in under 3-4 days, while a full custom web app may take 1-3 weeks.' },
  { q: 'Do you offer ongoing maintenance after launch?', a: 'Yes! We offer flexible monthly maintenance plans covering updates, security patches, performance monitoring, and content changes.' },
  { q: 'Can you redesign my existing website?', a: 'Absolutely. We specialize in redesigns and migrations, whether it\'s a full visual overhaul or a platform switch (e.g., from Wix to WordPress or Next.js).' },
  { q: 'What is your development process?', a: 'We follow a structured process: Discovery → Design → Development → QA → Launch → Support. You\'ll have full visibility throughout with regular updates.' },
];

export default function OtherServicesClient() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <div className="min-h-screen bg-white">

      {/* Services Grid */}
      <section className="py-16 bg-[#F8F9FC]">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#0B163F] mb-4">Our Development Services</h2>
            <p className="text-gray-500 max-w-xl mx-auto">Everything you need to build a powerful online presence - under one roof.</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, i) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 group hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <span className="text-xs font-bold text-white/80 uppercase tracking-widest">{service.tagline}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-lg font-bold text-[#0B163F] mb-2">{service.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed mb-5">{service.description}</p>

                  {/* Features */}
                  <div className="grid grid-cols-2 gap-1.5 mt-auto">
                    {service.features.map(f => (
                      <div key={f} className="flex items-center gap-1.5 text-xs text-gray-600">
                        <CheckCircle className="w-3.5 h-3.5 text-[#D34586] shrink-0" />
                        {f}
                      </div>
                    ))}
                  </div>
                </div>

                {/* CTA */}
                <div className="px-6 pb-6 flex items-center justify-center gap-2">
                  <a
                    href="https://zabix.ai/quote"
                    target='_blank'
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border-2 border-[#0B163F]/10 text-sm font-semibold bg-[#0B163F] hover:bg-white text-white hover:text-[#0B163F] hover:border-[#0B163F] transition-all"
                  >
                    Get a Quote <ArrowRight className="w-4 h-4" />
                  </a>
                  <a
                    href="https://zabix.ai/portfolio/"
                    target='_blank'
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl border-2 border-[#0B163F]/10 text-[#0B163F] text-sm font-semibold hover:bg-primary hover:text-white hover:border-primary/20 transition-all"
                  >
                    View Portfolio <ArrowRight className="w-4 h-4" />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
              <span className="text-xs font-bold text-[#D34586] uppercase tracking-widest mb-4 block">Why Zeest Media</span>
              <h2 className="text-3xl md:text-4xl font-bold text-[#0B163F] mb-6 leading-tight">
                We Don't Just Build Websites.<br />We Build Growth Engines.
              </h2>
              <p className="text-gray-500 mb-8 leading-relaxed">
                The synergy of excellent design & engineering ensures that every project is an ongoing collaboration, not a one-time deal.
              </p>
              <div className="space-y-4">
                {[
                  { title: 'Strategy-First Approach', desc: 'Your goals come first before we write our first line of code.' },
                  { title: 'Transparent Process', desc: 'Weekly progress updates, real-time previews, and transparency throughout the process.' },
                  { title: 'Post-Launch Support', desc: "We'll be there to optimize, improve and grow even after going live." },
                  { title: 'Performance Obsessed', desc: 'Every site is optimized for Core Web Vitals, SEO, and conversion rates.' },
                ].map((item, i) => (
                  <motion.div key={item.title} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }}
                    className="flex items-start gap-4">
                    <div className="w-8 h-8 rounded-lg bg-[#D34586]/10 flex items-center justify-center shrink-0 mt-0.5">
                      <CheckCircle className="w-4 h-4 text-[#D34586]" />
                    </div>
                    <div>
                      <p className="font-semibold text-[#0B163F] text-sm">{item.title}</p>
                      <p className="text-gray-500 text-sm mt-0.5">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="grid grid-cols-2 gap-4">
              <img src="/website-images/bu4-mockup.webp" alt="Team" className="rounded-2xl w-full h-52 object-cover" />
              <img src="/website-images/champ-pizza.webp" alt="Work" className="rounded-2xl w-full h-52 object-cover mt-8" />
              <img src="/website-images/bromely-clearance.webp" alt="Design" className="rounded-2xl w-full h-52 object-cover" />
              <img src="/website-images/white-strips.webp" alt="Code" className="rounded-2xl w-full h-52 object-cover mt-8" />
            </motion.div>
          </div>
        </div>
      </section>

      <Technologies />

      {/* FAQ */}
      <section className="py-24 bg-white">
        <div className="max-w-3xl mx-auto px-6">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
            <h2 className="text-4xl font-bold text-center mb-4 text-foreground">Frequently Asked Questions</h2>
            <p className="text-gray-500">Everything you need to know before starting your project.</p>
          </motion.div>
          <div className="space-y-3">
            {faqs.map((faq, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 8 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06 }}
                className="border border-gray-200 rounded-2xl overflow-hidden">
                    {/*  */}
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-6 py-5 text-left hover:bg-gray-50 transition-colors"
                >
                  <span className="font-semibold text-[#0B163F] text-sm pr-4">{faq.q}</span>
                  {openFaq === i ? <ChevronUp className="w-5 h-5 text-[#D34586] shrink-0" /> : <ChevronDown className="w-5 h-5 text-gray-400 shrink-0" />}
                </button>
                {openFaq === i && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-6 pb-5 text-sm text-gray-600 leading-relaxed border-t border-gray-100 pt-4">
                    {faq.a}
                  </motion.div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 bg-linear-to-r from-[#0B163F] to-[#1676BF]">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Build Something Great?</h2>
            <p className="text-white/60 mb-8 max-w-xl mx-auto">Tell us about your project and we'll get back to you within 24 hours with a free consultation and quote.</p>
            <a href="https://zabix.ai/quote"
              target='_blank'
              className="inline-flex items-center gap-2 bg-[#D34586] hover:bg-[#D34586]/90 text-white font-semibold px-10 py-4 rounded-xl transition-all text-lg">
              <DollarSign className="w-5 h-5" />
              Get a Free Quote
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
  
}