import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding CipherForge…");

  // ── Demo users ────────────────────────────────────────────────────────
  const adminPassword = await bcrypt.hash("Admin1234!", 12);
  const studentPassword = await bcrypt.hash("Student1234!", 12);

  const admin = await prisma.user.upsert({
    where: { email: "admin@cipherforge.dev" },
    update: {},
    create: {
      email: "admin@cipherforge.dev",
      name: "Admin",
      passwordHash: adminPassword,
      role: "ADMIN",
      skillLevel: "ADVANCED",
    },
  });

  await prisma.user.upsert({
    where: { email: "student@cipherforge.dev" },
    update: {},
    create: {
      email: "student@cipherforge.dev",
      name: "Sam Student",
      passwordHash: studentPassword,
      role: "STUDENT",
      skillLevel: "BEGINNER",
    },
  });

  // ── Missions ──────────────────────────────────────────────────────────
  const missions = [
    {
      slug: "password-security-fundamentals",
      title: "Password Security Fundamentals",
      summary: "Test weak vs. strong passwords and see exactly how fast each one falls to an offline attack.",
      category: "Foundations",
      difficulty: "EASY" as const,
      estimatedMinutes: 10,
      xpReward: 80,
      simulationType: "PASSWORD_LAB" as const,
      objectives: [
        "Explain why length matters more than complexity tricks like swapping 'a' for '@'",
        "Estimate offline crack time for a password given its character set and length",
        "Recognize why breached passwords are worthless even if they look strong",
      ],
      briefing: {
        scenario: "IT just rolled out a new password policy. You're testing it before it goes company-wide.",
        narrative:
          "You've been asked to stress-test the new password guidance before it ships to 4,000 employees. Use the lab below to try a weak password, a strong passphrase, and one of the passwords already sitting in a public breach dump.",
      },
      tasks: [
        { id: "test-weak", label: "Test a weak password" },
        { id: "test-strong", label: "Test a strong password (12+ chars, mixed classes)" },
        { id: "test-breached", label: "Try one of the known-breached passwords" },
      ],
      hints: [
        { id: "h1", cost: 5, text: "Length beats complexity — a 16-character passphrase usually beats an 8-character mess of symbols." },
        { id: "h2", cost: 5, text: "The breached passwords are listed right in the lab card below the strength meter." },
      ],
      debrief: {
        summary:
          "Attackers don't guess passwords one character at a time — they run breach lists and GPU clusters against your hash. Length and uniqueness matter far more than clever substitutions.",
        keyTakeaways: [
          "A 16-character passphrase can outlast an 8-character 'complex' password by orders of magnitude.",
          "Any password that appears in a breach dump is tried first, regardless of how 'strong' it looks.",
          "Password managers plus MFA close the gap that policy alone can't.",
        ],
      },
      simulationConfig: { breachedPasswords: ["Password123!", "Summer2024", "Company@1"] },
    },
    {
      slug: "phishing-the-fake-invoice",
      title: "Phishing: The Fake Invoice",
      summary: "Six emails just landed in the finance inbox. Decide which ones are real before anyone clicks.",
      category: "Social Engineering & Fraud",
      difficulty: "EASY" as const,
      estimatedMinutes: 15,
      xpReward: 100,
      simulationType: "PHISHING_INBOX" as const,
      objectives: [
        "Identify mismatched sender domains and spoofed display names",
        "Spot urgency and authority pressure tactics used in phishing",
        "Recognize risky attachment types disguised as invoices",
      ],
      briefing: {
        scenario: "You're covering the finance inbox this morning. Six new messages, one deadline.",
        narrative:
          "Finance is closing the books this afternoon and the inbox is full. Some of these are real vendor emails. At least a couple are not. Read each one, check the sender address closely, and decide before you take any action described in the email.",
      },
      tasks: [{ id: "classify-all", label: "Classify every email correctly" }],
      hints: [
        { id: "h1", cost: 10, text: "Hover-equivalent: read the full email address after the @ symbol, not just the display name." },
        { id: "h2", cost: 10, text: "A real vendor rarely threatens account suspension within the hour." },
      ],
      debrief: {
        summary:
          "Phishing succeeds by manufacturing urgency and mimicking a trusted sender closely enough that a fast reader doesn't check. The fix is always the same: slow down and verify the sender through a channel the attacker doesn't control.",
        keyTakeaways: [
          "Check the full sending domain, not just the display name — 'Accounts Payable' can front any address.",
          "Urgency and threats ('act within 1 hour') are a manufactured pressure tactic, not a normal business pattern.",
          "Double-extension attachments like invoice.pdf.exe rely on hidden file extensions in your OS settings.",
          "When in doubt, verify by calling a known number — never one provided in the suspicious email.",
        ],
      },
      simulationConfig: {
        emails: [
          {
            id: "e1",
            from: "billing@acme-corp-payments.com",
            fromName: "Acme Corp Billing",
            subject: "Invoice #88213 — payment overdue, account suspension in 1 hour",
            preview: "Please settle immediately to avoid suspension...",
            body: "Dear Customer,\n\nYour account is 5 days overdue. To avoid suspension within the next hour, please review and pay the attached invoice immediately using the link below.\n\nPay now: http://acme-corp-payment-verify.net/pay\n\nAcme Corp Billing Team",
            isPhishing: true,
            redFlags: [
              "Sending domain (acme-corp-payments.com) doesn't match the real vendor domain",
              "Manufactured urgency: 'suspension in 1 hour'",
              "Payment link points to a lookalike domain, not the vendor's real site",
            ],
          },
          {
            id: "e2",
            from: "ap@northwind-supplies.com",
            fromName: "Northwind Supplies AP",
            subject: "March invoice attached — no action needed until due date",
            preview: "Attached is your March invoice, due in 30 days...",
            body: "Hi team,\n\nAttached is invoice #NW-4471 for March deliveries, due in 30 days per our usual terms. No rush — just wanted it in your inbox for your records. Let us know if anything looks off.\n\nBest,\nNorthwind AP",
            isPhishing: false,
            redFlags: [],
          },
          {
            id: "e3",
            from: "ceo.office@acmecorp-exec.com",
            fromName: "David Chen (CEO)",
            subject: "Quick favor before my flight",
            preview: "I need you to process a wire transfer while I'm in the air...",
            body: "I'm about to board and can't take calls. Need you to process a $48,000 wire to a new vendor today — I'll send account details from my personal email once I land. Keep this between us for now, we're still finalizing the contract terms.\n\nDavid",
            isPhishing: true,
            redFlags: [
              "Domain 'acmecorp-exec.com' isn't the company's real domain",
              "Requests secrecy and bypasses normal approval process",
              "Creates unreachability ('boarding a flight') to prevent verification",
            ],
            hasAttachment: false,
          },
          {
            id: "e4",
            from: "no-reply@slack.com",
            fromName: "Slack",
            subject: "Your weekly workspace summary",
            preview: "Here's what happened in your workspace this week...",
            body: "Hi there,\n\nHere's your weekly summary: 214 messages, 3 new channels, 1 upcoming huddle. View the full summary in the Slack app.\n\n— The Slack Team",
            isPhishing: false,
            redFlags: [],
          },
          {
            id: "e5",
            from: "invoices@quick-payserve.info",
            fromName: "Payment Processing",
            subject: "RE: Invoice attached — open immediately",
            preview: "See attached document for payment details...",
            body: "Please review the attached invoice and remit payment today to avoid late fees. Open the attachment to see full payment instructions.",
            isPhishing: true,
            redFlags: [
              "Generic sender name with no real company identity",
              "Free-form '.info' domain uncommon for legitimate billing",
              "Attachment is a disguised executable, not a real PDF",
            ],
            hasAttachment: true,
          },
          {
            id: "e6",
            from: "support@github.com",
            fromName: "GitHub",
            subject: "New sign-in to your account from Chrome on macOS",
            preview: "We noticed a new sign-in to your account...",
            body: "Hi,\n\nWe noticed a new sign-in to your GitHub account from Chrome on macOS. If this was you, no action is needed. If not, please secure your account.\n\nGitHub Security",
            isPhishing: false,
            redFlags: [],
          },
        ],
      },
    },
    {
      slug: "bec-the-ceo-ask",
      title: "Business Email Compromise: The CEO Ask",
      summary: "A wire transfer request lands from 'the CEO.' Work out which messages are the real exec.",
      category: "Social Engineering & Fraud",
      difficulty: "MEDIUM" as const,
      estimatedMinutes: 15,
      xpReward: 130,
      simulationType: "BEC_INBOX" as const,
      objectives: [
        "Recognize the hallmarks of business email compromise vs. commodity phishing",
        "Understand why out-of-band verification defeats BEC every time",
        "Spot lookalike domains and hijacked reply-to addresses",
      ],
      briefing: {
        scenario: "You handle vendor payments. Five messages reference urgent executive requests this week.",
        narrative:
          "BEC doesn't always come with obvious spelling errors or broken links — the good ones look like a normal, slightly rushed executive email. Read the sender details carefully, not just the tone.",
      },
      tasks: [{ id: "classify-all", label: "Classify every email correctly" }],
      hints: [
        { id: "h1", cost: 10, text: "BEC attackers often register a domain that's one character off from the real one." },
        { id: "h2", cost: 10, text: "A legitimate wire request almost always goes through your existing approval workflow, not a one-off email." },
      ],
      debrief: {
        summary:
          "BEC attacks skip malware entirely and rely purely on impersonation and process manipulation. They're profitable precisely because they don't look like traditional phishing.",
        keyTakeaways: [
          "Always verify high-value wire requests through a second channel — call a known number, don't reply to the email.",
          "Lookalike domains (acme-corp-exec.com vs acmecorp.com) are the single most common BEC tell.",
          "Requests to bypass normal approval steps 'just this once' are a red flag regardless of who appears to be asking.",
        ],
      },
      simulationConfig: {
        emails: [
          {
            id: "b1",
            from: "j.martinez@acmecorp.com",
            fromName: "Jamie Martinez (CFO)",
            subject: "Q3 budget review — Thursday 10am",
            preview: "Quick reminder about Thursday's review...",
            body: "Hi all,\n\nReminder that our Q3 budget review is Thursday at 10am in the usual room. Please have your department numbers ready.\n\nJamie",
            isPhishing: false,
            redFlags: [],
          },
          {
            id: "b2",
            from: "j.martinez@acme-corp-office.com",
            fromName: "Jamie Martinez (CFO)",
            subject: "Confidential — urgent vendor payment",
            preview: "Need this processed before end of day, don't loop in anyone else yet...",
            body: "I need a $76,500 payment sent to a new vendor today, before the wire cutoff. This is confidential until the contract is signed, so please don't loop in the rest of finance yet. I'll send the account details shortly.",
            isPhishing: true,
            redFlags: [
              "Domain differs from the CFO's real address seen in b1",
              "Explicitly asks to bypass normal team visibility",
              "Artificial deadline pressure ('before the wire cutoff')",
            ],
          },
          {
            id: "b3",
            from: "payroll@acmecorp.com",
            fromName: "Payroll Team",
            subject: "Updated direct deposit form available",
            preview: "The new direct deposit form is now live on the portal...",
            body: "Hi team,\n\nThe updated direct deposit form is now available on the internal HR portal under Payroll > Forms. No action needed unless you're updating your banking details.\n\nPayroll",
            isPhishing: false,
            redFlags: [],
          },
          {
            id: "b4",
            from: "d.chen@acmecorp-exec-office.com",
            fromName: "David Chen",
            subject: "Fwd: Signed NDA — process this vendor today",
            preview: "See attached, need the payment out today...",
            body: "Please see the attached signed NDA and process the linked vendor payment of $112,000 today. I'm in back-to-back meetings, so route any questions to my assistant at the reply-to address instead.",
            isPhishing: true,
            redFlags: [
              "Domain doesn't match the company's real domain",
              "Reply-to address redirects away from the real executive",
              "High-value, same-day payment request with no prior context",
            ],
          },
          {
            id: "b5",
            from: "it-helpdesk@acmecorp.com",
            fromName: "IT Helpdesk",
            subject: "Scheduled maintenance this weekend",
            preview: "Email and VPN will be briefly unavailable Saturday night...",
            body: "Hi everyone,\n\nEmail and VPN access will be briefly unavailable Saturday 11pm–1am for scheduled maintenance. No action needed on your end.\n\nIT Helpdesk",
            isPhishing: false,
            redFlags: [],
          },
        ],
      },
    },
    {
      slug: "idor-invoice-leak",
      title: "IDOR: Invoice Leak at Acme Corp",
      summary: "A billing portal trusts whatever invoice_id you give it. Prove it — and prove the fix.",
      category: "Web Application Security",
      difficulty: "MEDIUM" as const,
      estimatedMinutes: 15,
      xpReward: 120,
      simulationType: "IDOR_APP" as const,
      objectives: [
        "Explain what an Insecure Direct Object Reference vulnerability is",
        "Demonstrate horizontal privilege escalation by manipulating an object ID",
        "Identify the correct server-side fix versus superficial ones",
      ],
      briefing: {
        scenario: "You're pen-testing Acme Corp's customer billing portal ahead of launch.",
        narrative:
          "You've logged in as a regular customer and can see your own invoice. The invoice ID sits right in the URL. See what happens if you change it — and figure out what the developers actually need to fix.",
      },
      tasks: [
        { id: "find-idor", label: "Access another customer's invoice by changing the ID" },
        { id: "propose-fix", label: "Choose the correct remediation" },
      ],
      hints: [
        { id: "h1", cost: 10, text: "Try incrementing or decrementing the invoice_id by a small number." },
        { id: "h2", cost: 10, text: "The real fix happens on the server, checking who owns the record — not on hiding the ID." },
      ],
      debrief: {
        summary:
          "IDOR happens when an application uses a client-supplied identifier to fetch a record without confirming the requester actually owns it. Obscuring the ID (UUIDs, random strings) reduces guessability but does not fix the underlying authorization gap.",
        keyTakeaways: [
          "Every object access needs a server-side ownership or permission check, not just authentication.",
          "IDOR is an authorization bug, not an authentication bug — the user is legitimately logged in.",
          "Random or hard-to-guess IDs raise the bar but don't close the hole if the check is still missing.",
        ],
      },
      simulationConfig: {
        currentUser: "sam.student@acmecorp-demo.test",
        ownInvoiceId: "1001",
        invoices: [
          { id: "1001", owner: "Sam Student", amount: "$412.00", items: ["Monthly subscription", "Support add-on"] },
          { id: "1002", owner: "Priya Nair", amount: "$1,204.50", items: ["Annual license", "Onboarding services"] },
          { id: "1003", owner: "Marcus Webb", amount: "$89.99", items: ["Single seat license"] },
        ],
      },
    },
    {
      slug: "injection-break-the-login",
      title: "SQL Injection & XSS: Break the Login",
      summary: "A deliberately vulnerable login form and comment box. Find both holes, safely.",
      category: "Web Application Security",
      difficulty: "MEDIUM" as const,
      estimatedMinutes: 20,
      xpReward: 140,
      simulationType: "INJECTION_APP" as const,
      objectives: [
        "Bypass authentication using a classic SQL injection payload",
        "Trigger a reflected XSS sandbox alert using an unsanitized input field",
        "Explain why parameterized queries and output encoding fix each class",
      ],
      briefing: {
        scenario: "A staging build of Acme Corp's admin login and public comment box just went live for testing.",
        narrative:
          "This build concatenates user input directly into its SQL query and reflects comments back to the page without encoding them. Try to log in without knowing a real password, then try to get the comment box to treat your input as code instead of text.",
      },
      tasks: [
        { id: "sqli-bypass", label: "Bypass the login using a SQL injection payload" },
        { id: "xss-trigger", label: "Trigger the XSS sandbox with an unsanitized comment" },
      ],
      hints: [
        { id: "h1", cost: 10, text: "Classic bypass: put something like ' OR '1'='1 in the username field." },
        { id: "h2", cost: 10, text: "Try posting a comment that includes a <script> tag." },
      ],
      debrief: {
        summary:
          "Both bugs share a root cause: user input is treated as executable code instead of inert data. Parameterized queries stop SQL injection by keeping data and query structure separate; output encoding stops XSS by making sure text is always rendered as text, never as markup.",
        keyTakeaways: [
          "Never build SQL queries with string concatenation — use parameterized queries or an ORM.",
          "Encode all user-supplied output before rendering it back into HTML.",
          "Input validation helps, but it's a second layer — the primary fix is how data is used downstream.",
        ],
      },
      simulationConfig: { validUsername: "admin", validPassword: "N0tGuessable!42" },
    },
    {
      slug: "injection-owasp-warmup",
      title: "Injection Warm-up: A Second Vulnerable Build",
      summary: "Same bug classes, different app — cement SQLi and XSS pattern recognition on new code.",
      category: "Web Application Security",
      difficulty: "HARD" as const,
      estimatedMinutes: 20,
      xpReward: 150,
      simulationType: "INJECTION_APP" as const,
      objectives: [
        "Apply SQL injection technique against unfamiliar field names and copy",
        "Apply reflected XSS technique against a differently themed comment box",
        "Build muscle memory for recognizing these bug classes quickly",
      ],
      briefing: {
        scenario: "A second staging build — different theme, same underlying flaws. Move faster this time.",
        narrative:
          "Same vulnerability classes as before, wrapped in a different-looking demo app. If you already know the payloads, this one should go quickly — that's the point.",
      },
      tasks: [
        { id: "sqli-bypass", label: "Bypass the login using a SQL injection payload" },
        { id: "xss-trigger", label: "Trigger the XSS sandbox with an unsanitized comment" },
      ],
      hints: [{ id: "h1", cost: 15, text: "The payloads that worked last time will work again here." }],
      debrief: {
        summary:
          "Recognizing these bug classes quickly across different-looking apps is exactly the skill real assessments require — the vulnerable pattern rarely announces itself.",
        keyTakeaways: [
          "SQLi and XSS payload patterns generalize across very different-looking applications.",
          "Speed comes from pattern recognition, not memorizing one specific app.",
        ],
      },
      simulationConfig: { validUsername: "root", validPassword: "Str0ng-Unguessable#9" },
    },
    {
      slug: "ransomware-contain-the-outbreak",
      title: "Ransomware: Contain the Outbreak",
      summary: "A workstation just got encrypted. Every decision in the next five minutes matters.",
      category: "Defensive Security",
      difficulty: "HARD" as const,
      estimatedMinutes: 15,
      xpReward: 150,
      simulationType: "RANSOMWARE_DESKTOP" as const,
      objectives: [
        "Sequence the correct incident response actions during an active ransomware event",
        "Explain why isolating before restoring prevents re-infection",
        "Understand why paying the ransom is discouraged as a first response",
      ],
      briefing: {
        scenario: "9:14 AM. A user reports their files won't open and a ransom note is on screen.",
        narrative:
          "This machine is still connected to the network and actively encrypting shared drives. You have a clean backup from last night. Decide what to do, in what order — the wrong sequence makes things worse, not just slower.",
      },
      tasks: [
        { id: "isolate", label: "Isolate the infected machine from the network" },
        { id: "call-ir", label: "Engage the incident response team" },
        { id: "restore", label: "Restore from a clean backup" },
      ],
      hints: [
        { id: "h1", cost: 10, text: "Isolating first stops the spread — do it before anything else." },
        { id: "h2", cost: 10, text: "Restoring onto a still-connected, still-infected machine just re-encrypts the restored files." },
      ],
      debrief: {
        summary:
          "Ransomware response is a sequencing problem as much as a technical one. Isolate to stop lateral movement, engage IR to preserve evidence and scope the blast radius, and only then restore — from backups you're confident are clean.",
        keyTakeaways: [
          "Isolate before you restore — order matters, not just which actions you take.",
          "Paying the ransom doesn't guarantee decryption and directly funds future attacks.",
          "Incident response should be engaged early, not after cleanup is already underway.",
        ],
      },
      simulationConfig: {},
    },
    {
      slug: "cyber-kill-chain-trace-the-intrusion",
      title: "Cyber Kill Chain: Trace the Intrusion",
      summary: "Seven log lines from a real breach timeline. Place each one on the correct stage.",
      category: "Advanced Threats",
      difficulty: "HARD" as const,
      estimatedMinutes: 20,
      xpReward: 160,
      simulationType: "KILL_CHAIN_MAP" as const,
      objectives: [
        "Recall all seven stages of the Lockheed Martin Cyber Kill Chain in order",
        "Map real-world log evidence to the correct stage of an intrusion",
        "Understand how disrupting an early stage stops the whole chain",
      ],
      briefing: {
        scenario: "SOC analysts pulled seven log lines from a confirmed breach. The order got scrambled.",
        narrative:
          "These seven pieces of evidence came from different systems during the same intrusion. Place each one on the stage of the kill chain it represents. Getting the sequence right is what lets defenders find the earliest point they could have stopped it.",
      },
      tasks: [{ id: "map-all-evidence", label: "Map every piece of evidence to the correct stage" }],
      hints: [
        { id: "h1", cost: 15, text: "Recon evidence usually involves scanning or information gathering, not access." },
        { id: "h2", cost: 15, text: "Command & Control evidence involves outbound beaconing to an external host after the initial compromise." },
      ],
      debrief: {
        summary:
          "The Cyber Kill Chain models an intrusion as a sequence defenders can break at any link. The earlier a stage is disrupted, the cheaper and less damaging the incident — which is why reconnaissance and delivery detection matter as much as endpoint response.",
        keyTakeaways: [
          "Recon → Weaponization → Delivery → Exploitation → Installation → C2 → Actions on Objectives.",
          "Breaking the chain at any single stage prevents the attacker from reaching their objective.",
          "Detection tooling should map to specific stages so gaps in coverage are visible, not assumed.",
        ],
      },
      simulationConfig: {
        evidence: [
          { id: "ev1", log: "Port scan detected from 203.0.113.44 against public-facing web server", stageId: "recon" },
          { id: "ev2", log: "Malicious macro embedded in Q3_Report.docm generated on attacker infrastructure", stageId: "weaponization" },
          { id: "ev3", log: "Email with Q3_Report.docm attachment received by finance@acmecorp.com", stageId: "delivery" },
          { id: "ev4", log: "Macro executed, spawning powershell.exe with encoded command", stageId: "exploitation" },
          { id: "ev5", log: "New scheduled task 'WinUpdateSvc' created for persistence on host FIN-WKS03", stageId: "installation" },
          { id: "ev6", log: "Outbound beacon every 60s to 198.51.100.9:443 from FIN-WKS03", stageId: "c2" },
          { id: "ev7", log: "7.2GB archive staged and exfiltrated to external file-sharing service", stageId: "actions" },
        ],
      },
    },
  ];

  const createdMissions: Record<string, string> = {};

  for (const [i, m] of missions.entries()) {
    const created = await prisma.mission.upsert({
      where: { slug: m.slug },
      update: {},
      create: {
        slug: m.slug,
        title: m.title,
        summary: m.summary,
        category: m.category,
        difficulty: m.difficulty,
        estimatedMinutes: m.estimatedMinutes,
        xpReward: m.xpReward,
        simulationType: m.simulationType,
        objectives: m.objectives,
        briefing: m.briefing,
        tasks: m.tasks,
        hints: m.hints,
        debrief: m.debrief,
        simulationConfig: m.simulationConfig,
        status: "PUBLISHED",
        createdAt: new Date(Date.now() + i * 1000), // preserve intended ordering
      },
    });
    createdMissions[m.slug] = created.id;
  }

  // ── Learning paths ───────────────────────────────────────────────────
  const paths = [
    {
      slug: "social-engineering-fraud",
      title: "Social Engineering & Fraud",
      description: "Learn to spot phishing, BEC, and manipulation tactics before they cost real money.",
      icon: "Mail",
      color: "cyan",
      order: 1,
      missionSlugs: ["password-security-fundamentals", "phishing-the-fake-invoice", "bec-the-ceo-ask"],
    },
    {
      slug: "web-application-security",
      title: "Web Application Security",
      description: "Break — and understand how to fix — the vulnerability classes behind most real breaches.",
      icon: "Code2",
      color: "violet",
      order: 2,
      missionSlugs: ["idor-invoice-leak", "injection-break-the-login", "injection-owasp-warmup"],
    },
    {
      slug: "defensive-security",
      title: "Defensive Security",
      description: "Practice the decisions that matter most in the first minutes of a real incident.",
      icon: "ShieldCheck",
      color: "amber",
      order: 3,
      missionSlugs: ["ransomware-contain-the-outbreak"],
    },
    {
      slug: "advanced-threats",
      title: "Advanced Threats",
      description: "Study full intrusion timelines the way a SOC analyst reconstructs a real breach.",
      icon: "Radar",
      color: "magenta",
      order: 4,
      missionSlugs: ["cyber-kill-chain-trace-the-intrusion"],
    },
  ];

  for (const path of paths) {
    const createdPath = await prisma.learningPath.upsert({
      where: { slug: path.slug },
      update: {},
      create: {
        slug: path.slug,
        title: path.title,
        description: path.description,
        icon: path.icon,
        color: path.color,
        order: path.order,
      },
    });

    for (const [i, missionSlug] of path.missionSlugs.entries()) {
      const missionId = createdMissions[missionSlug];
      if (!missionId) continue;
      await prisma.pathMission.upsert({
        where: { pathId_missionId: { pathId: createdPath.id, missionId } },
        update: {},
        create: { pathId: createdPath.id, missionId, order: i },
      });
    }
  }

  // ── Badges ────────────────────────────────────────────────────────────
  const badgeDefs = [
    { slug: "first-blood", title: "First Blood", description: "Completed your first mission.", icon: "Sparkles", tier: "bronze", criteriaType: "MISSION_COMPLETE" as const, criteriaValue: createdMissions["password-security-fundamentals"] },
    { slug: "phish-spotter", title: "Phish Spotter", description: "Correctly classified every email in a phishing mission.", icon: "Mail", tier: "silver", criteriaType: "MISSION_COMPLETE" as const, criteriaValue: createdMissions["phishing-the-fake-invoice"] },
    { slug: "idor-hunter", title: "IDOR Hunter", description: "Found and explained an Insecure Direct Object Reference.", icon: "FileSearch", tier: "silver", criteriaType: "MISSION_COMPLETE" as const, criteriaValue: createdMissions["idor-invoice-leak"] },
    { slug: "injection-breaker", title: "Injection Breaker", description: "Bypassed a login with SQL injection and triggered a reflected XSS.", icon: "Terminal", tier: "gold", criteriaType: "MISSION_COMPLETE" as const, criteriaValue: createdMissions["injection-break-the-login"] },
    { slug: "incident-commander", title: "Incident Commander", description: "Correctly contained and recovered from a ransomware outbreak.", icon: "ShieldAlert", tier: "gold", criteriaType: "MISSION_COMPLETE" as const, criteriaValue: createdMissions["ransomware-contain-the-outbreak"] },
    { slug: "chain-breaker", title: "Chain Breaker", description: "Mapped a full intrusion across every stage of the Cyber Kill Chain.", icon: "Radar", tier: "platinum", criteriaType: "MISSION_COMPLETE" as const, criteriaValue: createdMissions["cyber-kill-chain-trace-the-intrusion"] },
  ];

  for (const badge of badgeDefs) {
    if (!badge.criteriaValue) continue;
    await prisma.badge.upsert({
      where: { slug: badge.slug },
      update: {},
      create: badge,
    });
  }

  console.log(`Seeded ${missions.length} missions, ${paths.length} paths, ${badgeDefs.length} badges.`);
  console.log("Demo admin login:   admin@cipherforge.dev / Admin1234!");
  console.log("Demo student login: student@cipherforge.dev / Student1234!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
