// Name Changer: the free deed poll maker at /deed-poll/.
// Everything happens in the browser: nothing typed into it is sent anywhere or saved. The wording
// is GOV.UK's (https://www.gov.uk/change-name-deed-poll/make-unenrolled-deed-poll), with each
// witness's name and address under their signature, and the name rules follow
// https://www.gov.uk/change-name-deed-poll. The app's deed poll (name-changer-app,
// components/deed-poll.tsx) works the same way: change both together.

(() => {
  const form = document.getElementById("deed-form");
  const deed = document.getElementById("deed");
  if (!form || !deed) return;

  const review = document.querySelector(".dp-review");
  const status = document.querySelector(".dp-status");
  const addressError = document.getElementById("dp-address-error");
  const warning = deed.querySelector(".dp-comment-warning");
  const input = name => form.elements[name];

  // What the deed shows for a name that hasn't been typed yet
  const PLACEHOLDERS = { old: "[your current name]", new: "[your new name]" };

  const TITLE = /^(mr|mrs|ms|miss|mx|dr|doctor|prof|professor|sir|dame|lady|lord|rev|revd|reverend)(\.|\s|$)/i;
  const COMPANY = /(^|\s)(ltd|limited|plc|llp|inc)\.?(\s|$)/i;
  // Letters (in any alphabet, with accents), spaces, hyphens and apostrophes
  const NAME_CHARS = /^[\p{L}\p{M}\s'’-]+$/u;

  const clean = text => text.replace(/\s+/g, " ").trim();
  // One line, however it was typed or pasted
  const oneLine = text =>
    text
      .split(/\n+/)
      .map(line => clean(line).replace(/,$/, ""))
      .filter(Boolean)
      .join(", ");

  const longDate = value => {
    const [y, m, d] = value.split("-").map(Number);
    if (!y || !m || !d) return "";
    return new Date(y, m - 1, d).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  // ---- The names, typed above the deed and shown wherever it says them

  const names = () => ({ old: clean(input("old").value), new: clean(input("new").value) });

  function showNames() {
    const v = names();
    deed.querySelectorAll("[data-name]").forEach(el => {
      const value = v[el.dataset.name];
      el.textContent = value || PLACEHOLDERS[el.dataset.name];
      el.className = value ? "filled" : "placeholder";
    });
  }

  // Each check returns an error message, or "" if the name is fine
  const checks = {
    old(v) {
      if (!v.old) return "Enter your current full name.";
      if (TITLE.test(v.old)) return "Leave out titles such as Mr, Mrs or Dr.";
      return "";
    },
    new(v) {
      if (!v.new) return "Enter your new full name.";
      if (TITLE.test(v.new)) {
        return "Leave out titles such as Mr, Mrs or Dr: a deed poll can't change a title.";
      }
      if (/\d/.test(v.new)) return "Your new name can't include numbers.";
      if (!NAME_CHARS.test(v.new)) {
        return "Your new name can't include symbols or punctuation, apart from hyphens and apostrophes (as in O'Hara).";
      }
      if (COMPANY.test(v.new)) return "Your new name can't include words like Ltd or Limited.";
      if (v.old && v.new === v.old) return "Your new name is the same as your current name.";
      if (v.old && v.new.toLowerCase() === v.old.toLowerCase()) {
        return "A deed poll can't be used only to change which letters are capitals.";
      }
      return "";
    }
  };

  // Errors show once someone has left a box (or tried to print), then update as they type
  const touched = new Set();

  function showError(name, message) {
    const box = document.getElementById("dp-" + name + "-error");
    box.textContent = message;
    box.hidden = !message;
    if (message) input(name).setAttribute("aria-invalid", "true");
    else input(name).removeAttribute("aria-invalid");
  }

  // Shows the errors for the boxes that have been touched; returns the first box with one
  function validate() {
    const v = names();
    let first = null;
    for (const name of Object.keys(checks)) {
      const message = touched.has(name) ? checks[name](v) : "";
      showError(name, message);
      if (message && !first) first = name;
    }
    return first;
  }

  // Clicking a name not typed yet goes to its box
  deed.addEventListener("click", event => {
    const name = event.target.closest(".placeholder[data-name]");
    if (name) input(name.dataset.name).focus();
  });

  form.addEventListener("input", () => {
    showNames();
    validate();
    placeNotes();
  });
  form.addEventListener("focusout", event => {
    if (event.target.name in checks && event.target.value.trim()) {
      touched.add(event.target.name);
      validate();
    }
  });

  // ---- The gaps in the deed to type into, as in a shared document. Empty, each says what goes
  // there; printed empty, it's a line or box to write in by hand.

  const typed = { address: "", date: "", w1name: "", w1address: "", w2name: "", w2address: "" };
  const KEYS = {
    "dp-address": "address",
    "dp-w1name": "w1name",
    "dp-w1address": "w1address",
    "dp-w2name": "w2name",
    "dp-w2address": "w2address"
  };

  function read(el) {
    // Lines pasted in go on one line, with the cursor at the end
    if (el.innerText.includes("\n")) {
      el.textContent = oneLine(el.innerText);
      const range = document.createRange();
      range.selectNodeContents(el);
      range.collapse(false);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
    }
    // Truly empty, so it says what goes there again
    if (!el.textContent.trim()) el.textContent = "";
    typed[KEYS[el.id]] = clean(el.textContent);
    if (el.id === "dp-address") showAddressError("");
    update();
  }

  for (const el of deed.querySelectorAll("span.dp-field")) {
    try {
      el.contentEditable = "plaintext-only";
    } catch {
      // Browsers without plain-text editing: paste as plain text instead
      el.contentEditable = "true";
      el.addEventListener("paste", event => {
        event.preventDefault();
        document.execCommand("insertText", false, event.clipboardData.getData("text/plain"));
      });
    }
    el.addEventListener("input", () => read(el));
    el.addEventListener("keydown", event => {
      if (event.key !== "Enter") return;
      // One line: Enter in an address adds a comma, as the next line would
      event.preventDefault();
      const text = el.textContent.trim();
      if (el.hasAttribute("data-address") && text && !text.endsWith(",")) {
        document.execCommand("insertText", false, ", ");
      }
    });
  }

  function showAddressError(message) {
    const field = document.getElementById("dp-address");
    addressError.textContent = message;
    addressError.hidden = !message;
    field.classList.toggle("is-invalid", !!message);
    if (message) {
      field.setAttribute("aria-invalid", "true");
      field.setAttribute("aria-describedby", "dp-address-error");
    } else {
      field.removeAttribute("aria-invalid");
      field.removeAttribute("aria-describedby");
    }
  }

  // The date: chosen from a calendar, or left blank to write in by hand
  const dateButton = document.getElementById("dp-date");
  const dateInput = deed.querySelector(".dp-date-input");
  const dateClear = deed.querySelector(".dp-clear");

  function setDate(value) {
    typed.date = value;
    const shown = longDate(value);
    dateButton.textContent = shown;
    dateButton.setAttribute("aria-label", "Date you’ll sign it: " + (shown || "blank, to write in by hand"));
    dateClear.hidden = !value;
    update();
  }
  dateButton.addEventListener("click", () => {
    try {
      dateInput.showPicker();
    } catch {
      dateInput.focus();
    }
  });
  dateInput.addEventListener("change", () => setDate(dateInput.value));
  dateClear.addEventListener("click", () => {
    dateInput.value = "";
    setDate("");
    dateButton.focus();
  });

  // ---- A witness who lives at their address

  const sameAddress = (a, b) =>
    !!a && a.toLowerCase().replace(/[^a-z0-9]/g, "") === b.toLowerCase().replace(/[^a-z0-9]/g, "");

  function update() {
    const shares = sameAddress(typed.address, typed.w1address) || sameAddress(typed.address, typed.w2address);
    if (shares && !warning.firstChild) {
      const note = document.createElement("span");
      note.className = "dp-same-address";
      note.textContent =
        "A witness lives at your address. Some organisations won’t accept that, so it’s safest to ask someone who doesn’t live with you.";
      warning.replaceChildren(note);
    } else if (!shares) {
      warning.replaceChildren();
    }
    placeNotes();
  }

  // ---- The notes beside each part of the deed, like comments on a shared document. On a wide
  // screen each lines up with its part, moved down if the one above would overlap it; otherwise
  // they sit under their parts.

  const WIDE = window.matchMedia("(min-width: 1080px)");

  function placeNotes() {
    const notes = [...review.querySelectorAll(".dp-comment")];
    if (!WIDE.matches) {
      for (const note of notes) note.style.top = "";
      return;
    }
    const origin = review.getBoundingClientRect().top;
    let bottom = -Infinity;
    for (const note of notes) {
      const top = Math.max(note.parentElement.getBoundingClientRect().top - origin, bottom + 12);
      note.style.top = top + "px";
      bottom = top + note.offsetHeight;
    }
  }
  // Again whenever the deed or a note changes size: notes get narrower and taller on a smaller
  // screen without the deed changing at all
  const resized = new ResizeObserver(placeNotes);
  resized.observe(review);
  review.querySelectorAll(".dp-comment").forEach(note => resized.observe(note));
  WIDE.addEventListener("change", placeNotes);
  if (document.fonts) document.fonts.ready.then(placeNotes);

  // ---- Printing: their names and address first

  form.addEventListener("submit", event => {
    event.preventDefault();
    Object.keys(checks).forEach(name => touched.add(name));
    const first = validate();
    showAddressError(typed.address ? "" : "Enter your address.");
    if (first) {
      status.textContent = "";
      input(first).focus();
      return;
    }
    if (!typed.address) {
      status.textContent = "";
      document.getElementById("dp-address").focus();
      return;
    }
    status.textContent =
      "Your print window should open: choose Save as PDF there if you'd rather keep a file. " +
      "Nothing opened? If you're in an app such as Instagram or Facebook, open this page in " +
      "Safari or Chrome and try again.";
    window.print();
  });

  showNames();
  placeNotes();
})();
