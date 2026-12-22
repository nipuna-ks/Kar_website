let token=0;
setInterval(async()=>{
  try {
    const response=await fetch('/api/dev-reload',{cache:'no-store'});
    const next=Number(await response.text());
    if (token && next!==token) location.reload();
    token=next;
  } catch { /* ignore */ }
},750);