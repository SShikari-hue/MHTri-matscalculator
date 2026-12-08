// Caricamento del salvataggio di Monster Hunter Tri (Wii PAL, RMHP08).
// Legge un file dataNN dalla cartella "nocopy" del salvataggio (come lo tiene Dolphin, non cifrato),
// spunta armi, armature e gioielli presenti nella cassa e, se richiesto, scala dai conti i materiali posseduti.
// Tutto resta nel browser: il file non viene inviato da nessuna parte.
(function(){
'use strict';
const KEY='tri-save';
const SIZE=81920;               // dimensione di ogni file dataNN
const POUCH=[0xE8,24];          // borsa: 24 slot da 4 byte (id u16, quantità u16)
const BOX=[0x1C8,800];          // cassa oggetti: 800 slot da 4 byte
const EQBOX=[0xE48,800];        // cassa equipaggiamento: 800 slot da 12 byte (tipo u8, -, id u16, ...)
// tipo di equipaggiamento nel salvataggio -> tipo usato dal sito
const EQ={1:'Body',2:'Arm',3:'Waist',4:'Leg',5:'Helm',7:'GS',8:'SnS',9:'Hammer',10:'Lance',11:'Frame',12:'Barrel',13:'Stock',14:'LS',15:'SwAxe'};
const ARMOR=new Set(['Helm','Body','Arm','Waist','Leg']);
const JEWEL_FIRST=616, JEWEL_LAST=746;   // i gioielli sono oggetti con questi id

const TX={
it:{sum:'Carica il tuo salvataggio',help:'Scegli il file del salvataggio di Tri preso da Dolphin: nella lista dei giochi, clic destro su Monster Hunter Tri → <i>Apri cartella dei salvataggi Wii</i> → cartella <b>nocopy</b> → file <b>data00</b> (il primo personaggio). Armi, armature e gioielli nella cassa vengono spuntati da soli in tutte le pagine (le spunte attuali vengono sostituite) e i materiali nella cassa e nella borsa vengono scalati dai conti. Il file resta nel tuo browser.',pick:'Scegli file',use:'Scala i materiali che ho già',forget:'Dimentica salvataggio',loaded:'Salvataggio di <b>{n}</b> caricato il {d}: {w} armi, {a} pezzi d\'armatura, {j} gioielli, {m} oggetti diversi tra cassa e borsa.',none:'Nessun salvataggio caricato.',bad:'Questo file non è un salvataggio di MH Tri. Serve un file dataNN della cartella nocopy (il data.bin della scheda SD è cifrato e non si può leggere).',empty:'Questo slot è vuoto: prova un altro file dataNN.',note:'Non vengono letti i gioielli già incastonati nelle armature.'},
en:{sum:'Load your save file',help:'Pick your Tri save file from Dolphin: in the game list, right-click Monster Hunter Tri → <i>Open Wii Save Folder</i> → <b>nocopy</b> folder → <b>data00</b> file (the first character). Weapons, armor and jewels in your box are checked automatically on every page (current checks are replaced) and the materials in your box and pouch are subtracted from the totals. The file stays in your browser.',pick:'Choose file',use:'Subtract materials I already have',forget:'Forget save file',loaded:'Save of <b>{n}</b> loaded on {d}: {w} weapons, {a} armor pieces, {j} jewels, {m} different items in box and pouch.',none:'No save file loaded.',bad:'This is not a MH Tri save file. Use a dataNN file from the nocopy folder (the SD card data.bin is encrypted and cannot be read).',empty:'This slot is empty: try another dataNN file.',note:'Jewels already slotted into armor are not read.'},
es:{sum:'Carga tu partida guardada',help:'Elige el archivo de guardado de Tri de Dolphin: en la lista de juegos, clic derecho en Monster Hunter Tri → <i>Abrir carpeta de guardado de Wii</i> → carpeta <b>nocopy</b> → archivo <b>data00</b> (el primer personaje). Las armas, armaduras y joyas del cofre se marcan solas en todas las páginas (las marcas actuales se sustituyen) y los materiales del cofre y de la bolsa se restan de los totales. El archivo se queda en tu navegador.',pick:'Elegir archivo',use:'Restar los materiales que ya tengo',forget:'Olvidar partida',loaded:'Partida de <b>{n}</b> cargada el {d}: {w} armas, {a} piezas de armadura, {j} joyas, {m} objetos distintos entre cofre y bolsa.',none:'No hay ninguna partida cargada.',bad:'Este archivo no es una partida de MH Tri. Usa un archivo dataNN de la carpeta nocopy (el data.bin de la tarjeta SD está cifrado y no se puede leer).',empty:'Esta ranura está vacía: prueba otro archivo dataNN.',note:'No se leen las joyas ya engarzadas en la armadura.'},
fr:{sum:'Charger ta sauvegarde',help:'Choisis le fichier de sauvegarde de Tri dans Dolphin : dans la liste des jeux, clic droit sur Monster Hunter Tri → <i>Ouvrir le dossier de sauvegarde Wii</i> → dossier <b>nocopy</b> → fichier <b>data00</b> (le premier personnage). Les armes, armures et joyaux du coffre sont cochés automatiquement sur toutes les pages (les coches actuelles sont remplacées) et les matériaux du coffre et de la sacoche sont déduits des totaux. Le fichier reste dans ton navigateur.',pick:'Choisir un fichier',use:'Déduire les matériaux que j\'ai déjà',forget:'Oublier la sauvegarde',loaded:'Sauvegarde de <b>{n}</b> chargée le {d} : {w} armes, {a} pièces d\'armure, {j} joyaux, {m} objets différents entre coffre et sacoche.',none:'Aucune sauvegarde chargée.',bad:'Ce fichier n\'est pas une sauvegarde de MH Tri. Utilise un fichier dataNN du dossier nocopy (le data.bin de la carte SD est chiffré et illisible).',empty:'Cet emplacement est vide : essaie un autre fichier dataNN.',note:'Les joyaux déjà sertis dans les armures ne sont pas lus.'},
de:{sum:'Spielstand laden',help:'Wähle die Tri-Speicherdatei aus Dolphin: in der Spieleliste Rechtsklick auf Monster Hunter Tri → <i>Wii-Spielstandordner öffnen</i> → Ordner <b>nocopy</b> → Datei <b>data00</b> (der erste Charakter). Waffen, Rüstungen und Juwelen in der Kiste werden auf allen Seiten automatisch abgehakt (bestehende Haken werden ersetzt) und die Materialien in Kiste und Beutel werden von den Summen abgezogen. Die Datei bleibt in deinem Browser.',pick:'Datei wählen',use:'Vorhandene Materialien abziehen',forget:'Spielstand vergessen',loaded:'Spielstand von <b>{n}</b> geladen am {d}: {w} Waffen, {a} Rüstungsteile, {j} Juwelen, {m} verschiedene Gegenstände in Kiste und Beutel.',none:'Kein Spielstand geladen.',bad:'Das ist kein MH-Tri-Spielstand. Nimm eine dataNN-Datei aus dem Ordner nocopy (die data.bin der SD-Karte ist verschlüsselt und nicht lesbar).',empty:'Dieser Slot ist leer: versuche eine andere dataNN-Datei.',note:'Bereits in Rüstungen eingesetzte Juwelen werden nicht gelesen.'}
};
const lang=()=>{try{if(typeof LANG==='string'&&TX[LANG])return LANG}catch(e){}return 'it'};
const tx=(k,v)=>{let s=TX[lang()][k];if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};
const escH=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

// ---- lettura del file
function parse(buf){
  const b=new Uint8Array(buf);
  if(b.length!==SIZE||String.fromCharCode(b[8],b[9],b[10],b[11])!=='FILE') throw new Error('bad');
  const v=new DataView(buf);
  if(v.getUint32(0)===0) throw new Error('empty');
  // nome del cacciatore: stringa terminata da zero a 0x4B
  let end=0x4B;while(end<0x5B&&b[end])end++;
  const name=new TextDecoder('utf-8').decode(b.subarray(0x4B,end));
  const items={};
  for(const [start,n] of [POUCH,BOX]) for(let i=0;i<n;i++){
    const o=start+i*4, id=v.getUint16(o), q=v.getUint16(o+2);
    if(id&&q) items[id]=(items[id]||0)+q;
  }
  const eq=new Set();
  for(let i=0;i<EQBOX[1];i++){
    const o=EQBOX[0]+i*12, k=EQ[b[o]];
    if(k) eq.add(k+':'+v.getUint16(o+2));
  }
  return {v:1,name:name.trim()||'?',date:new Date().toISOString().slice(0,10),items,eq:[...eq],use:true};
}

// ---- archivio
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');return s&&s.v===1?s:null}catch(e){return null}}
function store(s){try{if(s)localStorage.setItem(KEY,JSON.stringify(s));else localStorage.removeItem(KEY)}catch(e){}}
// scrive le spunte "posseduto" delle altre pagine, sostituendo quelle esistenti
function applyOwned(s){
  const w=s.eq.filter(id=>!ARMOR.has(id.split(':')[0])), a=s.eq.filter(id=>ARMOR.has(id.split(':')[0]));
  const j=Object.keys(s.items).filter(i=>+i>=JEWEL_FIRST&&+i<=JEWEL_LAST).map(i=>'J:'+i);
  const put=(key,ids)=>{let st={};try{st=JSON.parse(localStorage.getItem(key)||'null')||{}}catch(e){}
    st.own=Object.fromEntries(ids.map(id=>[id,true]));
    if(st.lv)for(const k in st.lv)if(!st.own[k])delete st.lv[k];
    try{localStorage.setItem(key,JSON.stringify(st))}catch(e){}};
  put('albero-tri',w);put('armature-tri',a);put('gioielli-tri',j);
}
// materiali posseduti, se l'opzione è attiva
function have(){const s=load();return s&&s.use?s.items:null}
// toglie dai totali i materiali posseduti; byK (facoltativo) è {gruppo:{id:n}} e viene scalato in ordine
function subtract(all,byK){
  const h=have();if(!h)return 0;let tot=0;
  for(const i of Object.keys(all)){
    const o=Math.min(all[i],h[i]||0);if(!o)continue;
    tot+=o;all[i]-=o;if(!all[i])delete all[i];
    if(byK){let r=o;for(const k of Object.keys(byK)){const x=byK[k]||{},n=x[i]||0,d=Math.min(n,r);if(d){x[i]=n-d;if(!x[i])delete x[i];r-=d}if(!r)break}}
  }
  return tot;
}

// ---- riquadro nella pagina
let box=null, msg='';
function counts(s){
  const w=s.eq.filter(id=>!ARMOR.has(id.split(':')[0])).length, a=s.eq.length-w;
  const ids=Object.keys(s.items);
  return {w,a,j:ids.filter(i=>+i>=JEWEL_FIRST&&+i<=JEWEL_LAST).length,m:ids.length};
}
function ui(){
  if(!box){
    const nav=document.querySelector('header .nav');if(!nav)return;
    box=document.createElement('details');box.className='savebox';
    box.style.cssText='border:1px solid var(--line);border-radius:8px;padding:6px 10px;background:var(--panel)';
    nav.insertAdjacentElement('afterend',box);
    box.addEventListener('change',e=>{
      const x=e.target;
      if(x.id==='tsfile'&&x.files[0]){
        const f=x.files[0];
        f.arrayBuffer().then(buf=>{
          let s;try{s=parse(buf)}catch(err){msg=tx(err.message==='empty'?'empty':'bad');ui();return}
          const old=load();if(old)s.use=old.use;
          store(s);applyOwned(s);location.reload();
        });
      } else if(x.id==='tsuse'){const s=load();if(s){s.use=x.checked;store(s);location.reload()}}
    });
    box.addEventListener('click',e=>{if(e.target.id==='tsforget'){store(null);location.reload()}});
  }
  const s=load();
  const sum=s?tx('loaded',Object.assign({n:escH(s.name),d:escH(s.date)},counts(s))):tx('none');
  box.innerHTML=`<summary class="note" style="cursor:pointer"><b>${tx('sum')}</b>${s?' · '+escH(s.name):''}</summary>
    <div style="display:flex;flex-direction:column;gap:8px;margin-top:8px">
      <p class="note" style="margin:0">${tx('help')}</p>
      <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">
        <label class="btn" style="cursor:pointer">${tx('pick')}<input type="file" id="tsfile" hidden></label>
        ${s?`<label class="chk"><input type="checkbox" id="tsuse" ${s.use?'checked':''}> ${tx('use')}</label><button class="btn" id="tsforget">${tx('forget')}</button>`:''}
      </div>
      <p class="note" style="margin:0">${msg?`<b>${escH(msg)}</b>`:sum}${s?' '+tx('note'):''}</p>
    </div>`;
  if(msg)box.open=true;
}

window.TriSave={parse,load,have,subtract,applyOwned,ui};
})();
