export type LegalSection = { heading: string; paragraphs: string[] };

export type LegalDoc = {
  title: string;
  effective: string;
  intro: string;
  sections: LegalSection[];
};

export const privacyPolicy: LegalDoc = {
  title: "Privacy Policy",
  effective: "Effective 1 January 2026",
  intro:
    "Orvella Cares respects your privacy. This policy explains what we collect, why we collect it and how we keep it safe.",
  sections: [
    {
      heading: "What we collect",
      paragraphs: [
        "When you donate we collect your name, email address, chosen cause, amount and payment details (transaction hash for crypto, gift card details or card payment reference). When you contact us or subscribe to updates we collect your name, email and message.",
        "When you visit the site we record page views with your country and a hashed version of your IP address, so we can see how the site is used without storing raw IP addresses.",
      ],
    },
    {
      heading: "How we use it",
      paragraphs: [
        "We use your information to process donations, send receipts and confirmations, reply to messages, send the updates you asked for, and publish aggregate impact numbers. We never sell or rent your email address to anyone.",
      ],
    },
    {
      heading: "Who sees it",
      paragraphs: [
        "Only our small team and service providers who help us run the site (hosting, database and email delivery) have access, and only as needed. Public pages never show donor emails or payment details.",
      ],
    },
    {
      heading: "Your choices",
      paragraphs: [
        "You can unsubscribe from updates at any time with the link at the top of every email. To access, correct or delete your data, email hello@orvellacares.org and we will respond within a reasonable time.",
      ],
    },
    {
      heading: "Contact",
      paragraphs: ["Questions about this policy? Email hello@orvellacares.org."],
    },
  ],
};

export const terms: LegalDoc = {
  title: "Terms of Use",
  effective: "Effective 1 January 2026",
  intro:
    "By using orvellacares.org you agree to these terms. If you do not agree, please do not use the site.",
  sections: [
    {
      heading: "About us",
      paragraphs: [
        "Orvella Cares is a nonprofit organization registered at General Delivery, Washington, DC 20001, USA.",
      ],
    },
    {
      heading: "Donations",
      paragraphs: [
        "All donations are voluntary. Donations are applied to the cause you select unless we notify you otherwise. Due to the nature of charitable giving, donations are generally non-refundable except as described in our Refund Policy.",
      ],
    },
    {
      heading: "Content",
      paragraphs: [
        "The stories and photos on this site are shared with written consent. You may share our public pages for non-commercial purposes. Do not reuse photos or stories in ways that misrepresent the people in them.",
      ],
    },
    {
      heading: "Accounts and access",
      paragraphs: [
        "Our mailbox and admin pages are for authorized staff only. Attempting to access them without permission is prohibited.",
      ],
    },
    {
      heading: "Governing law",
      paragraphs: [
        "These terms are governed by the laws applicable in Washington, DC, USA. Questions? Email hello@orvellacares.org.",
      ],
    },
  ],
};

export const refundPolicy: LegalDoc = {
  title: "Donation Refund Policy",
  effective: "Effective 1 January 2026",
  intro:
    "We want every gift to be an informed one. If something went wrong with your donation, here is how refunds work.",
  sections: [
    {
      heading: "When we can refund",
      paragraphs: [
        "If you donated by mistake, were charged twice, or believe a payment error occurred, email hello@orvellacares.org within 30 days of the donation with your name, cause and transaction reference.",
      ],
    },
    {
      heading: "When we cannot refund",
      paragraphs: [
        "Once funds have been spent on a cause (for example school fees paid to a school or a food parcel delivered), we may not be able to return that gift. We will always tell you exactly where the money went and, where possible, redirect your gift to another cause.",
      ],
    },
    {
      heading: "How refunds are processed",
      paragraphs: [
        "Approved refunds are returned to the original payment method. Crypto refunds are sent to the wallet that made the original transfer. Processing normally takes 5–10 business days.",
      ],
    },
    {
      heading: "Monthly donations",
      paragraphs: [
        "You can cancel a monthly donation at any time by emailing hello@orvellacares.org. Cancellation stops future payments; past payments follow the rules above.",
      ],
    },
    {
      heading: "Contact",
      paragraphs: ["To request a refund or ask a question, email hello@orvellacares.org."],
    },
  ],
};
