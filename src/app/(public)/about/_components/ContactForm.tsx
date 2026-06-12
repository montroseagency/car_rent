"use client";

import { useState } from "react";
import { MapPin, Phone, Envelope, Clock } from "@phosphor-icons/react";

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitted(true);
  }

  const inputClass =
    "w-full bg-[#1d1914] border border-[rgba(240,233,220,0.08)] rounded-xl px-4 py-3 text-[#f0e9dc] placeholder-[#5c5448] text-sm focus:outline-none focus:border-[#d4a234] transition-colors";

  const contactItems = [
    { Icon: MapPin,    label: "Headquarters", detail: "200 Park Avenue, Suite 1700\nNew York, NY 10166" },
    { Icon: Phone,     label: "Phone",        detail: "+1 (800) 835-6901" },
    { Icon: Envelope,  label: "Email",        detail: "hello@velox-rentals.com" },
    { Icon: Clock,     label: "Response",     detail: "We reply within 2 hours during business hours." },
  ];

  return (
    <section id="contact" className="bg-[#0e0c0a] py-20 border-t border-[rgba(240,233,220,0.04)]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          {/* Left */}
          <div>
            <h2 className="font-display font-bold text-4xl lg:text-5xl text-[#f0e9dc] mb-6 leading-tight">
              We Would Love to Hear From You
            </h2>
            <p className="text-[#9a9082] text-base leading-relaxed mb-10 max-w-md">
              Questions about our fleet, help with a booking, or a corporate account inquiry, our team is ready to assist.
            </p>

            <div className="space-y-5">
              {contactItems.map(({ Icon, label, detail }) => (
                <div key={label} className="flex items-start gap-4">
                  <span className="w-10 h-10 rounded-xl bg-[rgba(212,162,52,0.1)] border border-[rgba(212,162,52,0.15)] flex items-center justify-center shrink-0">
                    <Icon weight="fill" className="w-4 h-4 text-[#d4a234]" />
                  </span>
                  <div>
                    <p className="text-[#f0e9dc] font-semibold text-sm mb-0.5">{label}</p>
                    <p className="text-[#9a9082] text-sm leading-relaxed whitespace-pre-line">{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: form */}
          <div>
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-16">
                <div className="w-16 h-16 rounded-2xl bg-[rgba(212,162,52,0.1)] border border-[rgba(212,162,52,0.2)] flex items-center justify-center mb-6">
                  <Envelope weight="fill" className="w-8 h-8 text-[#d4a234]" />
                </div>
                <h3 className="font-display font-bold text-2xl text-[#f0e9dc] mb-3">
                  Message Sent
                </h3>
                <p className="text-[#9a9082] text-sm max-w-xs">
                  Thank you for reaching out. A member of our team will be in touch within 2 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-[#5c5448] mb-2">Full Name</label>
                    <input type="text" required placeholder="James Harrington" className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-[#5c5448] mb-2">Email Address</label>
                    <input type="email" required placeholder="james@example.com" className={inputClass} />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-[#5c5448] mb-2">Phone</label>
                    <input type="tel" placeholder="+1 (555) 000-0000" className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wide text-[#5c5448] mb-2">Subject</label>
                    <select required className={inputClass + " cursor-pointer"}>
                      <option value="" disabled className="bg-[#1d1914]">Select a topic</option>
                      <option value="booking"   className="bg-[#1d1914]">Booking Inquiry</option>
                      <option value="fleet"     className="bg-[#1d1914]">Fleet Information</option>
                      <option value="corporate" className="bg-[#1d1914]">Corporate Accounts</option>
                      <option value="support"   className="bg-[#1d1914]">Customer Support</option>
                      <option value="other"     className="bg-[#1d1914]">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[#5c5448] mb-2">Message</label>
                  <textarea
                    required
                    rows={6}
                    placeholder="Tell us how we can help you..."
                    className={inputClass + " resize-none"}
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#d4a234] hover:bg-[#b88a28] active:scale-[0.99] text-[#0e0c0a] font-bold rounded-xl px-6 py-4 text-sm transition-all"
                >
                  Send Message
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
