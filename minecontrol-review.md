# Ревью репозитория `laneAlien/MineControl`

> Fullstack TypeScript PWA: панель управления Minecraft-сервером (PocketMine-MP). Frontend: React 18 + Vite + Tailwind. Backend: Express.js. БД: Drizzle ORM + PostgreSQL (Neon). Telegram Bot API интеграция. Деплоится на Replit.

---

## 1. Сводка приоритетов

| Приоритет | Что | Где |
|---|---|---|
| 🔴 High | `MemStorage` используется вместо реальной PostgreSQL — данные теряются при перезапуске | `server/storage.ts` |
| 🔴 High | Аутентификация на сессиях без CSRF-защиты — уязвимость для атак | `server/index.ts` |
| 🔴 High | Отсутствует README — нет инструкции по запуску, настройке Telegram бота, переменным окружения | корень проекта |
| 🟠 Med | Drizzle-схема определена, но миграции не применены — таблицы не созданы в БД | `shared/schema.ts` |
| 🟠 Med | Telegram Bot token, PocketMine API ключ — нет `.env.example` с документацией | корень проекта |
| 🟠 Med | `kickPlayer` и `banPlayer` в storage.ts не реализованы (пустая реализация в MemStorage) | `server/storage.ts` |
| 🟠 Med | Нет авторизации для admin-действий: кик/бан игрока доступны без проверки роли | `server/routes.ts` |
| 🟡 Low | PWA manifest не настроен под реальный проект (icons, name, theme_color по умолчанию) | `client/public/` |
| 🟡 Low | `Press Start 2P` шрифт загружается с Google Fonts — нарушает приватность при GDPR | `index.html` |
| 🟡 Low | `attached_assets/` в репозитории — артефакты Replit AI не должны быть в git | `attached_assets/` |
| 🟡 Low | Нет тестов ни для backend-маршрутов, ни для Telegram webhook | проект |

---

## 2. Критические проблемы

### 2.1 In-memory хранилище

**Файл:** `server/storage.ts`

Данные игроков, настройки сервера, история активности хранятся в `Map<>`. При каждом рестарте сервера — полная потеря данных. Drizzle-схема в `shared/schema.ts` уже готова. Нужно подключить:

```typescript
// server/db.ts
import { drizzle } from "drizzle-orm/neon-http";
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);
export const db = drizzle(sql);
```

### 2.2 CSRF-уязвимость при session-аутентификации

Session-based аутентификация без CSRF-токенов уязвима для Cross-Site Request Forgery. Добавить `csurf` middleware или использовать `SameSite=Strict` для cookie:

```typescript
app.use(session({
  cookie: {
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
  }
}));
```

### 2.3 Нет авторизации для admin-действий

Маршруты кика/бана игрока должны проверять роль пользователя. Добавить middleware:

```typescript
function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session?.userId || !req.session?.isAdmin) {
    return res.status(403).json({ message: "Forbidden" });
  }
  next();
}
```

---

## 3. Серьёзные замечания

### 3.1 `kickPlayer` и `banPlayer` не реализованы

В `MemStorage`:
```typescript
async kickPlayer(id: string): Promise<void> {
  // Пустая реализация
}
async banPlayer(id: string): Promise<void> {
  // Пустая реализация
}
```

Эти функции должны отправлять команды на PocketMine-MP через RCON или REST API.

### 3.2 Telegram Bot без webhook-верификации

При использовании Telegram Bot API необходимо верифицировать запросы через `X-Telegram-Bot-Api-Secret-Token`. Без этого любой может имитировать Telegram webhook.

### 3.3 Нет `.env.example`

Необходимо задокументировать переменные:
```
DATABASE_URL=postgresql://...
SESSION_SECRET=...
TELEGRAM_BOT_TOKEN=...
POCKETMINE_API_URL=...
POCKETMINE_API_KEY=...
NODE_ENV=development
```

---

## 4. Качество кода

### 4.1 PWA manifest не настроен

```json
// Нужно обновить public/manifest.json:
{
  "name": "MineControl",
  "short_name": "MineControl",
  "theme_color": "#1a1a2e",
  "background_color": "#0f0f23"
}
```

### 4.2 Google Fonts и GDPR

Загрузка шрифтов с Google Fonts передаёт IP пользователей на сервера Google. Для продакшн лучше самостоятельно хостить шрифты или использовать `@fontsource/press-start-2p`.

---

## 5. Положительные стороны

- Хорошая структура `client/server/shared` — monorepo-паттерн
- TanStack Query для управления состоянием на клиенте — правильный выбор
- PWA-поддержка с offline caching — продуманная функциональность
- `IStorage` интерфейс позволяет легко перейти на реальную БД

---

## 6. Чек-лист правок

- [ ] Подключить PostgreSQL через Drizzle вместо MemStorage
- [ ] Добавить CSRF-защиту для session-аутентификации
- [ ] Реализовать авторизацию для admin-маршрутов
- [ ] Реализовать `kickPlayer` и `banPlayer` через PocketMine API
- [ ] Добавить webhook-верификацию для Telegram Bot
- [ ] Создать `.env.example` со всеми переменными
- [ ] Написать README.md
- [ ] Обновить PWA manifest
- [ ] Добавить `attached_assets/` в `.gitignore`
- [ ] Добавить скрипты `db:push`, `db:generate` в `package.json`
