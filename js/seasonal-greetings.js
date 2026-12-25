/* Independent seasonal experiences with original Web Audio loops. */
document.addEventListener("DOMContentLoaded", () => {
  const overlay = document.getElementById("seasonal-celebration");
  if (!overlay) return;
  const christmas = overlay.querySelector(".christmas-scene");
  const newyear = overlay.querySelector(".newyear-scene");
  const closeButton = overlay.querySelector(".seasonal-close");
  const audioButton = overlay.querySelector(".seasonal-audio-toggle");
  const snow = overlay.querySelector(".snow-field");
  const launchButtons = document.querySelectorAll("[data-seasonal-open]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (snow && !reducedMotion) {
    const fragment = document.createDocumentFragment();
    for (let i=0;i<54;i++){const flake=document.createElement("i");flake.className="snowflake";flake.style.left=(Math.random()*100)+"%";flake.style.setProperty("--fall-time",(6+Math.random()*9)+"s");flake.style.setProperty("--fall-delay",(-Math.random()*14)+"s");flake.style.width=flake.style.height=(1+Math.random()*3)+"px";fragment.appendChild(flake);}
    snow.appendChild(fragment);
  }
  let audioContext=null, masterGain=null, musicTimer=null, noteIndex=0, activeExperience=null, soundEnabled=true;
  const activeNodes=new Set();
  const stopMusic=()=>{
    if(musicTimer)clearInterval(musicTimer);musicTimer=null;
    activeNodes.forEach(node=>{try{node.stop();}catch(_){}});activeNodes.clear();
    if(masterGain&&audioContext){try{masterGain.gain.cancelScheduledValues(audioContext.currentTime);masterGain.gain.setTargetAtTime(0.0001,audioContext.currentTime,.08);}catch(_){}}
  };
  const tone=(frequency,startAt,duration,options={})=>{
    if(!audioContext||!masterGain)return;
    const osc=audioContext.createOscillator(),gain=audioContext.createGain(),filter=audioContext.createBiquadFilter();
    osc.type=options.type||"sine";osc.frequency.setValueAtTime(frequency,startAt);filter.type="lowpass";filter.frequency.setValueAtTime(options.cutoff||4200,startAt);
    gain.gain.setValueAtTime(.0001,startAt);gain.gain.exponentialRampToValueAtTime(options.volume||.07,startAt+.025);gain.gain.exponentialRampToValueAtTime(.0001,startAt+duration);
    osc.connect(filter);filter.connect(gain);gain.connect(masterGain);osc.start(startAt);osc.stop(startAt+duration+.04);activeNodes.add(osc);osc.onended=()=>activeNodes.delete(osc);
  };
  const playStep=()=>{
    if(!audioContext||!masterGain||!soundEnabled)return;const t=audioContext.currentTime+.035;
    if(activeExperience==="christmas"){
      const scale=[523.25,659.25,783.99,659.25,587.33,698.46,880,698.46],n=scale[noteIndex%scale.length];
      tone(n,t,1.7,{volume:.075,cutoff:5200});if(noteIndex%4===0)tone(n/2,t,2.8,{type:"triangle",volume:.026,cutoff:1100});if(noteIndex%8===0)tone(scale[(noteIndex+2)%scale.length]*2,t+.12,1.1,{volume:.025,cutoff:7000});
    }else{
      const roots=[110,130.81,98,146.83],root=roots[Math.floor(noteIndex/4)%roots.length];
      tone(root,t,2.1,{type:"sawtooth",volume:.025,cutoff:420});tone(root*1.5,t,2.5,{volume:.035,cutoff:1500});tone([440,523.25,659.25,783.99][noteIndex%4],t+.08,1.5,{type:"triangle",volume:.035,cutoff:3600});if(noteIndex%4===0)tone(root*2,t+.16,1.9,{volume:.018,cutoff:2400});
    }noteIndex++;
  };
  const updateAudio=()=>{audioButton.querySelector(".material-symbols-rounded").textContent=soundEnabled?"volume_up":"volume_off";audioButton.querySelector("span:last-child").textContent=soundEnabled?"Sound on":"Sound off";audioButton.setAttribute("aria-pressed",String(soundEnabled));};
  const startMusic=async()=>{
    if(!soundEnabled)return;const AudioCtor=window.AudioContext||window.webkitAudioContext;if(!AudioCtor){audioButton.hidden=true;return;}
    try{if(!audioContext)audioContext=new AudioCtor();if(audioContext.state==="suspended")await audioContext.resume();stopMusic();masterGain=audioContext.createGain();masterGain.gain.setValueAtTime(.0001,audioContext.currentTime);masterGain.gain.setTargetAtTime(.48,audioContext.currentTime,.35);masterGain.connect(audioContext.destination);noteIndex=0;playStep();musicTimer=setInterval(playStep,activeExperience==="christmas"?620:760);}
    catch(_){soundEnabled=false;updateAudio();}
  };
  const close=()=>{overlay.classList.remove("is-active");overlay.setAttribute("aria-hidden","true");christmas.classList.remove("is-current");newyear.classList.remove("is-current","is-impact");stopMusic();activeExperience=null;document.body.classList.remove("seasonal-open");};
  const open=async experience=>{
    activeExperience=experience;christmas.classList.toggle("is-current",experience==="christmas");newyear.classList.toggle("is-current",experience==="newyear");newyear.classList.remove("is-impact");overlay.classList.add("is-active");overlay.setAttribute("aria-hidden","false");document.body.classList.add("seasonal-open");
    if(experience==="newyear"&&!reducedMotion){const six=newyear.querySelector(".year-six"),seven=newyear.querySelector(".year-seven");six.style.animation="none";seven.style.animation="none";void six.offsetWidth;six.style.animation="";seven.style.animation="";newyear.classList.add("is-impact");}
    await startMusic();closeButton.focus({preventScroll:true});
  };
  launchButtons.forEach(button=>button.addEventListener("click",()=>open(button.dataset.seasonalOpen)));
  closeButton.addEventListener("click",close);
  audioButton.addEventListener("click",async()=>{soundEnabled=!soundEnabled;updateAudio();if(soundEnabled)await startMusic();else stopMusic();});
  overlay.addEventListener("click",event=>{if(event.target===overlay)close();});
  document.addEventListener("keydown",event=>{if(event.key==="Escape"&&overlay.classList.contains("is-active"))close();});
  updateAudio();
});
