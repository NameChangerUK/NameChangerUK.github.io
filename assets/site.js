// Name Changer: site scripts

// Keep the copyright year current
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Sign-up form, for news and tips by email.
// The form's data-endpoint is Web3Forms, which emails each sign-up to hello@namechanger.co.uk (the
// address its account uses); the Google Workspace catch-all delivers that to support@.
// Without an endpoint, it would open the visitor's email app with a pre-filled message instead.
const form = document.getElementById("register");
const CONTACT_EMAIL = "support@namechanger.co.uk";

if (form) {
  const status = document.getElementById("register-status");
  const button = form.querySelector('button[type="submit"]');
  const buttonLabel = button.textContent;

  const showStatus = html => {
    status.innerHTML = "<p>" + html + "</p>";
  };
  const emailLink = '<a href="mailto:' + CONTACT_EMAIL + '">' + CONTACT_EMAIL + "</a>";

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const data = new FormData(form);

    // Spam trap: people never see this field, so anything in it came from a bot
    if (data.get("website")) return;
    data.delete("website");

    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const reason = String(data.get("reason") || "").trim();
    const endpoint = form.dataset.endpoint;

    if (!endpoint) {
      const body =
        "Hello Name Changer,\n\nPlease email me news and tips.\n\n" +
        "Name: " + name + "\n" +
        "Email: " + email + "\n" +
        (reason ? "Changing my name because: " + reason + "\n" : "");
      window.location.href =
        "mailto:" + CONTACT_EMAIL +
        "?subject=" + encodeURIComponent("Get updates") +
        "&body=" + encodeURIComponent(body);
      showStatus(
        "Almost done. Your email app should open with your details filled in: press " +
          "<strong>Send</strong> and you're on the list. Nothing opened? Email us at " +
          emailLink + "."
      );
      return;
    }

    button.disabled = true;
    button.textContent = "Sending…";
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" }
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.success === false) {
        throw new Error("Form service replied " + response.status);
      }
      form.reset();
      showStatus("Thanks! You're on the list. We'll email you news and tips about Name Changer.");
    } catch (error) {
      showStatus("Sorry, that didn't send. Please try again, or email us at " + emailLink + ".");
    } finally {
      button.disabled = false;
      button.textContent = buttonLabel;
    }
  });
}

// Phone menu: the Menu button shows and hides the links (site.css hides the button on wider
// screens, and without JavaScript, where the links are always shown).
const menuButton = document.querySelector(".menu-button");
const menu = menuButton && document.getElementById(menuButton.getAttribute("aria-controls"));

if (menu) {
  const header = menuButton.closest("header");
  const isOpen = () => menuButton.getAttribute("aria-expanded") === "true";
  const setOpen = open => menuButton.setAttribute("aria-expanded", String(open));

  menuButton.addEventListener("click", () => setOpen(!isOpen()));

  // Escape closes it and puts you back on the button
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && isOpen()) {
      setOpen(false);
      menuButton.focus();
    }
  });

  // Close it after picking a link, or on tapping or tabbing away, so it never covers the page.
  // pointerdown, as iPhones don't send a click when you tap plain text.
  header.addEventListener("click", event => {
    if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("pointerdown", event => {
    if (isOpen() && !header.contains(event.target)) setOpen(false);
  });
  header.addEventListener("focusout", event => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  // The same width as in site.css
  const phone = matchMedia("(max-width: 640px)");
  phone.addEventListener("change", () => {
    if (!phone.matches) setOpen(false);
  });
}
