
import { HelpCircle } from "lucide-react";

const faqs = [
  {
    question: 'What makes ZM Crypto different from a general PR distribution service?',
    answer: 'ZM Crypto is built specifically for the blockchain and Web3 ecosystem. We have direct relationships with 500+ crypto-native media outlets (CoinDesk, Cointelegraph, The Block, etc.), our editors speak fluent crypto, and we offer Telegram/Discord syndication and crypto influencer outreach that general PR services simply cannot provide.',
  },
  {
    question: 'How quickly will my crypto press release be distributed?',
    answer: 'Distribution times depend on your package: Starter within 48 hours, Growth within 24 hours, Pro offers same-day distribution, and Enterprise includes scheduled and coordinated multi-outlet launches. All releases are editorially reviewed before going live.',
  },
  {
    question: 'Do you offer GEO optimization for AI search engines?',
    answer: 'Yes. Growth, Pro, and Enterprise packages include Generative Engine Optimization (GEO), which optimizes your press release to appear when investors ask ChatGPT, Perplexity, or Gemini about your project or industry - giving you visibility in the future of search.',
  },
  {
    question: 'Can you help promote my ICO, IDO, or token launch?',
    answer: 'Absolutely. We specialize in token sale promotion across crypto media, influencer channels, and investor communities. Our Pro and Enterprise packages include influencer outreach and strategic campaign planning tailored to your tokenomics and timeline.',
  },
  {
    question: 'Which crypto niches do you cover?',
    answer: 'We cover the full Web3 spectrum - DeFi, NFTs, GameFi, Layer 1/Layer 2 blockchains, metaverse, DAOs, wallets, stablecoins, mining, and Web3 infrastructure. Our team understands the nuances of each niche and targets the right publications accordingly.',
  },
  {
    question: 'What analytics and reporting do I receive?',
    answer: 'Every package includes an analytics dashboard showing pickups, total reach, impressions, and outlet-level performance. Pro and Enterprise add real-time live reports, community engagement tracking, and downloadable PDF reports you can share with stakeholders.',
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://zeestmedia.com/zm-crypto/#faq",
  "mainEntity": faqs.map((faq) => ({
    "@type": "Question",
    "name": faq.question,
    "acceptedAnswer": {
      "@type": "Answer",
      "text": faq.answer,
    },
  })),
};

export default function CryptoFAQ() {
  return (
    <section className="py-10 bg-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />

      <div className="max-w-3xl mx-auto px-6">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D34586]/10 text-[#D34586] mb-6">
            <HelpCircle className="w-4 h-4" />
            <span className="text-sm font-semibold">FAQ</span>
          </div>

          <h2 className="text-3xl lg:text-4xl font-bold text-[#0B163F] mb-4">
            Frequently Asked Questions
          </h2>

          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Everything you need to know before launching your crypto campaign
          </p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <details
              key={index}
              className="group bg-gray-50 rounded-2xl border border-gray-100 px-6 shadow-sm"
            >
              <summary className="list-none flex items-center justify-between gap-4 text-left text-[#0B163F] cursor-pointer font-semibold py-6">
                <span>{faq.question}</span>

                <span
                  aria-hidden="true"
                  className="text-xl transition-transform duration-200 group-open:rotate-45 select-none"
                >
                  +
                </span>
              </summary>

              <div className="text-gray-600 pb-6 leading-relaxed">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
