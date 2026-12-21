// Gemeinsame Speicherung für alle Büro-Spiele (nur Einfügen, kein Lesen).
(function(){
  const SB_URL="https://zxvqwnbsfmyzzzgpnmbd.supabase.co";
  const SB_KEY="sb_publishable_BkifHA0LJXkeHe5PSzYbyA_BBdDdBlO";
  const QKEY="sb-queue";
  const queue=()=>{try{return JSON.parse(localStorage.getItem(QKEY)||"[]")}catch(e){return[]}};
  const setQueue=a=>{try{localStorage.setItem(QKEY,JSON.stringify(a.slice(-200)))}catch(e){}};
  async function post(table,row){
    const r=await fetch(SB_URL+"/rest/v1/"+table,{method:"POST",keepalive:true,
      headers:{apikey:SB_KEY,"Content-Type":"application/json",Prefer:"return=minimal"},
      body:JSON.stringify(row)});
    if(!r.ok)throw new Error("HTTP "+r.status);
  }
  async function flush(){
    const rest=[];
    for(const it of queue()){try{await post(it.t,it.r)}catch(e){rest.push(it)}}
    setQueue(rest);
  }
  function send(table,row){
    return post(table,row).catch(()=>setQueue(queue().concat([{t:table,r:row}])));
  }
  // Jede Speicherung ist eine neue Zeile. So braucht der Browser kein Update-Recht.
  window.sbSaveRun=function(d){
    if(!d||!d.id)return Promise.resolve();
    const row={id:d.id+"-"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),
      run_key:d.id,game:window.FB_GAME||d.game||"unbekannt",level:d.n??d.level??null,
      solved:!!d.solved,stars:d.stars||0,t:Math.round(d.t||0),abandoned:!!d.abandoned,data:d};
    return send("runs",row);
  };
  window.sbFeedback=row=>send("feedback",row);
  addEventListener("online",flush);
  flush();
})();
