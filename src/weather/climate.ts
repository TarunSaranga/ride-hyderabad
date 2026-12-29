// Hyderabad's climate, month by month, January first. Sources and what is guessed: docs/research/weather.md.
export interface Month {
  /** mean daily maximum and minimum, degrees */ hi: number; lo: number
  /** millimetres in the month, and days with 2.5 mm or more */ mm: number; days: number
  /** hours of sunshine in the month */ sun: number
  /** mean wind at 10 m, km/h, and the bearing it comes from */ wind: number; from: number
  /** share of rainy days whose rain comes out of a thunderstorm. guess: */ storm: number
  /** share of thunderstorms with hail. guess: */ hail: number
  /** share of mornings with fog. guess: */ fog: number
  /** haze of an ordinary day, as Env.mist. guess: */ haze: number
}
const m = (hi: number, lo: number, mm: number, days: number, sun: number, wind: number, from: number, storm: number, hail: number, fog: number, haze: number): Month => ({ hi, lo, mm, days, sun, wind, from, storm, hail, fog, haze })
export const CLIMATE: readonly Month[] = [
  m(28.6, 13.9, 9.2, 0.6, 272.8, 6.0, 120, 0.4, 0, 0.13, 0.28),
  m(31.8, 15.5, 10.2, 0.6, 265.6, 7.0, 130, 0.6, 0.05, 0.05, 0.22),
  m(35.2, 20.3, 12.3, 0.9, 272.8, 7.0, 148, 0.95, 0.15, 0, 0.2),
  m(37.6, 24.1, 27.2, 2.0, 276.0, 7.1, 186, 0.97, 0.15, 0, 0.2),
  m(38.8, 26.0, 34.5, 2.5, 279.0, 9.7, 267, 0.95, 0.08, 0, 0.2),
  m(34.4, 23.9, 113.8, 6.8, 180.0, 13.7, 266, 0.6, 0, 0, 0.13),
  m(30.5, 22.5, 162.0, 9.5, 136.4, 13.9, 266, 0.25, 0, 0, 0.1),
  m(29.6, 22.0, 203.9, 11.3, 133.3, 12.2, 270, 0.3, 0, 0, 0.1),
  m(30.1, 21.7, 148.5, 8.4, 162.0, 8.5, 270, 0.55, 0, 0, 0.11),
  m(30.4, 20.0, 113.9, 5.6, 226.3, 6.2, 82, 0.6, 0, 0.01, 0.15),
  m(28.8, 16.4, 19.1, 1.3, 243.0, 6.0, 87, 0.25, 0, 0.06, 0.22),
  m(27.8, 13.1, 5.0, 0.3, 251.1, 5.1, 106, 0.1, 0, 0.12, 0.27),
]
export const LENGTH = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const
/** Daylight at 17.4 degrees north, hours. */
export const DAYLIGHT = [11.2, 11.6, 12.0, 12.6, 13.0, 13.2, 13.1, 12.7, 12.2, 11.7, 11.3, 11.1] as const
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const
/** One month stands for each season in the menu. */
export const SEASONS = [['now', 'This month'], ['winter', 'Winter'], ['summer', 'Summer'], ['monsoon', 'Monsoon'], ['after', 'After the monsoon']] as const
export type Season = typeof SEASONS[number][0]
/** 0..11. `at` is the player's clock; the month is that of Hyderabad (UTC + 5.30). */
export const monthOf = (s: Season, at = Date.now()) => s === 'winter' ? 0 : s === 'summer' ? 4 : s === 'monsoon' ? 7 : s === 'after' ? 9 : new Date(at + 19800e3).getUTCMonth()
