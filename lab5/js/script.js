const SERVER_URL = 'http://localhost:3000';

class OrderForm {
    constructor(name, phone, email, kit, comment, agree) {
        this.name = name;
        this.phone = phone;
        this.email = email;
        this.kit = kit;
        this.comment = comment;
        this.agree = agree;
    }

    printInfo() {
        console.log('=== Новая заявка с сайта ПАС ===');
        console.log(`Имя: ${this.name}`);
        console.log(`Телефон: ${this.phone}`);
        console.log(`Email: ${this.email}`);
        console.log(`Выбранная аптечка: ${this.kit}`);
        console.log(`Комментарий: ${this.comment || 'Нет комментария'}`);
        console.log(`Согласие на обработку данных: ${this.agree ? 'Да' : 'Нет'}`);
        console.log('=================================');
    }
}

// ==========================================
// 1. Валидация и отправка формы (contacts.html)
// ==========================================
const form = document.getElementById('order-form');

if (form) {
    const nameInput = document.getElementById('name');
    const phoneInput = document.getElementById('phone');
    const emailInput = document.getElementById('email');
    const kitInput = document.getElementById('kit');
    const commentInput = document.getElementById('comment');
    const agreeInput = document.getElementById('agree');

    const nameError = document.getElementById('name-error');
    const phoneError = document.getElementById('phone-error');
    const emailError = document.getElementById('email-error');
    const agreeError = document.getElementById('agree-error');
    const formStatus = document.getElementById('form-status');

    // Проверка имени
    function validateName() {
        const value = nameInput.value.trim();
        if (value === '') {
            nameError.textContent = 'Введите ваше имя';
            nameInput.classList.add('form__input_error');
            nameInput.classList.remove('form__input_valid');
            return false;
        } else if (value.length < 2) {
            nameError.textContent = 'Имя должно содержать минимум 2 символа';
            nameInput.classList.add('form__input_error');
            nameInput.classList.remove('form__input_valid');
            return false;
        } else {
            nameError.textContent = '';
            nameInput.classList.remove('form__input_error');
            nameInput.classList.add('form__input_valid');
            return true;
        }
    }

    // Проверка телефона
    function validatePhone() {
        const value = phoneInput.value.trim();
        // Оставляем только цифры для проверки длины
        const digits = value.replace(/\D/g, '');
        if (value === '') {
            phoneError.textContent = 'Введите номер телефона';
            phoneInput.classList.add('form__input_error');
            phoneInput.classList.remove('form__input_valid');
            return false;
        } else if (digits.length < 10 || digits.length > 12) {
            phoneError.textContent = 'Номер должен содержать от 10 до 12 цифр';
            phoneInput.classList.add('form__input_error');
            phoneInput.classList.remove('form__input_valid');
            return false;
        } else {
            phoneError.textContent = '';
            phoneInput.classList.remove('form__input_error');
            phoneInput.classList.add('form__input_valid');
            return true;
        }
    }

    // Проверка email
    function validateEmail() {
        const value = emailInput.value.trim();
        if (value === '') {
            emailError.textContent = 'Введите email';
            emailInput.classList.add('form__input_error');
            emailInput.classList.remove('form__input_valid');
            return false;
        } else if (!value.includes('@') || !value.includes('.')) {
            emailError.textContent = 'Введите корректный email (например, test@mail.ru)';
            emailInput.classList.add('form__input_error');
            emailInput.classList.remove('form__input_valid');
            return false;
        } else {
            emailError.textContent = '';
            emailInput.classList.remove('form__input_error');
            emailInput.classList.add('form__input_valid');
            return true;
        }
    }

    // Проверка чекбокса
    function validateAgree() {
        if (!agreeInput.checked) {
            agreeError.textContent = 'Необходимо согласие на обработку данных';
            return false;
        } else {
            agreeError.textContent = '';
            return true;
        }
    }

    // Динамическая проверка в процессе ввода
    nameInput.addEventListener('input', validateName);
    phoneInput.addEventListener('input', validatePhone);
    emailInput.addEventListener('input', validateEmail);
    agreeInput.addEventListener('change', validateAgree);

    // Обработка отправки формы
    form.addEventListener('submit', async function (event) {
        event.preventDefault();

        const isNameValid = validateName();
        const isPhoneValid = validatePhone();
        const isEmailValid = validateEmail();
        const isAgreeValid = validateAgree();

        if (!isNameValid || !isPhoneValid || !isEmailValid || !isAgreeValid) {
            formStatus.textContent = 'Пожалуйста, исправьте ошибки в форме.';
            formStatus.className = 'form__status form__status_error';
            return;
        }

        const order = new OrderForm(
            nameInput.value.trim(),
            phoneInput.value.trim(),
            emailInput.value.trim(),
            kitInput.value,
            commentInput.value.trim(),
            agreeInput.checked
        );

        order.printInfo();

        // Отправка POST-запроса на сервер
        try {
            formStatus.textContent = 'Отправка данных...';
            formStatus.className = 'form__status';

            const response = await fetch(`${SERVER_URL}/api/order`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json; charset=UTF-8'
                },
                body: JSON.stringify(order)
            });

            if (!response.ok) {
                throw new Error('Ошибка сервера: ' + response.status);
            }

            formStatus.textContent = 'Заявка успешно отправлена на сервер!';
            formStatus.className = 'form__status form__status_success';
            form.reset();

            // Убираем зелёную подсветку после очистки формы
            nameInput.classList.remove('form__input_valid');
            phoneInput.classList.remove('form__input_valid');
            emailInput.classList.remove('form__input_valid');
        } catch (error) {
            console.error('Ошибка при отправке формы:', error);
            formStatus.textContent = 'Не удалось отправить заявку. Проверьте, запущен ли сервер.';
            formStatus.className = 'form__status form__status_error';
        }
    });
}

// ==========================================
// 2. Асинхронная загрузка таблицы (catalog.html)
// ==========================================
const tableBody = document.getElementById('kits-table-body');
const tableStatus = document.getElementById('table-status');

if (tableBody) {
    async function loadKits() {
        try {
            const response = await fetch(`${SERVER_URL}/api/kits`);

            if (!response.ok) {
                throw new Error('Ошибка HTTP: ' + response.status);
            }

            const kits = await response.json();

            // Очищаем таблицу перед заполнением
            tableBody.innerHTML = '';

            kits.forEach(function (item) {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td class="table__cell table__cell_left">${item.name}</td>
                    <td class="table__cell table__cell_center">${item.count}</td>
                    <td class="table__cell table__cell_center">${item.weight}</td>
                    <td class="table__cell table__cell_right">${item.price}</td>
                `;
                tableBody.appendChild(tr);
            });

            const now = new Date().toLocaleTimeString();
            tableStatus.textContent = `Данные загружены с сервера (обновлено в ${now})`;
        } catch (error) {
            console.error('Ошибка загрузки данных таблицы:', error);
            tableStatus.textContent = 'Ошибка при загрузке данных. Убедитесь, что mock-json-server запущен.';
            tableBody.innerHTML = `
                <tr>
                    <td colspan="4" class="table__cell table__cell_center">Не удалось загрузить данные</td>
                </tr>
            `;
        }
    }

    // Первая загрузка при открытии страницы
    loadKits();

    // Периодическое обновление раз в 5 минут (300 000 мс)
    setInterval(loadKits, 5 * 60 * 1000);
}
