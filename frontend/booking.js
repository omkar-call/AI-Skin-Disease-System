const BOOKING_URL = "https://ai-skin-disease-system.onrender.com/appointments";

const form = document.getElementById("bookForm");
const bookBtn = document.getElementById("bookBtn");
const bookStatus = document.getElementById("bookStatus");

const today = new Date();
document.getElementById("date").min = new Date(today - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  bookBtn.disabled = true;
  bookStatus.textContent = "Saving… the server may take a minute to wake up.";
  try {
    const response = await fetch(BOOKING_URL, { method: "POST", body: new FormData(form) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Server error");
    bookStatus.textContent = "Request saved. Reference number: " + data.id;
    form.reset();
  } catch (error) {
    bookStatus.textContent = "Could not save the request: " + error.message;
  } finally {
    bookBtn.disabled = false;
  }
});
