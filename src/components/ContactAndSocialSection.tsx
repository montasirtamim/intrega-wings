import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Headphones,
  Mail,
  Phone,
  Send,
} from 'lucide-react';

const GLOBAL_OFFICES = [
  { city: 'Zurich (Global HQ)', address: 'Bahnhofstrasse 42, 8001 Zürich, Switzerland', phone: '+41 44 580 92 00' },
  { city: 'Dubai Aviation Hub', address: 'Emaar Square, Building 4, Downtown Dubai, UAE', phone: '+971 4 512 8800' },
  { city: 'Singapore Changi Desk', address: 'Jewel Changi Airport, Level 3, Singapore', phone: '+65 6812 4400' },
  { city: 'London Mayfair Desk', address: '28 Grosvenor Street, Mayfair, London W1K', phone: '+44 20 7946 0920' },
];

const SOCIAL_CHANNELS = [
  {
    name: 'Facebook',
    handle: '@IntregaWingsOfficial',
    followers: '420K Followers',
    href: 'https://facebook.com',
    abbr: 'FB',
  },
  {
    name: 'Instagram',
    handle: '@intregawings',
    followers: '685K Followers',
    href: 'https://instagram.com',
    abbr: 'IG',
  },
  {
    name: 'X (Twitter)',
    handle: '@IntregaWings',
    followers: '290K Followers',
    href: 'https://x.com',
    abbr: 'X',
  },
  {
    name: 'YouTube',
    handle: 'Intrega Wings Aviation',
    followers: '195K Subscribers',
    href: 'https://youtube.com',
    abbr: 'YT',
  },
  {
    name: 'LinkedIn',
    handle: 'Intrega Wings Group',
    followers: '140K Connections',
    href: 'https://linkedin.com',
    abbr: 'IN',
  },
  {
    name: 'TikTok',
    handle: '@intregawings',
    followers: '510K Followers',
    href: 'https://tiktok.com',
    abbr: 'TT',
  },
];

export const ContactAndSocialSection: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('General Concierge Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <section id="contact" className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">
      {/* Contact & 24/7 International Concierge */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-5 space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
              24/7 Global Aviation Concierge
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#141413] dark:text-white mt-2">
              At Your Service Worldwide
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mt-3 leading-relaxed">
              Reach our multilingual aviation specialists anytime for travel assistance, corporate
              partnerships, private transfers, or general inquiries.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-[#1B365D] text-white space-y-3 border border-[#0F2942] dark:border-[#8FA8C2]/30">
            <div className="flex items-center gap-3">
              <Headphones className="w-5 h-5 text-[#0F2942] dark:text-[#8FA8C2]" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0F2942] dark:text-[#8FA8C2]">
                24/7 Priority Helpline
              </span>
            </div>
            <p className="font-display text-2xl font-bold tracking-tight tabular-nums">
              +41 44 580 92 00
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-300 pt-1">
              <span className="inline-flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2]" />
                concierge@intregawings.com
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2]" />
                Avg. Response: 4 mins
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {GLOBAL_OFFICES.map((office) => (
              <div
                key={office.city}
                className="p-4 rounded-xl bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27]"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#141413] dark:text-white">
                  <Building2 className="w-3.5 h-3.5 text-[#0F2942] dark:text-[#8FA8C2]" />
                  <span>{office.city}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                  {office.address}
                </p>
                <p className="text-xs font-medium text-[#0F2942] dark:text-[#8FA8C2] mt-2 inline-flex items-center gap-1 tabular-nums">
                  <Phone className="w-3 h-3" />
                  {office.phone}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Interactive Inquiry Form */}
        <div className="lg:col-span-7 rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] p-6 sm:p-8 shadow-sm">
          <h3 className="font-serif text-2xl text-[#141413] dark:text-white">
            Direct Concierge Message
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Send a direct message and our international concierge team will respond promptly.
          </p>

          {submitted ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-6 rounded-2xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/25 space-y-3"
            >
              <div className="flex items-center gap-2.5 text-emerald-700 dark:text-emerald-300 font-semibold">
                <CheckCircle2 className="w-5 h-5" />
                <span>Message Sent Successfully</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Thank you for contacting Intrega Wings. Our international concierge desk has
                received your message and will reply to your email shortly.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-xs font-semibold uppercase tracking-wider text-[#141413] dark:text-[#F4F3EF] underline cursor-pointer"
              >
                Send Another Message
              </button>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                  >
                    Full Name *
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-4 py-3 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] text-sm text-[#141413] dark:text-white focus:outline-none focus:border-[#0F2942] dark:border-[#8FA8C2]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                  >
                    Email Address *
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full px-4 py-3 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] text-sm text-[#141413] dark:text-white focus:outline-none focus:border-[#0F2942] dark:border-[#8FA8C2]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-topic"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  Department
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-4 py-3 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] text-sm text-[#141413] dark:text-white focus:outline-none focus:border-[#0F2942] dark:border-[#8FA8C2]"
                >
                  <option>General Concierge Inquiry</option>
                  <option>Global Offices &amp; Partnerships</option>
                  <option>Corporate &amp; Private Charter</option>
                  <option>Press &amp; Media Relations</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5"
                >
                  Message *
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="How can our international concierge team assist you today?"
                  className="w-full px-4 py-3 rounded-[4px] border border-[#D4D2CA] dark:border-[#2B2A27] bg-[#F6F5F0] dark:bg-[#141413] text-sm text-[#141413] dark:text-white focus:outline-none focus:border-[#0F2942] dark:border-[#8FA8C2] resize-none"
                />
              </div>

              <button
                id="contact-submit-btn"
                type="submit"
                className="w-full sm:w-auto px-7 py-3.5 rounded-[4px] bg-[#141517] hover:bg-[#27292D] text-white hover:text-white dark:bg-[#F4F3EF] dark:hover:bg-white dark:text-[#141517] dark:hover:text-[#141517] text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Send to Global Concierge
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Dedicated Social Media Hub */}
      <div className="pt-12 border-t border-[#E2DFD7] dark:border-[#2B2A27]">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#0F2942] dark:text-[#8FA8C2]">
              Global Community &amp; Fleet Dispatches
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#141413] dark:text-white mt-1.5">
              Connect with Intrega Wings
            </h2>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Follow cabin reveals, new international routes, and travel stories worldwide.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {SOCIAL_CHANNELS.map((social, idx) => (
            <motion.a
              key={social.name}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              whileHover={{ y: -4 }}
              className="group p-4 rounded-2xl bg-white dark:bg-[#1C1C1A] border border-[#E2DFD7] dark:border-[#2B2A27] hover:border-[#0F2942] dark:hover:border-neutral-500 transition-all flex flex-col justify-between min-h-[132px]"
            >
              <div className="flex items-center justify-between">
                <span className="w-9 h-9 rounded-xl bg-[#1B365D]/6 dark:bg-[#8FA8C2]/12 text-[#141413] dark:text-[#F4F3EF] font-display font-bold text-xs flex items-center justify-center group-hover:bg-[#141517] group-hover:text-white dark:group-hover:bg-[#F4F3EF] dark:group-hover:text-[#141517] transition-colors">
                  {social.abbr}
                </span>
                <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-[#0F2942] dark:group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
              </div>

              <div className="mt-4">
                <p className="font-semibold text-sm text-[#141413] dark:text-white">
                  {social.name}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  {social.handle}
                </p>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#0F2942] dark:text-[#8FA8C2] mt-1.5">
                  {social.followers}
                </p>
              </div>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
};
