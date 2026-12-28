import { startPracticeScoring } from "./scoring.js";

const $ = s => document.querySelector(s);
const load = (k, fallback=[]) => { try { return JSON.parse(localStorage.getItem(k) || JSON.stringify(fallback)); } catch { return fallback; } };
let songs=[], queue=load("sr-queue"), favs=load("sr-favs"), digits="", volume=10, mic=10, key=0, tempo=0, echo=5, searchMode="제목", query="", activeCategory="", scoreSession=null, playerPaused=false;

function persist(){ localStorage.setItem("sr-queue", JSON.stringify(queue)); }
function status(msg){ const el=$("#tv-status"); if(el) el.textContent=msg; }
function update(){
 const values={"#queue-count":queue.length,"#remote-count":queue.length,"#remote-count-foot":queue.length,"#volume-value":volume,"#mic-value":mic,"#key-value":key>0?"+"+key:key,"#tempo-value":tempo>0?"+"+tempo:tempo,"#echo-value":echo};
 for(const [sel,v] of Object.entries(values)){const el=$(sel);if(el)el.textContent=v;}
}
function reserve(song){
 if(!queue.some(x=>x.id===song.id)){queue.push(song);persist();update();}
 renderScreen();status("♪ "+song.title+" 예약완료");
}
function play(songOverride=null){
 const song=songOverride || (digits?songs.find(s=>s.number===digits):queue[0]);
 if(!song){status("선곡할 곡이 없습니다.");return;}
 if(!song.youtubeId){status("♪ "+song.title+" · 등록된 반주 영상이 없습니다.");return;}
 const scene=$(".video-scene");
 scene.innerHTML='<iframe class="youtube-player" src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(song.youtubeId)+'?autoplay=1&playsinline=1&controls=1&rel=0&enablejsapi=1" title="SING ROOM karaoke accompaniment" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe><div class="video-caption" id="video-title"></div><div class="video-sub" id="video-subtitle"></div>';
 scene.classList.add("youtube-background");
 $("#video-title").textContent=song.title+" · "+song.artist;
 $("#video-subtitle").textContent="NOW PLAYING";
 if(!songOverride && !digits && queue[0]?.id===song.id){queue.shift();persist();}
 digits="";playerPaused=false;update();$("#screen-list").hidden=true;
 status("♪ "+song.title+" 재생 중");
}
function showScreen(category){activeCategory=category;query="";renderScreen();}
function renderScreen(){
 const panel=$("#screen-list");if(!panel)return;
 let source=activeCategory==="예약곡"?queue:songs;
 const items=source.filter(s=>{
  if(activeCategory==="애창곡")return favs.includes(s.id);
  const categoryMap={"인기곡":"인기곡","최신곡":"최신곡","댄스곡":"댄스곡","발라드":"발라드","팝송":"팝송","OST":"OST"};
  if(categoryMap[activeCategory]&&s.category!==categoryMap[activeCategory]&&s.tag!==categoryMap[activeCategory])return false;
  if(["일본곡","중국곡","종교곡","동요"].includes(activeCategory))return false;
  if(query){const q=query.toLowerCase();const initials=v=>Array.from(v).map(ch=>{const n=ch.charCodeAt(0)-44032;return n>=0&&n<=11171?String.fromCharCode(12593+Math.floor(n/588)):ch}).join("");if(!s.number.includes(q)&&!s.title.toLowerCase().includes(q)&&!s.artist.toLowerCase().includes(q)&&!initials(s.title+" "+s.artist).includes(q))return false;}
  return true;
 });
 panel.innerHTML='<div class="screen-list-head"><div><b>'+activeCategory+'</b><div class="screen-query">'+(query?'입력: '+query:'곡을 누르면 TV에서 바로 재생됩니다.')+'</div></div><button data-screen-close>닫기 ✕</button></div><div class="screen-list-rows">'+(items.length?items.map(s=>'<div class="screen-song"><code>'+s.number+'</code><strong>'+s.title+'</strong><span>'+s.artist+'</span><button class="screen-play-link" data-screen-play="'+s.id+'" '+(!s.youtubeId?'disabled title="반주 영상 미등록"':'')+'>선곡</button><button data-screen-reserve="'+s.id+'">예약</button><button data-screen-fav="'+s.id+'">'+(favs.includes(s.id)?"★":"☆")+'</button></div>').join(""):'<div class="screen-empty">표시할 곡이 없습니다.</div>')+'</div>';
 panel.hidden=false;
}
function addDigit(n){digits=(digits+n).slice(-5);activeCategory="곡 번호 검색";query=digits;renderScreen();status("♪ 곡 번호 "+digits);}
const funcs=["최신곡","인기곡","애창곡","댄스곡","발라드","팝송","일본곡","중국곡","가요","OST","종교곡","동요","반주곡","뮤직비디오","녹음"];
const chars=["ㅂ","ㅈ","ㄷ","ㄱ","ㅅ","ㅇ","ㅁ","ㄴ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ","ㅏ","ㅓ","ㅗ","ㅜ","ㅡ","ㅣ","ㅐ","ㅔ","ㅑ","ㅕ","ㅛ","ㅠ","지움","완료"];
function scorePanel(){return '<div id="score-panel" class="score-panel" hidden><div class="score-panel-head"><b>싱룸 보컬 연습 점수</b><button data-score-close>닫기</button></div><p id="score-message">마이크를 연결하고 시작을 눌러주세요.</p><div class="score-live"><strong id="live-score">--</strong><span>분석 중 점수</span></div><div id="score-detail" class="score-detail"></div><button id="score-toggle" data-score-toggle>마이크 채점 시작</button><small>실제 곡의 멜로디와 비교하는 공식 노래방 점수가 아닌, 음성 안정성 기반 연습 점수입니다.</small></div>'}
async function toggleScoring(){
 const panel=$("#score-panel");panel.hidden=false;
 if(scoreSession){const result=await scoreSession.stop();scoreSession=null;$("#score-toggle").textContent="다시 측정";$("#score-message").textContent="측정 완료 · 브라우저에 기록했습니다.";$("#live-score").textContent=result.score+"점";$("#score-detail").innerHTML='<span>발성 유지 '+result.continuity+'%</span><span>음정 안정 '+result.stability+'%</span><span>음량 안정 '+result.volume+'%</span>';const history=load("sr-score-history");history.unshift({score:result.score,date:new Date().toISOString(),...result});localStorage.setItem("sr-score-history",JSON.stringify(history.slice(0,50)));status("♪ 연습 점수 "+result.score+"점");return;}
 try{scoreSession=await startPracticeScoring(result=>{const el=$("#live-score");if(el)el.textContent=result.score+"점";});$("#score-toggle").textContent="측정 종료";$("#score-message").textContent="노래를 부르세요. 측정 종료를 누르면 결과가 저장됩니다.";status("♪ 마이크 분석 중");}
 catch(err){$("#score-message").textContent=err.message||"마이크를 사용할 수 없습니다. 브라우저 권한을 확인해주세요." ;$("#score-toggle").textContent="다시 시도";scoreSession=null;}
}
document.addEventListener("DOMContentLoaded",async()=>{
 $("#root").innerHTML='<div class="machine"><header><div class="brand"><strong>SING ROOM</strong><small>DIGITAL KARAOKE SYSTEM</small></div><span class="online">● ONLINE　MUSIC SYSTEM</span></header><section class="tv"><div class="tv-head"><span id="tv-status">♪ SING ROOM · 선곡 대기 중</span></div><div class="tv-main"><div class="video-scene"><div class="video-caption" id="video-title">SING ROOM</div><div class="video-sub" id="video-subtitle">MUSIC VIDEO SCREEN</div></div><div class="screen-list" id="screen-list" hidden></div>'+scorePanel()+'</div><div class="tv-foot"><span>예약 <b id="queue-count">0</b>곡</span><span>반주 <b id="volume-value">10</b></span><span>마이크 <b id="mic-value">10</b></span><span>키 <b id="key-value">0</b></span></div></section><section class="console remote-only"><aside class="remote"><div class="remote-brand">SING ROOM <small>WIRELESS CONTROLLER</small></div><div class="remote-topkeys">'+funcs.map((t,i)=>'<button class="'+([0,1,2,3,4,5,6,7].includes(i)?"yellow":"")+'" data-fn="'+i+'">'+t+'</button>').join("")+'</div><div class="remote-number-area"><div class="number-pad">'+["1","2","3","4","5","6","7","8","9","취소","0","시작"].map(n=>'<button data-number="'+n+'" class="'+(n==="시작"?"start":n==="취소"?"cancel":"")+'">'+n+'</button>').join("")+'</div></div><div class="remote-midkeys"><div class="remote-adjust-grid"><div class="adjust-group"><b>반주</b><button data-adjust="volume:1">＋</button><button data-adjust="volume:-1">－</button></div><div class="adjust-group"><b>마이크</b><button data-adjust="mic:1">＋</button><button data-adjust="mic:-1">－</button></div><div class="adjust-group"><b>음정</b><button data-adjust="key:1">＋</button><button data-adjust="key:-1">－</button></div><div class="adjust-group"><b>템포</b><button data-adjust="tempo:1">＋</button><button data-adjust="tempo:-1">－</button></div><div class="adjust-group"><b>에코</b><button data-adjust="echo:1">＋</button><button data-adjust="echo:-1">－</button></div></div><div class="remote-action-grid"><button data-action="예약 확인">예약 확인 <span id="remote-count">'+queue.length+'</span></button><button data-action="예약 취소">예약 취소</button><button data-action="전체 예약 취소">전체취소</button><button data-action="박수">박수</button><button data-action="악보표출">악보표출</button><button data-action="퍼펙트스코어">퍼펙트스코어</button><button data-action="간주점프">간주점프</button><button data-action="반복">반복</button><button data-action="일시정지">일시정지</button></div></div><div class="remote-keyboard"><div class="keyboard-head">'+["제목","가수","가사","국가별"].map(t=>'<button data-mode="'+t+'">'+t+'</button>').join("")+'</div><div class="keyboard-grid">'+chars.map(t=>'<button data-char="'+t+'">'+t+'</button>').join("")+'</div></div><div class="remote-foot">예약 <span id="remote-count-foot">'+queue.length+'</span>곡　·　SING ROOM</div></aside></section><footer class="page-foot"><span>SING ROOM · PERSONAL KARAOKE UI</span><span>KARAOKE SYSTEM</span></footer></div>';
 update();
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
   if(a==="퍼펙트스코어")await toggleScoring();
   else if(a==="예약 확인")showScreen("예약곡");
   else if(a==="예약 취소"){if(queue.length){const s=queue.pop();persist();update();status(s.title+" 예약 취소");}else status("취소할 예약곡이 없습니다.");}
   else if(a==="전체 예약 취소"){queue=[];persist();update();status("예약곡 전체 취소");}
   else if(a==="일시정지"){const frame=$(".youtube-player");if(frame){playerPaused=!playerPaused;frame.contentWindow.postMessage(JSON.stringify({event:"command",func:playerPaused?"pauseVideo":"playVideo",args:[]}),"*");status(playerPaused?"일시정지":"재생 재개");}else status("재생 중인 곡이 없습니다.");}
   else status(a+" 기능은 아직 연결되지 않았습니다.");
  }
  if(b.dataset.adjust){const [k,d]=b.dataset.adjust.split(":");const ranges={volume:[0,20],mic:[0,20],key:[-6,6],tempo:[-5,5],echo:[0,10]};const state={volume,mic,key,tempo,echo};state[k]=Math.max(ranges[k][0],Math.min(ranges[k][1],state[k]+Number(d)));volume=state.volume;mic=state.mic;key=state.key;tempo=state.tempo;echo=state.echo;update();status(k+" 설정 "+state[k]+" · 반주 영상 자체에는 아직 적용되지 않습니다.");}
  if(b.dataset.mode){searchMode=b.dataset.mode;showScreen(searchMode==="제목"?"전체곡":searchMode==="가수"?"가수별":searchMode==="가사"?"가사 검색":"국가별");}
  if(b.dataset.char){const ch=b.dataset.char;if(ch==="지움")query=query.slice(0,-1);else if(ch==="완료"){renderScreen();return;}else query+=ch;activeCategory=searchMode+" 검색";renderScreen();}
  if(b.hasAttribute("data-score-close"))$("#score-panel").hidden=true;
  if(b.hasAttribute("data-score-toggle"))await toggleScoring();
 });
});
