# Werewolves — Regal Papercraft (V11)

Owner approved and reaffirmed the human-form pair on 2026-12-23. Wolfclan and Wulff are interchangeable provisional clan surnames, as explicitly approved by the owner. Keep one stable record per identity; final given names remain subject to roster reconciliation.

![Approved paired human-form visual reference](human-form-approved-pair.png)

- Original approved composite reference: 1536 × 1024 PNG, SHA-256 `b7f666897316d3a76d62f209481a1e0b6d089765aaa91088c1647cc029bc6a54`.
- The image is a concept master with a background, not an isolated sprite or modular rig. Preserve it unchanged; separately author transparent individual masters and modules.
- Female matriarch: age 45, Aldermark. Two adult daughters: Lyceria. Younger adult variants (daughters and sons) typically 19–24; the distinct village is predominantly young adult, with more men. Potential island location before Kingdom 10 is not fixed.
- Human form: fully human face and ears, no permanent tail or fur; warm complexions, pale/silver hair options, olive/gold eyes, tribal textiles and ornaments. Preserve individual anatomy, faces and outfits.
- Canon transformed form: a large quadrupedal wolf approximately twice the size of an average dog. No required intermediate form or upright wolf transformation. White wolf transformed art is now approved. Modular anchors and runtime integration remain pending.
- Keep Catfolk and Werewolves independent. Do not confuse this clan with Fenrath or other Sovereigns.
- Three early-game encounters (mother and two daughters); the clan surname Wolfclan/Wulff is provisionally accepted; final given names and individual records await expansion roster reconciliation. The male in the illustration establishes the male visual baseline, not a named son or a fourth early encounter.

## Approved young-adult and transformed references

Approved December 23, 2026: [young adult lineup](young-adult-approved-lineup.webp) (left to right: daughters 19 and 23, male village examples 21 and 24). These ages apply to the approved concept samples; stable NPC IDs and final names still require reconciliation. Both daughters are in Lyceria; mother stays in Aldermark. Male examples are village concepts, not extra early-game encounters. [White wolf male/female pair](white-wolf-approved-pair.webp): natural four-legged walking wolves, white/silver fur, gold/olive eyes, roughly twice the size of an average dog, larger and smaller sample builds. No bipedal or intermediate form and no human equipment rendered on wolf bodies. Preserve original human-form pair.

## Follower Transform button — owner-confirmed feature requirement

A recruited Werewolf/Wolfclan follower has a unique Transform control in that follower's management panel, analogous to Lumen's existing companion form switch but independent of it. Toggle human form into a grounded, walking quadrupedal white wolf; the reverse action restores the same human follower. Not floating light, not a humanoid wolf, not a new summon. Other follower species do not receive this Werewolf-specific button. Existing Lumen behavior remains unchanged.

Proposed implementation and acceptance criteria (not live yet): use stable follower ID and persisted per-follower form; preserve identity, recruitment/relationship progress, party slot, inventory/equipment, HP and position across form changes; switch render and ground movement/animation/footprint appropriately without duplicating actors. Show contextual Transform / Return to human labels, and retain form through save/load, map transitions and party changes. Use a valid walkable footprint, with safe fallback if insufficient space. Preserve existing faction/targeting/peaceful rules. No new combat bonuses, speeds, cooldowns or automatic transformations are canonized here; separately approve those if needed. Test two independently toggled werewolf followers, other followers without the control, Lumen unaffected, save/load, collision, follow behavior and restoration.
