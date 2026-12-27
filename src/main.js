const songs=[
["00123","밤편지","아이유"],["00124","좋은 날","아이유"],["00125","사건의 지평선","윤하"],["00126","Dynamite","BTS"],["00127","Hype Boy","NewJeans"],["00128","Ditto","NewJeans"],["00129","여행","볼빨간사춘기"],["00130","아무노래","지코"],["00131","첫눈처럼 너에게 가겠다","에일리"],["00132","벚꽃 엔딩","버스커 버스커"],["00133","나는 반딧불","황가람"],["00134","Supernova","aespa"],["00135","한 페이지가 될 수 있게","DAY6"],["00136","사랑은 늘 도망가","임영웅"]
].map(([no,title,artist])=>({no,title,artist}));
const $=s=>document.querySelector(s);
const load=k=>{try{return JSON.parse(localStorage.getItem(k)||"[]")}catch{return []}};
let queue=load("sr-queue"),favs=load("sr-favs"),digits="",volume=10,mic=10,key=0,tempo=0,echo=5,noticeTimer,searchMode="제목",query="",activeCategory="";
function persist(){localStorage.setItem("sr-queue",JSON.stringify(queue))}
function status(msg){$("#tv-status").textContent=msg}
function notice(msg){const el=$("#tv-notice");el.textContent=msg;el.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>el.hidden=true,2600);status(msg)}
function update(){ $("#digits").textContent=digits||"-----";$("#queue-count").textContent=queue.length;$("#volume-value").textContent=volume;$("#mic-value").textContent=mic;$("#key-value").textContent=key>0?"+"+key:key;$("#tempo-value").textContent=tempo>0?"+"+tempo:tempo;$("#echo-value").textContent=echo}
function reserve(song){if(queue.some(s=>s.no===song.no)){notice("이미 예약된 곡입니다.");return}queue.push(song);persist();update();status("♪ "+song.title+" 예약완료")}
function play(){const song=digits?songs.find(s=>s.no.endsWith(digits)):queue[0];if(!song){notice("선곡할 곡이 없습니다.");return}$("#video-title").textContent=song.title+" · "+song.artist;$("#video-subtitle").textContent="NOW PLAYING";if(!digits){queue.shift();persist()}digits="";update();status("♪ "+song.title+" 선곡완료")}
function action(label){notice(label)}
function showScreen(category){activeCategory=category;renderScreen()}
function renderScreen(){
 const panel=$("#screen-list");if(!panel)return;
 const source=activeCategory==="예약곡"?queue:songs;\n const items=source.filter(s=>{
  if(activeCategory==="애창곡")return favs.includes(s.no);
  if(activeCategory==="인기곡")return ["00123","00124","00125","00126","00128","00130","00132","00135"].includes(s.no);
  if(activeCategory==="최신곡")return ["00127","00133","00134","00135"].includes(s.no);
  if(activeCategory==="댄스곡")return ["00126","00127","00128","00130","00134"].includes(s.no);
  if(activeCategory==="발라드")return ["00123","00124","00125","00131","00133","00136"].includes(s.no);
  if(["일본곡","중국곡","종교곡","동요"].includes(activeCategory))return false;
  return true;
 });
 panel.innerHTML='<div class="screen-list-head"><b>'+activeCategory+'</b><button data-screen-close>닫기 ✕</button></div><div class="screen-list-rows">'+(items.length?items.map(s=>'<div class="screen-song"><code>'+s.no+'</code><strong>'+s.title+'</strong><span>'+s.artist+'</span><button data-screen-reserve="'+s.no+'">예약</button><button data-screen-fav="'+s.no+'">'+(favs.includes(s.no)?"★":"☆")+'</button></div>').join(""):'<div class="screen-empty">표시할 곡이 없습니다.</div>')+'</div>';
 panel.hidden=false;
}
function addDigit(n){digits=(digits+n).slice(-5);update()}
const funcs=["최신곡","인기곡","애창곡","댄스곡","발라드","팝송","일본곡","중국곡","가요","OST","종교곡","동요","반주곡","뮤직비디오","녹음","예약곡","예약취소","전체취소"];
const chars=["ㅂ","ㅈ","ㄷ","ㄱ","ㅅ","ㅇ","ㅁ","ㄴ","ㅊ","ㅋ","ㅌ","ㅍ","ㅎ","ㅏ","ㅓ","ㅗ","ㅜ","ㅡ","ㅣ","ㅐ","ㅔ","ㅑ","ㅕ","ㅛ","ㅠ","지움","완료"];
document.addEventListener("DOMContentLoaded",()=>{
$("#root").innerHTML='<div class="machine"><header><div class="brand"><strong>SING ROOM</strong><small>DIGITAL KARAOKE SYSTEM</small></div><span class="online">● ONLINE　MUSIC SYSTEM</span></header><section class="tv"><div class="tv-head"><span id="tv-status">♪ SING ROOM MUSIC STATION　● MUSIC VIDEO</span></div><div class="tv-main"><div class="video-scene"><div class="video-caption" id="video-title">SING ROOM</div><div class="video-sub" id="video-subtitle">MUSIC VIDEO SCREEN</div></div><div class="tv-notice" id="tv-notice" hidden></div><div class="screen-list" id="screen-list" hidden></div></div><div class="tv-foot"><span>예약 <b id="queue-count">0</b>곡</span><span>반주 <b id="volume-value">10</b></span><span>마이크 <b id="mic-value">10</b></span><span>키 <b id="key-value">0</b></span></div></section><section class="console remote-only"><aside class="remote"><div class="remote-brand">SING ROOM <small>WIRELESS CONTROLLER</small></div><div class="remote-topkeys">'+funcs.map((t,i)=>'<button class="'+([0,1,2,3,4,5,6,7].includes(i)?"yellow":"")+'" data-fn="'+i+'">'+t+'</button>').join("")+'</div><div class="remote-number-area"><div class="digits"><small>곡 번호 입력</small><b id="digits">-----</b></div><div class="remote-navpad"><button data-nav="up">▲</button><button data-nav="back">◀</button><button data-nav="down">▼</button><button data-nav="right">▶</button><button data-nav="enter">선택</button><button data-nav="usb">USB</button></div><div class="number-pad">'+["1","2","3","4","5","6","7","8","9","취소","0","시작"].map(n=>'<button data-number="'+n+'" class="'+(n==="시작"?"start":n==="취소"?"cancel":"")+'">'+n+'</button>').join("")+'</div></div><div class="remote-midkeys"><button data-action="예약 확인">예약 확인 <span id="remote-count">'+queue.length+'</span></button><button data-action="예약 취소">예약 취소</button><button data-action="전체 예약 취소">전체취소</button><button data-adjust="volume:-1">반주－</button><button data-adjust="volume:1">반주＋</button><button data-adjust="mic:-1">마이크－</button><button data-adjust="mic:1">마이크＋</button><button data-adjust="key:-1">음정－</button><button data-adjust="key:1">음정＋</button><button data-adjust="tempo:-1">템포－</button><button data-adjust="tempo:1">템포＋</button><button data-adjust="echo:-1">에코－</button><button data-adjust="echo:1">에코＋</button><button data-action="간주점프">간주점프</button><button data-action="반복">반복</button><button data-action="일시정지">일시정지</button></div><div class="remote-keyboard"><div class="keyboard-head"><button data-mode="제목">제목</button><button data-mode="가수">가수</button><button data-mode="가사">가사</button><button data-mode="국가별">국가별</button></div><div class="keyboard-grid">'+chars.map(t=>'<button data-char="'+t+'">'+t+'</button>').join("")+'</div><div class="keyboard-search"><span id="search-mode">제목·가수 선택</span><span class="keyboard-hint">자판 입력 후 완료</span><button id="search-clear">지움</button></div></div><div class="remote-foot">예약 <span id="remote-count-foot">'+queue.length+'</span>곡　·　SING ROOM</div></aside></section><footer class="page-foot"><span>SING ROOM · PERSONAL KARAOKE UI</span><span>KARAOKE SYSTEM</span></footer></div>';
$("#tv-notice").hidden=true;update();
$("#search-clear").onclick=()=>{query="";action("입력 내용을 지웠습니다.")};
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
if(b.dataset.number){const n=b.dataset.number;if(n==="취소"){digits="";update()}else if(n==="시작")play();else addDigit(n)}
if(b.dataset.fn!==undefined){const i=+b.dataset.fn,t=funcs[i];if(i<=14)showScreen(t);else if(i===15)showScreen("예약곡");else if(i===16){if(queue.length){const s=queue.pop();persist();update();action(s.title+" 예약 취소")}else action("취소할 예약곡이 없습니다.")}else if(i===17){queue=[];persist();update();action("예약곡 전체 취소")}else action(t+" 목록을 선택했습니다.")}
if(b.dataset.screenClose)$("#screen-list").hidden=true;
if(b.dataset.screenReserve){const s=songs.find(x=>x.no===b.dataset.screenReserve);if(s)reserve(s)}
if(b.dataset.screenFav){const no=b.dataset.screenFav;favs=favs.includes(no)?favs.filter(x=>x!==no):[...favs,no];localStorage.setItem("sr-favs",JSON.stringify(favs));renderScreen()}
if(b.dataset.action){const a=b.dataset.action;if(a==="예약 확인")action("예약곡 "+queue.length+"곡");else if(a==="예약 취소"){if(queue.length){const s=queue.pop();persist();update();action(s.title+" 예약 취소")}else action("취소할 예약곡이 없습니다.")}else if(a==="전체 예약 취소"){queue=[];persist();update();action("예약곡 전체 취소")}else action(a+" 기능")}
if(b.dataset.adjust){const [k,d]=b.dataset.adjust.split(":");const ranges={volume:[0,20],mic:[0,20],key:[-6,6],tempo:[-5,5],echo:[0,10]};const state={volume,mic,key,tempo,echo};state[k]=Math.max(ranges[k][0],Math.min(ranges[k][1],state[k]+Number(d)));({volume,mic,key,tempo,echo}={...state});update();status(k+" 설정 "+state[k])}
if(b.dataset.nav){const n=b.dataset.nav;if(n==="back")digits=digits.slice(0,-1),update();else if(n==="enter")action("선택");else if(n==="usb")action("USB 입력을 확인합니다.");else action(n==="up"?"위로 이동":n==="down"?"아래로 이동":"오른쪽 이동")}
if(b.dataset.mode){searchMode=b.dataset.mode;$("#search-mode").textContent=searchMode+" 선택";showScreen(searchMode==="제목"?"전체곡":searchMode==="가수"?"가수별":searchMode==="가사"?"가사 검색":"국가별")}
if(b.dataset.char){const ch=b.dataset.char;if(ch==="지움")query=query.slice(0,-1);else if(ch==="완료")showScreen(searchMode+" 검색");else query+=ch;if(ch!=="완료")$("#search-mode").textContent=query||"자판 입력 후 완료";}
});
});
