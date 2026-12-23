function Enquiry({type="contact",topic}={}) {
  const workforce = type === "workforce";
  const subject = topic || (workforce ? "IAM Staffing and Resource Augmentation" : "");
  const recipient = brand.salesEmail || brand.businessEmail || brand.email;
  return h("div",{className:"panel enquiryLinks"},
    p("Share your staffing, project or training requirements with our team."),
    h("div",{className:"actions"},cta("Send a business enquiry",enquiryLink(subject)),
      h("a",{className:"emailLink",href:"mailto:"+recipient},h(letterIcon),recipient)));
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
function businessForm(mode = "business") {
  const general = mode === "contact";
  const submitText = general ? "Send message" : "Send enquiry";
  const retryText = general ? "Retry message" : "Retry enquiry";
  const services = [
    "SailPoint IdentityIQ", "SailPoint Identity Security Cloud", "Saviynt",
    "IAM Implementation", "IAM Consulting", "IAM Staffing and Resource Augmentation",
    "Application Development", "Corporate Training", "Access Management / SSO", "Privileged Access Management", "Customer Identity", "Other",
  ];
  const topic = (params.get("topic") || "").trim().slice(0, 120);
  const service = services.find(s => s.toLowerCase() === topic.toLowerCase());
  const option = (value, title = value) =>
    h("option", { value, selected: value === service }, title);
  const required = () => h("span", { className: "reqMark", "aria-hidden": true }, " *");
  const field = (title, name, type, autocomplete, placeholder, maxlength, mandatory) =>
    h("label", null, title, mandatory && required(),
      h("input", { name, type, autocomplete, placeholder, maxlength, required: mandatory }));
  const send = h("button", { type: "submit" }, submitText, h(ArrowRight, { size: 19 }));
  const challenge = mountTurnstile(send, general ? "contact" : "business");
  const status = h("div", { className: "bizStatus", role: "status", "aria-live": "polite", tabIndex: -1 });
  const fields = h("fieldset", null,
    field("Full name", "fullName", "text", "name", "Your name", 120, true),
    field("Company", "company", "text", "organization", "Company name", 150, false),
    field(general ? "Email address" : "Business email", "email", "email", "email", general ? "Your email address" : "Your work email", 254, true),
    field("Phone number", "phone", "tel", "tel", "Your phone number", 30, false),
    general ? h("input",{type:"hidden",name:"service",value:"Other"}) :
      h("label", { className: "bizWide" }, "Service of interest",
        h("select", { name: "service" }, option("", "Select a service"), services.map(s => option(s)))),
    h("label", { className: "bizWide" }, "Message", required(),
      h("textarea", { name: "message", required: true, maxlength: 2000, rows: 4,
        placeholder: general ? "How can we help you?" : "Tell us about your project, team or timeline…" },
        topic && !service ? "I’m interested in " + topic + ". " : "")),
    h("label", { className: "bizTrap", "aria-hidden": true }, "Leave empty",
      h("input", { name: "website", autocomplete: "off", tabIndex: -1 })),
    h("label", { className: "bizConsent bizWide" },
      h("input", { type: "checkbox", name: "consent", required: true }),
      h("span", null, general ? "I agree to Securespunk storing my details and contacting me about my message." : "I agree to Securespunk storing my details and contacting me about this enquiry.", required())),
    challenge.element, send);
  const form = h("form", { className: "bizForm", "aria-labelledby": "bizHeading" },
    h("h2", { id: "bizHeading" }, general ? "Send us a message" : "Business enquiry"),
    h("p", null, "Fields marked", required(), " are required."),
    fields, status);
  const editor = h("div",{className:"hireForm"},form);
  const panel = h("section",{id:"enquiry",className:"applyPanel bizSubmitPanel"},editor);
  let flight;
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
    if (e.target.name && typeof e.target.setCustomValidity === "function") validate(e.target);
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
    if (!form.reportValidity()) {
      flight?.close();
      return;
    }
    if (get("website").value || typeof BUSINESS_CONFIG === "undefined" ||
        !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(BUSINESS_CONFIG.scriptURL) ||
        !globalThis.crypto?.randomUUID) {
      report("This form is unavailable. Please email our team directly.", "error");
      return;
    }
    const turnstileToken = challenge.token();
    if (!turnstileToken) { flight?.close(); report("Complete security verification before sending.", "error"); return; }
    enquiryId ||= crypto.randomUUID();
    const data = { enquiryId, turnstileToken, consent: get("consent").checked, website: "" };
    for (const key of ["fullName", "company", "email", "phone", "service", "message"])
      data[key] = get(key).value.trim();

    sending = fields.disabled = true;
    challenge.setBusy(true);
    send.setAttribute("aria-busy", "true");
    send.replaceChildren(general ? "Sending message…" : "Sending enquiry…");
    report("Sending your message…", "busy");
    flight ??= careerFlight(panel,editor,()=>form.requestSubmit(),()=>status.focus({preventScroll:true}),mode);
    flight.begin();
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
        report((general ? "Your message" : "Your enquiry") + " was declined. Check the fields and try again or email us.", "error");
        flight.finish(false,enquiryId,status.textContent);
      } else {
        if (!response.ok || result?.ok !== true || result.enquiryId !== enquiryId)
          throw new Error("Unconfirmed");
        report("Thank you! We received your " + (general ? "message" : "enquiry") + ". Reference: " + enquiryId, "success");
        flight.finish(true,enquiryId);
        enquiryId = null;
        form.reset();
        get("service").value = general ? "Other" : "";
        get("message").value = "";
      }
    } catch {
      report("We couldn’t confirm delivery. Retry here with the same reference: " + enquiryId, "error");
      flight.finish(false,enquiryId,status.textContent);
    } finally {
      clearTimeout(timeout);
      sending = fields.disabled = false;
      challenge.reset();
      challenge.setBusy(false);
      send.removeAttribute("aria-busy");
      send.replaceChildren(enquiryId ? retryText : submitText, h(ArrowRight, { size: 19 }));
      if (!flight || !panel.classList.contains("showFlight")) {
        status.focus({preventScroll:true});
        if (status.isConnected) status.scrollIntoView({block:"nearest"});
      }
    }
  };
  return panel;
}

function contactView(item) {
  const f = item.fields;
  const email = brand.email;
  const phone = brand.phone;
  const detail = (icon, caption, value, href) =>
    h("div", { className: "bizDetail" }, h("div", null, icon),
      h("div", null, h("b", null, caption),
        href ? h("a", { href }, value) : h("span", null, value)));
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
          h("div", { id: "office" }, detail(h(letterIcon), "General enquiries", email, "mailto:" + email),
          detail(h(Users, { size: 21 }), "Careers", brand.careersEmail, "mailto:" + brand.careersEmail),
          phone && detail(h(Phone, { size: 20 }), "Phone", phone, phoneHref(phone)),
          detail(h(Building2, { size: 21 }), "Office", brand.location, brand.map)),
          h("div", { className: "bizLinks" },
            brand.social && h("a", { href: brand.social }, "LinkedIn", h(ArrowUpRight, { size: 16 })),
            h("a", { href: "/sales" }, "Contact sales", h(ArrowRight, { size: 16 })),
            h("a", { href: "/careers" }, "Careers", h(ArrowRight, { size: 16 })))),
        businessForm())),
    h("div", { className: "wrap contentArea bizExtra" }, additional(item)));
}
