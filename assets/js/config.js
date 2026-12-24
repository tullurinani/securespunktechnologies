// Before launch, replace this personal test URL with the official company web app deployment URL.
const SITE_CONFIG={origin:"https://securespunktechnologies.com"};
const CAREERS_CONFIG = {
  enabled:true,timeoutSeconds:60,maxMB:5,formats:"pdf,doc,docx",success:"",error:"",
  scriptURL: "https://script.google.com/macros/s/AKfycbx3Y6bT3e4gt3O_bY-Tbky49F46FqZ27XjvigcjRpu4GbIN11qqeYKOC6wXkzNJoRmz7g/exec"
};

// Business enquiries only. Replace with the company's Business /exec URL before launch.
const BUSINESS_CONFIG = {
  enabled:true,timeoutSeconds:45,success:"",error:"",
  scriptURL: "https://script.google.com/macros/s/AKfycbxGaWF17VUM3vVM_mrm_GZFAnb9Rql0vd-EGbfBxCiPgAE8AyAdL4VzLsXmBpHsMMui/exec"
};

// Public widget key for localhost. Replace with the approved production widget key before deploying.
const TURNSTILE_CONFIG = {siteKey:"0x4AAAAAAG-HjhBTMa9o1FJ7"};
