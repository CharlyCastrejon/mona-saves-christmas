# Mona Saves Christmas

Mona Saves Christmas is a festive, GitHub-inspired interactive challenge. Help prepare a winter workshop by solving three small puzzles in a fictional repository, then review and merge a simulated pull request to finish the story.

## Contest project

This is an original project created as a personal entry for the GitHub Copilot Day / Copilot Fusion Sweepstakes, using GitHub Copilot Fusion in the Copilot app. It is an independent project and is not sponsored, endorsed, or officially affiliated with GitHub.

To enter the Sweepstakes, the entrant must manually publish a publicly viewable post on X or Instagram that includes the project and `#CopilotFusionSweepstakes`. The **Share on X** button only opens a prefilled compose window; this app does not publish posts, submit entries, or confirm or guarantee eligibility. Review the [official rules](https://github.com/katiejliu/github-copilot-day-sweepstakes/blob/main/CopilotDayDecember.md) and make sure your entry meets them.

## What’s included

- **Issues:** order workshop tasks by dependency, resolve a branch conflict while keeping compatible changes, and find the delivery-test mismatch.
- **Code, Actions, and Pull requests:** explore a fictional file list, see local simulated checks, and review a small diff before merging.
- **Progress and presentation:** watch the workshop tree light up, save progress in the browser, and switch between English (default), Spanish, and Portuguese.
- **Postcard:** after the simulated merge, preview and download a localized 1200 × 630 PNG. The **Share on X** link opens a compose window with a localized caption and `#CopilotFusionSweepstakes`; download the image first and attach it manually.
- **Accessibility:** keyboard-friendly puzzles and navigation, localized accessible text, responsive layouts, and reduced-motion support.

The repository and its Issues, Actions, pull request, checks, and merge are fictional UI—not a real GitHub repository or integration. The app makes no GitHub connection or API calls, and sharing never posts to X automatically or requests credentials.

## Run locally

Serve the project directory over HTTP (recommended for local storage and postcard export):

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://127.0.0.1:8000> in a browser. Stop the server with `Ctrl+C`. Do not open `index.html` directly as a `file://` URL: browsers block the `fetch()` request for `postal.svg` from file pages, so postcard export stays disabled even when all artwork files are present. Progress and language preference are stored in that browser for this local origin; **Reset progress** clears the game state.

## Artwork

The Mona fan artwork is in `assets/mona/`. The illustrations were generated with Gemini using Nano Banana 3 and have English titles embedded in the images. Their presence here does not mean that GitHub has approved or endorsed the artwork. Public use or submission requires any applicable permissions or licenses. The postcard background and translatable text template is `postal.svg`. All artwork is loaded from this project; original image files are not changed.

## Screenshots

### Desktop

![Mona Saves Christmas home screen](screenshots/final-desktop.png)

### Postcard

The completed challenge opens a localized postcard preview and offers PNG download and Share on X actions.

![Postcard caption contrast](screenshots/postcard-caption-contrast.png)

### Mobile

![Mona Saves Christmas on a mobile device](screenshots/final-mobile.png)

## Files

- `index.html` — challenge, repository, pull request, and postcard markup.
- `styles.css` — responsive visual design, interaction states, and motion preferences.
- `locales.js` — English, Spanish, and Portuguese strings.
- `app.js` — challenge flow, local progress, localization, and postcard generation.
