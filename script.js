let favorites = JSON.parse(localStorage.getItem('favs') || '[]');
let history = JSON.parse(localStorage.getItem('hist') || '[]');
const citations = ["Le succès n'est pas final, l'échec n'est pas fatal.", "La discipline est le pont vers le succès.", "Le focus est la clé de la maîtrise.", "L'ambition sans action est une illusion.", "Sois le maître de ton esprit.", "La simplicité est la sophistication suprême."];

// Fonction forcée pour la citation
function setRandomQuote() {
    const el = document.getElementById('quote');
    if (el) {
        el.innerText = '"' + citations[Math.floor(Math.random() * citations.length)] + '"';
    }
}

async function getSuggestions(query) {
    if(query.length < 3) { document.getElementById('suggestions').style.display = 'none'; return; }
    const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${query}&count=5`).then(r => r.json());
    const list = document.getElementById('suggestions');
    list.innerHTML = '';
    if(res.results) {
        res.results.forEach(city => {
            const li = document.createElement('li');
            li.innerText = city.name;
            li.onclick = () => { searchCity(city.name); list.style.display = 'none'; };
            list.appendChild(li);
        });
        list.style.display = 'block';
    }
}

async function searchCity(name) {
    const geo = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${name}`).then(r => r.json());
    const c = geo.results[0];
    updateWeather(c.latitude, c.longitude, c.name);
    if(!history.includes(c.name)) { history.unshift(c.name); if(history.length>5) history.pop(); localStorage.setItem('hist', JSON.stringify(history)); renderLists(); }
}

async function updateWeather(lat, lon, name) {
    const data = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`).then(r => r.json());
    document.getElementById('temp').innerText = Math.round(data.current.temperature_2m);
    document.getElementById('cityName').innerText = name;
    document.getElementById('hum').innerText = data.current.relative_humidity_2m + "%";
    document.getElementById('wind').innerText = Math.round(data.current.wind_speed_10m) + " km/h";
    document.getElementById('favStar').className = favorites.includes(name) ? "fas fa-star fav-star" : "far fa-star fav-star";
    const icons = {0:'fa-sun', 1:'fa-cloud-sun', 2:'fa-cloud', 3:'fa-cloud', 51:'fa-cloud-rain', 61:'fa-cloud-showers-heavy'};
    document.getElementById('icon').innerHTML = `<i class="fas ${icons[data.current.weather_code] || 'fa-sun'}"></i>`;
}

function toggleSection(id) { document.getElementById(id).classList.toggle('hidden'); }

function toggleFav() {
    const name = document.getElementById('cityName').innerText;
    if (favorites.includes(name)) favorites = favorites.filter(f => f !== name); else favorites.push(name);
    localStorage.setItem('favs', JSON.stringify(favorites));
    renderLists();
    document.getElementById('favStar').className = favorites.includes(name) ? "fas fa-star fav-star" : "far fa-star fav-star";
}

function renderLists() {
    document.getElementById('favList').innerHTML = favorites.map(f => `<div class="list-item" onclick="searchCity('${f}')">${f}</div>`).join('');
    document.getElementById('histList').innerHTML = history.map(h => `<div class="list-item" onclick="searchCity('${h}')">${h}</div>`).join('');
}

// Remplace ton window.onload actuel par ce bloc plus robuste
document.addEventListener('DOMContentLoaded', () => {
    setRandomQuote();
    renderLists();
    // Tentative de géolocalisation
    navigator.geolocation.getCurrentPosition(
        pos => updateWeather(pos.coords.latitude, pos.coords.longitude, "Ma Position"),
        err => console.log("Position non autorisée")
    );
});
function updateClock() {
    const now = new Date();
    document.getElementById('clock').innerText = now.getHours().toString().padStart(2, '0') + ":" + 
                                               now.getMinutes().toString().padStart(2, '0');
}
setInterval(updateClock, 1000);
updateClock();