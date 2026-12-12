"use strict";
const $=s=>document.querySelector(s), items=[
["pistachio","Эклер с фисташкой","Заварное тесто и фисташковый крем.","patisserie"],
["lemon","Лимонная тарталетка","Лимонный крем и мягкая меренга.","patisserie"],
["honey","Мини-медовик","Медовые коржи со сливочным кремом.","patisserie"],
["almond","Миндальный круассан","Слоёное тесто и миндальная начинка.","pastry"],
["chocolate","Шоколадная слойка","Хрустящая выпечка с шоколадом.","pastry"]];
const PRICE=1500, amount=n=>new Intl.NumberFormat("ru-RU").format(n)+" ₽";
const quantities=new Map(), cards=$("#cards"), cart=$("#cart"), done=$("#done");
const notify=text=>$("#announce").textContent=text;
let day=new Date(); day.setMinutes(day.getMinutes()-day.getTimezoneOffset()); $("#bento-form [data-key=date]").min=day.toISOString().slice(0,10);
function cardsFor(group){
 cards.innerHTML=items.filter(i=>group==="all"||i[3]===group).map(([id,name,desc])=>`<article class="card"><img src="img/${id}.webp" width="506" height="506" loading="lazy" decoding="async" alt="${name}"><div class="card-body"><h3>${name}</h3><p>${desc}</p><div class="card-end"><strong>${amount(PRICE)}</strong><button class="add" type="button" data-add="${id}" aria-label="Добавить: ${name}">+</button></div></div></article>`).join("");
}
function updateCart(){
 let count=0; const lines=[];
 for(const [id,n] of quantities){
  const [,name]=items.find(i=>i[0]===id); count+=n;
  lines.push(`<div class="line"><div><strong>${name}</strong><br><small>${amount(PRICE*n)}</small></div><div class="qty-wrap"><button class="qty" data-change="-1" data-id="${id}" aria-label="Убрать: ${name}">−</button><span>${n}</span><button class="qty" data-change="1" data-id="${id}" aria-label="Добавить ещё: ${name}">+</button></div></div>`);
 }
 $("#bag-count").textContent=String(count);
 $("#cart-lines").innerHTML=lines.join("")||"<p>Корзина пока пуста.</p>";
 $("#cart-total").textContent=amount(count*PRICE);$("#checkout").disabled=count===0;
}
function change(id,by){
 const n=Math.max(0,Math.min(20,(quantities.get(id)||0)+by)); if(n)quantities.set(id,n);else quantities.delete(id);
 updateCart(); const item=items.find(i=>i[0]===id);notify(item[1]+": "+n);
}
function confirmDemo(kind,detail){
 const code="DEMO-"+String(1000+(crypto.getRandomValues(new Uint32Array(1))[0]%9000));
 $("#done-message").textContent=kind+" № "+code+" · "+detail;
 if(cart.open)cart.close();done.showModal();
}
$("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;for(const x of $("#filters").querySelectorAll("button"))x.setAttribute("aria-pressed",String(x===b));cardsFor(b.dataset.filter);});
cards.addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)change(b.dataset.add,1);});
$("#bag").addEventListener("click",()=>cart.showModal());
cart.addEventListener("click",e=>{const b=e.target.closest("[data-change]");if(!b)return;const {id,change:by}=b.dataset;change(id,Number(by));(cart.querySelector(`[data-id="${id}"][data-change="${by}"]`)||cart.querySelector(".qty")||cart.querySelector(".close")).focus();});
$("#checkout").addEventListener("click",()=>{const count=[...quantities.values()].reduce((a,b)=>a+b,0);if(!count)return;confirmDemo("Тестовый заказ",count+" шт., "+amount(count*PRICE));quantities.clear();updateCart();});
for(const b of document.querySelectorAll("[data-close]")) b.addEventListener("click",()=>document.getElementById(b.dataset.close).close());
$("#bento-form").addEventListener("submit",e=>{e.preventDefault(); if(!e.target.reportValidity())return;const value=k=>e.target.querySelector('[data-key="'+k+'"]').value;confirmDemo("Тестовая заявка на бенто",value("taste")+" · "+value("date"));e.target.reset();});
cardsFor("all");updateCart();
const video=$("#back-motion"), motion=$("#motion");
if(video&&motion&&!matchMedia("(prefers-reduced-motion: reduce)").matches&&!navigator.connection?.saveData){
 video.src="img/background.mp4";video.play().then(()=>{video.closest(".hero-media").classList.add("playing");motion.hidden=false;}).catch(()=>{});
 motion.addEventListener("click",()=>{if(video.paused){video.play().then(()=>{motion.textContent="Пауза видео";motion.setAttribute("aria-pressed","false");}).catch(()=>{});}else{video.pause();motion.textContent="Запустить видео";motion.setAttribute("aria-pressed","true");}});
}
