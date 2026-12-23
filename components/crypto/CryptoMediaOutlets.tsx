"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Globe } from 'lucide-react';

const outlets = [
  { name: 'CoinDesk', domain: 'coindesk.com', url: 'https://www.coindesk.com' },
  { name: 'Cointelegraph', domain: 'cointelegraph.com', url: 'https://cointelegraph.com' },
  { name: 'CryptoSlate', domain: 'cryptoslate.com', url: 'https://cryptoslate.com' },
  { name: 'Bitcoin.com', domain: 'bitcoin.com', url: 'https://www.bitcoin.com' },
  { name: 'NewsBTC', domain: 'newsbtc.com', url: 'https://www.newsbtc.com' },
  { name: 'The Block', domain: 'theblock.co', url: 'https://www.theblock.co' },
  { name: 'Decrypt', domain: 'decrypt.co', url: 'https://decrypt.co' },
  { name: 'BeInCrypto', domain: 'beincrypto.com', url: 'https://beincrypto.com' },
  { name: 'CryptoNews', domain: 'cryptonews.com', url: 'https://cryptonews.com' },
  { name: 'CryptoPotato', domain: 'cryptopotato.com', url: 'https://cryptopotato.com' },
  { name: 'CoinGape', domain: 'coingape.com', url: 'https://coingape.com' },
  { name: 'Bitcoinist', domain: 'bitcoinist.com', url: 'https://bitcoinist.com' },
  { name: 'CryptoDaily', domain: 'cryptodaily.co.uk', url: 'https://cryptodaily.co.uk' },
  { name: 'NullTX', domain: 'nulltx.com', url: 'https://nulltx.com' },
  { name: 'CoinQuora', domain: 'coinquora.com', url: 'https://coinquora.com' },
  { name: 'Zycrypto', domain: 'zycrypto.com', url: 'https://zycrypto.com' },
  { name: 'Chainwise', domain: 'chainwise.tech', url: 'https://chainwise.tech' },
  { name: 'CryptoTicker', domain: 'cryptoticker.io', url: 'https://cryptoticker.io' },
  { name: 'BitcoinNews', domain: 'bitcoinnews.com', url: 'https://bitcoinnews.com' },
  { name: 'AltCoinBuzz', domain: 'altcoinbuzz.io', url: 'https://altcoinbuzz.io' },
];

export default function CryptoMediaOutlets() {
  return (
    <section className="py-20 bg-gray-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1676BF]/10 text-[#1676BF] mb-6">
            <Globe className="w-4 h-4" />
            <span className="text-sm font-semibold">Crypto Media Network</span>
          </div>
          <h2 className="text-3xl lg:text-4xl font-bold text-[#0B163F] mb-4">
            Distributed Across 500+ Crypto Outlets
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Your story reaches the most influential crypto and blockchain publications
          </p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {outlets.map((outlet, index) => (
            <motion.a
              key={outlet.name}
              href={outlet.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.03 }}
              whileHover={{ y: -4, scale: 1.03 }}
              className="flex flex-col items-center gap-3 bg-white rounded-xl px-4 py-6 text-center border border-gray-100 shadow-sm hover:shadow-md transition-all duration-300 cursor-pointer"
            >
              <img
                src={`https://www.google.com/s2/favicons?domain=${outlet.domain}&sz=128`}
                alt={`${outlet.name} logo`}
                className="w-8 h-8 rounded-md"
                onError={(e) => { (e.target as HTMLImageElement).style.visibility = 'hidden'; }}
              />
              <span className="font-bold text-[#0B163F] text-sm">{outlet.name}</span>
            </motion.a>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-10"
        >
          <p className="text-gray-500">
            <span className="font-bold text-[#D34586]">Many more</span> crypto-native and mainstream financial outlets in our network
          </p>
        </motion.div>
      </div>
    </section>
  );
}