const SECRET_CODE = "1234"; // 🔑 يمكنك تغيير رمز الأمان هنا

// التحقق عند فتح الصفحة وإظهار الذكريات
document.addEventListener("DOMContentLoaded", function() {
    if (localStorage.getItem("isLoggedIn") === "true") {
        document.getElementById("lockScreen").style.display = "none";
    }
    displayMemories();
});

// دالة فحص رمز الأمان
function checkPasscode() {
    const userEntered = document.getElementById("passcodeInput").value;
    const errorMsg = document.getElementById("lockErrorMsg");

    if (userEntered === SECRET_CODE) {
        document.getElementById("lockScreen").style.display = "none";
        localStorage.setItem("isLoggedIn", "true");
        errorMsg.innerText = "";
        document.getElementById("passcodeInput").value = "";
    } else {
        errorMsg.innerText = "رمز الأمان غير صحيح! حاول مرة أخرى.";
    }
}

// دالة تسجيل الخروج
function logout() {
    localStorage.removeItem("isLoggedIn");
    document.getElementById("lockScreen").style.display = "flex";
}

// إدارة إضافة الذكريات
const memoryForm = document.getElementById("memoryForm");

if (memoryForm) {
    memoryForm.addEventListener("submit", function(e) {
        e.preventDefault();

        const title = document.getElementById("title").value;
        const date = document.getElementById("date").value;
        const description = document.getElementById("description").value;
        const imageInput = document.getElementById("imageInput").files[0];

        if (imageInput) {
            const reader = new FileReader();
            reader.onload = function(e) {
                const imageData = e.target.result;

                const memory = {
                    id: Date.now(),
                    title,
                    date,
                    description,
                    image: imageData
                };

                saveMemory(memory);
                memoryForm.reset();
                displayMemories();
            };
            reader.readAsDataURL(imageInput);
        }
    });
}

function saveMemory(memory) {
    let memories = JSON.parse(localStorage.getItem("memories")) || [];
    memories.push(memory);
    localStorage.setItem("memories", JSON.stringify(memories));
}

// دالة عرض الذكريات مع أزرار الفتح والتحميل
function displayMemories() {
    const gallery = document.getElementById("memoriesGallery");
    if (!gallery) return;

    let memories = JSON.parse(localStorage.getItem("memories")) || [];
    gallery.innerHTML = "";

    memories.reverse().forEach(memory => {
        const card = document.createElement("div");
        card.className = "memory-card";
        card.innerHTML = `
            <img src="${memory.image}" alt="${memory.title}" onclick="openImageModal('${memory.image}')">
            <div class="memory-info">
                <h3>${memory.title}</h3>
                <div class="date">${memory.date}</div>
                <p>${memory.description}</p>
                <div class="action-btns">
                    <button class="btn-view" onclick="openImageModal('${memory.image}')">👁️ فتح الصورة</button>
                    <a class="btn-download" href="${memory.image}" download="${memory.title}.jpg">📥 تحميل الصورة</a>
                </div>
            </div>
        `;
        gallery.appendChild(card);
    });
}

// دالة فتح الصورة بحجم الشاشة الكامل
function openImageModal(imgSrc) {
    const modal = document.getElementById("imageModal");
    const fullImg = document.getElementById("fullSizeImage");
    if (modal && fullImg) {
        fullImg.src = imgSrc;
        modal.style.display = "flex";
    }
}

// دالة إغلاق النافذة المكبرة
function closeImageModal() {
    const modal = document.getElementById("imageModal");
    if (modal) {
        modal.style.display = "none";
    }
}
// === دالة تصدير ملف الذكريات المشفر ===
function exportMemories() {
    let memories = localStorage.getItem("memories");
    if (!memories || memories === "[]") {
        alert("لا توجد ذكريات لتصديرها بعد!");
        return;
    }

    // إنشاء ملف نصي يحتوي على كل الذكريات والصور
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(memories);
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    
    // اسم الملف يتضمن التاريخ ليكون منظماً
    const dateStr = new Date().toISOString().slice(0, 10);
    downloadAnchor.setAttribute("download", `ذكريات_عدي_ويارا_${dateStr}.yara`);
    
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
}

// === دالة استيراد ملف الذكريات وبنائه دون تكرار ===
function importMemories(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const importedMemories = JSON.parse(e.target.result);
            let currentMemories = JSON.parse(localStorage.getItem("memories")) || [];

            // دمج الذكريات مع منع التكرار بناءً على الـ ID الخاص بكل ذكرى
            let newCount = 0;
            importedMemories.forEach(impMem => {
                const exists = currentMemories.some(curMem => curMem.id === impMem.id);
                if (!exists) {
                    currentMemories.push(impMem);
                    newCount++;
                }
            });

            // حفظ التحديثات وإعادة العرض
            localStorage.setItem("memories", JSON.stringify(currentMemories));
            displayMemories();
            alert(`تم استيراد ${newCount} ذكرى جديدة بنجاح! 💖`);
            
        } catch (err) {
            alert("الملف غير صالح أو تالف! يرجى اختيار ملف الذكريات الصحيح.");
        }
    };
    reader.readAsURI ? reader.readAsText(file) : reader.readAsText(file);
}
