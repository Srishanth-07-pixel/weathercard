# Project 04 — Live Weather Dashboard with Fetch API

A responsive weather dashboard built with HTML, CSS and vanilla JavaScript. It uses the free Open-Meteo geocoding and forecast APIs, so no API key is needed.

## Features
- Search for a city by name.
- Fetch API requests with `async` / `await`.
- Current temperature, feels-like temperature, humidity and wind speed.
- Weather icons and descriptions based on weather codes.
- Five-day forecast with daily high and low temperatures.
- Dynamic DOM rendering using JavaScript template strings.
- Input validation, city-not-found handling, network/API error states.
- Loading status and disabled search button while requests are running.
- Responsive layout for mobile and desktop.

## Run locally in VS Code
1. Extract the ZIP.
2. Open the `project-04-live-weather-dashboard` folder in VS Code.
3. Open `index.html` with the Live Server extension.
4. Search for cities such as Chennai, London, Tokyo or Mumbai.
5. Try an empty search and a made-up city to see the validation and error states.

## Project structure
- `index.html` — page structure and search form.
- `style.css` — responsive dashboard styling.
- `app.js` — geocoding, Fetch API calls, async/await, validation and DOM rendering.

## API used
- Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
- Forecast: `https://api.open-meteo.com/v1/forecast`

Open-Meteo is used for educational/demo purposes. An internet connection is required.

## Before submitting
- [ ] Test at least three different cities.
- [ ] Test empty input and a city that does not exist.
- [ ] Confirm the current weather and all five forecast cards render.
- [ ] Check desktop and mobile layouts.
- [ ] Customize the design/content and understand the code.
- [ ] Push the project to GitHub and publish with GitHub Pages if a live URL is required.
