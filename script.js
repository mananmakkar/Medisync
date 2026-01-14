const $ = id => document.getElementById(id);

let medicines = [];
let appointments = [];

/* LOAD */
document.addEventListener("DOMContentLoaded", () => {
  show(localStorage.getItem("loggedIn")==="true" ? "home" : "login");
  startClock();
  startReminders();
});

/* PAGE SWITCH */
function show(id){
  document.querySelectorAll(".page").forEach(p=>p.classList.add("hidden"));
  $(id).classList.remove("hidden");
  $("navbar").classList.toggle("hidden", id!=="home");
}

/* TOAST */
function toast(msg){
  $("toast").innerText = msg;
  $("toast").style.display = "block";
  setTimeout(()=> $("toast").style.display="none",2000);
}

/* AUTH */
function signup(){
  if(!$("signupEmail").value || !$("signupPassword").value){
    toast("Fill all fields"); return;
  }
  localStorage.setItem("user", JSON.stringify({
    email:$("signupEmail").value,
    password:$("signupPassword").value
  }));
  toast("Account created");
  show("login");
}

function login(){
  const u = JSON.parse(localStorage.getItem("user"));
  if(!u || $("loginEmail").value!==u.email || $("loginPassword").value!==u.password){
    toast("Invalid login"); return;
  }
  localStorage.setItem("loggedIn","true");
  show("home");
  setupMedicineCountListener(); // ✅ SAFE
}

function logout(){
  localStorage.removeItem("loggedIn");
  show("login");
}

/* SAFE MED COUNT LISTENER */
function setupMedicineCountListener(){
  const medCount = $("medCount");
  if(!medCount) return;

  medCount.onchange = () => {
    const count = medCount.value;
    $("timeInputs").innerHTML="";
    for(let i=1;i<=count;i++){
      $("timeInputs").innerHTML += `<input type="time" class="medTime">`;
    }
  };
}

/* MEDICINE */
function addMedicine(){
  const name = $("medName").value;
  const times = [...document.querySelectorAll(".medTime")].map(t=>t.value);

  if(!name || times.some(t=>!t)){
    toast("Enter medicine & times");
    return;
  }

  times.forEach(time=>{
    medicines.push({ name, time, taken:false });
  });

  $("medName").value="";
  $("timeInputs").innerHTML="";
  renderMedicines();
}

function renderMedicines(){
  $("schedule").innerHTML="";
  medicines.forEach(m=>{
    $("schedule").innerHTML+=`<li>💊 ${m.name} at ${m.time}</li>`;
  });
}

/* APPOINTMENT */
function addAppointment(){
  if(!$("docName").value||!$("appDate").value||!$("appTime").value){
    toast("Fill appointment"); return;
  }
  appointments.push({
    doc:$("docName").value,
    date:$("appDate").value,
    time:$("appTime").value,
    reminded:false
  });
  $("docName").value=$("appDate").value=$("appTime").value="";
  renderAppointments();
}

function renderAppointments(){
  $("appointments").innerHTML="";
  appointments.forEach(a=>{
    $("appointments").innerHTML+=
      `<li>📅 Dr.${a.doc} on ${a.date} at ${a.time}</li>`;
  });
}

/* CLOCK */
function startClock(){
  setInterval(()=>{
    $("clock").innerText = new Date().toLocaleTimeString();
  },1000);
}

/* REAL-TIME REMINDERS */
function startReminders(){
  setInterval(()=>{
    const now = new Date();
    const current = now.toTimeString().slice(0,5);

    medicines.forEach(m=>{
      if(m.time===current && !m.taken){
        toast(`⏰ Take ${m.name}`);
        m.taken=true;
      }
    });

    appointments.forEach(a=>{
      if(`${a.date}T${a.time}` === now.toISOString().slice(0,16) && !a.reminded){
        toast(`📅 Appointment with Dr.${a.doc}`);
        a.reminded=true;
      }
    });
  },60000);
}

/* SYMPTOM DETECTOR */
function detectSymptoms(){
  const s = $("symptoms").value.toLowerCase();
  let r = "Consult a doctor.";
  if(s.includes("fever")) r="🌡 Fever: rest & fluids.";
  else if(s.includes("cough")) r="😷 Cough: warm fluids.";
  else if(s.includes("headache")) r="🤕 Headache: rest & hydration.";
  $("symptomResult").innerText = r;
}
