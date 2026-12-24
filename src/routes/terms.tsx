import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/LegalPage";
import { terms } from "@/lib/legal-content";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/terms")({
  head: () =>
    pageMeta({
      title: "Terms of Use: Orvella Cares",
      description: "The terms for using orvellacares.org and making donations to Orvella Cares.",
      path: "/terms",
    }),
  component: () => <LegalPage doc={terms} />,
});