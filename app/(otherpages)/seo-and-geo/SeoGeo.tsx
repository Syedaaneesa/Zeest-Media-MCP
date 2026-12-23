"use client"

import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import {
  Search, Brain, TrendingUp, Globe, Zap, Target, BarChart3,
  CheckCircle, ArrowRight, Star, Sparkles, Eye, MessageSquare,
  Cpu, Network, Shield, Award, ChevronRight,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.7, delay, ease: 'easeOut' as const },
});

const seoFeatures = [
  { icon: Search, title: 'Keyword Research', desc: 'In-depth keyword research on high-intent keywords that bring traffic to your brand.' },
  { icon: TrendingUp, title: 'Rank Monitoring', desc: 'Tracking rankings on Google, Bing, and beyond.' },
  { icon: BarChart3, title: 'Analytics Report', desc: 'Dashboards displaying metrics such as click-through rates and conversions.' },
  { icon: Shield, title: 'SEO Optimization', desc: 'Website audit and technical corrections, core web vitals, and schema markup.' },
  { icon: Globe, title: 'Backlink Analysis', desc: 'Creation of high-authority links from trusted publishers.' },
  { icon: Target, title: 'Local SEO', desc: 'Local search engine domination and Google Maps dominance.' },
];

const geoFeatures = [
  { icon: Brain, title: 'Visibility in AI', desc: 'Ensure your brand is mentioned and cited in ChatGPT, Claude, Gemini, and Perplexity.' },
  { icon: Sparkles, title: 'AI LLM Optimization', desc: 'Content optimized in a manner that makes it easily ingestible by AI systems.' },
  { icon: MessageSquare, title: 'Conversational Queries', desc: 'Optimize for conversational queries made by users through AI systems.' },
  { icon: Network, title: 'Knowledge Graph', desc: 'Construct knowledge graphs for your brand to create an authoritative presence within AI systems.' },
  { icon: Cpu, title: 'Structured Data Optimization', desc: 'Schema optimization for better ingestion by artificial intelligence algorithms.' },
  { icon: Eye, title: 'Brand Mentions', desc: 'Place strategic mentions throughout the web to boost visibility via AI-generated responses.' },
];

const stats = [
  {
    value: '500',
    suffix: 'M+',
    label: 'AI queries per day',
    color: 'from-[#D34586] to-[#A82D67]',
  },
  {
    value: '68',
    suffix: '%',
    label: 'Search clicks go to top 3',
    color: 'from-[#1676BF] to-[#0D5A99]',
  },
  {
    value: '3.2',
    suffix: 'x',
    label: 'More leads with GEO',
    color: 'from-[#005887] to-[#003a5a]', // elegant indigo
  },
  {
    value: '89',
    suffix: '%',
    label: 'Brands invisible to AI',
    color: 'from-[#0cafc4] to-[#0598ab]', // deep navy
  },
]


const comparisons = [
  { aspect: 'Target Audience', seo: 'Search engine algorithms + users', geo: 'AI models + conversational users' },
  { aspect: 'Content Focus', seo: 'Keyword-rich, structured pages', geo: 'Factual, authoritative, entity-rich content' },
  { aspect: 'Result Format', seo: 'Blue links in SERPs', geo: 'AI-generated answers with brand mentions' },
  { aspect: 'Timeline', seo: '3-6 months typical', geo: 'Integrated with AI refresh cycles' },
  { aspect: 'Measurement', seo: 'Rankings, CTR, traffic', geo: 'Brand citations, AI mention rate, reach' },
  { aspect: 'Future Proof', seo: 'Evolving with algorithm updates', geo: 'Built for the AI-first search era' },
];


function StatCard({ value, suffix, label, color, index }: { value: string, suffix: string, label: string, color: string, index: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={inView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className={`bg-linear-to-br ${color} rounded-2xl p-6 text-white text-center shadow-xl`}
    >

      <AnimatedCounter end={parseInt(value)} suffix={suffix} />

      {/* <div className="text-4xl font-bold mb-2">{value}</div>
      */}
      <div className="text-white/80 text-sm font-medium">{label}</div>
    </motion.div>
  );
}


function AnimatedCounter({ end, suffix, duration = 2 }: { end: number; suffix: string; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;

    let startTime: number;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      setCount(Math.floor(progress * end));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [end, duration, isInView]);

  return (
    <div className="text-4xl font-bold mb-2" ref={ref}>
      {count.toLocaleString()}{suffix}
    </div>
  );
}


export default function SeoGeo() {

  return (
    <div className="bg-white overflow-x-hidden">

      {/* ───── HERO ───── */}
      <section className="relative min-h-137.5 flex items-center overflow-hidden bg-[#0B163F]">
        {/* Background images */}
        <div className="absolute inset-0">
          <img
            src="/website-images/photo-1518186285589-2f7649de83e0.webp"
            alt="SEO and GEO Background"
            className="w-full h-full object-cover opacity-10"
          />
          <div className="absolute inset-0 bg-linear-to-br from-[#0B163F]/95 via-[#0B163F]/80 to-[#1676BF]/40" />
        </div>

        {/* Floating orbs */}
        <div className="absolute top-20 right-20 w-72 h-72 bg-[#D34586]/20 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-20 left-10 w-96 h-96 bg-[#1676BF]/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />

        <div className="relative max-w-7xl mx-auto px-6 py-24 grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <motion.div {...fadeUp(0)} className="inline-flex items-center gap-2 bg-[#D34586]/20 border border-[#D34586]/30 rounded-full px-4 py-2 mb-6">
              <Sparkles className="w-4 h-4 text-[#D34586]" />
              <span className="text-[#D34586] text-sm font-semibold">The Future of Search is Here</span>
            </motion.div>

            <motion.h1 {...fadeUp(0.1)} className="text-4xl lg:text-5xl font-bold text-white leading-tight mb-6">
              <span className="text-[#D34586]">SEO </span>&
              <span className="bg-linear-to-r from-[#1676BF] to-[#D34586] bg-clip-text text-transparent"> GEO </span>

              Mastery
            </motion.h1>

            <motion.p {...fadeUp(0.2)} className="text-xl text-white/70 mb-10 leading-relaxed max-w-lg">
              Rank #1 on Google <em>and</em> get cited by ChatGPT, Gemini & Perplexity. We don't just optimize for search engines; we integrate your business with artificial intelligence.
            </motion.p>

            <motion.div {...fadeUp(0.3)} className="flex flex-wrap gap-4">
              <a href="/contact-us">
                <button className="bg-[#D34586] hover:bg-[#D34586]/90 text-white font-semibold px-8 py-3 rounded-md transition-all hover:scale-105 shadow-lg shadow-[#D34586]/30 flex items-center gap-2 cursor-pointer">
                  Get Started <ArrowRight className="w-5 h-5" />
                </button>
              </a>
              <a href="https://calendly.com/zeestmedia-info/30min" target="_blank" rel="noopener noreferrer">
                <button className="border border-white/30 hover:border-white/60 text-white font-semibold px-4 py-3 rounded-md transition-all hover:bg-white/10 cursor-pointer flex items-center gap-2">
                  <Calendar className="w-4 h-4" /> Book a Consultation
                </button>
              </a>
            </motion.div>
          </div>

          {/* Hero visual */}
          <motion.div initial={{ opacity: 0, x: 60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.3 }}>
            <div className="relative">
              <img
                src="/website-images/photo-1763038311036-6d18805537e5.webp"
                alt="SEO Analytics Dashboard"
                className="rounded-3xl shadow-2xl w-full object-cover aspect-4/3"
              />
              {/* Floating badge 1 */}
              <motion.div
                animate={{ y: [0, -8, 0] }} transition={{ duration: 3, repeat: Infinity }}
                className="absolute top-6 -left-6 bg-white rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3"
              >
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">Organic Traffic</div>
                  <div className="font-bold text-primary">+347% ↑</div>
                </div>
              </motion.div>
              {/* Floating badge 2 */}
              <motion.div
                animate={{ y: [0, 8, 0] }} transition={{ duration: 3.5, repeat: Infinity }}
                className="absolute -bottom-6 right-28 bg-white rounded-2xl shadow-xl px-4 py-3 flex items-center gap-3"
              >
                <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                  <Brain className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <div className="text-xs text-gray-500">AI Citations</div>
                  <div className="font-bold text-primary">2,840/mo</div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ───── STATS ───── */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((s, i) => <StatCard key={i} {...s} index={i} />)}
        </div>
      </section>



      <section className="py-12 bg-linear-to-br from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-10 items-center mb-16">
            <motion.div initial={{ opacity: 0, x: -60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
              <div className="relative">
                <img
                  src="/website-images/photo-1677442135703-1787eea5ce01.webp"
                  alt="AI Brain"
                  className="rounded-3xl shadow-2xl w-full object-cover aspect-4/3"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#0B163F]/60 to-transparent rounded-3xl" />
                {/* AI model badges */}
                <div className="absolute bottom-6 flex gap-2 left-[50%] -translate-x-1/2">
                  {['ChatGPT', 'Gemini', 'Perplexity', 'Claude'].map((ai, i) => (
                    <motion.div
                      key={ai}
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                      className="bg-white/20 backdrop-blur-sm border h-9 border-white/30 rounded-full px-3 py-1 text-white text-xs font-semibold flex items-center gap-1"
                    >
                      <CheckCircle className="w-3 h-3 text-green-400" /> {ai}
                    </motion.div>
                  ))}
                </div>
              </div>
            </motion.div>

            <motion.div {...fadeUp(0.2)}>
              <div className="inline-flex items-center gap-2 bg-[#D34586]/20 border border-[#D34586]/30 rounded-full px-4 py-2 mb-4">
                <Brain className="w-4 h-4 text-[#D34586]" />
                <span className="text-[#D34586] text-sm font-semibold">Generative Engine Optimization</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold mb-6 leading-tight">
                Get Discovered by<br /><span className="bg-linear-to-r from-[#D34586] to-[#1676BF] bg-clip-text text-transparent">All AI Engines.</span>
              </h2>
              <p className="text-lg leading-relaxed mb-8">
                What happens when someone asks ChatGPT: “Which company should I hire for Xyz service?” Will your business be part of the answer?

                With our Generative Engine Optimization (GEO) Service, your brand is positioned to appear at top in AI-driven search results across ChatGPT, Gemini, Perplexity, and other generative search platforms.<a href="https://wa.me/+17862443896" target="_blank" rel="noopener noreferrer" className="text-[#D34586] underline"> Let's chat.</a>
              </p>
              <div className="space-y-3 grid grid-cols-1 md:grid-cols-2 gap-y-1 gap-x-2">
                {['Cited in ChatGPT, Claude & Gemini', 'AI optimized content frameworks', 'Entity creation & knowledge graph', 'Monthly AI visibility report'].map((item, i) => (
                  <motion.div key={i} {...fadeUp(i * 0.08)} className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-[#D34586] shrink-0" />
                    <span className="font-medium">{item}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* GEO Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {geoFeatures.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div key={i} {...fadeUp(i * 0.07)} className="bg-gray-50 hover:bg-blue-50/5 hover:shadow-2xl border border-gray-200 hover:border-gray-600/20 rounded-2xl p-6 transition-all group">
                  <div className="w-12 h-12 bg-blue-500/10 group-hover:bg-blue-500/30 rounded-xl flex items-center justify-center mb-4 transition-colors">
                    <Icon className="w-6 h-6 text-[#1075BE]" />
                  </div>
                  <h3 className="font-bold  mb-2 text-lg">{f.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───── SEO SECTION ───── */}


      {/* ───── SPLIT IMAGE BANNER ───── */}
      <section className="relative h-72 overflow-hidden">
        <img
          src="/website-images/photo-1432888622747-4eb9a8efeb07.webp" alt="Digital World"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-r from-[#0B163F]/90 via-[#0B163F]/60 to-transparent flex items-center px-12">
          <motion.div {...fadeUp(0)}>
            <h3 className="text-3xl lg:text-4xl font-bold text-white mb-3">The internet never sleeps.</h3>
            <p className="text-white/70 text-lg max-w-xl">Neither does our team. 24/7 monitoring, real-time adjustments, and relentless optimization.</p>
            <a href="/contact-us">
              <Button variant="default" className="flex gap-2 mt-6 text-white" size="lg">
                Let's Get Started <ChevronRight className="w-4 h-4" />
              </Button>
            </a>
          </motion.div>
        </div>
      </section>

      {/* ───── GEO SECTION ───── */}
      <section className="pt-12 pb-16 bg-[#0E1F49]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center mb-16">
            <motion.div {...fadeUp(0)}>
              <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-full px-4 py-2 mb-4">
                <Search className="w-4 h-4 text-[#1676BF]" />
                <span className="text-[#1676BF] text-sm font-semibold">Search Engine Optimization</span>
              </div>
              <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
                Conquer Google.<br /><span className="text-[#1676BF]">Own Every SERP.</span>
              </h2>
              <p className="text-gray-300 text-lg leading-relaxed mb-8">
                By using a data-driven SEO approach that includes technical expertise, quality content, and high-quality link building, we can ensure that your brand stays at the top.
              </p>
              <div className="space-y-3 grid grid-cols-2 gap-y-1 gap-x-1">
                {['Page-1 rankings in 90 days', 'White-hat link building only', 'Full technical audit & fix', 'Dedicated SEO strategist'].map((item, i) => (
                  <motion.div key={i} {...fadeUp(i * 0.08)} className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-primary shrink-0" />
                    <span className="text-gray-300 font-medium">{item}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 60 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
              <div className="relative">
                <img
                  src="/website-images/photo-1551288049-bebda4e38f71.webp"
                  alt="SEO Dashboard"
                  className="rounded-3xl shadow-2xl w-full object-cover aspect-4/3"
                />
                <div className="absolute inset-0 bg-linear-to-t from-[#0B163F]/40 to-transparent rounded-3xl" />
                <div className="absolute bottom-6 left-6 right-6 grid grid-cols-3 gap-3">
                  {[{ n: '#1', l: 'Avg. Rank' }, { n: '94K', l: 'Monthly Visits' }, { n: '12.4%', l: 'CTR' }].map((m, i) => (
                    <div key={i} className="bg-white/95 backdrop-blur rounded-xl px-3 py-2 text-center">
                      <div className="font-bold text-primary text-lg">{m.n}</div>
                      <div className="text-gray-500 text-xs">{m.l}</div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* SEO Feature Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {seoFeatures.map((f, i) => {
              const Icon = f.icon;
              return (
                <motion.div key={i} {...fadeUp(i * 0.07)} className="bg-gray-50/5 hover:bg-blue-950 border border-gray-300/20 hover:border-[#1676BF]/30 rounded-2xl p-6 transition-all group shadow-white/20 hover:shadow-lg">
                  <div className="w-12 h-12 bg-primary/10 group-hover:bg-primary/20 rounded-xl flex items-center justify-center mb-4 transition-colors">
                    <Icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-bold text-white mb-2 text-lg">{f.title}</h3>
                  <p className="text-gray-300 text-sm leading-relaxed">{f.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ───── AI VISUAL BANNER ───── */}
      <section className="relative h-80 overflow-hidden">
        <img
          src="/website-images/photo-1655720828018-edd2daec9349.webp"
          alt="AI Technology"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-radial from-[#D34586]/80 via-[#D34586]/40 to-transparent flex items-center justify-center px-12">
          <motion.div {...fadeUp(0)} className="flex flex-col items-center justify-center text-center max-w-xl">
            <h3 className="text-3xl lg:text-4xl font-bold text-white mb-3">AI searches are exploding.</h3>
            <p className="text-white/80 text-lg">500 million AI-powered searches happen daily. Is your brand part of the conversation?</p>

            <a href="https://calendly.com/zeestmedia-info/30min" target="_blank" rel="noopener noreferrer">
              <Button variant="secondary" className="flex gap-2 mt-6 bg-[#0E1F49] text-white" size="lg">
                Book a Meeting <ChevronRight className="w-4 h-4" />
              </Button>
            </a>
          </motion.div>
        </div>
      </section>

      {/* ───── COMPARISON TABLE ───── */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div {...fadeUp(0)} className="text-center mb-14">
            <h2 className="text-4xl font-bold text-[#0B163F] mb-4">SEO vs GEO - What's the Difference?</h2>
            <p className="text-gray-500 text-lg max-w-2xl mx-auto">You need both. Here's how they work together to give your brand total search dominance.</p>
          </motion.div>

          <motion.div {...fadeUp(0.2)} className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
            <div className="grid grid-cols-3 bg-[#0B163F] text-white">
              <div className="px-6 py-4 font-semibold text-white/60 text-2xl uppercase tracking-wider">Aspect</div>
              <div className="px-6 py-4 font-bold text-[#1676BF] text-2xl uppercase tracking-wider flex items-center gap-2"><Search className="w-4 h-4" /> SEO</div>
              <div className="px-6 py-4 font-bold text-[#D34586] text-2xl uppercase tracking-wider flex items-center gap-2"><Brain className="w-4 h-4" /> GEO</div>
            </div>
            {comparisons.map((row, i) => (
              <div key={i} className={`grid grid-cols-3 border-b border-gray-100 ${i % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}`}>
                <div className="px-6 py-4 font-semibold text-[#0B163F] text-sm">{row.aspect}</div>
                <div className="px-6 py-4 text-gray-600 text-sm">{row.seo}</div>
                <div className="px-6 py-4 text-gray-600 text-sm">{row.geo}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ───── PROCESS / HOW IT WORKS ───── */}
      <section className="pt-12 pb-24 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div {...fadeUp(0)} className="text-center mb-14">
            <h2 className="text-4xl font-bold text-[#0B163F] mb-4">How We Work</h2>
            <p className="text-gray-500 text-lg">A proven 4-step process to search dominance</p>
          </motion.div>

<div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
  {[
    { step: '01', title: 'Audit & Research', desc: 'Deep dive into your brand, competitors, keywords, and AI visibility gaps.', img: '/website-images/photo-1460925895917-afdab827c52f.webp', color: 'from-pink-900 to-pink-950' },
    { step: '02', title: 'Strategy Build', desc: 'Custom SEO + GEO roadmap tailored to your industry and growth goals.', img: '/website-images/photo-1522071820081-009f0129c71c.webp', color: 'from-purple-900 to-purple-950' },
    { step: '03', title: 'Execute & Publish', desc: 'Content creation, link building, technical fixes, and AI-optimized publishing.', img: '/website-images/photo-1499750310107-5fef28a66643.webp', color: 'from-indigo-900 to-indigo-950' },
    { step: '04', title: 'Measure & Scale', desc: 'Monthly reporting with clear ROI metrics and continuous optimization.', img: '/website-images/photo-1551288049-bebda4e38f71.webp', color: 'from-sky-900 to-sky-950' },
  ].map((item, i) => (
    <motion.div
      key={i}
      initial={{ opacity: 0, x: "100%" }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "0px" }}
      transition={{ 
        duration: 0.6, 
        delay: i * 0.15, 
        ease: "easeOut" 
      }}
      className="relative rounded-3xl overflow-hidden group cursor-pointer"
    >
      <img
        src={item.img}
        alt={item.title}
        className="w-full aspect-3/4 object-cover group-hover:scale-105 transition-transform duration-500"
      />

      <div className="w-full h-full absolute bottom-0 left-0 right-0 flex flex-col z-9 items-start justify-end rounded-2xl
        bg-black/10 backdrop-blur-lg group-hover:backdrop-blur-2xl  transition-all duration-500
        border border-white/20 p-5">
        <div className={`absolute inset-0 bg-linear-to-t ${item.color}/80`} />

        <div className="text-white/50 text-5xl font-bold mb-2 z-50">
          {item.step}
        </div>
        <h3 className="text-white font-bold text-lg mb-2 z-50">
          {item.title}
        </h3>
        <p className="text-white/70 text-sm leading-relaxed z-50">
          {item.desc}
        </p>
      </div>
    </motion.div>
  ))}
</div>
          {/* <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Audit & Research', desc: 'Deep dive into your brand, competitors, keywords, and AI visibility gaps.', img: '/website-images/photo-1460925895917-afdab827c52f.webp', color: 'from-pink-900 to-pink-950' },
              { step: '02', title: 'Strategy Build', desc: 'Custom SEO + GEO roadmap tailored to your industry and growth goals.', img: '/website-images/photo-1522071820081-009f0129c71c.webp', color: 'from-purple-900 to-purple-950' },
              { step: '03', title: 'Execute & Publish', desc: 'Content creation, link building, technical fixes, and AI-optimized publishing.', img: '/website-images/photo-1499750310107-5fef28a66643.webp', color: 'from-indigo-900 to-indigo-950' },
              { step: '04', title: 'Measure & Scale', desc: 'Monthly reporting with clear ROI metrics and continuous optimization.', img: '/website-images/photo-1551288049-bebda4e38f71.webp', color: 'from-sky-900 to-sky-950' },
            ].map((item, i) => (
              <motion.div
                key={i}
                {...fadeUp(i * 0.1)}
                className="relative rounded-3xl overflow-hidden group cursor-pointer"
              >
                <img
                  src={item.img}
                  alt={item.title}
                  className="w-full aspect-3/4 object-cover group-hover:scale-105 transition-transform duration-500"
                />

                <div className="w-full h-full absolute bottom-0 left-0 right-0 flex flex-col z-9 items-start justify-end rounded-2xl
                  bg-white/10 backdrop-blur-xl
                  border border-white/20 p-5">
                  <div className={`absolute inset-0 bg-linear-to-t ${item.color}/80`} />

                  <div className="text-white/50 text-5xl font-bold mb-2 z-50">
                    {item.step}
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2 z-50">
                    {item.title}
                  </h3>
                  <p className="text-white/70 text-sm leading-relaxed z-50">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div> */}
        </div>
      </section>

      {/* ───── FINAL CTA ───── */}
      <section className="relative py-28 overflow-hidden">
        <img
          src="/website-images/photo-1504868584819-f8e8b4b6d7e3.webp"
          alt="Growth"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-linear-to-br from-[#0B163F]/95 to-[#D34586]/80" />
        <motion.div {...fadeUp(0)} className="relative max-w-3xl mx-auto px-6 text-center">
          <div className="w-20 h-20 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-6">
            <Award className="w-10 h-10 text-white" />
          </div>
          <h2 className="text-4xl lg:text-5xl font-bold text-white mb-6">
            Ready to Dominate<br />Search & AI?
          </h2>
          <p className="text-white/70 text-lg mb-10 leading-relaxed">
            Join 500+ brands that trust Zeest Media for their SEO & GEO strategy. Get a free audit and see exactly where you stand.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a href="/contact-us">
              <button className="bg-[#D34586] hover:bg-white hover:text-[#D34586] text-white font-bold px-6 py-3 cursor-pointer rounded-xl transition-all hover:scale-105 shadow-xl flex items-center gap-2">
                Get Free Audit <ArrowRight className="w-5 h-5" />
              </button>
            </a>
            <a href="/zm-newswire">
              <button className="border-2 border-white/40 hover:border-white text-white flex items-center gap-2 font-semibold px-6 py-2.5 cursor-pointer rounded-xl transition-all hover:bg-white/10">
                Explore Services <ChevronRight className="w-4 h-4" />
              </button>
            </a>
          </div>
        </motion.div>
      </section>

    </div>
  );
}