import dayjs from "@/libs/dayjs";

// Month range selectable in dropdown calendars: 3 years back to 3 years ahead.
// Without an endMonth, react-day-picker stops the year dropdown at the end of the current year.
export const CALENDAR_START_MONTH = dayjs()
  .subtract(3, "year")
  .startOf("year")
  .toDate();
export const CALENDAR_END_MONTH = dayjs().add(3, "year").endOf("year").toDate();
