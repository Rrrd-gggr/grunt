/**
 * script.js — Логика подбора грунта, интерактив, форма, localStorage
 */

(function () {
  'use strict';

  // ===== Данные растений =====
  const PLANTS = {
    fir: {
      name: 'Ёлка / Туя',
      target: { peat: 40, sand: 30, humus: 20, perlite: 10 }
    },
    microgreens: {
      name: 'Микрозелень',
      target: { peat: 40, humus: 30, perlite: 30 }
    },
    orchid: {
      name: 'Орхидея',
      target: { bark: 70, peat: 20, perlite: 10 }
    },
    succulent: {
      name: 'Суккулент',
      target: { sand: 50, perlite: 30, clay: 20 }
    },
    seedling: {
      name: 'Рассада',
      target: { peat: 50, humus: 30, perlite: 20 }
    },
    houseplant: {
      name: 'Комнатное растение',
      target: { peat: 40, humus: 30, sand: 20, perlite: 10 }
    }
  };

  const COMPONENTS = {
    peat: 'Торф',
    sand: 'Песок',
    humus: 'Перегной',
    perlite: 'Перлит',
    clay: 'Глина',
    bark: 'Кора'
  };

  // ===== Состояние =====
  let selectedPlant = null;
  let pickAnswers = {};
  let soilComposition = {};

  // ===== Утилиты =====
  function scrollToSection(id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  // Сделать глобальной для onclick
  window.scrollToSection = scrollToSection;

  // ===== Мини-подбор =====
  function initPick() {
    // Шаг 1: выбор растения
    const plantButtons = document.querySelectorAll('[data-plant]');
    plantButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectPlant(btn);
      });
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectPlant(btn);
        }
      });
    });

    // Шаги 2-4: вопросы
    const answerButtons = document.querySelectorAll('[data-answer]');
    answerButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        handleAnswer(btn);
      });
      btn.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleAnswer(btn);
        }
      });
    });
  }

  function selectPlant(btn) {
    // Снять выделение со всех
    document.querySelectorAll('[data-plant]').forEach(function (b) {
      b.setAttribute('aria-checked', 'false');
    });
    btn.setAttribute('aria-checked', 'true');

    selectedPlant = btn.dataset.plant;
    pickAnswers = { plant: selectedPlant };

    // Показать шаг 2
    showStep('pick-step-2');
  }

  function handleAnswer(btn) {
    var step = btn.closest('.pick__step');
    var stepId = step.id;

    // Снять выделение
    step.querySelectorAll('.pick__option').forEach(function (b) {
      b.setAttribute('aria-checked', 'false');
    });
    btn.setAttribute('aria-checked', 'true');

    pickAnswers[btn.dataset.answer] = btn.dataset.value;

    // Переход к следующему шагу
    if (stepId === 'pick-step-2') {
      showStep('pick-step-3');
    } else if (stepId === 'pick-step-3') {
      showStep('pick-step-4');
    } else if (stepId === 'pick-step-4') {
      showResult();
    }
  }

  function showStep(stepId) {
    var step = document.getElementById(stepId);
    if (step) {
      step.classList.remove('pick__step--hidden');
      // Прокрутка к шагу
      setTimeout(function () {
        step.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  }

  function showResult() {
    if (!selectedPlant) return;

    var plant = PLANTS[selectedPlant];
    var resultEl = document.getElementById('pick-result');
    var compositionEl = document.getElementById('pick-composition');

    // Очистить
    compositionEl.innerHTML = '';

    // Показать состав
    var target = plant.target;
    Object.keys(target).forEach(function (key) {
      var item = document.createElement('span');
      item.className = 'composition-item';
      item.textContent = COMPONENTS[key] + ' ' + target[key] + '%';
      compositionEl.appendChild(item);
    });

    resultEl.classList.remove('pick__result--hidden');

    setTimeout(function () {
      resultEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  }

  function resetPick() {
    selectedPlant = null;
    pickAnswers = {};

    // Скрыть все шаги кроме первого
    document.getElementById('pick-step-2').classList.add('pick__step--hidden');
    document.getElementById('pick-step-3').classList.add('pick__step--hidden');
    document.getElementById('pick-step-4').classList.add('pick__step--hidden');
    document.getElementById('pick-result').classList.add('pick__result--hidden');

    // Снять выделение
    document.querySelectorAll('.pick__option').forEach(function (b) {
      b.setAttribute('aria-checked', 'false');
    });

    scrollToSection('pick-section');
  }

  window.resetPick = resetPick;

  function fillFormFromPick() {
    if (!selectedPlant) return;

    var plant = PLANTS[selectedPlant];
    var target = plant.target;

    // Заполнить поля формы
    document.getElementById('field-plant').value = plant.name;

    var mixText = Object.keys(target).map(function (key) {
      return COMPONENTS[key] + ' — ' + target[key] + '%';
    }).join('\n');

    document.getElementById('field-mix').value = mixText;

    // Прокрутка к форме
    scrollToSection('form-section');
  }

  window.fillFormFromPick = fillFormFromPick;

  // ===== Интерактив «Собери грунт» =====
  function initSoilGame() {
    var buttons = document.querySelectorAll('.soil-btn');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        addComponent(btn.dataset.component);
      });
    });
  }

  function addComponent(component) {
    var total = getTotalPercent();

    if (total >= 100) {
      return; // Блокируем добавление
    }

    if (!soilComposition[component]) {
      soilComposition[component] = 0;
    }

    soilComposition[component] += 10;
    updateSoilUI();
  }

  function getTotalPercent() {
    var total = 0;
    Object.keys(soilComposition).forEach(function (key) {
      total += soilComposition[key];
    });
    return total;
  }

  function updateSoilUI() {
    var total = getTotalPercent();

    // Обновить горшок
    var fill = document.getElementById('pot-fill');
    fill.style.height = total + '%';

    // Обновить слои в горшке
    var layersEl = document.getElementById('pot-layers');
    layersEl.innerHTML = '';

    var colors = {
      peat: '#5c3d2e',
      sand: '#e8d5a3',
      humus: '#3e2723',
      perlite: '#e0e0e0',
      clay: '#a0522d',
      bark: '#6d4c41'
    };

    Object.keys(soilComposition).forEach(function (key) {
      if (soilComposition[key] > 0) {
        var layer = document.createElement('div');
        layer.style.height = soilComposition[key] + '%';
        layer.style.background = colors[key] || '#999';
        layer.style.opacity = '0.85';
        layersEl.appendChild(layer);
      }
    });

    // Процент
    document.getElementById('pot-percent').textContent = total + '%';

    // Список
    var listEl = document.getElementById('soil-list');
    listEl.innerHTML = '';

    var keys = Object.keys(soilComposition);
    if (keys.length === 0) {
      var empty = document.createElement('li');
      empty.className = 'soil-empty';
      empty.textContent = 'Пока пусто — добавьте компоненты';
      listEl.appendChild(empty);
    } else {
      keys.forEach(function (key) {
        var li = document.createElement('li');
        li.innerHTML = '<span>' + COMPONENTS[key] + '</span><span>' + soilComposition[key] + '%</span>';
        listEl.appendChild(li);
      });
    }

    // Скрыть предыдущий результат
    document.getElementById('soil-result').classList.add('soil-game__result--hidden');

    // Блокировка кнопок если 100%
    var buttons = document.querySelectorAll('.soil-btn');
    buttons.forEach(function (btn) {
      btn.disabled = (total >= 100);
    });
  }

  function checkSoilComposition() {
    var total = getTotalPercent();

    if (total === 0) {
      showSoilResult('bad', 'Горшок пуст!', 'Добавьте хотя бы один компонент.');
      return;
    }

    // Сравнить с ближайшим растением
    var bestMatch = null;
    var bestDeviation = Infinity;
    var bestPlantKey = null;

    Object.keys(PLANTS).forEach(function (key) {
      var target = PLANTS[key].target;
      var deviation = 0;

      // Все компоненты из целевого состава
      var allKeys = new Set(Object.keys(target).concat(Object.keys(soilComposition)));

      allKeys.forEach(function (comp) {
        var userVal = soilComposition[comp] || 0;
        var targetVal = target[comp] || 0;
        deviation += Math.abs(userVal - targetVal);
      });

      if (deviation < bestDeviation) {
        bestDeviation = deviation;
        bestMatch = target;
        bestPlantKey = key;
      }
    });

    var plantName = PLANTS[bestPlantKey].name;

    if (bestDeviation <= 20) {
      showSoilResult('good',
        '✅ Подходит!',
        'Ваш состав близок к идеальному грунту для «' + plantName + '». Отклонение минимальное — растения будут чувствовать себя отлично!'
      );
    } else if (bestDeviation <= 50) {
      showSoilResult('partial',
        '🔶 Частично подходит',
        'Состав частично соответствует грунту для «' + plantName + '». Рекомендуем скорректи proportions для лучшего результата.'
      );
    } else {
      showSoilResult('bad',
        '❌ Не подходит',
        'Состав значительно отличается от рекомендованного. Ближайший вариант — «' + plantName + '». Попробуйте пересобрать грунт.'
      );
    }
  }

  window.checkSoilComposition = checkSoilComposition;

  function showSoilResult(type, title, text) {
    var resultEl = document.getElementById('soil-result');
    resultEl.className = 'soil-game__result soil-game__result--' + type;
    resultEl.innerHTML = '<h4>' + title + '</h4><p>' + text + '</p>';
    resultEl.classList.remove('soil-game__result--hidden');
  }

  function resetSoilGame() {
    soilComposition = {};
    updateSoilUI();
    document.getElementById('soil-result').classList.add('soil-game__result--hidden');
  }

  window.resetSoilGame = resetSoilGame;

  // ===== Форма заявки =====
  function initForm() {
    var form = document.getElementById('request-form');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      handleSubmit();
    });

    // Живая валидация при потере фокуса
    document.getElementById('field-name').addEventListener('blur', function () {
      validateName();
    });
    document.getElementById('field-contact').addEventListener('blur', function () {
      validateContact();
    });
  }

  function validateName() {
    var input = document.getElementById('field-name');
    var error = document.getElementById('error-name');
    var value = input.value.trim();

    if (!value) {
      showError(input, error, 'Введите имя');
      return false;
    }
    if (value.length < 2) {
      showError(input, error, 'Имя должно содержать минимум 2 символа');
      return false;
    }

    clearError(input, error);
    return true;
  }

  function validateContact() {
    var input = document.getElementById('field-contact');
    var error = document.getElementById('error-contact');
    var value = input.value.trim();

    if (!value) {
      showError(input, error, 'Введите телефон или email');
      return false;
    }

    // Проверка телефона: +7 или 8, далее 10-11 цифр
    var phoneClean = value.replace(/[\s\-\(\)]/g, '');
    var phoneRegex = /^(\+7|8)\d{10,11}$/;

    // Проверка email
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (phoneRegex.test(phoneClean)) {
      clearError(input, error);
      return true;
    }

    if (emailRegex.test(value)) {
      clearError(input, error);
      return true;
    }

    showError(input, error, 'Введите телефон (+7/8 и 10-11 цифр) или корректный email');
    return false;
  }

  function validateConsent() {
    var input = document.getElementById('field-consent');
    var error = document.getElementById('error-consent');

    if (!input.checked) {
      error.textContent = 'Необходимо дать согласие';
      return false;
    }

    error.textContent = '';
    return true;
  }

  function showError(input, errorEl, message) {
    input.classList.add('invalid');
    errorEl.textContent = message;
  }

  function clearError(input, errorEl) {
    input.classList.remove('invalid');
    errorEl.textContent = '';
  }

  function handleSubmit() {
    var isValid = true;

    if (!validateName()) isValid = false;
    if (!validateContact()) isValid = false;
    if (!validateConsent()) isValid = false;

    if (!isValid) return;

    // Собрать данные
    var requestData = {
      name: document.getElementById('field-name').value.trim(),
      contact: document.getElementById('field-contact').value.trim(),
      plant: document.getElementById('field-plant').value,
      mix: document.getElementById('field-mix').value,
      consent: true,
      timestamp: new Date().toISOString()
    };

    // Сохранить в localStorage
    saveRequest(requestData);

    // Показать подтверждение
    showSuccess();
  }

  function saveRequest(data) {
    var key = 'soil_landing_requests';
    var requests = [];

    try {
      var stored = localStorage.getItem(key);
      if (stored) {
        requests = JSON.parse(stored);
      }
    } catch (e) {
      requests = [];
    }

    requests.push(data);

    try {
      localStorage.setItem(key, JSON.stringify(requests));
    } catch (e) {
      console.warn('Не удалось сохранить в localStorage:', e);
    }
  }

  function showSuccess() {
    // Скрыть форму и другие секции
    document.getElementById('form-section').style.display = 'none';
    document.getElementById('success-section').classList.remove('success-section--hidden');

    // Прокрутка к подтверждению
    setTimeout(function () {
      document.getElementById('success-section').scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
  }

  // ===== Инициализация =====
  document.addEventListener('DOMContentLoaded', function () {
    initPick();
    initSoilGame();
    initForm();
  });

})();
