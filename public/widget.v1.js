(function () {
  const script = document.currentScript;

  const publicId = script.dataset.widgetId;

  if (!publicId) {
    console.error("Widget ID is missing");
    return;
  }

  const API_URL = "http://localhost:3000";

  async function loadWidget() {
    try {
      const response = await fetch(
        `${API_URL}/widgets/${publicId}/config`
      );

      if (!response.ok) {
        throw new Error("Failed to load widget config");
      }

      const result = await response.json();

      renderWidget(result.data);
    } catch (error) {
      console.error("Widget failed to load:", error);
    }
  }

  function renderWidget(config) {
    const container = document.createElement("div");

    container.id = `widget-${publicId}`;

    container.style.maxWidth = "400px";
    container.style.padding = "20px";
    container.style.border = "1px solid #ddd";
    container.style.borderRadius = "10px";
    container.style.fontFamily = "Arial";

    const title = document.createElement("h2");
    title.textContent = config.title;

    container.appendChild(title);

    if (config.description) {
      const description = document.createElement("p");

      description.textContent = config.description;

      container.appendChild(description);
    }

    const form = document.createElement("form");

    // Submit
    form.addEventListener("submit", async function (event) {
      event.preventDefault();

      const formData = new FormData(form);

      const data = Object.fromEntries(formData.entries());

      const button = form.querySelector("button");

      button.disabled = true;
      button.textContent = "Sending...";

      try {
        const response = await fetch(
          `${API_URL}/submissions`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              publicId,
              data,
            }),
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.error || "Submission failed"
          );
        }

        button.textContent = "Sent!";

        const successMessage =
          document.createElement("p");

        successMessage.textContent =
          "Your message was sent successfully.";

        successMessage.style.color = "green";

        form.appendChild(successMessage);
      } catch (error) {
        console.error(error);

        button.disabled = false;

        button.textContent =
          config.buttonText || "Submit";

        alert("Failed to send your message.");
      }
    });

    // Form fields
    config.formFields.forEach((field) => {
      const wrapper = document.createElement("div");

      wrapper.style.marginBottom = "10px";

      const label = document.createElement("label");

      label.textContent = field.name;
      label.style.display = "block";

      const input = document.createElement("input");

      input.name = field.name;
      input.type = field.type;
      input.required = field.required;

      input.style.width = "100%";
      input.style.padding = "8px";
      input.style.boxSizing = "border-box";

      wrapper.appendChild(label);
      wrapper.appendChild(input);

      form.appendChild(wrapper);
    });
    const honeypot = document.createElement("input");

honeypot.type = "text";
honeypot.name = "_hp";
honeypot.autocomplete = "off";

honeypot.style.position = "absolute";
honeypot.style.left = "-9999px";
honeypot.style.width = "1px";
honeypot.style.height = "1px";
honeypot.style.opacity = "0";

form.appendChild(honeypot);
    // Submit button
    const button = document.createElement("button");

    button.type = "submit";
    button.textContent =
      config.buttonText || "Submit";

    form.appendChild(button);

    container.appendChild(form);

    document.body.appendChild(container);
  }

  loadWidget();
})();