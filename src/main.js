const songs=[
["00123","밤편지","아이유","발라드","인기"],["00124","좋은 날","아이유","발라드","인기"],["00125","사건의 지평선","윤하","발라드","인기"],["00126","Dynamite","BTS","댄스","인기"],["00127","Hype Boy","NewJeans","댄스","신곡"],["00128","Ditto","NewJeans","댄스","인기"],["00129","여행","볼빨간사춘기","인디","인기"],["00130","아무노래","지코","댄스","인기"],["00131","첫눈처럼 너에게 가겠다","에일리","발라드","발라드"],["00132","벚꽃 엔딩","버스커 버스커","록","인기"],["00133","나는 반딧불","황가람","발라드","신곡"],["00134","Supernova","aespa","댄스","신곡"],["00135","한 페이지가 될 수 있게","DAY6","록","인기"],["00136","사랑은 늘 도망가","임영웅","발라드","인기"]
].map(([no,title,artist,genre,tag])=>({no,title,artist,genre,tag}));
const $=s=>document.querySelector(s);
const safeLoad=k=>{try{return JSON.parse(localStorage.getItem(k)||"[]")}catch{return []}};
let queue=safeLoad("sr-queue"),favs=safeLoad("sr-favs"),query="",tab="전체곡",genre="전체",digits="",volume=10,key=0,noticeTimer;
function save(){localStorage.setItem("sr-queue",JSON.stringify(queue));localStorage.setItem("sr-favs",JSON.stringify(favs))}
function notice(msg){const n=$("#tv-notice");n.innerHTML='<span>안내</span><b></b>';n.querySelector("b").textContent=msg;n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,2800)}
function renderSongs(){const list=songs.filter(s=>(!query||[s.no,s.title,s.artist].join(" ").toLowerCase().includes(query.toLowerCase()))&&(genre==="전체"||s.genre===genre)&&(tab==="전체곡"||(tab==="인기곡"&&s.tag==="인기")||(tab==="신곡"&&s.tag==="신곡")||(tab==="즐겨찾기"&&favs.includes(s.no))));$("#song-rows").innerHTML=list.map(s=>'<div class="song"><code>'+s.no+'</code><strong>'+s.title+'</strong><span>'+s.artist+'</span><div><button class="heart '+(favs.includes(s.no)?"on":"")+'" data-fav="'+s.no+'">♥</button><button class="reserve" data-reserve="'+s.no+'">예약</button></div></div>').join("");$("#result-count").textContent="검색 결과 "+list.length+"곡"}
function update(){ $("#queue-count").textContent=queue.length;$("#remote-count").textContent=queue.length;$("#volume-value").textContent=volume;$("#key-value").textContent=key>0?"+"+key:key;$("#digits").textContent=digits||"-----";renderSongs()}
function reserve(song){if(queue.some(x=>x.no===song.no)){notice("이미 예약된 곡입니다.");return}queue.push(song);save();update();notice(song.title+" 예약 완료")}
function play(){const song=digits?songs.find(s=>s.no.endsWith(digits)):queue[0];if(!song){notice("선곡할 곡이 없습니다.");return}$("#video-title").textContent=song.title+" · "+song.artist;$("#video-status").textContent="NOW PLAYING";if(!digits){queue.shift();save()}digits="";update();notice(song.title+" 선곡 완료")}
const functionKeys=["음정","템포","멜로디","에코","마이크","예약곡","영상","반주","간주","일시정지","선곡취소","전체취소"];
const lowerKeys=["ㅂ","ㅈ","ㄷ","ㄱ","ㅅ","ㅇ","ㅁ","ㄴ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ","ㅏ","ㅓ","ㅗ","ㅜ","ㅡ","ㅣ","지움","완료"];
document.addEventListener("DOMContentLoaded",()=>{
$("#root").innerHTML='<div class="machine"><header><div class="brand"><strong>SING ROOM</strong><small>DIGITAL KARAOKE SYSTEM</small></div><span class="online">● ONLINE　MUSIC SYSTEM</span></header><section class="tv"><div class="tv-head"><span>♪ SING ROOM MUSIC STATION</span><span>● MUSIC VIDEO</span></div><div class="tv-main"><div class="video-scene"><div class="video-caption" id="video-title">SING ROOM</div><div class="video-sub" id="video-status">MUSIC VIDEO SCREEN</div></div><div class="tv-notice" id="tv-notice"><span>안내</span><b>SING ROOM에 오신 것을 환영합니다.</b></div></div><div class="tv-foot"><span>예약 <b id="queue-count">0</b>곡</span><span>음량 <b id="volume-value">10</b></span><span>키 <b id="key-value">0</b></span><span>SING ROOM</span></div></section><nav id="main-tabs"><button class="active" data-tab="전체곡">⌕<br>곡 검색</button><button data-tab="인기곡">★<br>인기곡</button><button data-tab="신곡">NEW<br>신곡</button><button data-tab="즐겨찾기">♥<br>즐겨찾기</button></nav><section class="console"><div class="display"><div class="display-head"><b>● SING ROOM</b><span>SONG SELECT</span><span>PAGE 01</span></div><div class="toolbar"><div>'+["전체곡","인기곡","신곡","즐겨찾기"].map(t=>'<button data-tab="'+t+'">'+t+'</button>').join("")+'</div><select id="genre">'+["전체","발라드","댄스","록","인디"].map(g=>'<option>'+g+'</option>').join("")+'</select></div><div class="search"><span>곡명 / 가수 / 번호</span><input id="search-input" placeholder="검색어를 입력하세요"><button id="clear-search">초기화</button></div><div class="table"><div class="thead"><span>번호</span><span>곡 제목</span><span>가수</span><span>선곡</span></div><div class="rows" id="song-rows"></div></div><footer class="display-foot"><span id="result-count">검색 결과</span><span>SONG LIST</span></footer></div><aside class="remote"><div class="remote-brand">SING ROOM <small>WIRELESS CONTROLLER</small></div><div class="remote-topkeys">'+functionKeys.map((t,i)=>'<button class="'+(i%3===0?"yellow":"")+'" data-fn="'+i+'">'+t+'</button>').join("")+'</div><div class="remote-number-area"><div class="digits"><small>곡 번호</small><b id="digits">-----</b></div><div class="remote-navpad"><button id="back-digit">◀</button><button id="clear-digits">취소</button><button id="confirm-digit">확인</button><button id="zero-digit">▼</button></div><div class="number-pad">'+["1","2","3","4","5","6","7","8","9","취소","0","시작"].map(n=>'<button data-number="'+n+'" class="'+(n==="시작"?"start":n==="취소"?"cancel":"")+'">'+n+'</button>').join("")+'</div></div><div class="remote-midkeys"><button id="cancel-reserve">예약 취소</button><button class="yellow" id="show-reserve">예약 확인 (<span id="remote-count">0</span>)</button><button id="vol-down">음량－</button><button id="vol-up">음량＋</button><button id="key-down">키－</button><button id="key-up">키＋</button></div><div class="remote-keyboard"><div class="keyboard-head"><button data-mode="제목">제목</button><button data-mode="가수">가수</button><button data-mode="가사">가사</button><button data-mode="국가별">국가별</button></div><div class="keyboard-grid">'+lowerKeys.map(t=>'<button data-char="'+t+'">'+t+'</button>').join("")+'</div></div><div class="remote-foot">예약 <span id="remote-count-foot">0</span>곡　·　SING ROOM</div></aside></section><footer class="page-foot"><span>SING ROOM · PERSONAL KARAOKE UI</span><span>KARAOKE SYSTEM</span></footer></div>';
$("#tv-notice").hidden=false;noticeTimer=setTimeout(()=>$("#tv-notice").hidden=true,2800);
$("#search-input").addEventListener("input",e=>{query=e.target.value;renderSongs()});
$("#clear-search").onclick=()=>{$("#search-input").value="";query="";renderSongs()};
$("#genre").onchange=e=>{genre=e.target.value;renderSongs()};
document.addEventListener("click",e=>{
const t=e.target.closest("button");if(!t)return;
if(t.dataset.tab){tab=t.dataset.tab;document.querySelectorAll("[data-tab]").forEach(b=>b.classList.toggle("active",b.dataset.tab===tab));renderSongs()}
if(t.dataset.reserve){const s=songs.find(x=>x.no===t.dataset.reserve);if(s)reserve(s)}
if(t.dataset.fav){const no=t.dataset.fav;favs=favs.includes(no)?favs.filter(x=>x!==no):[...favs,no];save();renderSongs()}
if(t.dataset.number){const n=t.dataset.number;if(n==="취소")digits="";else if(n==="시작")play();else digits=(digits+n).slice(-5);update()}
if(t.id==="back-digit")digits=digits.slice(0,-1),update();
if(t.id==="clear-digits")digits="",update();
if(t.id==="confirm-digit")notice("입력한 곡 번호: "+(digits||"없음"));
if(t.id==="zero-digit")digits=(digits+"0").slice(-5),update();
if(t.id==="cancel-reserve"){if(!queue.length)notice("취소할 예약곡이 없습니다.");else{const s=queue.pop();save();update();notice(s.title+" 예약을 취소했습니다.")}}
if(t.id==="show-reserve")notice("현재 예약곡 "+queue.length+"곡");
if(t.id==="vol-down")volume=Math.max(0,volume-1),update();
if(t.id==="vol-up")volume=Math.min(20,volume+1),update();
if(t.id==="key-down")key=Math.max(-6,key-1),update();
if(t.id==="key-up")key=Math.min(6,key+1),update();
if(t.dataset.fn){const i=Number(t.dataset.fn);if(i===5)notice("예약곡 "+queue.length+"곡");else if(i===10){if(queue.length){queue.pop();save();update();notice("마지막 예약곡을 취소했습니다.")}else notice("취소할 예약곡이 없습니다.")}else if(i===11){queue=[];save();update();notice("예약곡을 모두 취소했습니다.")}else notice(functionKeys[i]+" 기능")}
if(t.dataset.char){const c=t.dataset.char;if(c==="지움")query=query.slice(0,-1);else if(c!=="완료")query+=c;$("#search-input").value=query;renderSongs();if(c==="완료")notice("검색을 적용했습니다.")}
if(t.dataset.mode)notice(t.dataset.mode+" 검색");
});
update();
});
