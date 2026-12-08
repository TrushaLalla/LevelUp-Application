/** The current calendar year, e.g. for the "Level Up {year}" page headings. */
export const getCurrentYear = () => new Date().getFullYear();

// Adds a leading zero, so 3 becomes "03".
const pad = (number) => String(number).padStart(2, "0");

// Turns a Date into "YYYY-MM-DD" using the user's local calendar day (the format <input type="date"> uses).
const toIsoDate = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/** Today as "YYYY-MM-DD". */
export const getTodayIso = () => toIsoDate(new Date());

/** Yesterday as "YYYY-MM-DD": the latest date of birth allowed. */
export const getYesterdayIso = () => {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return toIsoDate(date);
};