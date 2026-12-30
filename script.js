const cityInput = document.getElementById("city");
const place = document.getElementById("place");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const extra = document.getElementById("extra");
const icon = document.getElementById("icon");
const error = document.getElementById("error");

function showWeather(data, cityName) {
    const temp = data.current.temperature_2m;
    const wind = data.current.wind_speed_10m;
    const humidity = data.current.relative_humidity_2m;
    const code = data.current.weather_code;

    place.textContent = cityName;
    temperature.textContent = temp + " °C";
    condition.textContent = getCondition(code);
    icon.textContent = getIcon(code);
    extra.textContent = "Humidity: " + humidity + "% | Wind: " + wind + " km/h";
    error.textContent = "";
}

async function getWeather() {
    const city = cityInput.value.trim();

    if (city === "") {
        error.textContent = "Please enter a city name.";
        return;
    }

    error.textContent = "Loading...";

    try {
        const cityResponse = await fetch(
            "https://geocoding-api.open-meteo.com/v1/search?name=" +
            encodeURIComponent(city) + "&count=1"
        );
        const cityData = await cityResponse.json();

        if (!cityData.results || cityData.results.length === 0) {
            error.textContent = "City not found. Try another name.";
            return;
        }

        const foundCity = cityData.results[0];
        await loadWeather(foundCity.latitude, foundCity.longitude,
            foundCity.name + (foundCity.country ? ", " + foundCity.country : ""));
    } catch (e) {
        error.textContent = "Unable to get weather. Check your internet connection.";
    }
}

async function loadWeather(latitude, longitude, cityName) {
    const response = await fetch(
        "https://api.open-meteo.com/v1/forecast?latitude=" + latitude +
        "&longitude=" + longitude +
        "&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m"
    );

    const data = await response.json();
    showWeather(data, cityName);
}

function getLocationWeather() {
    if (!navigator.geolocation) {
        error.textContent = "Location is not supported by this browser.";
        return;
    }

    error.textContent = "Getting your location...";

    navigator.geolocation.getCurrentPosition(async function(position) {
        try {
            await loadWeather(position.coords.latitude, position.coords.longitude,
                "Your Location");
            error.textContent = "";
        } catch (e) {
            error.textContent = "Unable to get weather for your location.";
        }
    }, function() {
        error.textContent = "Location permission was not given.";
    });
}

function getCondition(code) {
    if (code === 0) return "Clear sky";
    if (code <= 3) return "Partly cloudy";
    if (code === 45 || code === 48) return "Foggy";
    if (code >= 51 && code <= 67) return "Rain";
    if (code >= 71 && code <= 77) return "Snow";
    if (code >= 80 && code <= 82) return "Rain showers";
    if (code >= 95) return "Thunderstorm";
    return "Cloudy";
}

function getIcon(code) {
    if (code === 0) return "☀️";
    if (code <= 3) return "⛅";
    if (code === 45 || code === 48) return "🌫️";
    if (code >= 51 && code <= 67) return "🌧️";
    if (code >= 71 && code <= 77) return "❄️";
    if (code >= 80 && code <= 82) return "🌦️";
    if (code >= 95) return "⛈️";
    return "☁️";
}
