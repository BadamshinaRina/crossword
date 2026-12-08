// Главное слово (по вертикали)
const secretWord = "ИНФОРМАТИКА"; 
const secretCol = 6; // Колонка, в которой будет главное слово (считаем с 0)

// Слова (только по горизонтали)
// row - строка, col - колонка начала слова
const words = [
    { word: "АРХИВ", row: 0, col: 3, clue: "Сжатый файл для экономии места.", num: 1 },                  // И (4-я буква)
    { word: "ИНТЕРНЕТ", row: 1, col: 5, clue: "Всемирная компьютерная сеть.", num: 2 },                 // Н (2-я буква)
    { word: "ФАЙЛ", row: 2, col: 6, clue: "Именованная область на диске для хранения данных.", num: 3 },  // Ф (1-я буква)
    { word: "ПРОВОДНИК", row: 3, col: 4, clue: "Программа для управления файлами и папками.", num: 4 }, // О (3-я буква)
    { word: "ПАРОЛЬ", row: 4, col: 4, clue: "Секретное слово для доступа к аккаунту.", num: 5 },        // Р (3-я буква)
    { word: "МЫШЬ", row: 5, col: 6, clue: "Устройство для управления курсором.", num: 6 },               // М (1-я буква)
    { word: "КЛАВИАТУРА", row: 6, col: 4, clue: "Устройство для ввода текста.", num: 7 },                // А (3-я буква)
    { word: "СНИППЕТ", row: 7, col: 0, clue: "Короткий фрагмент текста в результатах поиска.", num: 8 }, // Т (7-я буква)
    { word: "ПОИСКОВИК", row: 8, col: 4, clue: "Сайт для поиска информации (например, Google).", num: 9 },// И (3-я буква)
    { word: "КОМПЬЮТЕР", row: 9, col: 6, clue: "Устройство для обработки информации.", num: 10 },        // К (1-я буква)
    { word: "ПАПКА", row: 10, col: 5, clue: "Контейнер для хранения файлов.", num: 11 }                 // А (2-я буква)
];

const gridSize = { rows: 11, cols: 15 };

// Инициализация
function init() {
    renderGrid();
    renderClues();
}

// Отрисовка сетки
function renderGrid() {
    const gridEl = document.getElementById('crossword-grid');
    gridEl.innerHTML = '';
    gridEl.style.gridTemplateColumns = `repeat(${gridSize.cols}, 40px)`;

    // Создаем пустую черную сетку
    let gridLayout = Array(gridSize.rows).fill(null).map(() => Array(gridSize.cols).fill(0));
    let cellNumbers = {}; // Для хранения номеров клеток

    // Заполняем сетку единицами и расставляем номера
    words.forEach(w => {
        cellNumbers[`${w.row}-${w.col}`] = w.num;
        for (let i = 0; i < w.word.length; i++) {
            const c = w.col + i;
            if (c < gridSize.cols) {
                gridLayout[w.row][c] = 1;
            }
        }
    });

    // Рисуем клетки
    for (let r = 0; r < gridSize.rows; r++) {
        for (let c = 0; c < gridSize.cols; c++) {
            const cell = document.createElement('div');
            cell.classList.add('cell');
            cell.dataset.row = r;
            cell.dataset.col = c;

            if (gridLayout[r][c] === 0) {
                cell.classList.add('black');
            } else {
                // Если это главный столбец, добавляем класс для подсветки
                if (c === secretCol) {
                    cell.classList.add('main-column');
                }

                // Если здесь начинается слово, ставим номер
                if (cellNumbers[`${r}-${c}`]) {
                    const numSpan = document.createElement('span');
                    numSpan.className = 'number';
                    numSpan.textContent = cellNumbers[`${r}-${c}`];
                    cell.appendChild(numSpan);
                }

                const input = document.createElement('input');
                input.type = 'text';
                input.maxLength = 1;
                input.dataset.row = r;
                input.dataset.col = c;
                
                input.addEventListener('input', (e) => handleInput(e, r, c));
                input.addEventListener('keydown', (e) => handleNavigation(e, r, c));

                cell.appendChild(input);
            }
            gridEl.appendChild(cell);
        }
    }
}

// Отрисовка вопросов
function renderClues() {
    const cluesList = document.getElementById('clues-list');
    cluesList.innerHTML = '';

    words.forEach(w => {
        const li = document.createElement('li');
        li.innerHTML = `<strong>${w.num}.</strong> ${w.clue} (${w.word.length} букв)`;
        cluesList.appendChild(li);
    });
}

// Ввод буквы (переход вправо)
function handleInput(e, r, c) {
    const input = e.target;
    input.value = input.value.toUpperCase();
    
    if (input.value && c + 1 < gridSize.cols) {
        const nextInput = document.querySelector(`input[data-row="${r}"][data-col="${c + 1}"]`);
        if (nextInput) nextInput.focus();
    }
}

// Навигация стрелками и Backspace
function handleNavigation(e, r, c) {
    if (e.key === 'Backspace' && !e.target.value && c > 0) {
        const prevInput = document.querySelector(`input[data-row="${r}"][data-col="${c - 1}"]`);
        if (prevInput) prevInput.focus();
    }
    if (e.key === 'ArrowRight' && c + 1 < gridSize.cols) {
        const nextInput = document.querySelector(`input[data-row="${r}"][data-col="${c + 1}"]`);
        if (nextInput) nextInput.focus();
    }
    if (e.key === 'ArrowLeft' && c > 0) {
        const prevInput = document.querySelector(`input[data-row="${r}"][data-col="${c - 1}"]`);
        if (prevInput) prevInput.focus();
    }
}

// Проверка кроссворда
function checkCrossword() {
    let allCorrect = true;
    let filledCells = 0;

    document.querySelectorAll('.cell').forEach(cell => {
        cell.classList.remove('correct', 'wrong');
        const input = cell.querySelector('input');
        if (input && input.value) {
            filledCells++;
        }
    });

    if (filledCells === 0) {
        showMessage('Введите хотя бы одно слово!', 'error');
        return;
    }

    // Проверяем каждое слово
    words.forEach(w => {
        for (let i = 0; i < w.word.length; i++) {
            const r = w.row;
            const c = w.col + i;
            const input = document.querySelector(`input[data-row="${r}"][data-col="${c}"]`);
            
            if (input) {
                const cell = input.parentElement;
                if (input.value !== w.word[i]) {
                    allCorrect = false;
                    cell.classList.add('wrong');
                } else {
                    cell.classList.add('correct');
                }
            }
        }
    });

    if (allCorrect) {
        showMessage('Поздравляем! Все слова разгаданы верно! 🎉', 'success');
        showFinalWord();
    } else {
        showMessage('Есть ошибки. Красные клетки нужно исправить.', 'error');
    }
}

// Показ главного слова
function showFinalWord() {
    const finalBox = document.getElementById('final-word-box');
    const display = document.getElementById('final-word-display');
    
    // Собираем буквы из главного столбца
    let collectedWord = "";
    for (let r = 0; r < gridSize.rows; r++) {
        const input = document.querySelector(`input[data-row="${r}"][data-col="${secretCol}"]`);
        if (input && input.value) {
            collectedWord += input.value;
        }
    }

    display.textContent = collectedWord;
    finalBox.classList.remove('hidden');
}

// Сброс кроссворда
function resetCrossword() {
    document.querySelectorAll('.cell').forEach(cell => {
        cell.classList.remove('correct', 'wrong');
        const input = cell.querySelector('input');
        if (input) input.value = '';
    });
    document.getElementById('message').classList.add('hidden');
    document.getElementById('final-word-box').classList.add('hidden');
}

function showMessage(text, type) {
    const msg = document.getElementById('message');
    msg.textContent = text;
    msg.className = `message ${type}`;
    msg.classList.remove('hidden');
}

// Запуск
init();
