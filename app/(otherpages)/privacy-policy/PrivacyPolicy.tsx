'use client';

import {
  ForwardRefExoticComponent,
  RefAttributes,
  useState,
} from 'react';

import { motion } from 'framer-motion';

import {
  Shield,
  Lock,
  Eye,
  Database,
  UserCheck,
  Bell,
  Mail,
  Globe,
  Cookie,
  LucideProps,
} from 'lucide-react';

type SectionsType = {
  icon: ForwardRefExoticComponent<
    Omit<LucideProps, 'ref'> & RefAttributes<SVGSVGElement>
  >;
  title: string;
  color: string;
  content: string;
};

const sections: SectionsType[] = [
  {
    icon: Shield,
    title: 'Who We Are',
    color: '#1676BF',
    content: `Zeest Media ("we", "our", or "us") is responsible for the collection, processing, and protection of personal information collected through zeestmedia.com and related services.

This Privacy Policy explains how we collect, use, process, store, and protect your personal information when you use our website, submit press releases, contact our team, request services, or interact with our platform.

We are committed to protecting your privacy and complying with applicable United States privacy laws.`,
  },

  {
    icon: Database,
    title: 'What Information We Collect and Why',
    color: '#D34586',
    content: `We may collect personal and technical information depending on how you interact with our website and services.

• **Information Provided By You:** Name, email address, phone number, company name, billing information, and business details submitted through forms, account registration, or service requests.

• **Press Release Content:** Information, media files, company descriptions, and related materials submitted for publishing or distribution.

• **Customer Support & Communication:** Information shared when contacting us by email, support forms, live chat, or social media.

• **Event & Marketing Information:** Information submitted when downloading resources, subscribing to newsletters, or registering for webinars or events.

• **Automatically Collected Information:** Browser type, operating system, IP address, referral URLs, session activity, and interaction analytics.

• **Cookies & Tracking Technologies:** We use cookies and related technologies to improve website functionality, personalize experiences, and analyze traffic.`,
  },

  {
    icon: Eye,
    title: 'Why We Process Your Information',
    color: '#10B981',
    content: `We process personal information for legitimate business and legal purposes, including:

• **Providing Services:** Processing press release submissions, distributing content, managing accounts, and delivering requested services.

• **Customer Support:** Responding to inquiries, requests, and technical support issues.

• **Website Improvement:** Monitoring website usage and improving functionality, security, and user experience.

• **Marketing Communications:** Sending newsletters, updates, promotional messages, or service-related notifications where permitted by law.

• **Fraud Prevention & Security:** Detecting suspicious activity, preventing abuse, and protecting our systems and users.

• **Legal Compliance:** Meeting regulatory obligations and enforcing our agreements and policies.`,
  },

  {
    icon: Lock,
    title: 'Legal Basis for Processing',
    color: '#F59E0B',
    content: `Where applicable under privacy laws, we process personal information based on the following legal grounds:

• **Performance of a Contract:** To provide services requested by you or your organization.

• **Consent:** Where you voluntarily provide consent for marketing communications or optional tracking technologies.

• **Legitimate Interests:** To operate our business, improve services, maintain security, and respond to inquiries.

• **Legal Obligations:** To comply with applicable laws, regulations, legal proceedings, or governmental requests.`,
  },

  {
    icon: UserCheck,
    title: 'Who We Share Your Information With',
    color: '#8B5CF6',
    content: `No mobile information will be shared with third parties/affiliates for marketing/promotional purposes. All other categories exclude text messaging originator opt-in data and consent; this information will not be shared with any third parties. 
    We do not sell your personal information.
We may share information with trusted third parties only when necessary for business operations, including:

• **Technology & Hosting Providers:** Cloud hosting, analytics, payment processing, CRM systems, and customer support tools.

• **Distribution & Media Partners:** Press release networks, publishers, and media outlets when content distribution services are requested.

• **Professional Advisors:** Legal, accounting, security, and compliance advisors.

• **Government & Legal Authorities:** When required by law, subpoena, or legal process.

• **Business Transfers:** In connection with mergers, acquisitions, financing, or sale of assets.`,
  },

  {
    icon: Globe,
    title: 'International Data Transfers',
    color: '#06B6D4',
    content: `Zeest Media operates as a United States-based business. Information submitted through our platform may be processed or stored in the United States or other jurisdictions where our service providers operate.

By using our website or services, you acknowledge that your information may be transferred internationally and processed in accordance with this Privacy Policy.

We take reasonable measures to ensure that international transfers are protected through contractual safeguards and industry-standard security practices.`,
  },

  {
    icon: Shield,
    title: 'Keeping Your Information Secure',
    color: '#EF4444',
    content: `We implement technical, administrative, and organizational safeguards designed to protect your information.

• **Encrypted Connections:** SSL/TLS encryption is used to secure data transmitted through our website.

• **Secure Infrastructure:** Data is stored on protected servers with restricted administrative access.

• **Access Controls:** Only authorized personnel may access personal information where necessary.

• **Monitoring & Security Measures:** Regular monitoring, vulnerability management, and security protections are implemented to reduce risks.

While we use commercially reasonable safeguards, no internet transmission or storage system can be guaranteed to be completely secure.`,
  },

  {
    icon: Bell,
    title: 'Marketing Communications',
    color: '#0B163F',
    content: `If you subscribe to newsletters or marketing communications, we may send updates regarding our services, press release opportunities, industry news, or promotional content.

You may unsubscribe from marketing emails at any time by:

• Clicking the unsubscribe link included in emails;
• Updating your communication preferences; or
• Contacting us directly.

Service-related or transactional communications may still be sent where necessary.`,
  },

  {
    icon: Cookie,
    title: 'Cookies and Tracking Technologies',
    color: '#1676BF',
    content: `We use cookies, analytics tools, and similar tracking technologies for operational, analytical, and marketing purposes.

These technologies may help us:

• Understand website traffic and user behavior;
• Improve website functionality and performance;
• Remember user preferences;
• Personalize content and advertising experiences.

You may manage cookies through your browser settings. Disabling certain cookies may impact website functionality.`,
  },

  {
    icon: UserCheck,
    title: 'Your Privacy Rights',
    color: '#D34586',
    content: `Depending on your jurisdiction, you may have certain rights regarding your personal information, including:

• The right to access personal information we hold about you;
• The right to request correction of inaccurate information;
• The right to request deletion of your information;
• The right to object to or restrict certain processing activities;
• The right to data portability where applicable;
• The right to opt out of marketing communications;
• The right not to be discriminated against for exercising privacy rights.
`,
  },

  {
    icon: Eye,
    title: 'Data Retention',
    color: '#10B981',
    content: `We retain personal information only for as long as necessary to:

• Provide requested services;
• Maintain business records;
• Comply with legal obligations;
• Resolve disputes;
• Enforce agreements and policies.

When information is no longer required, we securely delete, anonymize, or archive it in accordance with applicable laws.`,
  },

  {
    icon: Shield,
    title: 'Children’s Privacy',
    color: '#F59E0B',
    content: `Our website and services are not directed toward children under the age of 13.

We do not knowingly collect personal information from children. If we become aware that information has been collected from a child without appropriate consent, we will take reasonable steps to delete it promptly.`,
  },

  {
    icon: Globe,
    title: 'Third-Party Links',
    color: '#8B5CF6',
    content: `Our website may contain links to third-party websites, media platforms, or external services.

We are not responsible for the privacy practices, content, or security of external websites. Users should review the privacy policies of third-party websites before providing personal information.`,
  },

  {
    icon: Bell,
    title: 'Changes to This Privacy Policy',
    color: '#06B6D4',
    content: `We may update this Privacy Policy periodically to reflect operational, legal, or regulatory changes.

Updated versions will be posted on this page with a revised effective date. Continued use of our website after updates become effective constitutes acceptance of the revised policy.`,
  },

  {
    icon: Mail,
    title: 'Contact Us',
    color: '#EF4444',
    content: `If you have questions about this Privacy Policy or your personal information, please contact us:

Zeest Media
7901 4th St N #18789
St. Petersburg, FL 33702
United States

Email: info@zeestmedia.com
Website: https://zeestmedia.com`,
  },
];

function Section({
  section,
  index,
}: {
  section: SectionsType;
  index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden"
    >
      {/* Header */}
      <div className="w-full flex items-center justify-between p-6">
        <div className="flex items-center gap-4 text-left">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
            style={{ backgroundColor: `${section.color}15` }}
          >
            <section.icon
              className="w-6 h-6"
              style={{ color: section.color }}
            />
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#0B163F]">
              {section.title}
            </h2>
          </div>
        </div>
      </div>

      {/* Always Open Content */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.1 }}
        className="border-t border-gray-100"
      >
        <div className="px-6 pb-6">
          <div className="pt-5 text-gray-600 leading-relaxed whitespace-pre-line text-sm">
            {section.content.split('\n').map((line, i) => {
              if (line.startsWith('• **') && line.includes(':**')) {
                const match = line.match(/^• \*\*(.+?):\*\*(.*)$/);

                if (match) {
                  return (
                    <p key={i} className="mb-3 ml-2">
                      <span className="font-semibold text-[#0B163F]">
                        • {match[1]}:
                      </span>
                      <span>{match[2]}</span>
                    </p>
                  );
                }
              }

              if (line.startsWith('• ')) {
                return (
                  <p key={i} className="mb-3 ml-2">
                    {line}
                  </p>
                );
              }

              return line ? (
                <p key={i} className="mb-4">
                  {line}
                </p>
              ) : (
                <br key={i} />
              );
            })}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-[#F8FAFC]">
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-[#0B163F] pt-32 pb-24">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-72 h-72 bg-[#D34586] rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-0 w-72 h-72 bg-[#1676BF] rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto px-6 relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center mx-auto mb-8 backdrop-blur-sm">
              <Shield className="w-8 h-8 text-[#D34586]" />
            </div>

            <h1 className="text-3xl lg:text-5xl font-bold text-white mb-6 tracking-tight">
              Privacy Policy
            </h1>

            <p className="text-lg lg:text-xl text-white/70 max-w-3xl mx-auto leading-relaxed">
              Your privacy matters to us. Learn how Zeest Media collects,
              protects, and uses your information while delivering our media,
              Press Release, and digital marketing services.
            </p>

            <div className="mt-8 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/10 border border-white/10 text-white/70 text-sm backdrop-blur-sm">
              Effective Date: May 22, 2026
            </div>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-6 py-16">
        {/* Intro */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-3xl p-8 mb-10 border border-[#1676BF]/10 bg-linear-to-br from-blue-50 to-white"
        >
          <p className="text-[#0B163F]/80 leading-relaxed">
            This Privacy Policy applies to{' '}
            <strong>Zeest Media</strong> and explains how we collect, use,
            disclose, and protect your personal information when you use our
            website and services.
          </p>

          <p className="text-[#0B163F]/70 text-sm mt-4">
            If you have any questions regarding this policy or your personal
            data, contact us at{' '}
            <a
              href="mailto:info@zeestmedia.com"
              className="text-[#1676BF] font-medium underline"
            >
              info@zeestmedia.com
            </a>
          </p>
        </motion.div>

        {/* Sections */}
        <div className="space-y-5">
          {sections.map((section, index) => (
            <Section
              key={section.title}
              section={section}
              index={index}
            />
          ))}
        </div>

        {/* Contact Card */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-12 bg-[#0B163F] rounded-3xl p-10 text-center text-white relative overflow-hidden"
        >
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#D34586] rounded-full blur-3xl" />
          </div>

          <div className="relative z-10">
            <div className="w-16 h-16 rounded-2xl bg-[#D34586]/20 flex items-center justify-center mx-auto mb-5">
              <Mail className="w-8 h-8 text-[#D34586]" />
            </div>

            <h3 className="text-2xl font-bold mb-3">
              Questions About Privacy?
            </h3>

            <p className="text-white/60 max-w-xl mx-auto mb-6">
              Our team is available to answer questions regarding your personal
              information, data usage, or privacy rights.
            </p>

            <a
              href="mailto:info@zeestmedia.com"
              className="inline-flex items-center gap-2 bg-[#D34586] hover:bg-[#c53d79] transition-colors px-6 py-3 rounded-2xl font-semibold"
            >
              <Mail className="w-4 h-4" />
              Contact Privacy Team
            </a>
          </div>
        </motion.div>
      </div>
    </div>
  );
}