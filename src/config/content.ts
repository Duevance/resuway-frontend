// Public-page copy. Edit here only. Guides are general, original advice and make no claims about outcomes.
export const about = {
  intro: "We are building a workspace for people who want to apply with preparation instead of guesswork.",
  principles: [
    ["You own the facts", "Your career profile is the single source of truth. Resumes, letters and answers are built from what you enter, and anything unsupported is flagged for you."],
    ["Drafts, not decisions", "Generated text is always a draft you can edit. Nothing is submitted to an employer on your behalf."],
    ["Explain the reasoning", "Job matches show which requirements are supported by which part of your profile, and which are not."],
    ["Respect sensitive data", "Career data is personal. You can export it or delete it from the privacy settings at any time."],
  ],
};
export const comparison: { feature: string; free: string; single: string; plus: string }[] = [
  { feature: "Career profile (Career Memory)", free: "Included", single: "Included", plus: "Included" },
  { feature: "Resumes", free: "Up to 3", single: "Up to 3", plus: "Unlimited" },
  { feature: "Job match analyses", free: "5 per month", single: "Unlocked for 1 application", plus: "Unlimited" },
  { feature: "Cover letters", free: "3 per month", single: "Unlocked for 1 application", plus: "Unlimited" },
  { feature: "Interview preparation", free: "Included", single: "Included", plus: "Included" },
  { feature: "Mock interviews", free: "2 per month", single: "Unlocked for 1 application", plus: "Unlimited" },
  { feature: "Application tracker", free: "Included", single: "Included", plus: "Included" },
  { feature: "Career gap roadmap", free: "Included", single: "Included", plus: "Included" },
  { feature: "LinkedIn Profile Studio", free: "Included", single: "Included", plus: "Included" },
  { feature: "Portfolio page", free: "Included", single: "Included", plus: "Included" },
];
export const pricingFaqs: [string, string][] = [
  ["Can I cancel Plus at any time?", "Yes. Cancelling from Billing stops renewal at the end of the current period. You keep access until then."],
  ["What does Single Application include?", "A one-time purchase that unlocks job matching, cover letter generation and mock interviews for one application beyond the free monthly limits."],
  ["Is my card stored by this app?", "No. Checkout is hosted by the payment provider. The app only receives the plan status."],
  ["What happens to my data if I downgrade?", "Your career profile and documents stay. Limits apply to new analyses and generation."],
];
export const guides: { slug: string; title: string; summary: string; minutes: number; body: ({ h: string; p?: string; list?: string[] })[] }[] = [
  { slug: "defensible-resume-bullets", title: "Write resume bullets you can defend", summary: "Every line on your resume should survive one follow-up question.", minutes: 4, body: [
    { h: "Start from what happened", p: "Write the task and what you personally did before thinking about polish. A plain, accurate sentence beats an impressive one you cannot explain." },
    { h: "Use numbers only if you have them", p: "A figure is strong evidence when it is real and you can say where it came from. If you do not have a number, describe the outcome in words instead of estimating." },
    { h: "Check each bullet", list: ["Can I explain how I did it in 30 seconds?", "Is there a document, link or person that could confirm it?", "Is my own contribution clear, separate from the team's?"] },
  ] },
  { slug: "reading-a-job-description", title: "Read a job description like a checklist", summary: "Separate what the role needs from what it would like.", minutes: 4, body: [
    { h: "Find the requirements", p: "Look for repeated skills and phrases such as must, required or you will. Repetition usually signals importance." },
    { h: "Mark your evidence", p: "For each requirement, note the project, job or course that supports it. Where you have none, that is a gap to be honest about, not to hide." },
    { h: "Decide where to put effort", list: ["Strong match: apply and tailor your summary.", "Mostly matched with one or two gaps: apply and prepare an honest answer about the gaps.", "Many gaps: add to your roadmap and revisit later."] },
  ] },
  { slug: "star-interview-answers", title: "A simple structure for interview answers", summary: "Situation, Task, Action, Result, in about two minutes.", minutes: 5, body: [
    { h: "The four parts", list: ["Situation: the context in one or two sentences.", "Task: what you were responsible for.", "Action: what you did, using “I”.", "Result: what changed, with a figure only if it is real."] },
    { h: "Practise out loud", p: "Writing an answer helps, but saying it exposes rambling and missing results. Time yourself and aim for under two minutes." },
    { h: "Prepare several stories", p: "Pick four to six experiences that you can reshape for different questions: a challenge, a mistake, teamwork, a deadline, learning something fast." },
  ] },
  { slug: "close-a-skills-gap", title: "Close a skills gap with one small project", summary: "A finished small project beats a long list of courses.", minutes: 4, body: [
    { h: "Choose one gap", p: "Pick the skill that appears most often in roles you want." },
    { h: "Make it concrete", p: "Define a small question or task you can finish in a few weeks, then document what you did and what you learned." },
    { h: "Add it to your profile", p: "When the project is done, add it with a link as evidence. Your next job match will reflect it." },
  ] },
  { slug: "cover-letter-with-only-your-facts", title: "Write a cover letter with only your facts", summary: "Short, specific, and every claim traceable.", minutes: 3, body: [
    { h: "Three short paragraphs", list: ["Why this role and company.", "One or two pieces of evidence that match their top requirements.", "A clear, polite close."] },
    { h: "Avoid filler", p: "Cut phrases that could appear in anyone's letter. Specific project names and outcomes make a letter yours." },
  ] },
];
export const legalDocs = {
  privacy: { title: "Privacy Policy", sections: [
    ["What this policy covers", "How personal data is collected, used and protected when you use the service. This is a draft template and must be reviewed by qualified counsel before launch."],
    ["Data we handle", "Account data (name, email, password hash), career profile data you enter (experience, education, skills, evidence notes), documents you create (resumes, cover letters, interview answers), application tracking data, portfolio content you choose to publish, billing status from the payment provider, and security data such as active sessions."],
    ["How data is used", "To provide the features you use, to secure your account, and to send service messages. Use of your content to improve models is off by default and controlled in Privacy settings."],
    ["Your controls", "You can export your data, delete your career data, or delete your account from Settings. Published portfolios can be unpublished at any time."],
    ["Payments", "Card details are handled by the payment provider and are not stored by the service."],
    
    ["Contact", "Questions about privacy: see the contact details at the end of this page."],
  ] as [string, string][] },
  terms: { title: "Terms of Service", sections: [
    ["Agreement", "By creating an account you agree to these terms. This is a draft template and must be reviewed by qualified counsel before launch."],
    ["Your account", "You are responsible for your credentials and for the accuracy of information you enter. Do not share your account."],
    ["Your content", "You keep ownership of content you enter. You grant the service permission to process it to provide the features you use."],
    ["Accuracy of generated content", "Generated resumes, letters and answers are drafts. You are responsible for reviewing them and for anything you submit to an employer. The service does not guarantee interviews, offers or outcomes."],
    ["Acceptable use", "Do not use the service to submit false qualifications, to harass others, or to attempt to disrupt the service."],
    
    
  ] as [string, string][] },
  "responsible-ai": { title: "Responsible AI", sections: [
    ["Facts come from you", "Tailoring uses information in your career profile. The system is designed not to add qualifications, employers, dates or figures you did not provide."],
    ["TruthGuard", "Generated and written text is checked for figures and leadership claims that do not appear in your profile. Flagged lines must be edited, supported with evidence, or confirmed by you."],
    ["Heuristic checks have limits", "TruthGuard is a rule-based check. It reduces risk but cannot prove a statement is true. Always review your documents."],
    ["Explained matches", "Job match results list each requirement, whether it is supported, and which profile entry supports it."],
    ["You stay in control", "Nothing is sent to an employer for you. You can edit, export or delete any generated content."],
  ] as [string, string][] },
};
export const onboardingOptions = {
  goals: ["Get my first job", "Switch careers", "Move up in my field", "Return to work", "Explore options"],
  levels: [["student", "Student or recent graduate"], ["entry", "0 to 2 years of experience"], ["mid", "3 to 7 years of experience"], ["senior", "8+ years of experience"], ["career-change", "Changing fields"]] as [string, string][],
  workModes: [["remote", "Remote"], ["hybrid", "Hybrid"], ["onsite", "On-site"], ["any", "No preference"]] as [string, string][],
  timelines: ["Actively applying now", "Within 3 months", "Within 6 months", "Just exploring"],
  suggestedSkills: ["Communication", "Excel", "SQL", "Python", "Project management", "Customer service", "Data analysis", "Research", "Teamwork", "Problem solving"],
};
