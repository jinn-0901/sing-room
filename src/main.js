import { startPracticeScoring } from "./scoring.js";

const $ = s => document.querySelector(s);
const load = (k, fallback=[]) => { try { return JSON.parse(localStorage.getItem(k) || JSON.stringify(fallback)); } catch { return fallback; } };
let songs=[], queue=load("sr-queue"), favs=load("sr-favs"), digits="", volume=10, mic=10, tempo=0, searchMode="제목", query="", activeCategory="전체곡", scoreSession=null, playerPaused=false, repeat=false, currentSong=null, seekPending=false;
const funcs=["최신곡","인기곡","애창곡","댄스곡","발라드","팝송","일본곡","중국곡","가요","OST","종교곡","동요","반주곡","뮤직비디오","녹음"];
const chars=["ㅂ","ㅈ","ㄷ","ㄱ","ㅅ","ㅇ","ㅁ","ㄴ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ","ㅏ","ㅓ","ㅗ","ㅜ","ㅡ","ㅣ","ㅐ","ㅔ","ㅑ","ㅕ","ㅛ","ㅠ","지움","완료"];
const escapeHTML=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function persist(){localStorage.setItem("sr-queue",JSON.stringify(queue));}
function status(msg){const el=$("#tv-status");if(el)el.textContent=msg;}
function sendPlayer(func,args=[]){const frame=$(".youtube-player");if(!frame?.contentWindow)return false;frame.contentWindow.postMessage(JSON.stringify({event:"command",func,args}),"*");return true;}
function update(){
 const values={"#queue-count":queue.length,"#remote-count":queue.length,"#remote-count-foot":queue.length,"#volume-value":volume,"#mic-value":mic,"#tempo-value":tempo>0?"+"+tempo:tempo};
 for(const [sel,v] of Object.entries(values)){const el=$(sel);if(el)el.textContent=v;}
}
function reserve(song){if(!queue.some(x=>x.id===song.id)){queue.push(song);persist();update();status("♪ "+song.title+" 예약 완료");}else status("이미 예약된 곡입니다.");renderScreen();}
function play(songOverride=null){
 const song=songOverride||(digits?songs.find(s=>s.number===digits):queue[0]);
 if(!song){status("선곡할 곡이 없습니다.");return;}
 if(!song.youtubeId){status("♪ "+song.title+" · 재생 가능한 반주 영상이 아직 등록되지 않았습니다.");return;}
 currentSong=song;
 const scene=$(".video-scene"),loop=repeat?"&loop=1&playlist="+encodeURIComponent(song.youtubeId):"";
 scene.innerHTML='<iframe class="youtube-player" src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(song.youtubeId)+'?autoplay=1&playsinline=1&controls=1&rel=0&enablejsapi=1&origin='+encodeURIComponent(location.origin)+loop+'" title="SING ROOM accompaniment" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe><div class="video-caption" id="video-title"></div><div class="video-sub" id="video-subtitle"></div>';
 scene.classList.add("youtube-background");
 $("#video-title").textContent=song.title+" · "+song.artist;$("#video-subtitle").textContent="NOW PLAYING";
 if(!songOverride&&!digits&&queue[0]?.id===song.id){queue.shift();persist();}
 digits="";playerPaused=false;update();$("#screen-list").hidden=true;status("♪ "+song.title+" 재생 중");
}
function showScreen(category){activeCategory=category;query="";renderScreen();}
function initials(v){return Array.from(v).map(ch=>{const n=ch.charCodeAt(0)-44032;return n>=0&&n<=11171?String.fromCharCode(12593+Math.floor(n/588)):ch}).join("");}
function renderScreen(){
 const panel=$("#screen-list");if(!panel)return;
 const source=activeCategory==="예약곡"?queue:songs;
 const categoryMap={"인기곡":"인기곡","최신곡":"최신곡","댄스곡":"댄스곡","발라드":"발라드","팝송":"팝송","OST":"OST"};
 const items=source.filter(s=>{
  if(activeCategory==="애창곡"&&!favs.includes(s.id))return false;
  if(categoryMap[activeCategory]&&s.category!==categoryMap[activeCategory]&&s.tag!==categoryMap[activeCategory])return false;
  if(query){const q=query.toLowerCase();const target=searchMode==="가수"?s.artist:searchMode==="제목"?s.title:s.title+" "+s.artist;if(!s.number.includes(q)&&!target.toLowerCase().includes(q)&&!initials(target).includes(q))return false;}
  return true;
 });
 panel.innerHTML='<div class="screen-list-head"><div><b>'+escapeHTML(activeCategory)+'</b><div class="screen-query">'+(query?'검색: '+escapeHTML(query):'곡을 선택하면 TV에서 재생됩니다.')+'</div></div><button data-screen-close>닫기 ✕</button></div><div class="screen-list-rows">'+(items.length?items.map(s=>'<div class="screen-song"><code>'+escapeHTML(s.number)+'</code><strong>'+escapeHTML(s.title)+'</strong><span>'+escapeHTML(s.artist)+'</span><button class="screen-play-link" data-screen-play="'+escapeHTML(s.id)+'" '+(!s.youtubeId?'disabled title="재생 영상 미등록"':'')+'>선곡</button><button data-screen-reserve="'+escapeHTML(s.id)+'">예약</button><button data-screen-fav="'+escapeHTML(s.id)+'">'+(favs.includes(s.id)?"★":"☆")+'</button></div>').join(""):'<div class="screen-empty">검색 결과가 없습니다.</div>')+'</div>';
 panel.hidden=false;
}
function addDigit(n){digits=(digits+n).slice(-5);query=digits;searchMode="제목";activeCategory="전체곡";renderScreen();status("♪ 곡 번호 "+digits);}
function scorePanel(){return '<div id="score-panel" class="score-panel" hidden><div class="score-panel-head"><b>보컬 연습 점수</b><button data-score-close>닫기</button></div><p id="score-message">마이크 권한을 허용하고 시작을 누르세요.</p><div class="score-live"><strong id="live-score">--</strong><span>연습 점수</span></div><div id="score-detail" class="score-detail"></div><button id="score-toggle" data-score-toggle>측정 시작</button><small>실제 반주 멜로디와 음정을 대조하는 노래방 채점이 아니라, 마이크 음성의 발성 유지·음정 변화·음량 안정도를 분석하는 연습 점수입니다.</small></div>'}
async function toggleScoring(){
 const panel=$("#score-panel");panel.hidden=false;
 if(scoreSession){const result=await scoreSession.stop();scoreSession=null;$("#score-toggle").textContent="다시 측정";$("#score-message").textContent="측정 완료 · 이 기기에 결과를 저장했습니다.";$("#live-score").textContent=result.score+"점";$("#score-detail").innerHTML='<span>발성 유지 '+result.continuity+'%</span><span>음정 안정 '+result.stability+'%</span><span>음량 안정 '+result.volume+'%</span>';const history=load("sr-score-history");history.unshift({score:result.score,date:new Date().toISOString(),song:currentSong?.title||"자유 연습",...result});localStorage.setItem("sr-score-history",JSON.stringify(history.slice(0,50)));status("♪ 연습 점수 "+result.score+"점");return;}
 try{scoreSession=await startPracticeScoring(result=>{const el=$("#live-score");if(el)el.textContent=result.score+"점";},mic);$("#score-toggle").textContent="측정 종료";$("#score-message").textContent="노래를 부른 뒤 측정 종료를 누르세요.";status("♪ 마이크 분석 중");}
 catch(err){$("#score-message").textContent=err.message||"마이크를 사용할 수 없습니다. 브라우저 권한을 확인해주세요." ;$("#score-toggle").textContent="다시 시도";scoreSession=null;}
}
function renderApp(){
 $("#root").innerHTML='<div class="machine"><header><div class="brand"><strong>SING ROOM</strong><small>DIGITAL KARAOKE SYSTEM</small></div><span class="online">● ONLINE　MUSIC SYSTEM</span></header><section class="tv"><div class="tv-head"><span id="tv-status">♪ SING ROOM · 선곡 대기 중</span></div><div class="tv-main"><div class="video-scene"><div class="video-caption" id="video-title">SING ROOM</div><div class="video-sub" id="video-subtitle">MUSIC VIDEO SCREEN</div></div><div class="screen-list" id="screen-list" hidden></div>'+scorePanel()+'</div><div class="tv-foot"><span>예약 <b id="queue-count">0</b>곡</span><span>반주 <b id="volume-value">10</b></span><span>마이크 <b id="mic-value">10</b></span><span>속도 <b id="tempo-value">0</b></span></div></section><section class="console remote-only"><aside class="remote"><div class="remote-brand">SING ROOM <small>WIRELESS CONTROLLER</small></div><div class="remote-topkeys">'+funcs.map((t,i)=>'<button class="'+(i<8?"yellow":"")+'" data-fn="'+i+'">'+t+'</button>').join("")+'</div><div class="remote-number-area"><div class="number-pad">'+["1","2","3","4","5","6","7","8","9","취소","0","시작"].map(n=>'<button data-number="'+n+'" class="'+(n==="시작"?"start":n==="취소"?"cancel":"")+'">'+n+'</button>').join("")+'</div></div><div class="remote-midkeys"><div class="remote-adjust-grid"><div class="adjust-group"><b>반주</b><button data-adjust="volume:1">＋</button><button data-adjust="volume:-1">－</button></div><div class="adjust-group"><b>마이크 감도</b><button data-adjust="mic:1">＋</button><button data-adjust="mic:-1">－</button></div><div class="adjust-group"><b>재생 속도</b><button data-adjust="tempo:1">＋</button><button data-adjust="tempo:-1">－</button></div></div><div class="remote-action-grid"><button data-action="예약 확인">예약 확인 <span id="remote-count">'+queue.length+'</span></button><button data-action="예약 취소">예약 취소</button><button data-action="전체 예약 취소">전체취소</button><button data-action="10초 이동">10초 이동</button><button data-action="반복">반복 OFF</button><button data-action="퍼펙트스코어">보컬 점수</button><button data-action="다음 곡">다음 곡</button><button data-action="일시정지">일시정지</button><button data-action="정지">정지</button></div></div><div class="remote-keyboard"><div class="keyboard-head">'+["제목","가수","가사","국가별"].map(t=>'<button data-mode="'+t+'">'+t+'</button>').join("")+'</div><div class="keyboard-grid">'+chars.map(t=>'<button data-char="'+t+'">'+t+'</button>').join("")+'</div></div><div class="remote-foot">예약 <span id="remote-count-foot">'+queue.length+'</span>곡　·　SING ROOM</div></aside></section><footer class="page-foot"><span>SING ROOM · PERSONAL KARAOKE UI</span><span>KARAOKE SYSTEM</span></footer></div>';
}
document.addEventListener("DOMContentLoaded",async()=>{
 renderApp();update();
 try{const response=await fetch("./data/songs/catalog.json");if(!response.ok)throw new Error();songs=await response.json();}catch{songs=[];status("곡 목록을 불러오지 못했습니다.");}
 status("♪ SING ROOM · 선곡 대기 중");
 document.addEventListener("click",async e=>{
  const b=e.target.closest("button");if(!b)return;
  if(b.dataset.number){const n=b.dataset.number;if(n==="취소"){digits="";query="";$("#screen-list").hidden=true;status("♪ 번호 입력 취소");}else if(n==="시작")play();else addDigit(n);}
  if(b.dataset.fn!==undefined){const t=funcs[+b.dataset.fn];if(t)showScreen(t);}
  if(b.hasAttribute("data-screen-close")){$("#screen-list").hidden=true;activeCategory="";}
  if(b.dataset.screenPlay){const s=songs.find(x=>x.id===b.dataset.screenPlay);if(s)play(s);}
  if(b.dataset.screenReserve){const s=songs.find(x=>x.id===b.dataset.screenReserve);if(s)reserve(s);}
  if(b.dataset.screenFav){const id=b.dataset.screenFav;favs=favs.includes(id)?favs.filter(x=>x!==id):[...favs,id];localStorage.setItem("sr-favs",JSON.stringify(favs));renderScreen();}
  if(b.dataset.action){
   const a=b.dataset.action;
   if(a==="보컬 점수"||a==="퍼펙트스코어")await toggleScoring();
   else if(a==="예약 확인")showScreen("예약곡");
   else if(a==="예약 취소"){if(queue.length){const s=queue.pop();persist();update();status(s.title+" 예약 취소");renderScreen();}else status("취소할 예약곡이 없습니다.");}
   else if(a==="전체 예약 취소"){queue=[];persist();update();renderScreen();status("예약곡 전체 취소");}
   else if(a==="일시정지"){if(sendPlayer(playerPaused?"playVideo":"pauseVideo")){playerPaused=!playerPaused;status(playerPaused?"일시정지":"재생 재개");}else status("재생 중인 곡이 없습니다.");}
   else if(a==="정지"){if(sendPlayer("stopVideo")){playerPaused=true;status("재생 정지");}else status("재생 중인 곡이 없습니다.");}
   else if(a==="10초 이동"){if(!sendPlayer("getCurrentTime"))status("재생 중인 곡이 없습니다.");else{seekPending=true;status("10초 이동");}}
   else if(a==="다음 곡"){if(queue.length)play();else status("다음 예약곡이 없습니다.");}
   else if(a==="반복"){repeat=!repeat;b.textContent="반복 "+(repeat?"ON":"OFF");if(currentSong)play(currentSong);else status("반복 "+(repeat?"설정":"해제"));}
  }
  if(b.dataset.adjust){const [k,d]=b.dataset.adjust.split(":");if(k==="volume"){volume=Math.max(0,Math.min(20,volume+Number(d)));sendPlayer("setVolume",[volume*5]);status("반주 음량 "+volume);}else if(k==="tempo"){const rates=[0.5,0.75,1,1.25,1.5,2],current=tempo+2,next=Math.max(0,Math.min(rates.length-1,current+Number(d)));tempo=next-2;sendPlayer("setPlaybackRate",[rates[next]]);status("재생 속도 "+rates[next]+"배");}else if(k==="mic"){mic=Math.max(0,Math.min(20,mic+Number(d)));status("마이크 감도 "+mic+" · 다음 측정부터 적용됩니다.");}update();}
  if(b.dataset.mode){searchMode=b.dataset.mode==="가수"?"가수":"제목";query="";digits="";activeCategory="전체곡";if(b.dataset.mode==="가사"||b.dataset.mode==="국가별")status("이 검색 방식은 곡 데이터가 준비되지 않았습니다. 제목 또는 가수 검색을 이용해주세요.");renderScreen();}
  if(b.dataset.char){const ch=b.dataset.char;if(ch==="지움")query=query.slice(0,-1);else if(ch==="완료"){renderScreen();return;}else query+=ch;digits="";activeCategory="전체곡";renderScreen();}
  if(b.hasAttribute("data-score-close"))$("#score-panel").hidden=true;
  if(b.hasAttribute("data-score-toggle"))await toggleScoring();
 });
 window.addEventListener("message",event=>{if(event.origin!=="https://www.youtube-nocookie.com"||!seekPending)return;let data;try{data=JSON.parse(event.data)}catch{return}if(data.event==="infoDelivery"&&Number.isFinite(data.info?.currentTime)){seekPending=false;sendPlayer("seekTo",[data.info.currentTime+10,true]);}});
});
