# University of San Diego expo: robots that brew, steer and search (2026-12-22)

Story artwork for the 2026-12-22 `san-diego-ai` LinkedIn post (Buffer post 6b2a9c3b73c50221fe6f515d), from the USD News
Center story of Dec. 17, 2026: https://www.sandiego.edu/newscenter/175086

| file | what it is |
|---|---|
| `usd-robots.mp4` | 19 s seamless loop, 1080x1350 (4:5), 30 fps, H.264, silent |
| `usd-robots-still.png` | the frame at t = 11.5 s; the post was first queued with it, then published with the video |
| `scene.js` | the landscape, the machines and their choreography, as SVG posed by `frame(t)` |
| `render.js`, `copy.json` | the Playwright + ffmpeg renderer, and the header and footer text |

## What happens, and where it comes from in the story

One landscape instead of a numbered list. Each caption sits beside the machine it describes.

- 0-6 s, the robot barista: a double shot is ordered, the arm places the cup, flips the switch, pours and serves.
- 6-13 s, the self-driving go-kart: its seat holds only the cup. Its camera lights up the taped course as it reads it.
- 7-13 s, the search drone: a fixed wing, as the students designed it. Night falls and its thermal beam passes over a coyote
  (`ANIMAL`) and locks on the hiker (`PERSON`).
- 13-19 s: the hiker gets the espresso, the sun comes back up and everything returns to its start.

The three are separate student projects. The espresso delivery that links them is the cartoon's joke, not a claim in the
story, and the machines are illustrations, not the students' builds. The still's alt text said so; the published video
carries no alt text. No generative
image or video model was used, and there is no logo, wordmark or URL in the frame.

## Re-render

Needs Node with Playwright and ffmpeg, and the slam-post fonts folder (Fraunces, Inter).

```
FONTS=<claude-global>/skills/slam-post/fonts node render.js video usd-robots.mp4 4
FONTS=<claude-global>/skills/slam-post/fonts node render.js preview still 11.5
```
