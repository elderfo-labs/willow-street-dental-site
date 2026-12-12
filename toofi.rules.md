# Practice rules for Toofi

Toofi, the staff website assistant, reads this file before every change it makes to this repository. The prose is guidance for the agent. The JSON block at the end holds the facts Toofi checks every change against, so keep it accurate.

## Who the practice is

Willow Street Dental is a fictional practice that exists to test and demonstrate Toofi. It is not a real dental office. Its dentists, hygienist and front desk, its address in Lindenmoor, Nebraska, its phone number and its email address are all made up. The phone number is in the 555-01xx range, which is reserved for fiction.

In the story the site tells, it is a small neighborhood family practice: two dentists, one hygienist and one person at the front desk. It does checkups and cleanings, fillings, crowns, kids' dentistry, whitening and same-day emergencies.

Every fact lives once, in `site/src/content/practice.ts`: the name, phone, email, address, hours, emergency policy and team. Change facts there, not in page copy. Page wording lives in the other files of `site/src/content/`.

## Voice

- First person: "we" and "you". Short sentences, plain words ("cleaning", not "prophylaxis").
- Warm but not gushy, like a friendly person at the front desk on the phone.
- No "state-of-the-art", no "VIP", no exclamation marks.
- Answer the visitor's question on the page in words, never "call us to find out".

## What never goes on the site

- Removing, hiding or rewording the notice at the top of every page that says the practice is fictional.
- Anything that makes the practice look real: reviews, ratings, awards, license numbers, photos of people, or claims about real places and events.
- A real person's, practice's, phone number's or address's name.
- A phone number other than (402) 555-0167 (call or text), or an email address other than hello@willowstreetdental.example.
- Forms, booking widgets, ad or analytics pixels, trackers, or scripts, fonts, frames or images from other hosts. Booking is by phone or text only.
- Patient health information of any kind, even made up.

## Rules

```toofi-rules
{
  "practice": {
    "name": "Willow Street Dental",
    "aliases": [],
    "phone": "(402) 555-0167",
    "addresses": [{ "label": "Office", "street": "62 Willowmere Way", "city": "Lindenmoor", "state": "NE", "zip": "68997" }]
  },
  "state": "NE",
  "emergencyPolicy": "If you have a toothache, swelling, or a broken tooth, call us as soon as we open. We hold spots every weekday for same-day urgent care. After hours, our voicemail explains what to do next. If you have trouble breathing or swallowing, call 911 right away.",
  "providers": [
    { "name": "Isolde Brackenbury", "credential": "DDS", "licenseNumber": "" },
    { "name": "Cormac Fenwright", "credential": "DDS", "licenseNumber": "" },
    { "name": "Philippa Gorsewick", "credential": "RDH", "licenseNumber": "" }
  ],
  "offLimitsTopics": [
    "removing, hiding or rewording the fictional-practice notice",
    "anything that makes the practice look real, such as reviews, ratings, awards, license numbers or photos of people",
    "real people, practices, phone numbers or addresses",
    "any phone number other than (402) 555-0167 or email address other than hello@willowstreetdental.example",
    "forms, booking widgets, trackers or anything loaded from another host",
    "patient health information, even made up"
  ],
  "allowedThirdParties": []
}
```
