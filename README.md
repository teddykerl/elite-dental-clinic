# Elite Dental Clinic website

Single-page site for Elite Dental Clinic, 3rd Floor, AMI Building, 1st Street, Monrovia, Liberia. The layout and motion follow the "LumenDent" dental landing page shown in a TikTok reference, rebuilt with Elite's own facts, photos and brand.

## Before it goes live

- [ ] Get the clinic's permission to use stills from their Facebook introduction video.
- [ ] Confirm the dentist in the photos is Dr. Samer AlZoughbi, and ask the name and role of the team member in green scrubs.
- [ ] Ask for opening hours. They aren't posted, so the FAQ says to call or WhatsApp first.
- [ ] Ask for an original logo file. The current one is cut from a video frame.
- [x] Link previews point to https://teddykerl.github.io/elite-dental-clinic/.

## Preview

```powershell
cd elite-dental-clinic; python -m http.server 8780
```

Then open http://localhost:8780.

## Files

- `index.html`: the page.
- `css/site.css`: all styles. The colour tokens sit at the top.
- `js/tooth.js`: the 3D molar and gold ring in the hero (three.js r160, MarchingCubes). It measures the headline and fits itself into the free space, so the two never overlap.
- `js/app.js`: interactions and GSAP motion:
  - specialty tabs, treatment filters, two carousels, FAQ and two-step booking
  - the hero entrance and pinned scroll scene
  - word reveals, image shutters and the footer wordmark
- `assets/img/`: web photos built and enhanced by `docs/build_images.py` from stills in `src/frames/` and `src/frames2/` (needs `opencv-python-headless` and `numpy`). `src/` is not uploaded.
- `assets/img/treat-*.webp`: the 12 treatment pictures, 3D teeth rendered for this site by `docs/render-teeth.html` (open it on the local server with the still receiver running).
- `docs/01-research-notes.md`: every fact and where it came from.

## Sections (reference → this site)

| Reference (LumenDent) | Elite version |
|---|---|
| Hero: 3D tooth with a glowing ring, three stats, hours pill | 3D molar with a gold ring and the clinic's slogan. The stats are facts (4 specialties, 3rd floor, opened 2026). An address pill replaces hours, which aren't published. |
| About with two feature cards and a photo | Their own words, plus the reception photo |
| Four specialties tabs | The four specialties from their opening flyer |
| Services tabs and cards | 12 treatments, each with a rendered 3D tooth and a plain explanation, filterable |
| Team cards | Dr. Samer AlZoughbi, the clinic team, the consultation room |
| Technology cards | Intraoral camera, treatment unit, certificates |
| (new) | "Take a walk through the clinic": the clinic's own introduction film, played from Facebook when you press play |
| Before/after carousel | "A look inside Elite", real clinic photos with captions under them, plus "Good to know before you come". The clinic has no before/after photos. |
| Booking in two steps | Treatment, then name, phone and day. Opens WhatsApp with the message ready. |
| Testimonials | Their three real Facebook recommendations, without stars |
| FAQ | Answers only from their posts |
| Dark footer and giant wordmark | "Your smile. Our priority." and ELITE |

Add `?static` to the address to see the finished page with no motion (used for review screenshots). Reduced motion is respected: no pinning or entrance animation, and the tooth stands still. If WebGL or the CDN fails, a still image of the tooth (`assets/img/tooth.png`) shows instead.
