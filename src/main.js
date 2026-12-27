import React, { useMemo, useState } from "https://esm.sh/react@18.3.1";
import { createRoot } from "https://esm.sh/react-dom@18.3.1/client";
import htm from "https://esm.sh/htm@3.1.1";
const html = htm.bind(React.createElement);

const songs = [
  ["00123","밤편지","아이유","발라드","인기"],["00124","좋은 날","아이유","발라드","인기"],
  ["00125","사건의 지평선","윤하","발라드","인기"],["00126","Dynamite","BTS","댄스","인기"],
  ["00127","Hype Boy","NewJeans","댄스","신곡"],["00128","Ditto","NewJeans","댄스","인기"],
  ["00129","여행","볼빨간사춘기","인디","인기"],["00130","아무노래","지코","댄스","인기"],
  ["00131","첫눈처럼 너에게 가겠다","에일리","발라드","발라드"],["00132","벚꽃 엔딩","버스커 버스커","록","인기"],
  ["00133","나는 반딧불","황가람","발라드","신곡"],["00134","Supernova","aespa","댄스","신곡"],
  ["00135","한 페이지가 될 수 있게","DAY6","록","인기"],["00136","사랑은 늘 도망가","임영웅","발라드","인기"]
].map(([no,title,artist,genre,tag])=>({no,title,artist,genre,tag}));

function App(){
  const [query,setQuery]=useState(""),[tab,setTab]=useState("전체곡"),[genre,setGenre]=useState("전체");
  const [queue,setQueue]=useState(()=>JSON.parse(localStorage.getItem("sr-queue")||"[]"));
  const [favs,setFavs]=useState(()=>JSON.parse(localStorage.getItem("sr-favs")||"[]"));
  const [digits,setDigits]=useState(""),[current,setCurrent]=useState(null),[notice,setNotice]=useState("SING ROOM에 오신 것을 환영합니다.");
  const [volume,setVolume]=useState(10),[key,setKey]=useState(0);
  const filtered=useMemo(()=>songs.filter(s=>(!query||[s.no,s.title,s.artist].join(" ").toLowerCase().includes(query.toLowerCase()))&&(genre==="전체"||s.genre===genre)&&(tab==="전체곡"||(tab==="인기곡"&&s.tag==="인기")||(tab==="신곡"&&s.tag==="신곡")||(tab==="즐겨찾기"&&favs.includes(s.no)))),[query,tab,genre,favs]);
  function reserve(song){if(queue.some(s=>s.no===song.no)){setNotice("이미 예약된 곡입니다.");return;}const next=[...queue,song];setQueue(next);localStorage.setItem("sr-queue",JSON.stringify(next));setNotice(song.title+" 예약 완료");}
  function removeLast(){const next=queue.slice(0,-1);setQueue(next);localStorage.setItem("sr-queue",JSON.stringify(next));setNotice("마지막 예약곡을 취소했습니다.");}
  function play(){const song=digits?songs.find(s=>s.no.endsWith(digits)):queue[0];if(!song){setNotice("선곡할 곡이 없습니다.");return;}setCurrent(song);setDigits("");if(!digits){const next=queue.slice(1);setQueue(next);localStorage.setItem("sr-queue",JSON.stringify(next));}setNotice(song.title+" - "+song.artist+" 선택됨 · 실제 반주 음원은 미연결 상태입니다.");}
  function keyPress(n){setDigits(v=>(v+n).slice(-5));}
  function favorite(song){const next=favs.includes(song.no)?favs.filter(n=>n!==song.no):[...favs,song.no];setFavs(next);localStorage.setItem("sr-favs",JSON.stringify(next));}
  return html`<div className="machine">
    <header><div className="brand"><b>TJ</b><strong>SING ROOM</strong><small>DIGITAL KARAOKE SYSTEM</small></div><span className="online">● ONLINE　{new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"})}</span></header>
    <section className="tv"><div className="tv-head"><span>♪ SING ROOM MUSIC STATION</span><span>● 대기 중</span></div><div className="tv-main"><div><small>WELCOME TO SING ROOM</small><h1>${current?current.title:"오늘은 어떤 노래를"}<br/><em>${current?current.artist:"불러볼까요?"}</em></h1><p>${current?"선곡된 곡입니다. 실제 반주 음원은 연결되지 않았습니다.":"원하는 노래를 검색하거나 리모컨으로 곡 번호를 입력하세요."}</p><div className="chips"><span>곡 검색</span><span>곡 예약</span><span>즐겨찾기</span></div></div><div className="vinyl"><i>♫</i><b>SING<br/>YOUR<br/>SONG</b></div></div><div className="tv-foot"><span>예약곡 <b>${queue.length}</b></span><span>음량 <b>${volume}</b></span><span>키 <b>${key>0?"+"+key:key}</b></span><span>SING ROOM · USER MODE</span></div></section>
    <nav>${["곡 검색","인기곡","신곡","즐겨찾기","예약곡"].map((t,i)=>html`<button className=${(tab===t||(t==="곡 검색"&&tab==="전체곡"))?"active":""} onClick=${()=>{if(i<4)setTab(i===0?"전체곡":t);else document.getElementById("queue").scrollIntoView({behavior:"smooth"});}}><b>${["⌕","★","NEW","♥","♫"][i]}</b>${t}</button>`)}</nav>
    <section className="console"><div className="display"><div className="display-head"><b>● SING ROOM</b><span>SONG SELECT</span><span>PAGE 01</span></div><div className="toolbar"><div>${["전체곡","인기곡","신곡","즐겨찾기"].map(t=>html`<button className=${tab===t?"selected":""} onClick=${()=>setTab(t)}>${t}</button>`)}</div><select value=${genre} onChange=${e=>setGenre(e.target.value)}>${["전체","발라드","댄스","록","인디"].map(g=>html`<option>${g}</option>`)}</select></div><div className="search"><span>곡명 / 가수 / 번호</span><input value=${query} onChange=${e=>setQuery(e.target.value)} placeholder="검색어를 입력하세요"/><button onClick=${()=>setQuery("")}>초기화</button></div><div className="table"><div className="thead"><span>번호</span><span>곡 제목</span><span>가수</span><span>선곡</span></div><div className="rows">${filtered.map(s=>html`<div className="song"><code>${s.no}</code><strong>${s.title}</strong><span>${s.artist}</span><div><button className=${favs.includes(s.no)?"heart on":"heart"} onClick=${()=>favorite(s)}>♥</button><button className="reserve" onClick=${()=>reserve(s)}>예약</button></div></div>`)}</div></div><footer className="display-foot"><span>검색 결과 ${filtered.length}곡</span><span>SONG LIST</span></footer></div>
      <aside className="remote"><div className="remote-title">TJ REMOTE <small>MODEL SIMULATION</small></div><div className="digits"><small>SONG NUMBER</small><b>${digits||"-----"}</b></div><div className="pad">${["1","2","3","4","5","6","7","8","9","취소","0","시작"].map(n=>html`<button className=${n==="취소"?"cancel":n==="시작"?"start":""} onClick=${()=>n==="취소"?setDigits(""):n==="시작"?play():keyPress(n)}>${n}</button>`)}</div><div className="remote-actions"><button onClick=${removeLast}>예약 취소</button><button onClick=${play}>예약곡 시작</button></div><div className="adjust"><label>음량 <b>${volume}</b><input type="range" min="0" max="20" value=${volume} onChange=${e=>setVolume(+e.target.value)}/></label><label>키 조절 <b>${key>0?"+"+key:key}</b><div><button onClick=${()=>setKey(v=>Math.max(-6,v-1))}>－</button><button onClick=${()=>setKey(v=>Math.min(6,v+1))}>＋</button></div></label></div></aside></section>
    <section className="bottom" id="queue"><div className="queue"><h2>예약곡 목록 <small>${queue.length} SONGS</small></h2>${queue.length?queue.map((s,i)=>html`<div className="queued"><b>${String(i+1).padStart(2,"0")}</b><code>${s.no}</code><strong>${s.title}</strong><span>${s.artist}</span><button onClick=${()=>{const next=queue.filter((_,j)=>j!==i);setQueue(next);localStorage.setItem("sr-queue",JSON.stringify(next));}}>×</button></div>`):html`<p className="empty">예약된 곡이 없습니다.</p>`}</div><div className="message"><h2>안내 메시지</h2><p>${notice}</p><small>예시 곡 목록은 UI 테스트용이며 공식 TJ 곡 번호가 아닙니다.</small></div></section>
    <footer className="page-foot"><span>SING ROOM · PERSONAL KARAOKE UI</span><span>UNOFFICIAL INTERFACE CONCEPT</span></footer>
  </div>`;
}
createRoot(document.getElementById("root")).render(html`<${App}/>`);
