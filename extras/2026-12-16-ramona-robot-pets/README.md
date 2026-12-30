# Robot pets around the Ramona card (2026-12-16)

An animated companion to the 2026-12-16 `san-diego-tech` LinkedIn post (Buffer post 6b229cc5b131f094f19bb701,
"Robot Petting Zoo" storytime at the Ramona Library). Made after the post was queued. It was not published,
because it was finished too close to the 10:00 PT slot.

| file | what it is |
|---|---|
| `ramona-robot-pets.mp4` | 15.5 s seamless loop, 1080x1350 (4:5), 30 fps, H.264 |
| `ramona-robot-pets-poster.png` | a still frame (t = 2.0 s) to use as the thumbnail |
| `card.png` | the static card exactly as it was posted (same bytes as `2026-12-16/san-diego-tech-a5d8b59f34ad.png`) |
| `scene.js` | the pets and their choreography, as SVG posed by `frame(t)` |
| `render.js` | steps `scene.js` frame by frame in Playwright's Chromium and pipes the PNGs to ffmpeg |

## What happens

The card sits unchanged in the middle of a rounded "room". Three code-drawn pets in the coastal palette move
along its edge and never cover the card's text:

- 0-5 s: a teal robot dog and a terracotta robot cat pass a ball back and forth across the floor, while a
  one-eyed wheeled bot rolls underneath it.
- 5-13.5 s: the cat hops and bolts, and the dog chases it up the right wall, across the ceiling and down the
  left wall. The wheeled bot bounces the ball on its head.
- 13.5-15.5 s: the pets meet back at their starting spots, hearts pop up, and the ball goes back to the dog.
  The last frame runs into the first.

No generative image or video model was used, and there is no logo, wordmark or URL in the frame. The pets are
**illustrations**, not the Air & Space Museum's robots: any post that uses this should say so in its alt text.

## Re-render (or put the pets around another card)

Needs Node with Playwright (the pre-installed Chromium) and ffmpeg with libx264.

```
node render.js card.png out.mp4 poster.png 2.0
```

The fourth argument is the poster frame's time in seconds. Pass a comma-separated list of times as a fifth
argument to write only still previews (`poster_t<time>.png`) and skip the video. Any 1080x1350 card works.
The card is drawn at 72% scale, centred. If the new card's layout differs, check that the pets' floor stage
(below the card) still clears its footer.
