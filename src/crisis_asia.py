# Curated from the two-pass verification workflow (20 Dec 2026). "likely" entries were confirmed on an
# official partner page (Befrienders KL lists Talian HEAL; PhilHealth's 2025 page lists the NCMH 0917 line)
# because the ministry sites blocked automated access.
COUNTRIES_ASIA = [
    {"id": "in", "name": "India", "em": "112"},
    {"id": "my", "name": "Malaysia", "em": "999"},
    {"id": "sg", "name": "Singapore", "em": "995 (ambulance) or 999 (police)"},
    {"id": "ph", "name": "Philippines", "em": "911"},
]
CRISIS_ASIA = [
    {"country": "in", "name": "Tele-MANAS", "phone": "14416 or 1-800-891-4416", "text": "",
     "hours": "24/7", "note": "Free, from the Ministry of Health, in many languages. Counsellors can refer you to a professional.",
     "url": "https://telemanas.mohfw.gov.in/"},
    {"country": "in", "name": "Vandrevala Foundation", "phone": "+91 9999 666 555", "text": "WhatsApp +91 9999 666 555",
     "hours": "24/7", "note": "Free counselling for anyone in distress.", "url": "https://vandrevalafoundation.com/free"},
    {"country": "in", "name": "iCALL (TISS)", "phone": "9152987821", "text": "Email icall@tiss.ac.in",
     "hours": "Mon to Sat, 8am to 9pm", "note": "Free counselling by trained professionals. Not 24/7.", "url": "https://icallhelpline.org/"},
    {"country": "my", "name": "Befrienders Kuala Lumpur", "phone": "+603-7627 2929", "text": "",
     "hours": "24/7", "note": "Free and confidential, for anyone in distress or thinking about suicide.", "url": "https://befrienders.org.my/"},
    {"country": "my", "name": "Talian HEAL", "phone": "15555", "text": "",
     "hours": "8am to midnight daily", "note": "Ministry of Health counsellors. Call charges may depend on your telco.",
     "url": "https://befrienders.org.my/get-help/i-need-help-right-now/"},
    {"country": "my", "name": "Talian Kasih", "phone": "15999", "text": "WhatsApp 019-261 5999",
     "hours": "24/7", "note": "Government helpline for counselling and protection, including abuse.",
     "url": "https://www.malaysia.gov.my/en/topics/talian-kasih-15999"},
    {"country": "sg", "name": "Samaritans of Singapore (SOS)", "phone": "1767", "text": "CareText on WhatsApp: 9151 1767",
     "hours": "24/7", "note": "For anyone in crisis or thinking about suicide.", "url": "https://www.sos.org.sg/"},
    {"country": "sg", "name": "national mindline 1771", "phone": "1771", "text": "WhatsApp +65 6669 1771, or webchat at mindline.sg",
     "hours": "24/7", "note": "From the Ministry of Health. Can also help you find the right care.", "url": "https://www.mindline.sg/"},
    {"country": "ph", "name": "NCMH Crisis Hotline", "phone": "1553 or 0917-899-8727", "text": "",
     "hours": "24/7", "note": "National Center for Mental Health. Smart/TNT: 0919-057-1553. Globe/TM: the 0917 number.",
     "url": "https://ncmh.gov.ph/"},
    {"country": "ph", "name": "In Touch Crisis Line", "phone": "+63 2 8893 7603 or +63 917 800 1123", "text": "",
     "hours": "24/7", "note": "Free and anonymous emotional support.", "url": "https://in-touch.org/"},
]
FIND_ASIA = {
    "in": [
        {"text": "Call **Tele-MANAS** on 14416. It's free and 24/7, and a counsellor can refer you to a mental health professional, sometimes by video.", "url": "https://telemanas.mohfw.gov.in/", "link": "Tele-MANAS"},
        {"text": "**Government hospitals** and community health centres offer outpatient mental health care under the District Mental Health Programme.", "url": "https://dghs.mohfw.gov.in/national-mental-health-programme.php", "link": "National Mental Health Programme"},
        {"text": "**iCALL** (TISS) gives free counselling by trained professionals: 9152987821, Monday to Saturday, 8am to 9pm, or by email.", "url": "https://icallhelpline.org/", "link": "iCALL"},
        {"text": "The **Vandrevala Foundation** offers free counselling by phone and WhatsApp, and free group therapy sessions.", "url": "https://vandrevalafoundation.com/free", "link": "Vandrevala Foundation"},
    ],
    "my": [
        {"text": "Start at a government **klinik kesihatan**. Family medicine specialists there can assess you, treat you and refer you if needed.", "url": "https://berita.rtm.gov.my/?p=716219", "link": "RTM: KKM primary mental health care"},
        {"text": "**MENTARI** community mental health centres accept online applications without a referral letter.", "url": "https://mentari.moh.gov.my/services/", "link": "MENTARI (MOH)"},
        {"text": "Government **hospital psychiatry clinics** treat stress, anxiety and depression. Ask your klinik kesihatan or GP about a referral.", "url": "https://hkl.moh.gov.my/en/about-us/department/medical-i/medical-directorate/psychiatry", "link": "Hospital Kuala Lumpur Psychiatry"},
        {"text": "The **Malaysian Mental Health Association** offers lower-cost therapy: RM50 a session with a trainee, RM180 to RM210 with a registered professional.", "url": "https://www.mmha.org.my/find-help", "link": "MMHA"},
    ],
    "sg": [
        {"text": "Contact **national mindline 1771** by phone, WhatsApp or webchat, any time. Counsellors can refer you, and the site's 'service wayfinding' tool helps you find care.", "url": "https://www.mindline.sg/", "link": "mindline.sg"},
        {"text": "See a GP in the **Mental Health GP Partnership**. CHAS subsidies cover anxiety disorders, and you can use MediSave for the rest.", "url": "https://www.moh.gov.sg/seeking-healthcare/find-a-facility-or-service/mental-health-services/for-the-public/", "link": "MOH: mental health services"},
        {"text": "**Polyclinics** with mental health services have psychologists who assess and treat mild to moderate conditions.", "url": "https://www.moh.gov.sg/seeking-healthcare/find-a-facility-or-service/mental-health-services/for-the-public/", "link": "MOH: polyclinics"},
        {"text": "Aged 16 to 30? IMH's **CHAT** offers confidential assessment and support. Community teams also help: YIT for ages 12 to 25, COMIT for 18 and over.", "url": "https://www.moh.gov.sg/seeking-healthcare/find-a-facility-or-service/mental-health-services/for-the-public/", "link": "MOH: community teams"},
    ],
    "ph": [
        {"text": "Use **PhilHealth's Outpatient Mental Health Package**: members and dependents aged 10+ get up to ₱9,000 a year for mental health care at accredited facilities.", "url": "https://www.philhealth.gov.ph/news/up/article/2025/news_67ce834b70a58.php", "link": "PhilHealth"},
        {"text": "The **National Center for Mental Health** in Mandaluyong offers outpatient consultations by appointment, plus online consultations for adults.", "url": "https://ncmh.gov.ph/", "link": "NCMH"},
        {"text": "**In Touch** runs subsidised counselling for people who can't afford it. Call 02 8893 1893 and press 1.", "url": "https://in-touch.org/counseling-2/", "link": "In Touch"},
        {"text": "Students: your **school's counselling office** is often free.", "url": "", "link": ""},
    ],
}
FIND_ALL = [
    {"text": "Start with a **GP or primary-care doctor**. They can rule out physical causes and refer you to free or subsidised therapy.", "url": "", "link": ""},
    {"text": "Ask any therapist about a **sliding scale**. University training clinics and **group CBT** often cost less.", "url": "", "link": ""},
    {"text": "While you wait, try a free CBT workbook for panic, such as the Centre for Clinical Interventions' **Panic** modules.", "url": "https://www.cci.health.wa.gov.au/Resources/Looking-After-Yourself/Panic", "link": "CCI: Panic"},
]
