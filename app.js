$(document).ready(() => {
    const domain = "https://dxprime.id";
    let allItems = [];
    let groupedCategories = {};
    let currentCategory = null;



    const savedUsername = localStorage.getItem("username");
    const savedPassword = localStorage.getItem("password");

    if (savedUsername) $("#username").val(savedUsername);
    if (savedPassword) $("#password").val(savedPassword);

    if (savedUsername && savedPassword) {
        auth();
    }

    $("#contact").click(() => chrome.tabs.create({ url: "https://wa.me/6287783847720" }));
    $(".header-link, .website-link").click((e) => {
        e.preventDefault();
        chrome.tabs.create({ url: "https://dxprime.id" });
    });
    $("#loginButton").click(e => {
        e.preventDefault();
        auth();
    });

    $("#logoutBtn").click(() => {
        localStorage.removeItem("username");
        localStorage.removeItem("password");
        $("#username").val("");
        $("#password").val("");
        currentCategory = null;
        showAuth();
    });

    $("#backBtn").click(() => {
        currentCategory = null;
        showCategories();
    });

    $("#searchCategory").on("input", e => {
        const val = e.target.value.toLowerCase().trim();
        const filteredCategories = Object.keys(groupedCategories).filter(cat => 
            cat.toLowerCase().includes(val)
        );
        renderCategories(filteredCategories);
    });

    $("#searchWebsite").on("input", e => {
        const val = e.target.value.toLowerCase().trim();
        if (currentCategory && groupedCategories[currentCategory]) {
            const filteredItems = groupedCategories[currentCategory].filter(item => 
                item.name && item.name.toLowerCase().includes(val)
            );
            renderList(filteredItems);
        }
    });

    function showAuth() {
        $("#auth").show();
        $("#loading").hide();
        $("#categories").hide();
        $("#websites").hide();
        $("#footer").hide();
        $("#alert").hide();
    }

    function showLoading() {
        $("#auth").hide();
        $("#loading").show();
        $("#categories").hide();
        $("#websites").hide();
        $("#footer").hide();
    }

    function showCategories() {
        $("#auth").hide();
        $("#loading").hide();
        $("#categories").show();
        $("#websites").hide();
        $("#footer").show();
        $("#searchCategory").val("");
        renderCategories(Object.keys(groupedCategories));
    }

    function showWebsites() {
        $("#auth").hide();
        $("#loading").hide();
        $("#categories").hide();
        $("#websites").show();
        $("#footer").show();
        $("#searchWebsite").val("");
    }

    function showAlert(message) {
        const alertBox = $("#alert");
        alertBox.text(message);
        alertBox.show();
    }

    function extractCategory(name) {
        if (!name) return 'Lainnya';
        
        const nameLower = name.toLowerCase();
        
        const knownCategories = [
            'chatgpt', 'openai', 'netflix', 'disney', 'spotify', 'youtube', 
            'prime', 'hbo', 'canva', 'photoshop', 'gaming', 'game', 
            'steam', 'epic', 'office', 'microsoft', 'adobe', 'figma', 
            'notion', 'vpn', 'antivirus', 'edu', 'education', 'course'
        ];
        
        for (const key of knownCategories) {
            if (nameLower.includes(key)) {
                return capitalizeFirst(key);
            }
        }
        
        const words = name.split(/[\s\-_]+/);
        if (words.length > 0) {
            const firstWord = words[0].replace(/[^a-zA-Z0-9]/g, '');
            if (firstWord.length > 2) {
                return capitalizeFirst(firstWord);
            }
        }
        
        return 'Lainnya';
    }

    function capitalizeFirst(str) {
        return str.charAt(0).toUpperCase() + str.slice(1);
    }



    function groupItemsByCategory(items) {
        const groups = {};
        
        items.forEach(item => {
            const category = extractCategory(item.name);
            if (!groups[category]) {
                groups[category] = [];
            }
            groups[category].push(item);
        });
        
        const sortedGroups = {};
        Object.keys(groups).sort().forEach(key => {
            sortedGroups[key] = groups[key];
        });
        
        return sortedGroups;
    }

    function renderCategories(categories) {
        const list = $("#categoryList");
        list.empty();

        if (categories.length === 0) {
            list.html(`
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <div class="empty-state-icon">🔍</div>
                    <div>Kategori tidak ditemukan</div>
                </div>
            `);
            return;
        }

        categories.forEach(category => {
            const items = groupedCategories[category];
            const firstItem = items && items.length > 0 ? items[0] : null;
            const iconUrl = firstItem && firstItem.icon ? firstItem.icon : '';
            const count = items ? items.length : 0;

            const card = $("<div>", {
                class: "category-card",
                html: `
                    <div class="category-icon-wrapper">
                        <img class="category-icon" src="${iconUrl}" alt="${category}" onerror="this.style.display='none'; this.parentElement.innerHTML='<span class=\\'category-icon\\' style=\\'font-size:22px;color:#64748b\\'>🌐</span>';">
                    </div>
                    <div class="category-name">${category}</div>
                    <div class="category-count">${count} website</div>
                `
            });

            card.click(() => {
                currentCategory = category;
                $("#categoryTitle").text(category);
                renderList(groupedCategories[category]);
                showWebsites();
            });

            card.appendTo(list);
        });
    }

    async function auth() {
        showLoading();
        
        const username = $("#username").val().trim();
        const password = $("#password").val().trim();

        if (!username || !password) {
            showAuth();
            showAlert("Silakan masukkan email dan nomor HP");
            return;
        }

        localStorage.setItem("username", username);
        localStorage.setItem("password", password);

        let deviceId = localStorage.getItem('deviceId');
        if (!deviceId) {
            deviceId = Math.random().toString(36).substring(2, 15);
            localStorage.setItem('deviceId', deviceId);
        }

        $.post(`${domain}/api/login`, { username, password, deviceId })
            .done(async res => {
                if (!res.status) {
                    showAuth();
                    if (res.html) {
                        showAlert(res.html);
                    }
                    return;
                }

                allItems = res.items || [];
                groupedCategories = groupItemsByCategory(allItems);
                currentCategory = null;
                showCategories();

                if (res.html) {
                    showAlert(res.html);
                }
            })
            .fail(() => {
                showAuth();
                showAlert("Gagal terhubung ke server. Silakan coba lagi.");
            });
    }

    function renderList(items) {
        const list = $("#list");
        list.empty();

        if (!items || items.length === 0) {
            list.html(`
                <div class="empty-state" style="grid-column: 1 / -1;">
                    <div class="empty-state-icon">🔍</div>
                    <div>Website tidak ditemukan</div>
                </div>
            `);
            return;
        }

        items.forEach(item => {
            const card = $("<div>", {
                class: "website-card",
                html: `
                    <img class="website-icon" src="${item.icon || ''}" alt="${item.name || 'Website'}" onerror="this.src='data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22%2364748b%22><path d=%22M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5%22/></svg>'">
                    <div class="website-name">${item.name || 'Website'}</div>
                `
            });

            card.click(async () => {
                if (!item.value) {
                    showToast("Website sedang dalam maintenance");
                    return;
                }

                try {
                    card.css('opacity', '0.6').css('pointer-events', 'none');
                    
                    const cookies = JSON.parse(item.value);
                    const uniqueDomains = new Set();
                    const now = Math.floor(Date.now() / 1000);

                    await Promise.all(cookies.map(c => setCookie(c, uniqueDomains, now)));
                    
                    uniqueDomains.forEach(url => chrome.tabs.create({ url }));
                    
                    card.css('opacity', '1').css('pointer-events', 'auto');
                } catch (e) {
                    card.css('opacity', '1').css('pointer-events', 'auto');
                    showToast("Gagal mengimpor cookies: " + e.message);
                }
            });

            card.appendTo(list);
        });
    }

    function setCookie(c, domains, now) {
        return new Promise(resolve => {
            try {
                const domain = c.domain.replace(/^\./, '');
                const url = `https://${domain}`;
                
                chrome.cookies.remove({ url, name: c.name }, () => {
                    const details = {
                        url,
                        name: c.name,
                        value: c.value,
                        domain: c.domain,
                        path: c.path || "/",
                        secure: !!c.secure,
                        httpOnly: !!c.httpOnly,
                        sameSite: c.sameSite || "unspecified",
                        expirationDate: now + 864000
                    };
                    
                    chrome.cookies.set(details, () => {
                        domains.add(url);
                        resolve();
                    });
                });
            } catch (e) {
                resolve();
            }
        });
    }

    function showToast(message) {
        const existingToast = $(".toast-notification");
        if (existingToast.length) {
            existingToast.remove();
        }

        const toast = $("<div>", {
            class: "toast-notification",
            css: {
                position: "fixed",
                bottom: "20px",
                left: "50%",
                transform: "translateX(-50%)",
                background: "#ffffff",
                color: "#1e293b",
                padding: "12px 20px",
                borderRadius: "10px",
                fontSize: "13px",
                boxShadow: "0 10px 40px rgba(37, 99, 235, 0.2)",
                zIndex: "9999",
                animation: "fadeInUp 0.3s ease-out",
                border: "1px solid #e2e8f0"
            },
            text: message
        });

        toast.appendTo("body");

        setTimeout(() => {
            toast.css({
                animation: "fadeOut 0.3s ease-out forwards"
            });
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    const style = $("<style>").text(`
        @keyframes fadeOut {
            from { opacity: 1; transform: translateX(-50%) translateY(0); }
            to { opacity: 0; transform: translateX(-50%) translateY(10px); }
        }
    `);
    style.appendTo("head");
});
