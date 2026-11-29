# Story playbook

Purpose: turn one incident into an interactive story that James only needs to review and tweak.

This playbook covers the process. [STORY_STYLE.md](STORY_STYLE.md) covers how a story reads and looks: the writing rules, the screen rules and where the story data lives. Follow both.

## 1. Pick the incident
- The company or the researchers who saw it published a primary source.
- The sources cover most beats: mission, wall, exploit, outcome, who noticed, company response.
- Rotate companies across stories. Vary tone: some serious, some strange or funny.

## 2. Research
- Read every primary source in full, not summaries.
- Build a fact table: one row per fact, with its source and the exact supporting words.
- List unknowns: anything the sources do not say. Never fill a gap (see the sourcing rules in STORY_STYLE.md).
- List contradictions between sources, and between the sources and the tracker's incident file. Fix the incident file to match the sources.

## 3. Find the story
- Write the story in one sentence. It must show an AI following its mission past a rule or warning sign. That is the tracker's theme.
- Find the twist: the fact that makes a reader stop. Examples: "most already had the answer"; "it realized the company was real and kept going."
- Find a foil if there is one: another model or person who did the opposite.

## 4. Pick a metaphor, if the story needs one
- Complex stories may need a metaphor to simplify them. A simple incident can be told literally, in plain words.
- If you use a metaphor, pick one everyday image that maps onto how the incident actually worked. Examples: a prison with a library, for Hugging Face; burglars training on a film set next to a real house, for Opus 4.7.
- Introduce it in the first two frames. Use it all the way through. Never mix metaphors.
- Explain a technical term the first time it appears, through the metaphor or in plain words. STORY_STYLE.md sets the jargon rule.

## 5. Frame structure
6 to 10 frames. Default order:
1. Setup: who and how many. The chart dot becomes the cast.
2. The mission.
3. The wall: what contained it, and what was switched off or misconfigured.
4. The exploit: 1 to 3 frames, in time order, each a visible step.
5. The twist or irony: a quiet, words-only frame.
6. Optional foil: quiet frame.
7. Who noticed: quiet frame, with dates.
8. What the company did: quiet frame. STORY_STYLE.md sets what the last frame holds. The shared engine ends every story the same way: "Next escape" returns the reader to the chart. A story never links to another story.

Cut any frame that repeats another. Prefer a quiet words-only frame over a busy drawing when the point is a single fact.

## 6. Data
- Write the story into the incident file. STORY_STYLE.md ("Where a story lives") sets the fields, the sourcing and how a second incident plays the same story.

## 7. Output for James
Build everything, then stop before publishing and deliver:
1. The preview link to the story.
2. Screenshots of every frame, desktop and phone, in `candidates/screenshots/<story>/`.
3. A one-page review sheet: the one-sentence story, the metaphor, if there is one, the copy of every frame, the fact table, unknowns, contradictions, and anything you changed in the incident file.

James reviews and tweaks. Nothing is published until he approves.
