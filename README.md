# WorkoutappV1: RPT Log

A personal workout tracker for reverse pyramid training (RPT). It's a plain web app you can add to your phone's home screen. There's no build step and no server: the data stays on your phone.

## What it does

- **Today:** shows the next workout in the A → B → C rotation, your sets from last time, and boxes to log today's weight and reps.
- **Suggestions (double progression):** hit the top of a set's rep range and it tells you to add weight next time. Otherwise, keep the weight and beat your reps. For RPT, the back-off sets are suggested about 10% lighter each.
- **History:** every saved workout, with edit and delete.
- **Progress:** a chart of your top set over time for each lift, plus your best estimated 1-rep max.
- **Timed exercises:** walking/cardio and mobility log minutes (and miles for cardio).
- **Program:** edit workouts, exercises, rep ranges and weight jumps. Back up and restore your data.

## Files

| File | What it is |
|---|---|
| `index.html` | Page layout and styles |
| `app.js` | All app logic, including the starting program (`DEFAULT_PROGRAM`) |
| `manifest.webmanifest`, icons | Lets the app be added to the home screen |
| `sw.js` | Offline support |

## Install on your phone

1. Host the folder with GitHub Pages (Settings → Pages → Deploy from branch → `main`, `/ (root)`).
2. Open the Pages link in Safari (iPhone) or Chrome (Android).
3. Tap Share → **Add to Home Screen**.

## Run locally

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Updating the program

The starting program lives in `DEFAULT_PROGRAM` in `app.js`. After changing it, bump `TEMPLATE_VERSION`. Phones that haven't customised their program pick it up automatically. Phones that have get a "Load new program" prompt on the Today tab. Logged history is never touched.

## Your data

Workouts are saved in the browser's local storage on that device. Use **Program → Copy backup** now and then, and keep the backup somewhere safe.
