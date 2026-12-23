"use client";

import FAQ from '@/components/zm-newswire/zm-newswire/FAQ';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Button } from '../ui/button';
import PricingComponent from '../zm-newswire/zm-newswire/PricingComponent';

const PricingWithHead = () => {
    return (
        <div className="min-h-screen bg-gray-50 pt-24 pb-16">
            <div className="max-w-7xl mx-auto px-6 flex flex-col items-center justify-center">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-center mb-16"
                >
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1676BF]/10 text-[#1676BF] mb-6">
                        <Sparkles className="w-4 h-4" />
                        <span className="text-sm font-semibold">Transparent Pricing</span>
                    </div>
                    <h1 className="text-4xl lg:text-5xl font-bold text-[#0B163F] mb-4">
                        Choose Your Distribution Package
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        No hidden fees. Cancel anytime. Get started with a package that fits your needs.
                    </p>
                </motion.div>

                <PricingComponent isCustom={false} />
                <a href={'/zm-newswire/'}>
                    <Button variant="outline" size="lg" className="hover:border-[#0B163F]/20 hover:text-[#0B163F] bg-[#0B163F] text-white group">
                        View Full Pricing Details
                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                    </Button>
                </a>
                <FAQ />
            </div>
        </div>

    )
}

export default PricingWithHead