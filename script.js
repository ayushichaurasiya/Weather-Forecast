
// Current Date
document.getElementById("date").innerText =
    new Date().toDateString();


// Weather condition function
function getCondition(code) {

    if (code === 0)
        return { text: "Clear Sky", icon: "☀️" };

    if ([1, 2, 3].includes(code))
        return { text: "Partly Cloudy", icon: "⛅" };

    if ([45, 48].includes(code))
        return { text: "Foggy", icon: "🌫️" };

    if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code))
        return { text: "Rainy", icon: "🌧️" };

    if ([71, 73, 75, 77, 85, 86].includes(code))
        return { text: "Snowy", icon: "❄️" };

    if ([95, 96, 99].includes(code))
        return { text: "Thunderstorm", icon: "⛈️" };

    return { text: "Cloudy", icon: "☁️" };
}


// Main Weather Function
async function getWeather() {

    let city = document.getElementById("cityInput").value.trim();

    let message = document.getElementById("message");

    if (city === "") {
        message.innerText = "Please enter a city name!";
        return;
    }

    message.innerText = "Loading weather data...";

    try {

        // Step 1: Get City Coordinates

        let geoURL =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        let geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find city.");
        }

        let geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found!");
        }

        let location = geoData.results[0];

        let latitude = location.latitude;
        let longitude = location.longitude;


        // Step 2: Get Weather Information

        let weatherURL =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure,uv_index&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset&timezone=auto&forecast_days=5`;

        let weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to get weather data.");
        }

        let data = await weatherResponse.json();

        let current = data.current;
        let daily = data.daily;


        // Step 3: Display Current Weather

        document.getElementById("cityName").innerText =
            location.name + ", " + location.country;

        document.getElementById("temperature").innerText =
            Math.round(current.temperature_2m) + "°C";

        document.getElementById("feelsLike").innerText =
            "Feels like " + Math.round(current.apparent_temperature) + "°C";

        document.getElementById("humidity").innerText =
            current.relative_humidity_2m + "%";

        document.getElementById("wind").innerText =
            current.wind_speed_10m + " km/h";

        document.getElementById("pressure").innerText =
            current.surface_pressure + " hPa";

        document.getElementById("uv").innerText =
            current.uv_index;


        // Step 4: Weather Condition and Icon

        let condition = getCondition(current.weather_code);

        document.getElementById("condition").innerText =
            condition.text;

        document.getElementById("weatherIcon").innerText =
            condition.icon;


        // Step 5: Display 5 Days Forecast

        let forecastHTML = "";

        for (let i = 0; i < daily.time.length; i++) {

            let forecastDate = new Date(daily.time[i] + "T12:00:00");

            let day = forecastDate.toLocaleDateString("en-US", {
                weekday: "short"
            });

            let weather = getCondition(daily.weather_code[i]);

            forecastHTML += `
                <div class="forecast-card">

                    <h3>${day}</h3>

                    <div class="forecast-icon">
                        ${weather.icon}
                    </div>

                    <p>${weather.text}</p>

                    <strong>
                        ${Math.round(daily.temperature_2m_max[i])}°C
                    </strong>

                    <p>
                        ${Math.round(daily.temperature_2m_min[i])}°C
                    </p>

                </div>
            `;
        }

        document.getElementById("forecast").innerHTML =
            forecastHTML;

        message.innerText = "";

    }

    catch (error) {

        message.innerText = error.message;

    }
}


// Search using Enter Key
document.getElementById("cityInput").addEventListener("keypress",
    function(event) {

        if (event.key === "Enter") {
            getWeather();
        }

    }
);


// Default City
getWeatherForDefault();

function getWeatherForDefault() {
    document.getElementById("cityInput").value = "Indore";
    getWeather();
}
