// Skycast weather dashboard — Open-Meteo APIs (no API key required)
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");
const statusMessage = document.getElementById("status");
const currentWeather = document.getElementById("currentWeather");
const forecastGrid = document.getElementById("forecastGrid");

const weatherDescriptions = {
  0: ["☀️", "Clear sky"], 1: ["🌤️", "Mainly clear"], 2: ["⛅", "Partly cloudy"],
  3: ["☁️", "Overcast"], 45: ["🌫️", "Fog"], 48: ["🌫️", "Rime fog"],
  51: ["🌦️", "Light drizzle"], 53: ["🌦️", "Drizzle"], 55: ["🌧️", "Heavy drizzle"],
  56: ["🌧️", "Freezing drizzle"], 57: ["🌧️", "Heavy freezing drizzle"],
  61: ["🌦️", "Light rain"], 63: ["🌧️", "Rain"], 65: ["🌧️", "Heavy rain"],
  66: ["🌧️", "Freezing rain"], 67: ["🌧️", "Heavy freezing rain"],
  71: ["🌨️", "Light snow"], 73: ["❄️", "Snow"], 75: ["❄️", "Heavy snow"],
  77: ["❄️", "Snow grains"], 80: ["🌦️", "Rain showers"], 81: ["🌧️", "Showers"],
  82: ["⛈️", "Heavy showers"], 85: ["🌨️", "Snow showers"], 86: ["❄️", "Heavy snow showers"],
  95: ["⛈️", "Thunderstorm"], 96: ["⛈️", "Thunderstorm with hail"], 99: ["⛈️", "Thunderstorm with hail"]
};

function describeWeather(code) {
  return weatherDescriptions[code] || ["🌡️", "Mixed conditions"];
}

function showStatus(message, isError = false) {
  statusMessage.textContent = message;
  statusMessage.classList.toggle("error", isError);
}

function formatDay(dateString, index) {
  if (index === 0) return "Today";
  return new Date(dateString + "T12:00:00").toLocaleDateString(undefined, { weekday: "short" });
}

function renderCurrentWeather(place, data) {
  const current = data.current;
  const [emoji, description] = describeWeather(current.weather_code);
  const localTime = current.time.replace("T", " ");
  currentWeather.classList.remove("empty");
  currentWeather.innerHTML = `
    <div class="current-info">
      <div class="location">${place.name}, ${place.country} · ${localTime}</div>
      <div class="temperature">${Math.round(current.temperature_2m)}°</div>
      <div class="condition">${emoji} ${description}</div>
      <div class="weather-meta">
        <span>Feels like ${Math.round(current.apparent_temperature)}°</span>
        <span>Humidity ${current.relative_humidity_2m}%</span>
        <span>Wind ${Math.round(current.wind_speed_10m)} km/h</span>
      </div>
    </div>
    <div class="weather-emoji" aria-hidden="true">${emoji}</div>`;
}

function renderForecast(daily) {
  forecastGrid.innerHTML = daily.time.map((date, index) => {
    const [emoji, description] = describeWeather(daily.weather_code[index]);
    const high = Math.round(daily.temperature_2m_max[index]);
    const low = Math.round(daily.temperature_2m_min[index]);
    return `
      <article class="forecast-day">
        <div class="day-name">${formatDay(date, index)}</div>
        <div class="day-icon" aria-hidden="true">${emoji}</div>
        <div class="day-temps">${high}° <span>${low}°</span></div>
        <div class="day-description">${description}</div>
      </article>`;
  }).join("");
}

async function fetchWeather(city) {
  // Validate user input before making network requests.
  const cleanCity = city.trim();
  if (!cleanCity) {
    showStatus("Please enter a city name to search.", true);
    cityInput.focus();
    return;
  }
  if (!/^[\p{L}\p{M} .'-]+$/u.test(cleanCity)) {
    showStatus("Please use a valid city name (letters, spaces, hyphens or apostrophes).", true);
    cityInput.focus();
    return;
  }

  searchButton.disabled = true;
  searchButton.textContent = "Searching…";
  showStatus(`Finding ${cleanCity}…`);
  currentWeather.classList.add("empty");
  currentWeather.textContent = "Loading current conditions…";
  forecastGrid.innerHTML = "";

  try {
    // Step 1: Convert the city name into latitude and longitude.
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cleanCity)}&count=1&language=en&format=json`;
    const geoResponse = await fetch(geoUrl);
    if (!geoResponse.ok) throw new Error("Location service is unavailable. Please try again.");
    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`We couldn't find "${cleanCity}". Check the spelling or try another city.`);
    }

    const place = geoData.results[0];
    showStatus(`Getting weather for ${place.name}…`);

    // Step 2: Fetch current conditions and five daily forecasts.
    const weatherUrl = new URL("https://api.open-meteo.com/v1/forecast");
    weatherUrl.search = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
      daily: "weather_code,temperature_2m_max,temperature_2m_min",
      timezone: "auto",
      forecast_days: "5"
    });
    const weatherResponse = await fetch(weatherUrl);
    if (!weatherResponse.ok) throw new Error("Weather data is temporarily unavailable. Please try again.");
    const weatherData = await weatherResponse.json();

    // Step 3: Inject the returned data into the page.
    renderCurrentWeather(place, weatherData);
    renderForecast(weatherData.daily);
    showStatus(`Updated just now · Local time in ${place.name}`);
  } catch (error) {
    currentWeather.classList.add("empty");
    currentWeather.textContent = "Weather information is unavailable.";
    forecastGrid.innerHTML = "";
    showStatus(error.message || "Something went wrong. Check your connection and try again.", true);
  } finally {
    searchButton.disabled = false;
    searchButton.innerHTML = 'Search <span>↗</span>';
  }
}

searchForm.addEventListener("submit", function (event) {
  event.preventDefault();
  fetchWeather(cityInput.value);
});

// Load a sample city on first visit.
fetchWeather(cityInput.value);
