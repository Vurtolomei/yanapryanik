document.addEventListener('DOMContentLoaded', () => {
  Papa.parse('stats.csv', {
    download: true,
    header: true, // первая строка — это заголовки: metric,value,group,label
    skipEmptyLines: true,
    complete: function(results) {
      const rows = results.data;

      // Превращаем массив строк в удобный объект: { followers: 12500, gender_women: 68, ... }
      const stats = {};
      rows.forEach(row => {
        if (row.metric && row.value !== undefined) {
          // value может прийти как строка, приводим к числу
          const numValue = parseFloat(row.value);
          stats[row.metric] = isNaN(numValue) ? row.value : numValue;
        }
      });

      // Функция для красивого вывода чисел (с пробелами: 12 500 вместо 12500)
      const formatNumber = (num) => {
        if (typeof num === 'number') {
          return num.toLocaleString('ru-RU');
        }
        return num;
      };

      // Заполняем карточки по атрибуту data-metric
      document.querySelectorAll('[data-metric]').forEach(el => {
        const metric = el.getAttribute('data-metric');
        if (stats[metric] !== undefined) {
          let displayValue = stats[metric];

          // Для ER оставляем 1 знак после запятой
          if (metric === 'er') {
            displayValue = Number(displayValue).toFixed(1);
          } else if (typeof displayValue === 'number') {
            // Для остальных чисел — форматируем с разделителями (12 500)
            displayValue = formatNumber(displayValue);
          }

          el.textContent = displayValue;
        }
      });
    },
    error: function(err) {
      console.error('Ошибка загрузки stats.csv:', err);
      // Можно вывести сообщение на страницу, если статистика не загрузилась
      document.body.innerHTML += `
        <div style="position:fixed;top:0;left:0;right:0;padding:1rem;background:#ffebee;color:#c62828;text-align:center;z-index:9999;">
          Не удалось загрузить статистику. Проверьте, лежит ли stats.csv в той же папке, что и index.html, и открыт ли сайт через сервер (не file://).
        </div>
      `;
    }
  });
});
