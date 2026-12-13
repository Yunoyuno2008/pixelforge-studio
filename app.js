const canvas=document.getElementById('editorCanvas');
const ctx=canvas.getContext('2d');
const fileInput=document.getElementById('fileInput');
const emptyState=document.getElementById('emptyState');
const statusEl=document.getElementById('status');
let sourceImage=null, rotation=0, flipH=false, flipV=false, filter='none';
let adjustments={brightness:100,contrast:100,saturation:100};
let overlays=[];
let baseSnapshot=null;

function openPicker(){fileInput.click()}
document.getElementById('importBtn').onclick=openPicker;
document.getElementById('emptyImport').onclick=openPicker;
fileInput.onchange=e=>{const file=e.target.files&&e.target.files[0];if(!file)return;
  const url=URL.createObjectURL(file);const img=new Image();
  img.onload=()=>{sourceImage=img;rotation=0;flipH=false;flipV=false;filter='none';adjustments={brightness:100,contrast:100,saturation:100};overlays=[];baseSnapshot=null;emptyState.hidden=true;canvas.hidden=false;syncSliders();render();statusEl.textContent=file.name;URL.revokeObjectURL(url)};
  img.onerror=()=>{statusEl.textContent='Could not open that image';URL.revokeObjectURL(url)};img.src=url;
};
function syncSliders(){['brightness','contrast','saturation'].forEach(k=>{document.getElementById(k).value=adjustments[k];document.getElementById(k+'Val').textContent=adjustments[k]+'%'})}
function filterCss(){const b=adjustments.brightness,c=adjustments.contrast,s=adjustments.saturation;let extra='';
  if(filter==='mono')extra=' grayscale(1)';if(filter==='warm')extra=' sepia(.35) saturate(1.25)';if(filter==='cool')extra=' hue-rotate(12deg) saturate(.9)';if(filter==='vivid')extra=' saturate(1.55) contrast(1.08)';if(filter==='fade')extra=' contrast(.85) brightness(1.08) saturate(.8)';
  return `brightness(${b}%) contrast(${c}%) saturate(${s}%)${extra}`;
}
function render(){
 if(!sourceImage)return;
 const sideways=Math.abs(rotation)%180===90;
 const w=sourceImage.naturalWidth,h=sourceImage.naturalHeight;
 canvas.width=sideways?h:w;canvas.height=sideways?w:h;
 ctx.save();ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(rotation*Math.PI/180);ctx.scale(flipH?-1:1,flipV?-1:1);
 ctx.filter=filterCss();ctx.drawImage(sourceImage,-w/2,-h/2,w,h);ctx.filter='none';ctx.restore();
 const scale=Math.min(canvas.width,canvas.height);
 overlays.forEach((o,i)=>{ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${Math.max(28,scale*.065)}px system-ui`;ctx.lineWidth=Math.max(2,scale*.004);ctx.strokeStyle='rgba(0,0,0,.65)';ctx.fillStyle=o.color||'#fff';ctx.strokeText(o.text,canvas.width/2,canvas.height*(.5+(i-overlays.length/2)*.1));ctx.fillText(o.text,canvas.width/2,canvas.height*(.5+(i-overlays.length/2)*.1));ctx.restore()});
 updateLayers();
}
function updateLayers(){const box=document.getElementById('layerList');box.innerHTML='';if(!overlays.length){box.innerHTML='<p class="hint">No overlay layers yet.</p>';return}
 overlays.forEach((o,i)=>{const row=document.createElement('div');row.className='layer-item';const name=document.createElement('span');name.textContent=o.text;const del=document.createElement('button');del.textContent='Remove';del.onclick=()=>{overlays.splice(i,1);render()};row.append(name,del);box.append(row)})}
['brightness','contrast','saturation'].forEach(k=>document.getElementById(k).oninput=e=>{adjustments[k]=Number(e.target.value);document.getElementById(k+'Val').textContent=adjustments[k]+'%';render()});
document.getElementById('resetAdjust').onclick=()=>{adjustments={brightness:100,contrast:100,saturation:100};syncSliders();render()};
document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;render();document.querySelectorAll('[data-filter]').forEach(x=>x.classList.toggle('primary',x===b))});
document.getElementById('rotateLeft').onclick=()=>{rotation=(rotation+270)%360;render()};
document.getElementById('rotateRight').onclick=()=>{rotation=(rotation+90)%360;render()};
document.getElementById('flipH').onclick=()=>{flipH=!flipH;render()};
document.getElementById('flipV').onclick=()=>{flipV=!flipV;render()};
document.getElementById('addText').onclick=()=>{const t=document.getElementById('overlayText').value.trim();if(!sourceImage){statusEl.textContent='Choose a photo first';return}if(!t)return;overlays.push({text:t});render();document.getElementById('overlayText').value=''};
document.getElementById('addEmoji').onclick=()=>{if(!sourceImage){statusEl.textContent='Choose a photo first';return}overlays.push({text:'✨'});render()};
document.getElementById('clearLayers').onclick=()=>{overlays=[];render()};
document.getElementById('undoBtn').onclick=()=>{if(!sourceImage)return;rotation=0;flipH=false;flipV=false;filter='none';adjustments={brightness:100,contrast:100,saturation:100};overlays=[];syncSliders();render()};
document.getElementById('exportBtn').onclick=()=>{if(!sourceImage){statusEl.textContent='Choose a photo first';return}
 canvas.toBlob(blob=>{if(!blob){statusEl.textContent='Export failed';return}const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='pixelforge-edit.png';a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);statusEl.textContent='PNG exported'},'image/png')};
document.querySelectorAll('.tab').forEach(tab=>tab.onclick=()=>{document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('active',t===tab));document.querySelectorAll('.tool-panel').forEach(p=>p.hidden=p.id!=='panel-'+tab.dataset.panel)});
