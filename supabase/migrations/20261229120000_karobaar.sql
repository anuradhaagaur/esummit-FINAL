-- Karobaar replaces VentureForge. After this, edit the event in the admin panel.
update public.events set
  slug = 'karobaar',
  name = 'Karobaar: The CEO Challenge',
  category = 'Startup Pitch',
  tagline = 'Think Like a Founder. Pitch Like a CEO.',
  summary = 'The flagship startup pitch competition of Taksh''27. Submit your pitch deck and video online, then pitch live to founders and investors at the finale.',
  details = 'Teams of 1–5 · ₹399 per team · Hybrid',
  prize = 'Up to ₹50,000',
  about = $$Open to school, UG and PG students only.

Karobaar: The CEO Challenge is the flagship national-level startup pitching and venture-building competition of Taksh'27, hosted by Newton School of Technology, Pune.

Built for students across India, Karobaar is about stepping out of slide decks and thinking like the person actually accountable for the business: the CEO. Over two rounds, you put your venture in front of experienced mentors, founders, investors and industry operators. They evaluate how clearly you see a real problem, how sharply you build a solution, and how credibly you can scale it.

Why participate?
• Pitch to real operators and investors: shortlisted teams present live before a final jury.
• Sharpen your venture: get structured evaluation of your problem, market, unit economics, feasibility and delivery.
• Meet other founders: connect with builders and ecosystem peers at Taksh'27.
• Keep your startup: the organisers, mentors, jury and sponsors claim no equity, ownership or IP rights.

Round 1: Online pitch deck and video
• Pitch deck: maximum 10 slides, including cover and appendix. PDF, 16:9, up to 10 MB.
• Pitch video: maximum 3 minutes. MP4 up to 100 MB, or a Google Drive or unlisted YouTube link that stays open until the final results.
• Cover the problem, solution, target market, business model, execution plan, competitive edge and founder vision.
• File names: TeamName_StartupName_PitchDeck.pdf and TeamName_StartupName_PitchVideo.mp4.
• Mentors and startup professionals assess problem identification, innovation and solution, market opportunity, business model, feasibility and founder vision.

Round 2: Grand Finale, live at NST Pune
• Each team gets a 5–7 minute pitch, stopped at 7:00, and a 5 minute jury Q&A.
• The jury looks at problem-solution fit, innovation and differentiation, market opportunity and scalability, business model and financial viability, execution feasibility, and pitch quality and Q&A.
• These criteria are a guide, not a fixed weighted formula.$$,
  schedule = $$[
    {"title": "Round 1 opens", "detail": "30 Dec 2026 · Online"},
    {"title": "Round 1 closes", "detail": "17 Jan 2027, 11:59 PM IST"},
    {"title": "Finalists announced", "detail": "20 Jan 2027 · Up to 8–10 teams"},
    {"title": "Grand Finale", "detail": "29 Jan 2027 · NST Pune"}
  ]$$,
  prizes = $$[
    {"title": "Winners", "detail": "A prize pool worth up to ₹50,000, and position certificates."},
    {"title": "Finalists", "detail": "Finalist certificates for all finalists."},
    {"title": "All participants", "detail": "Participation certificates."}
  ]$$,
  contacts = $$[
    {"title": "Yasir Eqbal", "detail": "+91 82352 23676"},
    {"title": "Mannat Tehlani", "detail": "+91 81033 05567"},
    {"title": "Shyamli Bakale", "detail": "+91 99756 10391"},
    {"title": "Email", "detail": "taksh@shark-sphere.com"}
  ]$$,
  faqs = $$[
    {"title": "Who can apply?", "detail": "Anyone currently studying at school, undergraduate or postgraduate level in a recognised academic institution. There is no age restriction."},
    {"title": "Can I take part alone?", "detail": "Yes. Teams have 1 to 5 members, so a solo founder registers as a 1-member team. Inter-school and inter-college teams are welcome."},
    {"title": "Do I need a registered company or revenue?", "detail": "No. Ventures from any industry and at any stage are welcome: idea, prototype, MVP or early traction."},
    {"title": "What does it cost?", "detail": "₹399 per team. The fee covers Round 1 only, does not guarantee a place in Round 2, and is strictly non-refundable. There is no separate Round 2 fee."},
    {"title": "Can my team enter more than one startup?", "detail": "Yes. Complete a separate registration and pay a separate fee for each venture."},
    {"title": "Can I change my team after I register?", "detail": "Yes. Email the organisers by 15 January 2027, 11:59 PM IST, which is 48 hours before Round 1 closes."},
    {"title": "Must the whole team attend the finale?", "detail": "Yes, in person at Newton School of Technology, Pune. In a genuine emergency, the team leader must email the organisers in advance. Exceptions are decided case by case."},
    {"title": "Are travel and stay covered?", "detail": "No. Finalists pay for their own travel and stay."},
    {"title": "Do the organisers take equity or IP?", "detail": "No. No separate non-disclosure agreement is signed, so do not share trade secrets or confidential data in your submission."}
  ]$$,
  rules = array[
    'Eligibility: every team member must be a current school, UG or PG student at a recognised institution. Each team names one leader as its primary contact.',
    'One venture per registration: the pitch deck and video must cover the same startup or idea.',
    'Original work only: plagiarised entries are disqualified. False claims about traction, revenue, users or partnerships may lead to immediate disqualification.',
    'Accessible files: check that your files open and that links are viewable by anyone until the final results. Inaccessible, incomplete or late submissions may be treated as invalid.',
    'Finale attendance: all members attend in person with a valid school, college or university photo ID.',
    'Finalist slots: unconfirmed slots may be forfeited or offered to waitlisted teams. Missing your pitching slot without notice may lead to disqualification.',
    'Your equipment: teams are responsible for their own devices, files, presentations and internet connection.',
    'Fees and dates: fees are strictly non-refundable. If the event is postponed, registered teams get the new dates by email.',
    'No guaranteed investment: taking part does not guarantee funding, incubation, mentorship or partnerships.',
    'Fair play: harassment, misconduct, improperly influencing judges or interfering with other teams may lead to immediate disqualification.',
    'Prizes: winners must provide valid identity and team details. Applicable taxes are handled as per law.',
    'Decisions: mentor panel and jury decisions are final, and a jury vote settles ties. The organisers may change schedules, venue arrangements and pitch durations, including on the day.',
    'Liability: to the extent permitted by law, the organisers are not liable for losses from technical failures, travel arrangements or circumstances beyond their reasonable control.'
  ]
where slug = 'ventureforge';
