let profile = { username: 'VlaDICK', balance: 9999, spent: 0, earned: 0 };
let inventory = [];
let caseData = {
    items: {
        "Звичайне": [
            { name: "Звичайне привітання", image_url: "images/1.png" },
            { name: "З Днем народження!", image_url: "images/2.png" },
            { name: "Вітаємо щиро", image_url: "images/3.png" }
        ],
        "Рідкісне": [
            { name: "Квітуче привітання", image_url: "images/4.png" },
            { name: "Торт та зірки", image_url: "images/5.png" },
            { name: "Акварельна радість", image_url: "images/6.png" }
        ],
        "Епічне": [
            { name: "Золоте свято", image_url: "images/7.png" },
            { name: "Легендарне побажання", image_url: "images/8.png" },
            { name: "Щастя в серці", image_url: "images/9.png" }
        ],
        "Легендарне": [
            { name: "Міфічне привітання", image_url: "images/10.png" },
            { name: "Королівське З Днем народження", image_url: "images/11.png" }
        ],
        "Золоте": [
            { name: "★ Королівська листівка", image_url: "images/12.png" },
            { name: "★ Елітне вітання", image_url: "images/13.png" },
            { name: "★ Містична відкритка", image_url: "images/14.png" }
        ]
    },
    probabilities: { "Звичайне": 0.2, "Рідкісне": 0.2, "Епічне": 0.2, "Легендарне": 0.2, "Золоте": 0.2 },
    sounds: { scroll: '', reveal: '', gamble: 'open.mp3' }
};
const FALLBACK_IMG = "data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyMDAiIGhlaWdodD0iMjAwIiB2aWV3Qm94PSIwIDAgMjAwIDIwMCI+PHJlY3QgZmlsbD0iIzJhMmQzNSIgd2lkdGg9IjIwMCIgaGVpZ2h0PSIyMDAiIHJ4PSIyMCIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmaWxsPSIjZmZmZmZmIiBmb250LXNpemU9IjYwIiBmb250LWZhbWlseT0ic2Fucy1zZXJpZiIgZm9udC13ZWlnaHQ9ImJvbGQiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPj88L3RleHQ+PC9zdmc+";
const COLORS = { "Звичайне": "#4b69ff", "Рідкісне": "#8847ff", "Епічне": "#d32ce6", "Легендарне": "#eb4b4b", "Золоте": "#ffd700" };
function saveToLocalStorage() {
    localStorage.setItem('profile', JSON.stringify(profile));
    localStorage.setItem('inventory', JSON.stringify(inventory));
    localStorage.setItem('caseData', JSON.stringify(caseData));
}
function loadFromLocalStorage() {
    const savedProfile = localStorage.getItem('profile');
    if (savedProfile) profile = JSON.parse(savedProfile);
    const savedInventory = localStorage.getItem('inventory');
    if (savedInventory) inventory = JSON.parse(savedInventory);
    const savedCase = localStorage.getItem('caseData');
    if (savedCase) {
        const temp = JSON.parse(savedCase);
        caseData.probabilities = temp.probabilities;
        caseData.sounds = temp.sounds;
    }
}
function updateStatsUI() {
    document.getElementById('display-username').innerText = profile.username;
    document.getElementById('display-balance').innerText = `₴${profile.balance}`;
    const invVal = inventory.reduce((sum, item) => sum + parseFloat(item.value), 0);
    document.getElementById('display-inv-value').innerText = `₴${invVal.toFixed(2)}`;
    document.getElementById('inv-count').innerText = inventory.length;
    document.getElementById('stat-spent').innerText = `-₴${profile.spent.toFixed(2)}`;
    document.getElementById('stat-earned').innerText = `₴${profile.earned.toFixed(2)}`;
    const roi = profile.spent > 0 ? ((profile.earned / profile.spent) * 100) : 0;
    const roiEl = document.getElementById('stat-roi');
    roiEl.innerText = `${roi.toFixed(1)}%`;
    roiEl.style.color = roi >= 100 ? '#10b981' : '#ef4444';
}
function renderInventory() {
    console.log("Відображення інвентаря, предметів:", inventory.length);
    const grid = document.getElementById('inventory-grid');
    grid.innerHTML = inventory.map((item, index) => `
        <div class="inv-item" style="border-bottom-color: ${item.color}">
            <div class="inv-seed">#${item.pattern}</div>
            <img src="${item.image_url}" onerror="this.src='${FALLBACK_IMG}'">
            <div class="item-name" style="color: ${item.color}">${item.base_name}</div>
            <div class="inv-price">₴${parseFloat(item.value).toFixed(2)}</div>
            <button class="inv-sell-btn" onclick="sellInventoryItem(${index})">Продати</button>
        </div>
    `).join('');
}
function sellInventoryItem(index) {
    console.log("Продаж предмета з індексом:", index);
    const item = inventory[index];
    inventory.splice(index, 1);
    renderInventory();
    updateStatsUI();
    saveToLocalStorage();
}
function initializeTrack() {
    const track = document.getElementById('track');
    const placeholderSequence = Array.from({ length: 55 }, () => ({
        base_name: "?", image_url: FALLBACK_IMG, color: "#cccccc", rarity: "Звичайне", isStattrak: false
    }));
    track.innerHTML = placeholderSequence.map(item => {
        const img = item.image_url;
        const name = item.base_name;
        const st = (item.isStattrak) ? `<div class="stattrak-tag">kurimKREK™</div>` : '';
        return `<div class="item" style="border-bottom-color: ${item.color}">${st}<img src="${img}" class="item-img" onerror="this.src='${FALLBACK_IMG}'"><div class="item-name" style="color: ${item.color}">${name}</div></div>`;
    }).join('');
}
function playOriginalSound(type) {
    const soundSrc = caseData.sounds[type];
    if (soundSrc) {
        const audio = new Audio(soundSrc);
        audio.play().catch(e => console.log("Помилка аудіо:", type, e));
    }
}
function showResultModal(winner) {
    console.log("Показ модального вікна результату для:", winner.full_name);
    currentWinner = winner;
    playOriginalSound('reveal');
    profile.earned += winner.value;
    updateStatsUI();
    saveToLocalStorage();
    document.getElementById('result-img').src = winner.image_url;
    document.getElementById('result-text').innerHTML = winner.full_name;
    document.getElementById('result-text').style.color = winner.color;
    document.getElementById('result-wear').innerHTML = `${winner.wear} (Живість: ${winner.float_val})`;
    document.getElementById('result-seed').innerHTML = `Шаблон малюнка: ${winner.pattern}`;
    document.getElementById('float-marker').style.left = `${winner.float_val * 100}%`;
    document.getElementById('btn-sell').innerText = `Продати за ₴${winner.value.toFixed(2)}`;
    document.getElementById('modal-overlay').style.display = 'block';
    document.getElementById('result-modal').style.display = 'block';
}
document.getElementById('open-btn').addEventListener('click', async () => {
    console.log("Кнопка відкриття натиснута");
    if (profile.balance < 100) {
        alert("Недостатньо коштів!");
        return;
    }
    
    playOriginalSound('gamble');
    profile.balance -= 100;
    profile.spent += 100;
    updateStatsUI();
    saveToLocalStorage();

    const btn = document.getElementById('open-btn');
    const track = document.getElementById('track');
    const container = document.querySelector('.case-container');
    
    const style = getComputedStyle(document.documentElement);
    const itemWidth = parseFloat(style.getPropertyValue('--item-width'));
    const itemMargin = parseFloat(style.getPropertyValue('--item-margin'));
    const totalItemWidth = itemWidth + itemMargin;
    const containerWidth = container.offsetWidth;

    btn.disabled = true;
    track.style.transition = 'none';
    track.style.transform = `translateX(0px)`;
    const sequence = Array.from({ length: 55 }, () => rollItem());
    console.log("Послідовність згенерована, переможець:", sequence[45]);
    const winner = sequence[45];
    console.log("Генерація HTML треку");
    track.innerHTML = sequence.map(item => {
        const isGold = item.rarity === 'Золоте';
        const img = isGold ? FALLBACK_IMG : item.image_url;
        const name = isGold ? '★ Рідкісне привітання ★' : item.base_name;
        const st = (item.isStattrak && !isGold) ? `<div class="stattrak-tag">kurimKREK™</div>` : '';
        return `<div class="item" style="border-bottom-color: ${item.color}">${st}<img src="${img}" class="item-img" onerror="this.src='${FALLBACK_IMG}'"><div class="item-name" style="color: ${item.color}">${name}</div></div>`;
    }).join('');

    void track.offsetWidth;
    
    const centerOffset = containerWidth / 2;
    const winnerOffset = (45 * totalItemWidth) + (totalItemWidth / 2);
    const randomShift = (Math.random() * (totalItemWidth * 0.7)) - (totalItemWidth * 0.35);
    const finalPosition = centerOffset - winnerOffset + randomShift;

    console.log("Кінцева позиція:", finalPosition);
    track.style.transition = 'transform 6.5s cubic-bezier(0.1, 0.9, 0.15, 1)';
    track.style.transform = `translateX(${finalPosition}px)`;
    let delay = 30;
    let elapsed = 0;
    (function tick() {
        playOriginalSound('scroll');
        elapsed += delay;
        delay *= 1.075;
        if (elapsed < 6200) setTimeout(tick, delay);
    })();
    console.log("Встановлення таймауту для модального вікна");
    setTimeout(() => showResultModal(winner), 6800);
});
document.getElementById('btn-sell').addEventListener('click', () => {
    console.log("Кнопка продажу натиснута");
    profile.balance += currentWinner.value;
    updateStatsUI();
    saveToLocalStorage();
    closeModal();
});
document.getElementById('btn-keep').addEventListener('click', () => {
    console.log("Кнопка збереження натиснута");
    inventory.unshift(currentWinner);
    updateStatsUI();
    renderInventory();
    saveToLocalStorage();
    closeModal();
});
function closeModal() {
    console.log("Закриття модального вікна");
    document.getElementById('result-modal').style.display = 'none';
    document.getElementById('modal-overlay').style.display = 'none';
    document.getElementById('open-btn').disabled = false;
    initializeTrack();
}

function getBasePrice(rarity) {
    const prices = { "Звичайне": [0.10, 1.50], "Рідкісне": [2.00, 8.00], "Епічне": [10.00, 40.00], "Легендарне": [50.00, 250.00], "Золоте": [300.00, 2000.00] };
    const [min, max] = prices[rarity];
    return (Math.random() * (max - min)) + min;
}
function rollItem() {
    console.log("Кидання предмета...");
    const roll = Math.random();
    let cumulative = 0;
    let selectedRarity = "Звичайне";
    for (const [rarity, prob] of Object.entries(caseData.probabilities)) {
        cumulative += prob;
        if (roll <= cumulative) {
            selectedRarity = rarity;
            break;
        }
    }
    console.log("Обрана рідкість:", selectedRarity);
    const itemsInTier = caseData.items[selectedRarity];
    if (!itemsInTier || itemsInTier.length === 0) {
        console.log("Немає предметів у рівні, використання запасного варіанту");
        return {
            base_name: "Запасний предмет", full_name: "Запасний предмет", wear: "Factory New", float_val: 0.0,
            pattern: 1, rarity: "Звичайне", color: "#4b69ff",
            image_url: FALLBACK_IMG, value: 1.00, isStattrak: false
        };
    }
    console.log("Предмети в рівні:", itemsInTier);
    const item = itemsInTier[Math.floor(Math.random() * itemsInTier.length)];
    console.log("Випав предмет:", item);
    const isStattrak = Math.random() <= 0.10;
    const floatVal = Math.random();
    let wear = "Виєбане", wMult = 0.5;
    if (floatVal < 0.07) { wear = "Тупо нове"; wMult = 2.0; }
    else if (floatVal < 0.15) { wear = "Трошки подрочене"; wMult = 1.5; }
    else if (floatVal < 0.38) { wear = "Підтрахане"; wMult = 1.0; }
    else if (floatVal < 0.45) { wear = "Бомжі побили"; wMult = 0.8; }
    const patternSeed = Math.floor(Math.random() * 1000) + 1;
    let fullName = item.name;
    if (isStattrak) fullName = selectedRarity === "Золоте" ? item.name.replace("★ ", "★ kurimKREK™ ") : `kurimKREK™ ${item.name}`;
    let marketValue = getBasePrice(selectedRarity) * wMult;
    if (isStattrak) marketValue *= 2.5;
    if (item.name.includes("Case Hardened") && [661, 387, 321].includes(patternSeed)) marketValue *= 50.0;
    console.log("Фінальний предмет:", fullName);
    return {
        base_name: item.name, full_name: fullName, wear, float_val: parseFloat(floatVal.toFixed(7)),
        pattern: patternSeed, rarity: selectedRarity, color: COLORS[selectedRarity],
        image_url: item.image_url, value: parseFloat(marketValue.toFixed(2)), isStattrak
    };
}
let currentWinner = null;
console.log("Ініціалізація...");
loadFromLocalStorage();
updateStatsUI();
renderInventory();
initializeTrack();