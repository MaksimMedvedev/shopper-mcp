<p align="center">
  <img src="https://raw.githubusercontent.com/eduard256/ozon-mcp-server/assets/img/ozon-mcp-logo.webp" alt="OZON MCP" width="420">
</p>

<p align="center">
  <img src="https://raw.githubusercontent.com/eduard256/ozon-mcp-server/assets/img/ozon-card.webp" alt="Ozon MCP — search, details, reviews" width="100%">
</p>

# Ozon MCP Server

MCP-сервер для поиска товаров на Ozon (ozon.ru). Даёт ИИ три инструмента: искать товары, читать карточку и читать отзывы.

Публичного API для покупателей у Ozon нет, а сайт закрыт антиботом Variti. Поэтому сервер держит один headless-браузер Chromium, который проходит проверку один раз, а дальше забирает данные JSON-ом из внутреннего `composer-api` прямо со страницы. HTML не парсится — данные приходят структурированными.

## Инструменты

1. **ozon_search** — поиск товаров. Возвращает название, цену (в рублях, числом), старую цену, скидку, рейтинг, число отзывов, бренд, картинку и чистую ссылку.
2. **ozon_product_details** — карточка товара по SKU, ссылке или slug. Цена (с картой / без карты / старая), наличие, рейтинг, продавец, фото, характеристики, описание.
3. **ozon_product_reviews** — отзывы покупателей: текст, оценка, плюсы, минусы, дата.

## Запуск через Docker

Образ опубликован в Docker Hub.

```bash
docker run -i --rm --init --shm-size=1g eduard256/ozon-mcp-server:latest
```

Флаги обязательны: `-i` — stdin для stdio, `--init` — корректное завершение Chromium, `--shm-size=1g` — память для браузера.

Чтобы направить трафик Chromium через прокси, передайте настройки серверу через переменные окружения:

```bash
docker run -i --rm --init --shm-size=1g \
  -e SHOPPER_PROXY_SERVER=http://proxy.example.ru:3128 \
  -e SHOPPER_PROXY_USERNAME=login \
  -e SHOPPER_PROXY_PASSWORD=password \
  eduard256/ozon-mcp-server:latest
```

`SHOPPER_PROXY_SERVER` принимает адрес HTTP(S) или SOCKS5 прокси, например `socks5://proxy.example.ru:1080`. Для прокси без авторизации достаточно указать только адрес. Переменная `SHOPPER_PROXY_BYPASS` задаёт список хостов, разделённых запятыми, которые нужно открывать напрямую. Настройка действует на весь трафик браузера. Прокси с российским выходным IP может помочь при региональной блокировке, но сам по себе не снимает ограничения или антибот-проверки Ozon.

## Подключение к локальному Chrome

`SHOPPER_CDP_ENDPOINT=http://127.0.0.1:9222` подключает MCP к Chrome через DevTools Protocol. Chrome должен быть запущен с `--remote-debugging-port=9222`, а MCP — на той же машине. Для актуальных версий Chrome укажи отдельный `--user-data-dir`; так можно запустить отдельное окно Chrome, войти в Ozon при необходимости и оставить основной профиль нетронутым. Уже запущенный обычный Chrome нельзя подключить задним числом.

Примеры запуска Chrome с отдельным профилем:

```bash
# macOS
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome --remote-debugging-port=9222 --user-data-dir="$HOME/Library/Application Support/shopper-mcp/chrome-profile"

# Linux
google-chrome --remote-debugging-port=9222 --user-data-dir="$HOME/.config/shopper-mcp/chrome-profile"
```

В Windows PowerShell:

```powershell
& "$env:ProgramFiles\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="$env:LOCALAPPDATA\shopper-mcp\chrome-profile"
```

В режиме CDP прокси настраивается в самом Chrome (например, его параметром `--proxy-server` или настройками браузера); `SHOPPER_PROXY_*` используется только для Chromium, который запускает MCP. Не публикуй порт 9222 в локальную сеть: CDP даёт полный контроль над браузером.

## Установка в ваш клиент

Инструкция под каждую систему — отдельным файлом:

- [Claude Code](docs/CLAUDECODE-install.md)
- [Claude Desktop](docs/CLAUDE-install.md)
- [OpenAI Codex CLI](docs/CODEX-install.md)
- [Cursor](docs/CURSOR-install.md)
- [Windsurf](docs/WINDSURF-install.md)
- [VS Code (Copilot)](docs/VSCODE-install.md)
- [Cline](docs/CLINE-install.md)
- [Continue.dev](docs/CONTINUE-install.md)
- [Zed](docs/ZED-install.md)
- [JetBrains AI Assistant](docs/JETBRAINS-install.md)
- [Junie](docs/JUNIE-install.md)
- [Gemini CLI](docs/GEMINI-install.md)

## Как это работает

- `src/browser.js` — один Chromium. Проходит антибот на главной странице и держит её открытой; все `fetch` идут с неё. При HTTP 403/307 (сессия протухла) или падении браузера перезапускается сам. Через 10 минут простоя браузер закрывается, чтобы освободить память.
- `src/parse.js` — чистые парсеры JSON из `composer-api` (`widgetStates`). Без сети.
- `src/ozon.js` — строит пути API, забирает данные, парсит.
- `src/index.js` — MCP-сервер по stdio. Логи идут только в stderr (stdout занят протоколом JSON-RPC).

**Важно:**

1. Нельзя блокировать загрузку картинок, шрифтов и стилей — антибот грузит свои скрипты через них. Заблокируешь — Ozon вернёт 403.
2. `fetch` должен идти со страницы на домене ozon.ru, а не с пустой — иначе CORS и 403.
3. Первый запрос платит за прохождение антибота (~12 секунд). Дальше — 0.3–1 секунда.

## Локальная разработка

```bash
npm install
npx playwright install chromium
node src/index.js          # MCP-сервер по stdio
npm run test:parse         # офлайн-тесты парсеров на samples/
```
