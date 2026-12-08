# Card tap echo: decision

Decided from `/proto/card-wave` (deleted). Lives at `/card`, in `components/nfc-card/save-echo.tsx`.

- Reference: a screen recording of dotted, colored dither bands flooding in from a card's edges.
- Direction: Dissolve. A dotted spectrum ring spreads from the contactless mark. The faces
  break into card-white dots on either side of it, so the old face dissolves out and the new
  one assembles in.
- Arrival: the card lands blank, then after 450ms the echo reveals the front.
- Save contact: the echo turns the front into "Contact Saved!". A check draws itself when the
  ring reaches it (280ms stroke, 60ms delay). The saved face holds for 2600ms, then echoes
  back to the card.
- "Saved" is the click on Save contact: the page cannot see Contacts. If the contact sheet
  takes the page away (iOS), the echo waits until the page is back in front.
- Numbers: 1300ms reveal, ease-out cubic. Ring depth 30% of the card's short side, Gaussian
  width 0.55 of that, dissolve band 1.6 ring widths. 5px dot pitch, dots 0.6 of the pitch,
  ordered 4×4 Bayer dither. Colors `oklch(0.7 0.16 h)` around the hue wheel.
- Reduced motion: no ring. The new face fades in over 200ms and the check is already drawn.
- No JavaScript: the front shows unmasked.
- Rejected:
  - Edge flood (the recording's literal look): loudest, and it covered the name for half a second.
  - Border lap: too quiet to notice on a phone.
  - Wipe: a hard edge under the ring. Crisp, but old and new text overlapped mid-wipe.
  - Checklist: rows for name, role, email and links ticking as the ring passed. Too much text
    for the card.
