const express = require('express');
const { Pool } = require('pg');
const app = express();
const bcrypt = require("bcrypt");
const saltRounds = 10;
// Baza bağlantısı
const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'lion_fitness',
    password: '1234', // Şifrəni bura yazdım
    port: 5432,
});

app.use(express.json());
app.use(express.static('public'));

// --- TEST YOLU ---
app.get('/test', (req, res) => res.send("Server və Baza əlaqəsi aktivdir!"));

// --- QEYDİYYAT (REGISTER) ---
app.post('/register', async (req, res) => {
    const { fullname, email, password } = req.body;
    try {
        // 1. Şifrəni hash-ləyirik
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // 2. Bazaya artıq password yox, hashedPassword yazırıq
        await pool.query(
            "INSERT INTO users (fullname, email, password) VALUES ($1, $2, $3)",
            [fullname, email, hashedPassword]
        );
        
        console.log("Yeni istifadəçi (hash-li) qeydiyyatdan keçdi:", email);
        res.status(200).json({ message: "Qeydiyyat uğurludur!" });
    } catch (err) {
        console.error("Qeydiyyat xətası:", err.message);
        res.status(500).json({ error: "Xəta baş verdi." });
    }
});

// --- GİRİŞ (LOGIN) ---
app.post('/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        const userResult = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        
        if (userResult.rows.length > 0) {
            const user = userResult.rows[0];

            // 3. bcrypt.compare vasitəsilə daxil edilən şifrə ilə bazadakı hash-i yoxlayırıq
            const match = await bcrypt.compare(password, user.password);

            if (match) {
                console.log("Giriş uğurlu:", email);
                res.status(200).json({ message: "Giriş uğurludur", user: user });
            } else {
                res.status(401).json({ error: "Şifrə səhvdir!" });
            }
        } else {
            res.status(404).json({ error: "İstifadəçi tapılmadı!" });
        }
    } catch (err) {
        console.error("Login xətası:", err.message);
        res.status(500).json({ error: "Server xətası." });
    }
});
// --- PAKET SEÇİMİ (SELECT PACKAGE) ---
app.post('/select-package', async (req, res) => {
    const { email, package } = req.body;
    try {
        await pool.query("UPDATE users SET package = $1 WHERE email = $2", [package, email]);
        console.log(`Paket yeniləndi: ${email} -> ${package}`);
        res.status(200).json({ message: "Paket uğurla seçildi!" });
    } catch (err) {
        console.error("Paket seçimi xətası:", err.message);
        res.status(500).json({ error: "Baza xətası baş verdi." });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`--------------------------------------------`);
    console.log(`LION FITNESS SERVERİ http://localhost:${PORT}-də işləyir`);
    console.log(`--------------------------------------------`);
});