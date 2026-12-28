
const characters = window.CHARACTERS || [];
const stories = window.STORIES || {};

let saved = new Set(JSON.parse(localStorage.getItem("bongSaved") || "[]"));
let currentId = null;
let currentChapter = "background";
let readerSize = 15;
let currentMusicCharacterId = null;

let reviewStats = {};
let currentProfileReviews = [];
let bnlReviewReplies = [];
let bnlReviewImages = [];
let bnlPendingReviewImages = [];
const BNL_REVIEW_BUCKET = "bnl-review-images";
let myCurrentReview = null;
let notificationCounts = {};
let characterLinkOverrides = {};
let myNotificationSubscription = null;
let currentEventPrompt = "";
let activeEventCategory = "Tất cả";
let currentEventIndex = -1;
const playgroundData = window.CHARACTER_PLAYGROUND || {};
let reviewDraft = {
  love_rating: 5,
  realism_rating: 5,
  chemistry_rating: 5,
  story_rating: 5
};

let sb = null;
let backendReady = false;
let authSession = null;
let currentProfile = null;

const $ = id => document.getElementById(id);

/* =========================================================
   GENERAL HELPERS
   ========================================================= */

function escapeHTML(s=""){
  return String(s).replace(/[&<>"']/g, m => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#039;"
  }[m]));
}

function showToast(message){
  const t=$("toast");
  if(!t)return;
  t.textContent=message;
  t.classList.add("show");
  clearTimeout(window.__toastTimer);
  window.__toastTimer=setTimeout(()=>t.classList.remove("show"),2300);
}

function imgPath(c,file){
  return `assets/images/${c.folder}/${file}`;
}

function fallbackImage(img){
  img.style.display="none";
  const parent=img.parentElement;

  if(parent && !parent.querySelector(".missing-img")){
    const box=document.createElement("div");
    box.className="missing-img";
    box.style.cssText=
      "aspect-ratio:3/4;display:grid;place-items:center;background:linear-gradient(135deg,#dba1b1,#7f2945);color:rgba(255,255,255,.6);font-size:42px";
    box.textContent="♡";
    parent.appendChild(box);
  }
}

function findChar(id){
  return characters.find(c=>c.id===id);
}

function slugify(text){
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g,"")
    .toLowerCase()
    .replace(/đ/g,"d")
    .replace(/[^a-z0-9]+/g,"-")
    .replace(/^-+|-+$/g,"");
}

function characterShareKey(c){
  return String(c?.slug || slugify(c?.name || "") || c?.id || "").trim();
}

function sharedCharacterKeyFromUrl(){
  try{
    return new URL(window.location.href).searchParams.get("char") || "";
  }catch{
    return "";
  }
}

function findCharByShareKey(key){
  const target=String(key || "").trim().toLowerCase();
  if(!target)return null;

  return characters.find(c=>{
    const keys=[c.id,c.slug,characterShareKey(c),slugify(c.name || "")]
      .filter(Boolean)
      .map(x=>String(x).toLowerCase());
    return keys.includes(target);
  }) || null;
}

const BONG_PUBLIC_SITE_URL = "https://seramya68.github.io/bongnilao/";

function buildCharacterShareUrl(c){
  // Share links must be public HTTP(S) URLs. Never share file:///D:/... links.
  const configured=String(window.BONG_PUBLIC_SITE_URL || BONG_PUBLIC_SITE_URL).trim();
  let url;

  try{
    url=new URL(configured);
  }catch{
    url=new URL(BONG_PUBLIC_SITE_URL);
  }

  url.search="";
  url.hash="";
  url.searchParams.set("char",characterShareKey(c));
  return url.toString();
}

async function shareCharacter(id){
  const c=findChar(id);
  if(!c)return;

  const url=buildCharacterShareUrl(c);
  const quick=[cleanAge(c.age),shortJob(c.job)].filter(Boolean).join(" · ");
  const shareData={
    title:`Nhà của Bông — ${c.name}`,
    text:`${c.name}${quick ? ` · ${quick}` : ""} — đọc hồ sơ nhân vật tại Nhà của Bông ♡`,
    url
  };

  const canNativeShare =
    /^https?:$/.test(window.location.protocol) &&
    window.isSecureContext &&
    typeof navigator.share === "function";

  // Do not invoke the OS share sheet from file://. Some desktop browsers can
  // crash or reject the request. Local file testing falls back to copy/prompt.
  if(canNativeShare){
    try{
      await navigator.share(shareData);
      return;
    }catch(err){
      if(err?.name==="AbortError")return;
    }
  }

  if(window.isSecureContext && navigator.clipboard?.writeText){
    try{
      await navigator.clipboard.writeText(url);
      showToast("Đã copy link nhân vật ♡");
      return;
    }catch{}
  }

  window.prompt("Copy link nhân vật này nha:",url);
}

function tryOpenSharedCharacter(){
  const key=sharedCharacterKeyFromUrl();
  if(!key)return false;

  const c=findCharByShareKey(key);
  if(!c)return false;

  $("welcomeOverlay")?.classList.add("hidden");
  if(currentId!==c.id || !$("profileOverlay")?.classList.contains("show")){
    setTimeout(()=>openProfile(c.id),80);
  }
  return true;
}

function setAuthMessage(id,text,type=""){
  const el=$(id);
  if(!el)return;
  el.textContent=text;
  el.className="auth-message"+(type?` ${type}`:"");
}

/* =========================================================
   LOCAL FAVORITES
   Favorites stay local for now.
   ========================================================= */

function saveFavorites(){
  localStorage.setItem("bongSaved",JSON.stringify([...saved]));
  if($("savedCount")) $("savedCount").textContent=saved.size;
}

function toggleFavorite(id){
  saved.has(id) ? saved.delete(id) : saved.add(id);
  saveFavorites();
  renderAll();

  if(currentId===id){
    updateProfileFavorite();
  }
}

function updateProfileFavorite(){
  const btn=$("profileFav");
  if(!btn)return;
  const isSaved=saved.has(currentId);
  btn.textContent=isSaved ? "♥" : "♡";
  btn.title=isSaved ? "Bỏ lưu nhân vật" : "Lưu nhân vật";
  btn.classList.toggle("saved",isSaved);
}

function toggleCurrentFavorite(){
  if(currentId)toggleFavorite(currentId);
}

/* =========================================================
   CHARACTER CARDS
   ========================================================= */

function tagHTML(tags=[]){
  return `
    <div class="tag-list">
      ${tags.map(t=>`<span class="char-tag">${escapeHTML(t)}</span>`).join("")}
    </div>
  `;
}

function normalizedCategory(category){
  return ["Nhà Nội", "Nhà nội", "Chồng Việt Nam"].includes(category) ? "Chồng Việt Nam" :
    ["Nhà Ngoại", "Nhà ngoại", "Chồng Tây"].includes(category) ? "Chồng Tây" : category;
}

function displayCategoryLabel(category){
  category=normalizedCategory(category);
  if(category==="Chồng Tây")return "Nhà ngoại";
  if(category==="Chồng Việt Nam")return "Nhà nội";
  return category || "";
}

function displayCategoryNote(category){
  if(category==="Chồng Tây")return "trai Tây";
  if(category==="Chồng Việt Nam")return "trai Việt";
  return "";
}

function resolvePlaygroundKey(c){
  if(!c)return "";

  const candidates=[
    c.id,
    c.slug,
    slugify(c.name || "")
  ].filter(Boolean);

  const aliases={
    "milan-nguyen-van-dijk":"milan",
    "milan-nguyen-van-dijk-":"milan",
    "james-jamie-whitmore":"jamie",
    "jamie-whitmore":"jamie",
    "noah-minh-nguyen":"noah",
    "nguyen-minh-khai":"minhkhai",
    "le-hai-phong":"haiphong"
  };

  for(const raw of candidates){
    const key=String(raw);
    if(playgroundData[key])return key;
    if(playgroundData[aliases[key]])return aliases[key];
  }

  return "";
}

function getPlayground(c){
  const key=resolvePlaygroundKey(c);
  return key ? playgroundData[key] : null;
}

function shortJob(job=""){
  return String(job || "").split("·")[0].trim();
}

function cleanAge(age=""){
  const value=String(age || "").trim();
  if(!value)return "";
  return /tuổi/i.test(value) ? value : `${value} tuổi`;
}

function cardTagline(c){
  const data=getPlayground(c);
  return data?.cardHook || data?.tagline || c.quote || "Mở hồ sơ để xem plot và bắt đầu chơi.";
}

function metaHTML(c,profile=false){
  return `
    <div class="${profile ? "profile-meta" : "character-meta"}">
      <div class="meta-row">
        <span class="meta-label">Tuổi</span>
        <span class="meta-value">${escapeHTML(c.age || "")}</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">Nghề nghiệp</span>
        <span class="meta-value">${escapeHTML(c.job || "")}</span>
      </div>
      <div class="meta-row">
        <span class="meta-label">Nơi ở</span>
        <span class="meta-value">${escapeHTML(c.location || "")}</span>
      </div>
    </div>
  `;
}


function cardRatingHTML(characterKey){
  const stat=reviewStats[characterKey];

  if(!stat || !stat.count){
    return `
      <div class="card-rating-line">
        <span class="card-rating-heart">♡</span>
        <span class="card-rating-muted">Chưa có đánh giá</span>
      </div>
    `;
  }

  return `
    <div class="card-rating-line">
      <span class="card-rating-heart">♥</span>
      <strong>${stat.avg.toFixed(1)}</strong>
      <span>/5 · ${stat.count} đánh giá</span>
    </div>
  `;
}


function cardWaitingHTML(c){
  if(c.ggai)return "";
  const count=Number(notificationCounts[c.id] || 0);
  return `
    <div class="card-waiting-line">
      <span>🔔</span>
      ${count ? `<span><strong>${count}</strong> người đang chờ link</span>` : `<span>Đang chờ link GGAI</span>`}
    </div>
  `;
}

// POV labels: Cian/Felix support BG and BL; other characters use BG/FemPOV.
function characterPovLabel(c){
  const identity=[c?.id,c?.slug,c?.name].filter(Boolean).join(" ");
  return /\b(cian|felix)\b/i.test(identity)
    ? {text:"AnyPOV · BG/BL",type:"any"}
    : {text:"BG · FemPOV",type:"fem"};
}

function characterPovHTML(c){
  const pov=characterPovLabel(c);
  return `<span class="bong-pov-tag bong-pov-${pov.type}">${escapeHTML(pov.text)}</span>`;
}

// Garden card status: derive unlocked keys from the existing authenticated RPC.
// Never infer unlock ownership from a browser cache or from link availability.
let bnlUnlockedKeys=new Set();
let bnlUnlockOwner=null;
let bnlUnlockLoaded=false;
let bnlUnlockLoadSeq=0;
function bnlCardUnlockState(c){
  if(!c.ggai)return {text:"🔔 Chờ link",kind:"waiting"};
  if(!authSession?.user?.id)return {text:"🔒 Đăng nhập để mở",kind:"guest"};
  if(!bnlUnlockLoaded||bnlUnlockOwner!==authSession.user.id)return {text:"🌸 Có link chơi",kind:"pending"};
  return bnlUnlockedKeys.has(String(c.id))
    ? {text:"♡ Đã mở",kind:"unlocked"}
    : {text:bnlVipUnlimited?"🌸 VIP mở miễn phí":"🌸 Mở bằng 1 hoa",kind:"locked"};
}
function bnlCardStatusHTML(c){
  const state=bnlCardUnlockState(c);
  return `<span class="bnl-card-unlock bnl-card-unlock--${state.kind}">${state.text}</span>`;
}
function bnlUpdateProfilePlayButton(){
  const btn=document.getElementById("ggaiBtn");
  const c=findChar(currentId);
  if(!btn||!c)return;
  const state=bnlCardUnlockState(c);
  btn.textContent=!c.ggai?"🔔 Báo tui khi có link":state.kind==="unlocked"?"♡ Chơi tiếp ↗":state.kind==="locked"?(bnlVipUnlimited?"🌸 VIP · Chơi miễn phí ↗":"🌸 Mở bằng 1 hoa ↗"):state.kind==="guest"?"🔒 Đăng nhập để chơi":"Chơi ngay ↗";
}
async function bnlRefreshUnlockedCharacters(){
  const owner=authSession?.user?.id||null;
  const seq=++bnlUnlockLoadSeq;
  bnlUnlockedKeys=new Set();
  bnlUnlockOwner=owner;
  bnlUnlockLoaded=false;
  renderAll();bnlUpdateProfilePlayButton();
  if(!owner||!sb)return;
  const {data,error}=await sb.rpc("bnl_unlock_history");
  if(seq!==bnlUnlockLoadSeq||owner!==authSession?.user?.id)return;
  if(error){console.warn("Could not load unlocked character labels",error);return;}
  bnlUnlockedKeys=new Set((Array.isArray(data)?data:[])
    .filter(item=>item?.type==="unlock"&&item.character_key)
    .map(item=>String(item.character_key)));
  bnlUnlockLoaded=true;
  renderAll();bnlUpdateProfilePlayButton();
}

function cardHTML(c){
  const age=cleanAge(c.age);
  const job=c.cardJob || shortJob(c.job);
  const quick=[age,job].filter(Boolean).join(" · ");
  const location=c.location || "";

  return `
    <article class="card card-v12">
      <div class="card-photo-wrap card-photo-wrap-v12" onclick="openProfile('${c.id}')">
        <img
          class="card-photo card-photo-v12"
          loading="lazy" decoding="async"
          src="${imgPath(c,"profile.jpg")}"
          alt="${escapeHTML(c.name)}"
          onerror="fallbackImage(this)"
        >

        <span class="category-badge category-badge-v12">${escapeHTML(displayCategoryLabel(c.category))}</span>

        <button
          class="fav-btn fav-btn-v12 ${saved.has(c.id) ? "saved" : ""}"
          onclick="event.stopPropagation();toggleFavorite('${c.id}')"
          aria-label="Lưu ${escapeHTML(c.name)}"
        >${saved.has(c.id) ? "♥" : "♡"}</button>

        <div class="card-photo-gradient-v12"></div>
        <div class="card-photo-name-v12">
          <h3>${escapeHTML(c.name)}</h3>
          <div>${escapeHTML(quick)}</div>
        </div>
      </div>

      <div class="card-body card-body-v12">
        ${location ? `<div class="card-location-v12">⌖ ${escapeHTML(location)}</div>` : ""}
        <div class="bong-pov-card">${characterPovHTML(c)}</div>
        <p class="card-hook-v12">${escapeHTML(cardTagline(c))}</p>

        <div class="card-status-row-v12">
          ${cardRatingHTML(c.id)}
          ${bnlCardStatusHTML(c)}
        </div>
        ${cardWaitingHTML(c)}

        <div class="card-actions card-actions-v12">
          <button class="profile-btn" onclick="openProfile('${c.id}')">Xem hồ sơ</button>
          <button class="story-btn card-icon-btn-v14" onclick="openReader('${c.id}','background')" aria-label="Đọc truyện" title="Đọc truyện">📖</button>
          <button class="share-btn-v14 card-icon-btn-v14" onclick="shareCharacter('${c.id}')" aria-label="Chia sẻ ${escapeHTML(c.name)}" title="Chia sẻ nhân vật">↗</button>
        </div>
      </div>
    </article>
  `;
}

function renderAll(){
  const q=$("searchInput")?.value.trim().toLowerCase() || "";

  [
    ["Chồng Tây","westernGrid","westernCount"],
    ["Chồng Việt Nam","vietnamGrid","vietnamCount"]
  ].forEach(([category,gridId,countId])=>{
    let list=characters.filter(c=>normalizedCategory(c.category)===category);

    if(q){
      list=list.filter(c=>
        [
          c.name,c.age,c.job,c.location,c.quote,
          ...(c.tags || [])
        ].join(" ").toLowerCase().includes(q)
      );
    }

    $(gridId).innerHTML=list.length
      ? list.map(cardHTML).join("")
      : `<div class="empty">Không thấy ai khớp từ khóa này =)))</div>`;

    $(countId).textContent=list.length;
  });

  if($("savedCount")) $("savedCount").textContent=saved.size;
}

function showSaved(){
  const ids=[...saved];

  if(!ids.length){
    showToast("Chưa lưu chồng nào hết á =)))");
    return;
  }

  if($("searchInput")) $("searchInput").value="";

  const west=characters.filter(c=>ids.includes(c.id)&&normalizedCategory(c.category)==="Chồng Tây");
  const viet=characters.filter(c=>ids.includes(c.id)&&normalizedCategory(c.category)==="Chồng Việt Nam");

  $("westernGrid").innerHTML=west.length
    ? west.map(cardHTML).join("")
    : `<div class="empty">Chưa lưu Chồng Tây nào.</div>`;

  $("vietnamGrid").innerHTML=viet.length
    ? viet.map(cardHTML).join("")
    : `<div class="empty">Chưa lưu Chồng Việt Nam nào.</div>`;

  $("westernCount").textContent=west.length;
  $("vietnamCount").textContent=viet.length;

  $("library").scrollIntoView({behavior:"smooth"});
}

/* =========================================================
   PROFILE + GALLERY
   ========================================================= */

function trackBongCharacter(eventName,c){
  if(typeof window.gtag!=="function" || !c)return;
  try{window.gtag("event",eventName,{character_name:c.name,character_key:characterShareKey(c),page_location:location.origin+location.pathname});}catch{}
}

function openProfile(id){
  const c=findChar(id);
  if(!c)return;
  trackBongCharacter("character_view",c);

  currentId=id;
  activeEventCategory="Tất cả";
  currentEventIndex=-1;
  currentEventPrompt="";

  $("profileName").textContent=c.name;
  $("profileSub").textContent=displayCategoryLabel(c.category);

  const quick=[cleanAge(c.age),shortJob(c.job)].filter(Boolean).join(" · ");
  $("profileQuickline").textContent=quick;
  if($("profilePovBadge")) $("profilePovBadge").innerHTML=characterPovHTML(c);
  $("profileQuote").textContent=c.quote || cardTagline(c);
  $("profileMeta").innerHTML=metaHTML(c,true)+tagHTML(c.tags || []);

  $("profileMain").src=imgPath(c,"profile.jpg");
  $("profileMain").style.display="block";

  // Dùng đúng tên ảnh của từng nhân vật; hỗ trợ cả .jpg, .png, .webp.
  const galleryFiles = Array.isArray(c.galleryFiles) && c.galleryFiles.length
    ? c.galleryFiles.slice(0, 20)
    : Array.from({length:Math.max(0,Math.min(20,Number(c.galleryCount || 4)))},(_,i)=>`${i+1}.jpg`);
  $("galleryGrid").innerHTML=galleryFiles.map((file,index)=>`
    <img
      class="gallery-img"
      src="${imgPath(c,encodeURIComponent(String(file)))}"
      alt="${escapeHTML(c.name)} ${index+1}"
      loading="lazy"
      onclick="openLightbox(this.src)"
      onerror="this.style.display='none'"
    >
  `).join("");

  const ggai=$("ggaiBtn");
  if(c.ggai){
    ggai.textContent="Chơi ngay ↗";
    ggai.classList.remove("disabled");
  }else{
    ggai.textContent="🔔 Báo tui khi có link";
    ggai.classList.remove("disabled");
  }

  bnlUpdateProfilePlayButton();
  refreshBnlUnlockStatus();
  renderCharacterPlayground(c);
  switchProfileTab("overview");
  updateProfileFavorite();
  $("profileOverlay").classList.add("show");
  playCharacterMusic(id);
  loadCharacterReviews(id);
}

/* =========================================================
   V12 — CHARACTER PLAYGROUND
   ========================================================= */

function switchProfileTab(tab,button=null){
  const tabs=["overview","story","npcs","play","reviews"];

  tabs.forEach(name=>{
    const panel=$("profileTab"+name[0].toUpperCase()+name.slice(1));
    panel?.classList.toggle("hidden",name!==tab);
  });

  document.querySelectorAll("[data-profile-tab]").forEach(btn=>{
    btn.classList.toggle("active",btn.dataset.profileTab===tab);
  });

  if(button)button.classList.add("active");
}

function renderCharacterPlayground(c){
  const data=getPlayground(c);

  const role=data?.playerRole || {
    title:"Vai của bạn trong câu chuyện",
    text:"Char này chưa có bản tóm tắt vai người chơi. Đọc Background Story để lấy đúng context trước khi bắt đầu nha."
  };

  $("profilePlayerRoleTitle").textContent=role.title;
  $("profilePlayerRoleText").textContent=role.text;

  const npcList=$("profileNpcList");
  const npcs=data?.npcs || [];

  npcList.innerHTML=npcs.length
    ? npcs.map((npc,index)=>`
        <article class="npc-card-v12">
          <div class="npc-avatar-v12">${escapeHTML((npc.name || "?").trim().charAt(0).toUpperCase())}</div>
          <div class="npc-copy-v12">
            <div class="npc-number-v12">NPC ${String(index+1).padStart(2,"0")}</div>
            <h4>${escapeHTML(npc.name)}</h4>
            <strong>${escapeHTML(npc.role || "")}</strong>
            <p>${escapeHTML(npc.note || "")}</p>
            ${npc.cue ? `<small>↳ ${escapeHTML(npc.cue)}</small>` : ""}
          </div>
        </article>
      `).join("")
    : `<div class="npc-empty-v12">Char này chưa có NPC guide. Bông sẽ bổ sung sau ♡</div>`;

  renderEventFilters(c);
  renderEventList(c);

  const events=data?.events || [];
  if($("profileEventCount")){
    $("profileEventCount").textContent=events.length ? `${events.length} event riêng · chọn mood hoặc bốc ngẫu nhiên` : "Chưa có event riêng";
  }
  if(events.length){
    selectCharacterEvent(0);
  }else{
    clearEventSpotlight(c);
  }
}

function renderEventFilters(c){
  const data=getPlayground(c);
  const events=data?.events || [];
  const categories=["Tất cả",...new Set(events.map(x=>x.category).filter(Boolean))];

  $("profileEventFilters").innerHTML=categories.map(category=>`
    <button
      class="event-filter-btn-v12 ${category===activeEventCategory ? "active" : ""}"
      onclick="setEventCategory('${escapeHTML(category).replace(/'/g,"&#039;")}')"
    >${escapeHTML(category)}</button>
  `).join("");
}

function setEventCategory(category){
  activeEventCategory=category;
  const c=findChar(currentId);
  if(!c)return;
  renderEventFilters(c);
  renderEventList(c);
}

function filteredCharacterEvents(c){
  const events=getPlayground(c)?.events || [];
  return events
    .map((event,index)=>({...event,__index:index}))
    .filter(event=>activeEventCategory==="Tất cả" || event.category===activeEventCategory);
}

function renderEventList(c){
  const list=filteredCharacterEvents(c);
  const box=$("profileEventList");

  if(!list.length){
    box.innerHTML=`<div class="event-empty-v12">Chưa có event trong nhóm này.</div>`;
    return;
  }

  box.innerHTML=list.map(event=>`
    <button class="event-mini-card-v12 ${event.__index===currentEventIndex ? "active" : ""}" onclick="selectCharacterEvent(${event.__index})">
      <span>${escapeHTML(event.category || "Event")}</span>
      <strong>${escapeHTML(event.title)}</strong>
      <small>${escapeHTML(event.teaser || event.description || "")}</small>
    </button>
  `).join("");
}

function selectCharacterEvent(index){
  const c=findChar(currentId);
  const events=getPlayground(c)?.events || [];
  const event=events[index];
  if(!event)return;

  currentEventIndex=index;
  currentEventPrompt=event.prompt || "";

  $("profileEventCategory").textContent=event.category || "Event";
  $("profileEventTitle").textContent=event.title || "Event";
  $("profileEventDescription").textContent=event.description || "";
  $("profileEventPrompt").textContent=currentEventPrompt || "—";

  renderEventList(c);
}

function shuffleCharacterEvent(){
  const c=findChar(currentId);
  if(!c)return;

  const list=filteredCharacterEvents(c);
  if(!list.length){
    showToast("Nhóm này chưa có event nha.");
    return;
  }

  let pool=list;
  if(pool.length>1 && currentEventIndex>=0){
    pool=pool.filter(x=>x.__index!==currentEventIndex);
  }

  const pick=pool[Math.floor(Math.random()*pool.length)];
  selectCharacterEvent(pick.__index);
  showToast(`🎲 ${pick.title}`);
}

async function copyCurrentEventPrompt(){
  if(!currentEventPrompt){
    showToast("Chọn một event trước nha ♡");
    return false;
  }

  try{
    await navigator.clipboard.writeText(currentEventPrompt);
    showToast("Đã copy tin nhắn mở màn ♡");
    return true;
  }catch{
    const area=document.createElement("textarea");
    area.value=currentEventPrompt;
    area.style.position="fixed";
    area.style.opacity="0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    showToast("Đã copy tin nhắn mở màn ♡");
    return true;
  }
}

async function copyAndOpenCurrentEvent(){
  const copied=await copyCurrentEventPrompt();
  if(!copied)return;
  setTimeout(()=>handleGgaiAction(),180);
}

function clearEventSpotlight(c){
  currentEventPrompt="";
  currentEventIndex=-1;
  $("profileEventCategory").textContent="Event";
  $("profileEventTitle").textContent="Chưa có event riêng";
  $("profileEventDescription").textContent=`Bông chưa viết event riêng cho ${c?.name || "char này"}.`;
  $("profileEventPrompt").textContent="—";
}

/* =========================================================
   STORY RENDERING
   ========================================================= */

function cleanRaw(raw){
  return String(raw || "")
    .replace(/\r\n/g,"\n")
    .replace(/&#xA0;|&#x20;/gi," ")
    .replace(/\\&/g,"&")
    .replace(/\\(?=\n)/g,"")
    .replace(/\n[ \t]*\\[ \t]*\n/g,"\n\n")
    .replace(/\n{3,}/g,"\n\n")
    .trim();
}

function normalizedLine(line){
  return line
    .normalize("NFKC")
    .replace(/[#*_\\[\]()":]/g,"")
    .trim()
    .toUpperCase();
}

function splitStory(raw){
  const text=cleanRaw(raw);
  const lines=text.split("\n");

  let bg=-1;
  let opening=-1;

  lines.forEach((line,i)=>{
    const n=normalizedLine(line);

    if(
      bg<0 &&
      (n.includes("BACKGROUND STORY") || n.includes("BG STORY"))
    ){
      bg=i;
    }

    if(opening<0 && n.includes("OPENING SCENE")){
      opening=i;
    }
  });

  const bgStart=bg>=0 ? bg+1 : 0;
  const bgEnd=opening>=0 ? opening : lines.length;
  const opStart=opening>=0 ? opening+1 : lines.length;

  return {
    background:lines.slice(bgStart,bgEnd).join("\n").trim(),
    opening:lines.slice(opStart).join("\n").trim()
  };
}

function inlineMD(s){
  let out=escapeHTML(s);

  out=out.replace(/\\([*_#\[\]])/g,"$1");
  out=out.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener">$1</a>'
  );
  out=out.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>");
  out=out.replace(/__([^_]+)__/g,"<strong>$1</strong>");
  out=out.replace(/\*([^*\n]+)\*/g,"<em>$1</em>");
  out=out.replace(/_([^_\n]+)_/g,"<em>$1</em>");

  return out;
}

function renderStory(text){
  const cleaned=cleanRaw(text);
  if(!cleaned)return "";

  const lines=cleaned.split("\n");
  const html=[];

  for(const rawLine of lines){
    const line=rawLine.trim();

    if(!line){
      html.push(`<div class="story-spacer"></div>`);
      continue;
    }

    if(/^[-—]{3,}$/.test(line)){
      html.push("<hr>");
      continue;
    }

    if(/^###\s+/.test(line)){
      html.push(`<h3>${inlineMD(line.replace(/^###\s+/,""))}</h3>`);
      continue;
    }

    if(/^##\s+/.test(line)){
      html.push(`<h2>${inlineMD(line.replace(/^##\s+/,""))}</h2>`);
      continue;
    }

    if(/^#\s+/.test(line)){
      html.push(`<h1>${inlineMD(line.replace(/^#\s+/,""))}</h1>`);
      continue;
    }

    if(/^>\s+/.test(line)){
      html.push(`<blockquote>${inlineMD(line.replace(/^>\s+/,""))}</blockquote>`);
      continue;
    }

    html.push(`<p>${inlineMD(line)}</p>`);
  }

  return html.join("");
}

function openReader(id,chapter="background"){
  const c=findChar(id);
  if(!c)return;
  trackBongCharacter("story_open",c);

  currentId=id;
  currentChapter=chapter;

  $("profileOverlay").classList.remove("show");
  $("readerOverlay").classList.add("show");

  setChapter(chapter);
  playCharacterMusic(id);
}

function setChapter(chapter){
  const c=findChar(currentId);
  if(!c)return;

  const parts=splitStory(stories[currentId] || "");
  currentChapter=chapter;

  $("bgBtn").classList.toggle("active",chapter==="background");
  $("openingBtn").classList.toggle("active",chapter==="opening");

  $("readerTitle").textContent=
    `${c.name} — ${chapter==="background" ? "Background Story" : "Opening Scene"}`;

  const content=parts[chapter];

  $("readerContent").innerHTML=content
    ? renderStory(content)
    : `<p>Phần này chưa có nội dung.</p>`;

  $("readerContent").style.fontSize=readerSize+"px";
  $("readerOverlay").querySelector(".modal").scrollTop=0;
}

function changeFont(d){
  readerSize=Math.max(12,Math.min(22,readerSize+d));
  $("readerContent").style.fontSize=readerSize+"px";
}

/* =========================================================
   MUSIC PER CHARACTER
   ========================================================= */

function characterMusicPath(c){
  return c && c.music ? `assets/music/${c.music}` : "";
}

async function playCharacterMusic(id){
  const c=findChar(id);
  const audio=$("characterMusic");

  if(!c || !audio)return;

  const path=characterMusicPath(c);

  if(!path){
    currentMusicCharacterId=null;
    audio.pause();
    audio.removeAttribute("src");
    syncAudioButtons(false,c);
    return;
  }

  if(currentMusicCharacterId!==id){
    currentMusicCharacterId=id;
    audio.src=path;
    audio.volume=.6;
    audio.load();
  }

  try{
    await audio.play();
    syncAudioButtons(true,c);
  }catch{
    syncAudioButtons(false,c);
    showToast(`Bấm ♫ để phát nhạc của ${c.name} nha`);
  }
}

function syncAudioButtons(isPlaying,c=findChar(currentId)){
  const profileBtn=$("audioToggleButton");
  const readerBtn=$("readerAudioButton");
  const bar=$("characterAudioBar");

  if(c){
    if($("audioCharacterName")){
      $("audioCharacterName").textContent=`Nhạc của ${c.name}`;
    }

    if($("audioFileName")){
      $("audioFileName").textContent=c.music || "Chưa có file nhạc";
    }
  }

  const hasMusic=!!(c && c.music);

  if(bar)bar.style.display=hasMusic ? "flex" : "none";
  if(readerBtn)readerBtn.style.display=hasMusic ? "" : "none";

  if(profileBtn){
    profileBtn.textContent=isPlaying ? "❚❚ Tắt nhạc" : "▶ Bật nhạc";
    profileBtn.classList.toggle("paused",!isPlaying);
  }

  if(readerBtn){
    readerBtn.textContent=isPlaying ? "♫ Tắt nhạc" : "♫ Bật nhạc";
    readerBtn.classList.toggle("paused",!isPlaying);
  }
}

async function toggleCharacterMusic(){
  const audio=$("characterMusic");
  const c=findChar(currentId);

  if(!audio || !c || !c.music)return;

  if(audio.paused){
    if(currentMusicCharacterId!==currentId){
      await playCharacterMusic(currentId);
      return;
    }

    try{
      await audio.play();
      syncAudioButtons(true,c);
    }catch{
      showToast("Không phát được file nhạc. Kiểm tra assets/music nha.");
    }
  }else{
    audio.pause();
    syncAudioButtons(false,c);
  }
}

/* =========================================================
   LIGHTBOX + OVERLAYS
   ========================================================= */

function openLightbox(src){
  $("lightboxImg").src=src;
  $("lightboxOverlay").classList.add("show");
}

function closeOverlay(id){
  $(id)?.classList.remove("show");

  if(id==="profileOverlay" || id==="readerOverlay"){
    const profileOpen=$("profileOverlay")?.classList.contains("show");
    const readerOpen=$("readerOverlay")?.classList.contains("show");

    if(!profileOpen && !readerOpen){
      const audio=$("characterMusic");

      if(audio){
        audio.pause();
        syncAudioButtons(false,findChar(currentId));
      }
    }
  }
}

function overlayClose(e,id){
  if(e.target.id===id)closeOverlay(id);
}

function scrollToCategory(id){
  $(id).scrollIntoView({behavior:"smooth"});
}

/* =========================================================
   SUPABASE BOOT
   ========================================================= */

function supabaseConfigured(){
  const cfg=window.BONG_SUPABASE_CONFIG || {};

  return (
    typeof cfg.url==="string" &&
    typeof cfg.anonKey==="string" &&
    cfg.url.startsWith("https://") &&
    !cfg.url.includes("PASTE_") &&
    cfg.anonKey.length>20 &&
    !cfg.anonKey.includes("PASTE_")
  );
}

async function initSupabase(){
  if(!supabaseConfigured()){
    backendReady=false;
    updateBackendStatus(
      "Chưa nối Supabase: điền Project URL và anon/public key trong assets/js/supabase-config.js."
    );
    updateAuthButton();
    return;
  }

  if(!window.supabase?.createClient){
    backendReady=false;
    updateBackendStatus("Không tải được Supabase JS.");
    updateAuthButton();
    return;
  }

  const cfg=window.BONG_SUPABASE_CONFIG;

  sb=window.supabase.createClient(cfg.url,cfg.anonKey,{
    auth:{
      persistSession:true,
      autoRefreshToken:true,
      detectSessionInUrl:true
    }
  });

  backendReady=true;
  updateBackendStatus("Supabase đã kết nối ♡");

  const {
    data:{session}
  }=await sb.auth.getSession();

  authSession=session;

  if(session){
    await loadCurrentProfile();
    await loadChatThread();
  }

  await inboxRefreshBadge();
  await loadDatabaseCharacters();
  await loadCharacterLinks();
  await loadNotificationCounts();
  await loadReviewStats();

  sb.auth.onAuthStateChange((_event,session)=>{
    const previous=authSession?.user?.id;
    authSession=session;
    if(previous!==session?.user?.id){currentProfile=null;inboxReset();}
    setTimeout(async()=>{
      if(session?.user?.id!==authSession?.user?.id)return;
      if(session){await loadCurrentProfile();if(inboxChatOpen())await loadChatThread();}
      else{currentProfile=null;clearChatThreadUI();}
      updateAuthButton();await inboxRefreshBadge();await loadReviewStats();
      await refreshBnlUnlockStatus();
      await bnlRefreshUnlockedCharacters();
    },0);
  });

  updateAuthButton();
  await refreshBnlUnlockStatus();
  await bnlRefreshUnlockedCharacters();
}

function updateBackendStatus(text){
  if($("backendStatus"))$("backendStatus").textContent=text;
}

/* =========================================================
   AUTH
   Supabase Auth is email/password internally.
   To keep the UI username-only, a deterministic virtual email is used.
   Email confirmation should be disabled for this project.
   ========================================================= */

function normalizeUsername(username){
  return String(username || "")
    .trim()
    .toLowerCase();
}

function usernameToVirtualEmail(username){
  return `${normalizeUsername(username)}@users.nhacuabong.local`;
}

/* Remember only public account labels on this browser; never store passwords. */
const BNL_REMEMBERED_ACCOUNT_KEY="bnl_remembered_account_v1";
function bnlRememberAccount(){
  if(!currentProfile?.username)return;
  try{localStorage.setItem(BNL_REMEMBERED_ACCOUNT_KEY,JSON.stringify({username:String(currentProfile.username),displayName:String(currentProfile.display_name||currentProfile.username)}));}catch(_e){}
}
function bnlGetRememberedAccount(){
  try{
    const raw=localStorage.getItem(BNL_REMEMBERED_ACCOUNT_KEY);
    if(!raw)return null;
    const account=JSON.parse(raw);
    if(!account||typeof account.username!=="string"||!/^[a-z0-9._-]{3,24}$/.test(account.username))return null;
    return {username:account.username,displayName:String(account.displayName||account.username).slice(0,80)};
  }catch(_e){return null;}
}
function bnlForgetRememberedAccount(){
  try{localStorage.removeItem(BNL_REMEMBERED_ACCOUNT_KEY);}catch(_e){}
  const username=$("loginUsername");if(username)username.value="";
  bnlRenderRememberedAccount();
}
function bnlRenderRememberedAccount(){
  const panel=$("bnlRememberedAccount");
  const account=bnlGetRememberedAccount();
  if(!panel)return;
  panel.classList.toggle("hidden",!account);
  if(account){
    const name=$("bnlRememberedName");if(name)name.textContent=account.displayName;
    const username=$("bnlRememberedUsername");if(username)username.textContent="@"+account.username;
  }
}
function bnlContinueRememberedAccount(){
  const account=bnlGetRememberedAccount();if(!account)return;
  switchAuthTab("login");
  $("loginUsername").value=account.username;
  $("loginPassword").value="";
  $("loginPassword").focus();
}
function bnlLoginOtherAccount(){
  switchAuthTab("login");
  $("loginUsername").value="";
  $("loginPassword").value="";
  $("loginUsername").focus();
}

function switchAuthTab(tab){
  const signup=tab==="signup";

  $("signupTabBtn")?.classList.toggle("active",signup);
  $("loginTabBtn")?.classList.toggle("active",!signup);
  $("signupPanel")?.classList.toggle("hidden",!signup);
  $("loginPanel")?.classList.toggle("hidden",signup);

  setAuthMessage("signupMessage","");
  setAuthMessage("loginMessage","");
}

function openAuth(){
  if(currentProfile?.role==="admin"){
    openAdmin();
    return;
  }

  if(authSession){
    const who=currentProfile?.display_name || currentProfile?.username || "tài khoản này";
    const wantLogout=confirm(`Đang đăng nhập là ${who}.\n\nĐăng xuất?`);

    if(wantLogout){
      logoutSupabase();
    }

    return;
  }

  if(!backendReady){
    showToast("Chưa cấu hình Supabase nên chưa đăng nhập được nha.");
    return;
  }

  $("authOverlay")?.classList.add("show");
  switchAuthTab(bnlGetRememberedAccount()?"login":"signup");
  bnlRenderRememberedAccount();
}

async function signupLocal(){
  if(!backendReady){
    setAuthMessage(
      "signupMessage",
      "Chưa cấu hình Supabase.",
      "error"
    );
    return;
  }

  const displayName=$("signupDisplayName").value.trim();
  const username=normalizeUsername($("signupUsername").value);
  const pass=$("signupPassword").value;
  const pass2=$("signupPassword2").value;

  if(!displayName || !username || !pass || !pass2){
    setAuthMessage("signupMessage","Điền đủ 4 ô trước nha =)))","error");
    return;
  }

  if(!/^[a-z0-9._-]{3,24}$/.test(username)){
    setAuthMessage(
      "signupMessage",
      "Username 3–24 ký tự, chỉ dùng chữ thường, số, ., _ hoặc -.",
      "error"
    );
    return;
  }

  if(pass.length<6){
    setAuthMessage("signupMessage","Password ít nhất 6 ký tự nha.","error");
    return;
  }

  if(pass!==pass2){
    setAuthMessage("signupMessage","Hai password chưa giống nhau.","error");
    return;
  }

  const email=usernameToVirtualEmail(username);

  const {data,error}=await sb.auth.signUp({
    email,
    password:pass,
    options:{
      data:{
        username,
        display_name:displayName
      }
    }
  });

  if(error){
    setAuthMessage("signupMessage",error.message,"error");
    return;
  }

  if(!data.session){
    setAuthMessage(
      "signupMessage",
      "Tài khoản đã tạo nhưng project đang bật xác nhận email. Tắt Confirm email trong Supabase Auth để dùng username-only.",
      "error"
    );
    return;
  }

  authSession=data.session;
  await loadCurrentProfile();
  bnlRememberAccount();

  setAuthMessage("signupMessage","Tạo tài khoản xong ♡","success");

  setTimeout(()=>{
    closeOverlay("authOverlay");
    showToast(`Chào ${displayName} ♡`);
  },350);
}

async function loginLocal(){
  if(!backendReady){
    setAuthMessage("loginMessage","Chưa cấu hình Supabase.","error");
    return;
  }

  const username=normalizeUsername($("loginUsername").value);
  const pass=$("loginPassword").value;

  if(!username || !pass){
    setAuthMessage("loginMessage","Nhập username với password trước nha.","error");
    return;
  }

  const {data,error}=await sb.auth.signInWithPassword({
    email:usernameToVirtualEmail(username),
    password:pass
  });

  if(error){
    setAuthMessage("loginMessage","Username hoặc password chưa đúng.","error");
    return;
  }

  authSession=data.session;
  await loadCurrentProfile();
  bnlRememberAccount();
  await loadChatThread();

  setAuthMessage("loginMessage","Đăng nhập thành công ♡","success");

  setTimeout(()=>{
    closeOverlay("authOverlay");
    showToast(`Chào lại ${currentProfile?.display_name || username} ♡`);
  },300);
}

async function logoutSupabase(){
  bnlRememberAccount();
  if(sb){
    await sb.auth.signOut();
  }

  authSession=null;
  currentProfile=null;
  inboxReset();
  updateAuthButton();
  showToast("Đã đăng xuất ♡");
}

async function loadCurrentProfile(){
  if(!sb || !authSession?.user){
    currentProfile=null;
    updateAuthButton();
    return;
  }

  const {data,error}=await sb
    .from("profiles")
    .select("id,username,display_name,role")
    .eq("id",authSession.user.id)
    .single();

  if(error){
    console.error("profile",error);
    currentProfile=null;
  }else{
    currentProfile=data;
  }

  if(currentProfile)bnlRememberAccount();
  updateAuthButton();
}

function updateAuthButton(){
  const btn=$("authButton");
  if(!btn)return;

  if(!backendReady){
    btn.textContent="Chưa nối Supabase";
    btn.classList.remove("logged");
    return;
  }

  if(currentProfile?.role==="admin"){
    btn.textContent="Bông Admin ⚙";
    btn.classList.add("logged");
    btn.title="Mở Admin Dashboard";
    return;
  }

  if(authSession){
    btn.textContent=`${currentProfile?.display_name || currentProfile?.username || "Tài khoản"} ♡`;
    btn.classList.add("logged");
    btn.title="Bấm để đăng xuất";
    return;
  }

  btn.textContent="Đăng nhập / Đăng ký";
  btn.classList.remove("logged");
  btn.title="";
}

/* =========================================================
   DATABASE CHARACTERS
   Existing 5 static characters remain local.
   New admin characters come from Supabase.
   ========================================================= */

async function loadDatabaseCharacters(){
  if(!sb)return;

  const {data,error}=await sb
    .from("characters")
    .select(`
      id,
      slug,
      name,
      category,
      age,
      job,
      location,
      quote,
      tags,
      image_folder,
      music_file,
      is_published,
      character_stories (
        background_story,
        opening_scene
      )
    `)
    .order("created_at",{ascending:true});

  if(error){
    console.error("characters fetch",error);
    return;
  }

  for(const row of (data || [])){
    if(characters.some(c=>c.dbId===row.id || c.id===row.id)){
      continue;
    }

    const c={
      id:row.id,
      dbId:row.id,
      slug:row.slug,
      name:row.name,
      category:row.category,
      age:row.age || "",
      job:row.job || "",
      location:row.location || "",
      quote:row.quote || "",
      tags:row.tags || [],
      folder:row.image_folder || "",
      music:row.music_file || "",
      ggai:""
    };

    characters.push(c);

    const storyRow=Array.isArray(row.character_stories)
      ? row.character_stories[0]
      : row.character_stories;

    stories[c.id]=
      `BACKGROUND STORY\n\n${storyRow?.background_story || ""}`+
      `\n\nOPENING SCENE\n\n${storyRow?.opening_scene || ""}`;
  }

  renderAll();
  tryOpenSharedCharacter();
}

/* =========================================================
   CHAT — SUPABASE
   ========================================================= */

// Bông Inbox v2 — private user/admin conversations.
const inboxState = { selected:null, rows:[], profiles:new Map(), search:"", onlyUnread:false,
  owner:null, lastUnread:null, busy:false, threadBusy:false, sendBusy:false, adminSendBusy:false,
  chatSignature:"", adminSignature:"", mobileThread:false, unread:0 };
function inboxUserId(){return authSession?.user?.id || null;}
function inboxActive(){return isAdminSession() && $("adminOverlay")?.classList.contains("show") && !$("adminMessagesPanel")?.classList.contains("hidden");}
function inboxChatOpen(){return $("chat")?.classList.contains("show");}
function inboxDate(value){const d=new Date(value);return Number.isNaN(+d)?"":d.toLocaleString("vi-VN",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"});}
function inboxReset(){
  if(inboxState.owner===inboxUserId())return;
  Object.assign(inboxState,{owner:inboxUserId(),selected:null,rows:[],profiles:new Map(),lastUnread:null,unread:0,chatSignature:"",adminSignature:"",mobileThread:false,search:"",onlyUnread:false});
  if($("adminMessagesList"))$("adminMessagesList").replaceChildren();
  if($("chatBody"))$("chatBody").innerHTML='<div class="bubble admin">Bông đây 🌷 Có gì nhắn tui nha.</div>';
  if($("chatInput"))$("chatInput").value="";
  inboxPaintBadges();
}
function inboxPaintBadges(){
  const n=inboxState.unread;
  const badge=$("bongInboxBadge");if(badge){badge.textContent=n>99?"99+":String(n);badge.hidden=!n;}
  const adminBadge=$("bongAdminInboxBadge");if(adminBadge){adminBadge.textContent=n>99?"99+":String(n);adminBadge.hidden=!n||!isAdminSession();}
  window.dispatchEvent(new CustomEvent("bong:inbox-unread",{detail:{count:isAdminSession()?0:n}}));
}
function bongInboxUnread(){return isAdminSession()?0:inboxState.unread;}
async function inboxRefreshBadge(){
  inboxReset();const uid=inboxUserId();if(!sb||!uid)return;
  const admin=isAdminSession();let query=sb.from("messages").select("id",{count:"exact",head:true}).eq("sender_role",admin?"user":"admin").eq(admin?"read_by_admin":"read_by_user",false);
  if(!admin)query=query.eq("user_id",uid);
  const {count,error}=await query;
  if(error||uid!==inboxUserId())return;
  inboxState.unread=count||0;
  if(!admin && inboxState.lastUnread!==null && inboxState.unread>inboxState.lastUnread && !inboxChatOpen())showToast("Bông vừa nhắn tin cho bạn ♡");
  inboxState.lastUnread=inboxState.unread;inboxPaintBadges();
}
async function inboxAllRows(uid=null){
  const out=[];const size=200;
  for(let pos=0;;pos+=size){
    let q=sb.from("messages").select("id,user_id,sender_role,body,created_at,read_by_admin,read_by_user").order("created_at",{ascending:true}).order("id",{ascending:true}).range(pos,pos+size-1);
    if(uid)q=q.eq("user_id",uid);
    const {data,error}=await q;if(error)throw error;
    out.push(...(data||[]));if(!data||data.length<size)break;
  }
  return out;
}
function inboxThreadHTML(rows,admin=false){
  if(!rows.length)return '<div class="inbox-empty">'+(admin?'Chưa có tin nhắn.':'Bông đây 🌷 Có gì nhắn tui nha.')+'</div>';
  return rows.map(m=>{
    const mine=m.sender_role===(admin?"admin":"user");
    const status=mine?(admin?(m.read_by_user?" · Đã xem":" · Đã gửi"):(m.read_by_admin?" · Bông đã xem":" · Đã gửi")):"";
    return `<div class="inbox-line ${mine?'mine':'theirs'}"><div class="inbox-bubble"><div class="inbox-body-text">${escapeHTML(m.body)}</div><small>${escapeHTML(inboxDate(m.created_at)+status)}</small></div>${admin?`<button type="button" class="inbox-delete" data-delete="${escapeHTML(m.id)}" title="Xóa tin" aria-label="Xóa tin nhắn">×</button>`:''}</div>`;
  }).join("");
}
function inboxUpdateThread(box,rows,admin=false,force=false){
  const key=admin?"adminSignature":"chatSignature";
  const sig=JSON.stringify(rows.map(m=>[m.id,m.body,m.read_by_admin,m.read_by_user]));
  if(!force&&inboxState[key]===sig)return;
  const nearBottom=box.scrollHeight-box.scrollTop-box.clientHeight<90;
  const prev=box.scrollTop;
  box.innerHTML=inboxThreadHTML(rows,admin);inboxState[key]=sig;
  box.scrollTop=nearBottom||force?box.scrollHeight:prev;
}
async function inboxMarkRead(rows,admin,uid){
  const field=admin?"read_by_admin":"read_by_user";
  const ids=rows.filter(m=>m.sender_role===(admin?"user":"admin")&&!m[field]).map(m=>m.id);
  for(let i=0;i<ids.length;i+=100){
    if(inboxUserId()!==uid)return;
    const {error}=await sb.from("messages").update({[field]:true}).in("id",ids.slice(i,i+100)).eq("sender_role",admin?"user":"admin");
    if(error){console.warn("Inbox read status",error.message);return;}
  }
}
function toggleChat(){
  if(isAdminSession()){
    $("chat")?.classList.remove("show");
    if(!$("adminOverlay")?.classList.contains("show"))void openAdmin();
    switchAdminTab("messages",document.querySelector('[data-admin="messages"]'));
    document.getElementById("adminBongnewsPanel")?.classList.add("hidden");return;
  }
  $("chat")?.classList.toggle("show");
  if(inboxChatOpen()){
    if(!authSession){$("chatBody").innerHTML='<div class="inbox-empty">Đăng nhập trước rồi nhắn Bông nha 🌷</div>';return;}
    void loadChatThread(true);
  }
}
function clearChatThreadUI(){inboxReset();if($("chatBody"))$("chatBody").innerHTML='<div class="bubble admin">Bông đây 🌷 Có gì nhắn tui nha.</div>';}
async function loadChatThread(force=false){
  inboxReset();const uid=inboxUserId();const box=$("chatBody");if(!sb||!uid||!box||isAdminSession()||inboxState.threadBusy)return;
  inboxState.threadBusy=true;
  try{
    const rows=await inboxAllRows(uid);if(uid!==inboxUserId())return;
    inboxUpdateThread(box,rows,false,force);
    if(inboxChatOpen()&&!document.hidden){await inboxMarkRead(rows,false,uid);}
    await inboxRefreshBadge();
  }catch(error){console.error("Inbox",error);if(uid===inboxUserId()&&force)box.textContent="Không tải được hội thoại. Mở lại hộp thư để thử lại.";}
  finally{inboxState.threadBusy=false;}
}
async function sendChat(){
  const input=$("chatInput");const value=input?.value.trim();const uid=inboxUserId();
  if(!value||inboxState.sendBusy)return;
  if(!backendReady||!uid){showToast("Đăng nhập trước rồi nhắn Bông nha ♡");openAuth();return;}
  if(value.length>5000)return showToast("Tin nhắn tối đa 5.000 ký tự nha.");
  inboxState.sendBusy=true;input.disabled=true;
  try{
    const {error}=await sb.from("messages").insert({user_id:uid,sender_role:"user",body:value});if(error)throw error;
    if(uid!==inboxUserId())return;input.value="";await loadChatThread(true);
  }catch(error){showToast("Chưa gửi được: "+error.message);}
  finally{input.disabled=false;inboxState.sendBusy=false;}
}

/* =========================================================
   ADMIN — SUPABASE
   ========================================================= */

function isAdminSession(){
  return currentProfile?.role==="admin";
}

async function openAdmin(){
  if(!isAdminSession()){
    showToast("Chỉ Bông Admin mới mở được phần này.");
    return;
  }

  $("adminOverlay").classList.add("show");
  await renderAdminMessages();
  await renderAdminCharacters();
  await renderAdminReviews();
  await renderAdminLinks();
}

function switchAdminTab(tab,button){
  ["messages","characters","reviews","links","upload"].forEach(x=>{
    $(`admin${x[0].toUpperCase()+x.slice(1)}Panel`)
      ?.classList.toggle("hidden",x!==tab);
  });

  document
    .querySelectorAll(".admin-nav-btn[data-admin]")
    .forEach(b=>b.classList.remove("active"));

  button?.classList.add("active");

  if(tab==="messages")renderAdminMessages();
  if(tab==="characters")renderAdminCharacters();
  if(tab==="reviews")renderAdminReviews();
  if(tab==="links")renderAdminLinks();
}

function inboxAdminShell(){
  const list=$("adminMessagesList");if(!list||$("inboxAdminThreads"))return;
  list.innerHTML=`<div class="inbox-admin-layout" id="inboxAdminLayout">
    <aside class="inbox-sidebar"><div class="inbox-search"><input id="inboxSearch" placeholder="Tìm tên người chơi…" autocomplete="off" aria-label="Tìm hội thoại"><label><input type="checkbox" id="inboxOnlyUnread"> Chưa đọc</label></div><div id="inboxAdminThreads" class="inbox-threads"></div></aside>
    <section class="inbox-conversation"><header class="inbox-thread-head"><button type="button" id="inboxBack" class="inbox-back">‹ Hộp thư</button><div><strong id="inboxAdminName">Chọn một hội thoại</strong><small id="inboxAdminUser"></small></div></header><div id="inboxAdminBody" class="inbox-thread-body" role="log" aria-live="polite"></div><form id="inboxAdminForm" class="inbox-composer"><textarea id="inboxAdminInput" placeholder="Nhắn lại cho người chơi…" maxlength="5000" rows="2" aria-label="Nội dung phản hồi" disabled></textarea><button id="inboxAdminSend" type="submit" disabled>Gửi ♡</button></form><p id="inboxAdminError" role="status" class="inbox-error"></p></section></div>`;
  $("inboxSearch").value=inboxState.search;$("inboxOnlyUnread").checked=inboxState.onlyUnread;
  $("inboxSearch").addEventListener("input",e=>{inboxState.search=e.target.value;inboxRenderList();});
  $("inboxOnlyUnread").addEventListener("change",e=>{inboxState.onlyUnread=e.target.checked;inboxRenderList();});
  $("inboxAdminThreads").addEventListener("click",e=>{const b=e.target.closest("[data-thread]");if(b)void inboxSelect(b.dataset.thread);});
  $("inboxBack").addEventListener("click",()=>{inboxState.mobileThread=false;$("inboxAdminLayout").classList.remove("thread-open");});
  $("inboxAdminForm").addEventListener("submit",e=>{e.preventDefault();void inboxSendAdmin();});
  $("inboxAdminInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();void inboxSendAdmin();}});
  $("inboxAdminBody").addEventListener("click",e=>{const b=e.target.closest("[data-delete]");if(b)void inboxDelete(b.dataset.delete);});
}
function inboxGroups(){
  const grouped=new Map();for(const m of inboxState.rows){if(!grouped.has(m.user_id))grouped.set(m.user_id,[]);grouped.get(m.user_id).push(m);}
  return [...grouped].map(([id,rows])=>({id,rows,last:rows.at(-1),unread:rows.filter(m=>m.sender_role==="user"&&!m.read_by_admin).length,p:inboxState.profiles.get(id)})).sort((a,b)=>new Date(b.last.created_at)-new Date(a.last.created_at));
}
function inboxRenderList(){
  const list=$("inboxAdminThreads");if(!list)return;
  const all=inboxGroups();const term=inboxState.search.trim().toLocaleLowerCase("vi");
  $("adminMessageCount").textContent=all.reduce((n,g)=>n+g.unread,0);
  const rows=all.filter(g=>(!inboxState.onlyUnread||g.unread||g.id===inboxState.selected)&&(!term||[g.p?.display_name,g.p?.username,g.id].some(v=>String(v||"").toLocaleLowerCase("vi").includes(term))));
  list.innerHTML=rows.length?rows.map(g=>`<button type="button" class="inbox-thread-btn ${inboxState.selected===g.id?'selected':''}" data-thread="${escapeHTML(g.id)}"><span class="inbox-avatar">${escapeHTML((g.p?.display_name||g.p?.username||"?").slice(0,1).toUpperCase())}</span><span class="inbox-thread-info"><strong>${escapeHTML(g.p?.display_name||g.p?.username||"Người chơi "+g.id.slice(0,6))}</strong><small>${g.last.sender_role==="admin"?'Bông: ':''}${escapeHTML(g.last.body)}</small><time>${escapeHTML(inboxDate(g.last.created_at))}</time></span>${g.unread?`<span class="inbox-count">${g.unread}</span>`:''}</button>`).join(""):'<div class="inbox-empty">Không có hội thoại phù hợp ♡</div>';
}
function inboxRenderAdminThread(force=false){
  const g=inboxGroups().find(x=>x.id===inboxState.selected);const box=$("inboxAdminBody");if(!box)return;
  if(!g){$("inboxAdminName").textContent="Chọn một hội thoại";$("inboxAdminUser").textContent="";box.innerHTML='<div class="inbox-empty">Chọn người chơi bên trái để đọc và trả lời.</div>';$("inboxAdminInput").disabled=true;$("inboxAdminSend").disabled=true;return;}
  $("inboxAdminName").textContent=g.p?.display_name||g.p?.username||"Người chơi "+g.id.slice(0,6);
  $("inboxAdminUser").textContent=g.p?.username?"@"+g.p.username:"";
  $("inboxAdminInput").disabled=inboxState.adminSendBusy;$("inboxAdminSend").disabled=inboxState.adminSendBusy;
  inboxUpdateThread(box,g.rows,true,force);
}
async function inboxSelect(id){
  if(!isAdminSession()||!inboxGroups().some(g=>g.id===id))return;
  if(inboxState.adminSendBusy)return;
  if(id!==inboxState.selected&&$("inboxAdminInput").value.trim()&&!confirm("Bỏ tin nhắn đang soạn để chuyển hội thoại?"))return;
  if(id!==inboxState.selected)$("inboxAdminInput").value="";
  inboxState.selected=id;inboxState.mobileThread=true;$("inboxAdminLayout").classList.add("thread-open");
  inboxRenderList();inboxRenderAdminThread(true);
  const uid=inboxUserId();await inboxMarkRead(inboxState.rows.filter(m=>m.user_id===id),true,uid);await renderAdminMessages();
}
async function renderAdminMessages(){
  inboxReset();if(!sb||!isAdminSession()||!$("adminMessagesList")||inboxState.busy)return;
  inboxAdminShell();const uid=inboxUserId();inboxState.busy=true;
  try{
    const rows=await inboxAllRows();if(uid!==inboxUserId()||!isAdminSession())return;
    const ids=[...new Set(rows.map(m=>m.user_id))];const profiles=new Map();
    for(let i=0;i<ids.length;i+=100){const {data,error}=await sb.from("profiles").select("id,username,display_name").in("id",ids.slice(i,i+100));if(error)console.warn("Inbox profiles",error.message);for(const profile of data||[])profiles.set(profile.id,profile);}
    if(uid!==inboxUserId()||!isAdminSession())return;
    inboxState.rows=rows;inboxState.profiles=profiles;
    if(inboxState.selected&&!ids.includes(inboxState.selected)){inboxState.selected=null;inboxState.mobileThread=false;$("inboxAdminLayout")?.classList.remove("thread-open");}
    inboxRenderList();inboxRenderAdminThread();
    if(inboxActive()&&!document.hidden&&inboxState.selected&&(window.innerWidth>700||inboxState.mobileThread)){
      await inboxMarkRead(rows.filter(m=>m.user_id===inboxState.selected),true,uid);
    }
    await inboxRefreshBadge();
  }catch(error){if(uid===inboxUserId())$("inboxAdminError").textContent="Không tải được hộp thư: "+error.message;console.error("admin inbox",error);}
  finally{inboxState.busy=false;}
}
async function inboxSendAdmin(){
  const input=$("inboxAdminInput");const id=inboxState.selected;const uid=inboxUserId();const body=input?.value.trim();
  if(!isAdminSession()||!id||!body||inboxState.adminSendBusy)return;
  inboxState.adminSendBusy=true;input.disabled=true;$("inboxAdminSend").disabled=true;$("inboxAdminError").textContent="";
  try{
    const {error}=await sb.from("messages").insert({user_id:id,sender_role:"admin",body,read_by_admin:true,read_by_user:false});if(error)throw error;
    if(uid!==inboxUserId())return;input.value="";showToast("Đã gửi tin nhắn ♡");await renderAdminMessages();
  }catch(error){if(uid===inboxUserId())$("inboxAdminError").textContent="Chưa gửi được: "+error.message;}
  finally{inboxState.adminSendBusy=false;if(uid===inboxUserId()&&$("inboxAdminInput")){input.disabled=false;$("inboxAdminSend").disabled=false;}}
}
async function inboxDelete(id){
  if(!isAdminSession()||!inboxState.rows.some(m=>m.id===id&&m.user_id===inboxState.selected)||!confirm("Xóa tin nhắn này khỏi hội thoại của cả hai bên?"))return;
  const {error}=await sb.from("messages").delete().eq("id",id);if(error)return showToast("Chưa xóa được: "+error.message);await renderAdminMessages();
}
async function markAdminMessageRead(id){if(!isAdminSession())return;const {error}=await sb.from("messages").update({read_by_admin:true}).eq("id",id).eq("sender_role","user");if(error)return showToast("Chưa đánh dấu được.");await renderAdminMessages();}

async function renderAdminCharacters(){
  const list=$("adminCharacterList");
  if(!list || !sb || !isAdminSession())return;

  const {data,error}=await sb
    .from("characters")
    .select(`
      id,
      name,
      category,
      age,
      job,
      location,
      music_file,
      is_published,
      character_pro5 (
        character_id
      )
    `)
    .order("created_at",{ascending:false});

  if(error){
    console.error("admin characters",error);
    list.innerHTML=
      `<div class="admin-empty">Không tải được nhân vật Supabase.</div>`;
    return;
  }

  if(!data?.length){
    list.innerHTML=
      `<div class="admin-empty">Chưa có nhân vật nào được lưu vào Supabase.</div>`;
    return;
  }

  list.innerHTML=data.map(c=>{
    const hasPro5=
      Array.isArray(c.character_pro5)
      ? c.character_pro5.length>0
      : !!c.character_pro5;

    return `
      <article class="admin-character-card">
        <div class="admin-character-top">
          <div>
            <div class="admin-character-name">${escapeHTML(c.name)}</div>
            <div class="admin-character-meta">
              ${escapeHTML(displayCategoryLabel(c.category))} ·
              ${escapeHTML(c.age)} ·
              ${escapeHTML(c.job)}
            </div>
          </div>

          <div class="admin-character-meta">
            ${hasPro5 ? "PRO5 ✓" : "Chưa có PRO5"}
          </div>
        </div>
      </article>
    `;
  }).join("");
}

async function adminAddCharacter(){
  if(!sb || !isAdminSession()){
    setAuthMessage(
      "adminUploadMessage",
      "Chưa có quyền Admin.",
      "error"
    );
    return;
  }

  const name=$("adminName").value.trim();
  const category=$("adminCategory").value;
  const age=$("adminAge").value.trim();
  const job=$("adminJob").value.trim();
  const location=$("adminLocation").value.trim();
  const folder=$("adminFolder").value.trim();
  const music=$("adminMusic").value.trim();
  const ggai=$("adminGgai").value.trim();
  const quote=$("adminQuote").value.trim();
  const background=$("adminBackground").value.trim();
  const opening=$("adminOpening").value.trim();
  const pro5=$("adminPro5")?.value || "";

  const tags=$("adminTags")
    .value
    .split(",")
    .map(x=>x.trim())
    .filter(Boolean)
    .slice(0,5);

  if(!name || !age || !job || !location || !folder){
    setAuthMessage(
      "adminUploadMessage",
      "Ít nhất phải có tên, tuổi, nghề, nơi ở và folder ảnh.",
      "error"
    );
    return;
  }

  let slug=slugify(name);

  const {data:character,error:charError}=await sb
    .from("characters")
    .insert({
      slug,
      name,
      category,
      age,
      job,
      location,
      quote:quote || "Chưa có quote.",
      tags,
      image_folder:folder,
      music_file:music,
      is_published:true,
      created_by:authSession.user.id
    })
    .select("id")
    .single();

  if(charError){
    setAuthMessage(
      "adminUploadMessage",
      `Không lưu được nhân vật: ${charError.message}`,
      "error"
    );
    return;
  }

  if(ggai){
    const {error:linkError}=await sb.from("character_links")
      .upsert({character_key:character.id,ggai_url:ggai},{onConflict:"character_key"});
    if(linkError)console.error("BNL V2: new character link",linkError);
  }

  const {error:storyError}=await sb
    .from("character_stories")
    .insert({
      character_id:character.id,
      background_story:background,
      opening_scene:opening
    });

  if(storyError){
    setAuthMessage(
      "adminUploadMessage",
      `Đã tạo nhân vật nhưng lỗi story: ${storyError.message}`,
      "error"
    );
    return;
  }

  if(pro5.trim()){
    const {error:pro5Error}=await sb
      .from("character_pro5")
      .insert({
        character_id:character.id,
        content:pro5
      });

    if(pro5Error){
      setAuthMessage(
        "adminUploadMessage",
        `Đã lưu nhân vật/story nhưng lỗi PRO5: ${pro5Error.message}`,
        "error"
      );
      return;
    }
  }

  setAuthMessage(
    "adminUploadMessage",
    "Đã lưu nhân vật + story + PRO5 vào Supabase ♡",
    "success"
  );

  [
    "adminName",
    "adminAge",
    "adminJob",
    "adminLocation",
    "adminFolder",
    "adminMusic",
    "adminGgai",
    "adminTags",
    "adminQuote",
    "adminBackground",
    "adminOpening",
    "adminPro5"
  ].forEach(id=>{
    if($(id))$(id).value="";
  });

  await loadDatabaseCharacters();
  await renderAdminCharacters();
}

async function adminLogout(){
  closeOverlay("adminOverlay");
  await logoutSupabase();
}

/* =========================================================
   INIT
   ========================================================= */

$("chatInput")?.addEventListener("keydown",e=>{
  if(e.key==="Enter"&&!e.isComposing)sendChat();
});

let bnlSearchRenderTimer=0;
$("searchInput")?.addEventListener("input",()=>{
  clearTimeout(bnlSearchRenderTimer);
  bnlSearchRenderTimer=setTimeout(renderAll,120);
});

renderAll();
saveFavorites();
clearChatThreadUI();
updateAuthButton();

initSupabase();
// Poll only while visible; no Realtime publication or extra service required.
async function inboxPoll(){
  if(document.hidden||!sb||!inboxUserId()||$("readerOverlay")?.classList.contains("show"))return;
  if(inboxActive())await renderAdminMessages();
  else if(inboxChatOpen()&&!isAdminSession())await loadChatThread();
  else await inboxRefreshBadge();
}
setInterval(()=>void inboxPoll(),15000);
document.addEventListener("visibilitychange",()=>{if(!document.hidden)void inboxPoll();});

// Restore a saved Supabase session when returning to a suspended browser tab.
// Never store the password or sign in a different account automatically.
let bnlSessionRestorePending=false;
async function bnlRestoreSavedSession(){
  if(bnlSessionRestorePending||!sb||!backendReady||authSession)return;
  bnlSessionRestorePending=true;
  try{
    const {data,error}=await sb.auth.getSession();
    if(error||!data?.session||authSession)return;
    authSession=data.session;
    await loadCurrentProfile();
    updateAuthButton();
    await refreshBnlUnlockStatus();
    await bnlRefreshUnlockedCharacters();
  }catch(error){
    console.warn("Could not restore saved session",error);
  }finally{
    bnlSessionRestorePending=false;
  }
}
window.addEventListener("pageshow",event=>{
  if(event.persisted)void bnlRestoreSavedSession();
});



/* =========================================================
   V7 — WELCOME + RANDOM HUSBAND
   ========================================================= */

function initWelcome(){
  const hasSharedCharacter=!!sharedCharacterKeyFromUrl();
  const hidden = localStorage.getItem("bongHideWelcome") === "1";

  if(hasSharedCharacter || hidden){
    $("welcomeOverlay")?.classList.add("hidden");
  }else{
    $("welcomeOverlay")?.classList.remove("hidden");
  }
}

function enterBongHouse(){
  const dontShow = $("dontShowWelcome")?.checked;

  if(dontShow){
    localStorage.setItem("bongHideWelcome","1");
  }

  $("welcomeOverlay")?.classList.add("hidden");
}

function enterAndRandom(){
  enterBongHouse();

  setTimeout(()=>{
    randomCharacter();
  },180);
}

function resetWelcome(){
  localStorage.removeItem("bongHideWelcome");
  $("welcomeOverlay")?.classList.remove("hidden");
}

function randomCharacter(){
  if(!characters.length){
    showToast("Thư viện chưa có nhân vật nào hết á =)))");
    return;
  }

  const pick = characters[Math.floor(Math.random()*characters.length)];

  const result = $("randomResult");

  if(result){
    result.innerHTML = `Hôm nay là <b>${escapeHTML(pick.name)}</b> ♡`;
    result.classList.remove("show");

    requestAnimationFrame(()=>{
      requestAnimationFrame(()=>{
        result.classList.add("show");
      });
    });
  }

  showToast(`🎲 Bông bốc trúng ${pick.name}`);

  setTimeout(()=>{
    openProfile(pick.id);
  },420);
}

initWelcome();
tryOpenSharedCharacter();


/* =========================================================
   V8 — HERO RANDOM
   ========================================================= */

function randomCharacterFromHero(){
  if(!characters.length){
    showToast("Thư viện chưa có nhân vật nào hết á =)))");
    return;
  }

  const pick=characters[Math.floor(Math.random()*characters.length)];
  const text=$("heroRandomText");

  if(text){
    text.innerHTML=`Hôm nay Bông chọn <strong>${escapeHTML(pick.name)}</strong> cho bạn ♡`;
  }

  showToast(`🎲 Hôm nay là ${pick.name}`);

  setTimeout(()=>{
    openProfile(pick.id);
  },520);
}

/* keep old randomCharacter compatible if another old button calls it */
function randomCharacter(){
  randomCharacterFromHero();
}

/* Welcome V8 only enters the house. No random action here. */
function enterAndRandom(){
  enterBongHouse();
}



/* =========================================================
   V9 — COMMUNITY REVIEWS
   ========================================================= */

async function loadReviewStats(){
  if(!sb)return;

  const {data,error}=await sb
    .from("character_reviews")
    .select(`
      character_key,
      overall,
      love_rating,
      realism_rating,
      chemistry_rating,
      story_rating
    `);

  if(error){
    console.error("review stats",error);
    return;
  }

  const grouped={};

  for(const r of (data || [])){
    if(!grouped[r.character_key]){
      grouped[r.character_key]={
        count:0,
        total:0,
        love:0,
        realism:0,
        chemistry:0,
        story:0
      };
    }

    const g=grouped[r.character_key];
    g.count++;
    g.total+=Number(r.overall || 0);
    g.love+=Number(r.love_rating || 0);
    g.realism+=Number(r.realism_rating || 0);
    g.chemistry+=Number(r.chemistry_rating || 0);
    g.story+=Number(r.story_rating || 0);
  }

  reviewStats={};

  Object.entries(grouped).forEach(([key,g])=>{
    reviewStats[key]={
      count:g.count,
      avg:g.count ? g.total/g.count : 0,
      love:g.count ? g.love/g.count : 0,
      realism:g.count ? g.realism/g.count : 0,
      chemistry:g.count ? g.chemistry/g.count : 0,
      story:g.count ? g.story/g.count : 0
    };
  });

  renderAll();

  if(currentId){
    renderProfileReviewOverview(currentId);
  }
}

function metricBar(label,value){
  const pct=Math.max(0,Math.min(100,(Number(value || 0)/5)*100));

  return `
    <div class="review-metric">
      <span class="review-metric-name">${escapeHTML(label)}</span>
      <div class="review-metric-bar">
        <div class="review-metric-fill" style="width:${pct}%"></div>
      </div>
      <span class="review-metric-score">${Number(value || 0).toFixed(1)}</span>
    </div>
  `;
}

function renderProfileReviewOverview(characterKey){
  const stat=reviewStats[characterKey];

  if(!stat || !stat.count){
    $("profileReviewScore").textContent="—";
    $("profileReviewCount").textContent="Chưa có đánh giá";
    $("profileReviewBreakdown").innerHTML=
      `<div class="review-empty">Chưa đủ dữ liệu để chấm điểm.</div>`;
    return;
  }

  $("profileReviewScore").textContent=stat.avg.toFixed(1);
  $("profileReviewCount").textContent=
    `${stat.count} đánh giá`;

  $("profileReviewBreakdown").innerHTML=
    metricBar("Cách yêu",stat.love)+
    metricBar("Độ chân thật",stat.realism)+
    metricBar("Chemistry",stat.chemistry)+
    metricBar("Cốt truyện",stat.story);
}

async function loadCharacterReviews(characterKey){
  renderProfileReviewOverview(characterKey);

  if(!sb){
    return;
  }

  const {data,error}=await sb
    .from("character_reviews")
    .select(`
      id,
      user_id,
      reviewer_name,
      love_rating,
      realism_rating,
      chemistry_rating,
      story_rating,
      overall,
      comment,
      tips,
      improvement,
      admin_reply,
      admin_reply_at,
      created_at,
      updated_at
    `)
    .eq("character_key",characterKey)
    .order("created_at",{ascending:false})
    .limit(30);

  if(error){
    console.error("reviews fetch",error);
    $("profileReviewList").innerHTML=
      `<div class="review-empty">Chưa tải được review.</div>`;
    return;
  }

  currentProfileReviews=data || [];
  const ids=currentProfileReviews.map(r=>r.id);
  bnlReviewReplies=[];
  bnlReviewImages=[];
  if(ids.length){
    const [repliesResult,imagesResult]=await Promise.all([
      sb.from("bnl_review_replies").select("id,review_id,user_id,display_name,body,created_at").in("review_id",ids).order("created_at",{ascending:true}).limit(300),
      sb.from("bnl_review_images").select("id,review_id,user_id,storage_path,created_at").in("review_id",ids).order("created_at",{ascending:true}).limit(90)
    ]);
    if(!repliesResult.error)bnlReviewReplies=repliesResult.data || [];
    if(!imagesResult.error)bnlReviewImages=imagesResult.data || [];
  }
  renderPublicReviewList();

  myCurrentReview=
    authSession?.user
    ? currentProfileReviews.find(r=>r.user_id===authSession.user.id) || null
    : null;
}

function renderPublicReviewList(){
  const list=$("profileReviewList");

  if(!list)return;

  if(!currentProfileReviews.length){
    list.innerHTML=
      `<div class="review-empty">Chưa có ai review anh này hết á =)))</div>`;
    return;
  }

  list.innerHTML=currentProfileReviews.map(r=>{
    const comment=r.comment?.trim();
    const tips=r.tips?.trim();
    const improvement=r.improvement?.trim();

    return `
      <article class="public-review-card">
        <div class="public-review-top">
          <div>
            <div class="public-review-name">${escapeHTML(r.reviewer_name || "Người dùng")}</div>
            <div class="public-review-date">
              ${new Date(r.created_at).toLocaleDateString("vi-VN")}
            </div>
          </div>

          <div class="public-review-score">
            ♥ ${Number(r.overall).toFixed(1)}/5
          </div>
        </div>

        <div class="public-review-metrics">
          <span class="public-review-chip">Cách yêu ${r.love_rating}/5</span>
          <span class="public-review-chip">Chân thật ${r.realism_rating}/5</span>
          <span class="public-review-chip">Chemistry ${r.chemistry_rating}/5</span>
          <span class="public-review-chip">Cốt truyện ${r.story_rating}/5</span>
        </div>

        ${
          comment
          ? `<div class="public-review-text">${escapeHTML(comment)}</div>`
          : ""
        }

        ${
          tips
          ? `<div class="public-review-extra"><strong>Tips:</strong> ${escapeHTML(tips)}</div>`
          : ""
        }

        ${
          improvement
          ? `<div class="public-review-extra"><strong>Mong Bông cải thiện:</strong> ${escapeHTML(improvement)}</div>`
          : ""
        }

        ${bnlReviewImages.filter(i=>i.review_id===r.id).slice(0,3).map(i=>{
          const url=sb.storage.from(BNL_REVIEW_BUCKET).getPublicUrl(i.storage_path).data.publicUrl;
          return `<button type="button" class="bnl-chat-image-button" onclick="bnlOpenReviewImage('${encodeURIComponent(url)}')" aria-label="Xem ảnh chat"><img src="${escapeHTML(url)}" alt="Ảnh chat trong review" loading="lazy" decoding="async"></button>`;
        }).length ? `<div class="bnl-chat-image-grid">${bnlReviewImages.filter(i=>i.review_id===r.id).slice(0,3).map(i=>{
          const url=sb.storage.from(BNL_REVIEW_BUCKET).getPublicUrl(i.storage_path).data.publicUrl;
          return `<button type="button" class="bnl-chat-image-button" onclick="bnlOpenReviewImage('${encodeURIComponent(url)}')" aria-label="Xem ảnh chat"><img src="${escapeHTML(url)}" alt="Ảnh chat trong review" loading="lazy" decoding="async"></button>`;
        }).join("")}</div>` : ""}

        ${
          (r.admin_reply || "").trim()
          ? `<div class="public-review-reply">
              <div class="public-review-reply-head">🌸 Bông trả lời${r.admin_reply_at ? ` · ${new Date(r.admin_reply_at).toLocaleDateString("vi-VN")}` : ""}</div>
              <div class="public-review-reply-text">${escapeHTML(r.admin_reply)}</div>
            </div>`
          : ""
        }
        <div class="bnl-review-thread">
          <button type="button" class="bnl-reply-toggle" onclick="bnlToggleReply('${r.id}')">💬 ${bnlReviewReplies.filter(x=>x.review_id===r.id).length} trả lời · Viết trả lời</button>
          <div class="bnl-reply-panel hidden" id="bnlReply_${r.id}">
            <div class="bnl-reply-items">${bnlReviewReplies.filter(x=>x.review_id===r.id).map(x=>`
              <div class="bnl-reply-item"><div><strong>${escapeHTML(x.display_name)}</strong> <small>${new Date(x.created_at).toLocaleDateString('vi-VN')}</small></div>
              <div>${escapeHTML(x.body)}</div>
              ${authSession?.user?.id===x.user_id || isAdminSession() ? `<button type="button" onclick="bnlDeleteReply('${x.id}')">Xóa</button>` : ""}
              </div>`).join("") || '<p class="bnl-reply-empty">Chưa có câu trả lời nào ♡</p>'}</div>
            ${authSession?.user ? `<div class="bnl-reply-compose"><textarea id="bnlReplyText_${r.id}" maxlength="500" rows="2" placeholder="Trả lời review này... (tối đa 500 ký tự)"></textarea><button type="button" onclick="bnlSendReply('${r.id}')">Gửi ♡</button></div>` : '<p class="bnl-reply-empty">Đăng nhập để trả lời nha ♡</p>'}
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function bnlToggleReply(id){
  document.getElementById('bnlReply_'+id)?.classList.toggle('hidden');
}
async function bnlSendReply(reviewId){
  if(!sb || !authSession?.user){showToast('Đăng nhập để trả lời nha ♡');return;}
  const field=document.getElementById('bnlReplyText_'+reviewId);
  const body=field?.value.trim();
  if(!body || body.length>500){showToast('Viết từ 1 đến 500 ký tự nha ♡');return;}
  const {error}=await sb.from('bnl_review_replies').insert({review_id:reviewId,user_id:authSession.user.id,display_name:(currentProfile?.display_name || currentProfile?.username || 'Người dùng').slice(0,100),body});
  if(error){showToast('Chưa gửi được: '+error.message);return;}
  const opened=reviewId;
  await loadCharacterReviews(currentId);
  document.getElementById('bnlReply_'+opened)?.classList.remove('hidden');
}
async function bnlDeleteReply(id){
  if(!authSession?.user || !confirm('Xóa câu trả lời này?'))return;
  const {error}=await sb.from('bnl_review_replies').delete().eq('id',id);
  if(error){showToast('Chưa xóa được trả lời');return;}
  await loadCharacterReviews(currentId);
}
function bnlOpenReviewImage(encoded){
  const url=decodeURIComponent(encoded);
  const overlay=document.createElement('div');
  overlay.className='bnl-review-image-overlay';
  overlay.setAttribute('role','dialog');
  overlay.setAttribute('aria-label','Xem ảnh chat');
  overlay.innerHTML=`<button type="button" aria-label="Đóng ảnh">×</button><img alt="Ảnh chat phóng to" src="${escapeHTML(url)}">`;
  overlay.addEventListener('click',()=>overlay.remove());
  document.body.appendChild(overlay);
}
function bnlRenderImageDraft(){
  const area=document.getElementById('bnlReviewImagePreview');
  if(!area)return;
  const existing=bnlReviewImages.filter(x=>x.review_id===myCurrentReview?.id);
  area.innerHTML=existing.map(x=>{
    const url=sb.storage.from(BNL_REVIEW_BUCKET).getPublicUrl(x.storage_path).data.publicUrl;
    return `<div class="bnl-review-thumb"><img src="${escapeHTML(url)}" loading="lazy" alt="Ảnh chat đã đăng"><button type="button" onclick="bnlRemoveSavedImage('${x.id}')" aria-label="Xóa ảnh">×</button></div>`;
  }).join('')+bnlPendingReviewImages.map((x,i)=>`<div class="bnl-review-thumb"><img src="${x.preview}" alt="Ảnh chat mới"><button type="button" onclick="bnlRemovePendingImage(${i})" aria-label="Bỏ ảnh">×</button></div>`).join('');
  const input=document.getElementById('bnlReviewImageInput');
  if(input)input.disabled=existing.length+bnlPendingReviewImages.length>=3;
}
function bnlRemovePendingImage(i){
  URL.revokeObjectURL(bnlPendingReviewImages[i].preview);
  bnlPendingReviewImages.splice(i,1);
  bnlRenderImageDraft();
}
async function bnlRemoveSavedImage(id){
  if(!confirm('Xóa ảnh chat này khỏi review?'))return;
  const item=bnlReviewImages.find(x=>x.id===id);
  if(!item || item.user_id!==authSession?.user?.id)return;
  const {error}=await sb.from('bnl_review_images').delete().eq('id',id).eq('user_id',authSession.user.id);
  if(error){showToast('Chưa xóa được ảnh');return;}
  await sb.storage.from(BNL_REVIEW_BUCKET).remove([item.storage_path]);
  bnlReviewImages=bnlReviewImages.filter(x=>x.id!==id);
  bnlRenderImageDraft();
}
async function bnlCompressChatImage(file){
  if(!file.type.startsWith('image/'))throw Error('Chỉ chọn ảnh nha ♡');
  if(file.size>12*1024*1024)throw Error('Ảnh gốc tối đa 12 MB nha ♡');
  const bitmap=await createImageBitmap(file);
  const scale=Math.min(1,1200/Math.max(bitmap.width,bitmap.height));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(bitmap.width*scale));
  canvas.height=Math.max(1,Math.round(bitmap.height*scale));
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
  bitmap.close?.();
  let quality=.84,blob;
  do{
    blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/webp',quality));
    quality-=.1;
  }while(blob && blob.size>950000 && quality>=.34);
  if(!blob || blob.size>1048576)throw Error('Ảnh vẫn quá lớn, chọn ảnh nhỏ hơn nha ♡');
  return blob;
}
async function bnlChooseReviewImages(input){
  const existing=bnlReviewImages.filter(x=>x.review_id===myCurrentReview?.id).length;
  const room=3-existing-bnlPendingReviewImages.length;
  const files=Array.from(input.files || []);
  input.value='';
  if(files.length>room){showToast('Mỗi review tối đa 3 ảnh nha ♡');return;}
  for(const file of files){
    try{
      const blob=await bnlCompressChatImage(file);
      bnlPendingReviewImages.push({blob,preview:URL.createObjectURL(blob)});
    }catch(e){showToast(e.message);}
  }
  bnlRenderImageDraft();
}

function resetReviewDraft(){
  reviewDraft={
    love_rating:5,
    realism_rating:5,
    chemistry_rating:5,
    story_rating:5
  };

  $("reviewComment").value="";
  $("reviewTips").value="";
  $("reviewImprovement").value="";
  bnlPendingReviewImages.forEach(x=>URL.revokeObjectURL(x.preview));
  bnlPendingReviewImages=[];
  bnlRenderImageDraft();
  setAuthMessage("reviewMessage","");
}

async function openReviewModal(){
  if(!backendReady || !authSession?.user){
    showToast("Đăng nhập trước rồi review nha ♡");
    openAuth();
    return;
  }

  const c=findChar(currentId);

  if(!c)return;

  $("reviewCharacterName").textContent=c.name;

  resetReviewDraft();

  $("playedQuestion").classList.remove("hidden");
  $("reviewForm").classList.add("hidden");
  $("reviewNotPlayed").classList.add("hidden");
  $("reviewDeleteButton").classList.add("hidden");

  const {data,error}=await sb
    .from("character_reviews")
    .select("*")
    .eq("character_key",currentId)
    .eq("user_id",authSession.user.id)
    .maybeSingle();

  if(!error && data){
    myCurrentReview=data;

    reviewDraft={
      love_rating:data.love_rating,
      realism_rating:data.realism_rating,
      chemistry_rating:data.chemistry_rating,
      story_rating:data.story_rating
    };

    $("reviewComment").value=data.comment || "";
    $("reviewTips").value=data.tips || "";
    $("reviewImprovement").value=data.improvement || "";
    $("reviewDeleteButton").classList.remove("hidden");

    setPlayedStatus(true,false);
  }else{
    myCurrentReview=null;
  }

  $("reviewOverlay").classList.add("show");
  bnlRenderImageDraft();
  renderHeartPickers();
}

function setPlayedStatus(played,rerender=true){
  $("playedQuestion").classList.add("hidden");

  if(!played){
    $("reviewForm").classList.add("hidden");
    $("reviewNotPlayed").classList.remove("hidden");
    return;
  }

  $("reviewNotPlayed").classList.add("hidden");
  $("reviewForm").classList.remove("hidden");

  if(rerender){
    renderHeartPickers();
  }
}

function renderHeartPickers(){
  document.querySelectorAll(".heart-picker").forEach(container=>{
    const field=container.dataset.field;
    const value=Number(reviewDraft[field] || 5);

    container.innerHTML=[1,2,3,4,5].map(n=>`
      <button
        type="button"
        class="heart-rate-btn ${n<=value ? "active" : ""}"
        onclick="setReviewRating('${field}',${n})"
        aria-label="${n}/5"
      >♥</button>
    `).join("");
  });

  updateReviewLiveScore();
}

function setReviewRating(field,value){
  reviewDraft[field]=value;
  renderHeartPickers();
}

function updateReviewLiveScore(){
  const values=[
    reviewDraft.love_rating,
    reviewDraft.realism_rating,
    reviewDraft.chemistry_rating,
    reviewDraft.story_rating
  ].map(Number);

  const avg=values.reduce((a,b)=>a+b,0)/values.length;

  $("reviewLiveScore").textContent=avg.toFixed(1);
}

async function submitReview(){
  if(!sb || !authSession?.user){
    showToast("Đăng nhập trước nha.");
    return;
  }

  const reviewerName=
    currentProfile?.display_name ||
    currentProfile?.username ||
    "Người dùng";

  const payload={
    character_key:currentId,
    user_id:authSession.user.id,
    reviewer_name:reviewerName,
    played:true,
    love_rating:Number(reviewDraft.love_rating),
    realism_rating:Number(reviewDraft.realism_rating),
    chemistry_rating:Number(reviewDraft.chemistry_rating),
    story_rating:Number(reviewDraft.story_rating),
    comment:$("reviewComment").value.trim(),
    tips:$("reviewTips").value.trim(),
    improvement:$("reviewImprovement").value.trim()
  };

  setAuthMessage("reviewMessage","Đang lưu review...");

  // Khi sửa review, UPDATE đúng các trường của người chơi để bảo toàn phản hồi của Bông.
  // Không dùng upsert vì giá trị mặc định lúc INSERT có thể ghi đè admin_reply.
  const query = myCurrentReview?.id
    ? sb.from("character_reviews").update(payload)
        .eq("id",myCurrentReview.id).eq("user_id",authSession.user.id)
    : sb.from("character_reviews").insert(payload);
  const {data:savedRows,error}=await query.select('id');

  if(error){
    console.error("review upsert",error);
    setAuthMessage(
      "reviewMessage",
      `Chưa lưu được review: ${error.message}`,
      "error"
    );
    return;
  }

  const reviewId=savedRows?.[0]?.id || myCurrentReview?.id;
  let uploadFailures=0;
  if(reviewId && bnlPendingReviewImages.length){
    setAuthMessage('reviewMessage','Đang tải ảnh chat lên...');
    for(const item of bnlPendingReviewImages){
      const path=`${authSession.user.id}/${reviewId}/${crypto.randomUUID()}.webp`;
      const uploaded=await sb.storage.from(BNL_REVIEW_BUCKET).upload(path,item.blob,{contentType:'image/webp',upsert:false,cacheControl:'31536000'});
      if(uploaded.error){uploadFailures++;continue;}
      const added=await sb.from('bnl_review_images').insert({review_id:reviewId,user_id:authSession.user.id,storage_path:path});
      if(added.error){uploadFailures++;await sb.storage.from(BNL_REVIEW_BUCKET).remove([path]);}
    }
  }
  bnlPendingReviewImages.forEach(x=>URL.revokeObjectURL(x.preview));
  bnlPendingReviewImages=[];
  setAuthMessage('reviewMessage',uploadFailures ? `Review đã lưu nhưng ${uploadFailures} ảnh chưa tải được.` : 'Đã đăng đánh giá ♡',uploadFailures?'error':'success');

  await loadReviewStats();
  await loadCharacterReviews(currentId);
  await refreshBnlUnlockStatus();

  setTimeout(()=>{
    closeOverlay("reviewOverlay");
    showToast(uploadFailures ? 'Review đã lên, có ảnh chưa tải được ♡' : 'Review lên sóng rồi ♡');
  },450);
}

async function deleteMyReview(){
  if(!sb || !authSession?.user || !currentId)return;

  if(!confirm("Xóa review của bạn cho nhân vật này nha?")){
    return;
  }

  const {error}=await sb
    .from("character_reviews")
    .delete()
    .eq("character_key",currentId)
    .eq("user_id",authSession.user.id);

  if(error){
    setAuthMessage(
      "reviewMessage",
      "Chưa xóa được review.",
      "error"
    );
    return;
  }

  myCurrentReview=null;
  closeOverlay("reviewOverlay");
  await loadReviewStats();
  await loadCharacterReviews(currentId);
  showToast("Đã xóa review.");
}

/* ADMIN REVIEWS */

async function renderAdminReviews(){
  const list=$("adminReviewsList");

  if(!list || !sb || !isAdminSession())return;

  const {data,error}=await sb
    .from("character_reviews")
    .select(`
      id,
      character_key,
      reviewer_name,
      overall,
      love_rating,
      realism_rating,
      chemistry_rating,
      story_rating,
      comment,
      tips,
      improvement,
      admin_reply,
      admin_reply_at,
      created_at
    `)
    .order("created_at",{ascending:false})
    .limit(300);

  if(error){
    console.error("admin reviews",error);
    list.innerHTML=
      `<div class="admin-empty">Không tải được đánh giá.</div>`;
    return;
  }

  $("adminReviewCount").textContent=data?.length || 0;

  if(!data?.length){
    list.innerHTML=
      `<div class="admin-empty">Chưa có review nào ♡</div>`;
    return;
  }

  list.innerHTML=data.map(r=>{
    const c=findChar(r.character_key);
    const characterName=c?.name || r.character_key;

    return `
      <article class="admin-message-card">
        <div class="admin-message-top">
          <div>
            <div class="admin-message-name">${escapeHTML(r.reviewer_name || "Người dùng")}</div>
            <div class="admin-review-character">${escapeHTML(characterName)} · ♥ ${Number(r.overall).toFixed(1)}/5</div>
          </div>

          <div class="admin-message-time">
            ${new Date(r.created_at).toLocaleString("vi-VN")}
          </div>
        </div>

        <div class="admin-review-grid">
          <span class="public-review-chip">Yêu ${r.love_rating}</span>
          <span class="public-review-chip">Thật ${r.realism_rating}</span>
          <span class="public-review-chip">Chemistry ${r.chemistry_rating}</span>
          <span class="public-review-chip">Story ${r.story_rating}</span>
        </div>

        ${
          r.comment
          ? `<div class="admin-message-text">${escapeHTML(r.comment)}</div>`
          : ""
        }

        ${
          r.tips
          ? `<div class="public-review-extra"><strong>Tips:</strong> ${escapeHTML(r.tips)}</div>`
          : ""
        }

        ${
          r.improvement
          ? `<div class="public-review-extra"><strong>Góp ý:</strong> ${escapeHTML(r.improvement)}</div>`
          : ""
        }

        <div class="admin-review-reply-box">
          <label class="admin-reply-label">Trả lời review này</label>
          <textarea class="admin-reply-textarea" id="adminReply_${r.id}" placeholder="Viết phản hồi của Bông cho review này...">${escapeHTML(r.admin_reply || "")}</textarea>
          <div class="admin-reply-meta">${r.admin_reply_at ? `Đã trả lời: ${new Date(r.admin_reply_at).toLocaleString("vi-VN")}` : `Chưa có phản hồi từ Bông.`}</div>
        </div>

        <div class="admin-card-actions">
          <button onclick="adminReplyReview('${r.id}')">Lưu phản hồi</button>
          <button onclick="adminDeleteReview('${r.id}')">Xóa review</button>
        </div>
      </article>
    `;
  }).join("");
}

async function adminReplyReview(id){
  if(!sb || !isAdminSession())return;

  const el=$("adminReply_"+id);
  if(!el)return;

  const reply=(el.value || "").trim();
  if(reply.length>1200){
    showToast("Phản hồi tối đa 1200 ký tự nha.");
    return;
  }

  const payload={
    admin_reply: reply,
    admin_reply_at: reply ? new Date().toISOString() : null
  };

  const {error}=await sb
    .from("character_reviews")
    .update(payload)
    .eq("id",id);

  if(error){
    console.error("admin reply review",error);
    showToast("Chưa lưu được phản hồi.");
    return;
  }

  showToast(reply ? "Đã lưu phản hồi của Bông." : "Đã xóa phản hồi.");
  await renderAdminReviews();
  if(currentId){
    await loadCharacterReviews(currentId);
  }
}

async function adminDeleteReview(id){
  if(!sb || !isAdminSession())return;

  if(!confirm("Xóa review này khỏi cộng đồng?")){
    return;
  }

  const {error}=await sb
    .from("character_reviews")
    .delete()
    .eq("id",id);

  if(error){
    showToast("Chưa xóa được review.");
    return;
  }

  showToast("Đã xóa review.");
  await renderAdminReviews();
  await loadReviewStats();

  if(currentId){
    await loadCharacterReviews(currentId);
  }
}


/* =========================================================
   V10 — CHARACTER LINK WAITLIST + EMAIL NOTIFICATIONS
   ========================================================= */
async function loadCharacterLinks(){
  if(!sb)return;
  const {data,error}=await sb.rpc("bnl_link_availability");
  if(error){
    console.error("BNL V2: link availability unavailable; install private SQL before deploying V2",error);
    showToast("Không kiểm tra được trạng thái link. Báo Bông kiểm tra cấu hình nha ♡");
    return;
  }
  characterLinkOverrides={};
  for(const c of characters)c.ggai="";
  for(const row of (data || [])){
    characterLinkOverrides[row.character_key]=Boolean(row.available);
    const c=findChar(row.character_key);
    if(c)c.ggai=row.available ? "__BNL_LOCKED__" : "";
  }
  renderAll();
}

async function loadNotificationCounts(){
  if(!sb)return;
  const {data,error}=await sb.rpc("get_character_notification_counts");
  if(error){console.error("notification counts",error);return;}
  notificationCounts={};
  for(const row of (data || []))notificationCounts[row.character_key]=Number(row.waiting_count || 0);
  renderAll();
}

let bnlFlowerRequest=0;
let bnlVipUnlimited=false;
const BNL_VIP_SENTINEL=2147483647;
function toggleBnlFlowerPanel(force){
  const panel=document.getElementById("bnlFlowerPanel");
  const button=document.getElementById("bnlFlowerButton");
  if(!panel)return;
  const open=typeof force==="boolean"?force:panel.classList.contains("hidden");
  panel.classList.toggle("hidden",!open);
  button?.setAttribute("aria-expanded",String(open));
  if(open)refreshBnlFlowerHistory();
}
async function refreshBnlFlowerHistory(){
  const list=document.getElementById("bnlFlowerHistory");
  if(!list)return;
  const request=++bnlFlowerRequest;
  const userId=authSession?.user?.id;
  if(!sb||!userId){list.textContent="Đăng nhập để xem lịch sử nha ♡";return;}
  list.textContent="Đang tải lịch sử...";
  const {data,error}=await sb.rpc("bnl_unlock_history");
  if(request!==bnlFlowerRequest||userId!==authSession?.user?.id)return;
  if(error){list.textContent="Chưa tải được lịch sử. Thử lại sau nha ♡";return;}
  const events=Array.isArray(data)?data:[];
  list.replaceChildren();
  if(!events.length){list.textContent="Chưa có lịch sử. Khám phá nhân vật đầu tiên nha ♡";return;}
  for(const item of events){
    const row=document.createElement("div");row.className="bnl-flower-event";
    const label=document.createElement("span");
    const c=findChar(item.character_key);
    label.textContent=(item.type==="review"?"🌸 +2 · Review ":"🔓 Đã mở · ")+(c?.name||item.character_key||"Nhân vật");
    const time=document.createElement("time");
    const d=new Date(item.at);time.textContent=Number.isNaN(d.getTime())?"":d.toLocaleDateString("vi-VN");
    row.append(label,time);list.appendChild(row);
  }
}
async function refreshBnlUnlockStatus(){
  const el=document.getElementById("bnlUnlockStatus");
  const badge=document.getElementById("bnlFlowerCount");
  const summary=document.getElementById("bnlFlowerSummary");
  const userId=authSession?.user?.id;
  if(!sb||!userId){
    bnlVipUnlimited=false;
    if(el)el.textContent="🎁 Đăng nhập để nhận 2 lượt mở khóa miễn phí. Feedback hợp lệ: +2 lượt.";
    if(badge)badge.textContent="2*";
    if(summary)summary.textContent="Đăng nhập để nhận 2 lượt miễn phí ♡";
    ++bnlFlowerRequest;
    const list=document.getElementById("bnlFlowerHistory");if(list)list.textContent="Đăng nhập để xem lịch sử nha ♡";
    return;
  }
  const {data,error}=await sb.rpc("bnl_unlock_balance");
  if(userId!==authSession?.user?.id)return;
  bnlVipUnlimited=!error&&Number(data)===BNL_VIP_SENTINEL;
  if(el)el.textContent=error?"Không tải được lượt mở khóa — báo Bông kiểm tra cấu hình nha ♡":bnlVipUnlimited?"🌸 VIP — Hoa vô hạn ♡":`🎁 Còn ${data} lượt mở khóa • Feedback hợp lệ: +2 lượt`;
  if(badge)badge.textContent=error?"—":bnlVipUnlimited?"∞":String(data);
  if(summary)summary.textContent=error?"Không tải được số lượt":bnlVipUnlimited?"Vì bạn là người Bông yêu quý, nên hoa dành cho bạn chẳng bao giờ cạn. Cứ thoải mái khám phá thế giới nhỏ này nhé ♡":"Bạn còn "+data+" 🌸 để mở nhân vật mới";
  const foot=document.getElementById("bnlFlowerFoot");
  bnlUpdateProfilePlayButton();
  if(foot)foot.textContent=bnlVipUnlimited?"🌸 Đặc quyền VIP: mở nhân vật không giới hạn, không trừ hoa · Lịch sử vẫn được lưu ♡":"Review hợp lệ: +2 🌸 · Mở lại nhân vật cũ: không trừ lượt";
  if(!document.getElementById("bnlFlowerPanel")?.classList.contains("hidden"))refreshBnlFlowerHistory();
}


// Branded confirmation; no browser-native alert/confirm and no literal \\n shown.
function bnlAskUnlockConfirmation(isVip){
  return new Promise(resolve=>{
    const backdrop=document.getElementById("bnlUnlockConfirm");
    const desc=document.getElementById("bnlConfirmDescription");
    const yes=document.getElementById("bnlConfirmAccept");
    const no=document.getElementById("bnlConfirmCancel");
    if(!backdrop||!desc||!yes||!no){resolve(false);return;}
    desc.textContent=isVip
      ? "Bạn là người Bông yêu quý nên có hoa vô hạn ♡\nMở nhân vật này sẽ không mất hoa.\n\nMình cùng chơi nhé?"
      : "Nếu đây là lần đầu mở nhân vật này, bạn sẽ dùng 1 🌸.\nNhân vật đã mở trước đó sẽ không bị trừ thêm.\n\nBạn muốn chơi ngay chứ?";
    const previousFocus=document.activeElement;
    let done=false;
    const finish=value=>{
      if(done)return;done=true;
      backdrop.hidden=true;
      yes.removeEventListener("click",accept);
      no.removeEventListener("click",cancel);
      backdrop.removeEventListener("click",outside);
      document.removeEventListener("keydown",keyDown,true);
      if(previousFocus&&typeof previousFocus.focus==="function")previousFocus.focus();
      resolve(value);
    };
    const accept=()=>finish(true);
    const cancel=()=>finish(false);
    const outside=e=>{if(e.target===backdrop)finish(false)};
    const keyDown=e=>{
      if(e.key==="Escape"){e.preventDefault();finish(false)}
      if(e.key==="Tab"){
        const first=no,last=yes;
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
      }
    };
    yes.addEventListener("click",accept);
    no.addEventListener("click",cancel);
    backdrop.addEventListener("click",outside);
    document.addEventListener("keydown",keyDown,true);
    backdrop.hidden=false;
    yes.focus();
  });
}

async function handleGgaiAction(){
  const c=findChar(currentId);if(!c)return;
  if(!c.ggai){openNotifyModal();return;}
  if(!sb || !authSession?.user){showToast("Đăng nhập để mở khóa nhân vật nha ♡");openAuth();return;}
  const accepted=await bnlAskUnlockConfirmation(bnlVipUnlimited);
  if(!accepted)return;
  // Open synchronously to avoid browser popup blockers after awaiting Supabase.
  const tab=window.open("about:blank","_blank");
  const {data,error}=await sb.rpc("bnl_unlock_character",{p_character_key:currentId});
  if(error || !data?.url){if(tab)tab.close();showToast(error?.message||"Không mở khóa được. Hãy thử lại ♡");return;}
  trackBongCharacter("chatbot_open",c);
  if(tab){tab.opener=null;tab.location.replace(data.url);}else window.location.href=data.url;
  refreshBnlUnlockStatus();
  bnlRefreshUnlockedCharacters();
  showToast(data.already_unlocked?"Nhân vật đã mở khóa từ trước ♡":bnlVipUnlimited?"VIP của Bông mở khóa thành công! Hoa vô hạn ♡":`Mở khóa thành công! Còn ${data.balance} lượt ♡`);
}

async function openNotifyModal(){
  if(!authSession?.user){showToast("Đăng nhập trước rồi Bông mới nhớ email được nha ♡");openAuth();return;}
  const c=findChar(currentId);if(!c)return;
  $("notifyCharacterName").textContent=c.name;
  setAuthMessage("notifyMessage","");
  $("notifyEmail").disabled=false;
  $("notifySubscribeButton").classList.remove("hidden");
  $("notifyUnsubscribeButton").classList.add("hidden");
  const remembered=localStorage.getItem("bongNotifyEmail") || "";
  $("notifyEmail").value=remembered;
  const {data,error}=await sb.from("character_notifications").select("id,email,notified_at").eq("character_key",currentId).eq("user_id",authSession.user.id).maybeSingle();
  if(!error && data){
    myNotificationSubscription=data;
    $("notifyEmail").value=data.email || remembered;
    $("notifySubscribeButton").textContent="✓ Đã đăng ký";
    $("notifyUnsubscribeButton").classList.remove("hidden");
  }else{
    myNotificationSubscription=null;
    $("notifySubscribeButton").textContent="🔔 Báo tui khi có link";
  }
  $("notifyOverlay").classList.add("show");
}

function validNotifyEmail(email){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);}

async function subscribeCharacterLink(){
  if(!sb || !authSession?.user){showToast("Đăng nhập trước nha.");return;}
  const email=$("notifyEmail").value.trim().toLowerCase();
  if(!validNotifyEmail(email)){setAuthMessage("notifyMessage","Email chưa đúng định dạng á.","error");return;}
  localStorage.setItem("bongNotifyEmail",email);
  setAuthMessage("notifyMessage","Đang lưu...");
  const {error}=await sb.from("character_notifications").upsert({character_key:currentId,user_id:authSession.user.id,email,notified_at:null},{onConflict:"user_id,character_key"});
  if(error){setAuthMessage("notifyMessage",`Chưa đăng ký được: ${error.message}`,"error");return;}
  setAuthMessage("notifyMessage","Đã đăng ký ♡ Có link Bông sẽ báo mail.","success");
  $("notifySubscribeButton").textContent="✓ Đã đăng ký";
  $("notifyUnsubscribeButton").classList.remove("hidden");
  await loadNotificationCounts();
}

async function unsubscribeCharacterLink(){
  if(!sb || !authSession?.user)return;
  const {error}=await sb.from("character_notifications").delete().eq("character_key",currentId).eq("user_id",authSession.user.id);
  if(error){setAuthMessage("notifyMessage","Chưa hủy được đăng ký.","error");return;}
  myNotificationSubscription=null;
  $("notifySubscribeButton").textContent="🔔 Báo tui khi có link";
  $("notifyUnsubscribeButton").classList.add("hidden");
  setAuthMessage("notifyMessage","Đã hủy đăng ký thông báo.","success");
  await loadNotificationCounts();
}

async function renderAdminLinks(){
  if(!isAdminSession())return;
  const select=$("adminNotifyCharacter");if(!select)return;
  await loadNotificationCounts();
  const sorted=[...characters].sort((a,b)=>a.name.localeCompare(b.name,"vi"));
  select.innerHTML=sorted.map(c=>`<option value="${escapeHTML(c.id)}">${escapeHTML(c.name)}</option>`).join("");
  syncAdminNotifyInfo();
}

function syncAdminNotifyInfo(){
  const id=$("adminNotifyCharacter")?.value;
  const c=findChar(id);if(!c)return;
  const count=Number(notificationCounts[id] || 0);
  $("adminNotifyUrl").value="";
  $("adminNotifySummary").innerHTML=`<strong>${escapeHTML(c.name)}</strong><br>🔔 ${count} người đang chờ link${c.ggai ? `<br>Link đã cấu hình (ẩn để bảo mật).` : `<br>Chưa có link GGAI.`}`;
}

async function publishCharacterLinkAndNotify(){
  if(!sb || !isAdminSession())return;
  const characterKey=$("adminNotifyCharacter").value;
  const c=findChar(characterKey);
  const ggaiUrl=$("adminNotifyUrl").value.trim();
  if(!c || !ggaiUrl.startsWith("http")){setAuthMessage("adminNotifyMessage","Điền link GGAI hợp lệ trước nha.","error");return;}
  setAuthMessage("adminNotifyMessage","Đang đăng link và gửi thông báo...");
  const {data:{session}}=await sb.auth.getSession();
  if(!session){setAuthMessage("adminNotifyMessage","Session Admin hết hạn, đăng nhập lại nha.","error");return;}
  const endpoint=`${window.BONG_SUPABASE_CONFIG.url}/functions/v1/notify-character-link`;
  const response=await fetch(endpoint,{method:"POST",headers:{"Authorization":`Bearer ${session.access_token}`,"apikey":window.BONG_SUPABASE_CONFIG.anonKey,"Content-Type":"application/json"},body:JSON.stringify({characterKey,characterName:c.name,ggaiUrl})});
  let result={};try{result=await response.json();}catch{}
  if(!response.ok){setAuthMessage("adminNotifyMessage",result.error || "Edge Function chưa chạy được.","error");return;}
  c.ggai="__BNL_LOCKED__";characterLinkOverrides[characterKey]=true;
  await loadCharacterLinks();await loadNotificationCounts();
  if(result.emailConfigured===false){
    setAuthMessage("adminNotifyMessage",`Đã lưu link ♡ Có ${result.pending || 0} người đang chờ, nhưng Resend chưa được cấu hình nên chưa gửi mail.`,"success");
  }else{
    setAuthMessage("adminNotifyMessage",`Xong ♡ Đã gửi ${result.notified || 0} email${result.failed ? `, lỗi ${result.failed}` : ""}.`,"success");
  }
  syncAdminNotifyInfo();
}
