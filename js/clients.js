function hiddenRoute(path){
 if(!path||!path.startsWith('/'))return false;
 const slug=path.split(/[?#]/)[0].replace(/\/$/,'');
 return !!slug&&!records.some(r=>routes[r.kind]&&r.visible&&url(r)===slug);
}
function clientsView(f){
  const clients=group("Client");
  const orbit=h("div",{className:"clientOrbit","aria-hidden":"true"},
    [0,1,2,3,4].map(i=>h("i",{style:{inset:(i*8)+"%",transform:"rotate("+(i*79)+"deg)"}})),
    h(Fingerprint,{size:86}));
  return h("div",{className:"wrap clientsHub"},
    h("section",{className:"clientBanner"},
      h("div",null,h("small",null,"Securespunk Technologies"),h("h1",null,f.title),p(f.body)),orbit),
    clients.length>0 && h("section",{className:"clientWall","aria-label":f.title},
      clients.map(({fields:c})=>{
        const name=c.title.trim();
        const mark=c.image?h("img",{src:c.image,alt:name,width:340,height:124}):
          h("span",{className:"clientName", "data-key":name.toLowerCase()},name==="eBay"?
            [...name].map((letter,i)=>h("span",{style:{color:["#d92736","#1466bd","#ce8800","#649b19"][i]}},letter)):name);
        return h("article",{className:c.featured?"isFeatured":""},c.featured&&h("span",{className:"featureLabel"},"Featured"),
          h("h2",null,c.website?h("a",{href:c.website,target:"_blank",rel:"noopener noreferrer","aria-label":name+" website (new tab)"},mark,h(ArrowUpRight,{size:19})):mark),
          c.image&&h("strong",null,name),c.relationship&&h("div",{className:"sector"},c.relationship),p(c.body))
      })),
    h("section",{className:"clientTalk"},h("div",null,h("small",null,"Work with us"),h("h2",null,"Planning an identity project?")),
      cta("Talk to our team",hiddenRoute("/sales")?"mailto:"+brand.salesEmail:"/sales")),
    additional({slug:"clients",fields:f}));
}
