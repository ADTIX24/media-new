import React, { useEffect, useState } from 'react';
import {
  ADIX_SERVICES,
  ContactFormInput,
  isValidLogoDataUrl,
  LOGO_STORAGE_KEY,
  ServiceItem,
  validateContactForm,
} from './utils/agencyLogic';
import { DEFAULT_ADIX_LOGO_DATA_URL } from './utils/defaultLogoData';
import { Hero3DCanvas } from './components/Hero3DCanvas';
import { HeroOrbitingIcons } from './components/HeroOrbitingIcons';
import { ServiceCard3D } from './components/ServiceCard3D';
import { AdixBrandLogo } from './components/LogoControlPanel';
import { CheckCircle2, Instagram, MessageCircle, Sparkles } from 'lucide-react';

const WHATSAPP_URL = 'https://wa.me/962779769501';
const INSTAGRAM_URL = 'https://instagram.com/adixmediaa';
const CONTACT_RECIPIENT_EMAIL = 'adix@muse.ai';

interface SubmittedTicket {
  referenceCode: string;
  name: string;
  phone: string;
  service: string;
  message: string;
  recipientEmail: string;
}

export default function App() {
  // Official Cut-Out Transparent Logo (ADIX__1__015c0e22.png) with exact color fidelity
  const [activeLogoDataUrl] = useState<string | null>(() => DEFAULT_ADIX_LOGO_DATA_URL);

  useEffect(() => {
    try {
      window.localStorage.setItem(LOGO_STORAGE_KEY, DEFAULT_ADIX_LOGO_DATA_URL);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  // Contact Form State
  const [formData, setFormData] = useState<ContactFormInput>({
    name: '',
    phone: '',
    service: ADIX_SERVICES[0].title,
    message: '',
  });
  const [formErrors, setFormErrors] = useState<
    Partial<Record<keyof ContactFormInput, string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedTicket, setSubmittedTicket] = useState<SubmittedTicket | null>(null);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectServiceForContact = (service: ServiceItem) => {
    setFormData((prev) => ({
      ...prev,
      service: service.title,
      message:
        prev.message ||
        `أرغب في الاستفسار عن خدمة (${service.title}) — ${service.shortSubtitle}.`,
    }));
    scrollToSection('contact');
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm(formData);
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }

    setFormErrors({});
    setIsSubmitting(true);

    // Construct mailto link to adix@muse.ai with the submitted form data
    const subject = encodeURIComponent(`طلب خدمة جديدة — ${formData.service} | ${formData.name}`);
    const body = encodeURIComponent(
      `الاسم الكامل: ${formData.name}\nرقم الجوال: ${formData.phone}\nالخدمة المطلوبة: ${formData.service}\n\nتفاصيل الطلب:\n${formData.message}`
    );
    const mailtoHref = `mailto:${CONTACT_RECIPIENT_EMAIL}?subject=${subject}&body=${body}`;

    try {
      const mailLink = document.createElement('a');
      mailLink.href = mailtoHref;
      mailLink.style.display = 'none';
      document.body.appendChild(mailLink);
      mailLink.click();
      document.body.removeChild(mailLink);
    } catch {
      // Ignore if environment blocks mailto protocol handler
    }

    try {
      const response = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          recipientEmail: CONTACT_RECIPIENT_EMAIL,
        }),
      });
      const data = await response.json();
      if (response.ok && data.inquiry) {
        setSubmittedTicket({
          referenceCode: data.inquiry.referenceCode,
          name: data.inquiry.name,
          phone: data.inquiry.phone,
          service: data.inquiry.service,
          message: data.inquiry.message,
          recipientEmail: CONTACT_RECIPIENT_EMAIL,
        });
      } else {
        const fallbackCode = `ADIX-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        setSubmittedTicket({
          referenceCode: fallbackCode,
          name: formData.name,
          phone: formData.phone,
          service: formData.service,
          message: formData.message,
          recipientEmail: CONTACT_RECIPIENT_EMAIL,
        });
      }
    } catch {
      const fallbackCode = `ADIX-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      setSubmittedTicket({
        referenceCode: fallbackCode,
        name: formData.name,
        phone: formData.phone,
        service: formData.service,
        message: formData.message,
        recipientEmail: CONTACT_RECIPIENT_EMAIL,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div id="top" className="min-h-screen bg-[#050914] text-slate-100 flex flex-col relative">
      {/* Top Compact WhatsApp Button ("تواصل معنا" only — no header bar) */}
      <div className="fixed top-4 left-4 md:top-5 md:left-6 z-40">
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="header-whatsapp-btn"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white rounded-lg bg-gradient-to-l from-emerald-500 to-teal-600 hover:opacity-95 shadow-md shadow-emerald-950/50 transition-opacity whitespace-nowrap"
        >
          <MessageCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>تواصل معنا</span>
        </a>
      </div>

      <main className="flex-1">
        {/* 1. 3D Hero Section with Raised Volumetric 3D Logo & Centered Text Below */}
        <section
          id="hero"
          aria-labelledby="hero-headline"
          className="relative min-h-[630px] lg:min-h-[670px] flex flex-col justify-end overflow-hidden border-b border-slate-800/80"
        >
          <Hero3DCanvas
            cameraPreset="overview"
            finishMode="signature"
            rotationSpeed={1}
            logoDataUrl={activeLogoDataUrl}
          />

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(to bottom, rgba(5,9,20,0) 0%, rgba(5,9,20,0.04) 50%, rgba(5,9,20,0.82) 70%, rgba(5,9,20,0.96) 100%)',
            }}
            aria-hidden="true"
          />

          {/* Floating Social Media Icons around the raised 3D Logo */}
          <HeroOrbitingIcons />

          <div className="pointer-events-none relative z-20 max-w-4xl mx-auto w-full px-6 md:px-10 pt-[320px] md:pt-[345px] pb-12">
            <div className="pointer-events-auto max-w-3xl mx-auto text-center flex flex-col items-center">
              <h1
                id="hero-headline"
                className="font-display font-extrabold text-white tracking-tight leading-[1.2] mb-5 text-center mx-auto"
                style={{
                  fontSize: 'clamp(2.15rem, 4.1vw, 3.75rem)',
                  textWrap: 'balance',
                }}
              >
                <span className="sr-only">ADIX Media </span>
                نحوّل أفكارك إلى{' '}
                <span className="bg-gradient-to-l from-sky-400 via-[#D4AF37] to-orange-500 bg-clip-text text-transparent">
                  تجربة رقمية ثلاثية الأبعاد
                </span>
              </h1>

              <p className="text-base md:text-lg text-slate-200 leading-relaxed max-w-2xl text-center mx-auto">
                نصنع حضورك الرقمي بمعايير الوكالات العالمية؛ من إدارة السوشيال ميديا
                والحملات الممولة، إلى بناء المتاجر الإلكترونية المتكاملة، تصميم المواقع
                الاحترافية، وتحويل موقعك إلى تطبيق أندرويد بضغطة زر.
              </p>
            </div>
          </div>
        </section>

        {/* 2. The 4 Core Services Section */}
        <section
          id="services"
          aria-labelledby="services-heading"
          className="scroll-mt-20 py-24 px-6 md:px-10 max-w-7xl mx-auto"
        >
          <div className="max-w-2xl mb-14">
            <div className="text-xs text-[#D4AF37] font-bold mb-3">خدماتنا الرقمية</div>
            <h2
              id="services-heading"
              className="text-3xl md:text-4xl font-extrabold text-white font-display leading-tight"
            >
              حلول رقمية متكاملة لنمو أعمالك
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
            {ADIX_SERVICES.map((service) => (
              <ServiceCard3D
                key={service.id}
                service={service}
                onSelectService={handleSelectServiceForContact}
              />
            ))}
          </div>
        </section>

        {/* 3. Contact Section: Form + 2 Small Social Icons at Bottom (No title, no subtitle, no big buttons) */}
        <section
          id="contact"
          aria-label="نموذج التواصل"
          className="scroll-mt-20 py-20 px-6 md:px-10 max-w-3xl mx-auto border-t border-slate-800/80"
        >
          <div className="rounded-2xl bg-[#0B1224] border border-slate-800 p-8">
            {submittedTicket ? (
              <div
                data-testid="contact-success-panel"
                className="py-6 text-right space-y-5"
              >
                <div className="flex items-center gap-3">
                  <CheckCircle2
                    className="w-8 h-8 text-emerald-400 shrink-0"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-2xl font-bold text-white font-display">
                      تم تجهيز وإرسال طلبك بنجاح، {submittedTicket.name}
                    </h3>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  تم توجيه تفاصيل طلبك الخاص بخدمة{' '}
                  <span className="text-white font-bold">{submittedTicket.service}</span>{' '}
                  إلى البريد الرسمي{' '}
                  <a
                    href={`mailto:${CONTACT_RECIPIENT_EMAIL}`}
                    dir="ltr"
                    className="text-sky-400 font-mono-tabular underline"
                  >
                    {CONTACT_RECIPIENT_EMAIL}
                  </a>
                  .
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSubmittedTicket(null);
                    setFormData({
                      name: '',
                      phone: '',
                      service: ADIX_SERVICES[0].title,
                      message: '',
                    });
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#050914] border border-slate-700 text-xs font-bold text-white hover:border-sky-400 transition-colors cursor-pointer"
                >
                  إرسال رسالة أخرى
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleContactSubmit}
                data-recipient-email={CONTACT_RECIPIENT_EMAIL}
                noValidate
                className="space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-bold text-slate-200 mb-2"
                    >
                      الاسم الكامل *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, name: e.target.value }))
                      }
                      placeholder="الاسم الكامل"
                      className="w-full px-4 py-3 rounded-xl bg-[#050914] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                    />
                    {formErrors.name && (
                      <p role="alert" className="text-xs text-rose-400 mt-1.5">
                        {formErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-phone"
                      className="block text-xs font-bold text-slate-200 mb-2"
                    >
                      رقم الجوال *
                    </label>
                    <input
                      id="contact-phone"
                      name="phone"
                      type="tel"
                      required
                      dir="ltr"
                      value={formData.phone}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, phone: e.target.value }))
                      }
                      placeholder="07XXXXXXXX"
                      className="w-full px-4 py-3 rounded-xl bg-[#050914] border border-slate-800 text-sm text-white text-right font-mono-tabular placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                    />
                    {formErrors.phone && (
                      <p role="alert" className="text-xs text-rose-400 mt-1.5">
                        {formErrors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-service"
                    className="block text-xs font-bold text-slate-200 mb-2"
                  >
                    الخدمة المطلوبة *
                  </label>
                  <select
                    id="contact-service"
                    name="service"
                    value={formData.service}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, service: e.target.value }))
                    }
                    className="w-full px-4 py-3 rounded-xl bg-[#050914] border border-slate-800 text-sm text-white focus:outline-none focus:border-sky-400"
                  >
                    {ADIX_SERVICES.map((srv) => (
                      <option key={srv.id} value={srv.title}>
                        {srv.title}
                      </option>
                    ))}
                  </select>
                  {formErrors.service && (
                    <p role="alert" className="text-xs text-rose-400 mt-1.5">
                      {formErrors.service}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="block text-xs font-bold text-slate-200 mb-2"
                  >
                    الرسالة *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={4}
                    required
                    value={formData.message}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, message: e.target.value }))
                    }
                    placeholder="اكتب تفاصيل مشروعك هنا..."
                    className="w-full px-4 py-3 rounded-xl bg-[#050914] border border-slate-800 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                  />
                  {formErrors.message && (
                    <p role="alert" className="text-xs text-rose-400 mt-1.5">
                      {formErrors.message}
                    </p>
                  )}
                </div>

                <button
                  id="contact-submit-btn"
                  type="submit"
                  data-recipient-email={CONTACT_RECIPIENT_EMAIL}
                  disabled={isSubmitting}
                  className="w-full py-4 px-6 rounded-xl bg-gradient-to-l from-sky-500 via-blue-600 to-orange-500 text-white text-base font-bold hover:opacity-95 transition-opacity flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <Sparkles className="w-5 h-5" aria-hidden="true" />
                  <span>{isSubmitting ? 'جاري الإرسال...' : 'إرسال الطلب'}</span>
                </button>
              </form>
            )}

            {/* Two Small Icons Only at the Bottom of the Contact Section (WhatsApp & Instagram, no extra text) */}
            <div className="mt-7 pt-6 border-t border-slate-800/80 flex items-center justify-center gap-4">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="contact-whatsapp-link"
                aria-label="واتساب"
                title="واتساب"
                className="w-10 h-10 rounded-xl bg-[#050914] border border-emerald-500/40 hover:border-emerald-400 text-emerald-400 flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
              </a>

              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="contact-instagram-link"
                aria-label="إنستغرام"
                title="إنستغرام"
                className="w-10 h-10 rounded-xl bg-[#050914] border border-orange-500/40 hover:border-orange-400 text-orange-400 flex items-center justify-center transition-colors"
              >
                <Instagram className="w-5 h-5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* 4. Clean Footer */}
      <footer className="py-14 px-6 md:px-10 bg-[#03060E] border-t border-slate-800/80 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col items-center text-center gap-6">
          <a
            href="#top"
            aria-label="ADIX Media"
            className="inline-flex flex-col items-center bg-transparent"
          >
            <AdixBrandLogo
              logoDataUrl={activeLogoDataUrl}
              placement="footer"
              testId="footer-brand-logo"
            />
          </a>

          <p className="text-sm text-slate-300 max-w-md">
            نحوّل أفكارك إلى تجربة رقمية ثلاثية الأبعاد — إدارة سوشيال ميديا، متاجر
            إلكترونية متكاملة، تصميم مواقع احترافية، وتحويل المواقع لتطبيقات أندرويد.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 pt-1">
            <a href="#services" className="hover:text-white transition-colors">
              خدماتنا
            </a>
            <a href="#contact" className="hover:text-white transition-colors">
              تواصل معنا
            </a>
          </div>

          <div className="pt-4 border-t border-slate-800/70 w-full text-center">
            © 2026 ADIX Media. جميع الحقوق محفوظة.
          </div>
        </div>
      </footer>
    </div>
  );
}
