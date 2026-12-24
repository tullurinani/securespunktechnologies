// Business-first views. The existing hash routes and form contracts stay intact.
function enquiryLink(topic) {
  return "/sales" + (topic ? "?topic=" + encodeURIComponent(topic) : "") + "#enquiry";
}
function offerIcon(icon) {
  return h("div", {className:"offerIcon", "aria-hidden":"true"}, h(icon,{size:27}));
}
function offerCards(items) {
  return h("div",{className:"offerGrid"},items.filter(x=>!hiddenRoute(x[3])).map(([icon,title,body,href,label]) =>
    h("article",{className:"offerCard"},offerIcon(icon),h("h3",null,title),p(body),
      href && h("a",{className:"offerLink",href},label || "Explore service",h(ArrowRight,{size:18})))));
}
function refreshSection(title, body, subtitle) {
  return h("section",{className:"refreshSection"},h("div",{className:"refreshHeading"},
    h("h2",null,title),subtitle && p(subtitle)),body);
}
function refreshHero(title,body,actions,visual,eyebrow) {
  return h("section",{className:"hero refreshHero"},h("div",{className:"wrap refreshHeroGrid"},
    h("div",null,eyebrow && h("small",null,eyebrow),h("h1",null,title),p(body),
      actions && h("div",{className:"actions"},actions)), visual));
}
function staffingVisual() {
  return h("div",{className:"staffVisual","aria-hidden":"true"},
    h("div",{className:"staffHub"},h(Users,{size:40}),h("strong",null,"Your delivery team")),
    h("div",{className:"staffNodes"},
      [[ShieldCheck,"Identity governance"],[KeyRound,"Access security"],[Code,"Engineering"]].map(([icon,label]) =>
        h("div",null,h(icon,{size:25}),h("span",null,label)))),
    h("div",{className:"staffFoot"},h(Workflow,{size:19}),"Skills aligned to your project"));
}
function fixedOffers() {
  return [
    [Users,"Staff augmentation","Add IAM consultants, developers and support specialists to your existing delivery team.","/services/workforce-solutions","Find the right talent"],
    [ShieldCheck,"Identity security consulting","Define an IAM roadmap, design governance processes and align access controls with business needs.","/services/iam-consulting"],
    [Workflow,"IAM implementation & integration","Onboard applications, automate identity lifecycles and implement access governance and provisioning.","/services/iam-implementation"],
    [Server,"IAM managed support","Maintain connectors, troubleshoot access issues and help your identity environment evolve.","/services/iam-support"],
    [Layers,"Corporate training","Build practical platform skills through tailored learning, exercises and team enablement.","/services/corporate-training"],
    [Code,"Application development","Design and deliver custom web, enterprise and integration solutions.","/services/software-development"]
  ];
}
function serviceOffers() {
  const cards=fixedOffers().filter(c=>!hiddenRoute(c[3]));
  for(const item of services)if(item.custom&&!cards.some(c=>c[3]===url(item)))cards.push([ShieldCheck,item.fields.title,item.fields.body,url(item),'Explore service']);
  for(const card of cards){
    const record=services.find(r=>url(r)===card[3]);
    if(record){card[1]=record.fields.menuTitle||card[1];card[2]=record.fields.menuDescription||card[2]}
  }
  return cards;
}
function serviceLanding(item) {
  return frag(refreshHero("Expert people. Secure technology.", item.fields.body,
    [cta("Request IAM professionals",enquiryLink("IAM Staffing and Resource Augmentation")),cta("Explore services","#offerings",true)],
    staffingVisual(),"What we offer"),
    h("div",{className:"wrap refreshContent"},
      h("div",{id:"offerings"},refreshSection("Services that support your delivery",offerCards(serviceOffers()))),
      refreshSection("How we work with you",processCards([
        ["Understand","Discuss your requirements, existing stack and delivery goals."],
        ["Align","Agree the right skills, scope and engagement model."],
        ["Deliver","Integrate with your team and review progress throughout the engagement."]
      ])),refreshCTA("Let's discuss your requirements","Tell us about the skills or solution you need.")));
}
function processCards(items) {
  return h("ol",{className:"refreshProcess"},items.map(([title,body],i) =>
    h("li",null,h("span",{className:"stepDot"},String(i+1).padStart(2,"0")),h("h3",null,title),p(body))));
}
function refreshCTA(title,body,topic) {
  return h("section",{className:"refreshCTA"},h("div",null,h("h2",null,title),p(body)),
    cta("Start a business enquiry",enquiryLink(topic)));
}
function staffingDomains() {
  const entries = [
    ["Identity governance",ShieldCheck,"IGA specialists",["SailPoint IdentityIQ","SailPoint ISC","Saviynt","Access certifications","Lifecycle automation"],"Support application onboarding, access reviews, role design, provisioning and governance operations."],
    ["Access management",Fingerprint,"SSO & access engineers",["Okta","Microsoft Entra ID","PingFederate","Duo","Federation / MFA"],"Help integrate applications, implement single sign-on, configure MFA and manage workforce access."],
    ["Privileged access",KeyRound,"PAM & cloud identity",["CyberArk","AWS IAM","Least privilege","Privileged access workflows"],"Help strengthen privileged account governance, cloud access policies and access review processes."],
    ["Customer identity",UserRound,"CIAM specialists",["Auth0","Keycloak","Customer registration","Authentication flows"],"Support customer authentication, account flows and secure integration with applications."],
    ["Software engineering",Code,"Application engineers",["Java","Web applications","REST APIs","System integration"],"Build and maintain applications, integrations and tools that support business and identity processes."]
  ];
  const buttons = h("div",{className:"staffTabs",role:"group","aria-label":"Choose a skill area"});
  const detail = h("article",{className:"staffDetail","aria-live":"polite"});
  function select(i) {
    const [name,icon,title,tags,body]=entries[i];
    [...buttons.children].forEach((el,n)=>el.setAttribute("aria-pressed",String(i===n)));
    detail.replaceChildren(offerIcon(icon),h("div",null,h("h3",null,title),p(body),
      h("div",{className:"staffTags"},tags.map(t=>h("span",null,t))),
      h("a",{className:"offerLink",href:enquiryLink("IAM Staffing and Resource Augmentation")},"Discuss "+name+" talent",h(ArrowRight,{size:18}))));
  }
  entries.forEach(([name,icon],i)=>buttons.append(h("button",{type:"button",onClick:()=>select(i)},h(icon,{size:20}),name)));
  select(0);
  return h("div",{className:"staffExplorer"},buttons,detail);
}
function staffingPage(item) {
  return frag(refreshHero("Scale your team with IAM expertise.",item.fields.body,
    [cta("Request talent",enquiryLink("IAM Staffing and Resource Augmentation")),cta("Explore skill areas","#skills",true)],staffingVisual(),"Staff augmentation"),
    h("div",{className:"wrap refreshContent"},
      h("div",{id:"skills"},refreshSection("Find expertise across identity and technology",staffingDomains(),
        "Tell us your platform, experience level, team size and timeline. We can discuss a match based on availability.")),
      refreshSection("Flexible ways to engage",offerCards([
        [UserRound,"Individual specialists","Extend your team for a specific technical role or project requirement."],
        [Users,"Project teams","Discuss a coordinated group of engineers for an implementation or integration initiative."],
        [Server,"Ongoing support","Plan resources for operations, maintenance and changing business requirements."]
      ])),
      refreshSection("From requirement to onboarding",processCards([
        ["Share requirements","Identify target roles, platforms, experience, location and project duration."],
        ["Review profiles","Discuss relevant skills and assess candidate fit with your team."],
        ["Agree engagement","Confirm availability, scope and onboarding arrangements."],
        ["Collaborate","Set clear deliverables and stay connected during the engagement."]
      ])),refreshCTA("Need a specialist or an entire team?","Share your staffing requirements and we will discuss the next steps.","IAM Staffing and Resource Augmentation")));
}
function trainingPage(item) {
  return frag(refreshHero("Build practical IAM skills.",item.fields.body,
    [cta("Discuss corporate training",enquiryLink("Corporate Training")),cta("Explore technologies","/technologies",true)],
    staffingVisual(),"Corporate training"),h("div",{className:"wrap refreshContent"},
    refreshSection("Training tailored to your team",offerCards([
      [ShieldCheck,"Identity governance","Identity lifecycle, access requests, certifications and application onboarding."],
      [KeyRound,"Access and authentication","SSO, MFA, federation and access management fundamentals."],
      [Code,"Hands-on implementation","Platform configuration, integrations, troubleshooting and practical scenarios."]
    ])),refreshSection("Plan your learning programme",processCards([
      ["Identify","Share platform, team experience and learning objectives."],["Design","Discuss a syllabus, practical exercises and schedule."],["Enable","Review progress and practical outcomes."]
    ])),refreshCTA("Train your team for real IAM projects","Share target platforms and learning goals.","Corporate Training")));
}
function technologyLanding(item) {
  return frag(refreshHero("Explore the identity technology landscape.",item.fields.body,
    [cta("Explore platforms","#platforms"),cta("Discuss your IAM needs",enquiryLink("IAM Consulting"),true)],
    h("div",{className:"techHeroVisual"},domains().map(([name,items])=>h("div",null,
      offerIcon(platformIcon(name)),h("strong",null,name),h("span",null,items.length+" platforms")))),"Technologies"),
    h("div",{className:"wrap refreshContent"},h("div",{id:"platforms"},refreshSection("Find your platform",platformExplorer(),
      "Filter by identity domain and explore how each technology supports your organization.")),
    refreshCTA("Planning an IAM project?","Discuss platform selection, implementation or specialist staffing.","IAM Consulting")));
}
function careerIntroContent() {
  return frag(refreshHero("Build your future in identity security.","Develop practical IAM and engineering skills, learn through real challenges and grow with a team focused on secure enterprise technology.",
    [cta("Apply now","#apply"),cta("Explore career paths","#career-paths",true)],
    h("div",{className:"careerHeroVisual"},applicationArt(),h("div",{className:"careerRoles"},["Learn","Practice","Deliver"].map(t=>h("span",null,t)))),"Careers at Securespunk"),
    h("div",{className:"wrap refreshContent careerContent"},
      h("div",{id:"career-paths"},refreshSection("Find your path at Securespunk",offerCards([
        [ShieldCheck,"IAM & identity governance","Learn identity lifecycles, access governance, application onboarding and security operations."],
        [Code,"Software engineering","Develop integrations, applications and practical solutions for business needs."],
        [Users,"Consulting & delivery","Collaborate with technical teams, understand client requirements and build delivery skills."]
      ]))),
      refreshSection("Grow through meaningful work",offerCards([
        [Layers,"Continuous learning","Strengthen your knowledge of identity platforms and engineering fundamentals."],
        [Workflow,"Hands-on practice","Apply what you learn to realistic technical scenarios and problem solving."],
        [Users,"Team collaboration","Share knowledge, ask questions and learn from experienced colleagues."]
      ]))));
}
// Separate general contact from sales/business enquiries while using the existing delivery service.
function contactDetail(icon,title,value,href) {
  if (!value) return null;
  return h("div",{className:"bizDetail"},h("div",null,h(icon,{size:22})),
    h("div",null,h("b",null,title),href?h("a",{href},value):h("span",null,value)));
}
function contactWays(business) {
  const mail=business ? brand.salesEmail || brand.businessEmail || brand.email : brand.email;
  const phone=business ? brand.salesPhone || brand.phone : brand.phone;
  return h("div",{id:"office",className:"contactDetails"},
    contactDetail(letterIcon,business?"Business enquiries":"General enquiries",mail,mail?"mailto:"+mail:""),
    phone && contactDetail(Phone,"Phone",phone,phoneHref(phone)),
    !business && contactDetail(Users,"Careers",brand.careersEmail,brand.careersEmail?"mailto:"+brand.careersEmail:""),
    contactDetail(Building2,"Office",brand.location,brand.map));
}
function refreshedContact(item) {
  return frag(
    h("section",{className:"bizStage contactStage"},h("div",{className:"wrap bizGrid"},
      h("section",{className:"bizInfo"},h("small",null,"Contact us"),
        h("h1",null,"Talk to our ",h("span",{className:"contactAccent"},"experts.")),
        p(item.fields.body),contactWays(false),
        h("div",{className:"bizLinks"},
          brand.social && h("a",{href:brand.social},"LinkedIn",h(ArrowUpRight,{size:16})),
          h("a",{href:"/sales"},"Business enquiries",h(ArrowRight,{size:16})),
          h("a",{href:"/careers"},"Careers",h(ArrowRight,{size:16})))),
      businessForm("contact"))),
    h("div",{className:"wrap contentArea bizExtra"},additional(item)));
}
function refreshedSales(item) {
  return frag(
    h("section",{className:"bizStage contactStage salesStage"},h("div",{className:"wrap bizGrid"},
      h("section",{className:"bizInfo"},h("small",null,"Let's connect"),
        h("h1",null,"Let's start a ",h("span",{className:"contactAccent"},"conversation.")),
        p(item.fields.body),contactWays(true),
        h("div",{className:"bizLinks"},
          h("a",{href:"/services/workforce-solutions"},"Staff augmentation",h(ArrowRight,{size:16})),
          h("a",{href:"/contact-us"},"General contact",h(ArrowRight,{size:16})))),
      businessForm("business"))),
    h("div",{className:"wrap refreshContent salesServices"},
      refreshSection("How can we help?",offerCards(serviceOffers())),additional(item)));
}

function refreshedDetail(item) {
  const f=item.fields, tech=item.kind==="Technology";
  if(tech) {
    const icon=platformIcon(f.domain);
    const visual=h("div",{className:"platformFocus"},offerIcon(icon),h("h2",null,platformTitle(item)),
      h("span",null,f.domain),h("div",{className:"staffTags"},(f.capabilities||[]).map(c=>h("span",null,c))));
    return frag(refreshHero(f.title,f.body,[cta("Discuss this platform",enquiryLink(f.title)),cta("All technologies","/technologies",true)],visual,f.domain),
      h("div",{className:"wrap refreshContent"},
        refreshSection("Where this platform helps",h("div",{className:"contextPanel"},offerIcon(icon),p(f.problem))),
        refreshSection("From planning to delivery",offerCards([[ShieldCheck,"Implementation",f.implementation],[Workflow,"Integration",f.integration],[Users,"A practical use case",f.example]])),
        refreshSection("Common questions",faqItem(f.question,f.answer)),
        h("a",{className:"offerLink",href:f.source},"Platform documentation",h(ArrowUpRight,{size:17})),
        refreshCTA("Need specialists for "+platformTitle(item)+"?","Share the scope of your project and team requirements.",f.title),additional(item)));
  }
  const topic=item.slug==="software-development"?"Application Development":f.title;
  const offer=serviceOffers().find(row=>row[3]===url(item));
  const icon=offer?.[0]||ShieldCheck;
  const visual=h("div",{className:"platformFocus"},offerIcon(icon),h("h2",null,"Project delivery"),h("div",{className:"staffTags"},["Planning","Implementation","Support"].map(t=>h("span",null,t))));
  return frag(refreshHero(f.title,f.body,[cta("Discuss requirements",enquiryLink(topic)),cta("All services","/services",true)],visual,"Services"),
    h("div",{className:"wrap refreshContent"},
      refreshSection("How we approach your project",processCards((f.steps||[]).map((d,i)=>[["Discover","Design","Deliver","Review"][i]||"Next step",d]))),
      refreshSection("A practical scenario",h("div",{className:"contextPanel"},offerIcon(icon),p(f.example))),
      item.slug==="identity-access-management"&&refreshSection("Explore an identity lifecycle",h(IAM)),
      item.slug==="software-development"&&refreshSection("Related development services",offerCards([
        [Monitor,"Web development","Build accessible, responsive web experiences and business applications.","/services/web-development"],
        [Workflow,"System integration","Connect systems and automate business data flows.","/services/integration"]
      ])),
      refreshCTA("Let's plan your project","Tell us the scope, technologies and timeline you have in mind.",topic),additional(item)));
}

