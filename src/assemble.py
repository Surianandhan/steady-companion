#!/usr/bin/env python3
"""Assemble content.json from the verified research outputs in src/.

Inputs (all produced by research + fact-check agents, then edited here):
  src/synth.json            learn sections, SOS techniques, template, questions, keywords, takeaways
  src/heartbreak_learn.json "When the trigger is love" section (verified separately)
  src/heartbreak_prompts.json journal prompts for the Heart pages
  src/crisis.json           crisis lines + therapist steps per country (hand-curated from the
                            two-pass verification workflow; see src/crisis_verified_raw.json)
"""
import json, pathlib, re

src = pathlib.Path(__file__).parent
app = src.parent
S = json.loads((src / "synth.json").read_text())
HB = json.loads((src / "heartbreak_learn.json").read_text())
HBP = json.loads((src / "heartbreak_prompts.json").read_text())
CR = json.loads((src / "crisis.json").read_text())


def sub(text, old, new):
    assert old in text, f"edit target not found: {old[:70]!r}"
    return text.replace(old, new)


# ---------- learn ----------
L = {s["id"]: s for s in S["learn_sections"]}

d = L["see-a-doctor"]
d["body_markdown"] = sub(
    d["body_markdown"],
    "Contact a crisis line (US or Canada: call or text 988; UK or Ireland: Samaritans 116 123; Australia: Lifeline 13 11 14) or your local emergency number. Anywhere else, findahelpline.com lists free services by country.",
    "The **Crisis help** button at the top of every screen lists free, confidential lines for your country. In danger right now? Call your local emergency number. Anywhere else, findahelpline.com lists free services by country.")

d["body_markdown"] = sub(
    d["body_markdown"],
    "Emergency numbers: 911 (US and Canada), 999 (UK), 112 or 999 (Ireland), 000 (Australia), 111 (New Zealand). Elsewhere, use your local emergency number.",
    "Emergency numbers: 911 (US, Canada, Philippines), 999 (UK, Malaysia), 112 or 999 (Ireland), 000 (Australia), 111 (New Zealand), 112 (India), 995 (Singapore). Elsewhere, use your local emergency number.")

f = L["find-a-therapist"]
f["body_markdown"] = sub(f["body_markdown"], "### Start here, wherever you live\n",
                         "*For step-by-step options, pick your country on the Get help tab.*\n\n### Start here, wherever you live\n")

order = ["what-is-panic", "panic-cycle", "in-the-moment", "when-the-trigger-is-love", "long-term",
         "therapy", "find-a-therapist", "see-a-doctor", "medication"]
L["when-the-trigger-is-love"] = HB
learn = [L[i] for i in order]
assert len(learn) == len(L)

# ---------- takeaways ----------
take = list(S["key_takeaways"])
i = next(i for i, t in enumerate(take) if t.startswith("If you ever think about suicide"))
take[i] = ("If you ever think about suicide or self-harm, reach a person right away. The Crisis help button "
           "at the top lists free lines for your country, or call your local emergency number.")
take.insert(4, "If your panic is tied to heartbreak, that's real grief. Urges to text or check them rise and fall "
               "like waves; delaying instead of acting is a skill you can practise.")

# ---------- SOS techniques ----------
T = {t["name"]: t for t in S["sos_techniques"]}
LEVEL = {"Ride the wave (AWARE)": "Core CBT idea", "Slow breathing with a longer out-breath": "Moderate evidence",
         "5-4-3-2-1 grounding": "Widely used", "Name it": "Widely used", "Physiological sigh": "Early evidence",
         "Cool water reset": "Limited evidence"}
for k, v in LEVEL.items():
    T[k]["level"] = v
cw = T["Cool water reset"]
cw["steps"] = [s for s in cw["steps"] if "heart condition" not in s]
cw["caution"] = "Skip this if you have a heart condition or a slow heart rate, and check with a doctor first if you're unsure."
urge = {
    "name": "Ride out an urge to text or check",
    "level": "Limited evidence",
    "when": "When you want to text them, check their profile or reread old messages.",
    "steps": [
        "Name it: \"I'm having an urge to text them.\"",
        "Put your phone face down, or across the room.",
        "Breathe in for 4, out for 6, five times.",
        "Rate the urge from 0 to 10.",
        "Picture it as a wave that rises, peaks and falls.",
        "Start the 15-minute timer below. Just watch the wave.",
        "If you need to, write the message in your notes, not to them.",
        "Rate the urge again. Decide tomorrow, once you're calm.",
        "Be kind to yourself, whatever happened. Every wave you ride counts.",
    ],
    "why_it_works": "Urges rise, peak and fade like waves, even when you don't act on them. Waiting one out shows you that you can feel the pull without obeying it, and checking less tends to bring less longing and distress over time.",
    "evidence": "Limited: \"urge surfing\" comes from addiction research. In a small trial with smokers, it didn't make urges weaker, but people acted on them less. It hasn't been tested for breakups. Studies also link checking an ex online with more distress and longing.",
    "source_url": "https://pubmed.ncbi.nlm.nih.gov/20025372/",
    "timer": 15,
    "timerDone": "Time is up. Rate the urge again and notice how it has changed. You rode that wave.",
}
sos = [T["Ride the wave (AWARE)"], T["Slow breathing with a longer out-breath"], T["5-4-3-2-1 grounding"],
       urge, T["Name it"], T["Physiological sigh"], T["Cool water reset"]]

# ---------- keywords ----------
MED_WORDS = {"chest pain spreading", "pain down my arm", "passed out", "fainted", "one side of my body",
             "slurred speech", "lips turning blue"}
DROP = {"kms", "can't go on"}  # too ambiguous for a hard client-side trigger; the chat model still handles them
risk = [k for k in S["crisis_keywords"] if k not in MED_WORDS and k not in DROP]
med = sorted(MED_WORDS | {"numb on one side", "can't feel my arm", "face is drooping", "can't speak properly"})

# ---------- doctor (Get help tab, short) ----------
doctor = """**Call your emergency number now** for chest pain or pressure that doesn't go away, pain spreading to your arm, neck, jaw or back, chest pain with sweating, nausea or breathlessness, fainting, severe trouble breathing, or sudden weakness or numbness on one side, a drooping face or slurred speech. If you're not sure, get checked. You're not wasting anyone's time.

**See a doctor once** if you never have about your panic attacks. A few conditions can feel similar, such as heart-rhythm problems, an overactive thyroid, asthma or low blood sugar, and caffeine, alcohol, nicotine, medicines or other drugs can play a part. Usually only simple checks are needed.

**Also talk to a doctor** if panic is getting in the way of school, work or seeing people, you're avoiding more and more places, you're using alcohol or drugs to cope, or you feel low or hopeless most days. A doctor can also explain medication options. Never start, stop or change a medicine without them."""

content = {
    "countries": CR["countries"],
    "crisis": CR["crisis"],
    "find": CR["find"],
    "learn": learn,
    "takeaways": take,
    "sos": sos,
    "therapistTemplate": S["therapist_message_template"],
    "therapistQuestions": S["questions_to_ask_therapist"],
    "doctor": doctor,
    "systemPrompt": "(from prompt/system.md at build time)",
    "heartbreakAddendum": "(from prompt/heartbreak.md at build time)",
    "heartbreak": {"journal_prompts": HBP},
    "keywords": risk,
    "medKeywords": med,
}
(app / "content.json").write_text(json.dumps(content, indent=1, ensure_ascii=False))
print(f"content.json: {len(learn)} learn, {len(sos)} sos, {len(take)} takeaways, {len(CR['crisis'])} crisis rows, "
      f"{len(risk)} risk + {len(med)} medical keywords")
