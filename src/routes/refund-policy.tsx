import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";
import { refundPolicy } from "@/lib/legal-content";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/refund-policy")({
  head: () =>
    pageMeta({
      title: "Donation Refund Policy: Orvella Cares",
      description: "How donation refunds work at Orvella Cares, including monthly donations and payment errors.",
      path: "/refund-policy",
    }),
  component: () => <LegalPage doc={refundPolicy} />,
});