# Elite Dental Clinic: research notes

Everything on the site comes from the clinic's own Facebook page and video, plus one confirming listing. Collected 22 December 2026.

## Sources

- **Facebook page:** "Elite dental clinic", category Dentist & Dental Office, id 61586882386664, 127 followers.
- **U.S. Embassy Monrovia, Medical Assistance page** (lr.usembassy.gov/medical-assistance/). It lists Dr. Samer AlZoughbi, Elite Dental Clinic, AMI Building 3rd Floor, +231771110111. This matches the Facebook page. The same page notes that clinic credentials are not monitored publicly.
- **Introduction video:** "Your smile deserves the best care!", 67 seconds, posted as two reels (1280x720 and 1920x1080). All photos on the site are stills from it.

## Facts used

| What | Value | Where from |
|---|---|---|
| Address | 3rd Floor, AMI Building, 1st Street, Monrovia, Liberia | About tab; every flyer and post |
| Phone / WhatsApp | 077 111 0111 / +231 77 111 0111 | About tab (WhatsApp number listed) |
| Email | elite.dental.33@gmail.com | Opening post and the Independence Day post |
| Dentist | Dr. Samer AlZoughbi | Opening flyer and Independence Day flyer: "Dr. Samer AlZoughbi: +231 771110111" |
| Opened | Officially open, post dated 9 April (2026) | Opening post |
| Slogan | "Elite .. Goodbye Pain, Hello to Your Perfect Smile." | Every post and flyer |
| Tagline | "Your Smile. Our Priority." / "Your smile deserves the best care!" | Intro post |
| Hours | Not published (Facebook only shows "Closing soon") | About tab |
| Prices | Not published | none |

## Services, word for word from the opening flyer

- **Restorative & General Dentistry:** Restorative Fillings: Amalgam, Composite · Ceramic Inlays · Endodontic Treatment: Root Canal therapy · Minor Oral Surgery
- **Periodontal Care:** Periodontal Treatment: Gum Care & Treatments
- **Cosmetic Dentistry:** Dental Veneers: Zirconia & Ceramic · Hollywood Smile (Composite & Ceramic)
- **Prosthodontics:** Crowns and Bridges: Porcelain, Zirconia & E-max

**From the cover image:** General Dentistry, Orthodontics (Braces), Dental Implants, Cosmetic Dentistry, Periodontal Care, Extractions, Root Canal Therapy.

**From posts:**
- Intro post: "routine checkups and teeth cleaning to braces, dental implants, cosmetic dentistry, and more".
- Braces post: colourful braces. "Sweet pink, bold blue, vibrant green, or a colorful rainbow mix", "Every month, you can switch it up". It also mentions precision and comfort: "fast tooth movement with minimal discomfort".
- Whitening post: "Premium Whitening", "Fast & Gentle", "maximum shade longevity".
- Opening post: "We combine medical expertise with the latest dental technologies to provide the exceptional care you deserve. Whether you are looking for cosmetic enhancements or preventive care, our specialized team is here to serve you." and "We are here to take care of your smile and ensure a pain-free experience."
- Video subtitle: "using state of the arts dental equipment, and technology".

## Reviews

The site shows first name and initial only.

- **Joseph Joseph** (recommends): "I was really impressed with the attention given to the patients; the treatment was very kind."
- **Dano Sirleaf** (recommends): "The clinic is very clean and the service is excellent."
- **Binta Kamara** (comment on the intro video): "I was there and the service was very nice"

Facebook recommendations carry no star rating, so the site shows none.

## Photos

Stills from the intro video were cropped to keep its burned-in subtitles out (see `docs/build_images.py`).

**Used:**
- the building (with its "AMI Expeditionary Healthcare" sign)
- hallway, reception and waiting area
- consultation desk
- treatment room and the intraoral camera screen
- framed certificates
- the dentist at work
- one team member in green scrubs, seen both at the front desk and at the chair

**Not used:**
- **Facebook post images** (stock models on flyers)
- **Crops dropped:** a front-desk crop (only a wall and part of a head), a blurry tray close-up, and frames with subtitles across the subject.

## Second pass (after feedback)

- New 1920x1080 stills: consultation, reception with the team member at the desk, treatment, treatment unit, the intraoral camera screen, and the dentist facing the camera. Saved in `src/frames2/`.
- Every photo is enhanced in `docs/build_images.py`: light denoise, local contrast, upscale when the source is small, then sharpen.
- The treatment pictures are 3D renders made for this site, not taken from anywhere else.
- The video section loads Facebook's own player for the clinic's public reel (id 3251555395234631) only when the visitor presses play.

## Things that are inferred, to confirm with the clinic

- The dentist shown in the video is labelled as Dr. Samer AlZoughbi. He is the only dentist in the video, and the clinic's flyers name him as the contact, but the video itself doesn't caption him.
- The team member in green scrubs is shown without a name: "Clinic team, chairside and front desk".
- The logo was cut from the video's opening frame. A clean original file from the clinic would be sharper.
