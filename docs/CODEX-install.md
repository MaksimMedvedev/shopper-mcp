# Установка в OpenAI Codex CLI

Codex использует формат TOML, а не JSON. Это единственный клиент с таким отличием.

## Путь к файлу

- Глобально: `~/.codex/config.toml`
- В проекте: `.codex/config.toml`

## Конфигурация

```toml
[mcp_servers.ozon]
command = "docker"
args = ["run", "-i", "--rm", "--init", "--shm-size=1g", "--env", "SHOPPER_PROXY_SERVER", "--env", "SHOPPER_PROXY_USERNAME", "--env", "SHOPPER_PROXY_PASSWORD", "eduard256/ozon-mcp-server:latest"]
env = { SHOPPER_PROXY_SERVER = "http://proxy.example.ru:3128", SHOPPER_PROXY_USERNAME = "login", SHOPPER_PROXY_PASSWORD = "password" }
# startup_timeout_sec = 30   # поднимите, если docker долго тянет образ
```

Укажите свои реквизиты прокси в `env`; для прокси без авторизации удалите `SHOPPER_PROXY_USERNAME` и `SHOPPER_PROXY_PASSWORD` из `args` и `env`. Сервер поддерживает HTTP(S) и SOCKS5 адреса. После изменения настройки перезапустите Codex, чтобы он перезапустил MCP-сервер.

## Подключение к Chrome на этом компьютере

Для CDP MCP и Chrome должны работать на одном компьютере. Сначала соберите локальный checkout (`npm ci && npm run build`) и запустите Chrome с `--remote-debugging-port=9222` и отдельным `--user-data-dir` (примеры есть в README). Затем замените Docker-конфигурацию выше на запуск собранного MCP через Node:

```toml
[mcp_servers.ozon]
command = "node"
args = ["/полный/путь/shopper-mcp/dist/index.js"]
env = { SHOPPER_CDP_ENDPOINT = "http://127.0.0.1:9222" }
```

Этот режим подключается к открытым вкладкам и профилю запущенного Chrome. После остановки MCP Chrome остаётся открытым. Настройка `SHOPPER_PROXY_*` здесь не применяется: прокси нужно указать самому Chrome.

## Через CLI

```bash
codex mcp add ozon -- docker run -i --rm --init --shm-size=1g eduard256/ozon-mcp-server:latest
```

## Проверка

```bash
codex mcp list
```

В некоторых версиях Codex не подхватывает `mcp_servers` из `config.toml` сразу. Если сервера нет в списке — перезапустите Codex или запустите с `codex --mcp-debug`.
