// Follow-up reminder: creates a calendar (.ics) file in the browser
const FOLLOW_UP = {
  low:     { days: 30, title: "Check the skin spot for changes" },
  medium:  { days: 7,  title: "Dermatologist visit for skin spot" },
  high:    { days: 1,  title: "See a dermatologist for skin spot" },
  unknown: { days: 7,  title: "Get the skin spot examined" }
};
const remindDate = document.getElementById("remindDate");
let followUp = FOLLOW_UP.unknown;

// yyyy-mm-dd in the viewer's own time zone
function localDay(daysAhead){
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function setFollowUp(risk){
  followUp = FOLLOW_UP[risk] || FOLLOW_UP.unknown;
  remindDate.min = localDay(0);
  remindDate.value = localDay(followUp.days);
}

document.getElementById("remindBtn").addEventListener("click", () => {
  if (!remindDate.value || remindDate.value < localDay(0)){
    showToast("Choose today or a later date.", "error");
    return;
  }
  const start = remindDate.value.replaceAll("-", "");
  const next = new Date(remindDate.value + "T00:00:00Z");
  next.setUTCDate(next.getUTCDate() + 1);
  const end = next.toISOString().slice(0, 10).replaceAll("-", "");
  const stamp = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "");

  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Dermascope AI//EN",
    "BEGIN:VEVENT", "UID:" + Date.now() + "@dermascope", "DTSTAMP:" + stamp,
    "DTSTART;VALUE=DATE:" + start, "DTEND;VALUE=DATE:" + end,
    "SUMMARY:" + followUp.title,
    "DESCRIPTION:Do not wait for this date if the spot grows\\, bleeds or changes.",
    "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + followUp.title, "TRIGGER:PT9H", "END:VALARM",
    "END:VEVENT", "END:VCALENDAR"
  ].join("\r\n");

  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  link.download = "skin-follow-up.ics";
  link.click();
  URL.revokeObjectURL(link.href);
  showToast("Reminder file downloaded. Open it to add it to your calendar.", "success");
});
