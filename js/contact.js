function Enquiry({ type = "contact", topic }) {
  const workforce = type === "workforce";
  const subject =
    topic || (workforce ? "IAM professionals" : "Business enquiry");

  const recipient = brand.businessEmail || brand.email;
  const make = (caption, field, kind = "text") =>
    h(
      "label",
      null,
      caption,
      h("input", {
        name: field,
        type: kind,
        required: true,
        maxlength: 160,
        pattern: kind === "text" ? ".*\\S.*" : null,
      }),
    );
  const form = h(
    "form",
    { className: "entry" },
    make("Name", "name"),
    make("Email", "email", "email"),
    h(
      "label",
      { className: "wide" },
      "Subject",
      h("input", {
        name: "subject",
        required: true,
        value: subject,
        maxlength: 150,
      }),
    ),
    h(
      "label",
      { className: "wide" },
      "Message",
      h("textarea", {
        name: "message",
        required: true,
        rows: 4,
        maxlength: 1400,
      }),
    ),
    h("button", { className: "btn", type: "submit" }, "Open email draft"),

    h(
      "p",
      { className: "wide", role: "status" },
      "Drafts open in your email app.",
    ),
  );
  form.onsubmit = async (e) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form)),
      status = $('[role="status"]', form);
    if (Object.values(f).some((v) => !v.trim())) {
      status.textContent = "Complete each field.";
      return;
    }
    status.textContent =
      "Send the draft in your mail app. If it doesn’t open, email " +
      recipient +
      " directly.";
    location.href =
      "mailto:" +
      recipient +
      "?subject=" +
      encodeURIComponent(f.subject) +
      "&body=" +
      encodeURIComponent(f.message + "\n\n" + f.name + "\n" + f.email);
  };
  return h(
    "div",
    { className: "panel" },
    cta("Send a business enquiry", workforce ? "/contact-us?topic=IAM%20Staffing%20and%20Resource%20Augmentation#enquiry" : "/contact-us#enquiry"),
    p(recipient),
    cta(
      "Open email draft",
      "mailto:" + recipient + "?subject=" + encodeURIComponent(subject),
    ),
    h("details", null, h("summary", null, "Write a message"), form),
  );
}

function jobOpenings() {
  return (
    group("Job").length > 0 &&
    section(
      "Careers",
      "Job openings",
      grid(
        group("Job").map(({ fields: f }) =>
          h(
            "article",
            null,
            h("h3", null, f.title),
            p(
              [f.location, f.department, f.employment, f.experience]
                .filter(Boolean)
                .join(" · "),
            ),
            p(f.description),
            p(f.responsibilities),
            p(f.skills),
            p(f.qualifications),
            f.posted && p("Posted " + f.posted),
            f.expires && p("Closing date " + f.expires),
            f.expires && new Date(f.expires + "T23:59:59") < new Date()
              ? p("Closed")
              : cta(
                  "Apply",
                  "/careers?role=" + encodeURIComponent(f.title) + "#apply",
                ),
          ),
        ),
      ),
    )
  );
}

// Business enquiries go directly to the Sales deployment. No form data is persisted here.
function businessForm() {
  const services = [
    "SailPoint IdentityIQ", "SailPoint Identity Security Cloud", "Saviynt",
    "IAM Implementation", "IAM Consulting", "IAM Staffing and Resource Augmentation",
    "Application Development", "Other",
  ];
  const topic = (params.get("topic") || "").trim().slice(0, 120);
  const service = services.find(s => s.toLowerCase() === topic.toLowerCase());
  const option = (value, title = value) =>
    h("option", { value, selected: value === service }, title);
  const required = () => h("span", { className: "reqMark", "aria-hidden": true }, " *");
  const field = (title, name, type, autocomplete, placeholder, maxlength, mandatory) =>
    h("label", null, title, mandatory && required(),
      h("input", { name, type, autocomplete, placeholder, maxlength, required: mandatory }));
  const send = h("button", { type: "submit" }, "Send enquiry", h(ArrowRight, { size: 19 }));
  const status = h("div", { className: "bizStatus", role: "status", "aria-live": "polite", tabIndex: -1 });
  const fields = h("fieldset", null,
    field("Full name", "fullName", "text", "name", "Your name", 120, true),
    field("Company", "company", "text", "organization", "Company name", 150, false),
    field("Business email", "email", "email", "email", "you@company.com", 254, true),
    field("Phone number", "phone", "tel", "tel", "+91 00000 00000", 30, false),
    h("label", { className: "bizWide" }, "Service required",
      h("select", { name: "service" }, option("", "Select a service"), services.map(s => option(s)))),
    h("label", { className: "bizWide" }, "Message", required(),
      h("textarea", { name: "message", required: true, maxlength: 2000, rows: 4,
        placeholder: "Tell us about your project, team or timeline…" },
        topic && !service ? "I’m interested in " + topic + ". " : "")),
    h("label", { className: "bizTrap", "aria-hidden": true }, "Leave empty",
      h("input", { name: "website", autocomplete: "off", tabIndex: -1 })),
    h("label", { className: "bizConsent bizWide" },
      h("input", { type: "checkbox", name: "consent", required: true }),
      h("span", null, "I agree to Securespunk storing my details and contacting me about this enquiry.", required())),
    send);
  const form = h("form", { id: "enquiry", className: "bizForm", "aria-labelledby": "bizHeading" },
    h("h2", { id: "bizHeading" }, "Business enquiry"),
    h("p", null, "Fields marked", required(), " are required."),
    fields, status);
  const get = key => form.elements.namedItem(key);
  function validate(control) {
    const value = control.value.trim();
    let error = "";
    if (control.required && !value) error = "Please complete this field.";
    if (control.name === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
      error = "Enter a valid email address.";
    if (control.name === "phone" && value &&
        (!/^\+?[\d ().-]+$/.test(value) || !/^\d{7,15}$/.test(value.replace(/\D/g, ""))))
      error = "Enter a phone number with 7 to 15 digits.";
    control.setCustomValidity(error);
  }
  let enquiryId, sending = false;
  form.oninput = e => {
    validate(e.target);
    if (!enquiryId) status.replaceChildren();
  };
  function report(message, kind) {
    status.dataset.state = kind;
    status.textContent = message;
  }
  form.onsubmit = async event => {
    event.preventDefault();
    if (sending) return;
    for (const control of fields.elements)
      if (control.name) validate(control);
    if (!form.reportValidity()) return;
    if (get("website").value || typeof BUSINESS_CONFIG === "undefined" ||
        !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(BUSINESS_CONFIG.scriptURL) ||
        !globalThis.crypto?.randomUUID) {
      report("This form is unavailable. Please email our team directly.", "error");
      return;
    }
    enquiryId ||= crypto.randomUUID();
    const data = { enquiryId, consent: get("consent").checked, website: "" };
    for (const key of ["fullName", "company", "email", "phone", "service", "message"])
      data[key] = get(key).value.trim();

    sending = fields.disabled = true;
    send.setAttribute("aria-busy", "true");
    send.replaceChildren("Sending enquiry…");
    report("Sending your message…", "busy");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    try {
      const response = await fetch(BUSINESS_CONFIG.scriptURL, {
        method: "POST", credentials: "omit", redirect: "follow",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify(data), signal: controller.signal,
      });
      const result = await response.json();
      if (result?.ok === false) {
        report("Your enquiry was declined. Check the fields and try again or email us.", "error");
      } else {
        if (!response.ok || result?.ok !== true || result.enquiryId !== enquiryId)
          throw new Error("Unconfirmed");
        report("Thank you! We received your enquiry. Reference: " + enquiryId, "success");
        enquiryId = null;
        form.reset();
        get("service").value = get("message").value = "";
      }
    } catch {
      report("We couldn’t confirm delivery. Retry here with the same reference: " + enquiryId, "error");
    } finally {
      clearTimeout(timeout);
      sending = fields.disabled = false;
      send.removeAttribute("aria-busy");
      send.replaceChildren(enquiryId ? "Retry enquiry" : "Send enquiry", h(ArrowRight, { size: 19 }));
      status.focus({ preventScroll: true });
      if (status.isConnected) status.scrollIntoView({ block: "nearest" });
    }
  };
  return form;
}

function contactView(item) {
  const f = item.fields;
  const email = brand.salesEmail || brand.businessEmail || brand.email;
  const phone = brand.salesPhone || brand.phone;
  const detail = (icon, caption, value, href) =>
    h("div", { className: "bizDetail" }, h("div", null, icon),
      h("div", null, h("b", null, caption),
        href ? h("a", { href }, value) : h("span", null, value)));
  const mail = h("svg", { width: 21, height: 21, viewBox: "0 0 24 24", fill: "none",
    stroke: "currentColor", strokeWidth: 1.8, "aria-hidden": true },
    h("path", { d: "M4 4.5h16q2 0 2 2v11q0 2-2 2H4q-2 0-2-2v-11q0-2 2-2ZM2 6l10 7 10-7" }));
  const title = f.title === "Let’s Start a Conversation"
    ? frag(h("span", null, "Let’s Start a "), h("span", null, "Conversation"))
    : f.title;
  return frag(
    h("div", { className: "bizStage" },
      h("div", { className: "wrap bizGrid" },
        h("section", { className: "bizInfo" },
          h("small", null, "Contact us"),
          h("h1", null, title), p(f.body),
          f.image && h("img", { className: "featureImage", src: f.image, alt: f.title }),
          h("div", { id: "office" }, detail(mail, "Email", email, "mailto:" + email),
          detail(h(Phone, { size: 20 }), phone ? "Mobile" : "Mobile · sample number",
            phone || (typeof BUSINESS_CONFIG === "undefined" ? "Unavailable" : BUSINESS_CONFIG.examplePhone), phone && "tel:" + phone),
          detail(h(Building2, { size: 21 }), "Office", brand.location, brand.map)),
          h("div", { className: "bizLinks" },
            brand.social && h("a", { href: brand.social }, "LinkedIn", h(ArrowUpRight, { size: 16 })),
            h("a", { href: "/sales" }, "Contact sales", h(ArrowRight, { size: 16 })),
            h("a", { href: "/careers" }, "Careers", h(ArrowRight, { size: 16 })))),
        businessForm())),
    h("div", { className: "wrap contentArea bizExtra" }, additional(item)));
}
