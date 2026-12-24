import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Earth, HandHeart, Heart, Loader2, Mail, Play, ShieldCheck, Sparkles, Users } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { causes, gallery } from "@/lib/causes";
import {
  appealVideo,
  faqs as siteFaqs,
  impactStats,
  recentSupporters,
  tenDollarTimeline,
} from "@/lib/site-content";
import { CONTACT_INBOX, submitContact } from "@/lib/contact.functions";
import { subscribeNewsletter } from "@/lib/newsletter.functions";

export function ImpactStats() {
  const items = [
    { icon: HandHeart, value: impactStats.raisedThisYear, label: impactStats.raisedLabel },
    { icon: Users, value: impactStats.donorsThisYear, label: impactStats.donorsLabel },
    { icon: Sparkles, value: impactStats.causesSupported, label: impactStats.causesLabel },
    { icon: ShieldCheck, value: impactStats.percentToCause, label: impactStats.percentLabel },
  ];
  return (
    <div className="mt-10 grid grid-cols-2 gap-8 md:grid-cols-4">
      {items.map(({ icon: Icon, value, label }) => (
        <div key={label} className="border-t-2 border-primary pt-4">
          <Icon className="h-5 w-5 text-primary" />
          <div className="mt-2 font-display text-2xl font-bold text-foreground md:text-3xl">{value}</div>
          <div className="mt-1 text-sm text-muted-foreground">{label}</div>
        </div>
      ))}
    </div>
  );
}

const steps = [
  ["Choose a cause", "Pick the cause you want to stand behind. Every one has a real team, a real budget and people who are waiting."],
  ["Give what you can", "Ten dollars or a hundred, crypto or card. The amount does not change the work, only the speed of it."],
  ["See the impact", "We follow up with reports, photos and numbers, and the newsletter carries the updates if you are subscribed."],
];

export function HowItWorks() {
  return (
    <section className="border-y border-border bg-card py-24">
      <div className="mx-auto max-w-5xl px-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">How it works</p>
        <h2 className="mt-3 font-display text-3xl font-bold text-foreground">How your gift works</h2>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {steps.map(([t, d], i) => (
            <div key={t} className="rounded-2xl border border-border p-8">
              <div className="font-display text-3xl font-bold text-primary">{String(i + 1).padStart(2, "0")}</div>
              <h3 className="mt-4 font-display text-xl font-bold text-foreground">{t}</h3>
              <p className="mt-2 text-muted-foreground">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const quotes = [
  ["“Orvella Cares paid my daughter's school fees. She's now top of her class.”", "Mary, mother of two"],
  ["“During my chemo, their volunteers kept me company. I never felt alone.”", "Joseph, cancer survivor"],
  ["“Our village finally has clean water. The children are healthier than ever.”", "Ama, community leader"],
];

export function Testimonials() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">In their words</p>
        <h2 className="mt-3 font-display text-3xl font-bold text-foreground">What people say</h2>
        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {quotes.map(([q, a]) => (
            <figure key={a} className="border-l-2 border-primary pl-6">
              <blockquote className="font-display text-base leading-relaxed text-foreground">{q}</blockquote>
              <figcaption className="mt-4 text-sm font-semibold text-muted-foreground">{a}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section id="faq" className="pb-24">
      <div className="mx-auto max-w-3xl px-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Questions</p>
        <h2 className="mt-3 font-display text-3xl font-bold text-foreground">Common questions</h2>
        <div className="mt-10 space-y-3">
          {siteFaqs.map(({ q, a }) => (
            <details key={q} className="group rounded-lg bg-card p-6 shadow-sm ring-1 ring-border">
              <summary className="cursor-pointer list-none font-semibold text-foreground">{q}</summary>
              <p className="mt-3 text-muted-foreground">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

const stories = [
  {
    causeId: "education",
    image: "/bagsfullofhope.JPG",
    tag: "Education",
    title: "School bags full of hope",
    text: "Term started on a Monday. By Friday, every child on our list had a uniform, a bag and fees paid straight to the school.",
    fullText: [
      "The list had been growing for months. Forty-one children between six and fourteen, most of them in their second or third year of school, some out for a term because the fees had not been paid. Our coordinator, a teacher named Grace who knows every family in the area by name, told us the pattern by heart: the children who miss fees fall behind, and the children who fall behind are the ones who disappear.",
      "So we did the unglamorous work. We met the families at the community hall on a Saturday, measured children for uniforms, packed bags with exercise books, pencils, a ruler and one new notebook each, and paid the fees directly to the school office, receipt in hand. No cash passed through anyone's pocket but the accountants'.",
      "By the end of the first term, attendance was up, two children who had dropped out had come back, and Grace sent us a photo of a girl showing her new bag to her little brother. That photo is on our wall now. It is the whole job description in one picture.",
    ],
  },
  {
    causeId: "clean-water",
    image: "/wellthatchangd.JPG",
    tag: "Clean Water",
    title: "The well that changed everything",
    text: "The village walked three hours a day for water it could not safely drink. Now the pump stands in the middle of the village and the walk is gone.",
    fullText: [
      "Water in this village meant a trip at dawn to a low point by the river, where the water pooled after the dry season and children's fever was a familiar story. The walk took up to three hours on a bad day, and school often lost its youngest students to bucket duty. We visited twice before proposing the borehole, because the last thing a community needs is a pump nobody can fix.",
      "So the drilling came with a plan: a committee of six, three women and three men, elected by the village, trained on repairs and given a small maintenance fund. The drillers found good water at thirty-eight metres. The pump went up in three days, and the committee's first act was to set opening hours so the queue would move quickly.",
      "Six months on, the pump runs, the fever cases at the clinic downstream have dropped, and the committee has already fixed a broken handle itself without waiting for anyone from outside. That is the outcome we aim for: a piece of infrastructure that outlives the photograph.",
    ],
  },
  {
    causeId: "mothers-babies",
    image: "/safestart.JPG",
    tag: "Mothers & Newborns",
    title: "A safe start for little ones",
    text: "Sixteen young mothers, checkups, delivery kits and a group of women who have been exactly where they are. Fear gives way to a plan.",
    fullText: [
      "Most of the sixteen mothers in our current group are first-timers, and almost none of them have family nearby. One came to the clinic the day her waters broke and walked home, because she had no money for transport and no one to call. That story, with variations, is why this cause exists.",
      "The programme is practical: antenatal visits so problems are caught early, a delivery kit packed before the due date, and a bundle for the baby, blankets, soap, clothes and a warm sleeping place. After the birth the mothers meet weekly in a peer group, where the experienced ones answer the questions no pamphlet thinks to ask.",
      "The change is not dramatic and it is real. Mothers sleep a little better. Babies are weighed at the clinic and they gain. One of our graduates, a mother of eight months now, runs the morning session for the new group. She does it for a small stipend and a bus fare, and she is better at it than any of us.",
    ],
  },
];

export function ImpactStories() {
  const [open, setOpen] = useState<number | null>(null);
  const story = open !== null ? stories[open] : undefined;
  const storyCause = story ? causes.find((c) => c.id === story.causeId) : undefined;

  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Impact stories</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-foreground">From the field, told straight</h2>
          <p className="mt-4 text-muted-foreground">
            Three stories from the field, told straight. Click any card to read the whole thing.
          </p>
        </div>
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {stories.map((s, i) => {
            const cause = causes.find((c) => c.id === s.causeId);
            if (!cause) return null;
            return (
              <button
                type="button"
                key={s.title}
                onClick={() => setOpen(i)}
                className="group flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-card text-left shadow-sm ring-1 ring-border transition hover:shadow-md"
              >
                <img src={s.image} alt={cause.title} loading="lazy"
                  className="aspect-[16/10] w-full object-cover" />
                <div className="flex flex-1 flex-col p-6">
                  <span className="self-start text-[11px] font-bold uppercase tracking-[0.15em] text-primary">{s.tag}</span>
                  <h3 className="mt-3 font-display text-xl font-bold text-foreground">{s.title}</h3>
                  <p className="mt-2 flex-1 text-muted-foreground">{s.text}</p>
                  <span className="mt-5 inline-flex items-center gap-2 font-semibold text-primary transition group-hover:text-primary-deep">
                    <Heart className="h-4 w-4" /> Read the full story
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
      <Dialog open={open !== null} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-w-2xl overflow-hidden rounded-2xl border-none bg-card p-0">
          {story && storyCause && (
            <div className="max-h-[85vh] overflow-y-auto">
              <img src={story.image} alt={storyCause.title} className="aspect-[16/8] w-full object-cover" />
              <div className="p-8">
                <span className="inline-block text-[11px] font-bold uppercase tracking-[0.15em] text-primary">{story.tag}</span>
                <DialogTitle className="mt-3 font-display text-xl font-bold text-foreground">{story.title}</DialogTitle>
                {story.fullText.map((p, i) => (
                  <p key={i} className="mt-4 leading-relaxed text-muted-foreground">{p}</p>
                ))}
                <Link to="/donate" search={{ cause: story.causeId }}
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep">
                  <Heart className="h-4 w-4" /> Support this cause
                </Link>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

export function ContactSection() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === "saving") return;
    setState("saving");
    try {
      await submitContact({
        data: { name: name.trim(), email: email.trim(), message: message.trim() },
      });
      setState("done");
      setName("");
      setEmail("");
      setMessage("");
    } catch {
      setState("error");
    }
  };

  return (
    <section id="contact" className="pb-24">
      <div className="mx-auto max-w-3xl px-6">
        <div className="rounded-2xl border border-border bg-card p-10 md:p-14">
          <h2 className="font-display text-2xl font-bold text-foreground">
            Contact us
          </h2>
          <p className="mt-3 max-w-md text-muted-foreground">
            Questions about a cause, a donation or a partnership? Write to us and a human will
            answer. You can also email{" "}
            <a href={`mailto:${CONTACT_INBOX}`} className="font-semibold text-primary">
              {CONTACT_INBOX}
            </a>{" "}
            directly.
          </p>
          {state === "done" ? (
            <p className="mt-6 text-center font-semibold text-primary">
              Thanks! Your message is with the team.
            </p>
          ) : (
            <form onSubmit={(e) => void submit(e)} className="mt-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold">
                  Your name
                  <input
                    required
                    maxLength={80}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3"
                  />
                </label>
                <label className="block text-sm font-semibold">
                  Your email
                  <input
                    required
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3"
                  />
                </label>
              </div>
              <label className="block text-sm font-semibold">
                Message
                <textarea
                  required
                  maxLength={2000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="mt-2 w-full rounded-2xl border border-input bg-background px-4 py-3"
                />
              </label>
              {state === "error" && (
                <p className="text-sm font-semibold text-destructive">
                  Something went wrong. Please try again.
                </p>
              )}
              <button
                type="submit"
                disabled={state === "saving"}
                className="w-full rounded-full bg-primary py-4 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary-deep disabled:opacity-60"
              >
                {state === "saving" ? "Sending…" : "Send message"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

const regions = [
  {
    name: "Africa",
    image: "/don1.JPG",
    imageAlt: "A moment from our field work in Africa",
    countries: ["Ghana", "Kenya", "Nigeria", "Uganda"],
    text: "Our oldest partnerships. From community centres in Accra to borehole committees in rural Kenya, our African partners run most of the day-to-day work, and our volunteers train alongside them.",
  },
  {
    name: "Asia",
    image: "/cleanwater.JPG",
    imageAlt: "A clean water point serving a coastal community in Asia",
    countries: ["Philippines", "Indonesia", "Vietnam", "Cambodia"],
    text: "Storm and flood response plus year-round support for families in coastal and island communities, where one bad season can undo a year of progress.",
  },
  {
    name: "India",
    image: "/education.JPG",
    imageAlt: "Children in a classroom in India",
    countries: ["Bihar", "Uttar Pradesh", "West Bengal", "Tamil Nadu"],
    text: "Our largest education programme. School fees, uniforms and classroom supplies across four states, paid straight to the schools so nothing slips through.",
  },
];

const MARIE_GOAL = 580_000;
const MARIE_RAISED = 385_680;

export function FeaturedCampaign() {
  const pct = Math.round((MARIE_RAISED / MARIE_GOAL) * 1000) / 10;
  const remaining = MARIE_GOAL - MARIE_RAISED;
  return (
    <section className="relative overflow-hidden bg-secondary py-24">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
        <div>
          <img
            src="/accident.JPG"
            alt="Marie Stevens"
            loading="lazy"
            className="aspect-[4/5] w-full rounded-2xl object-cover shadow-sm ring-1 ring-border"
          />
        </div>
        <div>
          <span className="inline-block text-[11px] font-bold uppercase tracking-[0.15em] text-primary">
            Featured campaign
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold leading-tight text-foreground">
            Marie Stevens is still fighting
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            A car crash took Marie Stevens off the road and most of what she remembered. It left her with a severe traumatic brain injury, and the weeks since have been surgery, a long stay in intensive care, and a rehab ward she is slowly, stubbornly winning. Her family counts the small victories now: a sentence finished on her own, a hand that grips back, an hour awake and present.
          </p>
          <p className="mt-4 text-muted-foreground">
            The hospital bills were one thing. The years after are another: round-the-clock care, a neurosurgeon's follow-ups, speech and physio therapy several times a week, and a home adapted so she can live in it with dignity. Her friends and family have set a goal of $580,000 to cover all of it, because care like this does not fit into a single invoice or a single month.
          </p>
          <div className="mt-8">
            <div className="flex items-end justify-between text-sm font-semibold">
              <span className="text-primary">${MARIE_RAISED.toLocaleString()} raised</span>
              <span className="text-muted-foreground">Goal: ${MARIE_GOAL.toLocaleString()}</span>
            </div>
            <div
              className="mt-2 h-4 overflow-hidden rounded-full bg-card ring-1 ring-border"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Marie Stevens campaign progress"
            >
              <div className="h-full rounded-full bg-primary transition-all duration-700" style={{ width: `${pct}%` }} />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {pct}% funded. ${remaining.toLocaleString()} to go, and the care team is waiting on it.
            </p>
          </div>
          <Link
            to="/donate"
            search={{ cause: "marie-stevens" }}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground shadow-lg shadow-primary/25 transition hover:bg-primary-deep"
          >
            <Heart className="h-4 w-4" /> Help Marie reach her goal
          </Link>
        </div>
      </div>
    </section>
  );
}

export function CommunityImpact() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Where we work</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-foreground">About Community Impact</h2>
          <p className="mt-4 text-muted-foreground">
            One organisation, three regions, and the countries where our partners and volunteers work every day.
          </p>
        </div>
        <div className="mt-14 grid gap-8 md:grid-cols-3">
          {regions.map((r) => (
            <article key={r.name} className="group flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border transition hover:shadow-md">
              <img
                src={r.image}
                alt={r.imageAlt}
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-8">
                <div className="flex items-center gap-3">
                  <Earth className="h-7 w-7 text-primary" />
                  <h3 className="font-display text-xl font-bold text-foreground">{r.name}</h3>
                </div>
                <p className="mt-3 text-xs font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                  {r.countries.join(" · ")}
                </p>
                <p className="mt-4 text-muted-foreground">{r.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CommunityGallery() {
  const positions = [
    "left-0 top-0 w-52 -rotate-6",
    "right-2 top-6 w-48 rotate-6",
    "left-10 top-44 w-56 rotate-2",
    "right-6 top-48 w-52 -rotate-3",
    "left-0 bottom-10 w-44 rotate-3",
    "left-40 bottom-0 w-52 -rotate-6",
    "right-0 bottom-6 w-48 rotate-2",
    "right-20 top-24 w-40 -rotate-12",
  ];
  return (
    <section className="relative overflow-hidden bg-primary-deep py-24 text-primary-foreground">
      <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 md:grid-cols-2">
        <div>
          <h2 className="font-display text-3xl font-bold">Every picture is a person</h2>
          <p className="mt-5 leading-relaxed opacity-80">
            These photos come from the villages, clinics and community halls where the work happens. Nobody staged them. The families agreed to be photographed and to have their stories told, and the permission slips are in a folder at the office, which is as much paperwork as charity ever gets.
          </p>
          <p className="mt-4 leading-relaxed opacity-80">
            When you give here, you are giving to the people in these pictures, and next month you will see what their gift did. That is the loop we keep coming back to: picture, proof, repeat.
          </p>
          <Link to="/donate" search={{}}
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-semibold text-primary-foreground shadow-lg transition hover:bg-primary-deep">
            <Heart className="h-4 w-4" /> Give hope today
          </Link>
        </div>
        <div className="relative mx-auto h-[520px] w-full max-w-lg">
          {gallery.slice(0, positions.length).map((img, i) => (
            <img
              key={img.src}
              src={img.src}
              alt={img.alt}
              loading="lazy"
              className={`absolute aspect-[4/3] rounded-lg object-cover shadow-xl ring-2 ring-primary-foreground/30 ${positions[i]}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

const updates = [
  {
    date: "Dec 2026",
    title: "Winter relief parcels go out this week",
    text: "Four hundred food parcels are being packed for families who would otherwise struggle through the coldest weeks of the year.",
    fullText: [
      "The cold here is not the kind you dress for. It finds the thin walls, the single blanket and the child who has outgrown their coat. This month our hunger relief fund is sending out four hundred parcels, each with rice, beans, oil, porridge flour, soap and a pack of heat pads for the elders.",
      "Packing happens at the community hall on Thursdays, mostly by volunteers who treat it like an assembly line and a social hour at the same time. Distribution starts Monday and prioritises homes with babies, elders and anyone on medication, because those are the households where a missing meal turns into a missing dose.",
      "If you want to follow along, the newsletter will carry photos from the packing table and from the first distribution day.",
    ],
  },
  {
    date: "Nov 2026",
    title: "The pump that fixes itself",
    text: "Six months after the drilling, the village water committee has already repaired the pump alone, without a single outside visit.",
    fullText: [
      "When we drill a borehole we try to leave behind something that does not need us. That is why every project comes with an elected committee, a training day and a small fund for spare parts. The theory is simple: a pump with owners gets maintained, a pump with donors gets abandoned.",
      "The latest committee proved the theory in its first month, when a handle cracked and a teenager from the village fetched a welder from town. Six months in, the pump runs, the queue is orderly and the committee has kept a logbook, which is the detail that makes us happiest.",
      "Logbooks are boring and they are the difference between water for a season and water for a generation.",
    ],
  },
  {
    date: "Oct 2026",
    title: "Weekly visits begin for elders living alone",
    text: "Volunteers now visit fourteen elders every week with groceries, medicine and, mostly, conversation.",
    fullText: [
      "The elderly care list started as a phone call from a retired teacher who had not left his house in a month. He was not sick, exactly. He had simply run out of reasons to get up, and his only visitor, a neighbour, had moved away. He is not an exception. He is a pattern we keep finding.",
      "Fourteen elders are now on the weekly round. Volunteers go in pairs with groceries and any medicine the clinic has prescribed, and they stay as long as the conversation needs. Some bring a radio. Some bring news from town. One volunteer brings her daughter, who has decided this is the best hour of her week.",
      "We are looking for three more pairs of hands for the round. If that sounds like your kind of Saturday, the newsletter will tell you how to join.",
    ],
  },
];

export function NewsUpdates() {
  const [open, setOpen] = useState<number | null>(null);
  const update = open !== null ? updates[open] : undefined;

  return (
    <section className="bg-secondary py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Newsroom</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-foreground">Latest updates</h2>
          <p className="mt-4 text-muted-foreground">
            What happened this season, in our own words. Click a card to read the full update.
          </p>
        </div>
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {updates.map((u, i) => (
            <button
              type="button"
              key={u.title}
              onClick={() => setOpen(i)}
              className="cursor-pointer rounded-2xl bg-card p-8 text-left shadow-sm ring-1 ring-border transition hover:shadow-md"
            >
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.15em] text-primary">{u.date}</span>
              <h3 className="mt-4 font-display text-xl font-bold text-foreground">{u.title}</h3>
              <p className="mt-2 text-muted-foreground">{u.text}</p>
              <span className="mt-4 inline-block text-sm font-semibold text-primary">Read full update</span>
            </button>
          ))}
        </div>
      </div>
      <Dialog open={open !== null} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-w-2xl overflow-hidden rounded-2xl border-none bg-card p-0">
          {update && (
            <div className="max-h-[85vh] overflow-y-auto p-8">
              <span className="inline-block text-[11px] font-bold uppercase tracking-[0.15em] text-primary">{update.date}</span>
              <DialogTitle className="mt-3 font-display text-xl font-bold text-foreground">{update.title}</DialogTitle>
              {update.fullText.map((p, i) => (
                <p key={i} className="mt-4 leading-relaxed text-muted-foreground">{p}</p>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "saving" | "done" | "error">("idle");
  const [expanded, setExpanded] = useState(false);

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

  return (
    <section className="pb-24">
      <div className="mx-auto max-w-3xl px-6">
        <div className="rounded-2xl border border-border bg-accent p-10 text-center md:p-14">
          <Mail className="mx-auto h-8 w-8 text-primary" />
          <h2 className="mt-4 font-display text-2xl font-bold text-foreground">
            Get a photo of what your gift did
          </h2>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Join our update list to see the photo proof of your gift. Once a month, one short email.
            No campaigns, no guilt, no daily nudges.
          </p>
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition hover:text-primary-deep"
          >
            {expanded ? "Hide details" : "What will I receive?"}
            <ChevronDown className={`h-4 w-4 transition ${expanded ? "rotate-180" : ""}`} />
          </button>
          {expanded && (
            <div className="mx-auto mt-4 max-w-md space-y-3 text-left text-sm leading-relaxed text-muted-foreground">
              <p>
                What you get is specific: the amount raised for each cause that month, what it bought and where it went. You will hear first when a cause is close to a goal that unlocks something big, like a term of fees or a pump installation, and when we need volunteers for a specific task, like the Thursday parcel packing.
              </p>
              <p>
                We do not sell your address or rent it out, and we do not email you more than once a month unless something urgent comes up. Every email has an unsubscribe link at the top, and if you use it we will not chase you. We would rather your inbox stay quiet than learn to ignore us.
              </p>
            </div>
          )}
          {state === "done" ? (
            <p className="mt-6 font-semibold text-primary">Thank you! You're on the list.</p>
          ) : (
            <form onSubmit={(e) => void submit(e)} className="mx-auto mt-6 flex max-w-md flex-col gap-3 sm:flex-row">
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
                className="w-full flex-1 rounded-full border border-border bg-card px-5 py-3 text-foreground outline-none transition focus:border-primary"
              />
              <button
                type="submit"
                disabled={state === "saving"}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 font-semibold text-primary-foreground transition hover:bg-primary-deep disabled:opacity-60"
              >
                {state === "saving" && <Loader2 className="h-4 w-4 animate-spin" />}
                Subscribe
              </button>
            </form>
          )}
          {state === "error" && (
            <p className="mt-3 text-sm font-semibold text-destructive">Something went wrong. Please try again.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export function RecentSupporters() {
  const items = [...recentSupporters, ...recentSupporters];
  return (
    <section className="border-y border-border bg-card py-10">
      <div className="mx-auto max-w-6xl px-6">
        <p className="text-center text-xs font-bold uppercase tracking-[0.2em] text-primary">
          Recent supporters
        </p>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          Real gifts from people like you, updated as donations confirm.
        </p>
        <div className="relative mt-6 overflow-hidden">
          <div className="ticker-track flex w-max gap-3">
            {items.map((s, i) => (
              <div
                key={`${s.name}-${s.cause}-${i}`}
                className="flex shrink-0 items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm"
              >
                <span className="h-2 w-2 rounded-full bg-primary" />
                <span className="font-semibold text-foreground">{s.name}</span>
                <span className="text-muted-foreground">· {s.place}</span>
                <span className="font-semibold text-primary">{s.amount}</span>
                <span className="text-muted-foreground">to {s.cause}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function AppealVideo() {
  const { title, description, embedUrl, mp4Url } = appealVideo;
  return (
    <section className="border-b border-border bg-secondary py-20">
      <div className="mx-auto max-w-4xl px-6">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Video</p>
        <h2 className="mt-3 font-display text-3xl font-bold text-foreground">{title}</h2>
        <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>
        <div className="mt-8 overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border">
          {embedUrl ? (
            <div className="aspect-video w-full">
              <iframe
                src={embedUrl}
                title={title}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          ) : mp4Url ? (
            <video controls preload="metadata" className="aspect-video w-full bg-black">
              <source src={mp4Url} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          ) : (
            <div className="grid aspect-video w-full place-items-center bg-primary-deep/90 text-center text-primary-foreground">
              <div className="max-w-sm px-6">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-primary">
                  <Play className="h-7 w-7 fill-primary-foreground" />
                </span>
                <p className="mt-4 font-display text-xl font-bold">Our 60-second appeal is coming soon</p>
                <p className="mt-2 text-sm opacity-80">
                  We are editing the film from the field. Check back shortly.
                </p>
              </div>
            </div>
          )}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Captions: every video is captioned, and a transcript is available on request at
          hello@orvellacares.org.
        </p>
      </div>
    </section>
  );
}

export function TenDollarTimeline() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-6xl px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Your impact</p>
          <h2 className="mt-3 font-display text-3xl font-bold text-foreground">
            What your $10 did
          </h2>
          <p className="mt-4 text-muted-foreground">
            Follow a ten-dollar gift from the moment it arrives to the photo proof that comes back to
            you.
          </p>
        </div>
        <ol className="mt-12 grid gap-6 md:grid-cols-4">
          {tenDollarTimeline.map((step, i) => (
            <li
              key={step.step}
              className="flex flex-col overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border"
            >
              <img
                src={step.image}
                alt={step.title}
                loading="lazy"
                width={1472}
                height={1104}
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex flex-1 flex-col p-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-primary">
                  {String(i + 1).padStart(2, "0")} · {step.step}
                </span>
                <h3 className="mt-2 font-display text-lg font-bold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
