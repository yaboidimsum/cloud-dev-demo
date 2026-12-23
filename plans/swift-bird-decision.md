# SwiftUI swift — decided from the in-place picker on Home

Pressing "SwiftUI" in Home's intro lets a swift out. It lives with the Claudes until SwiftUI is pressed again.

- Direction: **Resident+**. Resident (one swift moves in and stays), mixed with Chase's landing.
- The bird: an original pixel swift on the Claudes' 3px grid, 17×12, in Swift orange (`oklch(0.65 0.199 31.6)`, wings `oklch(0.5 0.165 31.6)`, belly `oklch(0.87 0.065 42)`). Drawn from the side. Not Apple's Swift mark.
- Flight: cruise 240px/s, turn rate 240°/s, wingbeats 7Hz in bursts of 3–6, glides 0.45 (each glide 0.4–1.6 × that, in seconds). It pitches up to ±0.6 rad with its heading and flips to face where it's going.
- Noticing: a Claude within 480px (2.4 × 200px) turns to watch it. The first one it passes within 200px goes wide-eyed, jumps and says a line. That's at most one line every 6s, and each Claude waits 12s before speaking again.
- Landing (adopted from Chase): every 8–15s it picks a Claude you can see. The Claude stops where it stands ("Hold my hat"), jumps at the bird 2 or 3 times while it dodges ("So close.", "Almost!"), then the bird lands on its head.
- Arms-up welcome (adopted from Chase): on landing, the Claude raises its arms, smiles, and says "Got— oh. It likes me." or "We're friends now. That counts as catching it." The bird sits 4–7s, then takes off, and the Claude hops home.
- Only SwiftUI sends it away. It never leaves the screen while it's out. It stays out through reloads (sessionStorage, this tab), and flies out of the logo again 900ms after Home loads.
- Pressing the bird startles it off. If a Claude was mid-chase or carrying it, that Claude says "You scared it."
- Reduced motion: it sits on the SwiftUI word, follows the word as the page scrolls, and stays until SwiftUI is pressed again.
- Left behind:
  - Flyby (one pass per press). It was gone too soon.
  - Plain Resident's landing (fly in, "There's a bird on me"). Chase's hops and welcome make the landing an event.
  - Chase's ending, where the bird flies home after the landing. "The bird shouldn't disappear unless user click SwiftUI."
  - Flock (up to 12 swifts). Too busy beside the content.
- Known cost: on a Claude wearing the red cap, the bird is hard to see, red on red.
