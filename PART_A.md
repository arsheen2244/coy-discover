<div align="center">

# 💡 Part A · Two core feature ideas for Coy

**Grounded in a hands-on run-through of [app.getcoy.com](https://app.getcoy.com)**

![Focus](https://img.shields.io/badge/focus-retention_%2B_growth-ff4d6d?style=flat-square)
![Privacy](https://img.shields.io/badge/privacy_model-unchanged-22c55e?style=flat-square)
![Ideas](https://img.shields.io/badge/ideas-2-7c3aed?style=flat-square)

</div>

<br/>

## 🧭 At a glance

| | Idea | Problem it solves | Main win |
|:---:|---|---|---|
| **1** | 💞 Mutual-crush "reveal moment" | After adding a crush, nothing shows what happens next | **Retention:** matches get noticed right away |
| **2** | 🎁 Earn slots per friend and for verifying | Extra slots lead with payment, and the free route is all-or-nothing | **Growth:** invites pay off from the first friend |

<br/>

---

## 1 · 💞 Mutual-crush "reveal moment" with a gentle nudge

> **What:** When two people have each other as a crush, both are notified **at the same moment** (*"Someone you added also added you"*). If a crush hasn't joined yet, Coy sends an **anonymous** *"someone's interested in you"* invite that never says who.

```mermaid
flowchart LR
    A["➕ You add a crush"] --> B{"Are they on Coy?"}
    B -- No --> C["📩 Anonymous invite:<br/>'Someone's interested in you'"]
    C --> D["They join"]
    B -- Yes --> E{"Did they add you too?"}
    D --> E
    E -- Yes --> F["🎉 Both notified<br/>at the same moment"]
    E -- Not yet --> G["⏳ Status shown on your crush:<br/>notified · on Coy · waiting"]
```

### Why it's needed

- 🎯 **It's the core of the product.** Coy's whole value is the mutual reveal, so that moment should be the best-designed, most celebrated part of the app. Today a match can sit unnoticed until someone reopens the app.
- 🔁 **It drives retention.** Notification timing is the main retention loop for this kind of product. A symmetric alert keeps the privacy promise intact, because neither side learns anything before the other.
- 📈 **It brings in new users.** Anonymous invites to non-users turn every added crush into a way to grow, without exposing who added them.

> [!NOTE]
> **🔍 Observed in the app**
>
> Adding a crush by phone number was quick, and Coy correctly refused my own number. After that, though, the crush just sits in "Your crushes" (1/3) showing the name, number and "No note yet". The home card promises "We notify them anonymously", but nothing on the crush tells me whether they've been notified, whether they're already on Coy, or what happens next. The only nudges are a "Write a note" icon and a "More ways to reach" icon. My invite code and share link live in a separate "Get a slot free" card framed around earning slots, not around the crush I just added, so the invite flow feels disconnected from the add-a-crush moment.

| | Today | With this feature |
|---|---|---|
| After adding a crush | Name, number and "No note yet" | A clear status: notified, on Coy, or waiting |
| Inviting the crush | Share link sits in a separate slots card | The invite is part of adding the crush |
| When it's mutual | Noticed whenever someone opens the app | Both people notified at the same moment |

<br/>

---

## 2 · 🎁 Earn extra slots (free) by inviting friends and by verifying

> **What:** Crush slots are limited. Coy already gives one free slot once **3** invited friends join and add a crush. Make it **incremental** instead: a bonus slot for **each** invited friend who signs up and verifies, and another for completing **email verification**. Keep paid slots for people who want more.

```mermaid
flowchart LR
    subgraph Today["Today"]
        T1["Invite 3 friends"] --> T2["All 3 join<br/>and add a crush"] --> T3["🎁 1 free slot"]
    end
    subgraph Proposed["Proposed"]
        P1["✉️ Verify email"] --> P2["🎁 +1 slot"]
        P3["👋 Friend joins and verifies"] --> P4["🎁 +1 slot each"]
    end
```

### Why it's needed

- 💳 **It earns trust before asking for money.** The extra-slots screen leads with payment at the moment users feel the most intent. An all-or-nothing "3 friends" goal is a high bar. Earning a slot per friend gives quick, visible progress, builds trust and brings in users.
- 🔗 **It ties three goals together:** growth, activation (verification) and monetization. People who invite friends also get more mutual matches, which is where the product pays off.
- 🔒 **It keeps the privacy model intact.** A friend joining reveals nothing about who added whom.

> [!NOTE]
> **🔍 Observed in the app**
>
> "Get more slots" opens a "Launch offer" paywall: +1 crush ₹49 (struck-through ₹199), +3 for ₹129 (₹499) and +5 for ₹199 (₹799, "Best value"), paid via Cashfree. The +3 pack is preselected, so the big button already reads "Pay ₹129". The free route ("Or get one free": invite 3 friends; when they join and add a crush, you get a free slot) exists but sits below the Pay button, and progress is all-or-nothing ("0 of 3 joined"), so nothing is earned until the third friend finishes. There's no reward for verifying.

<div align="center">

| Pack | Launch price | Was | Per crush |
|---|:---:|:---:|:---:|
| +1 crush | **₹49** | ~~₹199~~ | ₹49 |
| +3 crushes *(preselected)* | **₹129** | ~~₹499~~ | ₹43 |
| +5 crushes ⭐ *Best value* | **₹199** | ~~₹799~~ | ₹40 |
| Invite 3 friends | **Free** | | 1 slot, after all 3 join |

<sub>Prices as seen on the "Get more slots" screen during the run-through. They include GST and are paid via Cashfree.</sub>

</div>

<br/>

---

<div align="center">
<sub>← Back to the <a href="README.md">Coy · Discover prototype</a></sub>
</div>
