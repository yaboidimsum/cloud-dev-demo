# Agent skills page — decided from /proto/agent-skills (2026-12-09)

- Direction: Directory. Rows grouped by type, the site's shared filter bar (type + creator) and search, like /resources
- Each row: skill name, GitHub source, one-line note, install box
- Install box: one page-wide "Command / AI prompt" switch, remembered in localStorage
  - Command: `npx skills add <owner/repo> --skill <name>` (flag confirmed from `npx skills --help`)
  - AI prompt: asks the agent to run that command, then say when it will use the skill
- Copy: Copy → Copied swap for 1.5s; a refused clipboard write shows nothing rather than a false "Copied"
- Long commands scroll sideways and fade at the right edge on phones
- Tweets: `react-tweet`, rendered on the server and folded under "Found via @handle" on the skill they led to; theme-aware, no widgets.js
- Creator = the GitHub owner of the source repo
- Excluded: Emil Kowalski's skills and anything from aiforui (paid, not public)
- Rejected: Feed (a monthly timeline told the story but had no filter or search, and full tweets made it slow to scan)
- Rejected: Split (posts in their own grid were cut off from the skills they introduced, and meant two sections to maintain)
