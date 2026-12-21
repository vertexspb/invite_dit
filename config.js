/* =====================================================================
   НАСТРОЙКИ СТРАНИЦЫ
   mode: "google" — ответы идут в Google Таблицу (Apps Script) ← рекомендуем
         "proxy"  — ответы идут через Cloudflare Worker
         "server" — ответы принимает server.py (рядом лежит сервер)
         "direct" — своего сервера нет (GitHub Pages и т.п.): браузер
                    сотрудника сам отправляет ответ во вебхук Mattermost
                    (mattermost.vertex.spb.ru доступен из интернета — работает отовсюду).
   ===================================================================== */
window.NY_CONFIG = {
  mode: "google",

  // ↓ для mode: "google" — адрес веб-приложения Apps Script (заканчивается на /exec)
  googleUrl: "https://script.google.com/macros/s/AKfycbx7xUL6lra-F6B-UVEh-1NnIr_wqSyE2EziPGB1tq2KjvttDwWt2nJXvwCQQu6p7nj2/exec",

  // ↓ для mode: "proxy" — адрес воркера из Cloudflare (вида https://ny-dit.<имя>.workers.dev)
  proxyUrl: "https://ny-dit.ВАШЕ_ИМЯ.workers.dev",
  eventStart: "2026-12-25T14:00:00+03:00",

  // ↓ только для mode: "direct" (вебхук прямо в странице — виден всем; в режиме proxy оставь как есть)
  // Mattermost → Интеграции → Входящие вебхуки → Добавить → скопировать URL
  mattermostWebhook: "https://mattermost.vertex.spb.ru/hooks/ВСТАВЬ_СЮДА_КЛЮЧ_ВЕБХУКА",
  // Куда слать: "@логин" — в личку, "" — в канал, выбранный при создании вебхука
  mattermostChannel: "",
  // Ссылка для плана Б: открой личку с организатором в браузере и скопируй адрес из строки (КОМАНДА — имя команды в адресе)
  mattermostDmLink: "https://mattermost.vertex.spb.ru/КОМАНДА/messages/@ЛОГИН_ОРГАНИЗАТОРА",

  organizerName: "организатору"
};
