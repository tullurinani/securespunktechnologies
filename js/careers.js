function Careers({ item }) {
  const f = item.fields;
  const shell = h("div", { className: "hire wrap" });
  const intro = h(
    "div",
    { className: "hireIntro" },
    h("small", null, "Join Our Team"),
    h("h1", null, f.title),
    p(f.body),
    f.image
      ? h("img", { src: f.image, alt: "", className: "featureImage" })
      : h(Sphere),
  );
  const panel = h("section", { className: "applyPanel", id: "apply" });
  const form = document.createElement("form");
  form.noValidate = true;
  form.method = "post";
  form.autocomplete = "off";
  form.innerHTML =
    '<input type="text" name="website" autocomplete="off" tabindex="-1" hidden><fieldset><legend>Application details</legend><div class="hireFields"></div></fieldset><div class="hireNotice" role="status" aria-live="polite" tabindex="-1"></div>';
  const grid = $(".hireFields", form),
    fieldset = $("fieldset", form),
    status = $(".hireNotice", form);
  const fields = [
    ["fullName", "Full Name", 120, "Your full name"],
    ["phone", "Phone Number", 30, "+91 00000 00000", "tel"],
    ["email", "Email Address", 254, "you@example.com", "email"],
    ["position", "Position Applying For", 120, "e.g. SailPoint Developer"],
    ["experience", "Total Experience", 60, "e.g. Fresher or 2 years"],
    ["location", "Current Location", 120, "City, state"],
    [
      "message",
      "Message",
      2000,
      "Tell us about your interests or relevant work.",
    ],
  ];
  const controls = {};
  for (const [key, label, limit, hint, type] of fields) {
    const optional = key === "message";
    const el = document.createElement(optional ? "textarea" : "input");
    if (!optional) el.type = type || "text";
    el.name = key;
    el.id = "job-" + key;
    el.required = !optional;
    el.maxLength = limit;
    el.placeholder = hint;
    el.setAttribute("aria-describedby", key + "-error");
    grid.append(
      h(
        "div",
        { className: optional ? "wide" : "" },
        h("label", { for: el.id }, label, optional ? " (optional)" : ""),
        el,
        h("span", {
          id: key + "-error",
          className: "hireError",
          "aria-live": "polite",
        }),
      ),
    );
    controls[key] = el;
  }
  controls.position.value = (params.get("role") || "").slice(0, 120);
  const upload = h("div", { className: "wide" });
  upload.innerHTML =
    '<label for="job-file">Attach Resume</label><div class="dropzone"><input id="job-file" type="file" accept=".pdf,.doc,.docx" aria-describedby="file-error file-info" required><div class="uploadIcon"></div><div class="fileCopy"><strong>Drag and drop your resume</strong><span id="file-info">PDF, DOC or DOCX · Up to 5 MB</span></div><button type="button" class="browse">Browse files</button><button type="button" class="removeFile" hidden>Remove</button></div><span class="hireError" id="file-error" aria-live="polite"></span>';
  grid.append(upload);
  $(".uploadIcon", upload).append(
    h(
      "svg",
      {
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.8,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": true,
      },
      h("path", {
        d: "M12 16V3m-5 5 5-5 5 5M4 14v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5",
      }),
    ),
  );
  const zone = $(".dropzone", form),
    file = $("#job-file", form),
    browse = $(".browse", form),
    remove = $(".removeFile", form);
  const consent = h("input", {
    id: "job-consent",
    type: "checkbox",
    required: true,
    "aria-describedby": "consent-error",
  });
  const privacy = group("Page").some((r) => r.slug === "recruitment-privacy")
    ? h(
        "a",
        { href: "/recruitment-privacy", target: "_blank", rel: "noopener" },
        "recruitment privacy notice",
      )
    : "recruitment terms";
  const submit = h(
    "button",
    { type: "submit", className: "sendJob" },
    "Submit Application",
    h(ArrowUpRight),
  );
  grid.append(
    h(
      "div",
      { className: "wide" },
      h(
        "div",
        { className: "hireConsent" },
        consent,
        h(
          "label",
          { for: consent.id },
          "I agree to the ",
          privacy,
          " and consent to the use of my details and resume for recruitment.",
        ),
      ),
      h("span", {
        className: "hireError",
        id: "consent-error",
        "aria-live": "polite",
      }),
    ),
    submit,
  );
  panel.append(h("h2", null, "Apply Now"), form);
  shell.append(intro, panel);
  let selected = null,
    id = null,
    busy = false;
  function error(key, msg) {
    const el =
      key === "file" ? file : key === "consent" ? consent : controls[key];
    $("#" + key + "-error", form).textContent = msg;
    el.setAttribute("aria-invalid", String(!!msg));
    return !msg;
  }
  function validate(key) {
    const el = controls[key],
      v = el.value.trim();
    let message = "";
    if (el.required && !v) message = "Please complete this field.";
    else if (v.length > el.maxLength)
      message = "Use up to " + el.maxLength + " characters.";
    else if (
      key === "email" &&
      (el.validity.typeMismatch || !/^.+@[^@\s]+\.[^@\s]+$/.test(v))
    )
      message = "Enter a valid email address.";
    else if (
      key === "phone" &&
      (!/^\+?[\d ().-]+$/.test(v) || !/^.{7,15}$/.test(v.replace(/\D/g, "")))
    )
      message = "Enter a phone number with 7 to 15 digits.";
    return error(key, message);
  }
  for (const [key] of fields) {
    controls[key].oninput = controls[key].onblur = () => validate(key);
  }
  consent.onchange = () =>
    error("consent", consent.checked ? "" : "Consent is required to apply.");
  function select(files) {
    if (busy) return;
    const next = files?.[0];
    const msg =
      files?.length > 1
        ? "Select just one resume."
        : !next
          ? ""
          : next.name.length > 200
            ? "Use a filename up to 200 characters."
            : !/\.(pdf|docx?)$/i.test(next.name)
              ? "Choose a PDF, DOC or DOCX file."
              : !next.size
                ? "Choose a non-empty file."
                : next.size > 5 * 1024 * 1024
                  ? "The maximum file size is 5 MB."
                  : "";
    selected = msg ? null : next;
    if (!selected) file.value = "";
    error("file", msg);
    zone.classList.toggle("attached", !!selected);
    $("strong", zone).textContent = selected
      ? selected.name
      : "Drag and drop your resume";
    $("#file-info", form).textContent = selected
      ? selected.size >= 1048576
        ? (selected.size / 1048576).toFixed(2) + " MB"
        : Math.ceil(selected.size / 1024) + " KB"
      : "PDF, DOC or DOCX · Up to 5 MB";
    remove.hidden = !selected;
    browse.textContent = selected ? "Replace" : "Browse files";
  }
  file.onchange = () => select(file.files);
  browse.onclick = () => file.click();
  remove.onclick = () => {
    select(null);
    browse.focus();
  };
  zone.ondragover = (e) => {
    e.preventDefault();
    if (!busy) zone.classList.add("over");
  };
  zone.ondragleave = () => zone.classList.remove("over");
  zone.ondrop = (e) => {
    e.preventDefault();
    zone.classList.remove("over");
    select(e.dataTransfer.files);
  };
  function read(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onerror = reader.onabort = () => reject(Error("read"));
      reader.readAsDataURL(blob);
    });
  }
  function tell(text, kind) {
    status.className = "hireNotice " + kind;
    status.textContent = text;
    if (kind !== "pending") status.focus();
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    status.textContent = "";
    for (const [key] of fields) validate(key);
    consent.onchange();
    if (!selected)
      error(
        "file",
        $("#file-error", form).textContent || "Attach your resume.",
      );
    const invalid = $('[aria-invalid="true"]', form);
    if (invalid) {
      (invalid === file ? browse : invalid).focus();
      return;
    }
    if (form.elements.website.value) return;
    if (
      !globalThis.crypto?.randomUUID ||
      typeof CAREERS_CONFIG === "undefined" ||
      !CAREERS_CONFIG.scriptURL
    ) {
      tell(
        "Applications are unavailable here. Please use a secure HTTPS page or contact HR.",
        "failed",
      );
      return;
    }
    id ??= crypto.randomUUID();
    busy = true;
    fieldset.disabled = true;
    submit.disabled = true;
    form.setAttribute("aria-busy", "true");
    submit.textContent = "Submitting your application...";
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);
    try {
      const data = {
        applicationId: id,
        ...Object.fromEntries(
          fields.map(([key]) => [key, controls[key].value.trim()]),
        ),
        consent: consent.checked,
        website: "",
        resumeName: selected.name,
        resumeBase64: await read(selected),
      };
      const response = await fetch(CAREERS_CONFIG.scriptURL, {
        method: "POST",
        redirect: "follow",
        credentials: "omit",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify(data),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok || result?.ok !== true || result.applicationId !== id) {
        throw Error(result?.ok === false ? "rejected" : "unconfirmed");
      }
      const ref = id;
      id = null;
      form.reset();
      controls.position.value = "";
      busy = false;
      select(null);
      tell(
        "Thank you for applying to Securespunk Technologies! Your application has been submitted successfully. Our recruitment team will review your profile and contact you if your skills match our requirements.\nReference ID: " +
          ref,
        "confirmed",
      );
    } catch (err) {
      tell(
        (err.message === "read"
          ? "We couldn’t read the file. Please select it again."
          : err.message === "rejected"
            ? "The application was declined by the submission service. Check your details and resume before retrying."
            : "We couldn’t confirm delivery. Check your connection and retry here using the same reference.") +
          "\nReference ID: " +
          id,
        "failed",
      );
    } finally {
      clearTimeout(timeout);
      busy = false;
      fieldset.disabled = false;
      submit.disabled = false;
      form.removeAttribute("aria-busy");
      submit.replaceChildren(
        id ? "Retry Application" : "Submit Application",
        h(ArrowUpRight),
      );
    }
  };
  return frag(
    shell,
    h("div", { className: "wrap" }, jobOpenings(), additional(item)),
  );
}
