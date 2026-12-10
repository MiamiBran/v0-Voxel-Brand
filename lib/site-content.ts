export type ViewMode = "plan" | "field"

export const portfolioMetadata = {
  title: "Brandon Bartlett — Field Leader & Systems Builder",
  description:
    "A field-tested operator who turns fragile handoffs into visible systems for construction and product work.",
  siteUrl: "https://www.bartlettbuilds.pro",
  viewportThemeColor: "#ebe8e3",
}

export const portfolioActions = {
  linkedin: { label: "CONTACT BRANDON", href: "https://www.linkedin.com/in/brandonbartlett/" },
  substack: { label: "SUBSTACK", href: "https://substack.com/@brandonbartlett" },
}

export const portfolioShellContent = {
  logo: "BB",
  sections: [
    { id: "HERO", label: "HERO", percent: 0 },
    { id: "WORK", label: "WORK", percent: 28 },
    { id: "APPROACH", label: "APPROACH", percent: 52 },
    { id: "LAB", label: "LAB", percent: 70 },
    { id: "ABOUT", label: "ABOUT", percent: 84 },
    { id: "CONTACT", label: "CONTACT", percent: 100 },
  ],
}

export const heroSectionContent = {
  drawingNotes: { projection: "PORTFOLIO / REV.03", drawingNumber: "BB–2026" },
  name: "BRANDON BARTLETT",
  role: "FIELD LEADER / SYSTEMS BUILDER",
  headline: "Complex work fails at the handoff. I build the system that survives it.",
  headlineParts: ["Complex work fails at the handoff.", "I build the system that survives it."],
  support:
    "I learned this where a missed dependency costs a shift. I make scope, ownership, sequence, and the next action visible—on commercial jobsites and in the products I build.",
  modeCopy: {
    plan: "PLAN / scope, sequence, decisions, rationale",
    field: "FIELD / status, owners, exceptions, evidence",
  },
  drawingLevels: [
    {
      id: "F1",
      label: "SELECTED WORK",
      color: "#C24B75",
      darkColor: "#FF4D8D",
      section: "work",
      legend: "Field proof and product translation",
      keynote: { title: "WORK", body: "Field consequence first. Product translation second." },
    },
    {
      id: "F2",
      label: "APPROACH",
      color: "#0099B3",
      darkColor: "#00D9FF",
      section: "approach",
      legend: "How constraints become coordinated delivery",
      keynote: { title: "APPROACH", body: "See constraints, assign ownership, sequence work, deliver, hand off, and improve." },
    },
    {
      id: "F3",
      label: "LAB + ABOUT",
      color: "#2D9B6E",
      darkColor: "#A855F7",
      section: "lab",
      legend: "Classified experiments and professional context",
      keynote: { title: "RANGE", body: "Prototypes and concepts, clearly classified." },
    },
    {
      id: "F4",
      label: "CONTACT",
      color: "#C9A227",
      darkColor: "#FFD93D",
      section: "contact",
      legend: "Start a project or role conversation",
      keynote: { title: "BEST FIT", body: "Construction leadership, construction technology, product operations, and implementation." },
    },
  ],
}

export const selectedWorkContent = {
  eyebrow: "WORK / F1",
  title: "Selected Work",
  intro:
    "Start with the field method. Then see how the same coordination logic becomes software.",
  projects: [
    {
      id: "WTH-01",
      title: "Win the Handoff",
      lane: "PROFESSIONAL FIELD METHOD",
      classification: "AUTHORED METHOD / REDACTED FIELD EXAMPLE",
      role: "Commercial remodel field execution and coordination",
      summary:
        "Win the Handoff is the field operating method I use to collect job intelligence, sequence vendors, assign ownership, and leave a job state the next operator can inherit.",
      accent: { light: "#C24B75", dark: "#FF4D8D" },
      plan: {
        headline: "Build the operating environment before the job depends on it.",
        items: [
          ["SCOPE", "Pre-coordination, site setup, vendor orders, stakeholder network, master tracking, two-week look-ahead, night-team notes."],
          ["SEQUENCE", "Collect the project packet → set up the site and tracking system → front-load orders → name every decision owner → maintain one current job state."],
          ["RATIONALE", "The job cannot depend on the superintendent remembering everything. Another operator should be able to take over without losing the sequence."],
        ],
      },
      field: {
        headline: "A commercial TI dependency chain, reconstructed from private field records.",
        items: [
          ["STATUS", "This sequence comes from a private field handoff package; the original records are not published."],
          ["ACTUAL CONDITIONS", "Overhead trades, inspections, floor work, air balance, and final acceptance shared one dependency chain."],
          ["MY ROLE", "I reduced the work to one governing sequence and made the two release constraints explicit."],
          ["OPERATING VALUE", "The sequence keeps overhead trades, inspections, floor access, air balance, and final acceptance from being managed as separate problems."],
          ["PUBLIC BOUNDARY", "Client, employer, vendor, location, dates, contacts, live status, and outcome remain private."],
        ],
      },
    },
    {
      id: "TRUE-02",
      title: "Truemate",
      lane: "WORKING TECHNICAL BUILD",
      classification: "LOCAL BUILD / ACTIVE DEVELOPMENT",
      role: "Product direction, system design, and implementation",
      summary:
        "A coordination layer for shared housing that encodes onboarding, expenses, approvals, chore bounties, weekly settlement, and offboarding.",
      accent: { light: "#0099B3", dark: "#00D9FF" },
      plan: {
        headline: "Turn the invisible work of living together into explicit rules, approvals, and settlements.",
        items: [
          ["PRODUCT THESIS", "A roommate joins once, then participates in shared expenses, chores, approvals, and weekly settlement through the same house system."],
          ["SYSTEM", "HouseConstitution, TrueMate token and ledger, SharedExpense, ChoreBounty, WeeklySettlement, plus a mobile-first PWA."],
          ["RATIONALE", "No one roommate has to remember who approved what, who owes what, or what happens when someone leaves."],
        ],
      },
      field: {
        headline: "The implementation exists locally. A verified deployment does not.",
        items: [
          ["STATUS", "Six Solidity contracts, five Foundry suites, and 47 named test functions are present in the source repository."],
          ["VERIFICATION", "The July 10, 2026 repository audit recorded all 47 Foundry tests passing and a successful Next.js production build."],
          ["SYSTEM PROOF", "The contract graph separates membership, ledger, expenses, chores, and settlement while sharing one house constitution."],
          ["CURRENT LIMIT", "The checked-in Polygon Amoy broadcast contains no transaction receipts. This remains a local working build."],
          ["MY ROLE", "I defined the product rules, designed the contract relationships, and implemented the working interface."],
        ],
      },
    },
  ],
  evidenceSlots: [
    {
      id: "FIELD-03",
      title: "New-build delivery story",
      label: "NEEDS SOURCE",
      need: "Project context, Brandon's exact ownership, constraints, one intervention, evidence, and an observable outcome.",
    },
    {
      id: "OPS-04",
      title: "Retail-operations story",
      label: "NEEDS SOURCE",
      need: "A publishable example of operating under live-store constraints, with client/employer permissions and artifacts.",
    },
  ],
}

export const approachContent = {
  eyebrow: "OPERATING APPROACH / F2",
  title: "The plan is not the field.",
  steps: [
    { num: "01", name: "SEE CONSTRAINTS", plan: "Map scope, people, dependencies, timing, and missing information.", field: "Walk the actual conditions and record what the plan missed." },
    { num: "02", name: "ASSIGN OWNERSHIP", plan: "Name the decision owner, delivery owner, due date, and escalation path.", field: "Make unowned work and blocked decisions impossible to miss." },
    { num: "03", name: "SEQUENCE WORK", plan: "Order decisions, trades, materials, and releases before they become emergencies.", field: "Re-sequence around access, lead time, exceptions, and live feedback." },
    { num: "04", name: "DELIVER + HAND OFF", plan: "Define completion, acceptance, documentation, and the receiving owner.", field: "Leave a truthful state: done, open, blocked, owner, next action, evidence." },
    { num: "05", name: "IMPROVE", plan: "Set a cadence the team can run without depending on me.", field: "Turn recurring friction and exceptions into the next revision." },
  ],
}

export const labContent = {
  eyebrow: "LAB / F3",
  title: "Prototypes, clearly classified.",
  items: [
    { id: "LAB-01", title: "Miami Bridge Story", classification: "PROTOTYPE", description: "An interactive front-end/server prototype using hard-coded and simulated values—not a live data-science system." },
    { id: "LAB-02", title: "MindChain origin", classification: "LEGACY PROTOTYPE", description: "An early Python blockchain experiment that explored the same shared-accountability problem later revisited in Truemate." },
    { id: "LAB-03", title: "Magic City Bridge / Miami Yield", classification: "CONCEPT", description: "Contract and interface explorations with mock integrations and simulated processing; not deployed products." },
  ],
}

export const aboutContent = {
  eyebrow: "ABOUT / PROFESSIONAL CONTEXT",
  title: "Built in the field. Extended into systems.",
  body:
    "I lead coordination-heavy commercial work: reading field conditions, assigning owners, sequencing trades and decisions, and leaving a clean state for the next operator. I use the same discipline to design products and operating systems.",
  fit: ["Construction Superintendent", "Construction Project Manager", "Construction-tech Implementation / Product Operations", "Founder-led Operations / Product"],
  note:
    "Every item shown is classified by its actual state: field method, local build, prototype, or concept.",
}

export const contactSectionContent = {
  title: "CONTACT",
  floorLabel: "F4",
  generalNotes: {
    label: "OWNERSHIP-MINDED WORK",
    body: "Best with teams that give operators real responsibility, a clear stake in the outcome, and room to improve how the work gets done.",
  },
  primaryContact: { label: "CONTACT ON LINKEDIN", href: portfolioActions.linkedin.href, external: true },
  contactLinks: [
    { label: "SUBSTACK", href: portfolioActions.substack.href, external: true, download: undefined },
  ],
  documentStamp: { name: "BRANDON BARTLETT", ending: "END OF DOCUMENT / FIELD + SYSTEMS", year: "© 2026" },
}
