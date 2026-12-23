
import { HelpCircle } from "lucide-react";

const faqs = [
  {
    question: "How long does distribution take?",
    answer:
      "We can distribute your content within 2 to 3 hours; however, we recommend submitting your press release at least 6 to 7 hours prior to publication if you require AI optimization.",
  },
  {
    question: "What is GEO Optimization?",
    answer:
      "GEO (Generative Engine Optimization) ensures your content is optimized to be cited and referenced by AI assistants like ChatGPT, Gemini, and Perplexity. Our team carefully reviews every press release to ensure the content is fully GEO optimized.",
  },
  {
    question: "Can I see a sample report?",
    answer:
      'Yes! Click "View Sample Report" under any pricing plan to download a sample analytics report showing the metrics and insights you will receive.',
  },
  {
    question: "Do you offer refunds?",
    answer:
      "We offer a satisfaction guarantee. If your press release isn't published to our guaranteed outlets, we'll either redistribute or provide a full refund. Once the PR is published on all websites, we cannot remove any press release or offer a refund.",
  },
  {
    question: "Can I target specific regions?",
    answer:
      "Yes, we offer various packages to target specific geographic areas. While our three primary packages focus on US distribution, we also provide custom solutions for other locations. Please contact our support team for more information.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://zeestmedia.com/#faq",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.answer,
    },
  })),
};

const FAQ = () => {
  return (
    <section
      className="max-w-3xl mx-auto mt-24 w-full"
      id="faq"
      aria-labelledby="faq-heading"
    >
      {/* FAQ structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(faqSchema).replace(/</g, "\\u003c"),
        }}
      />

      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#D34586]/10 text-[#D34586] mb-6">
          <HelpCircle className="w-4 h-4" />
          <span className="text-sm font-semibold">FAQ</span>
        </div>

        <h2
          id="faq-heading"
          className="text-3xl font-bold text-[#0B163F]"
        >
          Frequently Asked Questions
        </h2>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <details
            key={index}
            className="group bg-white rounded-2xl border border-gray-100 px-6 shadow-sm"
          >
            <summary className="cursor-pointer list-none flex items-center justify-between gap-4 text-left text-[#0B163F] font-semibold py-6">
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
    </section>
  );
};

export default FAQ;