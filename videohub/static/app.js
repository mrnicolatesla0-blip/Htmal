const form=document.querySelector("#search-form"),input=document.querySelector("#search-input"),grid=document.querySelector("#grid"),status=document.querySelector("#status"),more=document.querySelector("#more");let query="",token=null,busy=false,toastTimer;
const $=s=>document.querySelector(s);
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

async function loadPublishedFeed(){
  const target=$("#published-grid"),empty=$("#published-empty");
  try{
    const response=await fetch("/api/feed");
    if(!response.ok)throw new Error("Could not load VideoHub Originals.");
    const data=await response.json();
    target.innerHTML="";
    (data.items||[]).forEach(v=>{
      const card=document.createElement("article");
      card.className="video-card";card.tabIndex=0;
      card.innerHTML=`<div class="thumb-wrap">${v.thumbnail?'<img loading="lazy" src="'+esc(v.thumbnail)+'" alt="">':'<div class="original-placeholder">▶</div>'}<span class="watch-overlay">▶</span><span class="source-badge">✦ VIDEOHUB ORIGINAL</span></div><div class="video-info"><h3>${esc(v.title)}</h3><p>${esc(v.channel)}</p></div>`;
      const play=()=>{
        $("#playing-title").textContent=v.title;$("#playing-channel").textContent=v.channel;
        $("#player").hidden=true;$("#player").src="";
        $("#local-player").hidden=false;$("#local-player").src=v.video_url;$("#local-player").play().catch(()=>{});
        $("#modal").classList.add("open");$("#modal").setAttribute("aria-hidden","false");document.body.classList.add("modal-open");
      };
      card.addEventListener("click",play);
      card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();play()}});
      target.append(card);
    });
    empty.hidden=(data.items||[]).length>0;
  }catch(error){empty.hidden=false;empty.innerHTML='<h3>Originals are temporarily unavailable.</h3><p>'+esc(error.message)+'</p>';}
}
loadPublishedFeed();
function notify(message){const t=$("#toast");t.textContent=message;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2600)}
function videoCard(v){const el=document.createElement("article");el.className="video-card";el.tabIndex=0;el.innerHTML=`<div class="thumb-wrap"><img loading="lazy" src="${esc(v.thumbnail||"")}" alt=""><span class="watch-overlay">▶</span><span class="source-badge">▶ YOUTUBE</span></div><div class="video-info"><h3>${esc(v.title)}</h3><p>${esc(v.channel)}</p></div>`;const play=()=>{$("#playing-title").textContent=v.title;$("#playing-channel").textContent=v.channel;$("#local-player").pause();$("#local-player").removeAttribute("src");$("#local-player").load();$("#local-player").hidden=true;$("#player").hidden=false;$("#player").src=v.embed_url+"?autoplay=1";$("#modal").classList.add("open");$("#modal").setAttribute("aria-hidden","false");document.body.classList.add("modal-open")};el.addEventListener("click",play);el.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();play()}});grid.append(el)}
async function search(reset=true){if(busy)return;if(reset){query=input.value.trim();if(query.length<2){notify("Type at least two characters to search.");return}token=null;grid.innerHTML="";$("#results-title").textContent="Results for “"+query+"”";$("#feed-subtitle").textContent="Fresh discoveries from YouTube.";status.hidden=false;status.innerHTML='<div class="loader"></div><p>Finding videos for you…</p>';$("#feed").scrollIntoView({behavior:"smooth",block:"start"})}busy=true;more.disabled=true;try{const p=new URLSearchParams({q:query});if(token)p.set("page_token",token);const r=await fetch("/api/search?"+p),d=await r.json();if(!r.ok)throw Error(d.detail||"Search is temporarily unavailable.");status.hidden=true;d.items.forEach(videoCard);token=d.next_page_token||null;more.hidden=!token;$("#feed-subtitle").textContent="Showing discoveries for “"+query+"”.";if(!d.items.length&&!grid.children.length){status.hidden=false;status.innerHTML="<h3>No videos found.</h3><p>Try a different search phrase.</p>"}}catch(e){status.hidden=false;status.innerHTML="<h3>We hit a small bump.</h3><p>"+esc(e.message)+"</p>"}finally{busy=false;more.disabled=false}}
form.addEventListener("submit",e=>{e.preventDefault();search()});more.addEventListener("click",()=>search(false));$("#search-focus").addEventListener("click",()=>input.focus());
$("#categories").addEventListener("click",e=>{const b=e.target.closest("button[data-query]");if(!b)return;document.querySelectorAll(".category").forEach(x=>x.classList.toggle("active",x===b));input.value=b.dataset.query;search()});
function closePlayer(){$("#modal").classList.remove("open");$("#modal").setAttribute("aria-hidden","true");$("#player").src="";$("#player").hidden=false;$("#local-player").pause();$("#local-player").removeAttribute("src");$("#local-player").load();$("#local-player").hidden=true;document.body.classList.remove("modal-open")}
$("#close").addEventListener("click",closePlayer);$(".shade").addEventListener("click",closePlayer);document.addEventListener("keydown",e=>{if(e.key==="Escape")closePlayer()});
document.querySelectorAll(".nav-link").forEach(a=>a.addEventListener("click",()=>{document.querySelectorAll(".nav-link").forEach(x=>x.classList.toggle("active",x===a))}));
