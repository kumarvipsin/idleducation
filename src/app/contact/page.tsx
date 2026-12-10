'use client';

import { useCallback, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { submitContactForm } from "@/app/actions/forms";

const ENQUIRY_TYPES = [
  "Franchise Opportunity",
  "Investment / Investor Enquiry",
  "Business Partnership",
  "Meeting / Appointment",
  "Collaboration",
  "Other Business Enquiry",
] as const;

const CONTACT_PURPOSES = [
  "Business Enquiries",
  "Partnership Ideas",
  "Investment Opportunities",
] as const;

const businessContactSchema = z.object({
  name: z.string().min(2, { message: "Full Name must be at least 2 characters." }),
  phone: z.string().min(10, { message: "Please enter a valid 10-digit phone number." }),
  email: z.string().email({ message: "Please enter a valid email address." }),
  enquiryType: z.string().min(1, { message: "Please select an Enquiry Type." }),
  company: z.string().optional().or(z.literal("")),
  message: z.string().min(10, { message: "Message must be at least 10 characters." }),
});

type BusinessContactValues = z.infer<typeof businessContactSchema>;

const toTitleCase = (str: string) =>
  str.replace(/\b([a-z])/g, (char) => char.toUpperCase());

const toSentenceCase = (str: string) =>
  str.replace(/(^\s*|[.!?]\s+)([a-z])/g, (_, p1, p2) => p1 + p2.toUpperCase());

export default function ContactPage() {
  const { toast } = useToast();
  const cardRef = useRef<HTMLDivElement>(null);

  // Keep global floating WhatsApp & AI widgets clear of the card on smaller viewports without touching global components.
  const syncFloatingWidgetClearance = useCallback(() => {
    if (typeof window === "undefined") return;
    const whatsappBtn = document.getElementById("whatsapp-floating-btn");
    const aiBtn = document.getElementById("idl-ai-floating-btn");
    const resetInlinePosition = (el: HTMLElement | null) => {
      if (!el) return;
      el.style.removeProperty("position");
      el.style.removeProperty("top");
      el.style.removeProperty("right");
      el.style.removeProperty("bottom");
    };

    const cardEl = cardRef.current;
    if (!cardEl) {
      resetInlinePosition(whatsappBtn);
      resetInlinePosition(aiBtn);
      return;
    }

    const rect = cardEl.getBoundingClientRect();
    const needsClearance = rect.right + 96 > window.innerWidth;

    if (!needsClearance) {
      resetInlinePosition(whatsappBtn);
      resetInlinePosition(aiBtn);
      return;
    }

    const cardBottomDoc = window.scrollY + rect.bottom;
    if (whatsappBtn) {
      whatsappBtn.style.position = "absolute";
      whatsappBtn.style.top = `${Math.round(cardBottomDoc + 16)}px`;
      whatsappBtn.style.right = "16px";
      whatsappBtn.style.bottom = "auto";
    }
    if (aiBtn) {
      aiBtn.style.position = "absolute";
      aiBtn.style.top = `${Math.round(cardBottomDoc + 26)}px`;
      aiBtn.style.right = "74px";
      aiBtn.style.bottom = "auto";
    }
  }, []);

  useEffect(() => {
    syncFloatingWidgetClearance();
    const rafId = window.requestAnimationFrame(syncFloatingWidgetClearance);
    const resizeObserver =
      typeof ResizeObserver !== "undefined" && cardRef.current
        ? new ResizeObserver(syncFloatingWidgetClearance)
        : null;
    if (resizeObserver && cardRef.current) {
      resizeObserver.observe(cardRef.current);
    }

    const mutationObserver = new MutationObserver(syncFloatingWidgetClearance);
    mutationObserver.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", syncFloatingWidgetClearance);

    return () => {
      window.cancelAnimationFrame(rafId);
      resizeObserver?.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("resize", syncFloatingWidgetClearance);
      const whatsappBtn = document.getElementById("whatsapp-floating-btn");
      const aiBtn = document.getElementById("idl-ai-floating-btn");
      [whatsappBtn, aiBtn].forEach((el) => {
        if (!el) return;
        el.style.removeProperty("position");
        el.style.removeProperty("top");
        el.style.removeProperty("right");
        el.style.removeProperty("bottom");
      });
    };
  }, [syncFloatingWidgetClearance]);

  const form = useForm<BusinessContactValues>({
    resolver: zodResolver(businessContactSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      enquiryType: "",
      company: "",
      message: "",
    },
  });

  const onSubmit: SubmitHandler<BusinessContactValues> = async (data) => {
    const metaLines = [
      `Enquiry Type: ${data.enquiryType}`,
      ...(data.company?.trim() ? [`Company / Organisation: ${data.company.trim()}`] : []),
    ].join("\n");

    const result = await submitContactForm({
      name: data.name,
      phone: data.phone,
      email: data.email,
      message: `${metaLines}\n\n${data.message}`,
    });

    if (result.success) {
      toast({
        title: "Business Enquiry Sent!",
        description: "Thank you for connecting with IDL Education. Our team will get in touch shortly.",
      });
      form.reset();
    } else {
      toast({
        variant: "destructive",
        title: "Unable to Submit",
        description: result.message,
      });
    }
  };

  const refinedFieldClass =
    "h-[42px] w-full rounded-[10px] border border-slate-200/90 dark:border-slate-700/85 bg-[#F8FAFC]/80 dark:bg-slate-800/60 hover:bg-[#F8FAFC] hover:border-slate-300 dark:hover:border-slate-600 px-3.5 text-[13.5px] sm:text-[14px] font-medium text-[#0B1F4B] dark:text-slate-100 placeholder:text-[#7A8CA8] dark:placeholder:text-slate-400 placeholder:font-normal focus:bg-white dark:focus:bg-slate-900 focus:border-[#155EEF] focus:ring-[3px] focus:ring-[#155EEF]/[0.10] focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:border-[#155EEF] focus-visible:ring-[3px] focus-visible:ring-[#155EEF]/[0.10] focus-visible:ring-offset-0 outline-none shadow-[inset_0_1px_2px_rgba(11,34,77,0.02)] transition-all duration-150";

  return (
    <div className="bg-white dark:bg-background antialiased">
      {/* ABOUT US HERO VISUAL PARITY — WHITE + PALE-BLUE AMBIENT WASH + DOT GRID */}
      <section className="relative overflow-hidden pt-7 pb-[84px] sm:pt-10 sm:pb-12 lg:py-12 min-h-[calc(100vh-340px)] bg-gradient-to-b from-[#FFFFFF] via-[#F9FBFE] via-65% to-[#FFFFFF] dark:from-[#070C18] dark:to-background flex items-center justify-center">
        {/* Subtle Pale-Blue Ambient Wash Matching About Us Hero */}
        <div
          aria-hidden="true"
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse 54% 56% at 50% 50%, rgba(219, 234, 254, 0.32) 0%, rgba(239, 246, 255, 0.13) 46%, transparent 72%)",
          }}
        />

        {/* Restrained Low-Opacity Dot Grid Texture Matching About Us Hero */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(#0B1F4B0a_1.2px,transparent_1.2px)] dark:bg-[radial-gradient(#ffffff09_1.2px,transparent_1.2px)] [background-size:24px_24px] pointer-events-none [mask-image:radial-gradient(ellipse_78%_68%_at_50%_48%,#000_34%,transparent_92%)] opacity-50"
        />

        <div className="w-full md:container mx-auto px-4 md:px-6 relative z-10 flex justify-center">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            onAnimationComplete={syncFloatingWidgetClearance}
            className="w-full max-w-[540px] sm:max-w-[568px] mx-auto relative"
          >
            {/* Subtle Focused Blue Illumination Matching About Us Hero Visual */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-6 sm:-inset-8 rounded-full blur-2xl opacity-50"
              style={{
                background:
                  "radial-gradient(circle at 50% 50%, rgba(37, 99, 235, 0.09) 0%, rgba(96, 165, 250, 0.04) 45%, transparent 70%)",
              }}
            />

            <div
              ref={cardRef}
              data-contact-card
              className="relative rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/85 dark:border-slate-800/90 shadow-[0_1px_3px_rgba(11,34,77,0.04),0_16px_38px_-14px_rgba(11,34,77,0.08)] overflow-hidden"
            >
              {/* Form Header */}
              <div className="px-5 sm:px-7 py-5 sm:py-6 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800/80 text-left">
                {/* Tiny Yellow/Gold & Navy Accent Inspired by IDL Logo */}
                <div className="inline-flex items-center gap-1.5 mb-2" aria-hidden="true">
                  <span className="w-[7px] h-[7px] rounded-[2px] bg-[#F5A600] shrink-0" />
                  <span className="w-4 h-[2px] rounded-full bg-[#0B1F4B]/20 dark:bg-slate-600" />
                </div>
                <h1 className="text-[22px] sm:text-[26px] font-extrabold tracking-[-0.02em] text-[#0B1F4B] dark:text-white leading-tight">
                  Connect with IDL
                </h1>
                <p className="mt-2 text-[14px] leading-[22px] font-medium tracking-normal text-[#475E82] dark:text-slate-400 [text-wrap:balance]">
                  Our team is here to help you connect with IDL Education.
                </p>
                <div
                  data-contact-purposes
                  className="mt-2 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-[12px] leading-[18px] font-medium text-[#5A6D8C] dark:text-slate-400"
                >
                  {CONTACT_PURPOSES.map((purpose) => (
                    <span key={purpose} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span
                        className="w-[4px] h-[4px] rounded-full bg-slate-400/85 dark:bg-slate-500 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="leading-none">{purpose}</span>
                    </span>
                  ))}
                </div>
              </div>

              {/* Form Body */}
              <Form {...form}>
                <form
                  onSubmit={form.handleSubmit(onSubmit)}
                  className="px-5 sm:px-7 pt-5 pb-5 space-y-3.5 text-left"
                  autoComplete="off"
                >
                  {/* Row 1: Full Name & Phone Number */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem className="space-y-0 text-left">
                          <FormLabel className="sr-only">Full Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Full Name *"
                              {...field}
                              value={field.value}
                              onChange={(e) => field.onChange(toTitleCase(e.target.value))}
                              className={`${refinedFieldClass} capitalize placeholder:normal-case`}
                            />
                          </FormControl>
                          <FormMessage className="text-[11.5px] font-medium text-rose-500 pt-1" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="phone"
                      render={({ field }) => (
                        <FormItem className="space-y-0 text-left">
                          <FormLabel className="sr-only">Phone Number</FormLabel>
                          <FormControl>
                            <div className="relative h-[42px] w-full flex items-center">
                              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 pr-2.5 border-r border-slate-200 dark:border-slate-700 text-[13px] sm:text-[13.5px] font-semibold text-[#0B1F4B]/75 dark:text-slate-300 leading-none select-none pointer-events-none z-10">
                                +91
                              </span>
                              <Input
                                type="tel"
                                maxLength={10}
                                placeholder="Phone Number *"
                                {...field}
                                onChange={(e) =>
                                  field.onChange(e.target.value.replace(/\D/g, ""))
                                }
                                className={`${refinedFieldClass} pl-[54px]`}
                              />
                            </div>
                          </FormControl>
                          <FormMessage className="text-[11.5px] font-medium text-rose-500 pt-1" />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Row 2: Email Address & Enquiry Type */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem className="space-y-0 text-left">
                          <FormLabel className="sr-only">Email Address</FormLabel>
                          <FormControl>
                            <Input
                              type="email"
                              placeholder="Email Address *"
                              {...field}
                              className={refinedFieldClass}
                            />
                          </FormControl>
                          <FormMessage className="text-[11.5px] font-medium text-rose-500 pt-1" />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="enquiryType"
                      render={({ field }) => (
                        <FormItem className="space-y-0 text-left">
                          <FormLabel className="sr-only">Enquiry Type</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger className="h-[42px] w-full rounded-[10px] border border-slate-200/90 dark:border-slate-700/85 bg-[#F8FAFC]/80 dark:bg-slate-800/60 hover:bg-[#F8FAFC] hover:border-slate-300 dark:hover:border-slate-600 px-3.5 text-[13.5px] sm:text-[14px] font-medium text-[#0B1F4B] dark:text-slate-100 data-[placeholder]:text-[#7A8CA8] dark:data-[placeholder]:text-slate-400 data-[placeholder]:font-normal focus:outline-none focus:border-[#155EEF] focus:ring-[3px] focus:ring-[#155EEF]/[0.10] data-[state=open]:bg-white dark:data-[state=open]:bg-slate-900 data-[state=open]:border-[#155EEF] data-[state=open]:ring-[3px] data-[state=open]:ring-[#155EEF]/[0.10] shadow-[inset_0_1px_2px_rgba(11,34,77,0.02)] transition-all duration-150 [&>svg]:w-4 [&>svg]:h-4 [&>svg]:text-[#64748B] [&>svg]:opacity-85 [&>svg]:transition-transform [&>svg]:duration-200 data-[state=open]:[&>svg]:rotate-180 data-[state=open]:[&>svg]:text-[#155EEF]">
                                <SelectValue placeholder="Enquiry Type *" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent className="rounded-xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 shadow-[0_12px_32px_-8px_rgba(11,34,77,0.16),0_2px_6px_rgba(11,34,77,0.05)]">
                              {ENQUIRY_TYPES.map((type) => (
                                <SelectItem
                                  key={type}
                                  value={type}
                                  className="rounded-lg cursor-pointer py-2 text-[13px] font-medium text-[#0B1F4B] dark:text-slate-100 focus:bg-[#EEF4FF] focus:text-[#155EEF] data-[state=checked]:text-[#155EEF] transition-colors"
                                >
                                  {type}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage className="text-[11.5px] font-medium text-rose-500 pt-1" />
                        </FormItem>
                      )}
                    />
                  </div>

                  {/* Row 3: Company / Organisation (Optional) */}
                  <FormField
                    control={form.control}
                    name="company"
                    render={({ field }) => (
                      <FormItem className="space-y-0 text-left">
                        <FormLabel className="sr-only">Company / Organisation (Optional)</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Company / Organisation (Optional)"
                            {...field}
                            value={field.value}
                            onChange={(e) => field.onChange(toTitleCase(e.target.value))}
                            className={refinedFieldClass}
                          />
                        </FormControl>
                        <FormMessage className="text-[11.5px] font-medium text-rose-500 pt-1" />
                      </FormItem>
                    )}
                  />

                  {/* Row 4: Your Message */}
                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem className="space-y-0 text-left">
                        <FormLabel className="sr-only">Your Message</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Your Message *"
                            rows={3}
                            {...field}
                            value={field.value}
                            onChange={(e) => field.onChange(toSentenceCase(e.target.value))}
                            className="min-h-[80px] w-full rounded-[10px] border border-slate-200/90 dark:border-slate-700/85 bg-[#F8FAFC]/80 dark:bg-slate-800/60 hover:bg-[#F8FAFC] hover:border-slate-300 dark:hover:border-slate-600 px-3.5 py-2.5 text-[13.5px] sm:text-[14px] font-medium text-[#0B1F4B] dark:text-slate-100 placeholder:text-[#7A8CA8] dark:placeholder:text-slate-400 placeholder:font-normal focus:bg-white dark:focus:bg-slate-900 focus:border-[#155EEF] focus:ring-[3px] focus:ring-[#155EEF]/[0.10] focus-visible:outline-none focus-visible:bg-white dark:focus-visible:bg-slate-900 focus-visible:ring-[3px] focus-visible:ring-[#155EEF]/[0.10] focus-visible:ring-offset-0 shadow-[inset_0_1px_2px_rgba(11,34,77,0.02)] resize-none leading-relaxed transition-all duration-150"
                          />
                        </FormControl>
                        <FormMessage className="text-[11.5px] font-medium text-rose-500 pt-1" />
                      </FormItem>
                    )}
                  />

                  {/* IDL Navy CTA Button */}
                  <div className="pt-1.5">
                    <Button
                      type="submit"
                      disabled={form.formState.isSubmitting}
                      className="group w-full h-11 sm:h-[45px] rounded-[10px] font-bold text-xs tracking-[0.09em] bg-[#0B1F4B] hover:bg-[#122D68] active:scale-[0.995] text-white border border-[#0B1F4B] shadow-[0_2px_8px_rgba(11,34,77,0.16)] hover:shadow-[0_6px_16px_rgba(11,34,77,0.22)] transition-all duration-200 cursor-pointer touch-manipulation flex items-center justify-center gap-2 uppercase"
                    >
                      {form.formState.isSubmitting ? (
                        <span className="inline-flex items-center gap-2">
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          SENDING...
                        </span>
                      ) : (
                        <>
                          <span>SEND BUSINESS ENQUIRY</span>
                          <ArrowRight className="w-4 h-4 text-white/90 group-hover:translate-x-0.5 transition-transform duration-200 shrink-0" />
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </Form>

              {/* Privacy Reassurance Footer */}
              <div className="px-5 sm:px-7 py-3.5 bg-[#F9FBFE]/90 dark:bg-slate-900/75 border-t border-slate-100 dark:border-slate-800/80">
                <div
                  data-contact-privacy
                  className="flex items-start sm:items-center justify-center gap-1.5 text-left sm:text-center"
                >
                  <Lock
                    className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0 mt-[2px] sm:mt-0"
                    aria-hidden="true"
                  />
                  <p className="text-[11px] tracking-[-0.005em] font-medium text-[#526789] dark:text-slate-400 leading-relaxed sm:whitespace-nowrap">
                    We respect your privacy. Your information will only be used to respond to your enquiry.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
