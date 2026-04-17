// --- YARDIMÇI FUNKSİYALAR ---

// Səhifədəki tablar arası keçid (Login/Register)
function switchTab(type) {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');

    if (type === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
    }
}

// --- FORM İŞLƏMƏLƏRİ ---

// Qeydiyyat Formu
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const fullname = document.getElementById('regFullName').value;
    const email = document.getElementById('regEmail').value;
    const password = document.getElementById('regPassword').value;

    try {
        const response = await fetch('/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fullname, email, password })
        });

        const data = await response.json();

        if (response.ok) {
            alert("Qeydiyyat uğurludur! İndi daxil olun.");
            switchTab('login'); // İstifadəçini giriş hissəsinə yönləndir
        } else {
            alert("XƏTA: " + data.error);
        }
    } catch (err) {
        alert("Serverlə əlaqə kəsildi!");
    }
});

// Giriş Formu
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const response = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            // ELİT DETAL: İstifadəçinin emailini yadda saxla ki, paket seçəndə kim olduğunu bilək
            localStorage.setItem('userEmail', email); 
            window.location.href = "/packages.html"; // Paket seçimi səhifəsinə uçduq!
        } else {
            alert("Email və ya şifrə səhvdir!");
        }
    } catch (err) {
        alert("Giriş zamanı texniki xəta baş verdi!");
    }
});