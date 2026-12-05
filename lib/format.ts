// Format login and logout times

export function formatTime(value: string | null) {

  if (!value) {
    return "—";
  }

  const time = value.slice(11, 19);

  const [hours, minutes] = time.split(":");

  const hour = Number(hours);

  const period = hour >= 12 ? "PM" : "AM";

  const formattedHour = hour % 12 || 12;

  return `${String(formattedHour).padStart(2, "0")}:${minutes} ${period}`;
}


// Format working hours and break duration

export function formatDuration(minutes: number) {

  const totalMinutes = Math.max(
    0,
    Math.floor(Number(minutes) || 0)
  );

  const hours = Math.floor(totalMinutes / 60);

  const remainingMinutes = totalMinutes % 60;

  return `${hours}h ${String(remainingMinutes).padStart(2, "0")}m`;
}


// Format attendance dates

export function formatDate(value: string) {

  const [year, month, day] = value.split("-");

  return `${day}/${month}/${year}`;
}