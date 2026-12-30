# FocusForge ✳

A student-first study planner and focus companion with a cinematic 3D hero, a Pomodoro timer, local-first task planning and lightweight progress insights.

## Features
- Responsive dashboard with a Three.js animated focus sculpture.
- Pomodoro timer: 25-minute focus, 5-minute short break, 15-minute long break.
- Add, complete, filter and delete tasks with subject and priority.
- Daily focus time, completed-task progress and session counts.
- Weekly focus-minute chart and a personal daily intention.
- Local persistence through browser localStorage; no account or backend.
- Reduced-motion mode and a CSS fallback if WebGL is unavailable.

## Run
Open `index.html` through a local static server (for example `python -m http.server 4173`) and visit `http://localhost:4173/focusforge/`.

## Notes
Three.js and Google Fonts are loaded from public CDNs. Task and focus data stay in the browser on the current device. The timer continues while the tab is in the background, but completed sessions are recorded only when the timer reaches zero.
