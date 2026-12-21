// Feedback-Knopf für alle Spiele. Sendet Einschätzung, Text und Spielstand.
(function(){
  const css=`#fbBtn{position:fixed;right:12px;bottom:12px;z-index:9;background:#e6f5c8;color:#00463c;border:0;border-radius:999px;padding:11px 16px;font:600 14px Inter,system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.25);cursor:pointer;min-height:44px}
#fbBox{position:fixed;inset:0;background:rgba(0,30,25,.6);display:none;place-items:center;z-index:30;padding:16px}
#fbBox.on{display:grid}
#fbBox>div{background:#fff;color:#121816;border-radius:16px;padding:18px;width:100%;max-width:380px;font:15px/1.4 Inter,system-ui,sans-serif}
#fbBox h3{margin:0 0 10px;font:700 20px "Inter Tight",Inter,sans-serif}
#fbBox .r{display:flex;gap:6px;margin-bottom:10px}
#fbBox .r button{flex:1;min-height:44px;border:1.5px solid #cfd8d5;background:#fff;border-radius:10px;font:600 14px Inter,system-ui,sans-serif;cursor:pointer;color:#121816}
#fbBox .r button.sel{background:#00463c;color:#fff;border-color:#00463c}
#fbBox textarea{width:100%;min-height:90px;border:1.5px solid #cfd8d5;border-radius:10px;padding:8px;font:inherit;box-sizing:border-box}
#fbBox .go{width:100%;margin-top:10px;min-height:46px;border:0;border-radius:10px;background:#00463c;color:#fff;font:700 15px Inter,system-ui,sans-serif;cursor:pointer}
#fbBox .x{background:none;border:0;color:#5b6763;margin-top:6px;width:100%;min-height:40px;cursor:pointer;font:500 14px Inter,system-ui,sans-serif}
#fbBox .s{font-size:13px;color:#5b6763;min-height:1.2em;margin-top:6px}`;
  const st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
  const btn=document.createElement("button");btn.id="fbBtn";btn.type="button";btn.textContent="Feedback";
  const box=document.createElement("div");box.id="fbBox";box.setAttribute("role","dialog");box.setAttribute("aria-label","Feedback");
  box.innerHTML=`<div><h3>Wie war's?</h3>
<div class="r"><button type="button" data-v="zu_leicht">Zu leicht</button><button type="button" data-v="passt">Passt</button><button type="button" data-v="zu_schwer">Zu schwer</button></div>
<textarea id="fbText" maxlength="1000" placeholder="Was war gut, was war nervig? (optional, Diktat geht auch)"></textarea>
<button class="go" type="button" id="fbSend">Senden</button>
<div class="s" id="fbMsg"></div>
<button class="x" type="button" id="fbClose">Schließen</button></div>`;
  document.body.append(btn,box);
  let rating=null;
  const close=()=>box.classList.remove("on");
  btn.onclick=()=>{box.classList.add("on");document.getElementById("fbMsg").textContent=""};
  document.getElementById("fbClose").onclick=close;
  box.addEventListener("click",e=>{if(e.target===box)close()});
  box.querySelectorAll(".r button").forEach(b=>b.onclick=()=>{rating=b.dataset.v;box.querySelectorAll(".r button").forEach(x=>x.classList.toggle("sel",x===b))});
  document.getElementById("fbSend").onclick=async()=>{
    const msg=document.getElementById("fbMsg");
    if(!rating&&!document.getElementById("fbText").value.trim()){msg.textContent="Bitte kurz eine Einschätzung wählen oder etwas schreiben.";return}
    let d={};try{d=(window.fbRun&&window.fbRun())||{}}catch(e){}
    const row={game:window.FB_GAME||"unbekannt",run_id:d.id||null,rating,
      message:document.getElementById("fbText").value.trim().slice(0,1000),
      context:{level:d.n??d.level??null,t:d.t??null,solved:!!d.solved,stars:d.stars??null,abandoned:!!d.abandoned,moves:d.moves??null,hints:d.hints??null}};
    msg.textContent="Wird gesendet …";
    await window.sbFeedback(row);
    msg.textContent="Danke! Das hilft beim Feintuning.";
    document.getElementById("fbText").value="";rating=null;
    box.querySelectorAll(".r button").forEach(x=>x.classList.remove("sel"));
    setTimeout(close,1200);
  };
})();
