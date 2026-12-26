'use client';

import { useCallback, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Lock, Phone, ShieldCheck } from "lucide-react";
import { PayFeeCard } from "@/components/pay-fee-card";

const COMPACT_STEPS = [
  { num: "01", label: "Verify" },
  { num: "02", label: "Summary" },
  { num: "03", label: "Receipt" },
] as const;

export default function PayFeePage() {
  const cardRef = useRef<HTMLDivElement>(null);

  // On small screens, dock floating widgets in the open right space beside the footer Follow IDL row so they never overlap links or card inputs.
  const syncFloatingWidgets = useCallback(() => {
    if (typeof window === "undefined") return;
    const waBtn = document.getElementById("whatsapp-floating-btn");
    const aiBtn = document.getElementById("idl-ai-floating-btn");
    const resetInline = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty("position");
      el.style.removeProperty("top");
      el.style.removeProperty("right");
      el.style.removeProperty("bottom");
    };

    if (window.innerWidth >= 768) {
      resetInline(waBtn);
      resetInline(aiBtn);
      return;
    }

    const footerEl = document.querySelector("footer");
    const socialAnchor = footerEl?.querySelector("[data-footer-social-slot]") as HTMLElement | null;
    const anchorEl = socialAnchor || footerEl;
    if (!anchorEl) return;

    const r = anchorEl.getBoundingClientRect();
    const targetTop = Math.round(window.scrollY + r.bottom - (socialAnchor ? 48 : 88));

    if (waBtn) {
      waBtn.style.position = "absolute";
      waBtn.style.top = `${targetTop}px`;
      waBtn.style.right = "16px";
      waBtn.style.bottom = "auto";
    }
    if (aiBtn) {
      aiBtn.style.position = "absolute";
      aiBtn.style.top = `${targetTop + 10}px`;
      aiBtn.style.right = "74px";
      aiBtn.style.bottom = "auto";
    }
  }, []);

  useEffect(() => {
    syncFloatingWidgets();
    const rafId = window.requestAnimationFrame(syncFloatingWidgets);
    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(syncFloatingWidgets)
        : null;
    const footerEl = document.querySelector("footer");
    if (resizeObserver && cardRef.current) resizeObserver.observe(cardRef.current);
    if (resizeObserver && footerEl) resizeObserver.observe(footerEl);

    const mutationObserver = new MutationObserver(syncFloatingWidgets);
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", syncFloatingWidgets);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
      window.removeEventListener("resize", syncFloatingWidgets);
      [document.getElementById("whatsapp-floating-btn"), document.getElementById("idl-ai-floating-btn")].forEach(
        (el) => {
          if (!el) return;
          el.style.removeProperty("position");
          el.style.removeProperty("top");
          el.style.removeProperty("right");
          el.style.removeProperty("bottom");
        }
      );
    };
  }, [syncFloatingWidgets]);

  return (
    <div className="bg-[#F6F9FD] dark:bg-background antialiased">
      <section className="relative overflow-hidden py-8 sm:py-12 lg:py-16 lg:min-h-[calc(100vh-340px)] flex items-center justify-center px-4 sm:px-6">
        {/* Whisper-soft centered ambient light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 50% 60% at 50% 50%, rgba(219, 234, 254, 0.42) 0%, transparent 72%)",
          }}
        />

        {/* ONE Unified Centered Split Card (Navy Brand Pane + Crisp Form Pane) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          onAnimationComplete={syncFloatingWidgets}
          className="relative z-10 w-full max-w-[480px] md:max-w-[840px] mx-auto"
        >
          <div
            ref={cardRef}
            data-pay-fee-card
            className="rounded-2xl bg-white dark:bg-slate-900 border border-[#DCE6F5] dark:border-slate-800 shadow-[0_24px_60px_-32px_rgba(11,34,77,0.28)] overflow-hidden grid grid-cols-1 md:grid-cols-12"
          >
            {/* Left Minimal Navy Brand Surface (Compact top bar on mobile) */}
            <div className="relative md:col-span-5 bg-[linear-gradient(155deg,#0B224D_0%,#112F6A_58%,#164296_100%)] text-white px-6 py-5 md:p-8 flex flex-col justify-between overflow-hidden">
              {/* Subtle tonal sheen & faint architectural grid */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.08]"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)",
                  backgroundSize: "22px 22px",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(250,204,21,0.18)_0%,transparent_70%)]"
              />

              {/* Unified Single-Row Heading Lockup (Identical on Mobile & Desktop) */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <h2 className="text-[16px] md:text-[17px] font-extrabold tracking-[-0.02em] leading-none text-white flex items-center gap-2 min-w-0">
                  <ShieldCheck className="w-4 h-4 md:w-[18px] md:h-[18px] text-[#FACC15] shrink-0" />
                  <span className="whitespace-nowrap">Online Fee Portal</span>
                </h2>

                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-[10.5px] font-semibold text-[#FDE047] shrink-0">
                  <Lock className="w-3 h-3" />
                  <span>Secure</span>
                </span>
              </div>

              {/* Minimal 3-Step Track (Desktop only — zero mobile height bloat) */}
              <div className="relative z-10 hidden md:flex flex-col gap-3.5 my-8">
                {COMPACT_STEPS.map((item, idx) => (
                  <div key={item.num} className="flex items-center gap-3">
                    <span
                      className={
                        idx === 0
                          ? "h-6 w-6 rounded-full bg-[#FACC15] text-[#0B224D] text-[10.5px] font-extrabold flex items-center justify-center shrink-0"
                          : "h-6 w-6 rounded-full border border-white/30 text-white/80 text-[10.5px] font-bold flex items-center justify-center shrink-0"
                      }
                    >
                      {item.num}
                    </span>
                    <span
                      className={
                        idx === 0
                          ? "text-[13px] font-semibold text-white tracking-[0.01em]"
                          : "text-[13px] font-medium text-white/65 tracking-[0.01em]"
                      }
                    >
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Minimal Bottom Anchor (Desktop) */}
              <div className="relative z-10 hidden md:flex items-center justify-between gap-2 pt-5 border-t border-white/15 text-[11.5px] text-white/75">
                <a
                  href="tel:+918860040010"
                  className="inline-flex items-center gap-1.5 font-semibold text-white/90 hover:text-[#FACC15] transition-colors"
                >
                  <Phone className="w-3 h-3 text-[#FACC15]" />
                  <span>8860040010</span>
                </a>
                <span className="inline-flex items-center gap-1 text-white/70">
                  <Lock className="w-3 h-3" />
                  <span>Razorpay</span>
                </span>
              </div>
            </div>

            {/* Right Crisp Pure White Form Pane */}
            <div className="md:col-span-7 px-6 py-6 md:px-9 md:py-9 flex flex-col justify-center">
              <div className="mb-5">
                <h1 className="text-[20px] md:text-[22px] font-extrabold tracking-[-0.02em] text-[#0B224D] dark:text-white leading-snug">
                  Pay Student Fee
                </h1>
                <p className="mt-1 text-[13px] font-medium text-[#64748B] dark:text-slate-400">
                  Enter student details to continue.
                </p>
              </div>

              <PayFeeCard embedded />

              {/* Authentic Compact Payment Method Strip (Matches Reference Style) */}
              <div
                aria-label="Accepted payment methods"
                className="mt-5 pt-4 border-t border-[#EEF3FA] dark:border-slate-800 grid grid-cols-5 gap-1.5 sm:gap-2"
              >
                {/* Paytm */}
                <div className="h-[34px] sm:h-[36px] rounded-[5px] border border-[#D4DFEE] dark:border-slate-700 bg-[#FBFCFE] dark:bg-slate-800/70 flex items-center justify-center px-1.5 select-none">
                  <svg viewBox="0 0 64 20" className="w-[46px] sm:w-[50px] h-auto text-[#0B224D] dark:text-slate-100" aria-label="Paytm">
                    <text
                      x="32"
                      y="15"
                      textAnchor="middle"
                      fill="currentColor"
                      fontSize="15.5"
                      fontWeight="900"
                      letterSpacing="-0.6"
                      fontFamily="system-ui, -apple-system, sans-serif"
                    >
                      paytm
                    </text>
                  </svg>
                </div>

                {/* UPI with micro tagline & double chevron */}
                <div className="h-[34px] sm:h-[36px] rounded-[5px] border border-[#D4DFEE] dark:border-slate-700 bg-[#FBFCFE] dark:bg-slate-800/70 flex items-center justify-center px-1 select-none">
                  <svg viewBox="0 0 64 26" className="w-[46px] sm:w-[52px] h-auto text-[#0B224D] dark:text-slate-100" aria-label="UPI">
                    <text
                      x="25"
                      y="16"
                      textAnchor="middle"
                      fill="currentColor"
                      fontSize="15.5"
                      fontWeight="900"
                      fontStyle="italic"
                      letterSpacing="-0.5"
                      fontFamily="system-ui, -apple-system, sans-serif"
                    >
                      UPI
                    </text>
                    <polygon points="42,5 48.5,11 42,17 45.2,17 51.7,11 45.2,5" fill="currentColor" opacity="0.55" />
                    <polygon points="47.5,5 54,11 47.5,17 50.7,17 57.2,11 50.7,5" fill="currentColor" />
                    <text
                      x="32"
                      y="23.2"
                      textAnchor="middle"
                      fill="currentColor"
                      fontSize="3.45"
                      fontWeight="700"
                      letterSpacing="0.15"
                      opacity="0.7"
                      fontFamily="system-ui, -apple-system, sans-serif"
                    >
                      UNIFIED PAYMENTS INTERFACE
                    </text>
                  </svg>
                </div>

                {/* RuPay with double chevron */}
                <div className="h-[34px] sm:h-[36px] rounded-[5px] border border-[#D4DFEE] dark:border-slate-700 bg-[#FBFCFE] dark:bg-slate-800/70 flex items-center justify-center px-1.5 select-none">
                  <svg viewBox="0 0 68 20" className="w-[48px] sm:w-[54px] h-auto text-[#0B224D] dark:text-slate-100" aria-label="RuPay">
                    <text
                      x="27"
                      y="14.5"
                      textAnchor="middle"
                      fill="currentColor"
                      fontSize="13.5"
                      fontWeight="900"
                      fontStyle="italic"
                      letterSpacing="-0.3"
                      fontFamily="system-ui, -apple-system, sans-serif"
                    >
                      RuPay
                    </text>
                    <polygon points="51,4.5 56,10 51,15.5 53.6,15.5 58.6,10 53.6,4.5" fill="currentColor" opacity="0.55" />
                    <polygon points="55.6,4.5 60.6,10 55.6,15.5 58.2,15.5 63.2,10 58.2,4.5" fill="currentColor" />
                    <text
                      x="64.5"
                      y="7.2"
                      fill="currentColor"
                      fontSize="4.2"
                      fontWeight="700"
                      opacity="0.75"
                      fontFamily="system-ui, sans-serif"
                    >
                      ®
                    </text>
                  </svg>
                </div>

                {/* Razorpay with geometric shard mark */}
                <div className="h-[34px] sm:h-[36px] rounded-[5px] border border-[#D4DFEE] dark:border-slate-700 bg-[#FBFCFE] dark:bg-slate-800/70 flex items-center justify-center px-1 select-none">
                  <svg viewBox="0 0 74 20" className="w-[54px] sm:w-[60px] h-auto text-[#0B224D] dark:text-slate-100" aria-label="Razorpay">
                    <polygon points="9,3 4.5,16 7.4,16 12,3" fill="currentColor" opacity="0.55" />
                    <polygon points="14.2,2.5 8.2,16.5 11.4,16.5 16.5,5.2 13,11.6" fill="currentColor" />
                    <text
                      x="44"
                      y="13.8"
                      textAnchor="middle"
                      fill="currentColor"
                      fontSize="10.8"
                      fontWeight="800"
                      fontStyle="italic"
                      letterSpacing="-0.25"
                      fontFamily="system-ui, -apple-system, sans-serif"
                    >
                      Razorpay
                    </text>
                  </svg>
                </div>

                {/* Google Pay with crisp icon mark */}
                <div className="h-[34px] sm:h-[36px] rounded-[5px] border border-[#D4DFEE] dark:border-slate-700 bg-[#FBFCFE] dark:bg-slate-800/70 flex items-center justify-center px-1 select-none">
                  <svg viewBox="0 0 76 20" className="w-[54px] sm:w-[60px] h-auto text-[#0B224D] dark:text-slate-100" aria-label="Google Pay">
                    <g transform="translate(5, 3)">
                      <path
                        d="M5.5 0.5 L1.5 6.8 L4 9.5 L8.2 3.2 Z"
                        fill="currentColor"
                        opacity="0.55"
                      />
                      <path
                        d="M8.5 3.5 L4.2 10 L7.6 13.5 L11.5 7.2 Z"
                        fill="currentColor"
                      />
                    </g>
                    <text
                      x="46"
                      y="13.8"
                      textAnchor="middle"
                      fill="currentColor"
                      fontSize="10"
                      fontWeight="700"
                      letterSpacing="-0.2"
                      fontFamily="system-ui, -apple-system, sans-serif"
                    >
                      Google Pay
                    </text>
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
