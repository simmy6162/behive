"use client";

import React from "react";
import ContactForm from "@/features/contact/ContactForm";

export default function ContactPage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="space-y-2 mb-8 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight">Contact the Hive</h1>
        <p className="text-sm text-muted-foreground max-w-lg mx-auto">
          Have an inquiry, want to suggest an event, or apply for active membership? Select the category below and submit.
        </p>
      </div>
      <ContactForm />
    </div>
  );
}
