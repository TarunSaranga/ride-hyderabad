# Weather

What the game's weather is built on. Code: `src/weather/` (climate, plan of the day, what flies through the air), `src/core/env.ts` (the shared values), `src/sky/`. Checked by `tests/weather.test.ts`, which lets thousands of days pass and compares them with the table. State: 29 December 2026.

## Measured
| Month | Max / min °C | Rain mm | Rainy days | Sunshine h | Wind km/h | Wind from |
|---|---|---|---|---|---|---|
| January | 28.6 / 13.9 | 9.2 | 0.6 | 273 | 6.0 | 120° |
| February | 31.8 / 15.5 | 10.2 | 0.6 | 266 | 7.0 | 130° |
| March | 35.2 / 20.3 | 12.3 | 0.9 | 273 | 7.0 | 148° |
| April | 37.6 / 24.1 | 27.2 | 2.0 | 276 | 7.1 | 186° |
| May | 38.8 / 26.0 | 34.5 | 2.5 | 279 | 9.7 | 267° |
| June | 34.4 / 23.9 | 113.8 | 6.8 | 180 | 13.7 | 266° |
| July | 30.5 / 22.5 | 162.0 | 9.5 | 136 | 13.9 | 266° |
| August | 29.6 / 22.0 | 203.9 | 11.3 | 133 | 12.2 | 270° |
| September | 30.1 / 21.7 | 148.5 | 8.4 | 162 | 8.5 | 270° |
| October | 30.4 / 20.0 | 113.9 | 5.6 | 226 | 6.2 | 82° |
| November | 28.8 / 16.4 | 19.1 | 1.3 | 243 | 6.0 | 87° |
| December | 27.8 / 13.1 | 5.0 | 0.3 | 251 | 5.1 | 106° |

- Temperature, rain, rainy days (2.5 mm or more), sunshine: normals 1991 to 2020, [Climate of Hyderabad](https://en.wikipedia.org/wiki/Climate_of_Hyderabad). That page also has 76.9 days a year with 0.3 mm; the days between are drizzle here.
- Wind speed: [climatestotravel.com](https://climatestotravel.com/climate/india/hyderabad). Direction: India Meteorological Department, [upper air normals of Hyderabad 1981 to 2010](https://imdpune.gov.in/library/public/HYD_43128_L.pdf), surface row, 0000 UTC.
- Storms before the monsoon: heat until the afternoon, then short, violent evening storms with gusts, and hail in places: [Telangana Today, 19 April 2026](https://telanganatoday.com/scorching-dry-heat-gives-way-to-intense-evening-storms-hail-across-hyderabad-and-telangana).
- One such evening, 18 April 2025: clouds from about 17.45 h, 80.5 mm at the wettest gauge, 36 to 44 mm at Khairatabad and Saidabad, knee-deep water, pumps at Shilparamam: [Deccan Chronicle](https://www.deccanchronicle.com/southern-states/telangana/cloudburst-submerges-hyderabad-streets-1873754). Uprooted trees: [The South First](https://thesouthfirst.com/telangana/gusty-winds-and-powerful-rain-leave-a-trail-of-destruction-and-dislocation-in-hyderabad/).
- Fog: 300 m of sight at the airport at 8.30 h on 25 December 2023, 13.4 °C at Gachibowli: [Telangana Today](https://telanganatoday.com/dense-fog-blankets-parts-of-hyderabad-rgia-registers-low-visibility). Full fog in the game is that.
- Sight in rain: 1.076 R^0.67 dB/km, [ITU-R P.1814](https://itu.int/dms_pubrec/itu-r/rec/p/R-REC-P.1814-0-200708-I!!PDF-E.pdf), table 2. A cloudburst of 100 mm an hour leaves about 700 m.

## Guessed
- How many rainy days are thunderstorms, how many of those bring hail, and how many winter mornings have fog. No table of thunder, hail or fog days was found that could be read.
- Speed of the squalls (30 to 62 km/h at 10 m; the forecast for April 2025 said up to 50), their direction, wind between houses (0.6 of that in the open), the hour of storms beyond "evening", length of showers.
- Cloud from sunshine: the sky is closed for as large a share of the day as the sun is missing.
- What drains carry off (15 mm an hour), how fast water runs off, the colour of the flood. Water stands where the ground is low and along kerbs (`src/ground/puddle.ts`), not at the spots known from the news.
- Haze of each month, thickness of dust, strength of the heat shimmer. Fewer people out in heat and fog, slower traffic in floods and fog.

## Not in it
- The sun keeps the path of 30 October in every month, so days are never longer than then.
- The game does not ask any weather service: "This month" is the usual weather of the month, not today's.
