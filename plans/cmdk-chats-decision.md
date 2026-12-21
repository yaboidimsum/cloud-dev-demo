# ⌘K with Kumo chats — decided from /proto/cmdk

- Direction: **Unfold**. ⌘K opens as it always has, one 36rem search card. Asking Kumo, or picking a saved chat, slides a 30rem chat card out from behind it: beside it from 72rem up, over it below that.
- Search still wins Enter: typed text opens the first page unless it reads like a question ("…?", who/what/how…, more than three words) or nothing matches. Then "Ask Kumo" is first.
- Escape folds the chat away first, then closes ⌘K. Backspace in an empty chat field folds it too.
- Chats are saved in this browser only (`localStorage["kumo-chats"]`, newest 50), synced between tabs, and safe when storage is blocked or corrupt. Delete can be undone for 8 seconds.
- Answers are scripted (`components/notch/answers.ts`), with the pages they mention as links. Thinking takes 1–2 seconds, and the answer is saved with the question, so closing mid-thought loses nothing.
- Reply arrival: your bubble rises in (240ms); "Thinking" has a passing light; each word fades in 28ms apart (600ms at most for the whole reply), 380ms, 5px rise out of a 4px blur, `cubic-bezier(0.22, 1, 0.36, 1)`; links and chips follow. Reduced motion: no movement.
- Unfold slide: 340ms `cubic-bezier(0.23, 1, 0.32, 1)` on translate and scale, 240ms opacity.

Rejected:
- **One box** (one field; Tab asks Kumo): borrowing Tab surprises keyboard users.
- **Tabs** (Search / Chats, ⌘J): asking took an extra step.
- **Split** (search and chats left, chat right, always): twice as wide for people who only search.
- **Preview** (right side previews the highlighted page): the busiest; it made ⌘K a browser.
- **Chat first** (opens on the conversation): search was a step away, and search is what ⌘K is for.
