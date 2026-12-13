// Name Changer: the free deed poll maker at /deed-poll/.
// Everything happens in the browser: nothing typed into the deed poll form is sent anywhere or
// saved. The wording is GOV.UK's (https://www.gov.uk/change-name-deed-poll/make-unenrolled-deed-poll),
// and the name rules follow https://www.gov.uk/change-name-deed-poll.

(() => {
  const form = document.getElementById("deed-form");
  const deed = document.getElementById("deed");
  if (!form || !deed) return;

  const status = form.querySelector(".dp-status");
  const field = name => form.elements[name];

  // What the preview shows for a required detail that hasn't been filled in yet. Optional details
  // (the date and the witnesses) are left as lines to write on by hand.
  const PLACEHOLDERS = {
    old: "[your current name]",
    new: "[your new name]",
    address: "[your address]"
  };

  const TITLE = /^(mr|mrs|ms|miss|mx|dr|doctor|prof|professor|sir|dame|lady|lord|rev|revd|reverend)(\.|\s|$)/i;
  const COMPANY = /(^|\s)(ltd|limited|plc|llp|inc)\.?(\s|$)/i;
  // Letters (in any alphabet, with accents), spaces, hyphens and apostrophes
  const NAME_CHARS = /^[\p{L}\p{M}\s'’-]+$/u;

  const clean = text => text.replace(/\s+/g, " ").trim();
  const address = text =>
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

  const values = () => ({
    old: clean(field("old").value),
    new: clean(field("new").value),
    address: address(field("address").value),
    date: longDate(field("date").value),
    w1name: clean(field("w1name").value),
    w1address: address(field("w1address").value),
    w2name: clean(field("w2name").value),
    w2address: address(field("w2address").value)
  });

  function render() {
    const v = values();
    deed.querySelectorAll("[data-field]").forEach(el => {
      const key = el.dataset.field;
      if (v[key]) {
        el.textContent = v[key];
        el.className = "filled";
      } else if (PLACEHOLDERS[key]) {
        el.textContent = PLACEHOLDERS[key];
        el.className = "placeholder";
      } else {
        el.textContent = "";
        el.className = "blank";
      }
    });
  }

  // Each check returns an error message, or "" if the detail is fine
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
    },
    address(v) {
      return v.address ? "" : "Enter your address.";
    }
  };

  // Errors show once someone has left a field (or tried to print), then update as they type
  const touched = new Set();

  function showError(name, message) {
    const input = field(name);
    const box = document.getElementById("dp-" + name + "-error");
    box.textContent = message;
    box.hidden = !message;
    if (message) input.setAttribute("aria-invalid", "true");
    else input.removeAttribute("aria-invalid");
  }

  // Shows the errors for the fields that have been touched; returns the first field with one
  function validate() {
    const v = values();
    let first = null;
    for (const name of Object.keys(checks)) {
      const message = touched.has(name) ? checks[name](v) : "";
      showError(name, message);
      if (message && !first) first = name;
    }
    return first;
  }

  form.addEventListener("input", () => {
    render();
    validate();
  });
  form.addEventListener("focusout", event => {
    if (event.target.name in checks && event.target.value.trim()) {
      touched.add(event.target.name);
      validate();
    }
  });

  form.addEventListener("submit", event => {
    event.preventDefault();
    Object.keys(checks).forEach(name => touched.add(name));
    const first = validate();
    if (first) {
      status.textContent = "";
      field(first).focus();
      return;
    }
    status.textContent =
      "Your print window should open: choose Save as PDF there if you'd rather keep a file. " +
      "Nothing opened? If you're in an app such as Instagram or Facebook, open this page in " +
      "Safari or Chrome and try again.";
    window.print();
  });

  render();
})();
