$(document).ready(() => {
    // localStorage.removeItem("username");
    // localStorage.removeItem("password");
    const domain = "https://dxprime.id";
    const username = localStorage.getItem("username");
    const password = localStorage.getItem("password");

    $("#username").val(username);
    $("#password").val(password);

    if (username && password) auth();

    $("#contact").click(() => chrome.tabs.create({ url: "https://wa.me/6287783847720" }));
    $("#loginButton").click(e => { e.preventDefault(); auth(); });

    async function auth() {
        $('#auth').hide(); $("#alert").html('Mohon tunggu...');
        const username = $("#username").val(), password = $("#password").val();
        localStorage.setItem("username", username); localStorage.setItem("password", password);

        let deviceId = localStorage.getItem('deviceId') || Math.random().toString(36);
        localStorage.setItem('deviceId', deviceId);

        $.post(`${domain}/api/login`, { username, password, deviceId }, async res => {
            if (!res.status) return $('#loading').hide(), $('#auth,#hide').show(), $('#alert').html(res.html);

            $('#auth').hide(); $('#loading').empty(); $('#list').show();
            const list = $("#list").css({ display: "flex", flexWrap: "wrap", gap: "10px", width: "100%" });
            const items = res.items;

            const search = $("<input>", {
                type: "text", placeholder: "Cari website...",
                css: { width: "100%", padding: "8px", marginBottom: "10px", border: "1px solid #ccc", borderRadius: "10px" }
            }).insertBefore(list);

            const render = arr => {
                list.empty();
                arr.forEach(item => {
                    $("<div>", { class: "mt-2", html: `<img style="width:50px;height:50px" src="${item.icon}"/>` })
                        .click(async () => {
                            if (!item.value) return alert("sedang maintenance");
                            try {
                                const cookies = JSON.parse(item.value);
                                const uniqueDomains = new Set();
                                const now = Math.floor(Date.now() / 1000);
                                await Promise.all(cookies.map(c => setCookie(c, uniqueDomains, now)));
                                uniqueDomains.forEach(url => chrome.tabs.create({ url }));
                            } catch (e) { alert("Failed to import cookies: " + e.message); }
                        }).appendTo(list);
                });
            };

            render(items);
            search.on("input", e => {
                const val = e.target.value.toLowerCase();
                render(items.filter(i => i.name.toLowerCase().includes(val)));
            });
            $('#alert').html(res.html);
        });
    }

    function setCookie(c, domains, now) {
        return new Promise(r => {
            const url = `https://${c.domain.replace(/^\./, '')}`;
            chrome.cookies.remove({ url, name: c.name }, () => {
                const details = {
                    url, name: c.name, value: c.value, domain: c.domain,
                    path: c.path || "/", secure: !!c.secure, httpOnly: !!c.httpOnly,
                    sameSite: c.sameSite || "unspecified", expirationDate: now + 864000
                };
                chrome.cookies.set(details, () => { domains.add(url); r(); });
            });
        });
    }
});
