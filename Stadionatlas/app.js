"use strict";
const STATES={BW:"Baden-Württemberg",BY:"Bayern",BE:"Berlin",BB:"Brandenburg",HB:"Bremen",HH:"Hamburg",HE:"Hessen",MV:"Mecklenburg-Vorpommern",NI:"Niedersachsen",NW:"Nordrhein-Westfalen",RP:"Rheinland-Pfalz",SL:"Saarland",SN:"Sachsen",ST:"Sachsen-Anhalt",SH:"Schleswig-Holstein",TH:"Thüringen"};
const TIERS=[
 {k:1,l:"ab 50.000",min:50000,max:1e9,color:"#0b3d3a"},
 {k:2,l:"30.000 bis 49.999",min:30000,max:50000,color:"#1d6f66"},
 {k:3,l:"15.000 bis 29.999",min:15000,max:30000,color:"#4fa598"},
 {k:4,l:"5.001 bis 14.999",min:5001,max:15000,color:"#a9d4c9"}];
const tierOf=c=>TIERS.find(t=>c>=t.min&&c<t.max)||TIERS[3];
const fmt=n=>n.toLocaleString("de-DE");
const radius=c=>4+Math.sqrt(c)/16;
const $=id=>document.getElementById(id);

// Daten aus GeoJSON (data/stadien.js) einlesen
const D=window.STADIEN.features.map(f=>({
  name:f.properties.name,city:f.properties.city,st:f.properties.state,club:f.properties.club,cap:f.properties.capacity,
  lat:f.geometry.coordinates[1],lon:f.geometry.coordinates[0]})).sort((a,b)=>b.cap-a.cap);

// Karte
const map=L.map("map",{zoomControl:true}).setView([51.2,10.4],6);
L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:"© OpenStreetMap-Mitwirkende"}).addTo(map);
const layer=L.layerGroup().addTo(map);

D.forEach((d,i)=>{
  d.id=i;d.t=tierOf(d.cap);
  d.marker=L.circleMarker([d.lat,d.lon],{radius:radius(d.cap),fillColor:d.t.color,fillOpacity:.9,color:"#fff",weight:1.5});
  d.marker.bindTooltip(d.name+" · "+fmt(d.cap));
  d.marker.on("click",()=>select(d.id,false));
});

const S={q:"",st:"",min:5000,sort:"cap",tiers:new Set([1,2,3,4]),sel:null,rows:[]};

$("legend").innerHTML=TIERS.map(t=>{const r=Math.round(2*radius((t.min+Math.min(t.max,80000))/2));
  return '<span><i style="background:'+t.color+';width:'+r+'px;height:'+r+'px"></i>'+t.l+'</span>'}).join("");
$("chips").innerHTML=TIERS.map(t=>'<button class="chip" type="button" aria-pressed="true" data-k="'+t.k+'">'+t.l+'</button>').join("");
$("chips").addEventListener("click",e=>{const b=e.target.closest(".chip");if(!b)return;const k=+b.dataset.k;
  S.tiers.has(k)?S.tiers.delete(k):S.tiers.add(k);b.setAttribute("aria-pressed",S.tiers.has(k));render()});
const present=[...new Set(D.map(d=>d.st))].sort((a,b)=>STATES[a].localeCompare(STATES[b],"de"));
$("state").innerHTML='<option value="">Alle Bundesländer</option>'+present.map(s=>'<option value="'+s+'">'+STATES[s]+'</option>').join("");
$("q").addEventListener("input",e=>{S.q=e.target.value.trim().toLowerCase();render()});
$("state").addEventListener("change",e=>{S.st=e.target.value;render()});
$("sort").addEventListener("change",e=>{S.sort=e.target.value;render()});
$("min").addEventListener("input",e=>{S.min=+e.target.value;render()});
$("export").addEventListener("click",exportCsv);

function select(id,pan=true){
  S.sel=id;const d=D[id];
  if(pan)map.flyTo([d.lat,d.lon],Math.max(map.getZoom(),9),{duration:.6});
  render();
  const r=document.querySelector('.row[data-id="'+id+'"]');if(r)r.scrollIntoView({block:"nearest"});
}

function render(){
  $("minv").textContent=fmt(S.min)+" Plätze";
  const cmp={cap:(a,b)=>b.cap-a.cap,name:(a,b)=>a.name.localeCompare(b.name,"de"),city:(a,b)=>a.city.localeCompare(b.city,"de")}[S.sort];
  const rows=D.filter(d=>d.cap>=S.min&&S.tiers.has(d.t.k)&&(!S.st||d.st===S.st)&&
    (!S.q||(d.name+" "+d.city+" "+d.club).toLowerCase().includes(S.q))).sort(cmp);
  S.rows=rows;
  layer.clearLayers();
  // große zuerst zeichnen, kleine liegen oben
  rows.slice().sort((a,b)=>b.cap-a.cap).forEach(d=>{
    d.marker.setStyle(d.id===S.sel?{color:"#c2410c",weight:4}:{color:"#fff",weight:1.5});layer.addLayer(d.marker)});
  const sum=rows.reduce((s,d)=>s+d.cap,0);
  $("stats").innerHTML='<span><b>'+rows.length+'</b> Stadien</span><span><b>'+fmt(sum)+'</b> Plätze insgesamt</span>';
  const list=$("list");
  list.innerHTML=rows.length?rows.map(d=>'<li><button type="button" class="row'+(d.id===S.sel?" sel":"")+'" data-id="'+d.id+'"><span class="sw" style="background:'+d.t.color+'"></span><span class="n"></span><span class="m"></span><span class="c">'+fmt(d.cap)+'</span></button></li>').join(""):'<li class="empty">Kein Stadion passt zu diesen Filtern.</li>';
  [...list.querySelectorAll(".row")].forEach((b,i)=>{const d=rows[i];
    b.querySelector(".n").textContent=d.name;
    b.querySelector(".m").textContent=d.city+", "+STATES[d.st]+(d.club?" · "+d.club:"");
    b.addEventListener("click",()=>select(d.id))});
  const d=D[S.sel],dt=$("detail");
  if(d){dt.innerHTML='<h2></h2><p class="loc"></p><p class="big">'+fmt(d.cap)+' Plätze</p><p class="club"></p>';
    dt.querySelector("h2").textContent=d.name;dt.querySelector(".loc").textContent=d.city+", "+STATES[d.st];
    dt.querySelector(".club").textContent=d.club?"Heimverein: "+d.club:"Kein fester Heimverein";}
  else dt.innerHTML='<h2>Stadion wählen</h2><p>Klicke einen Kreis auf der Karte oder einen Eintrag in der Liste.</p>';
}

function exportCsv(){
  const esc=v=>'"'+String(v).replace(/"/g,'""')+'"';
  const csv=["Stadion;Stadt;Bundesland;Verein;Kapazität;Breite;Länge"].concat(S.rows.map(d=>
    [d.name,d.city,STATES[d.st],d.club,d.cap,d.lat,d.lon].map(esc).join(";"))).join("\r\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob(["﻿"+csv],{type:"text/csv;charset=utf-8"}));
  a.download="stadien-auswahl.csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}

render();
