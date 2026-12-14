#!/usr/bin/env python3
"""Realm Square explainer - HTML broadcast-style package.
Writes index.html + SRT files, renders frames with Playwright (deterministic clock), encodes mp4 with ffmpeg."""
import json, os, subprocess, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent
FPS = 30
W, H = 1280, 720

SCENES = [
    dict(kind="open", start=0, end=5,
         kicker="WEEKLY PACKAGE · 주간 패키지",
         title="REALM SQUARE", sub="렐름 스퀘어 · 비공식 팬 커뮤니티",
         ko="렐름 스퀘어는 Gno.land 팬이 모이는 비공식 커뮤니티 허브입니다.",
         en="Realm Square is an unofficial Gno.land fan hub."),
    dict(kind="story", start=5, end=15, idx=0, shot="home.jpg",
         kicker="01 · 커뮤니티 허브", title="팬이 모이는 Gno.land 한국 허브",
         bullets=["Gno.land 한국 팬을 위한 비공식 허브", "온체인 기록과 팬 활동을 한곳에서", "메인 화면에서 바로 시작"],
         ko="렐름 스퀘어는 Gno.land 팬이 모이는 비공식 커뮤니티 허브입니다.",
         en="Realm Square is an unofficial fan hub for Gno.land users in Korea."),
    dict(kind="story", start=15, end=26, idx=1, shot="wallet.jpg",
         kicker="02 · 지갑 연결", title="지갑 연결 5단계, 서명은 내 Adena에서만",
         bullets=["Adena 지갑을 만들고 테스트넷 연결", "버튼으로 지갑을 사이트에 연결", "서명은 항상 내 지갑에서 직접"],
         ko="지갑 연결은 5단계이며, 서명은 항상 내 Adena 지갑에서 직접 합니다.",
         en="Five wallet steps. Every signature happens in your own Adena wallet."),
    dict(kind="story", start=26, end=37, idx=2, shot="attendance.jpg",
         kicker="03 · 출석과 활동", title="매일 출석 도장, 활동은 내 기록으로",
         bullets=["오늘 출석 버튼으로 도장 찍기", "연속 출석과 누적 출석 확인", "기록 등록은 본인 서명으로만"],
         ko="출석 도장은 매일 찍고, 기록 등록은 내 서명으로만 진행됩니다.",
         en="Stamp attendance daily. Records are registered only with your own signature."),
    dict(kind="story", start=37, end=48, idx=3, shot="contest.jpg", shot2="meetup.jpg",
         kicker="04 · 대회와 밋업", title="대회는 준비 중, 밋업 배지는 현장 코드로",
         bullets=["첫 커뮤니티 대회를 준비 중", "밋업 출석 배지는 현장 코드로 받기", "준비가 끝나면 사이트에서 바로 안내"],
         ko="대회는 첫 회차를 준비 중이고, 밋업 출석 배지는 현장 코드로 받습니다.",
         en="The first contest is being prepared. Meetup badges use an on-site code."),
    dict(kind="story", start=48, end=60, idx=4, shot="realm_status.jpg",
         kicker="05 · 온체인 등록 상태", title="렐름 4개 승인 완료<br>온체인에서 가동 중",
         bullets=["Onyx 테스트넷 realm 4개 승인 완료", "회원 · 출석 · 대회 · 밋업 렐름 공개", "이제 지갑 서명으로 실제 호출 가능"],
         ko="네 개 렐름이 승인되어 Onyx 테스트넷에서 가동 중입니다.",
         en="All four realms are approved and live on the Onyx testnet."),
    dict(kind="close", start=60, end=70,
         kicker="비공식 팬 프로젝트 · UNOFFICIAL FAN PROJECT",
         title="Realm Square", sub="Gnome Tavern Hackathon · 제출 마감 2026-12-18 10:00 KST",
         ko="Gno.land 팀과 관계없는 팬 프로젝트입니다. 시드 문구와 개인키는 묻지 않습니다.",
         en="Not affiliated with the Gno.land team. We never ask for seed phrases or private keys."),
]
TOTAL = SCENES[-1]["end"]
RUNDOWN = ["커뮤니티 허브", "지갑 연결", "출석과 활동", "대회와 밋업", "온체인 등록 상태"]


def srt_time(sec):
    ms = int(round(sec * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def write_srt(lang):
    lines = []
    for i, sc in enumerate(SCENES, 1):
        start = sc["start"] + 0.6
        end = sc["end"] - 0.4
        lines += [str(i), f"{srt_time(start)} --> {srt_time(end)}", sc[lang], ""]
    (ROOT / f"realm_square_{lang}.srt").write_text("\n".join(lines), encoding="utf-8")


HTML = r"""<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<style>
html,body{margin:0;width:1280px;height:720px;overflow:hidden;background:#0C162C;
  font-family:"Noto Sans CJK KR","Noto Sans KR","Noto Sans CJK JP",sans-serif;color:#F4F1EA}
.scene{position:absolute;inset:0;opacity:0}
.bg{position:absolute;inset:0;background:radial-gradient(ellipse at 70% 30%,#1B2A4A 0%,#0C162C 60%,#060C18 100%)}
.topbar{position:absolute;left:0;right:0;top:0;height:6px;background:#E8B450}
.bug{position:absolute;right:40px;top:24px;font-weight:700;font-size:18px;letter-spacing:2px;color:#E8B450}
.bug span{color:#F4F1EA;opacity:.7;font-weight:400;font-size:14px;margin-left:10px}
.rundown{position:absolute;left:0;top:40px;width:210px;bottom:110px;background:#0A1322;border-right:2px solid #1E2C48}
.rundown h4{margin:18px 18px 10px;font-size:14px;letter-spacing:3px;color:#8FA0BF;font-weight:400}
.ri{margin:0 0 6px;padding:12px 18px;font-size:17px;color:#8FA0BF;border-left:4px solid transparent}
.ri.on{color:#0C162C;background:#E8B450;font-weight:700;border-left-color:#fff}
.kicker{position:absolute;left:250px;top:58px;font-size:18px;letter-spacing:2px;color:#E8B450;font-weight:700}
.title{position:absolute;left:250px;top:96px;width:400px;font-size:40px;line-height:1.25;font-weight:800}
.bul{position:absolute;left:250px;top:300px;width:400px;font-size:19px;line-height:1.5;color:#D9DEE8}
.bul div{margin-bottom:12px;padding-left:24px;position:relative}
.bul div:before{content:"";position:absolute;left:0;top:11px;width:10px;height:10px;background:#E8B450}
.frame{position:absolute;left:700px;top:128px;width:520px;height:390px;border:2px solid #E8B450;
  background:#1A2740;box-shadow:0 10px 40px rgba(0,0,0,.5);overflow:hidden}
.frame img{width:100%;height:100%;object-fit:cover;object-position:top}
.frame.two{width:270px;height:202px;top:150px;left:680px}
.frame.two2{left:985px;top:330px;width:250px;height:187px}
.lt{position:absolute;left:240px;right:0;bottom:92px;height:86px;background:linear-gradient(90deg,#E8B450 0,#E8B450 10px,#0A1322 10px)}
.lt .ko{position:absolute;left:34px;top:12px;font-size:26px;font-weight:700;color:#F4F1EA}
.lt .en{position:absolute;left:34px;top:50px;font-size:19px;color:#E8B450}
.ticker{position:absolute;left:0;right:0;bottom:0;height:28px;background:#E8B450;color:#0C162C;overflow:hidden;white-space:nowrap}
.ticker div{position:absolute;top:4px;font-size:16px;font-weight:700;letter-spacing:1px}
.open{text-align:center}
.open .big{position:absolute;left:0;right:0;top:250px;font-size:96px;font-weight:900;letter-spacing:6px;color:#E8B450}
.open .sub{position:absolute;left:0;right:0;top:380px;font-size:30px;color:#F4F1EA}
.open .kick{position:absolute;left:0;right:0;top:200px;font-size:20px;letter-spacing:4px;color:#8FA0BF}
.open .bar{position:absolute;left:340px;top:470px;height:4px;width:600px;background:#E8B450}
.open .ln{position:absolute;left:0;right:0;top:520px;font-size:22px;color:#F4F1EA}
.open .ln2{position:absolute;left:0;right:0;top:560px;font-size:20px;color:#E8B450}
.close .big{position:absolute;left:0;right:0;top:180px;font-size:72px;font-weight:900;color:#E8B450;text-align:center}
.close .kick{position:absolute;left:0;right:0;top:140px;font-size:20px;letter-spacing:3px;color:#8FA0BF;text-align:center}
.close .sub{position:absolute;left:0;right:0;top:280px;font-size:24px;color:#F4F1EA;text-align:center}
.close .ln{position:absolute;left:120px;right:120px;top:400px;font-size:24px;text-align:center;line-height:1.5}
.close .ln2{position:absolute;left:120px;right:120px;top:480px;font-size:20px;color:#E8B450;text-align:center;line-height:1.5}
</style></head>
<body>
<div id="stage"></div>
<script>
const SCENES = __SCENES__;
const RUNDOWN = __RUNDOWN__;
const TOTAL = __TOTAL__;
const TICKER = "REALM SQUARE · 비공식 팬 커뮤니티 · UNOFFICIAL FAN PROJECT · 렐름 4개 승인 완료 · ALL 4 REALMS LIVE ON ONYX · 시드 문구는 묻지 않습니다 · ";

const stage = document.getElementById("stage");
function el(tag, cls, html){const e=document.createElement(tag); if(cls) e.className=cls; if(html!==undefined) e.innerHTML=html; return e;}

const bg = el("div","bg"); stage.appendChild(bg);
stage.appendChild(el("div","topbar"));
const bug = el("div","bug","RS<span>WEEKLY · 비공식</span>"); stage.appendChild(bug);

const sceneEls = SCENES.map((sc)=>{
  const s = el("div","scene "+sc.kind);
  s.dataset.start = sc.start; s.dataset.end = sc.end;
  if(sc.kind==="open"){
    s.appendChild(el("div","kick",sc.kicker));
    s.appendChild(el("div","big",sc.title));
    s.appendChild(el("div","bar"));
    s.appendChild(el("div","sub",sc.sub));
    s.appendChild(el("div","ln",sc.ko));
    s.appendChild(el("div","ln2",sc.en));
  } else if(sc.kind==="close"){
    s.appendChild(el("div","kick",sc.kicker));
    s.appendChild(el("div","big",sc.title));
    s.appendChild(el("div","sub",sc.sub));
    s.appendChild(el("div","ln",sc.ko));
    s.appendChild(el("div","ln2",sc.en));
  } else {
    s.appendChild(el("div","kicker",sc.kicker));
    s.appendChild(el("div","title",sc.title));
    const b = el("div","bul"); sc.bullets.forEach(x=>b.appendChild(el("div","",x))); s.appendChild(b);
    const f = el("div","frame"); const im = document.createElement("img"); im.src="assets/"+sc.shot; f.appendChild(im); s.appendChild(f);
    if(sc.shot2){
      // second capture is shown as a small inset overlapping the first
      const f2 = el("div","frame two2"); const im2=document.createElement("img"); im2.src="assets/"+sc.shot2; f2.appendChild(im2); s.appendChild(f2);
    }
    const rd = el("div","rundown"); rd.appendChild(el("h4","","RUNDOWN"));
    RUNDOWN.forEach((r,i)=>{const it=el("div","ri"+(i===sc.idx?" on":""),(i+1)+"  "+r); rd.appendChild(it);});
    s.appendChild(rd);
    const lt = el("div","lt"); lt.appendChild(el("div","ko",sc.ko)); lt.appendChild(el("div","en",sc.en)); s.appendChild(lt);
  }
  stage.appendChild(s);
  return s;
});

const ticker = el("div","ticker"); const tk1 = el("div","",TICKER.repeat(3)); ticker.appendChild(tk1); stage.appendChild(ticker);

function clamp(x){return Math.max(0,Math.min(1,x));}

// Deterministic clock: called once per frame by the renderer.
function setT(t){
  SCENES.forEach((sc,i)=>{
    const s = sceneEls[i];
    const fin = clamp((t-sc.start)/0.4), fout = clamp((sc.end-t)/0.4);
    const op = Math.min(fin,fout);
    s.style.opacity = op;
    const local = t - sc.start;
    // slide the scene content slightly
    const dy = (1-fin)*14;
    s.style.transform = "translateY("+dy+"px)";
    // staggered reveal of body elements
    const kids = s.children;
    for(let k=0;k<kids.length;k++){
      const c = kids[k];
      const d = 0.5 + k*0.15;
      const v = clamp((local-d)/0.4);
      if(c.classList.contains("bg")) continue;
      c.style.opacity = (sc.kind==="story" && k>=0) ? v : 1;
    }
  });
  // ticker scroll
  const x = -((t*90) % 1100);
  tk1.style.transform = "translateX("+x+"px)";
  // progress bar in the bug
  bug.style.opacity = 0.6+0.4*Math.sin(t*2);
  // highlight pulse on the frame border
  document.querySelectorAll(".frame").forEach(f=>f.style.borderColor = "#E8B450");
}
setT(0);
window.setT = setT;
window.TOTAL = TOTAL;
</script>
</body></html>
"""


def write_html():
    html = HTML.replace("__SCENES__", json.dumps(SCENES, ensure_ascii=False))
    html = html.replace("__RUNDOWN__", json.dumps(RUNDOWN, ensure_ascii=False))
    html = html.replace("__TOTAL__", str(TOTAL))
    (ROOT / "index.html").write_text(html, encoding="utf-8")


def render():
    from playwright.sync_api import sync_playwright
    frames = ROOT / "frames"
    frames.mkdir(exist_ok=True)
    for f in frames.glob("*.jpg"):
        f.unlink()
    n = int(TOTAL * FPS)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox", "--allow-file-access-from-files"])
        pg = b.new_page(viewport={"width": W, "height": H})
        pg.goto((ROOT / "index.html").as_uri())
        pg.wait_for_timeout(800)
        for i in range(n):
            t = i / FPS
            pg.evaluate(f"setT({t})")
            pg.screenshot(path=str(frames / f"f{i:05d}.jpg"), type="jpeg", quality=92)
        b.close()
    print("frames", n)


def encode():
    out = ROOT / "realm_square_html_explainer.mp4"
    cmd = ["ffmpeg", "-y", "-framerate", str(FPS), "-i", str(ROOT / "frames" / "f%05d.jpg"),
           "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "veryfast", "-movflags", "+faststart", str(out)]
    subprocess.run(cmd, check=True)
    print("wrote", out)


if __name__ == "__main__":
    write_html(); write_srt("en"); write_srt("ko")
    step = sys.argv[1] if len(sys.argv) > 1 else "all"
    if step in ("all", "render"): render()
    if step in ("all", "encode"): encode()
