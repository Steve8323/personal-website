import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";

export const metadata: Metadata = {
  title: "Contact · Steve Hou",
  description: "Contact Steve Hou.",
};

export default function ContactPage() {
  return (
    <div className="site-container page-reveal">
      <div className="max-w-xl">
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
          Contact
        </h1>
        <p className="mt-2 text-sm leading-6 text-[var(--ink2)]">
          Leave how to reach you back and your message.
        </p>

        <div className="mt-8">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
