/* Mesh Playground v2. Browser-only simulation; no external requests. */
(() => {
  "use strict";
  const el = id => document.getElementById(id);
  const stage=el("mesh-stage"), svg=el("mesh-links"), packet=el("mesh-packet");
  if (!stage) return;
  const sender=el("mesh-sender"), receiver=el("mesh-receiver"), send=el("mesh-send");
  const add=el("mesh-add"), remove=el("mesh-remove"), random=el("mesh-random");
  const status=el("mesh-status"), count=el("mesh-count"), stats=el("mesh-stats"), guide=el("mesh-guide");
  const SVG="http://www.w3.org/2000/svg", MAX=16;
  let nodes=[], elements=new Map(), index=2, mode="drag", packetState=null, radioRange=138, eventLog=[], interacted=false, demoTimer=null;
  let scenario="custom", obstacles=[], towerMode=false, courierMode=false;
  let revision=0, animating=false, drawing=false, focused=null;
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const rand=(a,b)=>a+Math.random()*(b-a);
  const nodeBy=id=>nodes.find(n=>n.id===id);
  const width=()=>Math.max(1,stage.clientWidth), height=()=>Math.max(1,stage.clientHeight);
  const range=()=>radioRange*Math.min(width(),height())/400;
  const pos=n=>{const u=Math.min(width(),height());return{x:width()/2+(n.x-50)/100*u,y:height()/2+(n.y-50)/100*u}};
  const dist=(a,b)=>{const p=pos(a),q=pos(b);return Math.hypot(p.x-q.x,p.y-q.y)};
  const crossesObstacle=(a,b)=>{
    if(!obstacles.length)return false;
    const p=pos(a),q=pos(b);
    return obstacles.some(o=>{
      const u=Math.min(width(),height()),ox=width()/2+(o.x-50)/100*u,oy=height()/2+(o.y-50)/100*u,or=o.r*u/400;
      const dx=q.x-p.x,dy=q.y-p.y;
      const length=dx*dx+dy*dy||1;
      const t=clamp(((ox-p.x)*dx+(oy-p.y)*dy)/length,0,1);
      return Math.hypot(p.x+dx*t-ox,p.y+dy*t-oy)<or;
    });
  };
  const connected=(a,b)=>!!a&&!!b&&!a.disabled&&!b.disabled&&dist(a,b)<=range()&&!crossesObstacle(a,b);
  const neighbours=id=>nodes.filter(n=>n.id!==id&&connected(n,nodeBy(id)));
  const edgeKey=(a,b)=>[a,b].sort().join(":");
  function pathBetween(start,end) {
    if(start===end)return [start];
    const seen=new Set([start]), queue=[[start]];
    for(let i=0;i<queue.length;i++){
      const route=queue[i];
      for(const n of neighbours(route[route.length-1])){
        if(seen.has(n.id))continue;
        const next=route.concat(n.id);
        if(n.id===end)return next;
        seen.add(n.id);queue.push(next);
      }
    }
    return null;
  }
  function logEvent(message){
    eventLog.unshift(message);
    eventLog=eventLog.slice(0,6);
    if(logList)logList.replaceChildren(...eventLog.map(text=>{const li=document.createElement("li");li.textContent=text;return li}));
  }
  let logList=null;
  function tell(message,state="idle"){status.textContent=message;status.dataset.state=state;logEvent(message)}
  function positionPacket(x,y){const u=Math.min(width(),height());packet.style.left=(width()/2+(x-50)/100*u)/width()*100+"%";packet.style.top=(height()/2+(y-50)/100*u)/height()*100+"%"}
  function drawNow(){
    drawing=false;
    const fragment=document.createDocumentFragment(),r=range();
    for(const o of obstacles){
      const zone=document.createElementNS(SVG,"circle"),u=Math.min(width(),height());
      zone.setAttribute("cx",width()/2+(o.x-50)/100*u);zone.setAttribute("cy",height()/2+(o.y-50)/100*u);zone.setAttribute("r",o.r*u/400);
      zone.setAttribute("class","mesh-obstacle");fragment.appendChild(zone);
    }
    const selected=packetState?packetState.current:sender.value;
    const path=pathBetween(selected,receiver.value),highlight=new Set();
    if(path)for(let i=1;i<path.length;i++)highlight.add(edgeKey(path[i-1],path[i]));
    svg.setAttribute("viewBox","0 0 "+width()+" "+height());
    for(const n of nodes){
      const p=pos(n),c=document.createElementNS(SVG,"circle");
      c.setAttribute("cx",p.x);c.setAttribute("cy",p.y);c.setAttribute("r",r);
      c.setAttribute("class","mesh-range"+(n.id===focused||n.id===packetState?.current?" is-active":""));
      fragment.appendChild(c);
    }
    let edges=0;
    for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
      const a=nodes[i],b=nodes[j];
      if(!connected(a,b))continue;
      edges++;
      const l=document.createElementNS(SVG,"line"),p=pos(a),q=pos(b);
      l.setAttribute("x1",p.x);l.setAttribute("y1",p.y);
      l.setAttribute("x2",q.x);l.setAttribute("y2",q.y);
      l.setAttribute("class",highlight.has(edgeKey(a.id,b.id))?"is-route":"");
      fragment.appendChild(l);
    }
    svg.replaceChildren(fragment);
    for(const n of nodes){
      const button=elements.get(n.id);
      const p=pos(n);button.style.left=p.x/width()*100+"%";button.style.top=p.y/height()*100+"%";
      button.classList.toggle("is-source",n.id===sender.value);
      button.classList.toggle("is-target",n.id===receiver.value);
      button.classList.toggle("is-current",n.id===packetState?.current);
      button.classList.toggle("is-disabled",!!n.disabled);
    }
    if(packetState&&!animating){
      const n=nodeBy(packetState.current);
      if(n)positionPacket(n.x,n.y);
    }
    count.textContent=nodes.length+" "+(nodes.length%10===1&&nodes.length%100!==11?"узел":nodes.length%10>=2&&nodes.length%10<=4&&(nodes.length%100<12||nodes.length%100>14)?"узла":"узлов");
    stats.textContent=edges+" связей · "+(path?"есть маршрут":"нет маршрута");
    const protocolMeta=shell.querySelector(".playground-protocol-meta");
    if(protocolMeta){
      const expired=packetState&&Date.now()-packetState.timestamp>7*24*60*60*1000;
      const ttl=packetState?Math.max(0,packetState.ttl):20;
      const hops=packetState?packetState.hops:0;
      protocolMeta.textContent="TTL "+ttl+"/20 · ретрансляции "+hops+" · "+(expired?"срок хранения истёк":"срок хранения до 7 дней");
    }
  }
  function render(){
    if(drawing)return;
    drawing=true;
    requestAnimationFrame(drawNow);
  }
  function cancelPacket(){
    revision++;packetState=null;animating=false;packet.hidden=true;
    packet.classList.remove("is-waiting");send.disabled=false;
  }
  function animate(from,to,token,done){
    let started=null;
    const duration=window.matchMedia("(prefers-reduced-motion: reduce)").matches?40:700;
    function tick(timestamp){
      if(token!==revision)return;
      if(started===null)started=timestamp;
      const t=clamp((timestamp-started)/duration,0,1),e=t*t*(3-2*t);
      const a=nodeBy(from),b=nodeBy(to);
      if(!a||!b){done(false);return}
      positionPacket(a.x+(b.x-a.x)*e,a.y+(b.y-a.y)*e);
      if(t<1)requestAnimationFrame(tick);else done(connected(a,b));
    }
    requestAnimationFrame(tick);
  }
  function advance(token){
    if(token!==revision||!packetState||animating||packetState.state==="delivered")return;
    const p=packetState;
    if(Date.now()-p.timestamp>7*24*60*60*1000){
      p.state="expired";send.disabled=false;packet.classList.add("is-waiting");
      tell("Срок хранения пакета истёк: 7 дней. Ретрансляция прекращена.","waiting");render();return;
    }
    if(!p.queue.length){
      if(p.pending.length){
        p.state="waiting";send.disabled=false;packet.classList.add("is-waiting");
        tell("Пакет сохранён в очереди. Ожидание нового соединения для продолжения ретрансляции.","waiting");
        render();return;
      }
      p.state="ended";send.disabled=false;
      tell("Доступные узлы обработаны. Если получатель не найден, пакет остаётся в очереди до появления нового соединения.","waiting");
      packet.classList.add("is-waiting");render();return;
    }
    const item=p.queue.shift();
    p.current=item.id;p.ttl=item.ttl;p.hops=Math.max(p.hops,item.hops);
    if(item.id===p.destination){
      p.state="delivered";send.disabled=false;packet.classList.remove("is-waiting");
      tell("Доставлено! Ретрансляций по выбранной ветви: "+item.hops+".","delivered");render();return;
    }
    if(item.ttl<=1){
      advance(token);return;
    }
    const targets=neighbours(item.id).filter(n=>{
      const key=item.id+"|"+n.id;
      return !p.visited.has(n.id)&&!p.forwarded.has(key);
    });
    if(!targets.length){
      p.pending.push(item);
      advance(token);return;
    }
    let index=0;
    const broadcastNext=()=>{
      if(token!==revision||!packetState)return;
      if(index>=targets.length){p.pending.push(item);advance(token);return;}
      const target=targets[index++],key=item.id+"|"+target.id;
      p.forwarded.add(key);
      p.state="moving";animating=true;send.disabled=true;
      tell("Ретрансляция "+item.id+" → "+target.id+" · TTL "+(target.id===p.destination?item.ttl:item.ttl-1)+".","moving");
      render();
      animate(item.id,target.id,token,success=>{
        if(token!==revision||!packetState)return;
        animating=false;
        if(success&&!p.visited.has(target.id)){
          p.visited.add(target.id);
          if(target.id===p.destination){
            p.state="delivered";send.disabled=false;packet.classList.remove("is-waiting");
            positionPacket(nodeBy(target.id).x,nodeBy(target.id).y);
            tell("Доставлено! Узел-получатель принял пакет.","delivered");render();return;
          }
          if(item.ttl>1){
            p.queue.push({id:target.id,ttl:item.ttl-1,hops:item.hops+1});
          }
        }else if(!success){
          p.forwarded.delete(key);
          p.pending.push(item);
          p.state="waiting";send.disabled=false;packet.classList.add("is-waiting");
          tell("Соединение прервалось. Пакет остаётся в очереди узла "+item.id+".","waiting");render();return;
        }
        broadcastNext();
      });
    };
    broadcastNext();
  }
  function attemptResume(){
    if(packetState?.state==="waiting"&&!animating){
      if(packetState.pending.length){packetState.queue.push(...packetState.pending);packetState.pending=[];}
      if(packetState.queue.length){packet.classList.remove("is-waiting");advance(revision);return;}
    }
    render();
  }
  function start(){
    if(animating)return;
    if(sender.value===receiver.value){tell("Выберите разные узлы для отправки и получения.");return}
    cancelPacket();
    const token=revision;
    packetState={current:sender.value,destination:receiver.value,hops:0,ttl:20,timestamp:Date.now(),state:"waiting",visited:new Set([sender.value]),forwarded:new Set(),queue:[{id:sender.value,ttl:20,hops:0}],pending:[]};
    packet.hidden=false;
    positionPacket(nodeBy(sender.value).x,nodeBy(sender.value).y);
    render();advance(token);
  }
  function refreshSelects(){
    const a=sender.value||"A",b=receiver.value||"B";
    for(const select of [sender,receiver]){
      const f=document.createDocumentFragment();
      for(const n of nodes){
        const opt=document.createElement("option");opt.value=n.id;opt.textContent="Узел "+n.id;f.appendChild(opt);
      }
      select.replaceChildren(f);
    }
    sender.value=nodeBy(a)?a:"A";receiver.value=nodeBy(b)?b:"B";
  }
  function attach(n){
    const button=document.createElement("button");
    button.type="button";button.className="playground-node";button.textContent=n.id;
    button.setAttribute("aria-label","Узел "+n.id+". Перемещать мышью, пальцем или стрелками.");
    stage.appendChild(button);elements.set(n.id,button);
    let pointer=null;
    button.addEventListener("pointerdown",ev=>{
      if(mode!=="drag"||ev.button!==0)return;
      ev.preventDefault();pointer=ev.pointerId;focused=n.id;
      button.setPointerCapture(pointer);button.classList.add("is-dragging");render();
    });
    button.addEventListener("pointermove",ev=>{
      if(pointer!==ev.pointerId)return;
      const rect=stage.getBoundingClientRect(),u=Math.min(rect.width,rect.height);
      n.x=clamp(50+(ev.clientX-rect.left-rect.width/2)/u*100,8,92);
      n.y=clamp(50+(ev.clientY-rect.top-rect.height/2)/u*100,10,90);render();
    });
    const end=ev=>{
      if(pointer!==ev.pointerId)return;
      pointer=null;focused=null;button.classList.remove("is-dragging");
      if(button.hasPointerCapture(ev.pointerId))button.releasePointerCapture(ev.pointerId);
      attemptResume();
    };
    button.addEventListener("pointerup",end);button.addEventListener("pointercancel",end);
    button.addEventListener("lostpointercapture",()=>{
      if(pointer===null)return;
      pointer=null;focused=null;button.classList.remove("is-dragging");attemptResume();
    });
    button.addEventListener("keydown",ev=>{
      if(mode!=="drag")return;
      const movement={ArrowLeft:[-3,0],ArrowRight:[3,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[ev.key];
      if(!movement)return;
      ev.preventDefault();n.x=clamp(n.x+movement[0],8,92);n.y=clamp(n.y+movement[1],10,90);attemptResume();
    });
    button.addEventListener("click",ev=>{
      ev.stopPropagation();
      if(mode==="disable"){
        const disabling=!n.disabled;
        n.disabled=disabling;
        if(packetState&&animating){
          revision++;animating=false;send.disabled=false;
          const current=nodeBy(packetState.current);
          if(current&&!packetState.queue.some(item=>item.id===current.id)&&current.id!==packetState.destination)
            packetState.queue.unshift({id:current.id,ttl:packetState.ttl,hops:packetState.hops});
          packetState.state="waiting";packet.classList.add("is-waiting");
        }
        tell(disabling?"Узел "+n.id+" отключён. Связи и маршрут пересчитаны.":"Узел "+n.id+" снова в сети.",disabling?"waiting":"idle");
        render();if(!disabling)attemptResume();return;
      }
      if(mode!=="remove")return;
      if(n.id==="A"||n.id==="B"){tell("A и B — базовые узлы. Их можно перемещать и отключать.");return}
      if(packetState?.current===n.id){tell("На этом узле сейчас хранится пакет.","waiting");return}
      if(packetState&&(n.id===packetState.destination||n.id===sender.value)){cancelPacket()}
      else if(packetState&&animating){revision++;animating=false;packetState.state="waiting";send.disabled=false}
      nodes=nodes.filter(other=>other!==n);button.remove();elements.delete(n.id);
      refreshSelects();render();
      tell("Ретранслятор "+n.id+" удалён.");
      attemptResume();
    });
  }
  function addRelay(x,y){
    if(nodes.length>=MAX){tell("Достигнут лимит 16 узлов. Удалите один, чтобы добавить другой.","waiting");return}
    const candidate={id:index<26?String.fromCharCode(65+index):"R"+(index-25),x:clamp(x,8,92),y:clamp(y,10,90)};
    if(nodes.some(n=>dist(n,candidate)<55)){tell("Слишком близко к другому узлу. Выберите свободное место.");return}
    index++;nodes.push(candidate);attach(candidate);refreshSelects();render();
    tell("Ретранслятор "+candidate.id+" добавлен. Можно разместить следующий.");
    attemptResume();
  }
  function setMode(next){
    mode=mode===next?"drag":next;
    add.classList.toggle("is-active",mode==="add");
    remove.classList.toggle("is-active",mode==="remove");
    add.setAttribute("aria-pressed",String(mode==="add"));remove.setAttribute("aria-pressed",String(mode==="remove"));
    stage.classList.toggle("is-adding",mode==="add");stage.classList.toggle("is-removing",mode==="remove");stage.classList.toggle("is-disabling",mode==="disable");
    guide.textContent=mode==="add"?"НАЖМИТЕ НА ПУСТОЕ МЕСТО ДЛЯ ДОБАВЛЕНИЯ":mode==="remove"?"НАЖМИТЕ НА РЕТРАНСЛЯТОР ДЛЯ УДАЛЕНИЯ":mode==="disable"?"НАЖМИТЕ НА УЗЕЛ, ЧТОБЫ ОТКЛЮЧИТЬ / ВКЛЮЧИТЬ":"ПЕРЕТАСКИВАЙТЕ УЗЛЫ · МЕНЯЙТЕ МАРШРУТ";
    if(mode==="add")tell("Режим добавления: коснитесь свободного места на схеме.");
    if(mode==="remove")tell("Режим удаления: выберите промежуточный узел.");
    if(mode==="disable")tell("Режим сбоя: отключайте узлы и наблюдайте, как меняется маршрут.");
  }
  function randomNetwork(){
    cancelPacket();for(const b of elements.values())b.remove();
    elements.clear();
    nodes=[{id:"A",x:rand(10,17),y:rand(25,75)},{id:"B",x:rand(83,90),y:rand(25,75)}];
    index=2;
    const extras=1+Math.floor(Math.random()*3);
    for(let i=0;i<extras;i++)for(let attempt=0;attempt<75;attempt++){
      const n={id:index<26?String.fromCharCode(65+index):"R"+(index-25),x:rand(22,78),y:rand(14,86)};
      if(nodes.every(other=>dist(other,n)>65)){nodes.push(n);index++;break}
    }
    for(const n of nodes)attach(n);
    sender.value="A";receiver.value="B";refreshSelects();
    mode="remove";setMode("drag");render();
    tell("Случайная сеть готова. Отправьте пакет и достройте путь, если он застрянет.");
  }
  stage.addEventListener("click",ev=>{
    if(mode!=="add"||ev.target.closest(".playground-node"))return;
    const rect=stage.getBoundingClientRect();
    const u=Math.min(rect.width,rect.height);
    addRelay(50+(ev.clientX-rect.left-rect.width/2)/u*100,50+(ev.clientY-rect.top-rect.height/2)/u*100);
  });
  for(const select of [sender,receiver])select.addEventListener("change",()=>{
    cancelPacket();render();tell("Узлы выбраны. Отправьте новый пакет.");
  });
  send.addEventListener("click",start);
  add.addEventListener("click",()=>setMode("add"));
  remove.addEventListener("click",()=>setMode("remove"));
  random.addEventListener("click",randomNetwork);
  const shell=stage.closest(".playground-shell")||stage.parentElement;
  const toolbar=shell.querySelector(".playground-toolbar");
  if(toolbar){
    const tool=(label,action)=>{const b=document.createElement("button");b.type="button";b.className="playground-tool";b.textContent=label;b.addEventListener("click",action);toolbar.appendChild(b);return b};
    tool("Сбой узла",()=>setMode("disable"));
    const preset=document.createElement("select");preset.className="playground-preset";preset.setAttribute("aria-label","Учебный сценарий");
    [["hike","Поход"],["city","Город"],["break","Разрыв сети"]].forEach(([v,t])=>{const o=document.createElement("option");o.value=v;o.textContent=t;preset.appendChild(o)});
    preset.addEventListener("change",()=>loadPreset(preset.value));toolbar.appendChild(preset);
    tool("Вышка / Mesh",()=>showLesson("tower"));
    tool("Препятствия",()=>{obstacles=obstacles.length?[]:[{x:50,y:50,r:66}];scenario="obstacles";tell(obstacles.length?"Условная зона помех включена. Это визуальная модель нестабильной связи, а не физическая функция протокола.":"Условная зона помех отключена.");render()});
    tool("Как работает Store & Forward",()=>{showLesson("courier");tell("Отключите промежуточный узел во время передачи, затем восстановите его и проследите за очередью пакета.")});
    tool("Как работает шифрование",()=>showLesson("crypto"));
  }
  const controls=shell.querySelector(".playground-controls");
  if(controls){
    const wrap=document.createElement("label");wrap.className="playground-range-control";wrap.textContent="Радиус связи";
    const slider=document.createElement("input");slider.type="range";slider.min="70";slider.max="180";slider.value=String(radioRange);slider.setAttribute("aria-label","Радиус связи");
    slider.addEventListener("input",()=>{radioRange=Number(slider.value);render();attemptResume()});wrap.appendChild(slider);controls.appendChild(wrap);
  }
  const meta=document.createElement("p");meta.className="playground-protocol-meta";meta.textContent="TTL 20/20 · переходы 0 · срок хранения до 7 дней";shell.appendChild(meta);
  const lesson=document.createElement("div");lesson.className="playground-lesson";lesson.hidden=true;shell.appendChild(lesson);
  function showLesson(kind){
    lesson.hidden=false;
    const content={
      tower:["Сотовая инфраструктура и Mesh","Без мобильного интернета и базовой станции Mesh-узлы продолжают обмениваться данными напрямую и через доступные ретрансляторы. Базовая станция не является узлом Nodra."],
      courier:["Store & Forward","Узел принимает подписанный зашифрованный пакет и сохраняет его в локальной очереди. При соединении он отправляет пакет всем доступным подключённым узлам; промежуточные узлы сохраняют и повторяют передачу. Дубликаты отсекаются по идентификатору пакета."],
      crypto:["Зашифрованный конверт","Содержимое шифруется AES-256-GCM. Ключ AES шифруется открытым RSA-ключом получателя. Пакет подписывается RSA/SHA-256 отправителем. Ретрансляторы пересылают шифротекст, не раскрывая сообщение."]
    }[kind];
    lesson.replaceChildren();
    const h=document.createElement("strong");h.textContent=content[0];
    const p=document.createElement("p");p.textContent=content[1];
    const close=document.createElement("button");close.type="button";close.textContent="Закрыть";close.addEventListener("click",()=>lesson.hidden=true);
    lesson.append(h,p,close);
  }
  function loadPreset(name){
    cancelPacket();scenario=name;obstacles=[];towerMode=name==="break";courierMode=false;
    for(const b of elements.values())b.remove();elements.clear();
    const layouts={
      hike:[{id:"A",x:10,y:50},{id:"C",x:34,y:50},{id:"D",x:60,y:50},{id:"B",x:90,y:50}],
      city:[{id:"A",x:10,y:24},{id:"C",x:34,y:24},{id:"D",x:60,y:24},{id:"E",x:34,y:76},{id:"F",x:60,y:76},{id:"B",x:90,y:50}],
      break:[{id:"A",x:10,y:50},{id:"C",x:34,y:50,disabled:true},{id:"D",x:60,y:50},{id:"B",x:90,y:50}]
    };
    nodes=layouts[name].map(n=>({...n}));index=nodes.length;
    nodes.forEach(attach);sender.value="A";receiver.value="B";refreshSelects();
    if(name==="break")nodes[1].disabled=true;
    mode="drag";setMode("drag");render();
    tell(name==="break"?"Сценарий разрыва: центральный ретранслятор отключён. Попробуйте найти обходной путь.":"Сценарий загружен. Отправьте пакет и наблюдайте за переходами.");
  }
  const statusBox=shell.querySelector(".playground-status");
  if(statusBox){const log=document.createElement("ol");log.className="playground-event-log";log.setAttribute("aria-label","Журнал событий");statusBox.after(log);logList=log;}
  const stopDemo=()=>{interacted=true;if(demoTimer){clearTimeout(demoTimer);demoTimer=null}};
  shell.addEventListener("pointerdown",stopDemo,{once:true});
  shell.addEventListener("keydown",stopDemo,{once:true});
  send.addEventListener("click",stopDemo,{once:true});
  if("IntersectionObserver" in window&&!window.matchMedia("(pointer: coarse)").matches){
    const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)&&!interacted&&!demoTimer){
        demoTimer=setTimeout(()=>{if(!interacted){tell("Автодемо: пакет проходит через сеть. Попробуйте переместить узел или отключить ретранслятор.");start()}},700);
        observer.disconnect();
      }
    },{threshold:.35});
    observer.observe(stage);
  }
  if("ResizeObserver" in window)new ResizeObserver(render).observe(stage);
  else window.addEventListener("resize",render,{passive:true});
  randomNetwork();
})();