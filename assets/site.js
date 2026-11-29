// Name Changer: site scripts

// Keep the copyright year current
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

// Register-interest form.
// The form's data-endpoint is Web3Forms, which emails each sign-up to hello@namechanger.co.uk (the
// address its account uses); the Google Workspace catch-all delivers that to support@.
// Without an endpoint, it would open the visitor's email app with a pre-filled message instead.
const form = document.getElementById("register");
const CONTACT_EMAIL = "support@namechanger.co.uk";

if (form) {
  const status = document.getElementById("register-status");
  const button = form.querySelector('button[type="submit"]');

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
        "Hello Name Changer,\n\nPlease let me know when you launch.\n\n" +
        "Name: " + name + "\n" +
        "Email: " + email + "\n" +
        (reason ? "Changing my name because: " + reason + "\n" : "");
      window.location.href =
        "mailto:" + CONTACT_EMAIL +
        "?subject=" + encodeURIComponent("Register my interest") +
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
      showStatus("Thanks! You're on the list. We'll email you as soon as Name Changer opens.");
    } catch (error) {
      showStatus("Sorry, that didn't send. Please try again, or email us at " + emailLink + ".");
    } finally {
      button.disabled = false;
      button.textContent = "Register my interest";
    }
  });
}
