"use client"
import { motion } from 'framer-motion';
import { Mail as MailIcon, Phone, MapPin, Linkedin, Twitter, Facebook } from 'lucide-react';

const footerLinks = {
  services: [
    { label: 'Press Release Distribution', page: '/zm-newswire/' },
    { label: 'Content Marketing', page: '/content-marketing/' },
    { label: 'Other Services', page: '/website-design-and-development/' },
  ],
  other: [
    { label: 'AI PR Writer', page: '/aiprwriter/' },
    { label: 'AI Geo Analyzer', page: '/ai-press-release-geo-analyzer/' },
    { label: 'Website Development', page: '/website-design-and-development/' },
    { label: 'Analytics & Reports', page: '/reports/' },
  ],
  company: [
    { label: 'Blogs', page: '/blog/' },
    { label: 'Contact Us', page: '/contact-us/' },
    { label: 'Sitemap', page: '/sitemap.xml' }
  ],
  resources: [
    { label: 'GEO vs SEO Guide', page: '/#geo-vs-seo-guide' },
    { label: 'Sample Reports', page: '/reports/' },
    { label: 'Media Outlets', page: '/#media-outlets' },
    { label: 'FAQ', page: '/zm-newswire/#faq' },
  ],
};
const socialLinks = [
  { icon: Linkedin, url: 'https://www.linkedin.com/company/zeest-media-marketing/', ariaLabel: 'LinkedIn' },
  { icon: Twitter, url: 'https://x.com/ZeestMedia', ariaLabel: 'Twitter' },
  { icon: Facebook, url: 'https://www.facebook.com/ZeestMM/', ariaLabel: 'Facebook' },
];

export default function Footer() {
  return (
    <footer className="bg-[#0B163F] pt-20 pb-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-6 gap-12 mb-16 pr-5">
          {/* Brand */}
          <div className="lg:col-span-2">
            <a href={'/'} className="mb-6">
              <img
                src="/logo/logo.png"
                alt="Zeest Media"
                className="h-24 w-auto object-contain"
              />
            </a>
            <p className="text-white/60 mb-6 max-w-sm leading-relaxed">
              The premier press release distribution service. Reach 150M+ readers across 500+ premium media outlets with AI-powered optimization.
            </p>
            <div className="flex gap-4">
              {socialLinks.map((link, i) => (
                <motion.a
                  key={i}
                  href={link.url}
                  target='_blank'
                  rel="noopener noreferrer"
                  aria-label={link.ariaLabel}
                  whileHover={{ scale: 1.1 }}
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:bg-[#D34586] hover:text-white transition-all"
                >
                  <link.icon className="w-5 h-5" />
                </motion.a>
              ))}
              <motion.a
                href={'https://t.me/zeestmedia'}
                target='_blank'
                aria-label="Telegram"
                whileHover={{ scale: 1.1 }}
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:bg-[#D34586] hover:text-white transition-all"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="white"><path fill="lightgray" fillRule="evenodd" d="M5.788 14.02a.746.746 0 0 0 .132.031a456.056 456.056 0 0 1 .844 2.002c.503 1.202 1.01 2.44 1.121 2.796c.139.438.285.736.445.94c.083.104.178.196.29.266a.88.88 0 0 0 .186.088c.32.12.612.07.795.009a1.313 1.313 0 0 0 .304-.15L9.91 20l2.826-1.762l3.265 2.502c.048.037.1.068.156.093c.392.17.772.23 1.13.182c.356-.05.639-.199.85-.368a1.992 1.992 0 0 0 .564-.728l.009-.022l.003-.008l.002-.004v-.002l.001-.001a.756.756 0 0 0 .04-.133l2.98-15.025a.752.752 0 0 0 .014-.146c0-.44-.166-.859-.555-1.112c-.334-.217-.705-.227-.94-.209c-.252.02-.486.082-.643.132a3.458 3.458 0 0 0-.26.094l-.011.005l-16.714 6.556l-.002.001a2.296 2.296 0 0 0-.167.069a2.522 2.522 0 0 0-.38.212c-.227.155-.75.581-.661 1.285c.07.56.454.905.689 1.071c.128.091.25.156.34.199c.04.02.126.054.163.07l.01.003l3.169 1.067Zm14.138-9.152h-.002a.785.785 0 0 1-.026.011L3.164 11.444a.818.818 0 0 1-.026.01l-.01.003a1.126 1.126 0 0 0-.09.04a.851.851 0 0 0 .086.043l3.142 1.058a.75.75 0 0 1 .16.076l10.377-6.075l.01-.005a1.59 1.59 0 0 1 .124-.068c.072-.037.187-.091.317-.131c.09-.028.357-.107.645-.014a.854.854 0 0 1 .588.689a.84.84 0 0 1 .003.424c-.07.275-.262.489-.438.653c-.15.14-2.095 2.016-4.014 3.868l-2.613 2.52l-.465.45l5.872 4.502a.536.536 0 0 0 .251.04a.229.229 0 0 0 .117-.052a.495.495 0 0 0 .103-.12l.002-.001l2.89-14.573a1.858 1.858 0 0 0-.267.086h-.002Zm-8.461 12.394l-1.172-.898l-.284 1.805l1.456-.907Zm-2.247-2.68l1.165-1.125l2.613-2.522l.973-.938l-6.52 3.817l.035.082a339.2 339.2 0 0 1 1.22 2.92l.283-1.8a.747.747 0 0 1 .231-.435Z" clipRule="evenodd" /></svg>
              </motion.a>
            </div>
            
          </div>

          {/* Services */}
          <div>
            <h3 className="text-white font-semibold mb-6">Services</h3>
            <ul className="space-y-4">
              {footerLinks.services.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.page}
                    className="text-white/60 hover:text-[#D34586] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-white font-semibold mb-6">Others</h3>
            <ul className="space-y-4">
              {footerLinks.other.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.page}
                    className="text-white/60 hover:text-[#D34586] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-white font-semibold mb-6">Company</h3>
            <ul className="space-y-4">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.page}
                    className="text-white/60 hover:text-[#D34586] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-6">Contact</h3>
            <ul className="space-y-4">
              <li className="gap-3 text-white/60">
                <a href="mailto:info@zeestmedia.com" className='flex items-center gap-2' rel="noopener noreferrer">
                  <MailIcon className="w-5 h-5 text-[#D34586] shrink-0" />
                  info@zeestmedia.com
                </a>
              </li>
              <li className="gap-3 text-white/60">
                <a href="tel:+17276155591" className='flex items-center gap-2' rel="noopener noreferrer">
                  <Phone className="w-5 h-5 text-[#D34586]" />
                  +1 (727) 615-5591
                </a>
              </li>
              <li className="flex items-start gap-3 text-white/60">
                <MapPin className="w-5 h-5 text-[#D34586] shrink-0 mt-1" />
                7901 4th St N #18789 St. Petersburg, FL, 33702, USA
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-white/50 text-sm">
              © {new Date().getFullYear()} Zeest Media. All rights reserved.
            </p>
            <div className="flex gap-6">
              <a href="/privacy-policy" className="text-white/50 hover:text-white/60 text-sm">Privacy Policy</a>
              <a href="/publication-policy" className="text-white/50 hover:text-white/60 text-sm">Publication Policy</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
