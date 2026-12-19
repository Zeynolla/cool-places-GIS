# CoolPlacesGIS · Интерактивный городской гид (Алматы)

Монорепозиторий из **двух независимых веб-сайтов** с единой базой данных Prisma/SQLite (с готовностью к переходу на PostgreSQL + PostGIS):

1. **`apps/web` (`http://localhost:3000`)** — публичный городской гид по Алматы:
   - Интерактивная 3D/2D векторная карта на **MapLibre GL + OpenFreeMap / OpenStreetMap**.
   - 4 категории контента: **Ивенты**, **Заведения**, **Красивые виды**, **История и архитектура** + **Авторские маршруты**.
   - Регистрация и вход пользователей через **Google OAuth** + сохранение локаций в «Избранное».
   - Три модели монетизации в схеме БД и UI: рекламные промо-метки (`Promoted`), подписка `CoolPlaces Plus` и покупка билетов/экскурсий/ваучеров внутри карточки (`Offer` в `₸`).
2. **`apps/admin` (`http://localhost:3001`)** — отдельный защищённый админ-сайт:
   - Доступ **строго только для вашего Google-аккаунта** (`ADMIN_EMAIL` в `.env`). Любые другие Google-аккаунты получают `403 Forbidden`.
   - Визуальное добавление и редактирование **мест и ивентов** с выбором координат кликом по интерактивной карте Алматы (`MapPinPicker`), датами проведения и настройкой промо-бейджей и билетов.

---

## Быстрый старт

```powershell
# 1. Установка зависимостей (уже выполнена)
npm install

# 2. Генерация Prisma Client и наполнение БД стартовыми локациями Алматы
npm run db:setup

# 3. Одновременный запуск публичного сайта (:3000) и админ-сайта (:3001)
npm run dev
```

- Публичный сайт гида: `http://localhost:3000`
- Отдельный админ-сайт: `http://localhost:3001`

---

## Подключение Google OAuth и вашего аккаунта администратора

1. Откройте [Google Cloud Console → Credentials](https://console.cloud.google.com/apis/credentials) и создайте **OAuth 2.0 Client ID** (тип *Web application*).
2. В поле **Authorized JavaScript origins** укажите:
   - `http://localhost:3000`
   - `http://localhost:3001`
3. В поле **Authorized redirect URIs** добавьте оба адреса:
   - `http://localhost:3000/api/auth/callback/google`
   - `http://localhost:3001/api/auth/callback/google`
4. Откройте корневой файл `.env` и впишите ключи и ваш Google-аккаунт:

```env
GOOGLE_CLIENT_ID="ваш_client_id.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="ваш_client_secret"
ADMIN_EMAIL="ваш_аккаунт@gmail.com"
AUTH_SECRET="случайная-секретная-строка-от-32-символов"
```

После перезапуска `npm run dev`:
- На `http://localhost:3000` любые пользователи смогут регистрироваться и входить через Google, а у вашего аккаунта дополнительно появится кнопка перехода в админку.
- На `http://localhost:3001` войти сможете **только вы** под `ADMIN_EMAIL`.
