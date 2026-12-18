# Kingdom 9: The Heraldic Accord (DRAFT plan, for a later build)

From a wandering adventurer to the founder of an internationally recognized noble house. Received from Nate as an extension of the Kingdom 9 Platinum Society plan ([kingdom-9-platinum-society.md](kingdom-9-platinum-society.md)) and Cole's handoff (docs/plans/v0.39.8-v0.40-cole-handoff.md on the planning branch). Not implemented. It returns to the original purpose of CODEMARK: your own crest and a legacy built around it. Kingdom 9 adds dynastic alliances, family heraldry and international recognition of the player's house, not just wealthy followers and properties.

## 1. The Union of Houses
Recruit a Platinum Society member and build enough of a relationship, then seal a formal alliance with the existing jewelry (docs/followers-guide.md):
- Alliance of Kinship: Silver Kin Necklace. Needs established Kinship. Formal family recognition and a permanent heraldic alliance. No romance required.
- Alliance of Union: Gold Union Ring. Needs established Romance. A formal romantic union and recognition between two noble houses. Existing relationship rules (one spouse at a time) stay.
Both paths give equally meaningful heraldic rewards. Nobody has to pursue romance to get prestigious rewards.

## 2. Choose the future of your house
After the alliance the follower makes a unique offer ("We have traveled together, built a friendship and shared our fortunes. Perhaps it is time our houses shared something greater."):
- Accept their family crest: become a recognized member or ally of their house and unlock their hereditary crest for authorized Secondary Crest use.
- Invite their family to adopt your crest: their estate recognizes your house and may display your banner with their permission.
- Create a united family crest: an optional third path combining elements of both houses into a new ceremonial crest.
The player-designed Primary Crest is always preserved. Builds on the Secondary Crest system (docs/secondary-crest-guide.md) and the Crest Box (docs/crest-box-guide.md).

## 3. Grand quest: The Nine Kingdoms Covenant
Establish your house's recognition across the known world. The allied family commissions crafted plaques with your crest, and you visit every inn in CODEMARK to have its proprietor display one.
1. Visit an inn. 2. Speak to the proprietor. 3. Present your Heraldic Charter. 4. Get permission to install the plaque. 5. The plaque physically appears inside the inn. 6. The proprietor enters your house in the Covenant Register.
Some innkeepers accept at once because they know your deeds; others ask a small favor, delivery, local investigation or proof of goodwill. This gives a reason to revisit the older kingdoms.

## 4. The Covenant Register
A permanent register in the MarkBook or Crests menu: House name and heraldic recognition, an overall count and percentage, and a count per region (The Frontier, Kingdoms 1 to 7, Kingdom 8 and 9 pending until they have inns). The concept shows 17 of 27 using the 27 configured Transporter destinations as a rough reference only. Cole should generate the quest requirements from stable inn identifiers (the same data as data/transporter.json), never a hardcoded inn count. Kingdoms 8 and 9 need inn registration.

## 5. The grand reward: a Grand House
Completing the Covenant elevates the existing house into a Grand House recognized throughout the known kingdoms. Achievement: House of the Nine Kingdoms. Title: Grand House (player's house name).
| Reward | Benefit |
|---|---|
| Grand Covenant Crest | Exclusive legendary crest |
| Grand House status | New prestigious house title |
| International Hospitality Charter | Complimentary ordinary lodging at participating inns |
| Enhanced Transporter | Optional reduced travel time between registered destinations (a refinement of the existing Transporter, not a replacement) |
| Heraldic recognition | Innkeepers acknowledge your house |
| Grand Embassy deed | A unique property in Kingdom 9 |
| Diplomatic commissions | New repeatable political and commercial quests |
| Covenant Register | Permanent record |
Recommended major rewards: the Grand Embassy, the Grand House title and the international hospitality privileges. Avoid excessive passive gold or overpowered combat bonuses.

## 6. The Grand Embassy
In Kingdom 9's Central Imperial District, an international headquarters rather than an ordinary manor: a grand residence and throne room, a heraldic gallery of allied crests, a diplomatic council chamber, guest bedrooms for followers, partnership offices, a courtyard, an international map and the Covenant Register, and a banner with the player's crest. Followers can be sent there using the normal property and household mechanics.

## 7. Grand House diplomacy
Direct involvement in the Platinum Accord (see the Kingdom 9 plan and handoff): trade agreements between kingdoms, hosting representatives at the Embassy, mediating disputes between noble families, inviting more Platinum Society houses into the alliance, funding village improvements, diplomatic commissions from rulers and merchants. Influence comes from relationships, diplomacy, exploration, commerce and reputation, not conquest.

## 8. Heraldic achievements
| Achievement | Requirement |
|---|---|
| A Bond of Silver | Establish a recognized Kinship alliance |
| A Union of Gold | Establish a recognized romantic alliance |
| The Allied Standard | Receive another family's heraldic recognition |
| A House United | Establish a joint family crest |
| The Wandering Herald | Register plaques across multiple kingdoms |
| House of the Nine Kingdoms | Complete the Covenant Register |
| Platinum Sovereign | Complete the advanced political and legacy requirements |
Future kingdoms can add recognition milestones without removing earned achievements.

## Proposed roadmap (numbering flexible)
v0.40.10 Platinum Bonds and Heraldic Alliances, v0.40.11 Platinum Nights, v0.40.12 The Nine Kingdoms Covenant, v0.40.13 Grand Houses and International Embassies, v0.40.14 The Platinum Accord and Sovereign Diplomacy.

## Working notes (Claude, DRAFT)
- Reuse: the Transporter's inn list (data/transporter.json, which already has stable shop ids) for the Covenant Register; the Secondary Crest and Crest Box systems for the crest choices; the follower Kinship and Romance bonds and the existing ring perks for the alliances; the household and estate systems for the Embassy.
- Plaques need a per-inn building decoration (drawn in code, like the other props) and a state map of registered inns; the Register counts from the same ids, so new inns (Kingdom 8 and 9) count automatically.
- The Platinum Society members are original characters (see the likeness notes in the Kingdom 9 plan), so a family crest for each is ours to design.
