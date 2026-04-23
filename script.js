// ---------- ХРАНИЛИЩЕ ДАННЫХ ----------
let cars = [];
let favorites = [];
let currentUserId = "user1";
let nextCarId = 100;

const app = document.getElementById('app');
const favCountSpan = document.getElementById('favCount');

let currentPage = 'home';
let currentCarId = null;

// ---------- ИНИЦИАЛИЗАЦИЯ ----------
function initDemoData() {
    if (localStorage.getItem('auto_cars')) {
        cars = JSON.parse(localStorage.getItem('auto_cars'));
        nextCarId = Math.max(...cars.map(c => c.id), 0) + 1;
    } else {
        const placeholder = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'%3E%3Crect width='600' height='400' fill='%23cccccc'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23909090'%3EФото авто%3C/text%3E%3C/svg%3E";
        cars = [
            { id: 1, brand: 'Toyota', model: 'Camry', year: 2021, mileage: 35000, price: 2100000, engine: 'бензин', transmission: 'автомат', drive: 'передний', color: 'серебристый', description: 'Отличное состояние, сервис у дилера.', photos: [placeholder], views: 45, createdAt: '2025-03-01' },
            { id: 2, brand: 'BMW', model: 'X5', year: 2019, mileage: 78000, price: 3800000, engine: 'дизель', transmission: 'автомат', drive: 'полный', color: 'черный', description: 'Люк, кожа, подогрев всего.', photos: [placeholder], views: 120, createdAt: '2025-03-10' },
            { id: 3, brand: 'Hyundai', model: 'Creta', year: 2022, mileage: 15000, price: 1750000, engine: 'бензин', transmission: 'автомат', drive: 'передний', color: 'белый', description: 'Гарантия, комплектация Travel.', photos: [placeholder], views: 33, createdAt: '2025-03-15' }
        ];
        nextCarId = 4;
        localStorage.setItem('auto_cars', JSON.stringify(cars));
    }
    const storedFav = localStorage.getItem(`favorites_${currentUserId}`);
    favorites = storedFav ? JSON.parse(storedFav) : [];
    updateFavCounter();
}

function saveCars() { localStorage.setItem('auto_cars', JSON.stringify(cars)); }
function saveFavorites() { localStorage.setItem(`favorites_${currentUserId}`, JSON.stringify(favorites)); }
function updateFavCounter() { favCountSpan.innerText = favorites.length; }

function addCar(carData) {
    const newId = nextCarId++;
    const newCar = {
        id: newId,
        ...carData,
        photos: carData.photos || ["data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'%3E%3Crect width='600' height='400' fill='%23cccccc'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23909090'%3EНовое авто%3C/text%3E%3C/svg%3E"],
        views: 0,
        createdAt: new Date().toISOString().slice(0,10)
    };
    cars.unshift(newCar);
    saveCars();
    return newId;
}

function updateCar(carId, newData) {
    const index = cars.findIndex(c => c.id == carId);
    if (index !== -1) {
        cars[index] = { ...cars[index], ...newData };
        saveCars();
    }
}

function deleteCar(carId) {
    cars = cars.filter(c => c.id != carId);
    saveCars();
    favorites = favorites.filter(id => id != carId);
    saveFavorites();
    updateFavCounter();
    renderCurrentPage(); // обновить текущую страницу
}

function toggleFavorite(carId) {
    const idx = favorites.indexOf(carId);
    if (idx === -1) favorites.push(carId);
    else favorites.splice(idx, 1);
    saveFavorites();
    updateFavCounter();
    renderCurrentPage();
}

function isFavorite(carId) {
    return favorites.includes(carId);
}

// ---------- НАВИГАЦИЯ ----------
function navigateTo(page, param = null) {
    currentPage = page;
    if (page === 'carDetail') currentCarId = param;
    renderCurrentPage();
    window.scrollTo(0,0);
}

function renderCurrentPage() {
    if (currentPage === 'home') renderHome();
    else if (currentPage === 'catalog') renderCatalog();
    else if (currentPage === 'carDetail') renderCarDetail(currentCarId);
    else if (currentPage === 'addCar') renderAddCarForm();
    else if (currentPage === 'editCar') renderEditCarForm(currentCarId);
    else if (currentPage === 'favorites') renderFavorites();
    else if (currentPage === 'profile') renderProfile();
}

// ---------- КОМПОНЕНТ КАРТОЧКИ ----------
function renderCarCard(car) {
    const favIcon = isFavorite(car.id) ? '❤️' : '🤍';
    const mainPhoto = car.photos && car.photos[0] ? car.photos[0] : "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'%3E%3Crect width='600' height='400' fill='%23cccccc'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23909090'%3EНет фото%3C/text%3E%3C/svg%3E";
    return `
        <div class="card" data-car-id="${car.id}">
            <img src="${mainPhoto}" class="card-img" alt="${car.brand} ${car.model}" loading="lazy">
            <div class="card-body">
                <div style="display: flex; justify-content: space-between; align-items: start;">
                    <div class="price">${car.price.toLocaleString()} ₽</div>
                    <span class="fav-icon" data-car-id="${car.id}">${favIcon}</span>
                </div>
                <div class="car-title">${car.brand} ${car.model}, ${car.year}</div>
                <div class="mileage">${car.mileage.toLocaleString()} км</div>
                <div class="views">👁️ ${car.views}</div>
            </div>
        </div>
    `;
}

// Глобальный обработчик кликов (делегирование)
app.addEventListener('click', (e) => {
    let target = e.target;
    // Карточка авто (клик по ней, но не по иконке избранного)
    const card = target.closest('[data-car-id]');
    if (card && !target.closest('.fav-icon')) {
        const carId = parseInt(card.dataset.carId);
        navigateTo('carDetail', carId);
        return;
    }
    // Иконка избранного внутри карточки
    const favIcon = target.closest('.fav-icon');
    if (favIcon) {
        e.stopPropagation();
        const carId = parseInt(favIcon.dataset.carId);
        toggleFavorite(carId);
    }
});

// ---------- ГЛАВНАЯ ----------
function renderHome() {
    const recent = [...cars].sort((a,b)=> new Date(b.createdAt) - new Date(a.createdAt)).slice(0,6);
    app.innerHTML = `
        <div style="background: linear-gradient(to right, #eff6ff, #f9fafb); border-radius: 1rem; padding: 2rem; margin-bottom: 2rem; text-align: center;">
            <h1 style="font-size: 1.875rem; font-weight: bold; margin-bottom: 0.75rem;">Найдите свой автомобиль с пробегом</h1>
            <p style="color: #4b5563; margin-bottom: 1.5rem;">Более ${cars.length} объявлений от частников и дилеров</p>
            <div style="display: flex; gap: 0.75rem; justify-content: center;">
                <button id="catalogHomeBtn" style="background-color: #2563eb; color: white; padding: 0.5rem 1.5rem; border-radius: 9999px; border: none; cursor: pointer;">Перейти в каталог</button>
                <button id="addHomeBtn" style="background-color: #10b981; color: white; padding: 0.5rem 1.5rem; border-radius: 9999px; border: none; cursor: pointer;">Продать авто</button>
            </div>
        </div>
        <h2 style="font-size: 1.5rem; font-weight: bold; margin-bottom: 1rem;">🔥 Свежие объявления</h2>
        <div class="grid">
            ${recent.map(c => renderCarCard(c)).join('')}
        </div>
        ${recent.length === 0 ? '<p class="text-center" style="color: #6b7280;">Пока нет объявлений. Добавьте первое!</p>' : ''}
    `;
    document.getElementById('catalogHomeBtn')?.addEventListener('click', () => navigateTo('catalog'));
    document.getElementById('addHomeBtn')?.addEventListener('click', () => navigateTo('addCar'));
}

// ---------- КАТАЛОГ ----------
function renderCatalog() {
    const brands = [...new Set(cars.map(c => c.brand))];
    app.innerHTML = `
        <div class="catalog-layout">
            <div class="filter-sidebar">
                <h3 style="font-weight: bold; margin-bottom: 0.75rem;">Фильтры</h3>
                <input type="text" id="filterSearch" placeholder="Марка или модель" class="filter-input">
                <div class="filter-row">
                    <input type="number" id="filterPriceFrom" placeholder="Цена от">
                    <input type="number" id="filterPriceTo" placeholder="Цена до">
                </div>
                <div class="filter-row">
                    <input type="number" id="filterYearFrom" placeholder="Год от">
                    <input type="number" id="filterYearTo" placeholder="Год до">
                </div>
                <select id="filterBrand" class="filter-select">
                    <option value="">Все марки</option>
                    ${brands.map(b => `<option value="${b}">${b}</option>`).join('')}
                </select>
                <button id="applyFiltersBtn" class="filter-btn">Применить</button>
                <button id="resetFiltersBtn" class="reset-btn">Сбросить</button>
            </div>
            <div class="catalog-content">
                <div class="result-header">
                    <span id="resultCount">Найдено: ${cars.length}</span>
                    <select id="sortSelect">
                        <option value="date">Сначала новые</option>
                        <option value="price_asc">Цена по возрастанию</option>
                        <option value="price_desc">Цена по убыванию</option>
                    </select>
                </div>
                <div id="catalogList" class="grid"></div>
            </div>
        </div>
    `;
    const applyFilters = () => {
        const search = document.getElementById('filterSearch')?.value.toLowerCase() || '';
        const priceFrom = parseInt(document.getElementById('filterPriceFrom')?.value) || 0;
        const priceTo = parseInt(document.getElementById('filterPriceTo')?.value) || Infinity;
        const yearFrom = parseInt(document.getElementById('filterYearFrom')?.value) || 0;
        const yearTo = parseInt(document.getElementById('filterYearTo')?.value) || Infinity;
        const brand = document.getElementById('filterBrand')?.value || '';
        const sort = document.getElementById('sortSelect')?.value || 'date';
        let filtered = cars.filter(car => {
            if (search && !`${car.brand} ${car.model}`.toLowerCase().includes(search)) return false;
            if (priceFrom && car.price < priceFrom) return false;
            if (priceTo !== Infinity && car.price > priceTo) return false;
            if (yearFrom && car.year < yearFrom) return false;
            if (yearTo !== Infinity && car.year > yearTo) return false;
            if (brand && car.brand !== brand) return false;
            return true;
        });
        if (sort === 'date') filtered.sort((a,b)=> new Date(b.createdAt) - new Date(a.createdAt));
        else if (sort === 'price_asc') filtered.sort((a,b)=> a.price - b.price);
        else if (sort === 'price_desc') filtered.sort((a,b)=> b.price - a.price);
        const resultSpan = document.getElementById('resultCount');
        if (resultSpan) resultSpan.innerText = `Найдено: ${filtered.length}`;
        const listDiv = document.getElementById('catalogList');
        if (listDiv) {
            if (filtered.length === 0) listDiv.innerHTML = '<p style="text-align: center;">Ничего не найдено</p>';
            else listDiv.innerHTML = filtered.map(c => renderCarCard(c)).join('');
        }
    };
    const resetFilters = () => {
        const searchInput = document.getElementById('filterSearch');
        if (searchInput) searchInput.value = '';
        const priceFromInput = document.getElementById('filterPriceFrom');
        if (priceFromInput) priceFromInput.value = '';
        const priceToInput = document.getElementById('filterPriceTo');
        if (priceToInput) priceToInput.value = '';
        const yearFromInput = document.getElementById('filterYearFrom');
        if (yearFromInput) yearFromInput.value = '';
        const yearToInput = document.getElementById('filterYearTo');
        if (yearToInput) yearToInput.value = '';
        const brandSelect = document.getElementById('filterBrand');
        if (brandSelect) brandSelect.value = '';
        applyFilters();
    };
    document.getElementById('applyFiltersBtn')?.addEventListener('click', applyFilters);
    document.getElementById('resetFiltersBtn')?.addEventListener('click', resetFilters);
    document.getElementById('sortSelect')?.addEventListener('change', applyFilters);
    applyFilters();
}

// ---------- ДЕТАЛЬНАЯ СТРАНИЦА ----------
function renderCarDetail(carId) {
    const car = cars.find(c => c.id == carId);
    if (!car) { app.innerHTML = '<p>Автомобиль не найден</p>'; return; }
    car.views++;
    saveCars();
    const isFav = isFavorite(car.id);
    const mainPhoto = car.photos[0] || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'%3E%3Crect width='600' height='400' fill='%23cccccc'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23909090'%3EНет фото%3C/text%3E%3C/svg%3E";
    app.innerHTML = `
        <div class="detail-container">
            <div class="detail-flex">
                <div class="detail-image">
                    <img id="detailMainImage" src="${mainPhoto}" alt="${car.brand}">
                    <div id="thumbnails" class="thumbnails"></div>
                </div>
                <div class="detail-info">
                    <h1 style="font-size: 1.875rem; font-weight: bold;">${car.brand} ${car.model} (${car.year})</h1>
                    <div class="detail-price">${car.price.toLocaleString()} ₽</div>
                    <div class="specs">
                        <div>📊 Пробег: ${car.mileage.toLocaleString()} км</div>
                        <div>⛽ Двигатель: ${car.engine}</div>
                        <div>⚙️ КПП: ${car.transmission}</div>
                        <div>🚗 Привод: ${car.drive}</div>
                        <div>🎨 Цвет: ${car.color}</div>
                        <div>👁️ Просмотров: ${car.views}</div>
                    </div>
                    <div class="description"><strong>Описание</strong><br>${car.description || 'Без описания'}</div>
                    <div class="action-buttons">
                        <button id="showPhoneBtn" class="btn btn-green-bg">📞 Показать телефон</button>
                        <button id="detailFavoriteBtn" class="btn">${isFav ? '❤️ В избранном' : '🤍 В избранное'}</button>
                        <button id="editCarBtn" class="btn">✏️ Ред.</button>
                        <button id="deleteCarBtn" class="btn btn-red-text">🗑️ Удалить</button>
                    </div>
                </div>
            </div>
        </div>
        <div style="margin-top: 2rem;"><h2 style="font-size: 1.25rem; font-weight: bold;">Похожие объявления</h2><div id="similarCars" class="grid" style="margin-top: 1rem;"></div></div>
    `;
    const thumbContainer = document.getElementById('thumbnails');
    if (thumbContainer) {
        car.photos.forEach(photo => {
            const img = document.createElement('img');
            img.src = photo;
            img.className = 'thumb';
            img.addEventListener('click', () => {
                const mainImg = document.getElementById('detailMainImage');
                if (mainImg) mainImg.src = photo;
            });
            thumbContainer.appendChild(img);
        });
    }
    const similar = cars.filter(c => c.id !== car.id && c.brand === car.brand).slice(0,3);
    const similarContainer = document.getElementById('similarCars');
    if (similarContainer) similarContainer.innerHTML = similar.map(c => renderCarCard(c)).join('');
    
    document.getElementById('showPhoneBtn')?.addEventListener('click', () => alert('Телефон продавца: +7 900 123-45-67 (демо)'));
    document.getElementById('detailFavoriteBtn')?.addEventListener('click', () => toggleFavorite(car.id));
    document.getElementById('editCarBtn')?.addEventListener('click', () => navigateTo('editCar', car.id));
    document.getElementById('deleteCarBtn')?.addEventListener('click', () => { if(confirm('Удалить объявление?')) deleteCar(car.id); navigateTo('catalog'); });
}

// ---------- ФОРМЫ ДОБАВЛЕНИЯ/РЕДАКТИРОВАНИЯ ----------
function renderAddCarForm() { renderCarForm(null); }
function renderEditCarForm(carId) {
    const car = cars.find(c => c.id == carId);
    if (!car) { navigateTo('catalog'); return; }
    renderCarForm(car);
}
function renderCarForm(existingCar) {
    const isEdit = !!existingCar;
    app.innerHTML = `
        <div class="form-container">
            <h1 style="font-size: 1.5rem; font-weight: bold; margin-bottom: 1rem;">${isEdit ? 'Редактировать объявление' : 'Добавить автомобиль'}</h1>
            <form id="carForm">
                <div class="form-grid">
                    <input name="brand" placeholder="Марка" required value="${existingCar ? existingCar.brand : ''}" class="form-field">
                    <input name="model" placeholder="Модель" required value="${existingCar ? existingCar.model : ''}" class="form-field">
                    <input name="year" type="number" placeholder="Год" required value="${existingCar ? existingCar.year : ''}" class="form-field">
                    <input name="mileage" type="number" placeholder="Пробег (км)" required value="${existingCar ? existingCar.mileage : ''}" class="form-field">
                    <input name="price" type="number" placeholder="Цена (₽)" required value="${existingCar ? existingCar.price : ''}" class="form-field">
                    <select name="engine" class="form-field">
                        <option value="бензин" ${existingCar?.engine === 'бензин' ? 'selected' : ''}>Бензин</option>
                        <option value="дизель" ${existingCar?.engine === 'дизель' ? 'selected' : ''}>Дизель</option>
                        <option value="электро" ${existingCar?.engine === 'электро' ? 'selected' : ''}>Электро</option>
                        <option value="гибрид" ${existingCar?.engine === 'гибрид' ? 'selected' : ''}>Гибрид</option>
                    </select>
                    <select name="transmission" class="form-field">
                        <option value="механика" ${existingCar?.transmission === 'механика' ? 'selected' : ''}>Механика</option>
                        <option value="автомат" ${existingCar?.transmission === 'автомат' ? 'selected' : ''}>Автомат</option>
                        <option value="робот" ${existingCar?.transmission === 'робот' ? 'selected' : ''}>Робот</option>
                        <option value="вариатор" ${existingCar?.transmission === 'вариатор' ? 'selected' : ''}>Вариатор</option>
                    </select>
                    <select name="drive" class="form-field">
                        <option value="передний" ${existingCar?.drive === 'передний' ? 'selected' : ''}>Передний</option>
                        <option value="задний" ${existingCar?.drive === 'задний' ? 'selected' : ''}>Задний</option>
                        <option value="полный" ${existingCar?.drive === 'полный' ? 'selected' : ''}>Полный</option>
                    </select>
                    <input name="color" placeholder="Цвет" value="${existingCar ? existingCar.color : ''}" class="form-field">
                </div>
                <textarea name="description" placeholder="Описание" rows="3" class="form-field" style="width:100%; margin-top:0.5rem;">${existingCar ? existingCar.description : ''}</textarea>
                <div style="margin: 0.75rem 0;">
                    <label>Фотографии (URL через запятую или загрузите файлы)</label>
                    <input type="text" name="photosUrls" placeholder="https://пример.ру/фото1.jpg" class="form-field" style="margin-top:0.25rem;">
                    <input type="file" id="photoFiles" accept="image/*" multiple class="form-field" style="margin-top:0.5rem;">
                    <small>Первое фото будет главным. Файлы преобразуются в base64.</small>
                </div>
                <button type="submit" class="submit-btn">${isEdit ? 'Сохранить' : 'Опубликовать'}</button>
            </form>
        </div>
    `;
    document.getElementById('carForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const form = e.target;
        const brand = form.brand.value.trim();
        const model = form.model.value.trim();
        const year = parseInt(form.year.value);
        const mileage = parseInt(form.mileage.value);
        const price = parseInt(form.price.value);
        const engine = form.engine.value;
        const transmission = form.transmission.value;
        const drive = form.drive.value;
        const color = form.color.value.trim();
        const description = form.description.value.trim();
        let photos = [];
        const urls = form.photosUrls.value.trim();
        if (urls) photos = urls.split(',').map(s=>s.trim()).filter(s=>s);
        const fileInput = document.getElementById('photoFiles');
        if (fileInput && fileInput.files.length) {
            for (let file of fileInput.files) {
                const base64 = await fileToBase64(file);
                photos.push(base64);
            }
        }
        if (photos.length === 0) photos.push("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='400' viewBox='0 0 600 400'%3E%3Crect width='600' height='400' fill='%23cccccc'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' fill='%23909090'%3EНовое авто%3C/text%3E%3C/svg%3E");
        const carData = { brand, model, year, mileage, price, engine, transmission, drive, color, description, photos };
        if (isEdit) {
            updateCar(existingCar.id, carData);
            navigateTo('carDetail', existingCar.id);
        } else {
            const newId = addCar(carData);
            navigateTo('carDetail', newId);
        }
    });
}

function fileToBase64(file) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
    });
}

// ---------- ИЗБРАННОЕ ----------
function renderFavorites() {
    const favCars = cars.filter(c => favorites.includes(c.id));
    app.innerHTML = `
        <h1 style="font-size: 1.5rem; font-weight: bold; margin-bottom: 1rem;">Избранное (${favCars.length})</h1>
        <div class="grid">
            ${favCars.map(c => renderCarCard(c)).join('')}
        </div>
        ${favCars.length === 0 ? '<p style="color: #6b7280;">Нет избранных автомобилей</p>' : ''}
    `;
}

// ---------- ПРОФИЛЬ ----------
function renderProfile() {
    app.innerHTML = `
        <h1 style="font-size: 1.5rem; font-weight: bold; margin-bottom: 1rem;">Личный кабинет</h1>
        <p style="margin-bottom: 1rem;">Добро пожаловать, пользователь! Здесь вы можете управлять своими объявлениями.</p>
        <h2 style="font-size: 1.25rem; font-weight: bold; margin-bottom: 0.5rem;">Мои объявления (${cars.length})</h2>
        <div id="profileCarsList" style="display: flex; flex-direction: column; gap: 0.5rem;"></div>
        ${cars.length === 0 ? '<p>У вас пока нет объявлений. <button id="addProfileBtn" style="color:#2563eb; background: none; border: none; cursor: pointer;">Добавить</button></p>' : ''}
    `;
    const container = document.getElementById('profileCarsList');
    if (container) {
        container.innerHTML = cars.map(car => `
            <div style="background: white; border-radius: 0.5rem; padding: 0.75rem; display: flex; justify-content: space-between; align-items: center; box-shadow: 0 1px 3px rgba(0,0,0,0.1);">
                <div>
                    <strong>${car.brand} ${car.model}</strong><br>
                    ${car.price.toLocaleString()} ₽, ${car.year} г.
                </div>
                <div>
                    <button class="editProfileCar" data-id="${car.id}" style="margin-right: 0.5rem; background: none; border: none; cursor: pointer;">✏️</button>
                    <button class="deleteProfileCar" data-id="${car.id}" style="background: none; border: none; cursor: pointer; color: #dc2626;">🗑️</button>
                </div>
            </div>
        `).join('');
        document.querySelectorAll('.editProfileCar').forEach(btn => {
            btn.addEventListener('click', () => navigateTo('editCar', parseInt(btn.dataset.id)));
        });
        document.querySelectorAll('.deleteProfileCar').forEach(btn => {
            btn.addEventListener('click', () => {
                if(confirm('Удалить объявление?')) {
                    deleteCar(parseInt(btn.dataset.id));
                    renderProfile(); // обновить профиль после удаления
                }
            });
        });
    }
    const addBtn = document.getElementById('addProfileBtn');
    if (addBtn) addBtn.addEventListener('click', () => navigateTo('addCar'));
}

// ---------- НАВИГАЦИОННЫЕ КНОПКИ (ШАПКА) ----------
function bindHeaderButtons() {
    const logoLink = document.getElementById('logoLink');
    const catalogBtn = document.getElementById('catalogBtn');
    const addCarBtn = document.getElementById('addCarBtn');
    const favoritesBtn = document.getElementById('favoritesBtn');
    const profileBtn = document.getElementById('profileBtn');
    if (logoLink) logoLink.addEventListener('click', (e) => { e.preventDefault(); navigateTo('home'); });
    if (catalogBtn) catalogBtn.addEventListener('click', () => navigateTo('catalog'));
    if (addCarBtn) addCarBtn.addEventListener('click', () => navigateTo('addCar'));
    if (favoritesBtn) favoritesBtn.addEventListener('click', () => navigateTo('favorites'));
    if (profileBtn) profileBtn.addEventListener('click', () => navigateTo('profile'));
}

// ---------- ЗАПУСК ----------
initDemoData();
bindHeaderButtons();
navigateTo('home');