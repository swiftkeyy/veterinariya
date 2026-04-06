# Vet Premium Home — production-ready starter

Премиальный высококонверсионный сайт выездной ветеринарной службы по Москве и до 15 км от МКАД с защищённой админ-панелью, контентом из БД и архитектурой security-first.

## Что внутри

### Публичный сайт
- Hero-блок с сильным оффером, формой заявки, trust-бейджами и акцентом на выезд до 60 минут.
- Срочные случаи.
- Преимущества.
- Услуги и цены.
- Как проходит визит.
- Блок врача.
- Кейсы / истории.
- Отзывы.
- FAQ.
- Финальный CTA.
- Footer + политика конфиденциальности.

### Админ-панель
- `/admin/login`
- `/admin/dashboard`
- `/admin/applications`
- `/admin/services`
- `/admin/doctors`
- `/admin/reviews`
- `/admin/faq`
- `/admin/settings`

### Что редактируется без программиста
- Тексты первого экрана.
- Контакты.
- SEO главной страницы.
- Услуги.
- Врачи.
- Отзывы.
- FAQ.
- Расширенные блоки главной через JSON в админке.
- Пользователи админки.

## UI-концепция публичного сайта

**Стиль:** premium minimal, clean medical UI, светлый фон, графитовая типографика, мягкий зелёный/голубой как акценты доверия.

**Визуальный принцип:** не “маркетинговая суета”, а ощущение спокойного медицинского сервиса. Интерфейс должен снижать тревогу владельца и одновременно вести к заявке.

**UX-решения:**
- sticky header с быстрым CTA;
- форма заявки на первом экране;
- плавающие действия: звонок / WhatsApp / Telegram;
- анимации появления блоков;
- деликатная подача чувствительных услуг;
- цены “от” и понятные описания без перегруза.

## UI-концепция админки

**Стиль:** тёмный shell + светлый рабочий контент, крупные карточки, простая левая навигация, таблицы без лишнего шума.

**UX-логика:**
- менеджер быстро видит заявки и не тонет в интерфейсе;
- основные CRUD-операции рядом с таблицей;
- скрытие лишних разделов по RBAC;
- чувствительные данные маскируются для роли manager.

## Архитектура проекта

### Frontend
- Next.js App Router
- React 19
- Tailwind CSS
- Framer Motion
- React Hook Form + Zod

### Backend
- Route Handlers в Next.js (`app/api/...`)
- Prisma ORM
- SQLite для быстрого старта / демо
- Архитектура подготовлена к переходу на PostgreSQL в production

### Auth / security
- JWT в httpOnly-cookie
- серверная проверка сессии по записи в БД
- idle timeout
- блокировка после неудачных логинов
- 2FA (TOTP) для admin / super admin
- RBAC
- CSRF double-submit
- rate limiting
- audit trail
- suspicious activity log

### Content architecture
- контент сайта читается из БД;
- админка пишет в БД;
- публичный фронт рендерит актуальные данные напрямую из БД;
- сайт и CMS логически связаны, но защищены отдельным `/admin`-контуром.

## Структура базы данных

### Основные таблицы
- `User` — сотрудники админки, роли, 2FA, блокировки
- `Session` — сессии админов, csrf hash, привязка к IP hash и user agent
- `Application` — заявки с сайта
- `Service` — услуги
- `Doctor` — врачи
- `Review` — отзывы
- `Faq` — FAQ
- `SiteSetting` — JSON-настройки главной страницы
- `SeoPage` — SEO-мета для страниц
- `AuditLog` — аудит действий в админке
- `SuspiciousActivity` — журнал подозрительной активности

## Какие угрозы закрываются и как

### 1) Brute force / password spraying
- rate limit на `/api/admin/auth/login`
- счётчик неудачных попыток в `User`
- временная блокировка аккаунта
- аудит неудачных входов

### 2) Кража сессии / session hijacking
- httpOnly + sameSite=strict cookie
- secure cookie в production
- серверная сверка JWT с записью в БД
- idle timeout
- возможность ревокации сессии

### 3) CSRF
- double-submit token
- проверка `X-CSRF-Token` на admin mutations

### 4) SQL injection
- Prisma ORM
- только whitelisted-поля через Zod
- отсутствие сырых SQL-запросов

### 5) XSS
- React escaping по умолчанию
- серверная валидация и нормализация input
- CSP
- отказ от небезопасного HTML из админки

### 6) Mass assignment
- никакого прямого spread пользовательского body в критические сущности
- маппинг только разрешённых полей

### 7) IDOR
- доступ к admin API только после server-side auth
- permission checks на каждом endpoint
- публичные данные отделены от административных

### 8) Spam / bot abuse на формах
- rate limit на заявки
- honeypot
- опциональный Cloudflare Turnstile

### 9) Clickjacking
- `X-Frame-Options: DENY`
- `frame-ancestors 'none'` в CSP

### 10) Утечка персональных данных
- минимальный сбор данных
- маскирование телефона для manager
- audit logging
- хеширование IP
- отсутствие открытого доступа к БД

## Какие middleware и защитные слои используются

### Middleware
- `middleware.ts`:
  - защита `/admin` и `/api/admin`
  - редирект неавторизованных на `/admin/login`
  - базовые security headers

### Серверные защитные слои
- `lib/auth.ts`
- `lib/csrf.ts`
- `lib/rate-limit.ts`
- `lib/rbac.ts`
- `lib/security.ts`
- `lib/validators.ts`
- `lib/audit.ts`

## Пример безопасной авторизации

1. Пользователь отправляет email + password + TOTP.
2. Endpoint валидирует входные данные через Zod.
3. Применяется rate limit.
4. Проверяется блокировка аккаунта.
5. Пароль сравнивается через bcrypt.
6. Для admin / super admin проверяется TOTP.
7. Создаётся запись `Session` в БД.
8. В cookie пишется httpOnly JWT.
9. Отдельно выдаётся CSRF token.
10. Успешный вход попадает в audit log.

## RBAC

### Роли
- `SUPER_ADMIN`
- `ADMIN`
- `MANAGER`

### Права
- `SUPER_ADMIN` — полный доступ, включая пользователей админки
- `ADMIN` — доступ к контенту, настройкам и заявкам
- `MANAGER` — дашборд и заявки

RBAC проверяется:
- в UI (скрытие навигации)
- в server components
- в каждом защищённом API route

## Безопасная схема работы с БД

### Сейчас в проекте
- Prisma ORM
- SQLite для быстрого локального старта

### Для production рекомендуется
- PostgreSQL во внутренней сети
- отдельный пользователь БД с минимальными правами
- резервные копии по расписанию
- тест восстановления backup
- запрет публичного доступа к порту БД
- rotation секретов и отдельные env для dev / stage / prod

## Работа с изображениями

В первой версии админка использует URL изображений вместо прямой загрузки файлов. Это сознательное решение security-first:
- исключается класс уязвимостей file upload;
- можно подключить object storage позже;
- при переходе на upload нужно добавить MIME-check, size-check, content sniffing, безопасное переименование и хранение вне исполняемых путей.

## Production deployment рекомендации

### Infra
- reverse proxy / ingress
- HTTPS only
- HSTS
- Cloudflare / WAF
- сервер только по SSH-ключам
- no debug mode in production
- health checks
- error monitoring
- audit log review
- обновление зависимостей и security scanning

### App hardening
- заменить memory rate limiter на Redis / Upstash / edge KV
- перевести SQLite на PostgreSQL
- вынести логи в централизованную систему
- ограничить список допустимых origin для CORS
- вынести медиа в object storage
- включить backup policy и runbook восстановления

## Структура проекта

```text
app/
  page.tsx
  policy/page.tsx
  admin/
    login/page.tsx
    dashboard/page.tsx
    applications/page.tsx
    services/page.tsx
    doctors/page.tsx
    reviews/page.tsx
    faq/page.tsx
    settings/page.tsx
  api/
    applications/route.ts
    admin/
      auth/login/route.ts
      auth/logout/route.ts
      dashboard/summary/route.ts
      applications/[id]/route.ts
      services/route.ts
      services/[id]/route.ts
      doctors/route.ts
      doctors/[id]/route.ts
      reviews/route.ts
      reviews/[id]/route.ts
      faq/route.ts
      faq/[id]/route.ts
      settings/route.ts
      users/route.ts
components/
lib/
prisma/
  schema.prisma
  seed.ts
middleware.ts
```

## Быстрый старт

```bash
cp .env.example .env
npm install
npm run db:push
npm run db:seed
npm run dev
```

## Seed-пользователи

- SUPER_ADMIN: `owner@vet-premium.ru` / `ChangeMe!Secure2026`
- MANAGER: `manager@vet-premium.ru` / `ChangeMe!Manager2026`

После `npm run db:seed` в консоль выводится TOTP secret для super admin.

## Что стоит сделать следующим этапом

- inline editing / модальные формы в админке
- фильтры и поиск по заявкам
- статусы и drag-and-drop сортировка
- интеграция с CRM / Telegram-уведомлениями
- real Turnstile widget на фронте
- Redis rate limit
- PostgreSQL migration
- Sentry / OpenTelemetry
- отдельная страница `/admin/users`
