import { useState, type FormEvent } from "react";
import { Loader2 } from "lucide-react";
import { subscribeNewsletter } from "@/lib/newsletter.functions";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || state === "saving") return;
    setState("saving");
    try {
      await subscribeNewsletter({ data: { email: email.trim() } });
      setState("done");
      setEmail("");
    } catch {
      setState("error");
    }
  };

  if (state === "done") {
    return (
      <p className="font-semibold text-primary">
        Thank you! You are on the update list. Watch your inbox for the next photo proof of what
        your gift did.
      </p>
    );
  }

  return (
    <form onSubmit={(e) => void submit(e)} className="w-full">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="Your email address"
          aria-label="Email address"
          className="w-full flex-1 rounded-full border border-input bg-background px-5 py-3 text-foreground outline-none transition focus:border-primary"
        />
        <button
          type="submit"
          disabled={state === "saving"}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep disabled:opacity-60"
        >
          {state === "saving" && <Loader2 className="h-4 w-4 animate-spin" />}
          Join the update list
        </button>
      </div>
      {state === "error" && (
        <p className="mt-2 text-sm font-semibold text-destructive">
          Something went wrong. Please try again.
        </p>
      )}
    </form>
  );
}