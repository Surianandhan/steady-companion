# Curated from the two-pass verification workflow (verify + adversarial cross-check, 20 Dec 2026).
# Only lines marked "verified" by the cross-checker on the official organisation/government site are used.

COUNTRIES_WEST = [
    {"id": "us", "name": "United States", "em": "911"},
    {"id": "uk", "name": "United Kingdom", "em": "999"},
    {"id": "ie", "name": "Ireland", "em": "112 or 999"},
    {"id": "ca", "name": "Canada", "em": "911"},
    {"id": "au", "name": "Australia", "em": "000 (Triple Zero)"},
    {"id": "nz", "name": "New Zealand", "em": "111"},
]

CRISIS_WEST = [
    # United States
    {"country": "us", "name": "988 Suicide & Crisis Lifeline", "phone": "988", "text": "Text 988, or chat at 988lifeline.org",
     "hours": "24/7", "note": "For anyone in emotional distress, not only suicidal thoughts. Free and confidential.",
     "url": "https://988lifeline.org/"},
    {"country": "us", "name": "Crisis Text Line", "phone": "", "text": "Text HOME to 741741",
     "hours": "24/7", "note": "Free and confidential. Message and data rates may apply.",
     "url": "https://www.crisistextline.org/"},
    # Canada
    {"country": "ca", "name": "9-8-8 Suicide Crisis Helpline", "phone": "9-8-8", "text": "Text 9-8-8",
     "hours": "24/7", "note": "In English and French, for anyone thinking about suicide or worried about someone.",
     "url": "https://988.ca/"},
    {"country": "ca", "name": "Kids Help Phone", "phone": "1-800-668-6868", "text": "Text CONNECT to 686868",
     "hours": "24/7", "note": "Ages 5 to 29. Free and confidential.", "url": "https://kidshelpphone.ca/"},
    {"country": "ca", "name": "Hope for Wellness Help Line", "phone": "1-855-242-3310", "text": "Chat at hopeforwellness.ca",
     "hours": "24/7", "note": "For Indigenous people across Canada.", "url": "https://www.hopeforwellness.ca/"},
    # United Kingdom
    {"country": "uk", "name": "Samaritans", "phone": "116 123", "text": "",
     "hours": "24/7", "note": "Free from any phone, and it won't show on your bill.", "url": "https://www.samaritans.org/"},
    {"country": "uk", "name": "Shout", "phone": "", "text": "Text SHOUT to 85258",
     "hours": "24/7", "note": "Free, confidential text support.", "url": "https://giveusashout.org/"},
    {"country": "uk", "name": "NHS 111, mental health option", "phone": "111", "text": "",
     "hours": "24/7", "note": "Urgent mental health help in England, Wales and Scotland. Call 111 and choose the mental health option.",
     "url": "https://www.nhs.uk/nhs-services/mental-health-services/where-to-get-urgent-help-for-mental-health/"},
    {"country": "uk", "name": "Lifeline (Northern Ireland)", "phone": "0808 808 8000", "text": "",
     "hours": "24/7", "note": "Free crisis counselling for anyone in Northern Ireland.", "url": "https://www.lifelinehelpline.info/"},
    # Ireland
    {"country": "ie", "name": "Pieta", "phone": "1800 247 247", "text": "Text HELP to 51444 (standard rates)",
     "hours": "24/7", "note": "Free support from a therapist if you're thinking about suicide or self-harm.",
     "url": "https://www.pieta.ie/"},
    {"country": "ie", "name": "Samaritans", "phone": "116 123", "text": "",
     "hours": "24/7", "note": "Free from any phone, and it won't show on your bill.", "url": "https://www.samaritans.org/ireland/"},
    {"country": "ie", "name": "Text About It", "phone": "", "text": "Text HELLO to 50808",
     "hours": "24/7", "note": "Free and anonymous, run by spunout and funded by the HSE. Also on WhatsApp.",
     "url": "https://www.textaboutit.ie/"},
    # Australia
    {"country": "au", "name": "Lifeline", "phone": "13 11 14", "text": "Text 0477 13 11 14, or chat at lifeline.org.au",
     "hours": "24/7", "note": "Free and confidential crisis support.", "url": "https://www.lifeline.org.au/"},
    {"country": "au", "name": "Beyond Blue", "phone": "1300 22 4636", "text": "Webchat at beyondblue.org.au",
     "hours": "24/7", "note": "Free counselling. Local call costs may apply.", "url": "https://www.beyondblue.org.au/get-support/talk-to-a-counsellor"},
    {"country": "au", "name": "Suicide Call Back Service", "phone": "1300 659 467", "text": "Online chat and video at suicidecallbackservice.org.au",
     "hours": "24/7", "note": "Free professional counselling.", "url": "https://www.suicidecallbackservice.org.au/"},
    {"country": "au", "name": "Kids Helpline", "phone": "1800 55 1800", "text": "Webchat at kidshelpline.com.au",
     "hours": "24/7", "note": "Ages 5 to 25. Free and confidential.", "url": "https://kidshelpline.com.au/"},
    {"country": "au", "name": "13YARN", "phone": "13 92 76", "text": "",
     "hours": "24/7", "note": "By and for Aboriginal and Torres Strait Islander people.", "url": "https://www.13yarn.org.au/"},
    # New Zealand
    {"country": "nz", "name": "1737, Need to Talk?", "phone": "1737", "text": "Text 1737",
     "hours": "24/7", "note": "Free counsellors and peer support workers.", "url": "https://1737.org.nz/"},
    {"country": "nz", "name": "Anxiety Helpline", "phone": "0800 269 4389", "text": "",
     "hours": "24/7", "note": "0800 ANXIETY. For anyone feeling stressed or anxious, and their whānau and friends.",
     "url": "https://anxiety.org.nz/helpline"},
    {"country": "nz", "name": "Youthline", "phone": "0800 376 633", "text": "Free text 234",
     "hours": "24/7", "note": "Ages 12 to 24, and anyone supporting a young person.", "url": "https://youthline.co.nz/get-help/helpline/"},
    {"country": "nz", "name": "Suicide Crisis Helpline", "phone": "0508 828 865", "text": "",
     "hours": "7am to midnight daily, not overnight", "note": "0508 TAUTOKO, run by Lifeline Aotearoa. Overnight, call or text 1737.",
     "url": "https://www.lifeline.org.nz/"},
]

FIND_WEST = {
    "us": [
        {"text": "Start with a **primary care provider**. They can screen you and refer you, and your insurer may list in-network therapists.", "url": "https://www.nimh.nih.gov/health/find-help", "link": "NIMH: Find help"},
        {"text": "Search **FindTreatment.gov** for free, low-cost or sliding-scale care near you. Call ahead to confirm details. For phone referrals: SAMHSA's National Helpline, 1-800-662-4357, free and 24/7.", "url": "https://findtreatment.gov/", "link": "FindTreatment.gov"},
        {"text": "Working or studying? An **Employee Assistance Program** (ask HR) or your **student health center** usually offers free, confidential counselling.", "url": "https://www.nimh.nih.gov/health/find-help", "link": "NIMH: EAPs and school resources"},
        {"text": "Uninsured or underinsured? **Open Path Collective** therapists charge $40 to $70 a session after a one-time $65 membership, for households earning under $100,000.", "url": "https://openpathcollective.org/pricing-and-eligibility-for-affordable-therapy/", "link": "Open Path Collective"},
    ],
    "ca": [
        {"text": "Use the **Government of Canada** mental health page to find free programs in your province or territory.", "url": "https://www.canada.ca/en/public-health/services/mental-health-services/mental-health-get-help.html", "link": "Canada.ca: Get help"},
        {"text": "**BounceBack** is a free CMHA program for anxiety, stress and worry, with phone coaching and videos. In many provinces you can refer yourself.", "url": "https://cmha.ca/bounce-back/adults-and-youth/", "link": "CMHA BounceBack"},
        {"text": "In Ontario, **Ontario Structured Psychotherapy** offers free CBT for adults with anxiety, including panic attacks. No diagnosis needed.", "url": "https://www.camh.ca/en/patients-and-families/programs-and-services/ontario-structured-psychotherapy-osp-program", "link": "CAMH: OSP"},
        {"text": "Check your workplace or school **extended health benefits**, which often cover some psychology sessions. **Open Path Collective** offers CA$50 to $90 sessions if you lack coverage.", "url": "https://openpathcollective.org/pricing-and-eligibility-for-affordable-therapy/", "link": "Open Path Collective"},
    ],
    "uk": [
        {"text": "In England, **refer yourself to NHS Talking Therapies**. No GP referral or diagnosis needed, and it treats panic attacks. Age 18+ (16+ in some areas).", "url": "https://www.nhs.uk/nhs-services/mental-health-services/find-nhs-talking-therapies-for-anxiety-and-depression/", "link": "Find NHS Talking Therapies"},
        {"text": "In Scotland, call **Living Life** (NHS 24) on 0800 328 9655, weekdays 1pm to 9pm, for free CBT-based support. Age 16+.", "url": "https://www.nhshighland.scot.nhs.uk/signposts/mental-health-and-wellbeing/living-life/", "link": "Living Life"},
        {"text": "In Wales, sign up for **SilverCloud**, free online CBT with no referral and no waiting list. Age 16+.", "url": "https://bcuhb.nhs.wales/health-advice/silvercloud-free-online-mental-health-therapy/", "link": "SilverCloud Wales"},
        {"text": "Anywhere in the UK, including Northern Ireland, a **GP** can assess you and refer you. Your employer, university or a local charity may also offer free talking therapy.", "url": "https://www.nidirect.gov.uk/articles/mental-health-services", "link": "nidirect: mental health services"},
    ],
    "ie": [
        {"text": "See your **GP**. They can refer you to free HSE **Counselling in Primary Care** (if you have a medical card) or **SilverCloud** online CBT.", "url": "https://www2.hse.ie/mental-health/services-support/talk-therapy/get/", "link": "HSE: get talk therapy"},
        {"text": "**Turn2Me** offers 6 free online counselling sessions to Irish residents aged 18+.", "url": "https://turn2me.ie/", "link": "Turn2Me"},
        {"text": "Aged 12 to 25? **Jigsaw** offers free support, including text chats with a therapist.", "url": "https://jigsaw.ie/", "link": "Jigsaw"},
        {"text": "Low-cost options like **MyMind** charge on a sliding scale, often €30 to €70 a session. Choose someone registered with a professional body such as PSI or IACP.", "url": "https://www2.hse.ie/mental-health/services-support/talk-therapy/private-therapy/", "link": "HSE: low-cost therapy"},
    ],
    "au": [
        {"text": "Call **Medicare Mental Health** on 1800 595 212 (a free call, no referral needed; weekdays 8:30am to 5pm). They link you to local services, which can be free or paid, so ask about cost. It isn't a crisis line.", "url": "https://www.medicarementalhealth.gov.au/", "link": "Medicare Mental Health"},
        {"text": "Try **Medicare Mental Health Check In**: free programs of about 6 weeks, such as 'Managing worries' and 'Facing your fears'. Age 16+, no referral needed.", "url": "https://www.medicarementalhealthcheckin.gov.au/", "link": "Check In"},
        {"text": "For subsidised therapy, ask your **regular GP** for a Mental Health Treatment Plan and a written referral (the plan alone doesn't count as a referral). Medicare then covers part of up to 10 individual sessions a year. Ask about the gap fee before booking.", "url": "https://www.healthdirect.gov.au/healthcare-and-services/mental-health/mental-health-treatment-plan", "link": "healthdirect: treatment plans"},
        {"text": "Aged 12 to 25? **headspace** services are free or low cost.", "url": "https://headspace.org.au/", "link": "headspace"},
    ],
    "nz": [
        {"text": "Call or text **1737** any time. It's free, and they can help you work out next steps.", "url": "https://1737.org.nz/", "link": "1737"},
        {"text": "Health NZ's **wellbeing support services** help with anxiety and stress for free. No referral needed.", "url": "https://www.healthnz.govt.nz/health-topics/mental-health/where-to-get-help/wellbeing-support", "link": "Health NZ: wellbeing support"},
        {"text": "**Anxiety NZ** takes self-referrals for therapy and support groups, online anywhere in NZ. Some services are free; check fees first.", "url": "https://anxiety.org.nz/referrals", "link": "Anxiety NZ"},
        {"text": "While you wait, try **Just a Thought**: free online courses, including 'Overcoming Panic'.", "url": "https://www.justathought.co.nz/", "link": "Just a Thought"},
    ],
}
