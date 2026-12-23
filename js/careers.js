function Careers({ item }) {
  const f = item.fields;
  const shell = h("div", { className: "hire wrap" });
  const intro = h(
    "div",
    { className: "hireIntro" },
    h("small", null, "Your application"),
    h("h2", {className:"careerApplyTitle"}, "Take the next step"),
    p("Tell us about your experience, preferred role and location. Attach your resume to help our recruitment team understand your profile."),
    h("div",{className:"staffTags"},["PDF / DOC / DOCX","Up to 5 MB"].map(t=>h("span",null,t))),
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
    ["phone", "Phone Number", 30, "Your phone", "tel"],
    ["email", "Email Address", 254, "Your email", "email"],
    ["position", "Position Applying For", 120, "Preferred role"],
    ["experience", "Total Experience", 60, "Years or fresher"],
    ["location", "Current Location", 120, "City, state"],
    [
      "message",
      "Message",
      2000,
      "Share a project or skill you’d like us to know about.",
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
  const challenge = mountTurnstile(submit, "careers");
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
    challenge.element,
    submit,
  );
  const heading = h("h2", {tabIndex: -1}, "Apply Now");
  const receipt = h("details", {className: "hireReceipt", hidden: true},
    h("summary", null, "Last application ID"), h("span"));
  const editor = h("div", {className: "hireForm"},
    h("div", {className: "hireHeading"}, heading, receipt), form);
  panel.append(editor);
  const reach = h("section",{className:"hireReach","aria-label":"Recruitment contact"},
    h("h2",null,"Questions about applying?"),
    h("a",{href:"mailto:"+brand.careersEmail},h(letterIcon),brand.careersEmail),
    brand.phone && h("a",{href:phoneHref(brand.phone)},h(Phone),brand.phone));
  shell.append(intro, panel, reach);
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
    $("strong", zone).title = selected ? selected.name : "";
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
  function read(blob, signal) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      signal.addEventListener("abort", () => reader.abort(), { once: true });
      reader.onload = () => resolve(reader.result.split(",")[1]);
      reader.onabort = () => reject(Error("timeout"));
      reader.onerror = () => reject(Error("read"));
      reader.readAsDataURL(blob);
    });
  }
  function tell(text, kind) {
    status.className = "hireNotice " + kind;
    status.textContent = text;
    if (kind !== "pending") status.focus();
  }
  let flight;
  function showApplication() {
    heading.focus({preventScroll: true});
  }
  function retry() {
    if (busy || !id) return;
    form.requestSubmit();
  }
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (busy || flight?.confirmed()) return;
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
      flight?.close();
      (invalid === file ? browse : invalid).focus();
      return;
    }
    if (form.elements.website.value) return;
    if (
      !globalThis.crypto?.randomUUID ||
      typeof CAREERS_CONFIG === "undefined" ||
      !CAREERS_CONFIG.scriptURL
    ) {
      flight?.close();
      tell(
        "Applications are unavailable here. Please use a secure HTTPS page or contact HR.",
        "failed",
      );
      return;
    }
    const turnstileToken = challenge.token();
    if (!turnstileToken) { flight?.close(); tell("Complete security verification before applying.", "failed"); return; }
    id ??= crypto.randomUUID();
    busy = true;
    fieldset.disabled = true;
    challenge.setBusy(true);
    form.setAttribute("aria-busy", "true");
    submit.textContent = "Submitting your application...";
    flight ??= careerFlight(panel, editor, retry, showApplication);
    flight.begin();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);
    try {
      const data = {
        applicationId: id,
        turnstileToken,
        ...Object.fromEntries(
          fields.map(([key]) => [key, controls[key].value.trim()]),
        ),
        consent: consent.checked,
        website: "",
        resumeName: selected.name,
        resumeBase64: await read(selected, controller.signal),
      };
      const response = await fetch(CAREERS_CONFIG.scriptURL, {
        method: "POST",
        redirect: "follow",
        credentials: "omit",
        headers: { "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify(data),
        signal: controller.signal,
      });
      if (response.type === "opaque") throw Error("unconfirmed");
      const result = await response.json();
      if (controller.signal.aborted) throw Error("timeout");
      if (!response.ok || result?.ok !== true || result.applicationId !== id) {
        throw Error(result?.ok === false ? "rejected" : "unconfirmed");
      }
    } catch (err) {
      const message = controller.signal.aborted
        ? "Confirmation is taking longer than expected. Your application may have arrived. Retry here with the same reference."
        : err.message === "read"
          ? "We couldn’t read your resume. Review your application and select the file again."
          : err.message === "rejected"
            ? "The submission service declined this application. Check your details and resume, then try again."
            : "We couldn’t confirm delivery. Check your connection and retry here with the same reference.";
      flight.finish(false, id, message);
      return;
    } finally {
      clearTimeout(timeout);
      busy = false;
      fieldset.disabled = false;
      challenge.reset();
      challenge.setBusy(false);
      form.removeAttribute("aria-busy");
      submit.replaceChildren(
        "Submit Application",
        h(ArrowUpRight),
      );
    }
    // Only a verified, matching server receipt can reach this point.
    const reference = id;
    id = null;
    form.reset();
    controls.position.value = "";
    select(null);
    receipt.open = false;
    receipt.hidden = false;
    $("span", receipt).textContent = reference;
    flight.finish(true, reference);
  };
  return frag(
    careerIntroContent(),
    h("div", {className:"wrap careerOpenings"}, jobOpenings()),
    shell,
    h("div", { className: "wrap" }, additional(item)),
  );
}

// Paper folds and a flight path echo the submission animation.
function applicationArt() {
  const art = h("div", {className:"applicationArt", "aria-hidden":true});
  art.innerHTML = `
    <svg viewBox="0 0 480 196" fill="none" focusable="false">
      <defs>
        <linearGradient id="wingNear" x1="0%" y1="90%" x2="90%" y2="0%">
          <stop stop-color="#008964"/><stop offset="1" stop-color="#40d6a7"/>
        </linearGradient>
        <linearGradient id="wingFar" x1="0" y1="1" x2="1" y2="0">
          <stop stop-color="#006f56"/><stop offset="1" stop-color="#18bd8b"/>
        </linearGradient>
        <linearGradient id="hirePaper" x2=".75" y2="1">
          <stop stop-color="#fff"/><stop offset="1" stop-color="#e6fbf5"/>
        </linearGradient>
        <filter id="paperDepth" x="-60%" y="-60%" width="230%" height="230%">
          <feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#063c35" flood-opacity=".13"/>
        </filter>
      </defs>
      <g transform="rotate(-10 79 108)" filter="url(#paperDepth)">
        <rect x="28" y="47" width="100" height="120" rx="10" fill="#a3e3cb" transform="rotate(-6 78 107)"/>
        <rect x="34" y="41" width="100" height="120" rx="10" fill="url(#hirePaper)" stroke="#97d9ca"/>
        <circle cx="60" cy="69" r="14" fill="#b8efe0"/>
        <circle cx="60" cy="65" r="4.5" fill="#00815a"/>
        <path d="M51 77C53 68 67 68 69 77Q60 85 51 77" fill="#00815a"/>
        <path d="M82 65H117M82 74H104" stroke="#165863" stroke-width="4" stroke-linecap="round"/>
        <path d="M49 96H118 M49 107H114 M49 118H103 M49 129H115 M49 140H80"
            stroke="#afcfcd" stroke-width="4" stroke-linecap="round"/>
        <circle cx="128" cy="145" r="16" fill="#007d52" stroke="#f3fffc" stroke-width="3"/>
        <path d="m121 145 5 5 9-11" stroke="white" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
      <path class="applyTrail" d="M164 138C211 177 293 102 240 86C194 73 200 183 333 103"
        stroke="#08896a" stroke-width="2.5" stroke-dasharray="4 8" stroke-linecap="round"/>
      <g class="applyPlane" filter="url(#paperDepth)">
        <path d="M279 62 454 18 347 85Z" fill="url(#wingFar)"/>
        <path d="M347 85 454 18 351 124Z" fill="#034f49"/>
        <path d="M351 124 364 94 454 18Z" fill="#85e6cb"/>
        <path d="M363 94 454 18 406 132Z" fill="url(#wingNear)"/>
        <path d="M347 85 454 18 363 94Z" fill="#a3f2dd" opacity=".65"/>
      </g>
      <g fill="#fc802a">
        <circle cx="172" cy="56" r="4"/><circle cx="301" cy="155" r="3"/>
        <path d="M446 103Q447 114 458 115Q447 116 446 127Q445 116 434 115Q445 114 446 103"/>
      </g>
      <g fill="#029370">
        <path d="M213 23Q214 32 223 33Q214 34 213 43Q212 34 203 33Q212 32 213 23"/>
        <circle cx="396" cy="166" r="3.5"/><circle cx="17" cy="27" r="2"/>
      </g>
    </svg>`;
  return art;
}

// Decorative artwork uses no applicant data.
function careerPaper() {
  // Three hinged panels, followed by the four triangular faces of the envelope.
  return `
    <div class="airSheet">
      <div class="airPage airTop"><i></i><b></b><b></b></div>
      <div class="airPage airMiddle"><i></i><b></b><b></b><b></b></div>
      <div class="airPage airBase"><b></b><b></b><i></i></div>
    </div>
    <svg class="airFold" viewBox="-110 -74 220 148" fill="none">
      <defs>
        <linearGradient id="airSilk" x2=".3" y2="1"><stop stop-color="white"/><stop offset="1" stop-color="#bee7e8"/></linearGradient>
        <linearGradient id="airCrease" x2=".2" y2="1"><stop stop-color="#78babf"/><stop offset="1" stop-color="#e3fff8"/></linearGradient>
        <linearGradient id="airWing" x1="0" y1="0" x2=".85" y2="1"><stop stop-color="#fff"/><stop offset=".6" stop-color="#f5ffff"/><stop offset="1" stop-color="#b9eee1"/></linearGradient>
      </defs>
      <g stroke-linejoin="round" stroke-width=".8">
        <polygon fill="#499299" stroke="#499299"/>
        <polygon fill="url(#airSilk)" stroke="#c1e1e6"/>
        <polygon fill="url(#airCrease)" stroke="#8fbfc4"/>
        <polygon fill="url(#airWing)" stroke="#e3fffc"/>
        <polygon fill="#00835f" stroke="#00835f"/>
        <polygon fill="url(#airWing)" stroke="#def3ed"/>
      </g>
    </svg>`;
}


function careerLandscape() {
  return `
    <svg class="airSky" viewBox="0 0 760 380" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="airCloudFade" x2="0" y2="1">
          <stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="airHill" x2=".12" y2="1">
          <stop stop-color="#70c8ae"/><stop offset="1" stop-color="#2fa58d"/>
        </linearGradient>
        <linearGradient id="airRidge" x2=".8" y2=".6">
          <stop stop-color="#158673"/><stop offset="1" stop-color="#065d59"/>
        </linearGradient>
        <path id="airCloud" d="M0 65 Q12 46 46 45 Q63 29 90 34 C111 10 134 14 149 18 C189 -16 253 0 264 36 Q287 25 318 43 Q383 45 407 65Z"/>
      </defs>
      <g class="airCirrus" fill="url(#airCloudFade)" opacity=".8">
        <use href="#airCloud" transform="translate(-92 91) scale(.78 .84)"/>
        <use href="#airCloud" transform="translate(455 40) scale(.49 .5)"/>
        <use href="#airCloud" transform="translate(542 174) scale(.75 .84)"/>
      </g>
      <g class="airCirrus airLow" fill="url(#airCloudFade)">
        <use href="#airCloud" transform="translate(119 193) scale(.5 .55)"/>
        <use href="#airCloud" transform="translate(410 230) scale(.82 .46)"/>
      </g>
      <path fill="#82c7bd" opacity=".43" d="M0 232 45 244 94 229 169 263 222 252 333 299 400 281 462 292 530 264 552 270 635 229 686 243 760 217V380H0Z"/>
      <path fill="#66bdaf" opacity=".66" d="M0 248 30 259 68 249 119 280 153 275 233 304 286 293 342 317 381 312 456 284 482 294 568 268 593 277 637 261 680 268 760 238V380H0Z"/>
      <path fill="url(#airHill)" d="M0 269 Q66 278 124 303 T268 323 T394 324 Q458 331 583 286 Q629 270 666 281 T760 266V380H0Z"/>
      <path fill="#178f80" d="M0 290 Q39 286 113 316 T256 343 Q385 330 506 343 Q602 335 651 309 Q704 284 760 293V380H0Z"/>
      <path fill="url(#airRidge)" d="M0 323 Q54 313 153 343 T326 354 Q392 350 457 356 Q559 367 657 333 Q706 317 760 321V380H0Z"/>
      <path fill="#064d4c" d="M0 345 Q95 346 187 370 Q243 381 371 379 T592 361 Q677 333 760 349V380H0Z"/>
    </svg>`;
}

function careerFlight(panel, editor, retry, returnToForm, subject="careers") {
  const general = subject === "contact";
  const business = subject === "business" || general;
  const routeSignal = view.signal;
  const scene = h("div", {className:"hireFlight", hidden:true});
  scene.innerHTML = `
    <div class="airCopy" aria-live="polite" aria-atomic="true">
      <div class="airCaption"></div>
      <h2 tabindex="-1" id="airTitle"></h2>
      <p></p>
      <div class="airRef"></div>
    </div>
    <div class="airActions"></div>
    <div class="airStage" aria-hidden="true">
      <div class="airSun"></div>
      ${careerLandscape()}
      <svg class="airWake"><path/><path/></svg>
      <div class="airCraft">${careerPaper()}</div>
      <div class="airMark">
        <svg viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="48" fill="#fff" opacity=".78"/>
          <circle cx="50" cy="50" r="40" fill="currentColor"/>
          <path class="airTick" d="M32 50 45 63 69 37" pathLength="1"/>
          <path class="airAlert" d="M50 32v22m0 13v.2"/>
        </svg>
      </div>
    </div>`;
  panel.append(scene);
  const q = selector => $(selector, scene);
  const stage = q(".airStage"), craft = q(".airCraft"), sheet = q(".airSheet"),
    fold = q(".airFold"), faces = [...fold.querySelectorAll("polygon")],
    trails = [...scene.querySelectorAll(".airWake path")],
    title = q("h2"), caption = q(".airCaption"), actions = q(".airActions"),
    detail = q("p"), ref = q(".airRef");
  const steps = general ? ["Preparing your message...", "Sending your message...", "Delivering your message...", "Waiting for confirmation..."] :
    business ? ["Preparing your enquiry...", "Sending your enquiry...",
    "Delivering your message to our business team...", "Waiting for confirmation..."] :
    ["Preparing your application...", "Sending your application...",
    "Delivering your application to our recruitment team...", "Waiting for confirmation..."];
  const clamp = x => Math.min(1, Math.max(0, x));
  const ease = x => (1 - Math.cos(Math.PI * clamp(x))) / 2;
  const mix = (from, to, t) => from + (to - from) * t;
  const envelope = [
    [-90,-50, 90,-50, 90,50, -90,50],
    [-90,-50, 0,6, -90,50],
    [90,-50, 0,6, 90,50],
    [-90,50, 0,-10, 90,50],
    [-90,-50, 0,14, 90,-50],
    [-90,-50, 0,10, 90,-50],
  ];
  const plane = [
    [-44,3, 100,-35, -36,47, -45,6],
    [-100,-25, 100,-35, -44,4],
    [100,-35, -36,47, -12,21],
    [-25,11, 100,-35, 8,43],
    [-44,4, -25,11, 100,-35],
    [-25,11, 8,43, 100,-35],
  ];
  function shape(t, lid = 1) {
    faces.forEach((face,i) => {
      const coords = envelope[i].map((v,j) => mix(v, plane[i][j], t));
      if (i >= 4 && lid < 1) coords[3] = mix(-106,coords[3],lid);
      face.setAttribute("points", coords.join(" "));
    });
  }
  // Project each wing tip at a different depth while the plane banks.
  // This keeps the craft visible even when it faces directly into the turn.
  const depths = [[0,0,0,0],[-72,0,0],[0,0,0],[0,0,72],[0,0,0],[0,72,0]];
  function bank(degrees) {
    const a = degrees * Math.PI/180;
    const c = Math.cos(a), s = Math.sin(a);
    for (let i = 0; i < faces.length; ++i) {
      const points = [];
      for (let j = 0; j < plane[i].length; j += 2) {
        const x = plane[i][j], y = plane[i][j+1], z = depths[i][j/2];
        points.push(x*c + z*s, y + s*x*.51);
      }
      faces[i].setAttribute("points",points.join(" "));
    }
  }

  let raf, timer, start, step, pose, trail, previousTime, flightStart;
  let receivedAt = null;
  const foldDuration = 2220;

  function setStep(n) {
    if (step === n || receivedAt !== null) return;
    step = n;
    title.textContent = steps[n];
  }
  function place(x,y,scale,angle,turn) {
    if (flightStart && pose?.turn !== turn) bank(turn);
    pose = {x,y,scale,angle,turn};
    craft.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale +
      ') rotate(' + angle + 'deg)';
  }
  // Trace the same sampled positions as the aircraft, including its banked return.
  function wake(now,x,y) {
    if (now - previousTime < 24) return;
    previousTime = now;
    trail.push({now,x,y});
    while (trail[0].now < now - 1540) trail.shift();
    const path = trail.map((p,i) => (i ? 'L' : 'M') + p.x.toFixed(1) + ' ' + p.y.toFixed(1));
    trails[0].setAttribute("d",path.join(" "));
    trails[1].setAttribute("d",path.slice(-13).join(" ").replace(/^L/,"M"));
  }


  function fly(ms, now, w, height, size) {
    if (ms < foldDuration) {
      const shrink = ease(ms / 680);
      const folding = ease((ms - 1230) / 210);
      const unfold = ease((ms - 1720) / 500);
      place(0, -height * .14 * (1-shrink), size, -5*Math.sin(Math.PI*shrink) + 6*unfold, 0);
      sheet.style.transform = 'scale(' + mix(w*.68/(180*size),1,shrink) +
        ',' + mix(height*.98/(240*size),1,shrink) + ')';
      sheet.style.opacity = 1-folding;
      fold.style.opacity = folding;
      shape(unfold, ease((ms - 1230) / 420));
      return;
    }
    if (!flightStart) {
      flightStart = true;
      sheet.style.opacity = 0;
      fold.style.opacity = 1;
      shape(1);
    }
    const phase = (ms - foldDuration) * Math.PI / 3080;
    const depth = Math.cos(phase);
    const x = (w * .45 - size * 74) * Math.sin(phase);
    const y = -height * (.15 * Math.sin(2*phase) + .068 * Math.sin(phase));
    const turn = 180 * ease((.27-depth)/.54);
    const angle = -15*Math.cos(2*phase) * (1 - turn/90) + 15*depth + 6;
    place(x,y,size*(.83+.17*depth),angle,turn);
    wake(now,w/2+x,height*.44+y);
  }

  function cancelFrames() {
    clearTimeout(timer);
    cancelAnimationFrame(raf);
  }
  function close() {
    cancelFrames();
    if (scene.hidden || routeSignal.aborted) return;
    const hasFocus = scene.contains(document.activeElement);
    panel.classList.remove("showFlight");
    scene.inert = true;
    editor.inert = false;
    if (hasFocus) returnToForm();
    // The card never leaves the page. Crossfade it back to the same editor.
    const hide = () => {
      scene.hidden = true;
      scene.removeAttribute("data-state");
      receivedAt = null;
    };
    if (reduced.matches) hide();
    else timer = setTimeout(hide, 430);
  }

  function land(success) {
    cancelFrames();
    scene.classList.add("airLanded");
    if (reduced.matches || !pose) {
      craft.style.opacity = 0;
      if (success) timer = setTimeout(close, 5500);
      return;
    }
    const from = pose;
    const t0 = performance.now();
    function settle(now) {
      const t = ease((now-t0)/760);
      place(from.x*(1-t), from.y*(1-t)-32*Math.sin(t*Math.PI),
        from.scale*(1-t), from.angle + 24*t, from.turn);
      craft.style.opacity = 1 - t;
      if (t < 1) raf = requestAnimationFrame(settle);
      else if (success) timer = setTimeout(close, 1450);
    }
    raf = requestAnimationFrame(settle);
  }

  function frame(now) {
    const ms = now - start;
    if (ms >= 5700) setStep(3);
    else if (ms >= 2420) setStep(2);
    else if (ms >= 1160) setStep(1);

    // The request and the flight run independently. A fast receipt changes the
    // copy immediately, then lets the folding and flight finish below it.
    if (receivedAt !== null && (reduced.matches ||
        (ms >= foldDuration + 3650 && now - receivedAt >= 3550))) {
      land(true);
      return;
    }
    if (reduced.matches) {
      shape(1);
      if (step < 3) {
        const delay = [1160,2420,5700][step] - ms;
        timer = setTimeout(() => frame(performance.now()), Math.max(10,delay));
      }
      return;
    }
    const w = stage.clientWidth, height = stage.clientHeight;
    const size = Math.min(.93, w/550, height/321);
    fly(ms,now,w,height,size);
    raf = requestAnimationFrame(frame);
  }

  function begin() {
    cancelFrames();
    if (routeSignal.aborted) return;
    receivedAt = null;
    step = -1;
    pose = null;
    previousTime = 0;
    flightStart = false;
    trail = [];
    trails.forEach(t => t.removeAttribute("d"));
    fold.style.opacity = 0;
    craft.style.opacity = 1;
    actions.replaceChildren();
    scene.hidden = false;
    scene.inert = false;
    scene.classList.remove("airLanded");
    scene.dataset.state = "sending";
    caption.textContent = general ? "Contact message" : business ? "Business enquiry" : "Job application";
    setStep(0);
    detail.textContent = "Please keep this page open until we confirm delivery.";
    ref.textContent = "";
    // Reset only the paper folds when trying again.
    for (const effect of sheet.getAnimations({subtree:true})) effect.currentTime = 0;
    panel.classList.add("showFlight");
    title.focus({preventScroll:true});
    editor.inert = true;
    const top = panel.getBoundingClientRect().top;
    const header = document.querySelector("header")?.getBoundingClientRect().bottom || 0;
    // Leave the page still whenever both the status and the flight are in view.
    if (top + caption.offsetTop < header || top + stage.offsetTop + stage.clientHeight * .7 > innerHeight)
      panel.scrollIntoView({block:"start", behavior:reduced.matches ? "instant" : "smooth"});
    start = performance.now();
    frame(start);
  }

  function finish(success, id, message) {
    if (routeSignal.aborted || scene.hidden) return;
    ref.textContent = "Reference ID: " + id;
    if (success) {
      receivedAt = performance.now();
      scene.dataset.state = "confirmed";
      caption.textContent = general ? "Message received" : business ? "Enquiry received" : "Application submitted";
      title.textContent = business ? "Thank you for getting in touch!" : "Thank you for applying!";
      detail.textContent = business ? "Our team will review your " + (general ? "message" : "enquiry") + " and contact you using the details you supplied." : "Our recruitment team will review your application and reach out if your profile matches our requirements.";
      if (reduced.matches) land(true);
    } else {
      scene.dataset.state = "failed";
      caption.textContent = general ? "Contact message" : business ? "Business enquiry" : "Job application";
      title.textContent = general ? "Message not confirmed" : business ? "Enquiry not confirmed" : "Application not confirmed";
      detail.textContent = message;
      const button = (label, fn) => h("button", {type:"button", onClick:fn},label);
      actions.append(button("Retry", retry), button(general ? "Review message" : business ? "Review enquiry" : "Review application", close));
      land(false);
    }
  }

  reduced.addEventListener("change", () => {
    if (scene.hidden || scene.inert || scene.classList.contains("airLanded")) return;
    cancelFrames();
    trail = [];
    flightStart = false;
    frame(performance.now());
  }, {signal:routeSignal});
  routeSignal.addEventListener("abort", cancelFrames, {once:true});
  return {begin, finish, close, confirmed: () => receivedAt !== null};
}
