// 아이리 칸나 생일 기념 사이트 - worker.js (Cloudflare Workers + D1)
// 필요한 설정: D1 데이터베이스를 변수 이름 DB 로 바인딩
// 선택: 시크릿 ADMIN_KEY 를 넣고 /?admin=키 로 접속하면 메시지 삭제 버튼이 보여요

// ===== 여기만 채우면 돼요 =====
const CONFIG = {
  month: 12,
  day: 2,                                   // 생일 (한국 시간 기준)
  letterOpen: "2026-12-02T00:00:00+09:00",  // 편지가 열리는 시각
  maker: "",                                // 기획 · 제작 (예: "@내계정") 비워두면 숨겨져요
  artist: { name: "", url: "" },            // 일러스트 작가 (예: { name: "@작가계정", url: "https://x.com/작가계정" })
  contact: "",                              // 삭제 요청 연락처 (예: "디스코드 스텔컴퍼니 서버")
  endDate: "",                              // 운영 종료일 (예: "2027년 4월 22일") 비워두면 문구가 바뀌어요
  songs: [
    // { id: "유튜브 영상 ID", title: "곡 제목" },
  ],
  fanarts: [
    // "https://x.com/계정/status/1234567890",
  ],
  letter: [
    "생일 축하해요, 칸나.",
    "처음 무대에 선 날부터 졸업 콘서트까지, 칸나가 들려준 노래와 방송이 누군가의 하루를 오래도록 따뜻하게 해 줬어요.",
    "이 페이지에 모인 마음은 그 시간에 대한 작은 답장이에요. 어디에서 무엇을 하든 칸나가 행복하길 바라요.",
    "다시 한번, 태어나 줘서 고마워요.",
  ],
};
// ==============================

const HTML = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Happy Birthday, Kanna</title>
<meta name="description" content="아이리 칸나의 생일을 축하하는 팬 페이지. 롤페이퍼에 마음을 남겨 주세요.">
<meta property="og:title" content="Happy Birthday, Kanna ♡">
<meta property="og:description" content="12.02 아이리 칸나 생일 축하, 롤페이퍼에 마음을 남겨 주세요">
<meta property="og:image" content="/hero.jpg">
<meta name="theme-color" content="#cfeafc">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500;1,600&family=Gowun+Batang:wght@400;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
<style>
:root{
  --sky:#cfeafc; --mist:#eef2ff; --lav:#e3e0ff; --blush:#fbe1f4; --ink:#1d1b4d; --sub:#5b5994;
  --indigo:#4f4fe0; --pink:#e07fd6; --line:rgba(29,27,77,.13); --glass:rgba(255,255,255,.72);
  --serif:"Gowun Batang","Noto Serif KR",serif;
  --disp:"Cormorant Garamond","Gowun Batang",serif;
  --sans:"Pretendard Variable",Pretendard,system-ui,-apple-system,sans-serif;
}
*{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--mist);color:var(--ink);font-family:var(--sans);line-height:1.7;overflow-x:hidden}
a{color:inherit}
:focus-visible{outline:2px solid var(--indigo);outline-offset:3px;border-radius:4px}
[id]{scroll-margin-top:4.2rem}

/* nav */
.nav{position:fixed;top:0;left:0;right:0;z-index:20;padding-top:env(safe-area-inset-top,0px);
  background:var(--glass);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid var(--line)}
.nav-in{max-width:960px;margin:0 auto;height:52px;padding:0 1.1rem;display:flex;align-items:center;justify-content:space-between;gap:1rem}
.brand{font-family:var(--disp);font-style:italic;font-weight:600;font-size:1.25rem;text-decoration:none;white-space:nowrap}
.links{display:flex;gap:1.05rem;overflow-x:auto;scrollbar-width:none}
.links::-webkit-scrollbar{display:none}
.links a{font-size:.88rem;font-weight:500;text-decoration:none;color:var(--sub);white-space:nowrap}
.links a:hover{color:var(--indigo)}

/* hero */
.hero{position:relative;min-height:100svh;display:flex;align-items:flex-end;overflow:hidden;isolation:isolate}
.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:27% 28%;z-index:-2;
  animation:drift 26s cubic-bezier(.2,.6,.2,1) both}
.hero::before{content:"";position:absolute;inset:0;z-index:-1;
  background:linear-gradient(to bottom,rgba(11,9,32,.5) 0,rgba(11,9,32,0) 20%,rgba(238,242,255,0) 38%,rgba(238,242,255,.9) 70%,var(--mist) 88%)}
.hero-in{width:100%;max-width:960px;margin:0 auto;padding:0 1.4rem 2.6rem;text-align:center;animation:rise 1.1s .15s cubic-bezier(.2,.7,.2,1) both}
.hero .when{font-family:var(--serif);color:var(--sub);margin:0 0 .2rem}
.hero h1{font-family:var(--disp);font-style:italic;font-weight:600;font-size:clamp(2.9rem,13vw,6.4rem);line-height:1.02;margin:0;letter-spacing:-.01em}
.hero .name{font-family:var(--serif);font-size:1.15rem;margin:.5rem 0 1.4rem;color:var(--ink)}
.dnum{font-family:var(--disp);font-style:italic;font-weight:600;font-size:clamp(2.4rem,10vw,3.6rem);line-height:1;color:var(--indigo)}
.units{display:grid;grid-template-columns:repeat(4,1fr);gap:.5rem;max-width:22rem;margin:.9rem auto 1.5rem}
.unit{background:var(--glass);border:1px solid var(--line);border-radius:12px;padding:.55rem 0 .45rem;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.unit b{display:block;font-family:var(--disp);font-style:italic;font-weight:600;font-size:1.7rem;line-height:1.1;font-variant-numeric:tabular-nums}
.unit span{font-size:.78rem;color:var(--sub)}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 1.4rem;border-radius:999px;
  font:600 1rem var(--sans);text-decoration:none;cursor:pointer;border:1px solid var(--line);color:var(--ink);background:#fff;transition:filter .2s,border-color .2s}
.btn:hover{border-color:var(--indigo)}
.btn.main{background:var(--indigo);border-color:var(--indigo);color:#fff}
.btn.main:hover{filter:brightness(1.1)}
.btn[disabled]{opacity:.55;cursor:default}
@keyframes drift{from{transform:scale(1.14)}to{transform:scale(1)}}
@keyframes rise{from{opacity:0;transform:translateY(22px)}to{opacity:1;transform:none}}

/* sections */
.sec{max-width:960px;margin:0 auto;padding:5.2rem 1.4rem .5rem}
.eyebrow{font-family:var(--disp);font-style:italic;font-weight:500;font-size:1.2rem;color:var(--pink);margin:0}
.sec h2{font-family:var(--disp);font-style:italic;font-weight:600;font-size:clamp(2.6rem,10vw,4rem);line-height:1.05;margin:0 0 .5rem}
.lead{margin:0 0 2rem;color:var(--sub);max-width:34rem;font-family:var(--serif)}
.soon{border:1.5px dashed rgba(79,79,224,.35);border-radius:16px;padding:2rem 1.2rem;text-align:center;color:var(--sub);background:rgba(255,255,255,.45)}

/* compose */
.compose{background:var(--glass);border:1px solid var(--line);border-radius:18px;padding:1.3rem;max-width:34rem;margin-bottom:1.6rem;box-shadow:0 24px 40px -32px rgba(29,27,77,.5)}
.to{font-family:var(--serif);font-weight:700;font-size:1.5rem;margin:0 0 1rem}
.compose label.l{display:block;font-size:.88rem;color:var(--sub);margin:0 0 .3rem}
.compose input[type=text],.compose textarea{width:100%;font:1rem/1.6 var(--sans);color:var(--ink);background:#fff;border:1px solid var(--line);border-radius:10px;padding:.75rem .85rem;resize:vertical}
.compose input::placeholder,.compose textarea::placeholder{color:#a3a1c7}
.compose textarea{min-height:7.5rem}
.row{margin-bottom:1rem}
.agree{display:flex;gap:.6rem;align-items:flex-start;font-size:.9rem;color:var(--sub);margin-bottom:1rem}
.agree input{width:20px;height:20px;margin:.15rem 0 0;accent-color:var(--indigo);flex:none}
.agree button{all:unset;cursor:pointer;color:var(--indigo);text-decoration:underline;text-underline-offset:3px}
.foot{display:flex;align-items:center;justify-content:space-between;gap:1rem}
.count{font-size:.85rem;color:var(--sub);font-variant-numeric:tabular-nums}
.note{font-size:.8rem;color:var(--sub);margin:.9rem 0 0}
.msg-state{min-height:1.4rem;margin:.6rem 0 0;font-size:.92rem;color:#c0319f}

.gathered{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap;margin:2.4rem 0 1.4rem;padding-bottom:.8rem;border-bottom:1px solid var(--line)}
.gathered p{margin:0;font-family:var(--serif);font-size:1.15rem}
.gathered p b{font-family:var(--disp);font-style:italic;font-size:1.7rem;color:var(--indigo);margin-right:.2rem}
.wall{columns:16rem;column-gap:1.2rem}
.paper{position:relative;break-inside:avoid;margin:0 0 1.3rem;padding:1.4rem 1.15rem 1rem;color:var(--ink);background:#fff;
  border-radius:4px 4px 14px 4px;box-shadow:0 18px 28px -22px rgba(29,27,77,.7);transform:rotate(var(--r,0deg))}
.paper::before{content:"";position:absolute;top:-9px;left:50%;width:62px;height:18px;transform:translateX(-50%) rotate(-2deg);
  background:rgba(207,234,252,.85);box-shadow:0 1px 2px rgba(29,27,77,.12)}
.paper p{margin:0 0 .8rem;white-space:pre-wrap;overflow-wrap:anywhere}
.paper footer{display:flex;justify-content:space-between;align-items:center;gap:.6rem;font-size:.85rem;color:var(--sub)}
.paper footer b{font-family:var(--serif);font-size:1rem;color:var(--ink)}
.paper.new{animation:land .6s cubic-bezier(.2,.8,.2,1) both}
@keyframes land{from{opacity:0;transform:translateY(-18px) rotate(calc(var(--r,0deg) - 4deg))}to{opacity:1;transform:rotate(var(--r,0deg))}}
.del{border:0;background:none;color:#b3204d;font:600 .8rem var(--sans);cursor:pointer;padding:.3rem}
.empty{color:var(--sub);padding:1rem 0}

/* songs / gallery */
.songs{display:grid;gap:1.4rem;grid-template-columns:1fr}
.song iframe{width:100%;aspect-ratio:16/9;border:0;border-radius:14px;background:#dfe3ff;display:block}
.song p{margin:.5rem 0 0;font-family:var(--serif)}
.gal{display:flex;gap:1rem;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:.6rem;scrollbar-width:none}
.gal::-webkit-scrollbar{display:none}
.gal>*{flex:0 0 min(88%,400px);scroll-snap-align:center}
.arrows{display:flex;gap:.6rem;margin-top:.8rem}
.arrows button{width:44px;height:44px;border-radius:50%;border:1px solid var(--line);background:#fff;color:var(--ink);font-size:1.3rem;cursor:pointer}

/* story */
.legend{display:flex;gap:1.1rem;flex-wrap:wrap;margin:0 0 2.2rem;padding:0;list-style:none;font-size:.88rem;color:var(--sub)}
.legend li{display:flex;align-items:center;gap:.45rem}
.dot{width:11px;height:11px;border-radius:50%;display:inline-block;flex:none}
.dot.s{background:var(--pink)}
.dot.a{border:2px solid var(--indigo);background:#fff}
.dot.m{width:7px;height:7px;background:var(--sub);opacity:.6}
.tl{position:relative;padding-left:1.7rem}
.tl::before{content:"";position:absolute;left:5px;top:.6rem;bottom:0;width:1px;background:linear-gradient(to bottom,var(--pink),var(--indigo) 60%,rgba(79,79,224,.12))}
.year{margin-bottom:3.2rem}
.year h3{font-family:var(--disp);font-style:italic;font-weight:600;margin:0;line-height:1;font-size:clamp(4.2rem,21vw,7.5rem);color:transparent;-webkit-text-stroke:1px rgba(79,79,224,.5)}
.year .phase{font-family:var(--serif);font-size:1.25rem;font-weight:700;margin:.4rem 0 1.3rem}
.year ol{list-style:none;margin:0;padding:0}
.year li{position:relative;display:grid;grid-template-columns:3.4rem 1fr;gap:.2rem .8rem;padding:.5rem 0}
.year li .dot{position:absolute;left:-1.7rem;top:.95rem}
.year li .dot.m{left:calc(-1.7rem + 2px)}
.year time{color:var(--sub);font-variant-numeric:tabular-nums;font-size:.95rem}
.year li.s span{font-weight:600}
.year li.m span{color:var(--sub)}

/* letter */
.letter{background:#fff;border:1px solid var(--line);border-radius:18px;padding:2rem 1.5rem;max-width:36rem;box-shadow:0 28px 44px -34px rgba(29,27,77,.6)}
.letter .dear{font-family:var(--disp);font-style:italic;font-weight:600;font-size:2rem;margin:0 0 1rem}
.letter p{font-family:var(--serif);line-height:2;margin:0 0 .9rem}
.letter .sign{text-align:right;margin-top:1.4rem;color:var(--sub)}
.letter .sign b{display:block;color:var(--ink)}
.seal{width:64px;height:64px;border-radius:50%;margin:0 auto 1rem;display:grid;place-items:center;font-size:1.6rem;color:#fff;background:var(--pink)}
.locked{text-align:center}
.locked h3{font-family:var(--serif);margin:0 0 .4rem;font-size:1.3rem}
.locked p{margin:0;color:var(--sub);font-family:var(--sans);line-height:1.7}

footer.site{max-width:960px;margin:4rem auto 0;padding:2.4rem 1.4rem calc(3rem + env(safe-area-inset-bottom,0px));border-top:1px solid var(--line);text-align:center;color:var(--sub);font-size:.86rem}
footer.site .big{font-family:var(--disp);font-style:italic;font-weight:600;font-size:1.8rem;color:var(--ink);margin:0 0 .8rem}
footer.site p{margin:.3rem auto;max-width:34rem}
footer.site button{all:unset;cursor:pointer;color:var(--indigo);text-decoration:underline;text-underline-offset:3px}

/* dialogs */
dialog{border:0;border-radius:18px;padding:0;width:min(92vw,560px);max-height:88svh;background:#fff;color:var(--ink)}
dialog::backdrop{background:rgba(29,27,77,.55);backdrop-filter:blur(4px)}
.dlg-in{padding:1.3rem 1.3rem 1.5rem;overflow:auto;max-height:88svh}
.dlg-head{display:flex;align-items:center;justify-content:space-between;margin-bottom:.8rem}
.dlg-head h3{font-family:var(--serif);margin:0;font-size:1.25rem}
.x{width:40px;height:40px;border-radius:50%;border:0;background:var(--lav);color:var(--ink);font-size:1.1rem;cursor:pointer}
.terms h4{font-family:var(--serif);margin:1.2rem 0 .3rem}
.terms p,.terms li{font-size:.92rem;color:#3b3a6b;margin:.2rem 0}
.terms ul{padding-left:1.1rem;margin:.3rem 0}
#photo-img{width:100%;border-radius:12px;display:block;margin-bottom:1rem}
.photo-actions{display:flex;gap:.6rem;flex-wrap:wrap}
canvas#fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:60}

@media (min-width:720px){
  .nav-in{padding:0 2rem}
  .sec{padding-left:2rem;padding-right:2rem}
  .hero img{object-position:30% 28%}
  .songs{grid-template-columns:1fr 1fr}
  .year li{grid-template-columns:4rem 1fr}
}
@media (prefers-reduced-motion:reduce){
  html{scroll-behavior:auto}
  .hero img,.hero-in,.paper.new{animation:none}
}
</style>
</head>
<body>

<nav class="nav" aria-label="섹션 이동">
  <div class="nav-in">
    <a class="brand" href="#top">Kanna ♡</a>
    <div class="links">
      <a href="#messages">Messages</a>
      <a href="#songs">Songs</a>
      <a href="#gallery">Gallery</a>
      <a href="#story">Story</a>
      <a href="#letter">Letter</a>
    </div>
  </div>
</nav>

<header class="hero" id="top">
  <img src="/hero.jpg" alt="마이크를 든 아이리 칸나 일러스트" fetchpriority="high">
  <div class="hero-in">
    <p class="when" id="when">12월 2일</p>
    <h1>Happy Birthday, Kanna ♡</h1>
    <p class="name">아이리 칸나의 생일을 축하해요</p>
    <div class="dnum" id="dnum">D-00</div>
    <div class="units" aria-hidden="true">
      <div class="unit"><b id="u-d">00</b><span>days</span></div>
      <div class="unit"><b id="u-h">00</b><span>hours</span></div>
      <div class="unit"><b id="u-m">00</b><span>min</span></div>
      <div class="unit"><b id="u-s">00</b><span>sec</span></div>
    </div>
    <button class="btn main" type="button" id="photo-open-hero">롤페이퍼 사진 보기</button>
  </div>
</header>

<main>
<section class="sec" id="messages">
  <p class="eyebrow">with love</p>
  <h2>Messages</h2>
  <p class="lead">팬들이 칸나에게 남기는 롤페이퍼예요. 남긴 글은 아래 벽에 바로 붙어요.</p>

  <form class="compose" id="form" autocomplete="off">
    <p class="to">To. 칸나</p>
    <div class="row">
      <label class="l" for="name">닉네임</label>
      <input type="text" id="name" maxlength="12" placeholder="12자 이내" required>
    </div>
    <div class="row">
      <label class="l" for="body">축하 메시지</label>
      <textarea id="body" maxlength="200" placeholder="생일 축하해요, 칸나!" required></textarea>
    </div>
    <label class="agree">
      <input type="checkbox" id="agree">
      <span><button type="button" data-open="terms">이용 안내 · 개인정보 처리방침</button>에 동의해요 (필수)</span>
    </label>
    <div class="foot">
      <span class="count" id="count">0 / 200</span>
      <button class="btn main" id="send" type="submit">남기기</button>
    </div>
    <p class="msg-state" id="state" role="status" aria-live="polite"></p>
    <p class="note">메시지를 남기면 접속 IP가 변환된 값으로 저장돼요. 욕설·비방 글은 삭제될 수 있어요.</p>
  </form>

  <div class="gathered">
    <p><b id="total">0</b>개의 마음이 모였어요</p>
    <button class="btn" type="button" id="photo-open">사진으로 남기기</button>
  </div>
  <div class="wall" id="wall"></div>
</section>

<section class="sec" id="songs">
  <p class="eyebrow">her voice</p>
  <h2>Songs</h2>
  <p class="lead">칸나의 목소리로 채워진 노래들이에요.</p>
  <div class="songs" id="song-list"></div>
</section>

<section class="sec" id="gallery">
  <p class="eyebrow">drawn by fans</p>
  <h2>Gallery</h2>
  <p class="lead">팬들이 그린 칸나예요. 그림은 원 게시물과 작가님을 함께 보여드려요.</p>
  <div id="gal-wrap"></div>
</section>

<section class="sec" id="story">
  <p class="eyebrow">her story</p>
  <h2>Story</h2>
  <p class="lead">2022년 첫 데뷔부터 2024년 졸업까지의 발자취예요.</p>
  <ul class="legend">
    <li><i class="dot s"></i>활동</li>
    <li><i class="dot a"></i>음악 발매</li>
    <li><i class="dot m"></i>기록 달성</li>
  </ul>
  <div class="tl" id="tl"></div>
</section>

<section class="sec" id="letter">
  <p class="eyebrow">from us</p>
  <h2>Letter</h2>
  <p class="lead" id="letter-lead"></p>
  <div id="letter-box"></div>
</section>
</main>

<footer class="site">
  <p class="big">Happy Birthday, Kanna ♡</p>
  <p id="credit-make"></p>
  <p>이 사이트는 아이리 칸나의 생일을 축하하기 위해 팬이 만든 비공식 팬 페이지예요. 광고나 후원 없이 운영돼요.</p>
  <p id="credit-art"></p>
  <p>모든 콘텐츠의 권리는 원저작자에게 있어요.</p>
  <p><button type="button" data-open="terms">이용 안내 · 개인정보 처리방침</button></p>
</footer>

<dialog id="terms" aria-labelledby="terms-h">
  <div class="dlg-in terms">
    <div class="dlg-head"><h3 id="terms-h">이용 안내 및 개인정보 처리방침</h3><button class="x" type="button" data-close aria-label="닫기">✕</button></div>
    <h4>1. 사이트 소개</h4>
    <p>이 사이트는 아이리 칸나의 생일을 축하하기 위해 팬이 만든 비공식·비영리 팬 페이지예요. 본인 및 소속사와 관계가 없고, 광고나 후원 없이 운영돼요.</p>
    <h4>2. 메시지 작성 안내</h4>
    <ul>
      <li>닉네임과 메시지는 누구나 볼 수 있게 공개돼요. 본명 같은 개인정보는 적지 말아 주세요.</li>
      <li>욕설·비방, 타인의 개인정보, 광고, 정치적인 내용 등 생일 축하와 관계없는 글은 알리지 않고 삭제될 수 있어요.</li>
      <li>글의 내용에 대한 책임은 작성자에게 있어요.</li>
      <li>만 14세 미만은 보호자의 동의를 받은 뒤 작성해 주세요.</li>
    </ul>
    <h4>3. 메시지의 이용</h4>
    <p>메시지의 저작권은 작성자에게 있어요. 메시지를 남기면 아래 범위에서 운영자가 이용하는 데 동의한 것으로 봐요.</p>
    <ul>
      <li>이 사이트에 게시</li>
      <li>모인 메시지를 롤페이퍼 사진으로 만들어 공유</li>
      <li>칸나에게 생일 축하 메시지로 전달</li>
    </ul>
    <h4>4. 수집하는 정보</h4>
    <p>닉네임, 메시지 내용, 작성 일시, 접속 IP를 수집해요. IP는 원문이 아니라 되돌리기 어려운 변환값으로 저장하고, 도배와 악용을 막는 데만 써요. 사이트에 공개하지 않아요.</p>
    <h4>5. 보관과 삭제</h4>
    <p id="t-keep"></p>
    <p>이미 저장되거나 공유된 롤페이퍼 사진은 운영자가 회수할 수 없어요.</p>
    <h4>6. 외부 서비스</h4>
    <ul>
      <li>Cloudflare: 사이트 호스팅과 메시지 저장 (해외 데이터센터에 저장될 수 있어요)</li>
      <li>Google Fonts, jsDelivr: 글꼴 제공</li>
      <li>YouTube, X: 노래와 팬아트 표시 (등록된 경우에만)</li>
    </ul>
    <p>별도의 쿠키나 방문 분석 도구는 쓰지 않아요. 브라우저에는 닉네임과 내가 남긴 메시지 번호만 저장돼요.</p>
    <h4>7. 삭제 요청과 문의</h4>
    <p id="t-contact"></p>
  </div>
</dialog>

<dialog id="photo" aria-labelledby="photo-h">
  <div class="dlg-in">
    <div class="dlg-head"><h3 id="photo-h">모인 메시지로 만든 롤페이퍼</h3><button class="x" type="button" data-close aria-label="닫기">✕</button></div>
    <p id="photo-state" class="note"></p>
    <img id="photo-img" alt="모인 메시지로 만든 롤페이퍼 사진" hidden>
    <div class="photo-actions">
      <a class="btn main" id="photo-save" download="kanna-rollpaper.png" hidden>저장하기</a>
    </div>
  </div>
</dialog>

<canvas id="fx" aria-hidden="true"></canvas>

<script>
var CFG = __CONFIG__;
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var HOUR = 3600000, DAY = 86400000, KST = 9 * HOUR;
  function pad(n){ return (n < 10 ? '0' : '') + n; }

  /* ---------- countdown & letter lock ---------- */
  var letterOpen = Date.parse(CFG.letterOpen);
  var letterShown = null;
  function birthdayOpen(year){ return Date.UTC(year, CFG.month - 1, CFG.day) - KST; }
  function tick(){
    var now = Date.now();
    var y = new Date(now + KST).getUTCFullYear();
    var open = birthdayOpen(y);
    var isToday = now >= open && now < open + DAY;
    var target = now < open ? open : birthdayOpen(y + 1);
    var diff = Math.max(0, target - now);
    if (isToday) diff = 0;
    var d = Math.floor(diff / DAY), h = Math.floor(diff % DAY / HOUR), m = Math.floor(diff % HOUR / 60000), s = Math.floor(diff % 60000 / 1000);
    $('u-d').textContent = pad(d); $('u-h').textContent = pad(h); $('u-m').textContent = pad(m); $('u-s').textContent = pad(s);
    $('dnum').textContent = isToday ? 'D-Day' : 'D-' + pad(Math.ceil(diff / DAY));
    $('when').textContent = isToday ? '오늘은 칸나의 생일이에요' : CFG.month + '월 ' + CFG.day + '일';
    var unlocked = now >= letterOpen;
    if (unlocked !== letterShown) { letterShown = unlocked; renderLetter(unlocked); }
  }
  function renderLetter(unlocked){
    var box = $('letter-box'); box.textContent = '';
    var od = new Date(letterOpen + KST);
    var when = (od.getUTCMonth() + 1) + '월 ' + od.getUTCDate() + '일 ' + pad(od.getUTCHours()) + '시';
    $('letter-lead').textContent = unlocked ? '팬들이 칸나에게 쓴 편지예요.' : '편지는 ' + when + '에 열려요.';
    var card = document.createElement('div'); card.className = 'letter';
    if (!unlocked) {
      card.classList.add('locked');
      var seal = document.createElement('div'); seal.className = 'seal'; seal.textContent = '♡';
      var h = document.createElement('h3'); h.textContent = '아직은 비밀이에요';
      var p = document.createElement('p'); p.textContent = '편지가 열릴 때까지 메시지 보드에 축하 메시지를 남겨 주세요.';
      card.appendChild(seal); card.appendChild(h); card.appendChild(p);
    } else {
      var dear = document.createElement('p'); dear.className = 'dear'; dear.textContent = 'Dear Kanna,';
      card.appendChild(dear);
      CFG.letter.forEach(function(t){ var p = document.createElement('p'); p.textContent = t; card.appendChild(p); });
      var sg = document.createElement('div'); sg.className = 'sign';
      sg.appendChild(document.createTextNode(od.getUTCFullYear() + '. ' + pad(od.getUTCMonth() + 1) + '. ' + pad(od.getUTCDate())));
      var b = document.createElement('b'); b.textContent = '칸나를 응원하는 팬들이'; sg.appendChild(b);
      card.appendChild(sg);
    }
    box.appendChild(card);
  }
  tick(); setInterval(tick, 1000);

  /* ---------- footer / terms text ---------- */
  if (CFG.maker) $('credit-make').textContent = '기획 · 제작 ' + CFG.maker;
  else $('credit-make').remove();
  var art = $('credit-art');
  if (CFG.artist && CFG.artist.name) {
    art.appendChild(document.createTextNode('메인 일러스트 © '));
    var a = document.createElement(CFG.artist.url ? 'a' : 'span'); a.textContent = CFG.artist.name;
    if (CFG.artist.url) { a.href = CFG.artist.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; }
    art.appendChild(a);
  } else art.textContent = '메인 일러스트의 저작권은 원작자에게 있어요.';
  $('t-keep').textContent = (CFG.endDate ? CFG.endDate + '까지 보관하고, 그날 데이터베이스 전체를 삭제해요. ' : '사이트 운영이 끝나면 데이터베이스 전체를 삭제해요. ') + '삭제를 요청한 메시지는 확인 후 바로 지워요.';
  $('t-contact').textContent = CFG.contact ? '삭제 요청이나 문의는 ' + CFG.contact + '로 연락해 주세요. 작성한 닉네임, 메시지, 날짜를 함께 알려주시면 확인 후 처리해요.' : '삭제 요청이나 문의는 사이트 운영자에게 연락해 주세요.';

  /* ---------- dialogs ---------- */
  function open(d){ if (d.showModal) d.showModal(); else d.setAttribute('open', ''); }
  document.addEventListener('click', function(e){
    var o = e.target.closest('[data-open]');
    if (o) { open($(o.getAttribute('data-open'))); return; }
    if (e.target.closest('[data-close]')) { e.target.closest('dialog').close(); return; }
    if (e.target.tagName === 'DIALOG') e.target.close();
  });

  /* ---------- songs ---------- */
  var sl = $('song-list');
  if (CFG.songs.length) {
    CFG.songs.forEach(function(s){
      var w = document.createElement('div'); w.className = 'song';
      var f = document.createElement('iframe');
      f.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(s.id);
      f.title = s.title || '칸나의 노래'; f.loading = 'lazy'; f.allowFullscreen = true;
      f.allow = 'accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
      var p = document.createElement('p'); p.textContent = s.title || '';
      w.appendChild(f); if (s.title) w.appendChild(p); sl.appendChild(w);
    });
  } else {
    var sn = document.createElement('div'); sn.className = 'soon'; sn.textContent = '노래는 곧 채워질 거예요.'; sl.appendChild(sn);
  }

  /* ---------- gallery ---------- */
  var gw = $('gal-wrap');
  if (CFG.fanarts.length) {
    var g = document.createElement('div'); g.className = 'gal'; g.id = 'gal';
    CFG.fanarts.forEach(function(u){
      var bq = document.createElement('blockquote'); bq.className = 'twitter-tweet';
      var a = document.createElement('a'); a.href = u.replace('x.com', 'twitter.com'); bq.appendChild(a); g.appendChild(bq);
    });
    gw.appendChild(g);
    var ar = document.createElement('div'); ar.className = 'arrows';
    [['‹', -1, '이전 그림'], ['›', 1, '다음 그림']].forEach(function(x){
      var b = document.createElement('button'); b.type = 'button'; b.textContent = x[0]; b.setAttribute('aria-label', x[2]);
      b.onclick = function(){ g.scrollBy({left: x[1] * g.clientWidth * .8, behavior: 'smooth'}); };
      ar.appendChild(b);
    });
    gw.appendChild(ar);
    var sc = document.createElement('script'); sc.src = 'https://platform.twitter.com/widgets.js'; sc.async = true; document.body.appendChild(sc);
  } else {
    var gn = document.createElement('div'); gn.className = 'soon'; gn.textContent = '팬아트는 곧 채워질 거예요.'; gw.appendChild(gn);
  }

  /* ---------- timeline ---------- */
  var T = [
    {y:2022, t:'첫 데뷔', e:[
      ['08.20','유메퍼센트 소속으로 첫 데뷔','s'],
      ['09.23','아리스 마나와 합동 방송 진행','s'],
      ['12.11','유메퍼센트 소속 활동 종료','s']]},
    {y:2023, t:'스텔라이브 데뷔와 성장', e:[
      ['01.07','스텔라이브 소속으로 트위치 방송 데뷔','s'],
      ['01.23','트위치 팔로워 5만 명 달성','m'],
      ['02.19','트위치 팔로워 10만 명 달성','m'],
      ['02.25','유튜브 구독자 5만 명 달성','m'],
      ['03.07','트위치 파트너 스트리머 계약','s'],
      ['05.14','첫 번째 신의상 공개','s'],
      ['05.26','첫 번째 싱글 앨범 《ADDICT!ON》 발매','a'],
      ['06.16','유튜브 구독자 10만 명 달성','m'],
      ['11.09','두 번째 싱글 앨범 《최종화》 발매','a'],
      ['11.18','첫 3D 모델 공개 및 3D 데뷔','s'],
      ['12.30','유튜브 구독자 15만 명 달성','m'],
      ['12.31','트위치 팔로워 20만 명 달성','m']]},
    {y:2024, t:'음악 활동과 졸업', e:[
      ['01.27','첫 번째 단독 콘서트 개최','s'],
      ['02.02','트위치에서 치지직으로 플랫폼 이전 발표','s'],
      ['02.21','유튜브 뮤직 채널 구독자 10만 명 달성','m'],
      ['03.01','치지직 팔로워 10만 명 달성','m'],
      ['07.06','《에픽세븐》 OST 《Frozen Eclipse》 발매','a'],
      ['07.08','유튜브 구독자 20만 명 달성','m'],
      ['07.18','칸나 2.0 모델 및 두 번째 신의상 공개','s'],
      ['07.25','세 번째 싱글 《푸른 보석과 어린 용》 발매','a'],
      ['08.21','일본어 싱글 《最終花》 발매','a'],
      ['09.09','유튜브 뮤직 채널 구독자 15만 명 달성','m'],
      ['11.04','스텔라이브 졸업 발표','s'],
      ['12.02','마지막 방송 및 졸업 콘서트 개최. 스텔라이브 공식 활동 종료','s']]}
  ];
  var tl = $('tl');
  T.forEach(function(Y){
    var sec = document.createElement('section'); sec.className = 'year';
    var h = document.createElement('h3'); h.textContent = Y.y;
    var p = document.createElement('p'); p.className = 'phase'; p.textContent = Y.t;
    var ol = document.createElement('ol');
    Y.e.forEach(function(r){
      var li = document.createElement('li'); li.className = r[2];
      var dot = document.createElement('i'); dot.className = 'dot ' + r[2];
      var tm = document.createElement('time'); tm.textContent = r[0];
      var sp = document.createElement('span'); sp.textContent = r[1];
      li.appendChild(dot); li.appendChild(tm); li.appendChild(sp); ol.appendChild(li);
    });
    sec.appendChild(h); sec.appendChild(p); sec.appendChild(ol); tl.appendChild(sec);
  });

  /* ---------- roll paper ---------- */
  var ADMIN = new URLSearchParams(location.search).get('admin');
  var wall = $('wall'), state = $('state');
  var TINTS = ['#ffffff', '#e9edff', '#fde9f7', '#dff1ff'];
  var MSGS = [], TOTAL = 0;

  function mine(){ try { return JSON.parse(localStorage.getItem('kanna-mine') || '[]'); } catch (e) { return []; } }
  function remember(id){ try { var m = mine(); m.push(id); localStorage.setItem('kanna-mine', JSON.stringify(m.slice(-50))); } catch (e) {} }

  function paper(m, isNew){
    var el = document.createElement('article');
    el.className = 'paper' + (isNew ? ' new' : '');
    el.style.setProperty('--r', (((m.id * 37) % 7) - 3) * 0.4 + 'deg');
    el.style.background = TINTS[m.id % 4];
    var p = document.createElement('p'); p.textContent = m.body;
    var f = document.createElement('footer');
    var b = document.createElement('b'); b.textContent = m.name;
    var s = document.createElement('span');
    s.textContent = new Date(m.created_at).toLocaleDateString('ko-KR', {month:'numeric', day:'numeric'});
    f.appendChild(b); f.appendChild(s);
    if (ADMIN) {
      var d = document.createElement('button'); d.className = 'del'; d.type = 'button'; d.textContent = '삭제';
      d.onclick = function(){
        fetch('/api/messages/' + m.id, {method:'DELETE', headers:{'x-admin-key':ADMIN}}).then(function(r){
          if (r.ok) { el.remove(); MSGS = MSGS.filter(function(x){ return x.id !== m.id; }); setTotal(TOTAL - 1); }
        });
      };
      f.appendChild(d);
    }
    el.appendChild(p); el.appendChild(f);
    return el;
  }
  function setTotal(n){
    TOTAL = Math.max(0, n); $('total').textContent = TOTAL;
    var e = $('empty');
    if (!TOTAL && !e) {
      e = document.createElement('p'); e.className = 'empty'; e.id = 'empty';
      e.textContent = '아직 붙은 메시지가 없어요. 첫 번째 축하를 남겨 주세요.'; wall.appendChild(e);
    } else if (TOTAL && e) e.remove();
  }
  function load(){
    fetch('/api/messages').then(function(r){
      return r.json().then(function(j){ if (!r.ok) throw new Error(j.error || '불러오지 못했어요'); return j; });
    }).then(function(j){
      wall.textContent = ''; MSGS = j.messages;
      j.messages.forEach(function(m){ wall.appendChild(paper(m, false)); });
      setTotal(j.total);
    }).catch(function(e){
      wall.textContent = '';
      var p = document.createElement('p'); p.className = 'empty';
      p.textContent = '롤페이퍼를 불러오지 못했어요. ' + e.message; wall.appendChild(p);
    });
  }
  load();

  try { $('name').value = localStorage.getItem('kanna-name') || ''; } catch (e) {}
  $('body').addEventListener('input', function(){ $('count').textContent = this.value.length + ' / 200'; });

  $('form').addEventListener('submit', function(ev){
    ev.preventDefault();
    var name = $('name').value.trim(), body = $('body').value.trim();
    if (!name || !body) { state.textContent = '닉네임과 메시지를 모두 적어 주세요.'; return; }
    if (!$('agree').checked) { state.textContent = '이용 안내와 개인정보 처리방침에 동의해 주세요.'; return; }
    var btn = $('send'); btn.disabled = true; state.textContent = '';
    fetch('/api/messages', {method:'POST', headers:{'content-type':'application/json'},
      body: JSON.stringify({name:name, body:body, agree:true})})
    .then(function(r){ return r.json().then(function(j){ if (!r.ok) throw new Error(j.error || '남기지 못했어요'); return j; }); })
    .then(function(j){
      var e = $('empty'); if (e) e.remove();
      MSGS.unshift(j.message); remember(j.message.id);
      wall.insertBefore(paper(j.message, true), wall.firstChild);
      setTotal(TOTAL + 1);
      $('body').value = ''; $('count').textContent = '0 / 200';
      try { localStorage.setItem('kanna-name', name); } catch (e2) {}
      state.textContent = '붙였어요. 축하해 주셔서 고마워요!';
      petals();
    })
    .catch(function(e){ state.textContent = e.message; })
    .then(function(){ btn.disabled = false; });
  });

  /* ---------- roll paper photo (canvas) ---------- */
  var photoUrl = null;
  function rr(c, x, y, w, h, r){
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  function wrap(c, text, maxW){
    var out = [];
    text.split('\\n').forEach(function(par){
      var line = '';
      for (var i = 0; i < par.length; i++) {
        var t = line + par[i];
        if (c.measureText(t).width > maxW && line) { out.push(line); line = par[i]; } else line = t;
      }
      out.push(line);
    });
    return out;
  }
  function drawPhoto(msgs, ids){
    var W = 1080, P = 56, G = 28, colW = (W - P * 2 - G) / 2, LH = 46, PAD = 30, MAXL = 9;
    var BODY = '400 30px "Pretendard Variable", Pretendard, sans-serif';
    var NAME = '700 28px "Gowun Batang", serif';
    var tmp = document.createElement('canvas').getContext('2d'); tmp.font = BODY;
    var items = msgs.slice(0, 80).map(function(m){
      var lines = wrap(tmp, m.body, colW - PAD * 2);
      if (lines.length > MAXL) { lines = lines.slice(0, MAXL); lines[MAXL - 1] = lines[MAXL - 1].slice(0, -1) + '…'; }
      return {m: m, lines: lines, h: PAD + lines.length * LH + 18 + 40 + PAD - 8};
    });
    var cols = [0, 0], headerH = 360;
    items.forEach(function(it){
      var k = cols[0] <= cols[1] ? 0 : 1;
      it.x = P + k * (colW + G); it.y = headerH + cols[k]; cols[k] += it.h + G;
    });
    var H = headerH + Math.max(cols[0], cols[1]) + 150;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    var bg = c.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#cfeafc'); bg.addColorStop(.5, '#e3e0ff'); bg.addColorStop(1, '#fbe1f4');
    c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.textAlign = 'center'; c.fillStyle = '#1d1b4d';
    c.font = 'italic 600 92px "Cormorant Garamond", "Gowun Batang", serif'; c.fillText('Happy Birthday,', W / 2, 150);
    c.fillText('Kanna ♡', W / 2, 250);
    c.font = '400 32px "Gowun Batang", serif'; c.fillStyle = '#5b5994';
    c.fillText(CFG.month + '월 ' + CFG.day + '일  칸나에게 모인 ' + TOTAL + '개의 마음', W / 2, 318);
    c.textAlign = 'left';
    items.forEach(function(it){
      var own = ids.indexOf(it.m.id) >= 0;
      c.save(); c.shadowColor = 'rgba(29,27,77,.25)'; c.shadowBlur = 24; c.shadowOffsetY = 12;
      c.fillStyle = TINTS[it.m.id % 4]; rr(c, it.x, it.y, colW, it.h, 18); c.fill(); c.restore();
      if (own) { c.lineWidth = 6; c.strokeStyle = '#e07fd6'; rr(c, it.x, it.y, colW, it.h, 18); c.stroke(); }
      c.fillStyle = '#1d1b4d'; c.font = BODY;
      it.lines.forEach(function(l, i){ c.fillText(l, it.x + PAD, it.y + PAD + 30 + i * LH - 6); });
      c.font = NAME; c.fillStyle = '#5b5994';
      c.fillText('- ' + it.m.name, it.x + PAD, it.y + it.h - PAD + 2);
    });
    c.textAlign = 'center'; c.fillStyle = '#5b5994'; c.font = '400 26px "Gowun Batang", serif';
    c.fillText('팬이 만든 비공식 기념 페이지', W / 2, H - 70);
    return cv;
  }
  function openPhoto(){
    var dlg = $('photo'), st = $('photo-state'), img = $('photo-img'), sv = $('photo-save');
    open(dlg); img.hidden = true; sv.hidden = true;
    if (!MSGS.length) { st.textContent = '아직 모인 메시지가 없어요. 첫 번째 마음을 남겨 주세요.'; return; }
    st.textContent = '롤페이퍼를 그리는 중이에요…';
    var fonts = [document.fonts.load('600 30px "Gowun Batang"'), document.fonts.load('italic 600 92px "Cormorant Garamond"'), document.fonts.load('400 30px "Pretendard Variable"')];
    Promise.all(fonts).catch(function(){}).then(function(){
      var cv = drawPhoto(MSGS, mine());
      cv.toBlob(function(b){
        if (!b) { st.textContent = '사진을 만들지 못했어요. 잠시 후 다시 시도해 주세요.'; return; }
        if (photoUrl) URL.revokeObjectURL(photoUrl);
        photoUrl = URL.createObjectURL(b);
        img.src = photoUrl; img.hidden = false; sv.href = photoUrl; sv.hidden = false;
        st.textContent = '길게 누르거나 저장하기를 눌러 사진으로 남겨 보세요.';
      }, 'image/png');
    });
  }
  $('photo-open').addEventListener('click', openPhoto);
  $('photo-open-hero').addEventListener('click', openPhoto);

  /* ---------- petals (after posting) ---------- */
  function petals(){
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = $('fx'), x = c.getContext('2d'), dpr = window.devicePixelRatio || 1;
    c.width = innerWidth * dpr; c.height = innerHeight * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
    var cols = ['#e07fd6', '#4f4fe0', '#9fd2f5', '#ffffff', '#b8a8ff'];
    var P = [];
    for (var i = 0; i < 70; i++) P.push({
      x: innerWidth * (.15 + Math.random() * .7), y: innerHeight * .55,
      vx: (Math.random() - .5) * 7, vy: -(4 + Math.random() * 8), w: 5 + Math.random() * 7, h: 3 + Math.random() * 4,
      r: Math.random() * 6, vr: (Math.random() - .5) * .3, c: cols[i % cols.length]
    });
    var t0 = performance.now();
    (function step(t){
      var k = t - t0; x.clearRect(0, 0, innerWidth, innerHeight);
      P.forEach(function(p){
        p.vy += .22; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        x.save(); x.translate(p.x, p.y); x.rotate(p.r);
        x.globalAlpha = Math.max(0, 1 - k / 2400); x.fillStyle = p.c;
        x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore();
      });
      if (k < 2400) requestAnimationFrame(step); else x.clearRect(0, 0, innerWidth, innerHeight);
    })(t0);
  }
})();
</script>
</body>
</html>
`;
const HERO_B64 = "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";

let heroBytes = null;
let ready = false;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json;charset=utf-8", "cache-control": "no-store" },
  });
}

async function init(env) {
  if (ready) return;
  await env.DB.prepare(
    "CREATE TABLE IF NOT EXISTS kanna_messages (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, body TEXT NOT NULL, ip TEXT, created_at INTEGER NOT NULL)"
  ).run();
  ready = true;
}

async function hashIp(ip) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("kanna:" + ip));
  return [...new Uint8Array(buf)].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function clean(s, max) {
  return String(s || "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, max);
}

function page() {
  const cfg = JSON.stringify(CONFIG).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, "");
  return HTML.replace("__CONFIG__", () => cfg);
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const path = url.pathname;

    if (path === "/hero.jpg") {
      if (!heroBytes) heroBytes = Uint8Array.from(atob(HERO_B64), (c) => c.charCodeAt(0));
      return new Response(heroBytes, {
        headers: { "content-type": "image/jpeg", "cache-control": "public, max-age=86400" },
      });
    }

    if (path === "/api/messages" || path.startsWith("/api/messages/")) {
      if (!env.DB) return json({ error: "D1 데이터베이스를 DB 라는 이름으로 바인딩해 주세요." }, 500);
      try {
        await init(env);

        if (path === "/api/messages" && req.method === "GET") {
          const { results } = await env.DB.prepare(
            "SELECT id, name, body, created_at FROM kanna_messages ORDER BY id DESC LIMIT 300"
          ).all();
          const c = await env.DB.prepare("SELECT COUNT(*) AS n FROM kanna_messages").first();
          return json({ messages: results, total: c ? c.n : results.length });
        }

        if (path === "/api/messages" && req.method === "POST") {
          let data;
          try { data = await req.json(); } catch { return json({ error: "잘못된 요청이에요." }, 400); }
          if (data.agree !== true) return json({ error: "이용 안내와 개인정보 처리방침에 동의해 주세요." }, 400);
          const name = clean(data.name, 12).replace(/\n/g, " ");
          const body = clean(data.body, 200);
          if (!name || !body) return json({ error: "닉네임과 메시지를 모두 적어 주세요." }, 400);

          const ip = await hashIp(req.headers.get("cf-connecting-ip") || "unknown");
          const now = Date.now();
          const recent = await env.DB.prepare(
            "SELECT COUNT(*) AS n FROM kanna_messages WHERE ip = ? AND created_at > ?"
          ).bind(ip, now - 20000).first();
          if (recent && recent.n > 0) return json({ error: "조금만 있다가 다시 남겨 주세요." }, 429);

          const r = await env.DB.prepare(
            "INSERT INTO kanna_messages (name, body, ip, created_at) VALUES (?, ?, ?, ?)"
          ).bind(name, body, ip, now).run();
          return json({ message: { id: r.meta.last_row_id, name, body, created_at: now } }, 201);
        }

        if (req.method === "DELETE" && path.startsWith("/api/messages/")) {
          const key = req.headers.get("x-admin-key");
          if (!env.ADMIN_KEY || key !== env.ADMIN_KEY) return json({ error: "권한이 없어요." }, 403);
          const id = parseInt(path.split("/").pop(), 10);
          if (!id) return json({ error: "잘못된 요청이에요." }, 400);
          await env.DB.prepare("DELETE FROM kanna_messages WHERE id = ?").bind(id).run();
          return json({ ok: true });
        }

        return json({ error: "지원하지 않는 요청이에요." }, 405);
      } catch (e) {
        return json({ error: "서버에서 문제가 생겼어요." }, 500);
      }
    }

    if (path === "/") {
      return new Response(page(), {
        headers: {
          "content-type": "text/html;charset=utf-8",
          "x-content-type-options": "nosniff",
          "referrer-policy": "no-referrer",
        },
      });
    }

    return new Response("Not found", { status: 404 });
  },
};
