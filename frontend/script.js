const API_URL = "http://localhost:3000/api";
let currentUser = null;
let token = null;

// VIP levels
const vipLevels = [
  { level: "VIP 1", deposit: 15, daily: 0.5 },
  { level: "VIP 2", deposit: 30, daily: 1 },
  { level: "VIP 3", deposit: 90, daily: 3 },
  { level: "VIP 4", deposit: 150, daily: 5 },
  { level: "VIP 5", deposit: 300, daily: 10 },
  { level: "VIP 6", deposit: 450, daily: 15 },
];

// تسجيل جديد
document.getElementById("registerBtn").addEventListener("click", async () => {
  const phone = document.getElementById("phone").value;
  const password = document.getElementById("password").value;
  const res = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, password }),
  });
  const data = await res.json();
  document.getElementById("authMessage").textContent =
    data.success ? "تم إنشاء الحساب ✅" : "خطأ: " + data.error;
});

// تسجيل الدخول
document.getElementById("loginBtn").addEventListener("click", async () => {
  const phone = document.getElementById("phone").value;
  const password = document.getElementById("password").value;
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ phone, password }),
  });
  const data = await res.json();
  if (data.success) {
    token = data.token;
    currentUser = phone;
    document.getElementById("authSection").style.display = "none";
    document.getElementById("platformSection").style.display = "block";
    document.getElementById("authMessage").textContent = "";
    alert("مرحباً بك 🎉");
  } else {
    document.getElementById("authMessage").textContent = "خطأ: " + data.error;
  }
});

// الإيداع
async function deposit() {
  const amount = parseFloat(document.getElementById("depositAmount").value);
  if (isNaN(amount)) return alert("أدخل مبلغ صحيح");
  const res = await fetch(`${API_URL}/deposit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, phone: currentUser }),
  });
  const data = await res.json();
  if (data.success) {
    document.getElementById("depositMsg").textContent = "✅ " + data.message;
    let balance = document.getElementById("balance");
    balance.textContent = (parseFloat(balance.textContent) + amount).toFixed(2);
  } else {
    document.getElementById("depositMsg").textContent = "❌ " + data.error;
  }
}

// السحب
async function withdraw() {
  const amount = parseFloat(document.getElementById("withdrawAmount").value);
  if (isNaN(amount)) return alert("أدخل مبلغ صحيح");
  const res = await fetch(`${API_URL}/withdraw`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount, phone: currentUser }),
  });
  const data = await res.json();
  if (data.success) {
    document.getElementById("withdrawMsg").textContent = "✅ " + data.message;
    let balance = document.getElementById("balance");
    balance.textContent = (parseFloat(balance.textContent) - amount).toFixed(2);
  } else {
    document.getElementById("withdrawMsg").textContent = "❌ " + data.error;
  }
}

// عجلة الحظ
async function spinWheel() {
  const res = await fetch(`${API_URL}/wheel/spin`);
  const data = await res.json();
  alert("🎡 نتيجة عجلة الحظ: " + data.reward + " USDT");
  let balance = document.getElementById("balance");
  balance.textContent = (parseFloat(balance.textContent) + data.reward).toFixed(2);
}

// إظهار الأقسام
function toggleSection(sectionId) {
  const section = document.getElementById(sectionId);
  section.style.display = section.style.display === "none" ? "block" : "none";
}

// عرض المستويات VIP
function showVIP() {
  const container = document.getElementById("vipLevels");
  container.innerHTML = "";
  vipLevels.forEach((v, i) => {
    const div = document.createElement("div");
    div.className = "vip-card";
    div.innerHTML = `
      <h3>${v.level}</h3>
      <p>إيداع: ${v.deposit} USDT</p>
      <p>الربح اليومي: ${v.daily} USDT</p>
      <button onclick="activateVIP(${i})">ترقية الآن</button>
    `;
    container.appendChild(div);
  });
  toggleSection("vipSection");
}

// تفعيل المستوى VIP
async function activateVIP(index) {
  const chosen = vipLevels[index];
  const res = await fetch(`${API_URL}/deposit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount: chosen.deposit, phone: currentUser }),
  });
  const data = await res.json();
  if (data.success) {
    document.getElementById("vipMsg").textContent = 
      `✅ تم تفعيل ${chosen.level} - ربحك اليومي ${chosen.daily} USDT`;
    let balance = document.getElementById("balance");
    balance.textContent = (parseFloat(balance.textContent) + chosen.deposit).toFixed(2);
  } else {
    document.getElementById("vipMsg").textContent = "❌ " + data.error;
  }
}

// المهام اليومية
let taskRunning = false;
let taskInterval;
let taskSeconds = 60;

function startTask() {
  if (taskRunning) return alert("أنت بالفعل في مهمة الآن!");
  taskRunning = true;
  let remaining = taskSeconds;
  document.getElementById("taskMsg").textContent = "";
  document.getElementById("taskTimer").textContent = "⏳ إعلان قيد التشغيل: " + remaining + " ثانية";

  taskInterval = setInterval(() => {
    remaining--;
    document.getElementById("taskTimer").textContent = "⏳ إعلان قيد التشغيل: " + remaining + " ثانية";
    if (remaining <= 0) {
      clearInterval(taskInterval);
      finishTask();
    }
  }, 1000);
}

async function finishTask() {
  taskRunning = false;
  document.getElementById("taskTimer").textContent = "✅ انتهى الإعلان!";
  const currentVIP = vipLevels[0]; // مؤقت
  const res = await fetch(`${API_URL}/deposit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ amount: currentVIP.daily, phone: currentUser }),
  });
  const data = await res.json();
  if (data.success) {
    document.getElementById("taskMsg").textContent = 
      `🎉 تمت إضافة ${currentVIP.daily} USDT إلى رصيدك كمكافأة يومية`;
    let balance = document.getElementById("balance");
    balance.textContent = (parseFloat(balance.textContent) + currentVIP.daily).toFixed(2);
  } else {
    document.getElementById("taskMsg").textContent = "❌ " + data.error;
  }
}

// الملف الشخصي
function loadProfile() {
  document.getElementById("profilePhone").value = currentUser;
  document.getElementById("profileName").value = localStorage.getItem("profileName") || "";
  document.getElementById("profileEmail").value = localStorage.getItem("profileEmail") || "";
  document.getElementById("profilePassword").value = localStorage.getItem("profilePassword") || "";
  document.getElementById("profileWithdrawCode").value = localStorage.getItem("profileWithdrawCode") || "";
  toggleSection("profileSection");
}

function saveProfile(e) {
  e.preventDefault();
  const name = document.getElementById("profileName").value;
  const email = document.getElementById("profileEmail").value;
  const password = document.getElementById("profilePassword").value;
  const withdrawCode = document.getElementById("profileWithdrawCode").value;
  localStorage.setItem("profileName", name);
  localStorage.setItem("profileEmail", email);
  localStorage.setItem("profilePassword", password);
  localStorage.setItem("profileWithdrawCode", withdrawCode);
  document.getElementById("profileMsg").textContent = "✅ تم حفظ التغييرات بنجاح!";
}

// معلومات الشركة
function showCompany() {
  toggleSection("companySection");
}
