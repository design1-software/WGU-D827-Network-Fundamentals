// ============================================================================
// WGU D827 Fundamentals of Information Security - Interactive Flashcards
// ----------------------------------------------------------------------------
// Three study modes:
//   1. FLIP  - classic flashcard with front/back + reasoning panel
//   2. QUIZ  - multiple choice, scored, justifications on right AND wrong
//   3. LEITNER - spaced repetition using a 5-box system (cards you miss
//                drop back to box 1; cards you get right move up a box;
//                review schedule weights lower boxes more heavily)
//
// Tag filters let you focus on weak areas (Laws, IAM, Crypto, etc.).
// Progress persists across sessions via the browser's localStorage.
//
// Code style follows beginner-friendly conventions: plain-English teaching
// comments, named helper functions, and inline explanations of "why" not
// just "what".
// ============================================================================

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { RotateCw, Check, X, ChevronRight, ChevronLeft, BookOpen, Brain, Layers, Filter, Trash2, TrendingUp } from 'lucide-react';

// ----------------------------------------------------------------------------
// CARD DATA
// ----------------------------------------------------------------------------
// Each card has: id, front (question), back (answer), tag (category),
// `why` (the reasoning behind the answer — internalize the concept, not just
// the words), and `hook` (a vivid mnemonic that gives the brain a second
// retrieval path: an image, acronym, story, or analogy that anchors the
// abstract idea to something concrete).
// ----------------------------------------------------------------------------

const CARDS = [
  { id: 1, front: "What are the three components of the CIA triad?", back: "Confidentiality, Integrity, and Availability — protecting secrecy, accuracy, and uptime of information and systems.", tag: "Principles", why: "CIA is the foundation every other security concept maps back to. When you see a control, ask which leg it protects: encryption = confidentiality, hashing = integrity, backups = availability.", hook: "Think 'CIA spy agency' — Confidentiality, Integrity, Availability. Every security control protects one of these three." },
  { id: 2, front: "Define confidentiality in information security.", back: "Ensuring that only authorized people or systems can access sensitive information.", tag: "Principles", why: "Confidentiality is about preventing disclosure. Encryption, access controls, and need-to-know all serve this leg. A data leak is a confidentiality failure.", hook: "Confidentiality = a sealed envelope. The secret stays inside until the right person opens it." },
  { id: 3, front: "Define integrity in information security.", back: "Ensuring data is accurate, complete, and unaltered except by authorized processes.", tag: "Principles", why: "Integrity catches unauthorized changes — accidental or malicious. Hashing and digital signatures are the primary tools. A corrupted database or a tampered log is an integrity failure.", hook: "Integrity = a wax seal on a letter. If it's broken, you know the contents were tampered with." },
  { id: 4, front: "Define availability in information security.", back: "Ensuring systems and data are accessible to authorized users when needed.", tag: "Principles", why: "Availability is often forgotten until it's gone. DDoS attacks, ransomware, hardware failure, and even excessive security controls (locking everyone out) are availability problems.", hook: "Availability = the lights stay on. Doesn't matter how secure if no one can get in to use it." },
  { id: 5, front: "What is the principle of least privilege?", back: "Giving users and processes only the minimum access necessary to perform their job.", tag: "Principles", why: "Least privilege limits blast radius. If an account is compromised, the attacker only inherits what that account could do. This is why service accounts shouldn't be domain admins.", hook: "Least privilege = 'give the new hire a Post-it, not the master key ring.'" },
  { id: 6, front: "What is defense in depth?", back: "Using multiple overlapping security controls so that one failure does not compromise security.", tag: "Principles", why: "No single control is perfect. Defense in depth means a firewall AND endpoint protection AND user training AND logging — so attackers must defeat several layers, not one.", hook: "Defense in depth = a castle: moat, wall, gate, guards, keep. Each layer slows the attacker even if the previous one fails." },
  { id: 7, front: "Define a threat in information security.", back: "Any potential cause of an unwanted incident that may result in harm to a system or organization.", tag: "Risk", why: "Threats are the actors or events (hackers, malware, floods). They exist whether or not you're vulnerable to them. Don't confuse threat with risk — risk only exists when a threat meets a vulnerability.", hook: "Threat = the lightning. It exists in the sky whether or not your house has a lightning rod." },
  { id: 8, front: "Define a vulnerability in information security.", back: "A weakness in a system, control, or process that could be exploited by a threat.", tag: "Risk", why: "Vulnerabilities are the openings. Unpatched software, weak passwords, untrained users — all vulnerabilities. They're what you can actually fix on your side of the equation.", hook: "Vulnerability = the crack in your roof. The threat (rain) only matters because of the crack." },
  { id: 9, front: "Define risk in information security.", back: "The potential for loss or damage when a threat exploits a vulnerability, often expressed as likelihood times impact.", tag: "Risk", why: "Risk = Threat × Vulnerability × Impact. You can't eliminate all risk — you manage it. This equation is why prioritization matters: high likelihood + high impact = fix first.", hook: "Risk = lightning + crack in the roof + your laptop sitting underneath. Threat × vulnerability × impact." },
  { id: 10, front: "What is risk mitigation?", back: "Taking actions to reduce the likelihood or impact of a risk to an acceptable level.", tag: "Risk", why: "Mitigation is the most common response. You apply controls (patches, MFA, training) to shrink either how often something happens or how bad it is when it does.", hook: "Mitigation = patching the roof crack. The lightning still exists but it can't hurt you as much." },
  { id: 11, front: "What is risk acceptance?", back: "Consciously deciding to take no additional action and live with a risk at its current level.", tag: "Risk", why: "Acceptance isn't laziness — it's a documented choice when mitigation costs more than the risk itself. The key word is 'consciously': it must be a recorded decision by someone with authority.", hook: "Acceptance = 'I know the roof leaks a little. Not worth $5,000 to fix. I'll mop.' Documented, deliberate." },
  { id: 12, front: "What is risk avoidance?", back: "Eliminating an activity or asset entirely so that the associated risk is removed.", tag: "Risk", why: "Avoidance means not doing the risky thing at all — shutting down a service, not entering a market. It's the only response that drops risk to zero, but it costs you the activity's value.", hook: "Avoidance = 'I'll move out of the rainy state entirely.' Risk gone, but so is whatever value the activity had." },
  { id: 13, front: "What is risk transfer?", back: "Shifting some or all of the financial impact of a risk to another party, such as through insurance or outsourcing.", tag: "Risk", why: "Transfer doesn't make risk go away — it just moves who pays. Cyber insurance is the classic example. You still have to deal with the incident; the insurer covers the dollars.", hook: "Transfer = 'I'll buy roof insurance.' The rain still falls, but someone else pays for the damage." },
  { id: 14, front: "What is due care?", back: "Acting responsibly and prudently to protect assets, similar to what a reasonable person would do in similar circumstances.", tag: "Governance", why: "Due care is the standard. It's having the policies, controls, and training a reasonable organization would have. Failing due care is what creates legal liability.", hook: "Due care = having the smoke alarm installed. The 'reasonable person' test — would a prudent organization do this?" },
  { id: 15, front: "What is due diligence?", back: "Ongoing activities to maintain security, such as regularly assessing controls and updating protections.", tag: "Governance", why: "Due care is the destination; due diligence is the journey. Care = having an AUP. Diligence = reviewing it yearly, training people on it, and auditing compliance.", hook: "Due diligence = testing the smoke alarm every month. Care is having it; diligence is keeping it working." },
  { id: 16, front: "What is an asset in information security?", back: "Anything valuable to an organization, such as data, hardware, software, reputation, or people.", tag: "Risk", why: "You can't protect what you haven't inventoried. Asset identification is step one of any risk assessment — including intangibles like brand reputation and institutional knowledge.", hook: "Asset = anything you'd be sad to lose. Data, laptops, brand reputation, even the receptionist's institutional knowledge." },
  { id: 17, front: "What is an attack surface?", back: "The total set of points where an attacker could try to enter or interact with a system.", tag: "Threats", why: "Every open port, every API endpoint, every user account expands the attack surface. Hardening is largely about shrinking this surface — disabling what you don't need.", hook: "Attack surface = every window, door, and vent on the house. Hardening = bricking up the ones you don't need." },
  { id: 18, front: "What is malware?", back: "Malicious software designed to damage, disrupt, or gain unauthorized access to systems.", tag: "Threats", why: "Malware is the umbrella term. Viruses, worms, Trojans, ransomware, spyware are all malware — they differ by how they spread and what they do.", hook: "Malware = the umbrella term. Virus, worm, Trojan, ransomware — all malware, just different delivery mechanisms." },
  { id: 19, front: "Name three common types of malware.", back: "Viruses, worms, and Trojans are classic malware types.", tag: "Threats", why: "Know the distinction: viruses need a host file and user action; worms self-propagate across networks; Trojans pretend to be legitimate software. Many real attacks combine these traits.", hook: "VWT = Virus, Worm, Trojan. The classic three. Each spreads differently — that's the key distinction." },
  { id: 20, front: "What is a virus?", back: "Malware that attaches to a host file and requires user action to spread.", tag: "Threats", why: "Viruses need a carrier and a trigger — a user opening an infected file, running a macro. This is why 'don't open attachments' is still meaningful advice.", hook: "Virus = needs a host (like the flu needs a person). Requires user action to spread." },
  { id: 21, front: "What is a worm?", back: "Self-replicating malware that spreads across networks without user action.", tag: "Threats", why: "Worms are dangerous because they don't wait for clicks. WannaCry spread worldwide in hours because it exploited a network vulnerability automatically. Patching matters here.", hook: "Worm = crawls on its own. No host needed. WannaCry spread globally in hours because it was a worm." },
  { id: 22, front: "What is a Trojan horse?", back: "Malware disguised as legitimate software that performs malicious actions when run.", tag: "Threats", why: "Trojans rely on deception, not exploitation. The user invites it in thinking it's a game, tool, or update. This is why software source matters — official stores reduce Trojan risk.", hook: "Trojan = the wooden horse. Disguised as a gift, opens the gates from the inside." },
  { id: 23, front: "What is ransomware?", back: "Malware that encrypts data and demands payment, typically for a decryption key.", tag: "Threats", why: "Ransomware attacks availability and confidentiality at once. Modern variants also steal data first, then encrypt — so paying for decryption doesn't stop the public leak.", hook: "Ransomware = digital kidnapping. 'Pay us and you get your data back' — except modern variants also leak it." },
  { id: 24, front: "What is spyware?", back: "Malware that secretly collects information about a user or system and sends it to an attacker.", tag: "Threats", why: "Spyware targets confidentiality. Keyloggers, credential stealers, and tracking software fall here. Often bundled with 'free' software, which is why vetting downloads matters.", hook: "Spyware = the wiretap. Sits quietly, listens, sends what it hears back to the attacker." },
  { id: 25, front: "What is adware?", back: "Software that automatically displays or downloads advertising, often unwanted and sometimes malicious.", tag: "Threats", why: "Adware is the lowest tier of threat but a gateway — it often comes bundled with spyware or as the first stage of a longer compromise chain.", hook: "Adware = the obnoxious billboard truck following you around. Annoying alone, often a gateway to worse." },
  { id: 26, front: "What is social engineering?", back: "Manipulating people into revealing information or performing actions that compromise security.", tag: "Threats", why: "Social engineering attacks the human, not the system. It's effective because policies can be bypassed by a convincing phone call. Training is the primary defense.", hook: "Social engineering = hacking the human, not the system. The firewall doesn't stop a phone call." },
  { id: 27, front: "Give two examples of social engineering attacks.", back: "Phishing emails and pretexting phone calls are common social engineering techniques.", tag: "Threats", why: "Phishing uses email at scale; pretexting builds a believable false scenario (e.g., 'IT support calling about your account'). Both bypass technical controls by targeting trust.", hook: "Phishing email + pretexting phone call = the two classic social engineering moves. Email at scale, phone for precision." },
  { id: 28, front: "What is phishing?", back: "Fraudulent messages that appear to come from a trusted source to trick users into revealing sensitive data.", tag: "Threats", why: "Phishing is volume-based — send to thousands, hope a few click. Look for urgency, mismatched URLs, and unexpected requests. It's the entry point for most major breaches.", hook: "Phishing = casting a wide net. Send to 10,000, hope a few bite. Volume game." },
  { id: 29, front: "What is spear phishing?", back: "A highly targeted phishing attack aimed at a specific person or organization.", tag: "Threats", why: "Spear phishing is researched and personalized — the attacker knows your name, role, and recent projects. Much harder to spot because the details check out.", hook: "Spear phishing = aimed at one fish. Researched, personalized, harder to spot." },
  { id: 30, front: "What is whaling in security?", back: "A phishing attack targeting high-level executives or other highly privileged individuals.", tag: "Threats", why: "Whaling targets the 'big fish' — CEOs, CFOs. The payoff is huge (wire transfers, M&A data), so attackers invest more research. Executive training is critical.", hook: "Whaling = hunting the big fish. CEOs and CFOs. Payoff is huge, so attackers invest more." },
  { id: 31, front: "What is tailgating (piggybacking)?", back: "Following an authorized person into a secure area without using your own credentials.", tag: "Physical", why: "Tailgating exploits politeness — holding the door is the cultural default. Mantraps, badge readers per door, and security culture training counter this.", hook: "Tailgating = riding into the parking garage on someone else's badge swipe. Politeness exploited." },
  { id: 32, front: "What is shoulder surfing?", back: "Looking over someone's shoulder to capture sensitive information such as passwords.", tag: "Physical", why: "Low-tech, high-impact. Privacy screens, positioning awareness, and not typing passwords in public spaces are simple defenses that get overlooked.", hook: "Shoulder surfing = the person 'innocently' standing behind you at the ATM. Low-tech, high-impact." },
  { id: 33, front: "What is a Denial of Service (DoS) attack?", back: "An attack that attempts to make a system or service unavailable to its users.", tag: "Threats", why: "DoS attacks the availability leg of CIA. The goal isn't to steal — it's to disrupt. Resource exhaustion, application bugs, or network flooding are common methods.", hook: "DoS = one person blocking the only door to the store. Nobody can shop." },
  { id: 34, front: "What is a Distributed Denial of Service (DDoS) attack?", back: "A DoS attack launched from many compromised systems at once.", tag: "Threats", why: "DDoS multiplies DoS by using botnets — thousands of infected machines hitting one target. It's hard to block because traffic looks distributed and 'legitimate'.", hook: "DDoS = a flash mob blocking every door at once. Distributed = many sources, much harder to block." },
  { id: 35, front: "What is an insider threat?", back: "A security risk that originates from people within the organization, such as employees or contractors.", tag: "Threats", why: "Insiders already have access — they bypass the perimeter by definition. Threats can be malicious (theft, sabotage) or accidental (clicking phishing). Hardest to detect.", hook: "Insider threat = the employee with the keys already. They bypass the perimeter by definition." },
  { id: 36, front: "What are administrative (managerial) controls?", back: "Policies, procedures, and processes that manage how people behave regarding security.", tag: "Controls", why: "Administrative controls are the paper layer: policies, training, background checks, hiring practices. They define what's expected before any technology is deployed.", hook: "Admin controls = the rulebook. Policies, training, hiring — paper, not technology." },
  { id: 37, front: "What are technical (logical) controls?", back: "Security mechanisms implemented through technology, such as firewalls, encryption, and access controls.", tag: "Controls", why: "Technical controls are what enforce the policies. They're the firewall rules, the encryption algorithms, the MFA prompts. They scale where humans can't.", hook: "Technical controls = the locks and alarms. Firewalls, encryption, MFA — technology enforcing the rules." },
  { id: 38, front: "What are physical controls?", back: "Security measures that protect physical locations and hardware, such as locks, cameras, and guards.", tag: "Controls", why: "If someone walks out with the server, encryption doesn't help. Physical controls are easy to forget in a cloud-first world but still vital for offices, datacenters, and devices.", hook: "Physical controls = the building itself. Doors, cameras, guards. Encryption doesn't help if someone walks out with the server." },
  { id: 39, front: "What is a preventive control?", back: "A control designed to stop an incident from occurring, such as access controls or training.", tag: "Controls", why: "Preventive = before the fact. The goal is to keep the bad event from happening. Locks, encryption, and patches are preventive — they make the attack fail outright.", hook: "Preventive = the lock on the door (stops the break-in)." },
  { id: 40, front: "What is a detective control?", back: "A control that identifies or detects that an incident has occurred, such as logs or IDS.", tag: "Controls", why: "Detective = during/after the fact. You can't prevent everything, so you need to know when something got through. Logs, SIEM alerts, and audits are detective.", hook: "Detective = the camera that records the break-in (you find out it happened)." },
  { id: 41, front: "What is a corrective control?", back: "A control that restores systems after an incident, such as backups or patching.", tag: "Controls", why: "Corrective = recovery. Once the incident is detected, corrective controls fix the damage and close the hole. Backups restore data; patches close the vulnerability.", hook: "Corrective = the locksmith who replaces the broken lock (restores the protection)." },
  { id: 42, front: "What is a deterrent control?", back: "A control that discourages potential attackers, such as warning signs or visible cameras.", tag: "Controls", why: "Deterrents work on the attacker's decision-making, not their capability. A visible camera might not stop a determined attacker but does discourage opportunists.", hook: "Deterrent = the 'Beware of Dog' sign (changes the attacker's mind before they try)." },
  { id: 43, front: "What is a compensating control?", back: "An alternative control used when the primary recommended control cannot be implemented.", tag: "Controls", why: "Sometimes you can't implement the ideal control (cost, technical limits). A compensating control achieves a similar protection level by other means — common in PCI DSS compliance.", hook: "Compensating = the night watchman because the alarm system isn't installed yet (alternative when the primary control isn't available)." },
  { id: 44, front: "Define an access control policy.", back: "A high-level document that states who may access which resources under what conditions.", tag: "Governance", why: "Access control policy is the 'why' — the business rules. Then standards say 'use RBAC', procedures say 'here's how to request a role', and tech enforces it.", hook: "Access control policy = 'who gets keys to which rooms, and when.' The business rules above the technology." },
  { id: 45, front: "What is separation of duties?", back: "Splitting critical tasks among multiple people so no single person has full control.", tag: "Governance", why: "Separation of duties prevents fraud and error. The person who requests a payment shouldn't also approve it. Two people = collusion required = much harder to commit fraud.", hook: "Separation of duties = no single person can both request AND approve the payment. Two-key launch system." },
  { id: 46, front: "What is job rotation?", back: "Periodically moving employees between roles to reduce fraud risk and improve cross-training.", tag: "Governance", why: "Job rotation surfaces fraud — a replacement is likely to notice irregularities the original was hiding. It also reduces single-points-of-failure when someone leaves.", hook: "Job rotation = swap roles every year. Replacements notice irregularities the original was hiding." },
  { id: 47, front: "What is mandatory vacation and why is it used?", back: "Required time away from work to help detect fraud or misuse that might only show when someone is absent.", tag: "Governance", why: "Many frauds require constant maintenance — fake invoices that need re-routing, books that need cooking. A two-week absence breaks the cycle and exposes the scheme.", hook: "Mandatory vacation = the fraud usually requires constant maintenance. Two weeks away breaks the cycle." },
  { id: 48, front: "What is configuration management?", back: "The process of establishing and maintaining consistent, secure settings for systems and devices.", tag: "Operations", why: "Config drift is a silent killer — servers that start identical end up wildly different after years of one-off changes. Config management keeps them aligned to a known-good baseline.", hook: "Configuration management = keeping all servers identical to a known-good blueprint. Without it, they drift apart over time." },
  { id: 49, front: "What is change management?", back: "A formal process for requesting, reviewing, approving, and documenting changes to systems.", tag: "Operations", why: "Most outages come from changes, not attacks. Change management forces review before action — what's changing, why, rollback plan, who approved it. Slows you down on purpose.", hook: "Change management = 'no changes without a ticket.' Slows you down on purpose — most outages come from changes." },
  { id: 50, front: "What is patch management?", back: "The process of acquiring, testing, and deploying updates to software and systems to fix vulnerabilities.", tag: "Operations", why: "Patching is the highest-ROI security activity. Most breaches exploit vulnerabilities that had patches available. Test in staging first — patches sometimes break things.", hook: "Patch management = the dental cleaning. Routine, slightly painful, prevents catastrophic problems later." },
  { id: 51, front: "What is a baseline configuration?", back: "A documented secure starting configuration for systems that all deployments should match.", tag: "Operations", why: "A baseline is your 'known good' — what every new server should look like before it goes live. CIS Benchmarks and DISA STIGs are public baselines you can adopt.", hook: "Baseline = the recipe. Every new server is baked from the same recipe, so they all start identical and secure." },
  { id: 52, front: "What is an information security policy?", back: "A top-level statement of management intent and direction for protecting information.", tag: "Governance", why: "The policy is the constitution. It's short, signed by leadership, and rarely changes. Standards, procedures, and guidelines flow from it. If it's longer than a few pages, it's probably a standard, not a policy.", hook: "Policy = the Constitution. Short, signed by leadership, rarely changes." },
  { id: 53, front: "What is an information security standard?", back: "A specific, mandatory rule or requirement supporting a policy, such as password length.", tag: "Governance", why: "Standards translate policy into specifics. Policy: 'Protect access to systems.' Standard: 'Passwords must be 14+ characters, MFA required.' Standards are mandatory and measurable.", hook: "Standard = the speed limit sign. Specific, mandatory, measurable. 'Passwords must be 14+ characters.'" },
  { id: 54, front: "What is a procedure in security governance?", back: "Step-by-step instructions that describe exactly how to carry out a process or task.", tag: "Governance", why: "Procedures are the how-to. They turn standards into actions someone can actually execute: 'To reset a password: 1) verify identity, 2) log into AD, 3)...'. Specific to tools and roles.", hook: "Procedure = the IKEA instructions. Step-by-step, specific to tools. 'To reset a password: step 1...'" },
  { id: 55, front: "What is a guideline in security governance?", back: "Recommended but not mandatory advice meant to help implement policies and standards.", tag: "Governance", why: "Guidelines are suggestions — best practices, not requirements. They give people direction without locking them in. Policy = must, standard = must, procedure = how, guideline = should.", hook: "Guideline = the chef's suggestion. Recommended, not required. 'Should' not 'must.'" },
  { id: 56, front: "What is authentication?", back: "Verifying that a user or system is who they claim to be.", tag: "IAM", why: "Authentication answers 'who are you?' It happens before any access decision. Login = authentication. The next step (authorization) decides what you can do once authenticated.", hook: "Authentication = the bouncer checking your ID at the door. 'Who are you?'" },
  { id: 57, front: "What is authorization?", back: "Determining what an authenticated user or system is allowed to do.", tag: "IAM", why: "Authorization answers 'what are you allowed to do?' It happens after authentication. Permissions, ACLs, role membership — all authorization. You can be authenticated but unauthorized.", hook: "Authorization = the wristband colors at the venue. 'What are you allowed to do now that you're in?'" },
  { id: 58, front: "What is accounting (auditing) in IAM?", back: "Tracking and recording user activities such as logins, resource access, and changes.", tag: "IAM", why: "Accounting (sometimes called auditing) is the third A in AAA. It creates the record needed for incident investigation, compliance, and accountability — who did what, when.", hook: "Accounting = the security camera recording who went where and when. The audit trail." },
  { id: 59, front: "What are the three classic authentication factors?", back: "Something you know, something you have, and something you are.", tag: "IAM", why: "These are the categories — not the count. Two passwords is still one factor (both 'know'). MFA requires factors from DIFFERENT categories, which is why password + SMS code qualifies.", hook: "Know / Have / Are = the three factor families. Different families = MFA. Two passwords ≠ MFA (both are 'know')." },
  { id: 60, front: "Give an example of something you know.", back: "Passwords or PINs are examples of knowledge-based factors.", tag: "IAM", why: "Knowledge factors are the weakest — they can be guessed, stolen, or phished. Security questions are also 'something you know,' and often weaker than passwords because answers are guessable.", hook: "Know = password, PIN, security question answer. Weakest factor — can be guessed, phished, or stolen." },
  { id: 61, front: "Give an example of something you have.", back: "Smart cards, hardware tokens, or mobile authentication apps are possession factors.", tag: "IAM", why: "Possession factors are stronger because they require physical access. Hardware tokens (YubiKeys) resist phishing better than SMS, which can be intercepted via SIM swap attacks.", hook: "Have = phone, smart card, hardware token. Physical possession required, stronger than 'know.'" },
  { id: 62, front: "Give an example of something you are.", back: "Fingerprints, facial recognition, and iris scans are biometric factors.", tag: "IAM", why: "Biometrics are convenient but have a downside — you can't change your fingerprint if it's compromised. Best used as one factor alongside a password or token, not alone.", hook: "Are = fingerprint, face, iris. Convenient but you can't change your fingerprint if it leaks." },
  { id: 63, front: "What is multi-factor authentication (MFA)?", back: "Using two or more different authentication factor types to verify identity.", tag: "IAM", why: "MFA blocks the vast majority of credential-based attacks. Even if your password is phished, the attacker still needs the second factor. The key word is 'different' factor TYPES.", hook: "MFA = belt AND suspenders, from different drawers. Different factor TYPES, not just two passwords." },
  { id: 64, front: "What is role-based access control (RBAC)?", back: "Assigning permissions to roles, and then assigning users to those roles.", tag: "IAM", why: "RBAC scales because you manage roles, not individuals. A new nurse gets the 'Nurse' role with all its permissions automatically. Removing access when someone leaves is one role unassignment.", hook: "RBAC = the hospital. Nurse role gets nurse permissions automatically. New nurse hired? Assign the role, done." },
  { id: 65, front: "What is discretionary access control (DAC)?", back: "An access model where the data owner decides who can access their resources.", tag: "IAM", why: "DAC is what you experience in Google Drive — you own the doc, you decide who shares it. Flexible but risky: owners can over-share, and access decisions are decentralized.", hook: "DAC = Google Drive. You own the doc, you Decide who sees it. D for Discretion of the data owner." },
  { id: 66, front: "What is mandatory access control (MAC)?", back: "A model where a central authority assigns security labels and enforces strict rules.", tag: "IAM", why: "MAC is used in classified environments. Labels like 'Secret' and 'Top Secret' are assigned, and the system enforces 'no read up, no write down' regardless of what the owner wants.", hook: "MAC = the Military. Central authority assigns 'Secret' / 'Top Secret' labels. No one overrides the rules — not even the data owner." },
  { id: 67, front: "What is an access control list (ACL)?", back: "A list attached to an object specifying which subjects can access it and what actions are allowed.", tag: "IAM", why: "ACLs are the implementation under DAC. Each file/folder has its own list. Powerful and granular, but a nightmare to audit at scale — which is why RBAC often replaces direct ACLs.", hook: "ACL = the bouncer's clipboard. Specific names, specific permissions, attached to that specific object." },
  { id: 68, front: "What is single sign-on (SSO)?", back: "A system that allows users to authenticate once and access multiple systems without logging in again.", tag: "IAM", why: "SSO improves user experience AND security: fewer passwords means less reuse and easier MFA enforcement. But the SSO provider becomes a high-value target — if it falls, everything connected falls.", hook: "SSO = the wristband at a festival. Show ID once at the gate, get in everywhere inside without showing it again." },
  { id: 69, front: "What is identity proofing?", back: "The process of verifying that a person's claimed identity actually matches a real individual.", tag: "IAM", why: "Identity proofing happens BEFORE authentication is even possible — at account creation. Driver's license check, video verification, knowledge-based questions about credit history. Skipping this lets attackers create fake accounts.", hook: "Identity proofing = the DMV before they issue the license. You prove you ARE the person, before you ever 'log in.'" },
  { id: 70, front: "What is encryption?", back: "Transforming readable plaintext into unreadable ciphertext to protect confidentiality.", tag: "Crypto", why: "Encryption is the primary tool for confidentiality. It assumes the attacker can see your data — and makes that visibility useless without the key. Strength depends on algorithm AND key management.", hook: "Encryption = the safe. Plaintext goes in, ciphertext comes out. Key opens the safe." },
  { id: 71, front: "What is decryption?", back: "Converting ciphertext back into readable plaintext using a key.", tag: "Crypto", why: "Decryption is the reverse of encryption — same algorithm, same key (symmetric) or matched key (asymmetric). If you lose the key, you lose the data. Key management IS encryption security.", hook: "Decryption = opening the safe with the key. Reverse of encryption." },
  { id: 72, front: "What is symmetric encryption?", back: "An encryption method where the same key is used for both encryption and decryption.", tag: "Crypto", why: "Symmetric is fast — good for bulk data. The challenge is sharing the key: if both parties need it, how do you get it to them securely? This is why symmetric is often paired with asymmetric for key exchange.", hook: "Symmetric = one shared house key. Fast but everyone with the key can both lock and unlock." },
  { id: 73, front: "What is asymmetric encryption?", back: "An encryption method using a public and private key pair for encryption and decryption.", tag: "Crypto", why: "Asymmetric solves the key exchange problem — you can share the public key openly. But it's slow, so it's used for small things (key exchange, signatures), then symmetric takes over for the bulk data.", hook: "Asymmetric = public mailbox slot + private mailbox key. Anyone drops mail in, only you take it out." },
  { id: 74, front: "Give one common use of symmetric encryption.", back: "Encrypting large amounts of data such as files, disks, or VPN tunnels.", tag: "Crypto", why: "AES (a symmetric algorithm) protects everything from your hard drive (BitLocker, FileVault) to your HTTPS sessions (after the asymmetric handshake). Speed matters at volume.", hook: "Symmetric → bulk data. Your hard drive (BitLocker), your VPN tunnel. Fast." },
  { id: 75, front: "Give one common use of asymmetric encryption.", back: "Secure key exchange, digital signatures, and TLS certificates often use asymmetric cryptography.", tag: "Crypto", why: "Every HTTPS connection starts with asymmetric crypto — the server presents a certificate, you verify it, you exchange a symmetric key, then the rest of the session is symmetric. Best of both worlds.", hook: "Asymmetric → key exchange + signatures. The TLS handshake before HTTPS, then symmetric takes over." },
  { id: 76, front: "What is hashing?", back: "A one-way function that converts data into a fixed-length value used to verify integrity.", tag: "Crypto", why: "Hashing is NOT encryption — there's no key, no way back. Same input always produces same hash; any change produces a wildly different hash. Used for password storage, file integrity, and signatures.", hook: "Hashing = the blender. Fruit goes in, smoothie comes out — same fruit always makes same smoothie, but you can't un-blend it." },
  { id: 77, front: "What is a digital signature?", back: "A cryptographic mechanism that provides integrity and non-repudiation using a private key.", tag: "Crypto", why: "A signature hashes the message, then encrypts the hash with the SENDER'S private key. Anyone with the public key can verify it. This proves both that the message wasn't changed AND who signed it.", hook: "Digital signature = a notary stamp + tamper-evident seal. Proves WHO signed it AND that nothing changed since." },
  { id: 78, front: "What is a digital certificate?", back: "An electronic document that binds a public key to an identity, signed by a certificate authority.", tag: "Crypto", why: "A certificate answers 'whose public key is this really?' The CA's signature is what you trust. Your browser trusts a list of root CAs; everything else chains up to one of them.", hook: "Digital certificate = a passport. Binds your face (public key) to your name (identity), signed by a trusted authority (CA)." },
  { id: 79, front: "What is a public key infrastructure (PKI)?", back: "The system of hardware, software, policies, and procedures used to manage digital certificates and keys.", tag: "Crypto", why: "PKI isn't just technology — it's the whole governance system: who issues certs, how identity is verified, how revoked certs are tracked. Without PKI, certificates would be unverifiable.", hook: "PKI = the whole passport system. Issuing authorities, revocation lists, governance — not just the certificates themselves." },
  { id: 80, front: "What is a firewall?", back: "A device or software that monitors and controls network traffic based on predetermined security rules.", tag: "Network", why: "Firewalls enforce a boundary. Traditional firewalls work by IP/port; modern next-gen firewalls inspect application content. They're necessary but not sufficient — they don't stop attacks coming through allowed traffic.", hook: "Firewall = the bouncer with a guest list. Checks each packet against the rules, lets approved ones through." },
  { id: 81, front: "What is a demilitarized zone (DMZ)?", back: "A network segment that sits between an internal network and the internet and hosts public-facing services.", tag: "Network", why: "The DMZ is a buffer zone. Web servers and email gateways go here because they MUST be reachable from the internet — but you don't want them on the same network as your databases. If the DMZ falls, your internals don't.", hook: "DMZ = the lobby of a secure building. Visitors allowed, but they can't get past the lobby into the offices." },
  { id: 82, front: "What is an intrusion detection system (IDS)?", back: "A system that monitors network or host activity for signs of malicious behavior and alerts.", tag: "Network", why: "IDS is detective — it watches and warns. Signature-based IDS catches known attacks; anomaly-based catches unusual behavior. Either way, IDS only ALERTS — humans (or other systems) must respond.", hook: "IDS = the smoke alarm. Detects, alerts, but doesn't put out the fire. Watch-only." },
  { id: 83, front: "What is an intrusion prevention system (IPS)?", back: "A system that monitors traffic like an IDS but can automatically block or reject malicious activity.", tag: "Network", why: "IPS is IDS + action. It sits inline, so it can drop bad traffic in real time. The tradeoff: false positives now block real users. Tuning matters more for IPS than IDS.", hook: "IPS = the sprinkler system. Detects AND acts — drops bad traffic in real time. Can also drown legit visitors if mis-tuned." },
  { id: 84, front: "What is network segmentation?", back: "Dividing a network into smaller segments to improve performance and limit the spread of attacks.", tag: "Network", why: "Segmentation contains breaches. If everything is one flat network, ransomware spreads everywhere. VLANs, subnets, and microsegmentation (zero trust) all serve this purpose.", hook: "Segmentation = watertight compartments in a ship. One breach floods one section, not the whole vessel." },
  { id: 85, front: "What is a VPN and what does it provide?", back: "A Virtual Private Network that creates an encrypted tunnel to protect data in transit over untrusted networks.", tag: "Network", why: "VPNs solve the 'public Wi-Fi' problem — your traffic is encrypted from your device to the VPN server, so the coffee shop can't sniff it. They also let you appear to be inside a private network from anywhere.", hook: "VPN = a private tunnel through the public street. Coffee shop Wi-Fi can't see what's inside the tunnel." },
  { id: 86, front: "What is endpoint hardening?", back: "Securing individual devices by removing unnecessary services, applying patches, and enforcing secure settings.", tag: "Operations", why: "Hardening shrinks attack surface on the device itself. Disable unused services, close ports, remove default accounts, apply baseline configs. The fewer ways in, the fewer attacks succeed.", hook: "Hardening = stripping the car for racing. Remove every feature you don't need, harder for attackers to find a way in." },
  { id: 87, front: "What is logging and monitoring?", back: "Recording system and user activities and reviewing them to detect suspicious or unauthorized behavior.", tag: "Operations", why: "Logs without monitoring are just storage. The value comes from active review — SIEM, alerting, correlation. Most breaches sit undetected for months because logs existed but no one was watching.", hook: "Logging without monitoring = a security camera nobody watches. Recording exists, but no one acts on it." },
  { id: 88, front: "What is an incident in information security?", back: "An event that actually or potentially jeopardizes the confidentiality, integrity, or availability of information.", tag: "Operations", why: "Note 'or potentially' — an incident doesn't require confirmed damage. A failed login attempt from a hostile country at 3am is an event; if it succeeds, it's an incident even if you don't yet know what they did.", hook: "Incident = something COULD HAVE compromised CIA. Doesn't need confirmed damage — potential is enough." },
  { id: 89, front: "What is incident response?", back: "The organized approach for detecting, analyzing, containing, eradicating, and recovering from security incidents.", tag: "Operations", why: "The standard phases (NIST): Preparation, Detection/Analysis, Containment, Eradication, Recovery, Lessons Learned. Skipping prep means scrambling during the incident — the worst time to figure things out.", hook: "IR phases = 'PICERL' — Preparation, Identification, Containment, Eradication, Recovery, Lessons learned. Memorize the order." },
  { id: 90, front: "What is business continuity planning (BCP)?", back: "Preparing procedures and resources to keep essential operations running during a disruption.", tag: "Business", why: "BCP is broader than IT — it covers people, facilities, suppliers. The question it answers: 'If our main office burns down, how does the business keep functioning tomorrow?'", hook: "BCP = the whole-business plan. 'If the office burns down, how do we still operate tomorrow?' Beyond IT." },
  { id: 91, front: "What is disaster recovery (DR)?", back: "Plans and processes to restore IT systems and data after a major outage or disaster.", tag: "Business", why: "DR is the IT subset of BCP — focused specifically on technology restoration. Key metrics: RTO (how fast to recover) and RPO (how much data can you afford to lose). These drive backup strategy.", hook: "DR = the IT subset of BCP. RTO = how fast to recover. RPO = how much data can we lose. These drive backup strategy." },
  { id: 92, front: "What is the main privacy goal of HIPAA?", back: "To protect the confidentiality and security of protected health information (PHI) in healthcare entities.", tag: "Laws", why: "HIPAA covers covered entities (providers, plans, clearinghouses) and their business associates. Given your nursing background — every clinical system you've used has been HIPAA-shaped, even when it wasn't named that way.", hook: "HIPAA = your nursing shift. Every patient chart you've touched was HIPAA-protected, even when no one named it." },
  { id: 93, front: "What does PCI DSS regulate?", back: "Security requirements for organizations that store, process, or transmit payment card data.", tag: "Laws", why: "PCI DSS is actually an industry standard, not a law — but it's enforced by contracts with card brands (Visa, Mastercard). Non-compliance = lose ability to take card payments. Often more rigorous than actual laws.", hook: "PCI DSS = card brand contract law. Not a government law — but break it and you lose the ability to take cards." },
  { id: 94, front: "What is the main focus of FERPA?", back: "Protecting the privacy of student education records in educational institutions.", tag: "Laws", why: "FERPA applies to schools receiving federal funding. It controls who can see a student's records and gives students (or parents, if under 18) the right to inspect them. Relevant to your WGU experience too.", hook: "FERPA = your WGU student portal. Your transcript is FERPA-protected. F for 'Family Educational Rights' — students 18+ are the owners." },
  { id: 95, front: "What is the purpose of an acceptable use policy (AUP)?", back: "To define permitted and prohibited uses of an organization's systems and networks.", tag: "Laws", why: "The AUP is what makes 'misuse' actionable. Without one, an employee can argue they didn't know personal crypto mining was forbidden. The AUP also typically waives privacy expectations on company systems.", hook: "AUP = the 'don't crypto-mine on company laptops' rulebook. Without one, nothing is technically forbidden." },
  { id: 96, front: "What is security awareness training?", back: "Education that teaches users how to recognize and avoid common security threats such as phishing.", tag: "Training", why: "Training is the cheapest control with the highest ROI for human-targeted attacks. Best practice: frequent, short, scenario-based — and tested with simulated phishing campaigns.", hook: "Security awareness training = teaching the humans not to click. Cheapest control, highest ROI on phishing." },
  { id: 97, front: "What is the goal of a security audit?", back: "To review and evaluate whether security controls are designed and operating effectively.", tag: "Governance", why: "Audits verify what you THINK is happening matches what IS happening. Internal audits catch issues early; external audits provide independent assurance to regulators, customers, and the board.", hook: "Audit = the surprise health inspection. Verifies what you THINK is happening matches what IS happening." },
  { id: 98, front: "What is vendor or third-party risk?", back: "Risk introduced when external organizations connect to or process data for your systems.", tag: "Governance", why: "Your security is only as strong as your weakest vendor. Target's massive 2013 breach started through an HVAC vendor. Third-party risk assessments and contracts (with security clauses) are essential.", hook: "Third-party risk = Target's HVAC vendor. Your security is only as strong as your weakest connected vendor." },
  { id: 99, front: "Why are backups important for security?", back: "They allow restoration of data after incidents such as ransomware, hardware failure, or accidental deletion.", tag: "Operations", why: "Backups are your last line of defense against ransomware. Key: backups must be tested (untested backups often fail) AND isolated (ransomware now targets backup systems first). 3-2-1 rule: 3 copies, 2 media types, 1 offsite.", hook: "Backups = the seatbelt. Boring until you need them. 3-2-1 rule: 3 copies, 2 media, 1 offsite." },
  { id: 100, front: "Why is keeping software updated a key security practice?", back: "Updates patch known vulnerabilities, reducing the chance that attackers can exploit them.", tag: "Operations", why: "Most successful attacks exploit known, patched vulnerabilities — not zero-days. The window between patch release and exploit attempts has shrunk to hours. Timely patching is the single highest-impact security activity.", hook: "Patching = brushing your teeth. Boring, daily, prevents catastrophic problems later. Most breaches exploit KNOWN vulnerabilities." },
];

// ----------------------------------------------------------------------------
// HELPER FUNCTIONS
// ----------------------------------------------------------------------------

// Get all unique tags from the card set, sorted alphabetically
function getAllTags(cards) {
  const tagSet = new Set(cards.map(c => c.tag));
  return Array.from(tagSet).sort();
}

// Fisher-Yates shuffle - guarantees uniform random distribution
// We make a copy so we don't mutate the original array
function shuffleArray(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Filter cards by active tags. If no tags are active, show all cards.
function filterByTags(cards, activeTags) {
  if (activeTags.length === 0) return cards;
  return cards.filter(c => activeTags.includes(c.tag));
}

// Generate 3 wrong answers for quiz mode by picking other cards from the
// same deck. Same-tag distractors are preferred (more challenging), then we
// fall back to any tag if not enough same-tag options exist.
function generateQuizOptions(correctCard, allCards) {
  const sameTag = allCards.filter(c => c.id !== correctCard.id && c.tag === correctCard.tag);
  const otherTag = allCards.filter(c => c.id !== correctCard.id && c.tag !== correctCard.tag);
  const shuffledSame = shuffleArray(sameTag);
  const shuffledOther = shuffleArray(otherTag);
  const distractors = [...shuffledSame, ...shuffledOther].slice(0, 3);
  const options = shuffleArray([correctCard, ...distractors]);
  return options;
}

// Tag color mapping - keeps tag chips visually consistent across the app
function getTagStyle(tag) {
  const styles = {
    Principles: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Risk: 'bg-amber-50 text-amber-700 border-amber-200',
    Threats: 'bg-rose-50 text-rose-700 border-rose-200',
    Physical: 'bg-orange-50 text-orange-700 border-orange-200',
    Controls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Governance: 'bg-violet-50 text-violet-700 border-violet-200',
    Operations: 'bg-sky-50 text-sky-700 border-sky-200',
    IAM: 'bg-teal-50 text-teal-700 border-teal-200',
    Crypto: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    Network: 'bg-blue-50 text-blue-700 border-blue-200',
    Business: 'bg-stone-50 text-stone-700 border-stone-200',
    Laws: 'bg-red-50 text-red-700 border-red-200',
    Training: 'bg-lime-50 text-lime-700 border-lime-200',
  };
  return styles[tag] || 'bg-slate-50 text-slate-700 border-slate-200';
}

// ----------------------------------------------------------------------------
// PERSISTENT STORAGE HELPERS
// ----------------------------------------------------------------------------
// We use the browser's localStorage to remember progress between sessions.
// localStorage stores strings only, so we JSON-encode values going in and
// JSON-decode them coming out. Keys are prefixed "d827_" so this app doesn't
// collide with anything else stored by your browser.
//
// Note: localStorage is per-domain and per-browser. If you visit on a
// different device or clear browser data, you'll start fresh.

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    // Storage might be unavailable (private browsing, quota exceeded, etc.)
    console.warn('Storage load failed for', key, err);
    return fallback;
  }
}

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Storage save failed for', key, err);
  }
}

// ----------------------------------------------------------------------------
// LEITNER BOX SYSTEM
// ----------------------------------------------------------------------------
// Spaced repetition using 5 boxes. New cards start in box 1. Correct answers
// move a card up one box; incorrect answers send it back to box 1. Lower
// boxes are reviewed more frequently than higher ones. This naturally focuses
// study time on what you don't know yet.

const LEITNER_BOX_COUNT = 5;

// Box weighting - lower boxes appear more often in the review queue.
// Box 1: appears 5x as often as Box 5.
function buildLeitnerQueue(cards, boxMap) {
  const queue = [];
  cards.forEach(card => {
    const box = boxMap[card.id] || 1;
    const weight = LEITNER_BOX_COUNT - box + 1; // box 1 -> weight 5, box 5 -> weight 1
    for (let i = 0; i < weight; i++) {
      queue.push(card);
    }
  });
  return shuffleArray(queue);
}

// ----------------------------------------------------------------------------
// MAIN APP COMPONENT
// ----------------------------------------------------------------------------

export default function App() {
  // mode: 'flip' | 'quiz' | 'leitner'
  const [mode, setMode] = useState('flip');

  // Tag filters - cards matching ANY active tag are shown.
  // Empty array means show all tags. Loaded from localStorage on first render.
  const [activeTags, setActiveTags] = useState(() => loadFromStorage('d827_active_tags', []));

  // Shared card-navigation state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Quiz mode state
  const [quizOptions, setQuizOptions] = useState([]);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [quizScore, setQuizScore] = useState(() => loadFromStorage('d827_quiz_score', { correct: 0, total: 0 }));
  const [showQuizResult, setShowQuizResult] = useState(false);

  // Leitner mode state - boxMap is { cardId: boxNumber }.
  // We use lazy initial state (passing a function to useState) so the
  // localStorage read only runs once at mount, not on every re-render.
  const [boxMap, setBoxMap] = useState(() => loadFromStorage('d827_leitner_boxes', {}));
  const [leitnerQueue, setLeitnerQueue] = useState([]);
  const [leitnerReveal, setLeitnerReveal] = useState(false);

  // The filtered list of cards based on active tag filters
  const filteredCards = useMemo(
    () => filterByTags(CARDS, activeTags),
    [activeTags]
  );

  // The card list we're actually studying - shuffled once per filter change
  // for flip mode, or per Leitner reset.
  const [studyDeck, setStudyDeck] = useState([]);

  // Rebuild study deck whenever mode or filters change
  useEffect(() => {
    if (mode === 'leitner') {
      const queue = buildLeitnerQueue(filteredCards, boxMap);
      setLeitnerQueue(queue);
      setStudyDeck(queue);
    } else {
      setStudyDeck(shuffleArray(filteredCards));
    }
    setCurrentIndex(0);
    setIsFlipped(false);
    setLeitnerReveal(false);
    setSelectedAnswer(null);
    setShowQuizResult(false);
  }, [mode, activeTags, filteredCards.length]); // eslint-disable-line react-hooks/exhaustive-deps

  // Generate quiz options when the card changes in quiz mode
  useEffect(() => {
    if (mode === 'quiz' && studyDeck.length > 0 && currentIndex < studyDeck.length) {
      const opts = generateQuizOptions(studyDeck[currentIndex], CARDS);
      setQuizOptions(opts);
      setSelectedAnswer(null);
      setShowQuizResult(false);
    }
  }, [mode, currentIndex, studyDeck]);

  // Persist state changes to localStorage. Each effect runs whenever its
  // dependency changes, including the very first render - but since we now
  // lazy-initialize from storage, the initial write just re-saves what we
  // already loaded, which is a no-op in effect.
  useEffect(() => {
    saveToStorage('d827_leitner_boxes', boxMap);
  }, [boxMap]);

  useEffect(() => {
    saveToStorage('d827_quiz_score', quizScore);
  }, [quizScore]);

  useEffect(() => {
    saveToStorage('d827_active_tags', activeTags);
  }, [activeTags]);

  const currentCard = studyDeck[currentIndex];

  // ----- Navigation handlers -----
  const goNext = useCallback(() => {
    if (currentIndex < studyDeck.length - 1) {
      setCurrentIndex(i => i + 1);
      setIsFlipped(false);
      setLeitnerReveal(false);
    } else {
      // Wrap around to beginning, reshuffle for variety
      setStudyDeck(shuffleArray(filteredCards));
      setCurrentIndex(0);
      setIsFlipped(false);
      setLeitnerReveal(false);
    }
  }, [currentIndex, studyDeck.length, filteredCards]);

  // Go back to the previous card. We wrap to the end of the deck if we're
  // already at the first card so navigation never dead-ends. State for
  // flipping/revealing/quiz-result is cleared so you see the previous card
  // fresh, not stuck on its answer.
  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(i => i - 1);
    } else {
      setCurrentIndex(studyDeck.length - 1);
    }
    setIsFlipped(false);
    setLeitnerReveal(false);
    setSelectedAnswer(null);
    setShowQuizResult(false);
  }, [currentIndex, studyDeck.length]);

  // ----- Tag filter handlers -----
  const toggleTag = (tag) => {
    setActiveTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const clearTags = () => setActiveTags([]);

  // ----- Quiz handlers -----
  const handleQuizAnswer = (selectedCard) => {
    if (showQuizResult) return; // Already answered
    setSelectedAnswer(selectedCard);
    setShowQuizResult(true);
    const isCorrect = selectedCard.id === currentCard.id;
    setQuizScore(prev => ({
      correct: prev.correct + (isCorrect ? 1 : 0),
      total: prev.total + 1,
    }));
  };

  const resetQuizScore = () => {
    setQuizScore({ correct: 0, total: 0 });
    saveToStorage('d827_quiz_score', { correct: 0, total: 0 });
  };

  // ----- Leitner handlers -----
  const handleLeitnerAnswer = (knewIt) => {
    const cardId = currentCard.id;
    const currentBox = boxMap[cardId] || 1;
    const newBox = knewIt
      ? Math.min(currentBox + 1, LEITNER_BOX_COUNT)
      : 1; // miss sends card back to box 1
    setBoxMap(prev => ({ ...prev, [cardId]: newBox }));
    goNext();
  };

  const resetLeitner = () => {
    setBoxMap({});
    saveToStorage('d827_leitner_boxes', {});
  };

  // Stats for Leitner display - count cards per box
  const leitnerStats = useMemo(() => {
    const counts = [0, 0, 0, 0, 0, 0]; // index 0 = unstudied, 1-5 = boxes
    CARDS.forEach(card => {
      const box = boxMap[card.id] || 0; // 0 = never seen
      counts[box]++;
    });
    return counts;
  }, [boxMap]);

  const allTags = getAllTags(CARDS);

  // ----------------------------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------------------------

  if (!currentCard) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-slate-600">Loading cards...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50" style={{ fontFamily: 'ui-sans-serif, system-ui, -apple-system, sans-serif' }}>
      <div className="max-w-3xl mx-auto px-4 py-6">

        {/* ============================================== */}
        {/* HEADER                                        */}
        {/* ============================================== */}
        <header className="mb-6">
          <div className="flex items-baseline justify-between mb-1">
            <h1 className="text-2xl font-semibold text-slate-900 tracking-tight">D827</h1>
            <span className="text-xs text-slate-500 font-mono">{filteredCards.length} cards</span>
          </div>
          <p className="text-sm text-slate-600">Fundamentals of Information Security · WGU</p>
        </header>

        {/* ============================================== */}
        {/* MODE SWITCHER                                 */}
        {/* ============================================== */}
        <div className="grid grid-cols-3 gap-1.5 mb-4 p-1 bg-white rounded-lg border border-slate-200">
          <ModeButton active={mode === 'flip'} onClick={() => setMode('flip')} icon={<BookOpen size={14} />} label="Flip" />
          <ModeButton active={mode === 'quiz'} onClick={() => setMode('quiz')} icon={<Brain size={14} />} label="Quiz" />
          <ModeButton active={mode === 'leitner'} onClick={() => setMode('leitner')} icon={<Layers size={14} />} label="Spaced" />
        </div>

        {/* ============================================== */}
        {/* FILTER BAR                                    */}
        {/* ============================================== */}
        <div className="bg-white rounded-lg border border-slate-200 mb-4 overflow-hidden">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-full px-4 py-2.5 flex items-center justify-between text-sm text-slate-700 hover:bg-slate-50"
          >
            <span className="flex items-center gap-2">
              <Filter size={14} />
              <span>Tag filters</span>
              {activeTags.length > 0 && (
                <span className="text-xs font-mono bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded">
                  {activeTags.length}
                </span>
              )}
            </span>
            <ChevronRight size={14} className={`transition-transform ${showFilters ? 'rotate-90' : ''}`} />
          </button>

          {showFilters && (
            <div className="px-4 pb-3 pt-1 border-t border-slate-100">
              <div className="flex flex-wrap gap-1.5">
                {allTags.map(tag => {
                  const isActive = activeTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                        isActive
                          ? getTagStyle(tag) + ' ring-2 ring-offset-1 ring-slate-300'
                          : 'bg-white text-slate-500 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
              {activeTags.length > 0 && (
                <button
                  onClick={clearTags}
                  className="text-xs text-slate-500 hover:text-slate-700 mt-2"
                >
                  Clear filters
                </button>
              )}
            </div>
          )}
        </div>

        {/* ============================================== */}
        {/* MODE-SPECIFIC CONTENT                         */}
        {/* ============================================== */}

        {mode === 'flip' && (
          <FlipMode
            card={currentCard}
            isFlipped={isFlipped}
            setIsFlipped={setIsFlipped}
            onNext={goNext}
            onPrev={goPrev}
            position={currentIndex + 1}
            total={studyDeck.length}
          />
        )}

        {mode === 'quiz' && (
          <QuizMode
            card={currentCard}
            options={quizOptions}
            selectedAnswer={selectedAnswer}
            showResult={showQuizResult}
            onAnswer={handleQuizAnswer}
            onNext={goNext}
            onPrev={goPrev}
            score={quizScore}
            onResetScore={resetQuizScore}
            position={currentIndex + 1}
            total={studyDeck.length}
          />
        )}

        {mode === 'leitner' && (
          <LeitnerMode
            card={currentCard}
            revealed={leitnerReveal}
            setRevealed={setLeitnerReveal}
            onAnswer={handleLeitnerAnswer}
            onPrev={goPrev}
            stats={leitnerStats}
            currentBox={boxMap[currentCard.id] || 1}
            isNew={!(currentCard.id in boxMap)}
            onReset={resetLeitner}
          />
        )}

      </div>
    </div>
  );
}

// ----------------------------------------------------------------------------
// MODE BUTTON
// ----------------------------------------------------------------------------
function ModeButton({ active, onClick, icon, label }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-1.5 py-2 px-3 rounded-md text-sm font-medium transition-colors ${
        active
          ? 'bg-slate-900 text-white'
          : 'text-slate-600 hover:bg-slate-50'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

// ----------------------------------------------------------------------------
// FLIP MODE - Classic flashcard study
// ----------------------------------------------------------------------------
function FlipMode({ card, isFlipped, setIsFlipped, onNext, onPrev, position, total }) {
  return (
    <>
      <div className="flex items-center justify-between mb-2 text-xs text-slate-500 font-mono">
        <span>Card {position} of {total}</span>
        <span className={`px-2 py-0.5 rounded-full border ${getTagStyle(card.tag)}`}>{card.tag}</span>
      </div>

      <div
        onClick={() => setIsFlipped(!isFlipped)}
        className="bg-white rounded-xl border border-slate-200 p-6 min-h-[280px] cursor-pointer shadow-sm hover:shadow-md transition-shadow"
      >
        {!isFlipped ? (
          <div className="h-full flex flex-col">
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-3 font-mono">Question</div>
            <p className="text-lg text-slate-900 leading-relaxed">{card.front}</p>
            <div className="mt-auto pt-6 text-xs text-slate-400">Tap to reveal answer →</div>
          </div>
        ) : (
          <div className="h-full flex flex-col">
            <div className="text-xs uppercase tracking-wider text-slate-400 mb-3 font-mono">Answer</div>
            <p className="text-base text-slate-900 leading-relaxed mb-4">{card.back}</p>

            <div className="mt-2 pt-4 border-t border-slate-100">
              <div className="text-xs uppercase tracking-wider text-indigo-600 mb-2 font-mono">Why this matters</div>
              <p className="text-sm text-slate-700 leading-relaxed">{card.why}</p>
            </div>

            <div className="mt-3 p-3 rounded-md bg-amber-50 border border-amber-100">
              <div className="text-xs uppercase tracking-wider text-amber-700 mb-1 font-mono">Memory hook</div>
              <p className="text-sm text-slate-800 leading-relaxed">{card.hook}</p>
            </div>
          </div>
        )}
      </div>

      {/* Three-button nav row: Previous | Flip | Next */}
      <div className="grid grid-cols-3 gap-2 mt-3">
        <button
          onClick={onPrev}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 hover:bg-slate-50"
        >
          <ChevronLeft size={14} />
          Prev
        </button>
        <button
          onClick={() => setIsFlipped(!isFlipped)}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 hover:bg-slate-50"
        >
          <RotateCw size={14} />
          Flip
        </button>
        <button
          onClick={onNext}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800"
        >
          Next
          <ChevronRight size={14} />
        </button>
      </div>
    </>
  );
}

// ----------------------------------------------------------------------------
// QUIZ MODE - Multiple choice with scoring and justification
// ----------------------------------------------------------------------------
function QuizMode({ card, options, selectedAnswer, showResult, onAnswer, onNext, onPrev, score, onResetScore, position, total }) {
  const accuracy = score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0;

  return (
    <>
      <div className="flex items-center justify-between mb-2 text-xs text-slate-500 font-mono">
        <span>Card {position} of {total}</span>
        <div className="flex items-center gap-2">
          <span className="text-slate-700">
            {score.correct}/{score.total} ({accuracy}%)
          </span>
          {score.total > 0 && (
            <button onClick={onResetScore} title="Reset score" className="text-slate-400 hover:text-slate-700">
              <Trash2 size={12} />
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 mb-3">
        <div className="flex items-start justify-between mb-3 gap-3">
          <p className="text-base text-slate-900 leading-relaxed flex-1">{card.front}</p>
          <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full border ${getTagStyle(card.tag)}`}>
            {card.tag}
          </span>
        </div>

        <div className="space-y-2">
          {options.map((option, idx) => {
            const isCorrect = option.id === card.id;
            const isSelected = selectedAnswer?.id === option.id;

            // Color states - clean, semantic
            let buttonStyle = 'border-slate-200 hover:border-slate-300 bg-white text-slate-800';
            if (showResult) {
              if (isCorrect) {
                buttonStyle = 'border-emerald-300 bg-emerald-50 text-emerald-900';
              } else if (isSelected) {
                buttonStyle = 'border-rose-300 bg-rose-50 text-rose-900';
              } else {
                buttonStyle = 'border-slate-200 bg-slate-50 text-slate-500';
              }
            }

            return (
              <button
                key={option.id}
                onClick={() => onAnswer(option)}
                disabled={showResult}
                className={`w-full text-left px-4 py-3 rounded-lg border text-sm leading-relaxed transition-colors ${buttonStyle} ${
                  !showResult ? 'cursor-pointer' : 'cursor-default'
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="font-mono text-xs text-slate-400 mt-0.5">{String.fromCharCode(65 + idx)}.</span>
                  <span className="flex-1">{option.back}</span>
                  {showResult && isCorrect && <Check size={16} className="text-emerald-600 shrink-0 mt-0.5" />}
                  {showResult && isSelected && !isCorrect && <X size={16} className="text-rose-600 shrink-0 mt-0.5" />}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {showResult && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 mb-3">
          {selectedAnswer?.id === card.id ? (
            <div className="text-sm text-emerald-700 font-medium mb-2 flex items-center gap-1.5">
              <Check size={14} /> Correct
            </div>
          ) : (
            <div className="text-sm text-rose-700 font-medium mb-2 flex items-center gap-1.5">
              <X size={14} /> Not quite
            </div>
          )}
          <div className="text-xs uppercase tracking-wider text-indigo-600 mb-2 font-mono">Why this matters</div>
          <p className="text-sm text-slate-700 leading-relaxed">{card.why}</p>

          <div className="mt-3 p-3 rounded-md bg-amber-50 border border-amber-100">
            <div className="text-xs uppercase tracking-wider text-amber-700 mb-1 font-mono">Memory hook</div>
            <p className="text-sm text-slate-800 leading-relaxed">{card.hook}</p>
          </div>
        </div>
      )}

      {/* Bottom nav: Prev is always shown, Next only after answering.
          When not yet answered, Prev gets full width so the layout doesn't shift. */}
      {showResult ? (
        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={onPrev}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 hover:bg-slate-50"
          >
            <ChevronLeft size={14} />
            Prev
          </button>
          <button
            onClick={onNext}
            className="col-span-2 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800"
          >
            Next question
            <ChevronRight size={14} />
          </button>
        </div>
      ) : (
        <button
          onClick={onPrev}
          className="w-full flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 hover:bg-slate-50"
        >
          <ChevronLeft size={14} />
          Previous question
        </button>
      )}
    </>
  );
}

// ----------------------------------------------------------------------------
// LEITNER MODE - Spaced repetition with 5 boxes
// ----------------------------------------------------------------------------
function LeitnerMode({ card, revealed, setRevealed, onAnswer, onPrev, stats, currentBox, isNew, onReset }) {
  const totalSeen = stats.slice(1).reduce((a, b) => a + b, 0);
  const totalCards = CARDS.length;

  return (
    <>
      {/* Leitner box visualization */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 mb-4">
        <div className="flex items-center justify-between mb-3">
          <div className="text-xs uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5">
            <TrendingUp size={12} /> Progress
          </div>
          <button
            onClick={onReset}
            className="text-xs text-slate-400 hover:text-slate-700 flex items-center gap-1"
            title="Reset Leitner progress"
          >
            <Trash2 size={10} /> Reset
          </button>
        </div>

        <div className="grid grid-cols-5 gap-1.5 mb-2">
          {[1, 2, 3, 4, 5].map(boxNum => {
            const count = stats[boxNum];
            const isCurrent = currentBox === boxNum && !isNew;
            return (
              <div
                key={boxNum}
                className={`text-center p-2 rounded border ${
                  isCurrent
                    ? 'bg-indigo-50 border-indigo-300'
                    : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="text-xs text-slate-500 font-mono">Box {boxNum}</div>
                <div className="text-lg font-semibold text-slate-900">{count}</div>
              </div>
            );
          })}
        </div>
        <div className="text-xs text-slate-500">
          {totalSeen} of {totalCards} cards studied · Cards in lower boxes appear more often
        </div>
      </div>

      <div className="flex items-center justify-between mb-2 text-xs text-slate-500 font-mono">
        <span>{isNew ? 'New card' : `Currently in Box ${currentBox}`}</span>
        <span className={`px-2 py-0.5 rounded-full border ${getTagStyle(card.tag)}`}>{card.tag}</span>
      </div>

      <div
        onClick={() => !revealed && setRevealed(true)}
        className={`bg-white rounded-xl border border-slate-200 p-6 min-h-[260px] shadow-sm ${
          !revealed ? 'cursor-pointer hover:shadow-md transition-shadow' : ''
        }`}
      >
        <div className="text-xs uppercase tracking-wider text-slate-400 mb-3 font-mono">Question</div>
        <p className="text-lg text-slate-900 leading-relaxed mb-4">{card.front}</p>

        {revealed ? (
          <>
            <div className="pt-4 border-t border-slate-100">
              <div className="text-xs uppercase tracking-wider text-slate-400 mb-2 font-mono">Answer</div>
              <p className="text-base text-slate-900 leading-relaxed mb-4">{card.back}</p>

              <div className="text-xs uppercase tracking-wider text-indigo-600 mb-2 font-mono">Why this matters</div>
              <p className="text-sm text-slate-700 leading-relaxed">{card.why}</p>

              <div className="mt-3 p-3 rounded-md bg-amber-50 border border-amber-100">
                <div className="text-xs uppercase tracking-wider text-amber-700 mb-1 font-mono">Memory hook</div>
                <p className="text-sm text-slate-800 leading-relaxed">{card.hook}</p>
              </div>
            </div>
          </>
        ) : (
          <div className="text-xs text-slate-400 mt-6">Tap to reveal →</div>
        )}
      </div>

      {revealed ? (
        <>
          {/* When the answer is revealed, the primary actions are Missed/Got it
              because those drive the spaced repetition. Prev is below as a
              secondary option - it just goes back without grading. */}
          <div className="grid grid-cols-2 gap-2 mt-3">
            <button
              onClick={() => onAnswer(false)}
              className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-lg border border-rose-200 bg-white text-sm text-rose-700 hover:bg-rose-50 font-medium"
            >
              <X size={14} />
              Missed it
            </button>
            <button
              onClick={() => onAnswer(true)}
              className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-700 font-medium"
            >
              <Check size={14} />
              Got it
            </button>
          </div>
          <button
            onClick={onPrev}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 mt-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-600 hover:bg-slate-50"
          >
            <ChevronLeft size={12} />
            Back to previous card (no grade change)
          </button>
        </>
      ) : (
        <div className="grid grid-cols-3 gap-2 mt-3">
          <button
            onClick={onPrev}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg border border-slate-200 bg-white text-sm text-slate-700 hover:bg-slate-50"
          >
            <ChevronLeft size={14} />
            Prev
          </button>
          <button
            onClick={() => setRevealed(true)}
            className="col-span-2 flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-lg bg-slate-900 text-white text-sm hover:bg-slate-800"
          >
            Reveal answer
            <ChevronRight size={14} />
          </button>
        </div>
      )}
    </>
  );
}
