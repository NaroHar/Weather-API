const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = 3000;


const CWA_API_KEY = "CWA-40BDBA5A-794B-44F5-823B-EA923A0FF4A3";
const CWA_API_URL = "https://opendata.cwa.gov.tw/api/v1/rest/datastore/F-C0032-001";


app.use(express.json());
app.use(express.static(__dirname));


app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/weather', async (req, res) => {
    try {
        const response = await axios.get(CWA_API_URL, {
            params: {
                Authorization: CWA_API_KEY,
                locationName: "臺北市"
            }
        });

        const data = response.data;

        if (data.success === "true") {
            const locationData = data.records.location[0];
            const weatherElements = locationData.weatherElement;


            const weatherInfo = {
                city: locationData.locationName,
                update_time: new Date().toLocaleString('zh-TW', { timeZone: 'Asia/Taipei' }),
                forecast: []
            };

            const timeSlots = weatherElements[0].time.length;

            for (let i = 0; i < timeSlots; i++) {
                const forecast = {
                    start_time: weatherElements[0].time[i].startTime,
                    end_time: weatherElements[0].time[i].endTime,
                    weather: null,
                    temperature: {},
                    comfort: null,
                    rain_probability: null
                };

                weatherElements.forEach(element => {
                    const elementName = element.elementName;
                    const timeData = element.time[i];

                    switch (elementName) {
                        case "Wx":
                            forecast.weather = timeData.parameter.parameterName;
                            break;
                        case "MinT":
                            forecast.temperature.min = timeData.parameter.parameterName + "°C";
                            break;
                        case "MaxT":
                            forecast.temperature.max = timeData.parameter.parameterName + "°C";
                            break;
                        case "CI":
                            forecast.comfort = timeData.parameter.parameterName;
                            break;
                        case "PoP":
                            forecast.rain_probability = timeData.parameter.parameterName + "%";
                            break;
                    }
                });

                weatherInfo.forecast.push(forecast);
            }

            res.json(weatherInfo);
        } else {
            res.status(500).json({ error: "無法取得天氣資料" });
        }

    } catch (error) {
        console.error('API 錯誤:', error.message);
        res.status(500).json({
            error: "API 請求失敗",
            message: error.message
        });
    }
});


app.get('/weather/current', async (req, res) => {
    try {
        const response = await axios.get(CWA_API_URL, {
            params: {
                Authorization: CWA_API_KEY,
                locationName: "臺北市"
            }
        });

        const data = response.data;

        if (data.success === "true") {
            const locationData = data.records.location[0];
            const weatherElements = locationData.weatherElement;

            const currentWeather = {
                city: "臺北市",
                time: weatherElements[0].time[0].startTime,
                weather: null,
                temperature: {},
                comfort: null,
                rain_probability: null
            };

            weatherElements.forEach(element => {
                const elementName = element.elementName;
                const timeData = element.time[0];

                switch (elementName) {
                    case "Wx":
                        currentWeather.weather = timeData.parameter.parameterName;
                        break;
                    case "MinT":
                        currentWeather.temperature.min = timeData.parameter.parameterName + "°C";
                        break;
                    case "MaxT":
                        currentWeather.temperature.max = timeData.parameter.parameterName + "°C";
                        break;
                    case "CI":
                        currentWeather.comfort = timeData.parameter.parameterName;
                        break;
                    case "PoP":
                        currentWeather.rain_probability = timeData.parameter.parameterName + "%";
                        break;
                }
            });

            res.json(currentWeather);
        } else {
            res.status(500).json({ error: "無法取得天氣資料" });
        }

    } catch (error) {
        console.error('API 錯誤:', error.message);
        res.status(500).json({
            error: "API 請求失敗",
            message: error.message
        });
    }
});

app.get('/weather/forecast', async (req, res) => {
    try {
        let days = parseInt(req.query.days) || 3;
        days = Math.min(days, 7);

        const response = await axios.get(CWA_API_URL, {
            params: {
                Authorization: CWA_API_KEY,
                locationName: "臺北市"
            }
        });

        const data = response.data;

        if (data.success === "true") {
            const locationData = data.records.location[0];
            const weatherElements = locationData.weatherElement;

            const forecastList = [];
            const timeSlots = Math.min(days, weatherElements[0].time.length);

            for (let i = 0; i < timeSlots; i++) {
                const forecast = {
                    date: weatherElements[0].time[i].startTime.substring(0, 10),
                    weather: null,
                    temperature: {}
                };

                weatherElements.forEach(element => {
                    const elementName = element.elementName;

                    if (elementName === "Wx") {
                        forecast.weather = element.time[i].parameter.parameterName;
                    } else if (elementName === "MinT") {
                        forecast.temperature.min = element.time[i].parameter.parameterName + "°C";
                    } else if (elementName === "MaxT") {
                        forecast.temperature.max = element.time[i].parameter.parameterName + "°C";
                    }
                });

                forecastList.push(forecast);
            }

            res.json({
                city: "臺北市",
                forecast: forecastList
            });
        } else {
            res.status(500).json({ error: "無法取得天氣資料" });
        }

    } catch (error) {
        console.error('API 錯誤:', error.message);
        res.status(500).json({
            error: "API 請求失敗",
            message: error.message
        });
    }
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error: "伺服器錯誤",
        message: err.message
    });
});

app.listen(PORT, () => {
    console.log(`天氣 API 運行在 http://localhost:${PORT}`);
    console.log(`測試連結:`);
    console.log(`- http://localhost:${PORT}/`);
    console.log(`- http://localhost:${PORT}/weather`);
    console.log(`- http://localhost:${PORT}/weather/current`);
    console.log(`- http://localhost:${PORT}/weather/forecast?days=3`);
});

module.exports = app;