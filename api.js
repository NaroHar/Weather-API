const API_BASE_URL = 'http://localhost:3000';

function getWeatherIcon(weather) {
    if (!weather) return '🌤️';

    if (weather.includes('晴')) return '☀️';
    if (weather.includes('多雲')) return '⛅';
    if (weather.includes('陰')) return '☁️';
    if (weather.includes('雨')) return '🌧️';
    if (weather.includes('雷')) return '⛈️';
    if (weather.includes('霧')) return '🌫️';
    return '🌤️';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const month = date.getMonth() + 1;
    const day = date.getDate();
    const weekdays = ['日', '一', '二', '三', '四', '五', '六'];
    const weekday = weekdays[date.getDay()];
    return `${month}/${day} (${weekday})`;
}

function formatTime(dateString) {
    const date = new Date(dateString);
    const hours = date.getHours().toString().padStart(2, '0');
    const minutes = date.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
}

async function loadCurrentWeather() {
    try {
        const response = await fetch(`${API_BASE_URL}/weather/current`);
        if (!response.ok) throw new Error('無法取得天氣資料');

        const data = await response.json();

        document.getElementById('currentIcon').textContent = getWeatherIcon(data.weather);
        document.getElementById('currentWeather').textContent = data.weather || '--';
        document.getElementById('currentTemp').textContent =
            data.temperature.max ? data.temperature.max.replace('°C', '') + '°C' : '--°C';
        document.getElementById('rainProb').textContent = data.rain_probability || '--%';
        document.getElementById('comfort').textContent = data.comfort || '--';
        document.getElementById('minTemp').textContent = data.temperature.min || '--°C';
        document.getElementById('maxTemp').textContent = data.temperature.max || '--°C';
        document.getElementById('updateTime').textContent =
            `更新時間：${formatDate(data.time)} ${formatTime(data.time)}`;

    } catch (error) {
        console.error('載入當前天氣失敗:', error);
        throw error;
    }
}

async function loadForecast() {
    try {
        const response = await fetch(`${API_BASE_URL}/weather`);
        if (!response.ok) throw new Error('無法取得預報資料');

        const data = await response.json();
        const forecastGrid = document.getElementById('forecastGrid');
        forecastGrid.innerHTML = '';

        data.forecast.slice(0, 6).forEach(item => {
            const forecastItem = document.createElement('div');
            forecastItem.className = 'forecast-item';
            forecastItem.innerHTML = `
                        <div class="forecast-date">${formatDate(item.start_time)}</div>
                        <div class="forecast-icon">${getWeatherIcon(item.weather)}</div>
                        <div class="forecast-temp">${item.weather}</div>
                        <div class="forecast-temp">${item.temperature.min} ~ ${item.temperature.max}</div>
                        <div class="forecast-temp">💧 ${item.rain_probability}</div>
                    `;
            forecastGrid.appendChild(forecastItem);
        });

    } catch (error) {
        console.error('載入預報失敗:', error);
        throw error;
    }
}

async function loadWeather() {
    const loading = document.getElementById('loading');
    const error = document.getElementById('error');
    const content = document.getElementById('weatherContent');

    loading.style.display = 'block';
    error.style.display = 'none';
    content.style.display = 'none';

    try {
        await Promise.all([
            loadCurrentWeather(),
            loadForecast()
        ]);

        loading.style.display = 'none';
        content.style.display = 'block';

    } catch (err) {
        loading.style.display = 'none';
        error.style.display = 'block';
        error.className = 'error';
        error.innerHTML = `
                    載入失敗：${err.message}<br>
                    <small>請確認後端伺服器是否正在運行於 ${API_BASE_URL}</small>
                `;
    }
}

window.addEventListener('load', loadWeather);

setInterval(loadWeather, 10 * 60 * 1000);