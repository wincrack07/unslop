# Touch screens

Rules for screens used with a finger: phones, tablets, point of sale counters and self-service kiosks. Read this before the passes when the screen is touched, not clicked. Where a rule here differs from the passes or the tokens in the skill, this one wins.

The tokens in the skill are sized for a pointer and a person sitting down. A touch screen is used standing, in a hurry, by someone looking at something else, and sometimes by a person who has never seen it before.

## Who is touching it

Decide this first, because it sets the density.

- **A trained operator**, like a cashier on a point of sale. Uses it all day and wants speed. Dense is right: many items per screen, no confirmation on common actions, the same thing always in the same place.
- **A first-time customer**, like someone at a kiosk. Has never seen it and will not read. One decision per screen, large type, few words.
- **An owner on a phone**, checking something between other things. One screen, one answer.

Landing page air on a point of sale is slop, and so is point of sale density on a kiosk.

## Sizes

Starting values. Keep the project's own when it has them.

| | Phone | Tablet and counter | Kiosk |
| --- | --- | --- | --- |
| Smallest target | 44 | 48 | 64 |
| Primary action | 48 to 56 | 56 | 72 to 96 |
| List row | 48 to 56 | 48 to 56 | 72 and up |
| Gap between targets | 8 | 8 | 12 to 16 |
| Body text | 16 to 17 | 16 to 18 | 20 to 24 |
| Smallest text | 12 | 12 | 16 |

- These replace the 32 to 36 rows of the Spacing pass and the navigation rule in the skill.
- A screen that runs on touch hardware takes these sizes at every width. A screen used mostly with a pointer, and on a phone some of the time, keeps the pointer sizes at desktop widths and takes these at phone widths.
- A target is the whole area that reacts, not the icon inside it. A 20 icon in a 48 box is a 48 target.
- Destructive and confirming actions do not sit next to each other. A hurried thumb lands on the wrong one.

## No hover

- Nothing appears only on hover. An action hidden until the pointer is over a row does not exist on glass, so show it, or put it behind one visible button.
- The pressed state is the only feedback, so it is immediate and clear: a surface step, and a tiny scale down.
- A tooltip is not a place for information. If the label needs one, rename it.

## Where things go

- On a phone, the main action sits within reach of the thumb, in the lower part of the screen, clear of the system's own bars and the safe areas.
- On a tall kiosk, everything a person must touch sits in the lower two thirds. The top is for looking, like the brand or the picture. A person in a wheelchair and a child cannot reach it.
- The running total and the action that moves forward stay in one fixed place on every step.
- Design both orientations when the hardware comes in both. A portrait layout stretched sideways is not a landscape layout.
- A screen read at a glance, like one in a car, follows the platform's own templates. Fewer items, bigger, and no body text.

## Seen in bad light

- Counters and kiosks sit under bright light and behind glare. Text that matters reaches 7 to 1 contrast, and no weight below 400 at any size.
- A boundary that matters, like the edge of a button or the line between two items, is a real border or a clear surface step. A hairline at 6% disappears on a sunlit panel.
- Color alone never carries a state. A selected item also changes shape, weight or gets a mark.

## Copy

- Buttons start with a verb and name the result: `Pay $12.50`, `Add to order`.
- One question per screen on a kiosk.
- Avoid the keyboard. Offer choices to tap, and a large number pad when digits are needed.
- When a screen resets after a time without touches, say so before it does and give a way to stay.

## Motion

- An idle loop on a kiosk is motion with a reason. It shows the machine is on and free. Keep it to one calm loop, and stop it at the first touch.
- A wait that involves money shows progress and says what is happening, like `Waiting for the card reader`.
- Everything else follows the Motion pass. Honor the system's reduced motion setting.

Many of these screens are white label, with each business bringing its own logo and colors. The rules for that are in [existing-product.md](existing-product.md).

---

Part of unslop by Damir Sokolovsky ([@heydamir](https://x.com/heydamir)), CC BY 4.0. Keep this credit in copies and adaptations. This file was added in the fork by Julio Saldaña.
