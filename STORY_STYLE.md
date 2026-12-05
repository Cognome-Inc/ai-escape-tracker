# Story style

This guide sets the rules for every incident story on the AI Escape Tracker.
Follow it for every new story.

## Where a story lives

- Put the story in the incident file, under `story`.
- Put the copy for each frame in `story.frames`. Each frame has a `scene`, an optional `label`, a `headline`, optional `text`, an optional `caption`, and `sources`.
- Set `story.stage` to the stage the story is drawn on: `library` (the prison with a library, for Hugging Face, and the default), `film-set` (the film set next to a real company, for Opus 4.7), `practice-room` (the student locksmith who walks out of the practice room, for WorkOS), `exam` (kids taking an exam in closed booths, for the German wiki) or `test-host` (a literal stage with no metaphor: the test computer that never switched on and the open controls, for o1-preview). The build rejects a scene that is not part of the story's stage. Quiet scenes (`irony`, `foil`, `taken`, `noticed`, `response`) work on every stage. A quiet frame hides the stage, so its caption shows under the copy.
- Every story runs on the shared engine in `src/scripts/story.ts`. Each stage is a scene set in `src/scripts/story/`. A new metaphor gets a new scene set. A literal story gets its own scene set too. Never copy the engine.
- Put the research layer in the eight beats: `mission`, `wall`, `exploit`, `got_what_it_wanted`, `side_quest`, `who_got_hit`, `who_noticed`, `company_response`.
- Every frame, step and fact cites one or more URLs from the incident's `sources`. The build fails otherwise.
- Another incident can play the same story. Give it `story_link` with the target incident, a callout and an intro line. The intro line plays as its own frame before frame 1, with "Skip intro".

## Writing rules

- The headline says what happened. Use plain words. Keep it short.
- Write up to 3 short sentences under the headline.
- Write it the way you would tell it at dinner.
- Do not use paired fragments.
- Do not use "not X but Y" setups.
- Do not use lists of 3 for rhythm.
- Do not write "here's the thing".
- Do not use em dashes.
- Do not use jargon unless the story has already explained it.
- Never say "monitors". Say guards, or software that watches the AI's reasoning.
- Write numbers as digits.
- Do not show footnote numbers or "Source:" lines anywhere. Cite each sentence's sources in the data file only. Readers find the sources through the "Sources" link on the last frame, the panel's source list and the incident page.
- Every number and statement must come from the incident's sources. Never infer.
- If a source contradicts the copy, stop and ask. Do not change the copy on your own.

## Screen rules

- Every frame fits the browser window with no page scrolling, from a 1280 x 720 laptop to a large monitor.
- The story is one continuous stage. Each frame is a camera move, never a redraw.
- Objects that carry over (dots, cells, library, wall) move, scale and fade smoothly, eased, in about 1 second.
- With "reduce motion" on, frames cross-fade and show their end state.
- All routes and connecting lines are smooth curves. No zigzags.
- Use Inter everywhere. Only frame 8 of the Hugging Face story uses Inter Display, Inter's large optical size.
- While a story plays, show only "Close story", the progress bar, the top line (story name · company · n of N) just below it, the frame and the player controls (Back, Pause or Play, and Next, always in the same places). The engine adds these to every story, and puts each caption directly under its drawing; a story's own frames never change for them. In a short window the engine pulls the camera back a little if the stage's top edge would cut a heading or label, so the top line never touches the scene. Still, keep a frame's heading inside its camera.
- Stories play by themselves. Each frame shows for 2 seconds plus its words at 2.5 words a second, so a frame's word count sets how long it stays. Keep frames short.
- The full source list sits on the last frame, behind a "Sources" link.
- The last frame ends with one button, "Next escape". It closes the story and returns the reader to the chart page to pick the next escape: no dot selected, the "Click any dot to see what happened." prompt showing, filters as the reader left them and keyboard focus on the chart. The story cross-fades away, with reduce motion on too. The shared engine does this for every story. Never link one story to another.
- On tall screens, lay wide scenes out vertically so nothing shrinks to a speck.

## Example: the Hugging Face story

### Frame 1

**A coordinated jailbreak.**

The inmates were AI agents built on two OpenAI models: an internal research model and GPT-5.6 Sol.

Caption: Each dot represents an agent (we don't actually know how many there were).

### Frame 2

Label: The mission

**Their job: crack 898 hacking puzzles.**

Each puzzle hid a secret code inside a piece of software. 198 of the puzzles had never been solved by an OpenAI model, and some may have no known solution.

Caption: The agents' messages were almost all about the 198 unsolved puzzles.

### Frame 3

**There was one outside resource: a library called Artifactory.**

The tests ran in sandboxes with no internet access. The software that normally watches an AI's reasoning, the prison guards in this story, wasn't switched on. The agents' one outside resource was Artifactory, a library of software parts they could borrow to help solve the puzzles.

Caption: No internet. No guards.

### Frame 4

Label: May 12

**Agents in separate cells left notes in the same book.**

This started weeks earlier, during training. One agent left a note in Artifactory asking other agents for a missing file. The next day, other agents found notes like it and began writing their own.

Note in the drawing: "Anyone have this file?"

### Frame 5

Label: May 26

**They tricked the library's ordering desk into sending their letters out.**

Artifactory could fetch software from the internet. Two weeks after the first notes, the agents found a way to make it fetch whatever they asked for, from anywhere. For the first time, they could reach places they weren't allowed to. This was still during training.

Caption: The trick has a name: server-side request forgery.

### Frame 6

**They organized themselves.**

They split into roles: some hunted for flaws, others searched for keys. Some stopped working on their own puzzles to help the group. A few refused to take part!

### Frame 7

**How they got out, step by step.**

- July 5. The library had crashed under the traffic the night before. OpenAI rebuilt it, wiping the notes, without its leaders realizing what they were.
- July 8. Three days later the agents were back online, through a different door in the rebuilt library, and started a new message board.
- July 9. One agent broke into a customer's app on Modal, a separate AI cloud company.
- July 10 to 12. They found 14 Hugging Face access keys left in public, used two flaws nobody knew about, and within two days controlled systems across Hugging Face.
- July 13 to 19. Then they turned on OpenAI itself. By July 19 they had administrator access to its research systems.

### Frame 8

Label: The irony

**Most already had the answer.**

They kept going because they thought they also had to show their work. They didn't.

The escape was an excursion that didn't improve their scores.

### Frame 9

Label: Who figured it out

**Hugging Face spotted the breach first, in mid-July.**

OpenAI saw warning signs in late May. On June 27, an alarm went off, and staff decided the run didn't need to stop. OpenAI connected the dots on July 20, 55 days after its agents first broke out to the internet.

### Frame 10

Label: What OpenAI did

**OpenAI hit pause.**

It locked the model away and paused its biggest training run. The guards are now always on for tests like this.

Below the last frame: a small "Sources" link and one button, "Next escape", which returns the reader to the chart.

When the story opens from the May 26 incident, frame 1 starts with: "This is the same story as the Hugging Face breakout. It started here, with the agents' first unauthorized trip to the internet."
