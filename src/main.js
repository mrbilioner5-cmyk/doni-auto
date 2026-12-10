import {cars} from './cars.js';
const $ = (id) => document.getElementById(id);
const auth = $('auth');
let mode = 'login';
let users = JSON.parse(localStorage.getItem('doni-demo-users') || '[]');
let current = localStorage.getItem('doni-demo-session');

function welcome() {
    console.log('Добро пожаловать в DONI AUTO!');
}
function sum(a, b) {
    console.log('Сумма: ' + (a + b));
}
function showCar(name) {
    console.log('Вы выбрали автомобиль: ' + name);
}
welcome();
sum(10, 20);

// Учебная авторизация: данные остаются в браузере.
async function hashPassword(password, salt) {
    const bytes = new TextEncoder().encode(salt + password);
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2, '0')).join('');
}
function updateAccount() {
    const user = users.find(u => u.email === current);
    $('guest').hidden = Boolean(user);
    $('account').hidden = !user;
    if (user) $('profile').textContent = user.name;
}
function openAuth(nextMode) {
    mode = nextMode;
    const register = mode === 'register';
    $('authTitle').textContent = register ? 'Регистрация' : 'Вход в аккаунт';
    $('nameField').hidden = !register;
    $('name').required = register;
    $('password').autocomplete = register ? 'new-password' : 'current-password';
    $('submit').textContent = register ? 'Зарегистрироваться' : 'Войти';
    $('switchMode').textContent = register ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Регистрация';
    $('authForm').reset();
    $('message').textContent = '';
    if (!auth.open) auth.showModal();
}
$('login').onclick = () => openAuth('login');
$('register').onclick = () => openAuth('register');
$('switchMode').onclick = () => openAuth(mode === 'login' ? 'register' : 'login');
$('authForm').addEventListener('submit', async function(event) {
    event.preventDefault();
    const email = $('email').value.trim().toLowerCase();
    const password = $('password').value;
    const name = $('name').value.trim();
    $('submit').disabled = true;
    try {
        let user = users.find(u => u.email === email);
        if (mode === 'register') {
            if (!name) throw new Error('Введите имя');
            if (user) throw new Error('Этот email уже зарегистрирован');
            const salt = crypto.randomUUID();
            user = {name, email, salt, hash: await hashPassword(password, salt)};
            users.push(user);
            localStorage.setItem('doni-demo-users', JSON.stringify(users));
            console.log('Регистрация выполнена');
        } else {
            if (!user || user.hash !== await hashPassword(password, user.salt)) throw new Error('Неверный email или пароль');
            console.log('Вход выполнен');
        }
        current = email;
        localStorage.setItem('doni-demo-session', current);
        updateAccount();
        auth.close();
    } catch (error) {
        $('message').textContent = error.message;
    } finally {
        $('submit').disabled = false;
    }
});
$('logout').onclick = function() {
    current = null;
    localStorage.removeItem('doni-demo-session');
    updateAccount();
    console.log('Вы вышли из аккаунта');
};
$('profile').onclick = function() {
    const user = users.find(u => u.email === current);
    if (!user) return;
    $('profileName').textContent = 'Имя: ' + user.name;
    $('profileEmail').textContent = 'Email: ' + user.email;
    $('profileDialog').showModal();
};
updateAccount();

const price = n => n.toLocaleString('ru-RU') + ' $';
const photos = {"4": "https://upload.wikimedia.org/wikipedia/commons/f/ff/Ferrari_488GTB.jpg", "5": "https://upload.wikimedia.org/wikipedia/commons/b/b8/McLaren_720S.jpg", "6": "https://upload.wikimedia.org/wikipedia/commons/8/80/Geneva_MotorShow_2013_-_McLaren_P1_front.jpg", "8": "https://upload.wikimedia.org/wikipedia/commons/9/9b/Lamborghini_Huracan_STO.jpg", "9": "https://upload.wikimedia.org/wikipedia/commons/8/8d/Mk4_TOYOTA_SUPRA.jpg", "10": "https://upload.wikimedia.org/wikipedia/commons/4/4c/The_frontview_of_Toyota_GR_Supra_GT4_EVO.jpg"};
const fallback = import.meta.env.BASE_URL + "placeholder.svg";
const photo = c => photos[cars.indexOf(c)] || (c[10] ? "https://images.unsplash.com/photo-"+c[10]+"?w=800" : fallback);
for (const brand of new Set(cars.map(c=>c[1]))) $('brand').add(new Option(brand,brand));
function renderCars(){
 const list = cars.filter(c => (! $('brand').value || c[1] === $('brand').value) && c[0].toLowerCase().includes($('search').value.trim().toLowerCase()));
 $('catalog').innerHTML = list.map(c=>`<article class="card"><img src="${photo(c)}" alt="${c[0]}" loading="lazy"><h2>${c[0]}</h2><p>${c[3]} · ${c[4]} л.с.</p><h3>${price(c[9])}</h3><button data-car="${cars.indexOf(c)}">Подробнее</button></article>`).join('');
 $('result').textContent = 'Найдено автомобилей: '+list.length+' · Цены учебные';
 document.querySelectorAll('#catalog img').forEach(img=>img.onerror=()=>{img.onerror=null;img.src=fallback;});
}
$('search').oninput=renderCars; $('brand').onchange=renderCars;
$('catalog').onclick = event => {
 const button=event.target.closest('[data-car]'); if(!button)return;
 const c=cars[Number(button.dataset.car)];
 $('carName').textContent=c[0]; $('carDescription').textContent=c[11]; $('carPrice').textContent=price(c[9])+' (учебная цена)';
 $('carImage').src=photo(c); $('carImage').alt=c[0]; $('carImage').onerror=()=>{$('carImage').onerror=null;$('carImage').src=fallback;};
 const labels=['Год дебюта','Двигатель','Мощность, л.с.','0–100 км/ч, с','Макс. скорость, км/ч','Коробка передач','Привод'];
 $('specs').innerHTML=labels.map((label,i)=>`<dt>${label}</dt><dd>${c[i+2]}</dd>`).join('');
 $('source').hidden=!c[12]; $('source').href=c[12]||'#';
 $('askCar').href='https://wa.me/996706204018?text='+encodeURIComponent('Здравствуйте! Интересует '+c[0]);
 showCar(c[0]); $('details').showModal();
};
renderCars();
document.querySelectorAll('dialog .close').forEach(button => {
    button.onclick = () => button.closest('dialog').close();
});
