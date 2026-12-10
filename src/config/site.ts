// Single source of truth: brand, navigation, pricing and content. Edit here only.
export type Tone = "ok" | "gap" | "warn";
export type Row = { k: string; v: string; tone?: Tone };

export const site = {
  brand: { name: "Resuway", mark: "R", logo: "/brand/logo.svg", logoDark: "/brand/resuway-logo-dark.svg", icon: "/brand/logo_srt.png" }, // Official assets live in public/brand (see public/brand/README.txt)
  nav: [
    { label: "Product", href: "/#features" },
    { label: "How it works", href: "/#how" },
    { label: "Pricing", href: "/pricing" },
    { label: "Resources", href: "/resources" },
    { label: "About", href: "/about" },
  ],
  // CTA intents are resolved to routes in PublicLayout.
  intents: {
    signIn: "Sign in",
    start: "Create your free career profile",
    single: "Prepare a single application",
    plus: "Upgrade to Plus",
  },
};

export const pricing = {
  
  /** Proposed plan limits. Enforced by the backend (HTTP 402 when exceeded); the development adapter mirrors them. */
  limits: { free: { matches: 5, letters: 3, mocks: 2, resumes: 3 }, plus: { matches: null, letters: null, mocks: null, resumes: null } } as Record<string, Record<string, number | null>>,
  annualEnabled: true,
  plans: [
    { id: "free", name: "Free", price: 0, annual: 0, unit: "forever", cta: "Start Free", intent: "start", featured: false,
      blurb: "Everything you need to build your profile and get started.",
      items: ["Create a career profile", "Basic resume tools", "Limited job match analysis", "Basic application tracking"] },
    { id: "single", name: "Single Application", price: 4.99, annual: 4.99, unit: "one-time", cta: "Prepare an Application", intent: "single", featured: false,
      blurb: "One application, fully prepared. No subscription.",
      items: ["Job-specific matching", "Tailored resume and cover letter", "Application preparation workspace"] },
    { id: "plus", name: "Plus", price: 9.99, annual: 119.88 /* 12 x monthly: no discount assumed */, unit: "per month", cta: "Upgrade to Plus", intent: "plus", featured: true,
      blurb: "For an active search across many roles.",
      items: ["Expanded career tools", "More job application preparation", "Advanced matching and tailoring", "Interview preparation", "Career improvement tools"] },
  ],
};

export const problems = [
  ["Rewriting the same resume, again", "Every posting asks for a slightly different story, so you copy, paste and hope you did not break the formatting."],
  ["Not knowing if you actually fit", "You read a job description and guess. Nobody tells you which requirements you meet and which you do not."],
  ["Losing track of applications", "Versions, links and deadlines end up scattered across folders, tabs and notes."],
  ["Preparing for interviews separately", "Practice happens in another tool, disconnected from the role you are actually applying for."],
  ["Not knowing what to improve", "Rejections arrive without direction, so it is unclear which skill is worth learning next."],
];

export const flow = [
  { n: "Career Profile", d: "Your source of truth: skills, education, experience, projects and preferences.", out: "Feeds every other step" },
  { n: "Job Match", d: "A posting is read against your profile. You see what matches, what is missing and why.", out: "Evidence-based fit" },
  { n: "Application Twin", d: "A dedicated workspace for that one role holds the posting, drafts and progress.", out: "One home per application" },
  { n: "Resume & Cover Letter", d: "Drafts are tailored only from facts in your profile, and you edit every line.", out: "Honest, editable documents" },
  { n: "Interview Prep", d: "Technical and behavioural questions are built from the role and your own background.", out: "Practice that fits the job" },
  { n: "Career Improvement", d: "Gaps found across your matches become a practical plan, and new skills flow back to your profile.", out: "A stronger profile next time" },
];

export const features: { id: string; name: string; does: string; why: string; out: string; title: string; rows: Row[] }[] = [
  { id: "memory", name: "Career Memory", title: "Profile (sample data)",
    does: "Capture your skills, education, work, projects and achievements once, in your own words.",
    why: "Most of the work in applying is re-entering the same facts.", out: "A profile you reuse for every application.",
    rows: [{ k: "Skills", v: "Python, SQL, Stakeholder reporting" }, { k: "Project", v: "Inventory dashboard, university capstone" }, { k: "Achievement", v: "Added by you, with your own numbers", tone: "ok" }, { k: "Preference", v: "Analyst roles, hybrid" }] },
  { id: "studio", name: "AI Resume Studio", title: "Resume draft (sample)",
    does: "Builds clean, ATS-readable resumes from your profile and exports them.",
    why: "Formatting mistakes and unreadable layouts can cost you before a human reads a word.", out: "A professional resume in minutes, fully editable.",
    rows: [{ k: "Layout", v: "Single column, standard headings", tone: "ok" }, { k: "Parsing check", v: "Text selectable, no tables or images", tone: "ok" }, { k: "Export", v: "PDF and Word" }] },
  { id: "match", name: "Job Match Intelligence", title: "Match analysis (sample)",
    does: "Compares a job description with your profile and explains the result requirement by requirement.",
    why: "Knowing where you stand lets you decide where to apply and what to emphasise.", out: "A clear view of strengths and gaps.",
    rows: [{ k: "SQL", v: "Required: found in 2 profile entries", tone: "ok" }, { k: "Dashboards", v: "Required: found in your capstone", tone: "ok" }, { k: "Statistics", v: "Preferred: not in your profile", tone: "gap" }] },
  { id: "truth", name: "TruthGuard AI", title: "Tailoring check (sample)",
    does: "Tailors wording using only information you provided, and flags anything it cannot support.",
    why: "Invented claims can end an interview, or a job.", out: "Applications you can defend line by line.",
    rows: [{ k: "Bullet 1", v: "Supported by: capstone project", tone: "ok" }, { k: "Bullet 2", v: "'Led a team of 10' has no source. Confirm or remove.", tone: "warn" }, { k: "Metrics", v: "Only numbers you entered", tone: "ok" }] },
  { id: "twin", name: "Application Twin", title: "Workspace (sample)",
    does: "Gives every application a workspace with the posting, tailored resume, cover letter, prep notes and status.",
    why: "Applications get lost when materials live in different places.", out: "Everything for a role in one place.",
    rows: [{ k: "Job description", v: "Saved", tone: "ok" }, { k: "Tailored resume", v: "v2, edited by you", tone: "ok" }, { k: "Cover letter", v: "Draft" }, { k: "Status", v: "Interview prep" }] },
  { id: "interview", name: "Interview Intelligence", title: "Practice (sample)",
    does: "Generates role-specific technical and behavioural questions and helps you practise your answers.",
    why: "Preparation works best when it targets the actual role and your actual experience.", out: "More confident, better organised answers.",
    rows: [{ k: "Behavioural", v: "Describe a time you handled unclear requirements." }, { k: "Technical", v: "How would you find duplicate records in SQL?" }, { k: "Your story", v: "Linked to: capstone project", tone: "ok" }] },
  { id: "roadmap", name: "Career Gap Roadmap", title: "Roadmap (sample)",
    does: "Turns repeated gaps across your matches into practical next steps.",
    why: "Knowing what to learn next beats guessing.", out: "A focused plan that improves your future matches.",
    rows: [{ k: "Gap seen in 3 roles", v: "Statistics basics", tone: "gap" }, { k: "Next step", v: "Build one small analysis project" }, { k: "Then", v: "Add it to your profile" }] },
];

export const steps = [
  ["Build your profile", "Enter or import what you have done. No technical knowledge needed, and it takes as long as you choose."],
  ["Add a job", "Paste a job description. You see a plain-language match against your profile."],
  ["Prepare the application", "Review a tailored resume and cover letter. Edit anything. Nothing is sent without you."],
  ["Practise and improve", "Rehearse likely questions and follow a roadmap for any gaps."],
];

export const previews: { id: string; tab: string; title: string; rows: Row[]; foot: string }[] = [
  { id: "p1", tab: "Career profile", title: "Sample profile (fictional)", foot: "Everything here is entered or approved by you.",
    rows: [{ k: "Education", v: "B.Sc. Statistics (sample)" }, { k: "Experience", v: "Data intern, 6 months (sample)" }, { k: "Skills", v: "SQL, Excel, Python", tone: "ok" }, { k: "Goal", v: "Junior data analyst" }] },
  { id: "p2", tab: "Job match", title: "Data Analyst posting (sample)", foot: "Each result links back to the part of your profile it came from.",
    rows: [{ k: "SQL", v: "Match", tone: "ok" }, { k: "Reporting", v: "Match", tone: "ok" }, { k: "A/B testing", v: "Not in your profile", tone: "gap" }, { k: "Overall", v: "Strong fit with 1 gap to address" }] },
  { id: "p3", tab: "Application workspace", title: "Application Twin (sample)", foot: "Drafts stay editable at every step.",
    rows: [{ k: "Posting", v: "Saved", tone: "ok" }, { k: "Resume", v: "Tailored, awaiting your review", tone: "warn" }, { k: "Cover letter", v: "Draft ready" }, { k: "Next", v: "Confirm 1 flagged line" }] },
  { id: "p4", tab: "Interview prep", title: "Practice session (sample)", foot: "Questions are generated from the role and your profile.",
    rows: [{ k: "Q1", v: "Tell us about a project you are proud of." }, { k: "Your answer", v: "Draft: 90 seconds" }, { k: "Suggestion", v: "Add the result you measured", tone: "ok" }] },
];

export const trust = [
  ["No fabricated qualifications", "Tailoring draws only on information you provided. Unsupported claims are flagged for you to fix."],
  ["You control your profile", "You decide what goes in, what is used and what is removed."],
  ["Everything is editable", "AI output is a draft. You review and change every resume and letter."],
  ["Matches are explained", "You see which requirements matched, which did not, and the reason."],
  ["Privacy-conscious by design", "Career data is treated as sensitive. Detailed policies will be published before launch."],
];

export const faqs = [
  ["Is it free?", "Yes, there is a free plan with a career profile, basic resume tools, limited job match analysis and basic application tracking. Paid options are optional."],
  ["Does it work for freshers?", "Yes. Projects, coursework and internships belong in your profile, and the roadmap helps you plan what to build next."],
  ["Does it support different industries?", "It is designed for many fields. Matching works from the job description you provide, though results vary with how clearly a role is described."],
  ["How does job matching work?", "The job description is compared with your profile. You see which requirements are supported by your experience and which are not."],
  ["Will the AI invent experience?", "It is designed not to. TruthGuard AI uses only what you have entered and flags anything it cannot support."],
  ["Can I edit my resume?", "Yes. All generated resumes and cover letters are editable."],
  ["How do subscriptions work?", "Plus is proposed as a monthly plan, with an annual option shown at the same monthly rate. Single Application is a one-time purchase."],
  ["How is my personal information handled?", "Career data is sensitive and will be handled with care. Full details will appear in the Privacy Policy before launch."],
];

export const footer = {
  columns: {
    Product: [["Features", "/#features"], ["How it works", "/#how"], ["Pricing", "/pricing"]],
    Resources: [["Guides", "/resources"], ["FAQ", "/#faq"], ["Responsible AI", "/responsible-ai"]],
    Company: [["About", "/about"], ["Contact", "/contact"]],
    Legal: [["Privacy Policy", "/privacy"], ["Terms of Service", "/terms"]],
  } as Record<string, string[][]>,
};
/** Placeholders the business must fill before launch. Shown on legal pages. */
export const legal = {
  entity: "[Legal entity name]", address: "[Registered address]", contactEmail: "[support email address]", governingLaw: "[Governing law and jurisdiction]", updated: "[Effective date]",
};
