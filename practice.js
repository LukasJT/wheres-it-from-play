const one = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
if(location.protocol==="file:") for(const a of all("a")) if(a.href.startsWith("file:") && a.href.endsWith("/")) a.href+="index.html";
const search=one("input");
if(search){
  const links=all(".grid a");
  search.oninput=()=>{
    for(const a of links)a.hidden=!a.textContent.toLowerCase().includes(search.value.trim().toLowerCase());
    one("#empty").hidden=links.some(a=>!a.hidden);
  };

  if(one("#surprise"))one("#surprise").href=links[Math.floor(Math.random()*links.length)].href+"#random";
  if(location.hash==="#random")location.replace(links[Math.floor(Math.random()*links.length)].href);
}
const cards=all("article");
if(cards.length){
  const promptNode=one("#prompt"), dialog=one("dialog");
  if(Math.random()<.5)one("#cards").append(cards[0]);
  for(const card of cards){
    card.querySelector(".zoom").onclick=()=>{
      dialog.querySelector("img").src=card.querySelector("img").src;
      dialog.showModal();
    };
    card.querySelector(".pick").onclick=()=>{
      const ok=card.dataset.code===promptNode.dataset.target;
      const correct=cards.find(c=>c.dataset.code===promptNode.dataset.target);
      promptNode.textContent=(ok?"Correct! ":"Look again. ")+correct.querySelector("h2").textContent+" is photo "+(correct===one("article")?"A":"B")+".";
      correct.classList.add("correct");
      for(const pick of all(".pick"))pick.hidden=true;
      for(const reveal of all("article [hidden]:not(.pick)"))reveal.hidden=false;
      one(".next a").focus({preventScroll:true});
      promptNode.scrollIntoView({block:"nearest"});
    };
  }
  all("article").forEach((card,i)=>{
    const letter=i?"B":"A";
    card.querySelector(".meta").prepend(letter+" · ");
    card.querySelector(".pick").textContent="Choose "+letter;
    card.querySelector(".zoom").setAttribute("aria-label","Enlarge photo "+letter);
  });
  dialog.onclick=()=>dialog.close();
  const script=document.createElement("script");
  script.src="../world.js";
  script.onload=()=>{
    const svg=one("svg");
    svg.innerHTML=world.map(c=>'<path d="'+c[7]+'"/>').join("");
    cards.forEach((card,i)=>{
      const [,n,,,,x,y,d]=world.find(c=>c[0]===card.dataset.code);
      svg.insertAdjacentHTML("beforeend",'<g fill="'+(i?"#b13519":"#0056ac")+'"><title>'+n+'</title><path d="'+d+'"/><circle cx="'+x+'" cy="'+y+'" r="6" stroke="white" stroke-width="2"/></g>');
    });
  };
  document.head.append(script);
}
