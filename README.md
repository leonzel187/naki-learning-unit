# Naki: Cleaning Safely Around Passersby

A responsive Hebrew (RTL) and Russian (LTR) web learning unit built for **Naki**, a simulated office cleaning contractor, and packaged for SCORM 1.2 deployment in Moodle. It takes about 10 minutes to complete.

This is the Midterm Project for **Programming 3** at the Faculty of Instructional Technologies, Holon Institute of Technology (HIT), **Group 31**.

- **Live Demo (GitHub Pages):** https://leonzel187.github.io/naki-learning-unit/
- **Repository:** https://github.com/leonzel187/naki-learning-unit/

## Learning Unit Overview

The unit is aimed at office cleaning staff working in active buildings. It walks through how to spot slip and trip hazards for passersby across four stages:

| Stage | Title (HE) | What It Covers |
| :--- | :--- | :--- |
| 1. Before | מתאמים ונערכים | Four preparation steps before mopping, plus the "clean in halves" method |
| 2. During | מי עוד עוברים כאן? | Interactive corridor scene with two clickable hazards (wet floor near a door, cart and cable in a walkway), a worker/passerby view toggle, and immediate feedback |
| 3. After | השלט יורד אחרון | Three closing steps and a practice question about damp floors |
| 4. Check | מקרה נוסף: פינת הקפה | Graded form with full name, employee ID, 2 single-choice questions, and 1 multi-select question |

### Assessment & Scoring
- **Inputs:** Two validated text fields (full name and a 1 to 9 digit employee ID), two single-choice radio questions, and one multi-select checkbox question.
- **Validation:** Missing answers and invalid formats show inline messages right next to the field, and graded questions return separate feedback for correct, partial, or wrong choices.
- **Passing Threshold:** **67%** (at least 2 of 3 questions fully correct), rounded to a whole percentage.

### Bilingual Support (Hebrew & Russian)
- Learners can switch between **עברית (RTL)** and **Русский (LTR)** from the top navigation bar.
- Switching updates the page copy, `lang` and `dir` attributes, ARIA labels, image `alt` text, and swaps between Bootstrap's RTL and LTR stylesheets without losing styling mid-load.
- The chosen language is stored in `cmi.suspend_data` inside an LMS, or in `localStorage` when opened standalone.
- Copy uses gender-neutral plural phrasing in both languages ("we" in Hebrew, polite "вы" in Russian). When the LMS supplies a valid student name, the hero greeting uses their first name.

## Running the Project

### Standalone (Browser / GitHub Pages)
Open `index.html` in a browser or visit the GitHub Pages link. Outside an LMS, the unit still works end-to-end and shows a top banner letting the learner know their answers are not being saved.

### Moodle (SCORM 1.2)
Zip the root contents of this repository so `imsmanifest.xml` sits at the top level of the archive, then upload it as a **SCORM package** activity in Moodle.

> **Cache note:** Before uploading an updated package to Moodle, bump the `?v=` query string on `style.css`, `translations.js`, and `main.js` in `index.html` so browsers fetch the new files instead of cached ones.

## SCORM 1.2 Data Reporting

| SCORM 1.2 Field | Behavior |
| :--- | :--- |
| `cmi.core.lesson_status` | Starts as `incomplete` on first launch, then updates to `passed` (>= 67) or `failed` after grading. Once `passed`, it is never downgraded. |
| `cmi.core.score.raw` (`0` to `100`) | Rounded percentage score (`min: 0`, `max: 100`). |
| `cmi.interactions` | Six interaction entries: `employee_name`, `employee_id`, `Q1_identify_hazard`, `Q2_before_break`, `Q3_before_removing_signs`, and `unit_language` (`he` or `ru`). |
| `cmi.suspend_data` | ASCII-only JSON holding the active language, practice answers, form values, quiz state, lock state, and submission flag. |
| `cmi.core.lesson_location` | Last visited section anchor for resuming where the learner left off. |
| `cmi.core.session_time` | Elapsed session duration in `HHHH:MM:SS` format. |

Progress saves on form edits and grading so refreshing the page does not wipe learner work. If the device goes offline right before submitting, the unit flags the save error and shows a **Retry Save** button. Clicking **Start Over** within the same attempt runs in practice-only mode so Moodle only receives one clean interaction set per attempt. In `review` and `browse` modes, nothing is written back to the LMS.

## Project Structure

```text
.
├── imsmanifest.xml            # SCORM 1.2 package manifest
├── index.html                 # Entry page (semantic HTML and Hebrew default copy)
├── README.md                  # Project documentation
├── css/
│   ├── bootstrap.rtl.min.css  # Bootstrap 5.3.3 (RTL)
│   ├── bootstrap.min.css      # Bootstrap 5.3.3 (LTR)
│   └── style.css              # Custom styles and CSS variables
├── js/
│   ├── bootstrap.bundle.min.js
│   ├── SCORM_API_wrapper.js   # pipwerks SCORM API Wrapper (unmodified)
│   ├── translations.js        # Complete Hebrew and Russian string dictionaries
│   └── main.js                # Navigation, corridor stage, quiz, i18n, and SCORM logic
└── images/                    # Illustrations, brand logo, and SVG favicon
```

## Accessibility (WCAG 2.1)

- Semantic landmarks (`header`, `nav` with `aria-label`, `main`, `footer`), clean heading order, and a skip-to-content link.
- Full keyboard support, including direction-aware arrow-key navigation on the corridor stage tabs.
- Accessible status updates and inline validation with zero `alert()` dialogs, plus clickable error summary links and `aria-invalid` bindings.
- Semantic HTML markup for the work-method diagram and visually hidden labels so both screen readers and browser auto-translation read every string properly.

## Known Limitations

- **Offline detection:** Uses `navigator.onLine`. If the device still has network access while the Moodle server itself is down, the browser-side SCORM layer can still report a queued commit as saved.
- **Russian pilot copy:** The Russian text has not yet been proofread by a native speaker.
- **Font fallback:** Heebo loads from Google Fonts and falls back to system sans-serif fonts when offline.

## Libraries & Credits

| Asset | Source | License |
| :--- | :--- | :--- |
| Bootstrap 5.3.3 | https://getbootstrap.com | MIT |
| pipwerks SCORM API Wrapper 1.1.20180906 | https://github.com/pipwerks/scorm-api-wrapper | MIT |
| Heebo Font | https://fonts.google.com/specimen/Heebo | SIL Open Font License |
| Illustrations & Logo (`images/`) | Generated via Higgsfield (Nano Banana Pro) | Higgsfield Terms of Use |
| SVG Icons & Favicon | Custom inline SVG | Original project work |

## Release Notes

| Version | Date | Summary |
| :--- | :--- | :--- |
| 1.0 | 2026-11-24 | Initial SCORM 1.2 LMS integration with scoring, status, individual interactions, and progress resume |
| 2.0 | 2026-12-10 | Client feedback updates: first-name greeting, gender-neutral phrasing, Russian LTR toggle with persistence and LMS reporting, refresh-safe saving, offline retry button, and cache-busting query versions |
| 2.1 | 2026-12-11 | Final submission packaging: clean root SCORM layout, English code comments and README, semantic HTML work-method diagram, explicit Hebrew dictionary, and Chrome Auto-Translate conflict fixes |
| 2.2 | 2026-12-13 | Fixed vertical alignment of side-by-side assessment form fields when labels wrap unevenly in Russian (CSS subgrid) and bumped cache-busting query version (`?v=4`) |

## Team (Group 31)

- **Leon Zelvitsky** (לאון זלויצקי)
- **Ori Shriki** (אורי שריקי)
