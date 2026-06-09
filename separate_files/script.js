
        const careData = {
            dry: {
                name: 'сухая кожа',
                clean: 'Мягкая пенка или молочко без ощущения стянутости.',
                toner: 'Увлажняющий тоник без спирта.',
                serum: 'Сыворотка с гиалуроновой кислотой или пантенолом.',
                cream: 'Питательный крем для восстановления защитного барьера.'
            },
            oily: {
                name: 'жирная кожа',
                clean: 'Гель для умывания, который очищает, но не пересушивает.',
                toner: 'Лёгкий тоник для контроля жирного блеска.',
                serum: 'Лёгкая сыворотка с ниацинамидом.',
                cream: 'Некомедогенный крем-гель.'
            },
            combo: {
                name: 'комбинированная кожа',
                clean: 'Мягкий гель для Т-зоны и сухих участков.',
                toner: 'Балансирующий тоник.',
                serum: 'Увлажняющая сыворотка, можно наносить по зонам.',
                cream: 'Лёгкий крем: больше на сухие зоны, меньше на Т-зону.'
            },
            sensitive: {
                name: 'чувствительная кожа',
                clean: 'Очень мягкое очищение без отдушек.',
                toner: 'Успокаивающий тоник или термальная вода.',
                serum: 'Сыворотка с успокаивающими компонентами.',
                cream: 'Крем для восстановления и защиты кожи.'
            }
        };

        const problemAdvice = {
            acne: 'При акне лучше вводить новые средства постепенно.',
            redness: 'При покраснениях стоит выбирать успокаивающий уход.',
            shine: 'Для жирного блеска подойдут лёгкие текстуры.',
            dryness: 'При сухости важно добавить увлажнение и крем.',
            pores: 'Для пор подойдут регулярное очищение и лёгкий уход.',
            dull: 'Для тусклого тона полезны увлажнение и SPF утром.'
        };

        const stageIcons = ['🫧', '🌸', '💧', '🧴'];
        const stageNames = ['Очищение', 'Тоник', 'Сыворотка', 'Крем'];
        const stageKeys = ['clean', 'toner', 'serum', 'cream'];

        const todayKey = new Date().toISOString().slice(0, 10);
        const readableToday = new Date().toLocaleDateString('ru-RU', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });

        document.getElementById('todayBadge').textContent = readableToday;
        document.getElementById('openDate').value = todayKey;

        function saveJSON(key, value) {
            localStorage.setItem(key, JSON.stringify(value));
        }

        function loadJSON(key, fallback) {
            const saved = localStorage.getItem(key);
            return saved ? JSON.parse(saved) : fallback;
        }

        function getSelectedProblems() {
            return Array.from(document.querySelectorAll('#problemChips input:checked')).map(input => input.value);
        }

        function saveProfile() {
            const skinType = document.getElementById('skinType').value;
            const problems = getSelectedProblems();
            const profile = { skinType, problems };

            saveJSON('beauty-profile', profile);
            showProfile(profile);
            renderRecommendations();
        }

        function showProfile(profile) {
            const skinName = careData[profile.skinType].name;
            const problemText = profile.problems.length
                ? profile.problems.map(p => document.querySelector(`input[value="${p}"]`).nextElementSibling.textContent).join(', ')
                : 'проблемы не выбраны';

            document.getElementById('profileResult').textContent = `Сохранено: ${skinName}. Проблемы: ${problemText}.`;
        }

        function loadProfile() {
            const profile = loadJSON('beauty-profile', { skinType: 'combo', problems: [] });
            document.getElementById('skinType').value = profile.skinType;
            document.querySelectorAll('#problemChips input').forEach(input => {
                input.checked = profile.problems.includes(input.value);
            });
            showProfile(profile);
            renderRecommendations();
        }

        function renderRecommendations() {
            const profile = loadJSON('beauty-profile', { skinType: document.getElementById('skinType').value, problems: getSelectedProblems() });
            const care = careData[profile.skinType];
            const usedStages = loadJSON('beauty-used-stages', {});
            const container = document.getElementById('recommendations');
            container.innerHTML = '';

            stageKeys.forEach((key, index) => {
                const card = document.createElement('div');
                card.className = 'step-card';
                card.innerHTML = `
                    <div class="step-icon">${stageIcons[index]}</div>
                    <h4>${stageNames[index]}</h4>
                    <p>${care[key]}</p>
                    <label class="use-check">
                        <input type="checkbox" data-stage="${key}" ${usedStages[key] ? 'checked' : ''}>
                        Уже использую
                    </label>
                `;
                container.appendChild(card);
            });

            if (profile.problems.length > 0) {
                const advice = document.createElement('div');
                advice.className = 'step-card';
                advice.innerHTML = `
                    <div class="step-icon">💡</div>
                    <h4>Совет</h4>
                    <p>${profile.problems.map(problem => problemAdvice[problem]).join(' ')}</p>
                `;
                container.appendChild(advice);
            }

            document.querySelectorAll('[data-stage]').forEach(input => {
                input.addEventListener('change', () => {
                    const used = loadJSON('beauty-used-stages', {});
                    used[input.dataset.stage] = input.checked;
                    saveJSON('beauty-used-stages', used);
                });
            });
        }

        function renderChecklist() {
            const checks = loadJSON(`beauty-checklist-${todayKey}`, {});
            document.querySelectorAll('[data-task]').forEach(input => {
                input.checked = Boolean(checks[input.dataset.task]);
            });
            updateProgress();
        }

        function saveChecklist() {
            const checks = {};
            document.querySelectorAll('[data-task]').forEach(input => {
                checks[input.dataset.task] = input.checked;
            });
            saveJSON(`beauty-checklist-${todayKey}`, checks);
            updateProgress();
        }

        function updateProgress() {
            const tasks = Array.from(document.querySelectorAll('[data-task]'));
            const done = tasks.filter(input => input.checked).length;
            const percent = Math.round((done / tasks.length) * 100);
            document.getElementById('progressBar').style.width = percent + '%';
            document.getElementById('progressText').textContent = `Выполнено ${done} из ${tasks.length} шагов (${percent}%)`;
        }

        function addProduct() {
            const name = document.getElementById('productName').value.trim();
            const type = document.getElementById('productType').value;
            const openDate = document.getElementById('openDate').value;
            const months = Number(document.getElementById('months').value);

            if (!name || !openDate || !months) {
                alert('Заполните название, дату открытия и срок использования.');
                return;
            }

            const products = loadJSON('beauty-products', []);
            products.push({ id: Date.now(), name, type, openDate, months });
            saveJSON('beauty-products', products);

            document.getElementById('productName').value = '';
            renderProducts();
        }

        function getProductStatus(product) {
            const opened = new Date(product.openDate);
            const expire = new Date(opened);
            expire.setMonth(expire.getMonth() + product.months);

            const today = new Date();
            const daysLeft = Math.ceil((expire - today) / (1000 * 60 * 60 * 24));
            const expireText = expire.toLocaleDateString('ru-RU');

            if (daysLeft < 0) {
                return { text: `Пора заменить. Срок был до ${expireText}`, className: 'bad' };
            }
            if (daysLeft <= 14) {
                return { text: `Скоро заменить: осталось ${daysLeft} дн.`, className: 'warn' };
            }
            return { text: `Можно использовать до ${expireText}`, className: 'ok' };
        }

        function renderProducts() {
            const products = loadJSON('beauty-products', []);
            const list = document.getElementById('productList');
            list.innerHTML = '';

            if (products.length === 0) {
                list.innerHTML = '<div class="empty">В косметичке пока нет средств.</div>';
                return;
            }

            products.forEach(product => {
                const status = getProductStatus(product);
                const item = document.createElement('div');
                item.className = 'product-item';
                item.innerHTML = `
                    <div>
                        <strong>${product.name}</strong>
                        <span>${product.type}. Открыто: ${new Date(product.openDate).toLocaleDateString('ru-RU')}</span><br>
                        <span class="status ${status.className}">${status.text}</span>
                    </div>
                    <button class="btn small danger" data-delete-product="${product.id}">Удалить</button>
                `;
                list.appendChild(item);
            });

            document.querySelectorAll('[data-delete-product]').forEach(button => {
                button.addEventListener('click', () => {
                    const id = Number(button.dataset.deleteProduct);
                    const filtered = products.filter(product => product.id !== id);
                    saveJSON('beauty-products', filtered);
                    renderProducts();
                });
            });
        }

        function addNote() {
            const text = document.getElementById('noteText').value.trim();
            if (!text) {
                alert('Введите текст заметки.');
                return;
            }

            const notes = loadJSON('beauty-notes', []);
            notes.unshift({
                id: Date.now(),
                text,
                date: new Date().toLocaleString('ru-RU')
            });
            saveJSON('beauty-notes', notes);
            document.getElementById('noteText').value = '';
            renderNotes();
        }

        function renderNotes() {
            const notes = loadJSON('beauty-notes', []);
            const list = document.getElementById('notesList');
            list.innerHTML = '';

            if (notes.length === 0) {
                list.innerHTML = '<div class="empty">Заметок пока нет.</div>';
                return;
            }

            notes.forEach(note => {
                const item = document.createElement('div');
                item.className = 'note-item';
                item.innerHTML = `
                    <div>
                        <strong>${note.date}</strong>
                        <span>${note.text}</span>
                    </div>
                    <button class="btn small danger" data-delete-note="${note.id}">Удалить</button>
                `;
                list.appendChild(item);
            });

            document.querySelectorAll('[data-delete-note]').forEach(button => {
                button.addEventListener('click', () => {
                    const id = Number(button.dataset.deleteNote);
                    const filtered = notes.filter(note => note.id !== id);
                    saveJSON('beauty-notes', filtered);
                    renderNotes();
                });
            });
        }

        document.getElementById('saveProfileBtn').addEventListener('click', saveProfile);
        document.getElementById('updateCareBtn').addEventListener('click', () => {
            saveProfile();
            alert('Рекомендации обновлены.');
        });
        document.getElementById('addProductBtn').addEventListener('click', addProduct);
        document.getElementById('addNoteBtn').addEventListener('click', addNote);
        document.getElementById('clearNotesBtn').addEventListener('click', () => {
            if (confirm('Удалить все заметки?')) {
                localStorage.removeItem('beauty-notes');
                renderNotes();
            }
        });
        document.getElementById('resetChecklistBtn').addEventListener('click', () => {
            localStorage.removeItem(`beauty-checklist-${todayKey}`);
            renderChecklist();
        });
        document.querySelectorAll('[data-task]').forEach(input => {
            input.addEventListener('change', saveChecklist);
        });

        loadProfile();
        renderChecklist();
        renderProducts();
        renderNotes();
