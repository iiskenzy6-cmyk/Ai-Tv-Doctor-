const $ = (id) => document.getElementById(id);
const pages = ["dashboard","diagnosis","knowledge","history"];
const titles = {dashboard:"Dashboard",diagnosis:"AI Diagnosis",knowledge:"Database Kerusakan",history:"Riwayat Diagnosis"};

let currentPage = "dashboard";

function showPage(page){
  if (!pages.includes(page)) page = "dashboard";
  currentPage = page;
  pages.forEach(p => $("page-"+p).classList.toggle("active",p===page));
  document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  $("pageTitle").textContent=titles[page]||"Dashboard";
  $("sidebar").classList.remove("open");
  if(page==="history") renderHistory();
  if(page==="knowledge") renderKnowledge();
  window.scrollTo({top:0,behavior:"smooth"});
}

function go(page){
  if (!pages.includes(page)) page = "dashboard";
  history.pushState({tvDoctorPage:page}, "", "#"+page);
  showPage(page);
}

const initialPage = pages.includes(location.hash.slice(1)) ? location.hash.slice(1) : "dashboard";
history.replaceState({tvDoctorPage:initialPage, tvDoctorRoot:true}, "", "#"+initialPage);
showPage(initialPage);

// Android/browser Back: saat berada di modul, kembali ke Dashboard terlebih dahulu.
// Guard state menjaga halaman Dashboard tetap berada di riwayat aplikasi, bukan langsung
// membiarkan browser menutup tab/kembali ke Google pada tekanan pertama.
window.addEventListener("popstate", (event) => {
  const targetPage = event.state && pages.includes(event.state.tvDoctorPage)
    ? event.state.tvDoctorPage
    : "dashboard";

  if (currentPage !== "dashboard") {
    showPage(targetPage === "dashboard" ? "dashboard" : "dashboard");
    history.pushState({tvDoctorPage:"dashboard", tvDoctorBackGuard:true}, "", "#dashboard");
    return;
  }

  if (targetPage !== "dashboard") {
    showPage("dashboard");
    history.pushState({tvDoctorPage:"dashboard", tvDoctorBackGuard:true}, "", "#dashboard");
    return;
  }

  showPage("dashboard");
});

document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("mobileMenu").addEventListener("click",()=>$("sidebar").classList.toggle("open"));

const knowledge = [
 {category:"LAYAR BLANK",title:"TV hidup, suara ada, layar blank",parts:"Backlight, T-CON, panel, jalur video mainboard",steps:["Pastikan backlight benar-benar menyala dan amati layar di ruangan redup.","Periksa apakah OSD muncul; bandingkan dengan sumber input lain.","Periksa konektor LVDS/V-by-One dalam kondisi daya dilepas dan prosedur ESD.","Ukur suplai T-CON dan rail panel sesuai datasheet/board reference.","Jika AVDD/VGH/VGL abnormal, telusuri pembangkit dan kemungkinan beban short sebelum menyimpulkan panel rusak."],caution:"Tegangan panel berbeda menurut desain. Jangan memakai satu angka universal."},
 {category:"POWER",title:"TV mati total / tidak standby",parts:"Kabel AC, fuse, PSU primer/sekunder, standby rail, mainboard",steps:["Pastikan stop kontak, kabel dan sakelar bekerja.","Periksa kondisi visual, fuse dan komponen terbakar saat unit sudah aman.","Teknisi kompeten mengukur rail standby sesuai skema.","Jika standby tersedia, lanjutkan pemeriksaan perintah power-on dan beban mainboard."],caution:"Bagian primer PSU terhubung ke tegangan listrik berbahaya dan kapasitor dapat menyimpan muatan."},
 {category:"BACKLIGHT",title:"Backlight tidak menyala atau berkedip",parts:"LED strip, konektor, driver LED, BL-ON, PSU",steps:["Pastikan layar tidak menampilkan gambar samar dengan tes senter.","Periksa konektor dan kondisi LED menggunakan alat tester yang sesuai.","Catat apakah BL-ON dan suplai driver hadir saat kondisi menyala.","Periksa proteksi driver dan beban LED; jangan bypass proteksi sebagai solusi."],caution:"Output LED dapat bertegangan tinggi. Gunakan alat ukur dan prosedur yang sesuai."},
 {category:"PANEL / T-CON",title:"Gambar bergaris, double atau berbayang",parts:"Panel, COF/TAB, T-CON, kabel data, timing",steps:["Dokumentasikan pola garis dan apakah berubah saat TV panas/dingin.","Periksa konektor panel dan T-CON setelah daya dilepas.","Bandingkan pola dengan OSD dan input eksternal.","Periksa rail T-CON serta sinyal timing jika alat dan referensi tersedia.","Isolasi sisi panel hanya dengan prosedur yang sesuai tipe panel dan board."],caution:"Kerusakan COF/TAB dan panel sering tidak dapat dipastikan hanya dari foto atau gejala."},
 {category:"FIRMWARE",title:"Berhenti di logo / bootloop",parts:"Firmware, eMMC/NAND, PSU, mainboard, peripheral",steps:["Catat logo, pola restart dan waktu hingga restart.","Periksa kestabilan suplai saat boot.","Jika tersedia, ambil UART log read-only dan simpan lengkap.","Periksa indikasi error storage atau mount dari log.","Pastikan firmware benar-benar cocok dengan model, board dan revisi sebelum proses tulis."],caution:"Jangan melakukan erase atau flash sebelum backup dan verifikasi identitas firmware."},
 {category:"NO SIGNAL",title:"Tidak ada gambar dari HDMI / AV",parts:"Sumber eksternal, kabel, port, mainboard, firmware",steps:["Uji sumber dan kabel pada perangkat lain.","Uji lebih dari satu input dan pastikan input yang dipilih benar.","Periksa apakah menu OSD tampil normal.","Jika OSD normal tetapi semua input gagal, lanjutkan pemeriksaan jalur input dan pemrosesan mainboard."],caution:"Pastikan masalah bukan dari perangkat sumber atau kabel sebelum membuka TV."}
];

function renderKnowledge(filter=""){
 const list=$("knowledgeList"); const q=filter.toLowerCase();
 const matches=knowledge.filter(k=>(k.title+k.category+k.parts+k.steps.join(" ")).toLowerCase().includes(q));
 list.innerHTML=matches.map(k=>`<article class="knowledge-item"><div class="category">${k.category}</div><h3>${k.title}</h3><p><b>Area:</b> ${k.parts}</p><p><b>Urutan pemeriksaan:</b></p><ol>${k.steps.map(s=>`<li>${s}</li>`).join("")}</ol><p style="color:#f0c96c"><b>Catatan:</b> ${k.caution}</p></article>`).join("")||'<div class="history-empty">Tidak ada referensi yang cocok.</div>';
}
$("knowledgeSearch").addEventListener("input",e=>renderKnowledge(e.target.value));

function buildDiagnosis(d){
 let title="Data belum cukup untuk menentukan area kerusakan.";
 let status="Belum cukup data";
 let steps=["Lengkapi pemeriksaan dasar dan catat hasil pengukuran aktual.","Bandingkan hasil dengan skema, service manual, atau referensi board/panel yang tepat.","Jangan mengganti komponen sebelum penyebab diverifikasi."];
 let candidates=["Belum dapat diprioritaskan dengan aman."];
 let reason="Gejala awal memiliki beberapa kemungkinan penyebab. Hasil ini bukan vonis komponen.";
 if(d.symptom==="blank"){
   candidates=["Jalur backlight / driver LED (jika tidak ada cahaya)","T-CON atau rangkaian panel (jika backlight menyala tetapi tidak ada gambar)","Mainboard atau jalur video (terutama bila OSD juga tidak tampil)"];
   if(d.backlight==="no"||d.backlight==="flash"){
     title="Prioritas pemeriksaan: sistem backlight dan suplai terkait.";
     status="Arah pemeriksaan awal";
     steps=["Konfirmasi gambar samar dengan tes senter.","Periksa konektor LED dan kondisi strip menggunakan LED tester yang sesuai.","Catat kondisi BL-ON, suplai driver dan pola proteksi.","Jika backlight pulih tetapi gambar tetap tidak ada, lanjutkan diagnosis jalur video/T-CON."];
     reason="Backlight tidak menyala atau hanya menyala sesaat dapat membuat layar tampak blank; ini belum membuktikan LED strip rusak.";
   } else if(d.backlight==="yes"){
     title="Prioritas pemeriksaan: jalur gambar, T-CON dan panel.";
     status="Arah pemeriksaan awal";
     steps=["Periksa apakah OSD tampil.","Jika OSD tampil, uji sumber input lain; fokus dapat bergeser ke jalur input.","Jika OSD tidak tampil, periksa koneksi data mainboard-ke-panel dan suplai T-CON.","Ukur AVDD, VGH, VGL dan VCOM hanya dengan referensi panel/board yang sesuai.","Jika salah satu rail hilang atau drop, telusuri regulator dan kemungkinan short sebelum menilai panel."];
     reason="Backlight menyala hanya membuktikan sistem pencahayaan bekerja; jalur pemrosesan gambar dan panel masih perlu diuji.";
   }
 } else if(d.symptom==="lines"){
   title="Prioritas pemeriksaan: koneksi panel, T-CON dan panel.";
   status="Arah pemeriksaan awal";
   candidates=["Kabel data / konektor panel","T-CON atau timing circuit","COF/TAB atau panel"];
   steps=["Foto pola garis dan catat apakah permanen atau berubah.","Periksa konektor saat daya dilepas.","Uji tampilan OSD dan sumber lain.","Periksa rail T-CON sesuai referensi.","Jangan melakukan isolasi jalur atau tekanan pada COF tanpa prosedur spesifik panel."];
   reason="Pola garis dapat berasal dari beberapa bagian. Panel/COF tidak boleh langsung divonis tanpa isolasi dan pengujian yang sesuai.";
 } else if(d.symptom==="no_power"){
   title="Prioritas pemeriksaan: jalur standby dan power supply.";
   status="Arah pemeriksaan awal";
   candidates=["Input AC dan fuse","Power supply / standby rail","Mainboard yang membebani standby"];
   steps=["Periksa sumber AC, kabel dan kondisi fisik.","Periksa fuse dan komponen secara visual saat unit aman.","Teknisi kompeten mengukur standby rail sesuai skema.","Jika standby ada, telusuri jalur power-on dan kemungkinan beban short."];
   reason="Mati total tidak otomatis berarti PSU rusak; mainboard atau beban lain dapat menyebabkan proteksi.";
 } else if(d.symptom==="restart"){
   title="Prioritas pemeriksaan: kestabilan suplai dan proses boot.";
   status="Arah pemeriksaan awal";
   candidates=["Power supply / rail drop","Mainboard atau peripheral short","Firmware atau storage"];
   steps=["Catat kapan restart terjadi dan apakah logo sempat muncul.","Periksa kestabilan rail saat start dengan prosedur aman.","Lepas peripheral hanya mengikuti service manual.","Ambil UART log read-only bila tersedia.","Periksa firmware/storage setelah suplai dan hardware dasar dinilai."];
   reason="Restart dapat disebabkan hardware maupun software; urutan pemeriksaan mencegah salah flash atau salah ganti board.";
 } else if(d.symptom==="logo"){
   title="Prioritas pemeriksaan: urutan boot, firmware dan storage.";
   status="Arah pemeriksaan awal";
   candidates=["Firmware tidak cocok / corrupt","eMMC atau NAND bermasalah","Suplai mainboard tidak stabil"];
   steps=["Catat apakah TV berhenti pada logo atau restart.","Periksa rail mainboard saat boot.","Ambil UART log tanpa mengirim perintah tulis.","Cocokkan model, board, panel dan revisi sebelum mempertimbangkan firmware.","Backup data penting sebelum tindakan tulis."];
   reason="Stuck logo bukan bukti tunggal eMMC rusak. Firmware, suplai dan peripheral juga perlu dievaluasi.";
 } else if(d.symptom==="backlight"){
   title="Prioritas pemeriksaan: LED strip dan driver backlight.";
   status="Arah pemeriksaan awal";
   candidates=["LED strip terbuka/short","Driver LED atau suplai","Sinyal enable / proteksi"];
   steps=["Gunakan tes senter untuk memastikan apakah gambar sebenarnya ada.","Periksa LED dengan tester yang sesuai.","Catat BL-ON, suplai driver dan kondisi proteksi.","Jangan bypass proteksi untuk penggunaan normal."];
   reason="Kondisi backlight perlu dibedakan antara LED rusak, driver tidak aktif, dan perintah enable tidak ada.";
 } else if(d.symptom==="no_signal"){
   title="Prioritas pemeriksaan: sumber input dan jalur pemrosesan.";
   status="Arah pemeriksaan awal";
   candidates=["Kabel atau perangkat sumber","Port input","Mainboard / pemrosesan sinyal"];
   steps=["Uji kabel dan sumber pada perangkat lain.","Coba port dan sumber berbeda.","Pastikan OSD tampil normal.","Jika semua input gagal, periksa jalur input dan mainboard."];
   reason="Pastikan masalah bukan berasal dari perangkat eksternal sebelum menyimpulkan kerusakan TV.";
 }
 const measured=[["AVDD",d.avdd],["VGH",d.vgh],["VGL",d.vgl],["VCOM",d.vcom]].filter(x=>x[1]&& !/belum|unknown|tidak tahu/i.test(x[1]));
 if(measured.length) reason += " Nilai yang dimasukkan ("+measured.map(x=>x.join(": ")).join(", ")+") perlu dibandingkan dengan spesifikasi panel yang tepat; aplikasi tidak menganggap nilai tersebut normal atau abnormal tanpa referensi.";
 if(d.sound==="yes") reason += " Suara normal menunjukkan sebagian fungsi sistem berjalan, tetapi tidak mengisolasi sumber kerusakan.";
 if(d.osd==="visible") reason += " OSD tampil: ini menjadi bukti bahwa sebagian jalur pemrosesan dan tampilan bekerja; lanjutkan menguji sumber/input.";
 return {title,status,steps,candidates,reason};
}

$("diagnosisForm").addEventListener("submit",e=>{
 e.preventDefault();
 const ids=["brand","model","board","chipset","symptom","sound","backlight","standby","avdd","vgh","vgl","vcom","measurementNotes","osd","inputTest","notes"];
 const d=Object.fromEntries(ids.map(id=>[id,$(id).value.trim()]));
 if(!d.symptom){$("symptom").focus();return;}
 const r=buildDiagnosis(d);
 const result=$("diagnosisResult");
 result.classList.remove("hidden");
 result.innerHTML=`<span class="result-status">${r.status}</span><h3>${r.title}</h3><p>${r.reason}</p><p><b>Area yang perlu diperiksa:</b></p><ul>${r.candidates.map(x=>`<li>${x}</li>`).join("")}</ul><p><b>Langkah pemeriksaan berikutnya:</b></p><ol>${r.steps.map(x=>`<li>${x}</li>`).join("")}</ol><p><b>Kesimpulan:</b> Belum ada komponen yang dinyatakan rusak. Simpan kasus dan perbarui hasil setelah pengukuran/tes lanjutan.</p><button id="saveCase" class="btn btn-primary">Simpan Kasus</button>`;
 $("saveCase").addEventListener("click",()=>saveCase(d,r));
 result.scrollIntoView({behavior:"smooth",block:"start"});
});
function getCases(){try{return JSON.parse(localStorage.getItem("tvdoctor_cases")||"[]")}catch{return []}}
function saveCase(d,r){
 const cases=getCases();
 cases.unshift({id:Date.now(),date:new Date().toISOString(),data:d,result:r});
 localStorage.setItem("tvdoctor_cases",JSON.stringify(cases));
 $("saveCase").textContent="Tersimpan ✓";$("saveCase").disabled=true;
}
function renderHistory(){
 const cases=getCases(), list=$("historyList");
 if(!cases.length){list.innerHTML='<div class="history-empty">Belum ada kasus tersimpan. Mulai dari menu AI Diagnosis.</div>';return;}
 list.innerHTML=cases.map(c=>`<article class="history-item"><h3>${esc(c.data.brand||"TV tidak diketahui")} ${esc(c.data.model||"")} — ${esc(c.data.symptom||"")}</h3><p>${new Date(c.date).toLocaleString("id-ID")} • ${esc(c.result.status)}</p><p>${esc(c.result.title)}</p><button class="btn btn-ghost" data-delete="${c.id}">Hapus kasus</button></article>`).join("");
 list.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{localStorage.setItem("tvdoctor_cases",JSON.stringify(getCases().filter(c=>c.id!==Number(b.dataset.delete))));renderHistory()}));
}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
$("exportHistory").addEventListener("click",()=>{
 const blob=new Blob([JSON.stringify(getCases(),null,2)],{type:"application/json"});
 const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="ai-tv-doctor-history.json";a.click();URL.revokeObjectURL(a.href);
});
renderKnowledge();
if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
