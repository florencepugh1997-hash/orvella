import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";
import { privacyPolicy } from "@/lib/legal-content";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/privacy-policy")({
  head: () =>
    pageMeta({
      title: "Privacy Policy: Orvella Cares",
      description: "How Orvella Cares collects, uses and protects your personal information.",
      path: "/privacy-policy",
    }),
  component: () => <LegalPage doc={privacyPolicy} />,
});