const express = require("express");
const bcrypt = require("bcrypt");
const cors = require("cors");
const db = require("./database");

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// تسجيل مستخدم جديد
app.post("/api/register", async (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) return res.json({ success: false, error: "أدخل رقم الهاتف وكلمة المرور" });

  const hashed = await bcrypt.hash(password, 10);

  db.run("INSERT INTO users (phone, password) VALUES (?, ?)", [phone, hashed], function(err) {
    if (err) return res.json({ success: false, error: "رقم الهاتف مستخدم مسبقاً" });
    res.json({ success: true });
  });
});

// تسجيل الدخول
app.post("/api/login", (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) return res.json({ success: false, error: "أدخل رقم الهاتف وكلمة المرور" });

  db.get("SELECT * FROM users WHERE phone = ?", [phone], async (err, user) => {
    if (err || !user) return res.json({ success: false, error: "رقم الهاتف غير موجود" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.json({ success: false, error: "كلمة المرور خاطئة" });

    res.json({ success: true, token: "dummy-token" });
  });
});

// إيداع
app.post("/api/deposit", (req, res) => {
  const { phone, amount } = req.body;
  if (!phone || !amount) return res.json({ success: false, error: "بيانات غير كاملة" });

  db.get("SELECT * FROM users WHERE phone = ?", [phone], (err, user) => {
    if (err || !user) return res.json({ success: false, error: "المستخدم غير موجود" });

    const newBalance = user.balance + parseFloat(amount);
    db.run("UPDATE users SET balance = ? WHERE phone = ?", [newBalance, phone], (err) => {
      if (err) return res.json({ success: false, error: "خطأ داخلي" });
      res.json({ success: true, message: `تم إضافة ${amount} USDT` });
    });
  });
});

// سحب
app.post("/api/withdraw", (req, res) => {
  const { phone, amount } = req.body;
  if (!phone || !amount) return res.json({ success: false, error: "بيانات غير كاملة" });

  db.get("SELECT * FROM users WHERE phone = ?", [phone], (err, user) => {
    if (err || !user) return res.json({ success: false, error: "المستخدم غير موجود" });

    if (user.balance < amount) return res.json({ success: false, error: "الرصيد غير كافٍ" });

    const newBalance = user.balance - parseFloat(amount);
    db.run("UPDATE users SET balance = ? WHERE phone = ?", [newBalance, phone], (err) => {
      if (err) return res.json({ success: false, error: "خطأ داخلي" });
      res.json({ success: true, message: `تم سحب ${amount} USDT` });
    });
  });
});

// عجلة الحظ
app.get("/api/wheel/spin", (req, res) => {
  // نسبة 70% صفر و30% باقي
  const rand = Math.random();
  let reward = 0;
  if (rand > 0.7) {
    reward = Math.floor(Math.random() * 11); // 1-10 USDT
  }
  res.json({ reward });
});

app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
