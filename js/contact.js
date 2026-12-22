function Enquiry({ type = "contact", topic }) {
  const application = type === "application",
    workforce = type === "workforce";
  const subject =
    topic ||
    (application
      ? "General application"
      : workforce
        ? "IAM professionals"
        : "Business enquiry");

  const recipient = application
    ? brand.email
    : brand.businessEmail || brand.email;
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
      application ? "Cover note" : "Message",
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
    p(
      application
        ? "Attach your résumé in your email app and send it to " + recipient
        : recipient,
    ),
    cta(
      "Open email draft",
      "mailto:" + recipient + "?subject=" + encodeURIComponent(subject),
    ),
    h(
      "details",
      null,
      h(
        "summary",
        null,
        application ? "Prepare an application" : "Write a message",
      ),
      form,
    ),
  );
}
function Careers() {
  return h(
    Fragment,
    null,
    life(),
    section(
      "Why join us",
      "Learning and development",
      h(
        Fragment,
        null,
        p(
          "Build a foundation in identity governance, application integration and access management. Develop platform skills with dedicated teams through practical exercises, knowledge sharing and feedback.",
        ),
        h(
          "h3",
          null,
          "From technical foundations to enterprise identity security",
        ),
        delivery(),
      ),
      "learning",
    ),
    group("Job").length &&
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
      ),
    section(
      "Recruitment",
      "Apply by email",
      h(Enquiry, { type: "application", topic: params.get("role") }),
      "apply",
    ),
  );
}
