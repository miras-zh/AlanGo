# Changelog

Все важные изменения проекта **AlanGo** документируются в этом файле.

Формат основан на [Keep a Changelog](https://keepachangelog.com/ru/1.0.0/),
версионирование следует [Семантическому версионированию (SemVer)](https://semver.org/lang/ru/).

---

## [Unreleased]

### 🐛 Фикс аплоуда в App Store Connect: iPad + ориентации (2026-12-15)
- Апелляция `Invalid bundle`: с `supportsTablet: true` iPad стал полноценным таргетом, и App Store требует для него либо все 4 ориентации (портрет + оба ландшафта), либо отключение многозадачности. Приложение портретное по дизайну → включили `UIRequiresFullScreen`.
- [`ui/mobile/app.json`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json): добавлен `ios.requireFullScreen: true` (для prebuild). Локально в [`ui/mobile/ios/AlanGo/Info.plist`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo/Info.plist) `UIRequiresFullScreen` `false → true` (iPad всегда на весь экран, без Split View; портретная ориентация разрешена, чёрные поля не возвращаются).
- Второе замечание аплоуда (не блокирует) — отсутствие dSYM для `ExpoImageManipulator.framework` (символикация крашей); на приём билда не влияет.

### 📱 Адаптив под iPad — детали, модалки и бизнес-кабинет (2026-12-15)
- **Критично (та же причина отказа 2.1(a)):** бизнес-кабинет тоже использовал системный `NativeTabs` на iOS — на iPad его таб-бар ломался так же, как клиентский. Вынес общий [`BusinessJsTabsLayout`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/BusinessJsTabsLayout.tsx); `(cabinet)/_layout.ios.tsx` на iPad рендерит JS-таббар, iPhone остаётся на NativeTabs.
- Детали зала ([hall/[id].tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/hall/[id].tsx)) и арены ([arena/[id].tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/arena/[id].tsx)): контент и нижняя панель брони в центр-колонке (maxWidth 720) на планшете; карта ([map.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/map.tsx)) осталась полноэкранной.
- Блок «Удобства» в детали зала: на планшете плитки держат компактный фиксированный размер (108px) и прижимаются влево вместо растягивания на всю ширину колонки (`amenityCardTablet`). Проверено на iPad Air 11″ под `arena1@alan.kz` (вид для клиентов).
- Модалки-шиты центрируются на планшете (maxWidth 560): общий [`FilterSheet`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/FilterSheet.tsx) (фильтры залов и событий), `CityPickerModal`, `SportSearchFiltersModal`, лист подтверждения брони; `PaymentModal` уже был центрирован. На iPhone без изменений (ширина меньше порога).
- Бизнес-экраны: контент в центр-колонке (maxWidth 760) — кабинет (дашборд, залы, расписание, брони, профиль) и вторичные CRM-экраны (клиенты, доход, акции, напоминания, персонал, подписка, онбординг).
- `tsc --noEmit` без ошибок. Проверено на симуляторе iPad Air 11″: главная/залы/события/профиль, детали зала, центрированная модалка фильтров. Бизнес-кабинет требует входа под бизнес-аккаунтом (фикс идентичен уже проверенному клиентскому).

### 📱 Полноэкранный режим и адаптив под iPad — Фаза 0 + клиентские вкладки (2026-12-15)
- [`ui/mobile/app.json`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json): `ios.supportsTablet: true` (приложение теперь занимает весь экран iPad, а не масштабированное окно iPhone). `ios.buildNumber` оставлен `19` (билд 19 ещё не заливался, отдельный номер под iPad-правки не нужен). iPad-ориентации приведены к `portrait` (локально в `ios/`, в проде задаёт prebuild из `orientation: "portrait"`).
- [`ui/mobile/lib/responsive.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/responsive.ts): хук `useResponsive` (`isTablet`, `contentMaxWidth`, число колонок) — планшет определяется по ширине окна.
- Главная ([index.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/index.tsx)): контент в центр-колонке `contentMaxWidth`, сетки «Спорткомплексы» и «Популярные залы» до 3 колонок на планшете.
- Залы ([items.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/items.tsx)) и События ([events.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/events.tsx)): карточки в 2 колонки (`numColumns`) на планшете.
- Чат ([notifications.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/notifications.tsx)) и Профиль ([profile.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/profile.tsx)): контент в центр-колонке с комфортной шириной.
- Проверено на симуляторе iPad Air 11″: полноэкранно, вкладки переключаются, вёрстка адаптивная; iPhone не затронут (NativeTabs и одна колонка). `tsc --noEmit` без ошибок.
- Осталось: детали (зал/арена/карта), модалки по центру, экраны бизнес-кабинета (Фаза 2).

### 🐛 Исправление отказа App Store Review 2.1(a): зависание вкладок на iPad (2026-12-15)
- **Причина отказа** (Submission `6a5aa109…`, ревью на iPad Air 11″ (M3), iPadOS 27.2.1): приложение собрано как iPhone-only (`supportsTablet: false`) и на iPad запускается в режиме совместимости с iPhone. Нижняя навигация на iOS использует нативный `UITabBar` (`expo-router/unstable-native-tabs`), который в этом режиме раскладывается ниже границы окна — таб-бар уезжает за экран, вкладки недоступны, навигации нет → «app was unresponsive, no action followed». Воспроизведено на симуляторе iPad Air 11″ (M4)/iOS 27.2: окно `410×1180pt`, пункты таб-бара на `y≈1097–1374` (ниже 1180).
- [`ui/mobile/lib/deviceInfo.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/deviceInfo.ts): новый модуль `IS_IPAD` — надёжное определение iPad даже в iPhone-compat режиме через `Device.modelId` (из `uname()` → реального железа, начинается с `iPad`), плюс `Platform.isPad` и `Device.deviceType`.
- [`ui/mobile/components/AppJsTabsLayout.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/AppJsTabsLayout.tsx): общий JS-таб-бар (`LiquidGlassTabBar`), вынесен для переиспользования на Android/Web и iPad.
- [`ui/mobile/app/(tabs)/_layout.ios.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/_layout.ios.tsx): iPad → JS `AppJsTabsLayout`, iPhone → прежний `NativeTabs`.
- [`ui/mobile/app/(tabs)/_layout.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/_layout.tsx): переведён на общий `AppJsTabsLayout`.
- **Проверено в симуляторе**: iPad — JS-таб-бар виден, все 5 вкладок переключаются (тап «Профиль» открывает экран профиля); iPhone — нативный `UITabBar` на месте и работает. `npx tsc --noEmit` — без ошибок.
- [`ui/mobile/app.json`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json): `ios.buildNumber` поднят `18 → 19` для нового ресабмита.
- ⚠️ Для устранения отказа нужна **пересборка и ресабмит** готового бинарника в App Store Review (правки в JS/конфиге сами по себе отказ не снимают).

### 🧹 Чистка dev-варнингов на мобильном клиенте (2026-12-15)
- `SafeAreaView has been deprecated`: `SafeAreaView` переведён с устаревшего импорта из `react-native` на `react-native-safe-area-context` в [`CityPickerModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/CityPickerModal.tsx), [`SportSearchFiltersModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/SportSearchFiltersModal.tsx), [`ManualBookingModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/ManualBookingModal.tsx), [`RejectBookingModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/RejectBookingModal.tsx).
- `source.uri should not be an empty string`: в [`app/(tabs)/index.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/index.tsx) карточки арен с пустым `imageUrl` теперь показывают плейсхолдер вместо `<Image>` с пустым `uri` (как уже сделано для популярных залов).
- Примечание: эти предупреждения видны только в dev-сборке (LogBox/Metro); в Release для TestFlight/App Store они не отображаются. Проверено в симуляторе iPad: тост «Open debugger to view warnings» исчез, `tsc --noEmit` — без ошибок.

### 🤖 Внедрение системы инструкций и экономии токенов из GlobalAgentDocs (2026-12-13)
- [`AGENTS.md`](file:///Users/miko/MyProduction/AlanGo/AGENTS.md): добавлен блок быстрого старта и экономии контекста со ссылками на ролевые инструкции и карту проекта (все 10 критических правил AlanGo сохранены).
- [`.agentignore`](file:///Users/miko/MyProduction/AlanGo/.agentignore): добавлены исключения для тяжёлых/генерируемых папок (`bin/`, `build-test/`, `uploads/`, `ui/mobile/assets/`, `.expo/`, `ios/`, `android/`, `docs-local/`, `CHANGELOG.md`).
- [`docs/`](file:///Users/miko/MyProduction/AlanGo/docs/README.md): перенесены `agents/`, `templates/`, `skills/`, `architecture.md`, `tools.md`, `project-layout.md`; созданы [`docs/codebase-map.md`](file:///Users/miko/MyProduction/AlanGo/docs/codebase-map.md) и [`docs/scripts.md`](file:///Users/miko/MyProduction/AlanGo/docs/scripts.md) под AlanGo.
- [`docs-local/`](file:///Users/miko/MyProduction/AlanGo/docs-local/README.md) и [`.gitignore`](file:///Users/miko/MyProduction/AlanGo/.gitignore): создано локальное пространство для рабочих заметок и аудитов, добавлено в `.gitignore`.

### 🌐 Перевод домена на `alango.vison.kz` и обновление страницы поддержки (2026-12-13)
- [`ui/web/src/components/LangToggle.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/web/src/components/LangToggle.tsx), [`ui/web/src/components/HomeClient.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/web/src/components/HomeClient.tsx), [`ui/web/src/components/SupportClient.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/web/src/components/SupportClient.tsx), [`ui/web/src/app/page.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/web/src/app/page.tsx), [`ui/web/src/app/support/page.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/web/src/app/support/page.tsx): добавлен переключатель языка `RU / EN` с автоопределением языка браузера и полным переводом главной страницы `/` и `/support` на английский.
- [`ui/web/src/lib/site.ts`](file:///Users/miko/MyProduction/AlanGo/ui/web/src/lib/site.ts), [`ui/web/src/app/support/page.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/web/src/app/support/page.tsx): обновлены контакты поддержки (`mikos.zh.dev@gmail.com`, телефон и WhatsApp `+7 (705) 972-79-04`), добавлены англоязычные заголовки (`App Support` / `Contact Support`) для App Store Review (Guideline 1.5).
- [`ui/mobile/.env`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/.env): `EXPO_PUBLIC_API_URL` и `EXPO_PUBLIC_SITE_URL` переведены с `alango.78.140.223.90.sslip.io` на `https://alango.vison.kz` (Guideline 2.1).
- [`ui/mobile/app.json`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json): поднят `ios.buildNumber` с `17` до `18` для новой сборки под App Store Review.
- [`docker/docker-compose.server.yaml`](file:///Users/miko/MyProduction/AlanGo/docker/docker-compose.server.yaml): обновлены дефолтные `UPLOAD_PUBLIC_URL`, `NEXT_PUBLIC_API_URL` и `SUPPORT_EMAIL` на `alango.vison.kz` и `mikos.zh.dev@gmail.com`.

### 🔒 Изоляция Docker-имени `alango-web` (2026-12-09)
- [`docker/docker-compose.server.yaml`](file:///Users/miko/MyProduction/AlanGo/docker/docker-compose.server.yaml): сервис `web` переименован в `alango-web`, чтобы контейнер AlanGo не регистрировал общий DNS-алиас `web` в общей Docker-сети.

### 🚀 Отправка iOS-версии `1.0.0` на App Store Review (2026-12-09)
- Заполнены и опубликованы все разделы App Store Connect для `Alan Go` (`1.0.0`, bundle `kz.alango.app`):
  - **Product Page & URLs**: указаны `Support URL` (`https://alango.78.140.223.90.sslip.io/support`) и `Privacy Policy URL` (`https://alango.78.140.223.90.sslip.io/privacy`).
  - **App Information**: категория `Sports`, возрастной рейтинг `4+`, `Content Rights` настроены.
  - **App Privacy**: опубликована анкета сбора данных (7 типов: `Name`, `Email Address`, `Phone Number`, `Photos or Videos`, `User ID`, `Device ID`, `Coarse Location`; без рекламного трекинга).
  - **Pricing & App Review Information**: бесплатное распространение (`$0.00`), указаны тестовые аккаунты (`client1@alan.kz`, `arena1@alan.kz`) и заметки для ревьюера.
- Приложение отправлено на проверку (**Add for Review**).

### 🛟 Страница поддержки `/support` для App Store Review и деплой `alango-web` (2026-12-08 — 2026-12-09)
- [`ui/web/src/app/support/page.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/web/src/app/support/page.tsx): добавлена публичная страница поддержки (`Поддержка — AlanGo`) с контактом `support@alango.app`, временем ответа и FAQ (бронирование, отмена/перенос, добавление площадки, удаление аккаунта) для соответствия App Store Review Guideline 1.5.
- [`ui/web/src/app/page.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/web/src/app/page.tsx), [`ui/web/src/app/privacy/page.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/web/src/app/privacy/page.tsx), [`ui/web/src/app/terms/page.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/web/src/app/terms/page.tsx): добавлены перекрёстные ссылки на `/support` в футерах.
- [`docker/docker-compose.server.yaml`](file:///Users/miko/MyProduction/AlanGo/docker/docker-compose.server.yaml): добавлен `HOSTNAME: "0.0.0.0"` для сервиса `web`, чтобы Next.js standalone слушал все интерфейсы внутри Docker-сети.
- **Деплой на VPS (`78.140.223.90`)**: выполнен бэкап БД (`/root/backups/alango/alango_backup_20261208_223400.sql.gz`), собран и запущен `alango-web`, обновлён `/root/FotoLink/docker/Caddyfile` (маршруты `/api/*`, `/uploads/*`, `/healthz`, `/readyz` → `alango-api:8092`, `/metrics` → `404`, остальное → `alango-web:3000`). Проверены ответы `200` на `/support`, `/privacy`, `/terms`, `/` и `/api/arenas`.

### 🌐 Восстановление HTTPS-маршрута AlanGo в Caddy на VPS (2026-12-07)
- Восстановлен блок `alango.78.140.223.90.sslip.io` (проксирование на `alango-api:8092`, закрытие `/metrics` с `404`) в `/root/FotoLink/docker/Caddyfile` на VPS (`78.140.223.90`) с сохранением бэкапа `Caddyfile.bak-20261207` и мягким `caddy reload`.
- Проверены ответы: `GET /api/arenas` → `200`, `GET /metrics` → `404`, `POST /api/login` (`zal1@alan.kz`) → `200`, `https://vison.kz/healthz` → `200`.

### 🎨 Маркетинговый баннер №1 для App Store (iPhone 6.9") (2026-12-07)
- [`ui/mobile/assets/appstore/banner-01-home-1320x2868.png`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/assets/appstore/banner-01-home-1320x2868.png): создан первый скриншот-баннер для App Store (`1320 × 2868 px`, RGB PNG без альфа-канала, 72 dpi) по гайду Apple App Store Asset Best Practices и дизайн-системе Alan Go Dark Sports UI с главным экраном приложения, очищенным от курсора, и каноничным статус-баром iOS (`9:41`).

### 📱 Исправление `ITMS-90683` и подготовка сборки iOS для TestFlight (версия `1.0.0`, билд `17`) (2026-12-06)
- [`ui/mobile/app.json`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json), [`ui/mobile/ios/AlanGo/Info.plist`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo/Info.plist): возвращён обязательный для App Store Connect ключ `NSMotionUsageDescription` (требуется статическим анализатором Apple для CoreMotion API из зависимостей); `ios.buildNumber` / `CFBundleVersion` `16` → `17` (`version`: `1.0.0`).
- [`ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj): `CURRENT_PROJECT_VERSION` `16` → `17` (Debug и Release).

### 📱 Подготовка сборки iOS для TestFlight (версия `1.0.0`, билд `16`) (2026-12-06)
- [`ui/mobile/app.json`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json): `ios.buildNumber` `15` → `16` (`version`: `1.0.0`).
- [`ui/mobile/ios/AlanGo/Info.plist`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo/Info.plist): `CFBundleVersion` `15` → `16` (`CFBundleShortVersionString`: `1.0.0`).
- [`ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj): `CURRENT_PROJECT_VERSION` `15` → `16` (Debug и Release).

### 🛡️ Подготовка к первому ревью в App Store (Guideline 2.1, 3.1.1, 4.8, 5.1.1, 5.1.2) (2026-12-06)
- **Удаление аккаунта и навигация ([registration.ts](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/registration.ts), [settings/index.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/settings/index.tsx), [business/(cabinet)/profile.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/(cabinet)/profile.tsx))**:
  - В `deleteAccountApi` перенесён `clearSession()` из `finally` в успешную ветку после `DELETE /api/profile`, чтобы ошибка удаления не разлогинивала пользователя с неудалённым аккаунтом.
  - В «Настройках» и в профиле бизнес-кабинета добавлены переходы в «Аккаунт» (`/settings/account`) и «Настройки» (`/settings`), чтобы удаление аккаунта и политика были доступны из любого режима, а из бизнес-профиля убраны фейковые fallback-значения `+7 (701) 111-22-33` и `dev.arena1`.
- **Sign in with Apple ([SocialAuthButtons.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/SocialAuthButtons.tsx), [apple-name.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/apple-name.tsx))**:
  - Стиль нативной кнопки Apple адаптирован под тему (`BLACK` в светлой, `WHITE` в тёмной) по требованиям Apple HIG; на `apple-name.tsx` добавлена кнопка возврата.
- **Защита от отклонения по IAP 3.1.1 ([business/(cabinet)/index.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/(cabinet)/index.tsx))**:
  - На iOS скрыта карточка перехода в экран платных бизнес-тарифов `/business/subscription` до интеграции StoreKit / In-App Purchase.
- **Уборка заглушек «Скоро», отладочных кнопок и фейковых демо-данных ([settings/index.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/settings/index.tsx), [events.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/events.tsx), [chatData.ts](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/chatData.ts), [chat/[id].tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/chat/[id].tsx), [arena/[id].tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/arena/[id].tsx), [notifications.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/notifications.tsx), [business/staff.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/staff.tsx))**:
  - Удалена заглушка «Календарь — Скоро», кнопка «Проверить системный Push» перенесена в секцию администратора (`isAdmin`).
  - В «Событиях» удалена незавершённая подвкладка «Популярные — скоро».
  - В чатах убраны предзаполненные демо-диалоги («Мирас Жумабай / Nomad AI Бот») и хардкод телефона `+77011234567`; реальные диалоги создаются при первом сообщении, а телефон берётся из карточки арены.
  - В `business/staff.tsx` исправлен рендер сырого i18n-ключа `{roleMeta.label}` → `{t(roleMeta.label)}`.
- **Нативные iOS-конфиги и Privacy Manifest ([app.json](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json), [Info.plist](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo/Info.plist), [project.pbxproj](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj), [PrivacyInfo.xcprivacy](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo/PrivacyInfo.xcprivacy))**:
  - Отключена поддержка iPad на первый релиз (`supportsTablet: false`, `TARGETED_DEVICE_FAMILY = 1`).
  - Удалены шаблонные `NSLocationAlwaysAndWhenInUseUsageDescription`, `NSLocationAlwaysUsageDescription` и неиспользуемый `NSMotionUsageDescription`.
  - В `PrivacyInfo.xcprivacy` заполнены категории собираемых данных (`Name`, `EmailAddress`, `PhoneNumber`, `CoarseLocation`, `PhotosorVideos`, `UserID`, `ProductInteraction`, без трекинга).
- **Контакты, официальный лендинг, Политика и Условия ([ui/mobile/lib/site.ts](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/site.ts), [ui/web/src/lib/site.ts](file:///Users/miko/MyProduction/AlanGo/ui/web/src/lib/site.ts), [ui/web/src/app/page.tsx](file:///Users/miko/MyProduction/AlanGo/ui/web/src/app/page.tsx), [ui/web/src/app/privacy/page.tsx](file:///Users/miko/MyProduction/AlanGo/ui/web/src/app/privacy/page.tsx), [ui/web/src/app/terms/page.tsx](file:///Users/miko/MyProduction/AlanGo/ui/web/src/app/terms/page.tsx), [docker/docker-compose.server.yaml](file:///Users/miko/MyProduction/AlanGo/docker/docker-compose.server.yaml))**:
  - Унифицирован `SUPPORT_EMAIL` (`support@alango.app`), удалены заглушки `https://t.me/support` и `Fast, clean mobile & web starter`.
  - Заменён шаблонный лендинг на официальную страницу AlanGo, расширены Политика конфиденциальности и Условия использования под требования App Store Review; в `docker-compose.server.yaml` добавлен сервис `web`.

### 📱 Подготовка сборки iOS для TestFlight (версия `1.0.0`, билд `15`) (2026-11-29)
- [`ui/mobile/app.json`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json): `ios.buildNumber` `14` → `15` (`version`: `1.0.0`).
- [`ui/mobile/ios/AlanGo/Info.plist`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo/Info.plist): `CFBundleVersion` `14` → `15` (`CFBundleShortVersionString`: `1.0.0`).
- [`ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj): `CURRENT_PROJECT_VERSION` `14` → `15` (Debug и Release).

### 🚀 Деплой бэкенда и миграции `000014` на VPS (2026-11-29)
- **Бэкап БД перед деплоем**: `/root/backups/alango/alango_backup_20261129_161359.sql.gz` (`18K`, `pg_dump -U postgres alango`, проверен `gzip -t` и маркером `-- PostgreSQL database dump complete`).
- **Выкатка и проверка**: собран Linux-бинарник `bin/server`, загружена миграция `000014_finance_categories_and_incomes`, пересоздан `alango-api` (`alango-app:pre-20261129` → `alango-app:latest`), `schema_migrations: version = 14, dirty = f`. Проведён сквозной HTTPS-тест на `arena1@alan.kz`: создание общей категории → доход `15 000 ₸` → расход `4 000 ₸` → `GET /api/business/finance` (`net_profit = 11 000 ₸`) → удаление тестовых записей (`204`).

### 💹 Ручные доходы и общие пользовательские категории финансов (2026-11-29)
- **Миграция `000014_finance_categories_and_incomes` ([up](file:///Users/miko/MyProduction/AlanGo/migrations/000014_finance_categories_and_incomes.up.sql), [down](file:///Users/miko/MyProduction/AlanGo/migrations/000014_finance_categories_and_incomes.down.sql))**:
  - Созданы таблицы `arena_finance_categories` (пользовательские категории со `scope` `'both' | 'income' | 'expense'`) и `arena_incomes` (ручные поступления арены); в `arena_expenses` снято жёсткое ограничение фиксированных категорий и добавлена связь `category_id`.
- **Go-бэкенд ([internal/sport/finance.go](file:///Users/miko/MyProduction/AlanGo/internal/sport/finance.go), [internal/router/router.go](file:///Users/miko/MyProduction/AlanGo/internal/router/router.go))**:
  - Добавлены `GET/POST/DELETE /api/business/finance/categories`, `POST/DELETE /api/business/incomes` и поддержка общих категорий в `CreateOwnExpense`; в `GetFinanceReport` объединены выручка от броней и ручные доходы (`booking_revenue`, `manual_income_total`, `income_categories`, `incomes`, `custom_categories`).
- **Мобильный экран финансов ([income.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/income.tsx), [businessCrmData.ts](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/businessCrmData.ts), [locales/{ru,en,kk}.ts](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/locales/ru.ts))**:
  - Добавлена единая модалка добавления операции с переключателем **Доход / Расход**, выбором стандартных и общих пользовательских категорий, созданием/удалением категорий на месте (`+ Категория`), а также списком и разбивкой прочих доходов на экране «Обзор и доходы».

### 💰 Улучшения учёта финансов и оплаты ручных броней (2026-11-29)
- **Нативный пикер даты расхода и точный Share-отчёт ([income.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/income.tsx), [locales/{ru,en,kk}.ts](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/locales/ru.ts))**: текстовое поле даты в модалке «Добавить расход» заменено на встроенный нативный `DateTimePicker (mode="date")`, а в тексте экспорта для периода «За всё время» исправлен ключ `income.periodAll`.
- **Выбор оплаты при ручной записи ([ManualBookingModal.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/ManualBookingModal.tsx))**: добавлены чипы статуса оплаты («Не оплачено» / «Предоплата 2 000 ₸» / «Оплачено 100%») с автоматическим вызовом `updateBookingPayment` сразу после создания брони.

### 🎨 Переключатель иконки приложения в Настройках iOS (версия `1.0.0`, билд `14`) (2026-11-27)
- **Тёмная иконка по умолчанию ([app.json](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json))**: `ios.icon` переключён с `{ light, dark, tinted }` обратно на `"./assets/icon.png"` (тёмная иконка по умолчанию для App Store / TestFlight и домашнего экрана); `ios.buildNumber` поднят `13` → `14`.
- **Альтернативная светлая иконка и нативный модуль ([withAlternateAppIcons.js](file:///Users/miko/MyProduction/AlanGo/ui/mobile/plugins/withAlternateAppIcons.js), [appIcon.ts](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/appIcon.ts))**: добавлен Expo config plugin, подключающий `AlanGoLight.appiconset` (`assets/light_icon.png`) через `ASSETCATALOG_COMPILER_ALTERNATE_APPICON_NAMES` и Objective-C модуль `AlanGoIconModule` (`UIApplication.setAlternateIconName` / `getAlternateIconName`).
- **Экран настроек ([settings/index.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/settings/index.tsx), [locales/{ru,en,kk}.ts](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/locales/ru.ts))**: добавлен блок **«Иконка приложения»** для выбора «Тёмная (по умолчанию)» или «Светлая (дополнительная)» с безопасной обработкой для `Expo Go`.
- **Нативная iOS-синхронизация (`expo prebuild --platform ios --clean` + `pod install`)**: применены конфиги Firebase Push (`RNFBApp`, `RNFBMessaging`, `GoogleService-Info.plist`), `withAlternateAppIcons`, `withUIScene` и билд `14`.

### 📱 Подготовка сборки iOS/Android (версия `1.0.0`, билд `13` / `versionCode 2`) (2026-11-27)
- [`ui/mobile/app.json`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json): `ios.buildNumber` `12` → `13`, `android.versionCode` `1` → `2` (`version`: `1.0.0`).
- [`ui/mobile/ios/AlanGo/Info.plist`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo/Info.plist): `CFBundleVersion` `12` → `13` (`CFBundleShortVersionString`: `1.0.0`).
- [`ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj): `CURRENT_PROJECT_VERSION` `12` → `13` и `MARKETING_VERSION` `1.0` → `1.0.0` (Debug и Release).

### 🚀 Деплой бэкенда и Firebase Push на VPS (2026-11-27)
- **Бэкап базы перед деплоем**: `/root/backups/alango/alango_backup_20261127_131706.sql.gz` (`pg_dump -U postgres alango`, проверен `gzip -t` и маркер `-- PostgreSQL database dump complete`).
- **Выкатка и конфигурация**:
  - Локально собран статический бинарник Linux amd64 (`CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -buildvcs=false -o bin/server ./cmd/app`, предыдущий сохранён в `/root/AlanGo/bin/server.prev`).
  - В `/root/AlanGo/.env` (бэкап `.env.bak-20261127`) прописан `FIREBASE_SERVICE_ACCOUNT_PATH=/app/config/alango-27ee7-firebase-adminsdk-fbsvc-5f421e1d14.json`, в `CRON_JOBS` добавлены воркеры `upcoming_booking_reminders` и `due_business_reminders`.
  - Контейнер `alango-api` пересоздан через `docker compose up -d --no-build --no-deps app` (снимок отката `alango-app:pre-20261127`, актуальный образ `alango-app:latest`).
- **Проверка на проде**:
  - Применена миграция `000013_crm_finance_reminders_push` (`schema_migrations`: `version = 13`, `dirty = f`), таблица `arena_clients` заполнена бэкфиллом (`10` записей).
  - В логах `alango-api`: `push: Firebase Cloud Messaging configured (project=alango-27ee7)`.
  - Проверены эндпоинты `https://alango.78.140.223.90.sslip.io`: `/api/arenas`, `/api/halls` → `200`, неавторизованные `/api/profile/push-status`, `/api/business/{finance,clients,reminders,broadcasts}`, `/api/admin/broadcasts` → `401`, авторизованные GET-запросы → `200` (`fcm_configured: true`).

### 🔥 Firebase Push (FCM v1 + APNs для `alango-27ee7`) (2026-11-27)
- **Firebase-конфиги и автообнаружение ключа ([config/config.go](file:///Users/miko/MyProduction/AlanGo/config/config.go))**:
  - В `ui/mobile/` подключены `GoogleService-Info.plist` (`kz.alango.app`) и `google-services.json` (`kz.alango.app`) от проекта `alango-27ee7`; сервисный ключ `alango-27ee7-firebase-adminsdk-*.json` размещён в `config/` и подключён в локальный `.env`, а `config.NewConfig` дополнен автопоиском `*-firebase-adminsdk-*.json` в `config/` и корне проекта.
- **Мобильный клиент ([package.json](file:///Users/miko/MyProduction/AlanGo/ui/mobile/package.json), [app.json](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json), [withRNFirebaseDisableSPM.js](file:///Users/miko/MyProduction/AlanGo/ui/mobile/plugins/withRNFirebaseDisableSPM.js), [lib/push.ts](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/push.ts), [app/_layout.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/_layout.tsx))**:
  - Установлены `@react-native-firebase/app`, `@react-native-firebase/messaging` и `expo-build-properties` (`useFrameworks: "static"`), добавлен Podfile-плагин `withRNFirebaseDisableSPM` (по схеме Vison).
  - Клиентская регистрация пушей переведена на нативный FCM-токен (`getToken`, `onTokenRefresh`, `onMessage`, `onNotificationOpenedApp`, `getInitialNotification`) с безопасным пропуском в `Expo Go` / web (`TurboModuleRegistry.get("NativeRNFBTurboApp")`) и сохранением Expo Push как fallback.

### 🚀 Системные Push-уведомления, рассылки, единая CRM, расходы и напоминания (2026-11-27)
- **Миграция `000013_crm_finance_reminders_push` ([up](file:///Users/miko/MyProduction/AlanGo/migrations/000013_crm_finance_reminders_push.up.sql), [down](file:///Users/miko/MyProduction/AlanGo/migrations/000013_crm_finance_reminders_push.down.sql))**:
  - Добавлены `users.marketing_push_enabled`, `bookings.reminder_sent_at`, связующая таблица `arena_clients` (автобэкфилл из `bookings` + связь с `users` без дублирования данных), таблицы `arena_expenses`, `arena_reminders` и `broadcast_campaigns`.
- **Системные Push-уведомления ([internal/push/service.go](file:///Users/miko/MyProduction/AlanGo/internal/push/service.go), [lib/push.ts](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/push.ts), [app/_layout.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/_layout.tsx))**:
  - Убрана блокирующая заглушка dev-режима для Expo-токенов, добавлена пакетная отправка `SendBatch`, поддержка `EXPO_ACCESS_TOKEN`, автоочистка протухших токенов (`DeviceNotRegistered` / FCM `UNREGISTERED`), эндпоинты `GET /api/profile/push-status` и `POST /api/profile/push-test`, deep-link маршрутизация по клику на уведомление и live-обновление списка через WebSocket в [notifications.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/notifications.tsx).
- **Рассылки ([internal/notification/broadcast.go](file:///Users/miko/MyProduction/AlanGo/internal/notification/broadcast.go), [app/settings/index.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/settings/index.tsx))**:
  - Добавлены платформенные рассылки (`POST/GET /api/admin/broadcasts` + модалка для `admin` в настройках), рассылки бизнеса по своей базе (`POST/GET /api/business/broadcasts`), переключатель согласия `marketing_push_enabled` в настройках и рабочая cron-задача удержания `SendRetentionReminders`.
- **Единая CRM без дублирования ([internal/sport/clients.go](file:///Users/miko/MyProduction/AlanGo/internal/sport/clients.go), [app/business/clients.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/clients.tsx))**:
  - При `CreateBooking` клиенты автоматически связываются в `arena_clients` по `(arena_id, phone_key)` и `user_id`; реализованы `GET/POST /api/business/clients`, `PATCH /api/business/clients/{id}` (сегмент, теги, постоянные заметки), `GET /api/business/clients/{id}/bookings`, бейджи Push-доступности и долга.
- **Доходы и расходы (P&L) ([internal/sport/finance.go](file:///Users/miko/MyProduction/AlanGo/internal/sport/finance.go), [app/business/income.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/income.tsx))**:
  - Реализованы `GET /api/business/finance`, `POST/DELETE /api/business/expenses`, учёт фактически полученных денег (`collected_amount`), дебиторки (`unpaid_amount`), чистой прибыли (`net_profit`), расчёта загрузки по реальному расписанию залов и вкладка расходов с категориями на мобильном экране.
- **Напоминания и автопилот ([internal/sport/reminders.go](file:///Users/miko/MyProduction/AlanGo/internal/sport/reminders.go), [internal/worker/scheduler.go](file:///Users/miko/MyProduction/AlanGo/internal/worker/scheduler.go), [app/business/reminders.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/reminders.tsx))**:
  - Добавлены cron-воркеры `upcoming_booking_reminders` (клиенту за ≤2 ч до игры) и `due_business_reminders` (владельцу по задачам с Push), серверный сбор умных операционных подсказок (заявки `pending`, доплата по играм, «спящие» клиенты >30 дней) и экран задач с выбором времени через `TimePickerField`.

### 📱 Нативная iOS-сборка `kz.alango.app` (2026-11-27)
- **CocoaPods ([Podfile.lock](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/Podfile.lock))**: выполнен `pod install` в `ui/mobile/ios` (подключён `RNDateTimePicker 9.1.0`, синхронизированы 117 зависимостей / 125 подов, без запуска `expo prebuild`).
- **Сборка и проверка на симуляторе**: собрана свежая конфигурация `Release` (`iphonesimulator`, `arm64`) `AlanGo.xcworkspace` и установлена на `iPhone 17 Pro`; подтверждены отображение нативных кнопок **«Вход с Apple»** и **«Войти через Google»** на экране входа и работа нативного пикера времени `TimePickerField` в `kz.alango.app`.

### 🕒 Нативный iOS-пикер выбора времени в `ui/mobile/` (2026-11-26)
- **Зависимости (`ui/mobile/package.json`)**:
  - Установлен `@react-native-community/datetimepicker` (`9.1.0`) через `npx expo install` с конфигурационным плагином для нативного UIKit-пикера времени.
- **Компонент `TimePickerField` и `NativeTimePickerPanel` ([TimePickerField.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/TimePickerField.tsx))**:
  - Реализован переиспользуемый компонент выбора времени `HH:MM` с нативным барабаном `DateTimePicker (mode="time", display="spinner")` в 24-часовом формате, поддержкой светлой/тёмной темы и локализации (`Cancel` / `Done` / быстрая кнопка `24:00` для времени закрытия).
  - Предусмотрен встроенный режим `inline` (`NativeTimePickerPanel`) для использования внутри уже открытых модальных окон iOS без наложения двух `<Modal>`.
- **График работы залов ([schedule.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/(cabinet)/schedule.tsx))**:
  - Заменены ручные `TextInput` поля на нативный `TimePickerField`: время открытия (`startTime`), время закрытия (`endTime` с кнопкой `24:00`), верхняя/нижняя границы и отсечка каскадного шага (`cascadeInitialEndTime`, `cascadeSecondBoundaryTime`, `cascadeCutoffTime`).
- **Режим работы комплекса ([profile.tsx](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/(cabinet)/profile.tsx))**:
  - Отображаемое время открытия/закрытия внутри модалки «Режим работы» сделано кликабельным для выбора точного времени через встроенный нативный iOS-пикер (`NativeTimePickerPanel`), с сохранением кнопок шага ±30 мин и автоматической синхронизацией `hoursText`.

### ⌨️ Адаптация форм и модальных окон `ui/mobile/` под экранную клавиатуру (2026-11-26)
- **Экраны авторизации и графика (`app/login.tsx`, `app/register.tsx`, `app/forgot-password.tsx`, `app/apple-name.tsx`, `app/business/(cabinet)/schedule.tsx`)**:
  - Добавлены обёртки `KeyboardAvoidingView (behavior="padding" на iOS)` и `ScrollView` с `keyboardShouldPersistTaps="handled"` и `keyboardDismissMode="on-drag"`, а также увеличен нижний отступ скролла (`spacing.bottomScrollPadding`) на экране графика работы, чтобы нижние поля (пароль, время работы, границы каскада) и кнопки отправки не перекрывались клавиатурой.
- **Модальные окна (`components/CityPickerModal.tsx`, `components/PaymentModal.tsx`, `components/EditBookingModal.tsx`, `components/RejectBookingModal.tsx`)**:
  - В `CityPickerModal` подключён `KeyboardSheetView` со сжатием списка городов по высоте над клавиатурой (`minHeight: "40%"`).
  - В `PaymentModal`, `EditBookingModal` и `RejectBookingModal` добавлены внутренние `ScrollView (keyboardShouldPersistTaps="handled")` и ограничение `maxHeight: "90%"` (или `"85%"`) для защиты от обрезания шапки на компактных экранах.
- **Списки с верхним поиском (`app/(tabs)/index.tsx`, `app/(tabs)/items.tsx`, `app/(tabs)/events.tsx`, `app/arenas.tsx`, `app/business/clients.tsx`)**:
  - Добавлены `keyboardShouldPersistTaps="handled"` и `keyboardDismissMode="on-drag"`, чтобы карточки открывались с первого нажатия при активной клавиатуре.

### 🗄️ Исправления по аудиту базы данных PostgreSQL (2026-11-26)
- **Миграция `000012_db_hardening` ([000012_db_hardening.up.sql](file:///Users/miko/MyProduction/AlanGo/migrations/000012_db_hardening.up.sql), [.down.sql](file:///Users/miko/MyProduction/AlanGo/migrations/000012_db_hardening.down.sql))**:
  - В `bookings` нормализованы legacy-даты (`'Сегодня'` / `'Завтра'` → `YYYY-MM-DD`), добавлены `CHECK`-ограничения (`chk_bookings_date_iso`, `chk_bookings_time_format`, `chk_bookings_status`, `chk_bookings_duration_pos`, `chk_bookings_paid_nonneg`) и составной индекс `idx_bookings_user_status (user_id, status, created_at DESC)`.
  - В `subscription_requests` типы `id` и `user_id` выровнены до `BIGINT`, очищены «осиротевшие» строки и дубли `pending`-заявок, добавлен `FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE`, удалён дублирующий индекс `idx_subscription_requests_user_id` и добавлен частичный `UNIQUE INDEX uq_subscription_requests_user_pending`.
  - В `client_ratings` добавлен `FOREIGN KEY (arena_id) REFERENCES arenas(id) ON DELETE CASCADE`.
  - В `users` регистрозависимый индекс `idx_users_email_lower` заменён на `UNIQUE INDEX uq_users_email_lower (LOWER(email))`.
  - В `arenas` добавлен функциональный частичный индекс `idx_arenas_city_district_lower (LOWER(city), LOWER(district)) WHERE hidden = false`, в `hall_schedules` и `arena_schedules` удалены дублирующие одиночные индексы (`idx_hall_schedules_hall`, `idx_schedules_arena`).
- **Бэкенд и пул подключений (`internal/database/`, `internal/subscription/`, `internal/sport/`, `internal/audit/`, `internal/worker/`)**:
  - `database.BuildDSN`: добавлены таймауты PostgreSQL (`connect_timeout=5`, `statement_timeout=15000`, `lock_timeout=5000`, `idle_in_transaction_session_timeout=30000`).
  - `subscription.Service.CreateRequest`: обёрнут в транзакцию с `SELECT ... FOR UPDATE`; из `Get()` убран скрытый write-on-read `UPDATE`; из `SubscriptionRequest` убран лишний тег `index`.
  - `sport.Service`: добавлено экранирование `escapeLike` в `ListArenas` / `ListHalls` и безопасный потолок `defaultBookingsLimit = 200` в `ListBookings`.
  - `audit.Service.trim`: заменён `NOT IN` на быстрый keyset-DELETE по `(created_at, id)` с таймаутом контекста 5s.
  - `worker.Scheduler`: добавлена суточная задача `cleanup_old_records` (очистка `app_analytics_events` старше 90 дней и прочитанных `notifications` старше 180 дней).
- **Инфраструктура (`docker/docker-compose.server.yaml`)**:
  - Добавлен сервис автоматических ежедневных бэкапов `db-backup` (`prodrigestivill/postgres-backup-local:15`) с ротацией (14 дней / 4 недели / 3 месяца) в `/root/backups/alango/`.

### 🛡️ Комплексный аудит и усиление безопасности (2026-11-25)
- **Go-бэкенд (`internal/sport/`, `internal/router/`, `internal/user/`, `internal/telegram/`, `internal/item/`, `config/`)**:
  - `CreateBooking` и `UpdateBookingDetails`: добавлены ограничения длины полей (`ClientName <= 120`, `ClientPhone <= 50`, `Notes <= 1000` рун) и лимит активных `pending`-броней (`<= 5` на пользователя или нормализованный номер телефона гостя) с возвратом `429 Too Many Requests`.
  - `RateLimiter` (`internal/router/ratelimit.go`): устранён fail-open при `rdb == nil` или ошибках Redis — добавлен потокобезопасный in-memory fixed-window fallback с ограничением размера кэша; на `POST /api/analytics/events` подключён `rl.PublicForm("analytics", ...)`.
  - Аутентификация и brute-force (`internal/user/bruteforce.go`, `signup.go`, `password_reset.go`): добавлен in-memory fallback для блокировки логина и cooldown/счётчиков отправки писем, а также явные проверки `h.Redis == nil` для fail-closed хранения токенов регистрации и сброса пароля.
  - `POST /api/business/telegram/notify` (`internal/telegram/handler.go`, `internal/sport/ownership.go`): обязательная проверка владения ареной через `OwnArenaTitle(ctx, userID)`, принудительная подстановка реального названия арены и обрезка длины полей.
  - `POST /api/items/{id}/image` (`internal/item/handler.go`): проверка существования и владения объявлением (`GetByID` + `existing.UserID != userID`) перенесена до разбора multipart и вызова `SaveImage`.
  - `config/config.go` и `router.go`: в production-режиме (`COOKIE_SECURE=true`) отключён дефолтный пароль `dev-metrics-password` для `/metrics`; при пустом `METRICS_PASSWORD` маршрут `/metrics` не регистрируется (`404`).
- **Инфраструктура (`docker/Caddyfile`, `docker/web/Dockerfile`, `docker/docker-compose.server.yaml`, `.gitignore`)**:
  - В `docker/Caddyfile` заблокирован внешний доступ к `/metrics` (`404`) и добавлены security-заголовки (`Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `-Server`).
  - В `docker/web/Dockerfile` процесс Next.js переведён на непривилегированного пользователя `node`.
  - В `docker/docker-compose.server.yaml` healthcheck Redis переведён с флага CLI `-a` на переменную окружения `REDISCLI_AUTH`.
  - В `.gitignore` добавлена директория `/build-test/`.
- **Web-клиент (`ui/web/src/lib/`, `ui/web/src/app/register/page.tsx`)**:
  - Удалено хранение `access_token` и `refresh_token` в `localStorage` (`lib/auth.ts`): `access_token` хранится только в памяти, а обновление сессии выполняется через `HttpOnly` cookie с `credentials: "include"` и single-flight мьютексом `refreshPromise` (`lib/api.ts`) для предотвращения `ReuseDetectedError`.
  - В `lib/user.ts` и `app/register/page.tsx` форма и клиент адаптированы под двухшаговую регистрацию Go-бэкенда (`POST /api/register` + `POST /api/register/verify` + `POST /api/register/resend`) и схему `user_info`.
- **Мобильный клиент (`ui/mobile/app/map.tsx`, `ui/mobile/app.json`, `ui/mobile/ios/AlanGo/Info.plist`)**:
  - Добавлена экранизация JSON (`<` -> `\u003c`, разделители строк) и HTML-атрибутов при инъекции данных площадок и локализации в `<script>` и HTML WebView карты.
  - Заменён глобальный `NSAllowsArbitraryLoads: true` на `NSAllowsLocalNetworking: true` для iOS ATS.

### 📱 Аудит и исправления мобильного клиента `ui/mobile/` (2026-11-25)
- **Сессии, безопасность и аналитика (`lib/auth.ts`, `lib/api.ts`, `lib/user.ts`, `lib/registration.ts`, `lib/analytics.ts`)**:
  - Изолированы гостевые/демо-токены (`mock_jwt_token_*`): добавлены `isMockToken()` и `hasRealSession()`, `getToken()` больше не удаляет истёкший токен из хранилища, а `api.ts` не отправляет mock Bearer и не сбрасывает сессию при `401` без реальной авторизации (исправлен автосброс гостевых/staff-сессий в `LiveMatchIsland.tsx`, `(tabs)/profile.tsx`, `(tabs)/notifications.tsx`, `sportRentData.ts`).
  - Унифицирован полный выход из аккаунта (`logout()` / `logoutCurrentSession()`): очистка `PUT /api/profile/push-token`, отзыв `refresh_token` через `POST /api/logout` и `clearSession()`; подключён также в бизнес-профиле (`app/business/(cabinet)/profile.tsx`).
  - Исправлен контракт `lib/analytics.ts` под Go-бэкенд: `trackEvent` отправляет `event_type`, `target_type`, `target_id`, `source`, `device_id`; `startOnlineHeartbeat` передаёт постоянный `guest_id` и `path`.
- **Реальные данные, Главная, отмена брони и таймзона (`app/(tabs)/index.tsx`, `app/hall/[id].tsx`, `app/arena/[id].tsx`, `app/my-bookings.tsx`, `lib/sportRentData.ts`, `lib/notifications.ts`)**:
  - На Главной блок «Популярные залы» переведён с устаревшего `listPublicItems()` (`/api/items` и `MOCK_SPORT_VENUES`) на реальные залы из `getArenasWithHalls()`, убрана мёртвая модалка быстрого бронирования, а лайки объединены через единый `lib/favorites.ts` (`alango_favorite_halls`).
  - Убрана тихая подмена на демо-объекты и моки: в `hall/[id].tsx` и `arena/[id].tsx` удалены фоллбэки на `INITIAL_HALLS[0]` / `INITIAL_ARENAS[0]` (добавлено состояние «не найдено» с кнопкой возврата); в `lib/user.ts`, `lib/notifications.ts` и `lib/sportRentData.ts` удалены подмены пустых списков/ошибок на `MOCK_ME`, `MOCK_NOTIFICATIONS`, `INITIAL_ARENAS`/`INITIAL_HALLS`/`INITIAL_BOOKINGS`; добавлена инвалидация `nearestSlotsCache` после бронирования/переноса/отмены.
  - В `app/my-bookings.tsx` добавлена кнопка отмены активной брони клиентом (`PATCH /api/bookings/{id}/status` со статусом `cancelled`) и добавлены ключи локализации в `lib/locales/{ru,en,kk}.ts`.
  - Календарные даты/проверки в `sportRentData.ts` (`isoDate`, `formatLocalDateISO`, `getMyActiveBooking`) и `my-bookings.tsx` переведены на время Астаны (`UTC+5`).
- **Push, Realtime, CRM и Дизайн-система (`lib/push.ts`, `lib/pushNotificationsService.ts`, `lib/realtime.ts`, `app/_layout.tsx`, `components/GlassSurface.tsx`, экраны и компоненты)**:
  - Удалена ссылка на отсутствующую зависимость `@react-native-firebase/messaging` в `push.ts`, устранён конфликт второго `setNotificationHandler` в `pushNotificationsService.ts`, добавлен guard от параллельной регистрации и привязка `initPushNotifications` / `connectRealtime` / `disconnectRealtime` к `subscribeAuth` в `_layout.tsx`; в `realtime.ts` устранено переподключение после `disconnectRealtime()`.
  - В `income.tsx` и `clients.tsx` загрузки обёрнуты в `try/finally`, в `businessCrmData.ts` клиенты без телефона больше не сливаются под общим `+7 (700) 000-00-00`, в `business/(cabinet)/_layout.tsx` синхронизировано название первой вкладки с `_layout.ios.tsx` (`venueType === "single"`).
  - Во всём UI заменены 65 некорректных foreground-токенов `c.background` поверх `c.primary` на `c.onPrimary`; экран `apple-name.tsx` и 70 захардкоженных dark HEX-цветов переведены на семантические токены `usePalette()`, в `GlassSurface.tsx` добавлена поддержка светлой темы (`systemChromeMaterialLight`), локализованы строки геолокации в `ios/AlanGo/Info.plist`, обновлён `scripts/build_testflight.sh` и добавлен `.easignore`.
- **Проверено**: `./node_modules/.bin/tsc --noEmit` (0 ошибок), 100% паритет ключей локализации (`1241` ключ в `ru`/`en`/`kk`), `Remaining color c.background count: 0`.

### 🔒 Аудит и исправления безопасности, надёжности и бизнес-логики бэкенда (2026-11-24)
- **Авторизация и маршрутизация (`internal/router/`, `internal/auth/`, `internal/subscription/`)**:
  - Подключён `auth.RequireAdminType` на `/api/admin/*`; эндпоинты `/api/admin/analytics/funnel|online|traffic` перенесены под админ-авторизацию, `/api/analytics/heartbeat` обёрнут в `optionalAuth`.
  - Эндпоинты `/api/business/telegram/notify` и `/api/business/telegram/status` защищены `AuthMiddleware` + `auth.RequireRole("business", ...)`.
  - `ApproveRequest` и `RejectRequest` в `internal/subscription/service.go` переведены в транзакцию с `SELECT ... FOR UPDATE`; убран лишний `AutoMigrate` из `NewService`.
  - В `AuthMiddleware` проверка blacklist при ошибке Redis переведена в режим fail-closed (`503`), добавлено кеширование `IsActive` в Redis с инвалидацией при удалении аккаунта; в `withCORS` добавлен `Vary: Origin`.
- **Rate limiting, Trusted Proxy и Redis-атомарность (`internal/netutil/`, `internal/router/ratelimit.go`, `config/config.go`, `internal/auth/refresh.go`, `internal/user/signup.go`)**:
  - Настройки rate limit (`RATE_LIMIT_MAX` и др.) и `TRUSTED_PROXIES` перенесены в `config.Config`, чтобы загружаться после `godotenv.Load()`.
  - Добавлен `netutil.TrustedProxyChecker`: `X-Forwarded-For` учитывается только от доверенных прокси-подсетей (защита от спуфинга IP), применён в `ratelimit`, `audit` и `analytics`.
  - Добавлен rate limit на `POST /api/register/verify`; счётчик попыток ввода кода переведён на атомарный `INCR` в Redis, а удаление pending-регистрации выполняется только после успешного создания пользователя.
  - `RotateRefreshToken` переведён на атомарный Redis Lua-скрипт; в `AppleVerifier.keyForKid` добавлен `singleflight` и ограничение срока fallback-кеша (24 часа).
- **Домен `sport`, пользователи и удаление аккаунта (`internal/sport/`, `internal/user/`, `internal/item/`)**:
  - В `PATCH /api/bookings/{id}/status` клиенту-создателю брони разрешена её отмена (`status = "cancelled"`) с уведомлением владельца арены.
  - Устранены гонки: `AddHallPhoto`/`RemoveHallPhoto` используют `SELECT ... FOR UPDATE` на `halls`, `RescheduleBooking` блокирует строку `bookings`, `CreateBooking` повторяет генерацию `booking_code` при конфликте уникальности.
  - Публичные `GET /api/arenas/{id}`, `GET /api/arenas/{id}/schedule`, `GET /api/halls/{id}`, `GET /api/halls/{id}/schedule`, `GET /api/halls/{id}/availability` скрывают `hidden = true` арены и неактивные залы; владелец может редактировать арену/залы только при активном бизнес-режиме (`role == 'business'`).
  - В `UpdateArena` защищены `ImageURL`, `HallsCount`, `MinPricePerHour` и провалидированы длины полей; в `CreateHall` запрещены отрицательные цены, невалидные статусы, проверяется лимит залов по тарифу (`standard` — 2, `pro` — 10, `vip` — безлимит) и синхронизируются `halls_count` и `min_price_per_hour`; в `SaveArenaSchedule` добавлена валидация расписания; в `GetBusinessDashboard` `today_revenue` рассчитывается строго за текущую дату по `venueTZ`; в `ListBookings` при `?my=true` без токена возвращается `401` и добавлен лимит выборки.
  - При `DELETE /api/profile` арена пользователя скрывается (`hidden = true`, `owner_id = NULL`), а её загруженные файлы (`logo_url`, `image_url`, `halls.photos`) удаляются с диска; добавлена валидация длин полей и URL изображений в `Register`, `UpdateProfile` и `item.Create`/`Update`.
- **Воркер, почта, аналитика, загрузки и Docker (`internal/worker/`, `internal/mail/`, `internal/analytics/`, `internal/upload/`, `docker/`)**:
  - В `CheckExpiredSubscriptions` исправлен SQL-запрос (`plan_expires_at` вместо несуществующих `valid_until`/`updated_at`).
  - В `mail.Sender` адрес `MAIL FROM` извлекается через `net/mail.ParseAddress`, добавлен заголовок `To`, запрещена отправка `AUTH` без `STARTTLS` на нелокальных хостах.
  - В `analytics.Service` реализован отчёт `GetTrafficReport` для `24h`/`7d`/`30d` по данным Redis и `traffic_hourly_stats`, добавлено ограничение длин в `TrackEvent`.
  - В `upload.SaveImage` добавлена очистка неполного файла при ошибке копирования и жёсткое ограничение чтения `MaxUploadSize`; удалён неиспользуемый `internal/upload/s3.go`.
  - В `docker/docker-compose.server.yaml` и `docker/app/Dockerfile` пароли БД/Redis вынесены в `.env`, добавлен непривилегированный пользователь `app`, синхронизирован дефолт `APPLE_BUNDLE_IDS=kz.alango.app`.
- **Проверено**: `go vet ./...`, `go test -race -v ./...` и кросс-компиляция `CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o /tmp/alango-server ./cmd/app`.

### 📅 Отображение работающих залов в «Графике работы по дням» на экране арены (2026-11-20)
- **`ui/mobile/app/arena/[id].tsx`**: для каждого зала арены параллельно загружается индивидуальный график (`getHallSchedule`, с fallback на общий график арены). В блоке «График работы по дням» (Понедельник–Воскресенье) для каждого дня построчно на всю ширину (название зала слева, время работы справа, без рамок — только нижний разделитель между днями) отображаются только **работающие** в этот день залы; закрытые в этот день залы не выводятся, а если не работает ни один зал — отображается «Выходной».
- **Проверено**: `npx tsc --noEmit` (0 ошибок), `git diff --check` (0 замечаний); в iOS Simulator (`Expo Go`) проверено на экране `Miras Arena` с разными графиками и выходными днями по залам.

### 📌 Фиксированная кнопка «Назад» на экране зала (2026-11-20)
- **`ui/mobile/app/hall/[id].tsx`**: верхняя панель с кнопками «Назад», «Поделиться» и «Избранное» (`floatingTopBar`) вынесена из `PhotoGallery` / `ScrollView` на уровень `SafeAreaView` с `zIndex: 10`, `pointerEvents="box-none"` и `top: insets.top + 12` (`useSafeAreaInsets`), чтобы кнопки всегда оставались закреплены сверху при прокрутке страницы вниз.
- **Проверено**: `npx tsc --noEmit` (0 ошибок), `git diff --check` (0 замечаний); в iOS Simulator (`Expo Go`) проверена прокрутка экрана зала вниз — кнопка «Назад» остаётся сверху слева и возвращает на предыдущий экран.

### ✨ Плавный спуск модальных шитов синхронно с клавиатурой (2026-11-20)
- **`ui/mobile/components/KeyboardSheetView.tsx`**: создан компонент-обёртка для нижних модалок, который синхронно с `keyboardWillShow` / `keyboardWillHide` на iOS (и `keyboardDidShow` / `keyboardDidHide` на Android) анимирует `paddingBottom` через `Animated.timing` с длительностью `event.duration` и кривой клавиатуры iOS — убран пустой зазор и резкое падение шита вниз при скрытии клавиатуры.
- **Подключён в модалках**: `app/hall/[id].tsx`, `ManualBookingModal.tsx`, `EditBookingModal.tsx`, `RejectBookingModal.tsx`, `PaymentModal.tsx`, `app/business/staff.tsx`, `app/business/(cabinet)/halls.tsx`, `app/business/(cabinet)/profile.tsx`.
- **Проверено**: `npx tsc --noEmit` (0 ошибок), `git diff --check` (0 замечаний); в `Expo Go` проверены фокус и снятие фокуса в «Заявка на бронь» (финальную плавность с экранной клавиатурой рекомендуется проверить с `⌘K` в окне симулятора).

### ⌨️ Скрытие клавиатуры по тапу вне поля ввода (2026-11-20)
- **`ui/mobile/app/hall/[id].tsx`**: в окне «Заявка на бронь» добавлен `Keyboard.dismiss()` по тапу на шапку и область контента вне `TextInput` (`Pressable` с `accessible={false}`), а также `keyboardDismissMode="on-drag"`.
- **Остальные модалки и экраны с формами**: добавлен `Keyboard.dismiss()` по тапу вне полей ввода (и `keyboardDismissMode="on-drag"` для скролл-форм) в `ManualBookingModal.tsx`, `EditBookingModal.tsx`, `RejectBookingModal.tsx`, `PaymentModal.tsx`, `settings/account.tsx`, `login.tsx`, `register.tsx`, `forgot-password.tsx`, `apple-name.tsx`, `business/staff.tsx`, `business/(cabinet)/halls.tsx`, `business/(cabinet)/profile.tsx`.
- **Проверено**: `npx tsc --noEmit` (0 ошибок), `git diff --check` (0 замечаний); в iOS Simulator (`Expo Go`) проверено снятие фокуса с поля «Телефон» при тапе на карточку сводки в «Заявка на бронь».

### ⌨️ Защита от перекрытия полей ввода клавиатурой в модалках (2026-11-20)
- **`ui/mobile/app/hall/[id].tsx`**: нижний шит «Заявка на бронь» обёрнут в `KeyboardAvoidingView` (`behavior={Platform.OS === "ios" ? "padding" : "height"}`) и `ScrollView` (`keyboardShouldPersistTaps="handled"`, `maxHeight: "90%"`), чтобы при открытии текстовой и цифровой клавиатуры поля «Имя», «Телефон» и кнопка «Отправить заявку» поднимались над клавиатурой и не перекрывались.
- **Остальные модалки с `TextInput`**: добавлены `KeyboardAvoidingView` (и `keyboardShouldPersistTaps="handled"` для скролл-областей) в `ManualBookingModal.tsx`, `RejectBookingModal.tsx`, `PaymentModal.tsx`, `app/business/staff.tsx` и `app/business/(cabinet)/halls.tsx`.
- **Проверено**: `npx tsc --noEmit` (0 ошибок), `git diff --check` (0 замечаний); в iOS Simulator (`Expo Go`) проверено открытие шита «Заявка на бронь» и фокус на поле «Телефон» (прокрутка с открытой экранной клавиатурой в embedded-симуляторе без отдельного окна `Simulator.app` не триггерилась через `Cmd+K` программно — поведение `KeyboardAvoidingView` + `ScrollView` стандартное для iOS).

### 🎨 Фирменная кастомная модалка вместо системного `Alert.alert` (бэклог №11, 2026-11-20)
- **`ui/mobile/lib/alert.ts` + `ui/mobile/components/AppAlertHost.tsx`**: добавлена глобальная система кастомных алертов `appAlert(title, message?, buttons?, options?)` с очередью уведомлений и автоматическим определением тона (`success`, `error`, `warning`, `info`, `destructive`). Карточка оформлена по `DESIGN_SYSTEM.md` и `usePalette()` (поддержка тёмной и светлой тем, `radii.modal = 24`, `radii.button = 14`, плавная spring-анимация, иконка-бейдж, горизонтальное/вертикальное размещение кнопок). На iOS рендерится через `FullWindowOverlay` (`react-native-screens`) поверх любых открытых модалок, на Android/Web — через `Modal`.
- **`ui/mobile/app/_layout.tsx` и `ui/mobile/lib/confirm.ts`**: смонтирован `<AppAlertHost />` в корневом layout, `confirmDestructive` переведён на `appAlert`.
- **Замена во всём приложении (`29` файлов в `ui/mobile/app/` и `ui/mobile/components/`)**: все вызовы системного `Alert.alert` (настройки аккаунта, карточка зала, авторизация, профиль, события, чат, бизнес-кабинет и модалки бронирования/оплаты) переведены на `appAlert`.
- **Проверено**: `npx tsc --noEmit` (0 ошибок), `rg` подтвердил отсутствие прямых вызовов `Alert.alert` вне fallback в `lib/alert.ts`; в iOS Simulator (`Expo Go`) проверены светлая и тёмная темы: «Выберите время» в `hall/[id]`, ошибка входа в `login`, подтверждение очистки кэша в `settings`, «Сохранено» в `settings/account`.

### 📱 Подготовка сборки iOS для TestFlight (билд 12)
- **Номер сборки → 12** (версия `1.0.0`):
  - `ui/mobile/app.json`: `ios.buildNumber = "12"`;
  - `ui/mobile/ios/AlanGo/Info.plist`: `CFBundleVersion = "12"` (ключ `NSMotionUsageDescription` на месте);
  - `ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj`: `CURRENT_PROJECT_VERSION = 12` (Debug и Release).
- **Синхронизация CocoaPods**: `Podfile.lock` и `Pods/Manifest.lock` полностью совпадают.
- **Что входит в билд 12**: доработанная светлая тема (`#F2F5F3`, белые карточки с тенью, `#172B25`, полупрозрачная нижняя навигация), светлая иконка и логотип, схемы залов (вид сверху) с размерами в разделе «О зале», 6 ближайших слотов, «Мои записи» и «Мои избранные», заявки на бронь.
- **Сборка в Xcode**: открыть `ui/mobile/ios/AlanGo.xcworkspace` → схема **AlanGo**, цель **Any iOS Device (arm64)** → **Product → Archive** → **Distribute App** → **App Store Connect** → **Upload**.

### 🎨 Доработка светлой темы
- **`ui/mobile/theme/palette.ts`**: основной фон обновлён на `#F2F5F3`, заголовки и основной текст — на `#172B25`, карточки `#FFFFFF` с тонкой рамкой `#DCE5DF` и хелпером мягкой тени `cardShadow(c)`.
- **`ui/mobile/app/(tabs)/index.tsx`, `profile.tsx`, `ui/mobile/components/VenueCard.tsx`, `ArenaCard.tsx`**: подключена мягкая тень `cardShadow(c)` для карточек в светлой теме.
- **`ui/mobile/components/TabBarGlassBackground.tsx`, `LiquidGlassTabBar.tsx`, `ui/mobile/app/(tabs)/_layout.ios.tsx`**: нижняя навигация в светлой теме сделана полупрозрачной (`rgba(255,255,255,0.86)` / `systemChromeMaterialLight`) с более чёткой рамкой и тенью для отделения от контента.

### 🎨 Иконка и логотип для светлой темы (бэклог №9, 2026-11-17)
- **Appearance-иконка приложения на iOS (`ui/mobile/app.json`)**: добавлен объект `ios.icon` с вариантами `light` (`./assets/light_icon.png` — светлое «стекло»), `dark` (`./assets/icon.png` — тёмное «стекло») и `tinted` (`./assets/icon.png`). Верхнеуровневый `icon` оставлен как fallback для Android и старых iOS. `assets/light_icon.png` приведён к 1024×1024 (`sips`, RGB без альфа-канала). Конфиг провалидирован `expo prebuild -p ios`: сгенерированный `ios/AlanGo/Images.xcassets/AppIcon.appiconset/Contents.json` содержит три записи с `appearances: luminosity = dark/tinted`, а дефолтная (светлая) `App-Icon-1024x1024@1x.png` соответствует `light_icon.png`.
- **Тема-зависимый логотип в шапке (`app/(tabs)/index.tsx`, `app/login.tsx`)**: прежний `assets/logo.png` — зелёно-красная «A» на тёмной плитке — в светлой теме выглядел чужеродно (тёмный тайл на светлом фоне). Добавлен `assets/logo_light.png` (та же «A» на прозрачном фоне, тёмная плитка удалена chroma-ключом с устранением тёмной каймы), источник логотипа выбирается через `isDark` из `useAppTheme()`: тёмная тема → `logo.png`, светлая → `logo_light.png`. Задействованы оба места использования логотипа (главная и экран входа).
- **Проверено в симуляторе (Expo Go, iPhone 17 Pro, iOS 27)**: логотип в шапке главной корректно переключается — в светлой теме чистая «A» без тёмной плитки, в тёмной теме прежний глиф; `tsc --noEmit` — 0 ошибок. **Не проверено на устройстве**: сама appearance-иконка приложения на домашнем экране (требует сборки нативного бинарника/dev-client с `pod install` — asset catalog проверен, бинарник не пересобирался). **Границы**: Android-иконка (`adaptiveIcon`) не менялась — у Android нет appearance-иконок iOS 18, светлый вариант для него — отдельная задача (монохромный themed-icon слой).

### 💎 Нативная Liquid Glass-навигация для кабинета бизнеса (бэклог №10, 2026-11-17)
- **Нативный таб-бар на iOS (`app/business/(cabinet)/_layout.ios.tsx`)**: кабинет бизнеса переведён на системный `NativeTabs` (`expo-router/unstable-native-tabs`) — тот же подход, что и клиентский `app/(tabs)/_layout.ios.tsx`, поэтому на iOS 26+ ОС рисует настоящий Apple Liquid Glass (плавающий стеклянный бар со «стеклянной линзой» на активной вкладке) вместо прежней JS-имитации. SF-иконки (`building.2`, `square.stack.3d.up`, `clock`, `calendar`, `person`), `tintColor={c.primary}`, нативный бейдж новых заявок на «Брони» (`usePendingCount`, рендерится только при `pending > 0`), динамический лейбл первой вкладки по `venueType` («Мой зал» / «Ваш комплекс»), `testID="biz-tab-*"` для Maestro.
- **Реструктуризация роутинга бизнес-раздела**: `NativeTabs` не умеет открывать скрытые табы, поэтому вкладки вынесены в группу `app/business/(cabinet)/` (`index`, `halls`, `schedule`, `bookings`, `profile`), а `app/business/_layout.tsx` стал `Stack`-навигатором. Вторичные CRM-экраны (`income`, `clients`, `staff`, `promotions`, `subscription`, `location`) остались на уровне `app/business/` и открываются `push` поверх табов — как клиентские `arena/[id]` и `hall/[id]` вне `(tabs)`. URL не изменились (`/business`, `/business/halls`, `/business/income` и т.д.), `router.push` не правился.
- **Android/web (`app/business/(cabinet)/_layout.tsx`)**: JS-капсула `BusinessGlassTabBar`. В `ui/mobile/components/LiquidGlassTabBar.tsx` обобщён `TabBarCapsule` (пропсы `config`, `badges`, `testIDPrefix`) и добавлен `BusinessGlassTabBar` (фильтр видимых вкладок, бейдж заявок, лейбл по `venueType`).
- **Нижние отступы экранов (`(cabinet)/index.tsx`, `halls.tsx`, `bookings.tsx`, `profile.tsx`)**: нижний отступ скролл-контента приведён к `spacing.bottomScrollPadding` (110px), как в клиентских экранах, чтобы контент не уходил под бар.
- **Проверено в симуляторе (dev-client, iOS 26)**: нативный Liquid Glass-бар в кабинете бизнеса, переходы между вкладками, `push` на вторичный экран «Финансы и выручка» и возврат, скрытие бейджа «Брони» при 0 заявок, лейбл «Мой зал» для `venueType=single` (`zal1@alan.kz`). Не проверено с живыми данными: ненулевой бейдж заявок и лейбл «Ваш комплекс» на аккаунте-комплексе `arena1@alan.kz`.

### 📋 Актуализация статусов бэклога (2026-11-17)
- **`docs/BACKLOG.md`**: по итогам ревизии со стороны пользователя отмечены как выполненные задачи №2 (медиа: баннер + галерея — реализовано иначе, задача закрыта), №3 (детализация спецификаций поля), №4 (расписание: разбивка по полям и времени), №5 (QA «Мои брони»), №6 (восстановление блока выбора фото в кабинете бизнеса), №8 (исправление редиректа в раздел «Заявки»). Задача №7 (заявочная система тарифа) ранее уже отмечена реализованной. Открытыми остаются №1 (календарь «Месяц ↔ Неделя»), №9 (иконка для светлой темы), №10 (Liquid Glass-навигация бизнес-аккаунта), №11 (замена нативных `Alert` на фирменные модалки). Дорожная карта `docs/ALANGO_ROADMAP.md` (фазы 1–5) подтверждена как полностью реализованная.

### 🐛 Визуальные и навигационные исправления по итогам аудита в симуляторе (2026-11-17)
- **Единый `<Modal>`-хост для модалок бронирований (`ui/mobile/app/business/bookings.tsx`, `BookingDetailsModal.tsx`, `RescheduleBookingModal.tsx`, `PaymentModal.tsx`, `EditBookingModal.tsx`, `RejectBookingModal.tsx`)**: заменён хрупкий `420ms`-таймер / `onDismiss`-хэндофф между несколькими iOS `<Modal>` на единый нативный `<Modal>` в `bookings.tsx` (через проп `useModal?: boolean`), что полностью устранило зависания/пропажи модалок при переходах `Подробнее → Оплата / Перенести / Контакты / Отклонить`; визуально проверено в симуляторе на всех переходах.
- **Заголовок `PaymentModal.tsx` и кнопка локации `business/location.tsx`**: в `PaymentModal.tsx` добавлен `flex: 1, minWidth: 0` для текстового блока подзаголовка (`numberOfLines={2}`) и `c.border` для рамки карточки — подзаголовок больше не налезает на кнопку `×`; в `business/location.tsx` добавлены горизонтальные отступы и `adjustsFontSizeToFit` для кнопки «Мое местоположение».
- **Профиль отдельного зала (`business/profile.tsx`)**: подписи обложки, графика, рейтинга, удобств и формы редактирования теперь учитывают `venueType=single`; вместо `★ 0 (0 отзывов)` показывается нейтральное состояние «Пока нет отзывов», цвет иконки логина переведён на семантический токен.
- **Семантические цвета (`notifications.tsx`, `business/halls.tsx`, `ManualBookingModal.tsx`)**: остаточные HEX/RGBA для активных состояний, предупреждений, оверлеев, границ и поверхностей заменены токенами палитры, чтобы элементы корректно выглядели в светлой и тёмной темах.
- **Убран дубль кнопки «+ Записать» (`BookingsCalendar.tsx`, `business/bookings.tsx`)**: в режиме «Календарь» больше не рисуется вторая кнопка поверх шапки экрана.
- **Поля пароля и экраны авторизации (`PasswordInput.tsx`, `login.tsx`, `register.tsx`, `forgot-password.tsx`)**: возвращены фон, рамка, высота 48 pt и контрастный цвет текста для поля пароля; в `register.tsx` переход обратно ко входу использует `router.back()` без наложения модалок; `forgot-password.tsx` переведён на семантические токены и `c.onPrimary`.
- **Карточка зала и арены (`hall/[id].tsx`, `arena/[id].tsx`)**: в `hall/[id].tsx` добавлен `SafeAreaView` (текст не заезжает под Dynamic Island при скролле), сетка удобств выровнена с отступом `gap` без пустоты посередине, слоты расписания выровнены по высоте и центру, убраны выдуманные отзывы при `reviewsCount === 0` и захардкоженное расстояние `2,4 км`, локализовано покрытие; в `arena/[id].tsx` добавлена заглушка обложки, скрыт `★ 0` без отзывов, убран безусловный баннер «Счастливые часы: -20%» и адаптированы подписи для одиночного зала.
- **Кабинет бизнеса, уведомления и карточки каталога (`business/_layout.tsx`, `business/halls.tsx`, `business/promotions.tsx`, `business/clients.tsx`, `notifications.tsx`, `my-bookings.tsx`, `VenueCard.tsx`, `EventCard.tsx`, `contactLinks.ts`, `app.json`)**: для одиночного зала вкладка называется «Мой зал» / заголовок «Ваш зал»; исправлен невидимый зелёный ползунок `Switch` в акциях; убраны `MOCK_NOTIFICATIONS` из начального состояния и фолбэка ошибок; убрано дублирование `arenaTitle` в «Моих записях»; улучшен перенос/обрезка бейджей в `VenueCard` и `EventCard`; `openWhatsApp` сперва пробует `whatsapp://send`, добавлен `LSApplicationQueriesSchemes` в `app.json`.

### ⏸️ Точка остановки (для продолжения тестирования)
- **Диагностика «Ошибка входа — Ошибка сети» в отдельном приложении `AlanGo` (`kz.alango.app`)**: подтверждено по системным логам симулятора (`NSURLErrorDomain -1004`), что установленная на симуляторе сборка `kz.alango.app` от 15 ноября запекла в `main.jsbundle` локальный URL `http://127.0.0.1:8099` (локальный сервер на 8099 не запущен), тогда как живой код из `ui/mobile/.env` (`EXPO_PUBLIC_API_URL=https://alango.78.140.223.90.sslip.io`) работает через `Expo Go` (`host.exp.Exponent`).
- **Что визуально проверено на этом этапе**: авторизация/восстановление пароля/регистрация (`login`, `forgot-password`, `register`), все переходы внутри единого `<Modal>`-хоста в `business/bookings.tsx` (`Подробнее → Оплата / Перенести / Контакты`), светлая тема (`business/*`, `login`, `my-bookings`, `settings`, `business-onboarding`, клиентский профиль), `zal1@alan.kz` (`Мой зал`, `Ваш зал`, `clients.tsx` → чат, `arena/[id]`, `hall/[id]` 2-элементные удобства и скролл под `SafeAreaView`), `notifications.tsx` без моков.
- **Что осталось при продолжении**:
  1. Допроверить сценарии под `arena1@alan.kz` (спорткомплекс с 3 залами), создание/отмену/подтверждение/отклонение живой заявки от `client1@alan.kz` к `arena1`/`zal1` и обновление статусов в обе стороны; допроверить мелкий нюанс светлой темы с белым `<StatusBar>` на отдельных экранах iOS в `Expo Go` и загрузку тайлов карты на `business/location.tsx` / `app/map.tsx`.
  2. Согласовать с пользователем нужно ли добавлять выбор способа оплаты («Наличные / Безналичные») только в UI или также в Go-бэкенд (`payment_method` + миграция + деплой).

### 📖 Инструкции по UI-тестированию для агентов (2026-11-17)
- **`docs/UI_TESTING.md` и `AGENTS.md`**: добавлено руководство по UI-тестированию мобильного клиента в iOS-симуляторе (`Expo Go` vs старая standalone-сборка `kz.alango.app`, проверка Metro и `EXPO_PUBLIC_API_URL`, тестовые аккаунты, правила безопасного использования `idb` и проверки `<Modal>`); в `AGENTS.md` добавлено обязательное правило обращаться к `docs/UI_TESTING.md` перед тестированием UI.

### 🧪 E2E-тестирование Maestro на iOS-симуляторе (2026-11-18)
- **Окружение и пересборка симулятора**: установлены `openjdk@17` и `maestro` CLI (`2.12.1`); синхронизирован `ui/mobile/ios/Podfile.lock` и собрана свежая `Release` (`arm64`) сборка `kz.alango.app` под iOS-симулятор с актуальным `ui/mobile/.env` (`https://alango.78.140.223.90.sslip.io`).
- **`testID`-разметка критических путей**: добавлены стабильные `testID` и `tabBarButtonTestID` в `login.tsx`, `register.tsx`, `forgot-password.tsx`, `(tabs)/profile.tsx`, `(tabs)/items.tsx`, `hall/[id].tsx`, `my-bookings.tsx`, `settings/account.tsx`, `business/_layout.tsx`, `business/bookings.tsx`, `business/profile.tsx`, `LiquidGlassTabBar.tsx`, `ProfilePreferences.tsx`, `BookingDetailsModal.tsx`, `PaymentModal.tsx`, `RescheduleBookingModal.tsx`, `EditBookingModal.tsx`.
- **Базовые сценарии `ui/mobile/.maestro/`**: созданы `config.yaml`, `subflows/ensure_guest.yaml`, `subflows/login_from_guest.yaml`, а также `01_auth_and_theme.yaml`, `02_client_catalog_and_hall.yaml`, `03_business_single_zal1.yaml`, `04_business_complex_arena1.yaml`; обновлена памятка [docs/UI_TESTING.md](file:///Users/miko/MyProduction/AlanGo/docs/UI_TESTING.md).

### 🐛 Точность удобств на экране зала
- Экран зала больше не показывает статический набор «Парковка / Раздевалка / Душ / Wi-Fi»: карточки строятся по фактическим удобствам арены и оборудованию зала, а отсутствующие опции скрываются.
- Для бизнеса с одной площадкой заголовки кабинета теперь говорят «Управление залом» и «Ваш зал», а не ошибочно называют объект комплексом.
- Ссылка на странице одиночного зала больше не предлагает посмотреть несуществующие «все залы спорткомплекса» и ведёт с корректной подписью.

### 🧪 Production-тестовые аккаунты для сквозной проверки (2026-11-17)
- Перед изменением данных создан и проверен бэкап: `/root/backups/alango/alango_backup_20261117_070525.sql.gz` (`pg_dump -U postgres alango`, `gzip -t` успешно).
- Созданы активные тестовые роли: клиент `client1@alan.kz`, владелец спорткомплекса `arena1@alan.kz` и владелец отдельного зала `zal1@alan.kz`; пароли хранятся только в виде bcrypt-хешей.
- Для `arena1@alan.kz` через штатный API создан **Alan Arena Test Complex** с тремя залами (футбол, баскетбол, теннис), ценами и расписанием 08:00–23:00.
- Для `zal1@alan.kz` через штатный API создан **Alan Test Hall** с одним футбольным залом, ценой и расписанием 08:00–23:00.
- Production API проверен: вход всех трёх аккаунтов, роли `client` / `business`, принадлежность объектов и точное количество залов 3 / 1.

### 🧪 Стабильность мобильной сборки и диагностика
- **`ui/mobile/app.json`**: конфигурация splash перенесена в официальный плагин `expo-splash-screen`, устранив ошибку схемы Expo SDK 57; цвет уведомлений приведён к основному зелёному токену AlanGo.
- **`ui/mobile/package.json` и `package-lock.json`**: зависимости выровнены с Expo SDK 57, добавлен обязательный peer dependency `expo-font`; `expo-doctor` проходит 21 из 21 проверок.
- **`ui/mobile/app/_layout.tsx`**: удалено глобальное подавление `LogBox.ignoreAllLogs()`, которое скрывало предупреждения и ошибки во время визуального тестирования.
- **`ui/mobile/app/login.tsx`**: добавлена отсутствовавшая ссылка на уже реализованный экран восстановления пароля; ссылка имеет минимальную область нажатия 44 pt.
- **Регистрация**: клиентская валидация email и сложности пароля приведена к требованиям API; подсказки на русском, казахском и английском теперь явно требуют букву, цифру и специальный символ.

### 🗺️ Схемы залов (вид сверху) в разделе «О зале»
- **`ui/mobile/lib/hallLayouts.ts`**: добавлен маппинг 12 SVG-макетов из `ui/mobile/assets/zal-maket/` (`pickHallLayout`) по виду спорта, названию и покрытию зала (баскетбол, футбол/футзал, волейбол, теннис, хоккей).
- **`ui/mobile/components/HallLayoutCard.tsx` и `ui/mobile/app/hall/[id].tsx`**: в нижней части вкладки «О зале» отображается векторная схема площадки (вид сверху) через `WebView`; если у зала указаны длина и ширина (`lengthM`/`widthM`), поверх макета снизу выводится плашка с размерами (например, `110 × 80 м`).
- **`ui/mobile/lib/locales/{ru,en,kk}.ts`**: добавлены ключи `hall.layoutTitle` и `hall.layoutSub`.

### 🚀 Деплой бэкенда на VPS (2026-11-16, 05:33 UTC)
- **Бэкап базы перед деплоем**: `/root/backups/alango/alango_backup_20261116_102815.sql.gz` (`pg_dump -U postgres alango`, проверен `gzip -t`).
- **Выкатка**:
  - Бинарник собран локально под Linux amd64 (`CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -buildvcs=false -o bin/server ./cmd/app`) и загружен в `/root/AlanGo/bin/server` (предыдущий сохранён в `/root/AlanGo/bin/server.prev`).
  - Загружена и применена миграция `000011_booking_requests` (`schema_migrations: version 11, dirty = false`).
  - Контейнер `alango-api` обновлён и перезапущен (снимок отката `alango-app:pre-20261116-backup`, актуальный `alango-app:latest`).
- **Проверка на проде**: `/api/arenas` → `200`, `/api/halls` → `200`, `/api/business/me` (без токена) → `401`.

### 🕒 Больше ближайших слотов в карточках залов (до 6)
- **`ui/mobile/lib/sportRentData.ts` и `ui/mobile/components/VenueCard.tsx`**: лимит ближайших свободных слотов увеличен с 3 до **6** (`slice(0, 6)`), добавлен `flexWrap: "wrap"` для `slotsRow`.

### 📩 Обновление текстов заявки на бронь (`hall.confirmTitle`, `hall.confirmBooking`, `hall.requestSentText`)
- **`ui/mobile/lib/locales/{ru,en,kk}.ts`**: в модалке бронирования зала заголовок и кнопка изменены на «Заявка на бронь» / «Отправить заявку» (вместо «Подтверждение брони» / «Подтвердить бронь»), а ссылка в тексте подтверждения приведена к «Мои записи».

### 📨 Брони как заявки: подтверждение, отклонение и перенос в кабинете бизнеса, бронирование на 60 дней вперёд
- **Бэкенд** (нужен деплой):
  - `migrations/000011_booking_requests`: в `bookings` добавлены `rejection_reason`, `paid_amount`, `status_changed_at` и индекс `(arena_id, status)`. Применение, откат и повторное применение проверены на Postgres, в том числе собственным мигратором сервера (схема 11, `dirty=false`).
  - `internal/sport/booking_requests.go` (новый):
    - Бронь клиента создаётся со статусом `pending` (заявка), слот сразу занят. Владельцу комплекса приходит уведомление «Новая заявка на бронь».
    - Ручная запись самого владельца сразу `confirmed`.
    - Бронировать можно не дальше 60 дней вперёд (`MaxBookingDaysAhead`).
    - Переходы статусов: `pending` → `confirmed` / `rejected` / `cancelled`, `confirmed` → `cancelled` / `completed`. Отклонённые и отменённые брони закрыты для изменений.
    - Для отклонения нужна причина. Отклонённые и отменённые брони освобождают слот.
    - Перенос проверяет новый слот так же, как новую бронь: график, прошедшее время, пересечения, а своя бронь при этом не мешает. Цена пересчитывается, заявка становится подтверждённой.
    - Клиенту приходит уведомление о подтверждении, отклонении (с причиной), отмене и переносе.
  - Новые эндпоинты (только владелец арены): `PATCH /api/bookings/{id}/reschedule`, `PATCH /api/bookings/{id}/payment`, `PATCH /api/bookings/{id}` (имя, телефон, заметка), `GET /api/business/bookings/pending-count`. `PATCH /api/bookings/{id}/status` принимает `rejected` + `reason` и возвращает 409 на недопустимый переход.
  - `POST /api/bookings` теперь под лимитом частоты публичных форм (заявка держит слот, анонимный спам мог бы занять весь день).
  - Публичный `GET /api/bookings` скрывает причину отклонения и сумму оплаты.
  - Статистика клиента и оценка клиента учитывают только подтверждённые и завершённые брони.
  - Тесты: `booking_requests_test.go` (горизонт, переходы, оплата) и интеграционный `booking_requests_db_test.go` на настоящем Postgres (запускается при `ALANGO_TEST_DSN`). Сквозной HTTP-прогон на локальном сервере: 24 из 24 проверок, включая 401 и 403 для клиента и чужого бизнеса.
- **Мобильное приложение**:
  - `components/DateStrip.tsx` (новый): лента дат на 60 дней с месяцем в заголовке и календарём месяца для перехода к дальней дате. Используется на экране зала, в «Быстрой записи» и в переносе брони. Раньше было 7 дней.
  - `app/hall/[id].tsx`: после «Забронировать» показывается «Заявка отправлена», с переходом в «Мои брони».
  - `app/business/bookings.tsx`:
    - Новая вкладка «Заявки (N)»: ближайшие заявки сверху, звонок, WhatsApp, перенос, отклонение и подтверждение прямо в карточке.
    - Нажатие на любую бронь открывает её карточку.
    - Все действия идут на сервер. Раньше статус уходил с кодом `AG-…` вместо числового id и молча не сохранялся, а оплата и правки жили только на телефоне владельца.
    - Убраны локальные пуши «Бронь подтверждена» на телефоне самого владельца.
  - `components/BookingDetailsModal.tsx` (новый): карточка брони. Зал, дата, время, сумма и оплата, контакты клиента (звонок, WhatsApp с готовым текстом), заметка, причина отклонения и действия по статусу.
  - `components/RescheduleBookingModal.tsx` (новый): перенос на другой день, время и длительность по реальной доступности зала. Текущий слот помечен.
  - `components/EditBookingModal.tsx`: переписан. Остались только поля, которые сохраняет сервер: имя, телефон, заметка.
  - `lib/pendingBookings.ts` (новый): общий счётчик заявок. Бейдж на вкладке «Брони» кабинета обновляется раз в минуту и при возврате в приложение. На главной кабинета появился баннер «N новых заявок».
  - «Мои брони» клиента: статус «Ждёт подтверждения» с пояснением, причина отклонения, даты на выбранном языке.
  - Уведомления: иконки и заголовки на выбранном языке для `booking_*`. Нажатие открывает «Мои брони» или заявки в кабинете.
  - Палитра: токены `warning` и `warningSoft` для статуса ожидания.
  - Вкладка «Календарь (3-в-1)» переименована в «Календарь»: при трёх вкладках подпись обрезалась. Заявка гостя без аккаунта подписана «Заявка без входа в аккаунт», а не «Записан вручную».
  - CRM: траты клиента считаются только по подтверждённым и завершённым броням.
  - Переводы ru, en, kk: `dateStrip.*`, `request.*`, `reschedule.*`, `notif.*`, `myBookings.awaiting*`, `hall.requestSent*`.

### ❤️ Экран «Мои избранные» с фильтрацией по категориям
- **`ui/mobile/lib/favorites.ts`**: единый модуль для избранных залов, спорткомплексов и абонементов (с автоматической очисткой неактуальных/удалённых абонементов через `pruneFavoritePromotionIds`).
- **`ui/mobile/components/ArenaCard.tsx` и `ui/mobile/app/(tabs)/items.tsx`**: добавлена кнопка избранного (сердечко) на карточки спорткомплексов.
- **`ui/mobile/app/favorites.tsx` и `ui/mobile/app/_layout.tsx`**: создан экран «Мои избранные» с компактными фильтрами сверху (**Все / Залы / Спорткомплексы / События / Абонементы**).
- **`ui/mobile/app/(tabs)/profile.tsx`**: добавлена кнопка «Мои избранные» под «Мои записи».
- **`ui/mobile/lib/locales/{ru,en,kk}.ts`**: добавлены переводы `favorites.*`.

### 📅 Экран «Мои записи» для пользователей
- **`ui/mobile/lib/sportRentData.ts`**: добавлена функция `getMyBookings()` — запрашивает собственные бронирования авторизованного пользователя (`GET /api/bookings?my=true`).
- **`ui/mobile/app/my-bookings.tsx` и `ui/mobile/app/_layout.tsx`**: создан экран «Мои записи» с вкладками «Предстоящие» / «История» / «Все», статусами, датой/временем/длительностью, кодом брони, стоимостью, pull-to-refresh и переходом в карточку зала.
- **`ui/mobile/app/(tabs)/profile.tsx`**: добавлена кнопка/карточка «Мои записи» под блоком аватара и статистики.
- **`ui/mobile/lib/locales/{ru,en,kk}.ts`**: добавлены переводы `myBookings.*`.

### 📱 Исправление ошибки App Store Connect ITMS-90683 (`NSMotionUsageDescription`, билд 11)
- **`ui/mobile/ios/AlanGo/Info.plist` и `ui/mobile/app.json`**: добавлен обязательный ключ `NSMotionUsageDescription` (потребовался после добавления `expo-location` / `CoreMotion`).
- **Номер сборки 10 → 11** (`ui/mobile/app.json`, `ui/mobile/ios/AlanGo/Info.plist`, `ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj`).

### 📱 Подготовка сборки iOS для TestFlight (билд 10)
- **Номер сборки 9 → 10** (версия 1.0.0): `app.json`, `ios/AlanGo/Info.plist` (`CFBundleVersion`), `project.pbxproj` (`CURRENT_PROJECT_VERSION`, Debug и Release).
- Новая нативная зависимость `expo-location`, поды установлены. Release-сборка для симулятора собирается и запускается, релизный JS-бандл экспортируется, `tsc` без ошибок.
- В сборку дополнительно к билду 9 входят: карта «Залы рядом» от местоположения пользователя и выбор локации комплекса в бизнес-профиле. Бэкенд для них уже задеплоен.

### 📍 Геолокация: «Залы рядом» от вашего местоположения и локация комплекса на карте
- **Бэкенд**:
  - `migrations/000010_arena_location`: в `arenas` добавлены необязательные `latitude` и `longitude` (`DOUBLE PRECISION`). Миграция и откат проверены на чистом Postgres 16.
  - `internal/sport/model.go`: поля `Latitude` и `Longitude` (`*float64`) в модели и JSON.
  - `internal/sport/handler.go`: `PATCH /api/arenas/{id}` (только владелец) принимает координаты и проверяет их функцией `validateLocation`: обе или ни одной, широта ±90, долгота ±180. Тест `location_test.go`.
- **Мобильное приложение**:
  - Добавлен `expo-location` (плагин в `app.json`, текст разрешения). **Нужна новая нативная сборка.**
  - `lib/location.ts`: запрос разрешения и текущей позиции без исключений, расстояние по формуле гаверсинусов, формат «850 м» и «1,8 км».
  - `app/map.tsx`: карта сначала определяет местоположение и открывается центрированной на пользователе, город при этом не фильтрует. Если доступ не дан, открывается выбранный город с подсказкой «Открыть настройки». Кнопка «моё местоположение» работает через приложение. В карточке комплекса показывается расстояние. Комплексы без координат больше не ставятся в центр города. Исправлен падающий скрипт маркера пользователя (`c.textPrimary` внутри WebView). Скриптам и стилям Leaflet с CDN добавлены SRI-хеши `integrity`.
  - `app/business/location.tsx` (новый): выбор локации комплекса на карте (нажатие, перетаскивание метки или «Моё местоположение») и сохранение через `saveArenaLocation()`.
  - `app/business/profile.tsx`: строка «Локация на карте» со статусом «Указана» или «Не указана». Профиль перезагружается при возврате на экран.
- **Деплой (13.11.2026, выполнен)**:
  - **Бэкап**: `/root/backups/alango/alango_backup_20261113_175548.sql.gz` (15 таблиц, `gzip -t` ок, маркер «dump complete» на месте). До деплоя схема 9.
  - **Выкатка**: бинарник собран локально (linux/amd64, md5 `6e41a409…`), прежний (`6fb4cd89…`) сохранён как `bin/server.prev`. Исходники и `migrations` синхронизированы в `/root/AlanGo`, `docker cp` бинарника и миграций в `alango-api`, рестарт. Миграция 000010 применилась, схема 10 (`dirty = false`), колонки `latitude` и `longitude` есть.
  - **Проверка**: `GET /api/arenas` отдаёт `latitude`/`longitude` (у всех 7 арен пока `null`), `PATCH /api/arenas/1` без токена отвечает 401, `GET /api/halls` отвечает 200. Тесты `go test ./internal/...` прошли.
  - **Откат**: `docker cp /root/AlanGo/bin/server.prev alango-api:/app/server && docker restart alango-api`. Миграция 000010 только добавляет необязательные колонки, старый бинарник с ней совместим.

### 🕒 Ближайшие свободные слоты в карточках залов
- **`ui/mobile/lib/sportRentData.ts`**: добавлена функция `getHallNearestSlots` с кэшированием на 60 сек — возвращает ближайшие до 3 свободных слотов от текущего времени (сегодня, а если на сегодня слотов не осталось — на завтра).
- **`ui/mobile/components/VenueCard.tsx` и `ui/mobile/app/(tabs)/items.tsx`**: в нижней части карточки зала отображается блок «Ближайшие свободные слоты» с меткой «Сегодня» / «Завтра» и 2–3 компактными некликабельными чипами времени (`11px`, без растягивания на всю ширину).
- **`ui/mobile/lib/locales/{ru,en,kk}.ts`**: добавлен ключ `venue.nearestSlots`.

### 📱 Подготовка сборки iOS для TestFlight (билд 9)
- **Номер сборки 8 → 9** (версия остаётся 1.0.0):
  - `ui/mobile/app.json`: `ios.buildNumber = "9"`;
  - `ui/mobile/ios/AlanGo/Info.plist`: `CFBundleVersion = "9"`;
  - `ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj`: `CURRENT_PROJECT_VERSION = 9` (Debug и Release).
- Проверено: `tsc --noEmit` без ошибок, релизный бандл `expo export --platform ios` собирается.
- В сборку входят: локализация kk/ru/en, слайдер баннеров, плитки видов спорта с ч/б режимом и хоккеем, экран «Залы | Спорткомплексы», новый экран событий, язык в бизнес-профиле, фильтры в одной модалке.

### 🎛️ Фильтры «Залов» и «Событий» спрятаны в одну модалку
- **Залы** (`app/(tabs)/items.tsx`): с экрана убраны ряд плиток видов спорта, капсула города и кнопка сортировки. Наверху остались вкладки, карта, поиск и одна кнопка фильтров со счётчиком активных фильтров. Если фильтры включены, под заголовком показывается «Найдено N · город · Сбросить».
- **`components/CatalogFilterModal.tsx`** (новый): вид спорта (3D-плитки), город, сортировка текущей вкладки; для залов также цена за час, тип объекта и удобства.
- **Исправлено**: «Тип объекта» и «Удобства» раньше учитывались в счётчике, но список не фильтровали. Теперь тип сверяется с `venueType` площадки, а удобства ищутся по ключевым словам в оснащении и описании зала и в удобствах комплекса.
- **`lib/catalogFilters.ts`** (новый): состояние, значения по умолчанию и функции фильтрации каталога. Их используют и экран, и модалка для подсчёта «Показать результаты (N)».
- **События** (`app/(tabs)/events.tsx`): убраны ряд «Ближайшие | Город» и кнопка календаря. Период и город перенесены в модалку фильтров событий вместе с видом спорта, форматом, ценой и свободными местами.
- **`components/FilterSheet.tsx`** (новый): общий нижний лист фильтров (заголовок, секции, чипы, переключатель, «Сбросить» и «Показать результаты (N)»). Выбор идёт в черновике и применяется только кнопкой, закрытие ничего не меняет.
- Удалены `components/FilterModal.tsx` и `components/EventCalendarModal.tsx`, неиспользуемые стили и ключи переводов.

### 🏆 Новый экран «Спортивные события» (вариант А: только мобильное приложение)
- **Ограничение**: на бэкенде нет модуля событий. События остаются демо-данными в `lib/eventsData.ts` (`getEvents()` — точка замены на будущий API). Даты считаются от сегодняшнего дня, поэтому события всегда предстоящие. Запись и избранное хранятся на устройстве в AsyncStorage. Вкладка «Популярные» показывает «скоро», без выдуманного рейтинга.
- **`app/(tabs)/events.tsx`**: экран по макету. Шапка с кнопками календаря и фильтров (красная точка при активных фильтрах), поиск «Поиск событий...», выпадающие «Ближайшие / Сегодня / Выходные / Неделя» и город (общий `CityPickerModal`). Три текстовые вкладки: «Ближайшие события», «Популярные», «Мои» (записанные с этого устройства). Состояния загрузки, пустого списка и ошибки. Ряда плиток видов спорта нет, вид спорта выбирается только в модалке фильтров.
- **`components/EventCard.tsx`**: новая карточка. Фото слева на 40% с плавным переходом в карточку, стеклянная плашка даты (число, месяц, день недели), бейдж вида спорта с 3D-иконкой, избранное, площадка, время, формат команд, цена с единицей и кнопка «Записаться» с состояниями загрузки, «Вы записаны» и «Мест нет». Повторное нажатие предлагает отменить запись.
- **`components/EventsFilterModal.tsx`**: нижний лист с множественным выбором видов спорта и форматов, ценой и «только со свободными местами». Фильтры применяются только по «Показать результаты (N)», закрытие сохраняет прежние.
- **`components/EventCalendarModal.tsx`**: выбор периода на реальных датах вместо зашитых «14 Ноября».
- **`lib/eventsData.ts`**: новая модель события (`startsAt`, `endsAt`, город, площадка, `priceUnit`, формат), фильтрация и хранилище записей и избранного с синхронизацией между экранами.
- **`app/events/all.tsx`**: заменён перенаправлением на вкладку «События», потому что полный список теперь там.
- Удалены неиспользуемые ключи переводов.

### 🌐 Смена языка и темы в профиле бизнеса
- **Проблема**: в профиле бизнеса не было переключателей языка и темы. Чтобы сменить язык, владельцу приходилось переходить в режим клиента.
- **`ui/mobile/components/ProfilePreferences.tsx`**: карточка темы и языка вынесена в экспортируемый компонент `AppearanceSettings`. Клиентский профиль использует его же и не изменился.
- **`ui/mobile/app/business/profile.tsx`**: новый раздел «Настройки приложения» с `AppearanceSettings` над разделом «Аккаунт». Настройка общая для всего приложения. Город под названием комплекса теперь тоже переводится.

### 🏟️ Новый экран «Залы»: вкладки «Залы | Спорткомплексы»
- **`ui/mobile/app/(tabs)/items.tsx`**: вместо статичного заголовка две текстовые вкладки в одной строке. Активная крупная (28pt), жирная, с зелёной полосой снизу. Неактивная мелкая (17pt) и приглушённая. Между ними тонкий разделитель, переход анимирован, у вкладок роль `tab`.
  - **«Залы»**: каталог отдельных залов.
  - **«Спорткомплексы»**: каталог комплексов на существующем `ArenaCard`. Залы и комплексы остаются разными сущностями.
  - У каждой вкладки свой поиск и своя сортировка: залы по популярности, цене и рейтингу, комплексы по рейтингу, числу залов и цене. Фильтр вида спорта и город общие. Расширенные фильтры с ценой и удобствами относятся только к залам, поэтому на вкладке комплексов кнопка скрыта.
  - Город теперь фильтрует и залы, по городу их спорткомплекса.
  - Добавлено состояние ошибки загрузки с кнопкой «Повторить». Вкладку можно открыть диплинком `items?tab=arenas`.
  - Убраны выдуманные данные: расстояния «1.8 km…» и запасной рейтинг 4.8 со 124 отзывами.
- **`ui/mobile/components/SportCategoryTiles.tsx`** (новый): общий ряд плиток видов спорта. Вариант `large` для главной и `compact` для «Залов». В нём же ч/б режим и функции `sportImage` и `sportMatches`. Главная переведена на этот компонент, её внешний вид не изменился.
- **`ui/mobile/components/VenueCard.tsx`**: карточка по макету. Фото 120×128 с плашкой вида спорта и 3D-иконкой, цена «15 000 ₸ / час» без «от», рейтинг только при наличии данных, характеристики в две строки, фон и рамка из токенов стекла.
- **`ui/mobile/theme/palette.ts`**: новый токен `primarySoft`, полупрозрачный фирменный зелёный для выбранных элементов. Раньше это значение было зашито вручную как `rgba(0, 201, 104, 0.15)`.
- **Компактный верхний блок**: ряд «Сортировка | Город» убран. Сортировка и расширенные фильтры стали квадратными кнопками справа от поиска; кнопка подсвечивается, если сортировка или фильтры отличаются от стандартных. Город стал капсулой в начале ряда плиток видов спорта и прокручивается вместе с ними (новый проп `leading` у `SportCategoryTiles`). В шапке осталась только кнопка карты. На вкладке «Спорткомплексы» кнопка фильтров приглушена и неактивна, чтобы ряд не прыгал при переключении вкладок.

### 🏐 Новые кнопки фильтров видов спорта на главной
- **`ui/mobile/app/(tabs)/index.tsx`**: ряд категорий переделан по эскизу. Это горизонтальная прокрутка плиток 76×92 с картинкой вида спорта сверху и подписью снизу. У выбранной плитки зелёная рамка со свечением, подпись цветом `primary` и индикатор-полоска под плиткой. Плитка «Все» рисуется иконкой сетки.
- **`ui/mobile/assets/sports/`**: картинки футбола, тенниса, баскетбола, падела и волейбола из `alan_go_sport_icons.zip`. Рамки обрезаны, картинки сжаты в JPEG по 11–15 КБ. Хоккей не используется, потому что такой категории на главной нет.
- **Ч/б для невыбранных**: если выбран конкретный вид спорта, он остаётся цветным, а остальные плитки становятся чёрно-белыми с приглушённой подписью. Иконка «Все» при этом тоже становится серой. Если выбрано «Все», цветные все плитки. Цвет плавно появляется и гаснет за 0,2 с. Серые копии лежат в `assets/sports/*_gray.jpg` и сделаны заранее: в React Native на iOS нет надёжного фильтра градаций серого.
- **Хоккей**: добавлена плитка «Хоккей» последней в ряду, цветная и серая картинки взяты из архива. Хоккей добавлен в выбор вида спорта при создании и редактировании зала (`app/business/halls.tsx`, тип `SportType`) и в чипы фильтра вкладки «Залы». На карточке зала у хоккея иконка `snow-outline`. Бэкенд хранит вид спорта строкой без проверки, менять его не пришлось.

### 🎠 Слайдер баннеров на главной
- **`ui/mobile/components/HomeBannerSlider.tsx`**: статичный баннер на главной заменён слайдером из 5 слайдов: аренда залов, падел, турниры, бадминтон и рекламный слайд «Место для вашего бренда». Текст не вшит в картинки, а берётся из словарей и меняется вместе с языком приложения (kk / ru / en).
- **Автосмена по кругам**: первый круг каждые 5 с, второй каждые 10 с, третий каждые 20 с, с четвёртого круга каждые 40 с. Счёт идёт заново при каждом запуске. Таймер стоит, пока главная не на экране, приложение в фоне или показывается заставка. После ручного свайпа отсчёт начинается заново с текущего слайда.
- Точки-индикаторы, нажатие ведёт в «Залы», «Спорткомплексы» с фильтром падела или «События». Рекламный слайд открывает письмо в поддержку с темой про рекламу.
- **`ui/mobile/assets/banners/`**: из шаблонов в `assets/templates` вырезаны круглые фото (падел, кубок, бадминтон) и фон футбольного зала, сжаты в JPEG по 50–90 КБ. Карточка, свечение и текст рисуются токенами темы, поэтому баннер работает и в светлой теме.
- **`ui/mobile/components/AnimatedSplashScreen.tsx`**: добавлен сигнал окончания заставки (`isSplashDone` / `onSplashDone`).
- Удалены ключи и стили старого статичного баннера (`home.hero*`).

### ⏱️ Новые длительности слотов бронирования (2 ч 30 мин, 3 ч, 4 ч, 5 ч)
- **`ui/mobile/app/business/schedule.tsx`**: `DURATION_OPTIONS` расширен до `[60, 90, 120, 150, 180, 240, 300]`, подписи форматируются как `ч / ч мин`, добавлен `flexWrap: "wrap"` для чипов.
- **`ui/mobile/app/hall/[id].tsx` и `ui/mobile/components/ManualBookingModal.tsx`**: добавлен перенос чипов длительности (`flexWrap: "wrap"`) и единое форматирование часов/минут.

### 🌐 Локализация мобильного приложения: казахский, русский, английский
- **Проблема**: переключатель «Язык приложения» в профиле сохранял выбор, но экраны его не читали. Весь текст был зашит по-русски в 75 файлах, казахский словарь был пустой.
- **`ui/mobile/lib/locales/{ru,en,kk}.ts`**: новые словари, около 1 100 ключей на каждый язык. `ru.ts` — источник ключей, `en.ts` и `kk.ts` типизированы по нему, поэтому пропущенный перевод ломает `tsc`. Множественное число через `|` и переменную `count` (ru: 3 формы, en: 2, kk: 1).
- **`ui/mobile/lib/i18n.tsx`**: типизированный `t()` / `useT()`, `tr()` для кода вне React (алерты, пуши, ошибки), `formatNumber()` с разделителями по языку вместо `toLocaleString("ru-RU")`.
- **`ui/mobile/lib/dataLabels.ts`**: значения, которые хранятся и уходят на бэкенд по-русски (виды спорта, покрытия, оснащение, города, дни недели, даты броней, часы работы арены, время в чатах), остаются как есть, переводится только отображение.
- **`ui/mobile/lib/errorMessage.ts`**: известные ошибки бэкенда переводятся. Неизвестный английский текст сервера на ru/kk заменяется понятным общим сообщением.
- Переведены все экраны: табы (включая нативные iOS), главная, залы, события, чат и бот-ассистент, профиль, настройки, FAQ, вход/регистрация, карта, арены, карточки зала и арены, бронирование, бизнес-онбординг и весь бизнес-кабинет со всеми модалками.
- Даты в выборе дней пересчитываются при смене языка. Убрана плашка «Қазақша аударма дайындалуда». Удалён неиспользуемый `lib/plural.ts`.
- **Не переводится**: контент с бэкенда и от владельцев (названия, адреса, описания, тарифы подписки) и демо-тексты (заголовки демо-событий, демо-переписки, имена в отзывах).
- **Вёрстка**: заголовки секций на главной сжимаются рядом со ссылкой «Все», цена в карточке события больше не залезает под кнопку «Записаться» (баг был и на русском).

### 🏟️ Название спорткомплекса в правом верхнем углу карточки зала
- **`ui/mobile/components/VenueCard.tsx`**: добавлен проп `arenaTitle` и компактный бейдж с иконкой `business-outline` в правом верхнем углу карточки (`11px`, 1 строка с обрезкой), чтобы было видно, к какому спорткомплексу / бизнес-аккаунту относится зал.
- **`ui/mobile/app/(tabs)/items.tsx`**: в `<VenueCard />` передаётся `arenaTitle={item.arenaTitle}`.

### 🕒 Отдельный график работы спорткомплекса и исправление сохранения телефона
- **`ui/mobile/app/business/profile.tsx`**:
  - В карточке «Часы работы комплекса» добавлена иконка редактирования и отдельная модалка «График работы комплекса» (режимы `Ежедневно` / `Пн–Пт` / `Пн–Сб` / `24/7`, выбор времени открытия/закрытия и ручной ввод), полностью независимая от графиков конкретных залов.
  - В «Параметрах спорткомплекса» снята блокировка сохранения при пустом адресе (чтобы можно было свободно менять телефон), добавлены `keyboardType="phone-pad"` и `KeyboardAvoidingView`.
- **`ui/mobile/lib/sportRentData.ts`**: `saveUpdatedArena` отправляет корректный `working_hours` (snake_case) на `PATCH /api/arenas/{id}` и пробрасывает ошибки сервера.

### 🛠️ Исправление ошибки `missing authorization header` при открытии бизнес-аккаунта
- **`ui/mobile/lib/api.ts`**: при неудачном обновлении access-токена или `401` от `/api/auth/refresh` вызывается `clearSession()` вместо частичного удаления токенов, чтобы не оставалась «призрачная» сессия без авторизации.
- **`ui/mobile/components/BusinessAccountCard.tsx` и `ui/mobile/app/business-onboarding.tsx`**: добавлена проверка наличия активной сессии и токена до начала и перед подтверждением бизнес-онбординга, а при `401` пользователю предлагается войти в аккаунт (`/login`).

### 📱 Подготовка сборки iOS для TestFlight (билд 8)
- **Номер сборки 7 → 8**:
  - `ui/mobile/app.json`: `ios.buildNumber = "8"`;
  - `ui/mobile/ios/AlanGo/Info.plist`: `CFBundleVersion = "8"`;
  - `ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj`: `CURRENT_PROJECT_VERSION = 8` (Debug и Release);
  - `ui/mobile/scripts/build_testflight.sh`: билд 8 и архив `AlanGo_v1.0.0_b8.xcarchive`. Версия остаётся `1.0.0`.
- **Проверка релизного JS-бандла** (`expo export:embed --platform ios --dev false`): собирается штатно (1401 модуль, 43 ассета). Подключен боевой API `alango.78.140.223.90.sslip.io`, Google Client ID. Ошибок типов нет (`tsc --noEmit` пройден).
- **Синхронизация CocoaPods**: `Podfile.lock` и `Pods/Manifest.lock` полностью совпадают, `AlanGo.xcworkspace` готов к архивации в Xcode.
- **Что нового относительно сборки (7)**:
  - 🖼️ Собственная обложка (баннер) спорткомплекса отдельно от фото залов (загрузка/удаление в профиле бизнеса, отображение в карточке комплекса);
  - 💎 Подписка исключительно для бизнеса (клиенты бронируют без ограничений), реальная статистика профиля и рейтинг клиентов;
  - 🎨 Светлая тема во всех экранах приложения (включая фильтры, профиль, бронирования, экран деталей комплекса);
  - ⚙️ Настройки профиля в стиле Apple Vision (группированные списки, кастомные свитчи, тактильный отклик, выбор языка и темы);
  - 🧭 Нативная капсула Liquid Glass таб-бара и `StandaloneTabBar` на экранах каталога комплексов;
  - 🛠️ Исправление выбора фото (`public.jpeg` на iOS) и обновлённый плейсхолдер адреса.
- **Сборка в Xcode**: открыть `ui/mobile/ios/AlanGo.xcworkspace` → выбрать схему **AlanGo** и цель **Any iOS Device (arm64)** → меню **Product → Archive** → **Distribute App** → **App Store Connect** → **Upload**.


### 🚀 Деплой бэкенда на VPS (2026-11-13, 03:47 UTC, коммит `b1f80d8`)
- **Что выкачено**:
  - `POST`/`DELETE /api/arenas/{id}/cover` — загрузка и удаление баннера/обложки спорткомплекса (отдельно от фото залов);
  - Подписка только для бизнеса, честная статистика профиля и рейтинг клиентов;
  - Миграции **000008_business_plans** и **000009_client_ratings** (схема БД обновлена с 7 до **9**, `dirty = false`).
- **Бэкап базы перед деплоем**: `/root/backups/alango/alango_backup_20261113_034616.sql.gz` (`pg_dump -U postgres alango`, архив проверен `gzip -t`, маркер «dump complete» на месте).
- **Выкатка**:
  - Бинарник собран локально под Linux amd64 (`md5: 6fb4cd891ce8cb3ee7f1c7c47a18ed2c`), загружен в `/root/AlanGo/bin/server`;
  - Предыдущая версия бинарника сохранена в `/root/AlanGo/bin/server.prev` для мгновенного отката;
  - Исходники бэкенда и `migrations` синхронизированы в `/root/AlanGo`;
  - Контейнер обновлён через `docker cp` бинарника и миграций, перезапущен `alango-api`;
  - Предыдущее состояние контейнера зафиксировано как `alango-app:pre-20261113-backup`, текущее зафиксировано как `alango-app:latest`.
- **Проверка на проде**:
  - Миграции 000008 и 000009 применились успешно (`schema_migrations: version 9, dirty f`);
  - `/api/arenas` → 200, `/api/halls` → 200, `/api/business/me` (без токена) → 401;
  - В логах `alango-api` ошибок нет, сервер работает в штатном режиме.
- **Откат (при необходимости)**: `docker cp /root/AlanGo/bin/server.prev alango-api:/app/server && docker restart alango-api`.


### 🖼️ Обложка спорткомплекса отдельно от фото залов
- **Было**: у арены нет своей обложки, а `ArenaCard` подставлял фото первого зала (`arena.imageUrl || halls.find(h => h.imageUrl)`). Поле `arenas.image_url` было, но загрузить в него владелец не мог — в профиле бизнеса над аватаром пустой блок.
- **Бэкенд** ([`internal/sport/arena_cover.go`](file:///Users/miko/MyProduction/AlanGo/internal/sport/arena_cover.go)): `POST /api/arenas/{id}/cover` (multipart `photo`, JPEG/PNG/WebP до 5 МБ) и `DELETE /api/arenas/{id}/cover`. Только владелец арены; старый загруженный файл удаляется; пишет в существующее `arenas.image_url` (миграция не нужна).
- **Профиль бизнеса**: блок над аватаром — обложка. Кнопка «📷 Обложка» справа сверху; без обложки — подсказка «Добавьте обложку комплекса — её видят клиенты в каталоге»; с обложкой — меню «Заменить / Удалить». Фото выбирается через общий `pickImageAsJpeg` (с исправлением `public.jpeg`). Затемнение поверх обложки ослаблено (0.65 → 0.35), чтобы фото было видно.
- **Карточка комплекса**: показывает только собственную обложку арены; без неё — нейтральная заглушка (иконка здания). Фото залов остаются в ряду «Внутри N зала». Кэш списка арен обновляется сразу после загрузки (`cacheArenaCover`).
- **Проверка**: локальный сервер + чистая БД — владелец загружает обложку (200, `image_url` виден в публичном `GET /api/arenas/{id}`), замена удаляет старый файл с диска, клиент на загрузку/удаление → 403, текстовый файл → 400, удаление → `image_url: ""`. `go build`, `go vet`, `tsc` проходят. В симуляторе (прод-API): профиль бизнеса — кнопка «Обложка» и подсказка; «Спорткомплексы» — у «Те» заглушка вместо фото зала. ⚠️ Загрузка обложки на прод не проверена — нужен деплой бэкенда. У демо-арен без своей обложки (например, Barys Universal Arena) теперь тоже заглушка.

### ✏️ Отступ между кнопками в бизнес-профиле
- «Открыть приложение как клиент» и «Выйти из аккаунта» стояли вплотную — у «Выйти» добавлен `marginTop: spacing.card` (12 px по сетке дизайн-системы) ([`app/business/profile.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/profile.tsx)). Проверено в симуляторе.

### ✏️ Плейсхолдер адреса комплекса
- В форме «Параметры спорткомплекса» (бизнес-профиль) подсказка в поле «Адрес комплекса» — «ул. Кабанбай батыра 10» вместо «ул. Нур-Султан 12» ([`app/business/profile.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/profile.tsx)). Проверено в симуляторе.

### 🖼️ Выбор фото: ошибка «Не удаётся загрузить представление типа public.jpeg»
- **Жалоба**: при установке логотипа бизнеса — алерт `FailedToReadImageException: Failed to read picked image … Caused by: Не удается загрузить представление типа «public.jpeg»`.
- **Причина**: ошибка возникает в системном пикере (`expo-image-picker` → `NSItemProvider.loadDataRepresentation`) ещё до загрузки на сервер и только для отдельных снимков — iCloud-оригиналы с оптимизацией хранилища, Live Photo, нестандартные форматы. По умолчанию пикер просит оригинал (`current`), а он для таких снимков не отдаётся. Опция `shouldDownloadFromNetwork` в этой версии библиотеки действует только на видео — не помогает.
- **Исправление** ([`lib/pickImage.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/pickImage.ts)): пикер запрашивает `preferredAssetRepresentationMode: Compatible` — iOS сама перекодирует снимок в совместимый JPEG (мы всё равно пережимаем в JPEG). Если фото всё равно не читается — вместо технического текста алерт «Фото не открылось: возможно, оно хранится в iCloud и ещё не загружено…». Касается аватара, логотипа арены и фото залов (общая функция).
- Окно обрезки для логотипа называется «Логотип арены» (было «Фото профиля»).
- **Проверка**: `tsc` проходит. В симуляторе: логотип → пикер → обычное фото открывается в обрезке с заголовком «Логотип арены» (отменено, на прод ничего не загружено). ⚠️ Конкретный снимок, на котором была ошибка, не воспроизведён — неизвестно, какое фото выбиралось.

### 💼 Подписка только для бизнеса, реальная статистика и рейтинг клиента
- **Было**: в профиле любого пользователя — карточка «SportRent Club» (остаток шаблона) с тарифами «Базовый / PRO Клуб 4 990 ₸ / VIP 12 990 ₸» и обещанием «скидка 15%, приоритетное бронирование», которых нигде не было. Статистика «14 игр · 28 ч · ★ 4.9» вписана в код, одинаковая у всех. Карточка «Спортивные абонементы» и блок «Абонементы и пакеты игр» на главной вели на экран с выдуманными пакетами (`lib/subscriptionsData.ts`).
- 🐛 **Заявка на тариф никогда не доходила**: `CreateRequest` выбирал несуществующую колонку `users.name` → 500, а приложение глотало ошибку и показывало «Заявка отправлена» из локального мока. Исправлено (`full_name AS name`), моки и `AsyncStorage`-фолбэки в `lib/user.ts` удалены — ошибки теперь видны.
- 🔒 **`POST /api/subscription/change` позволял любому пользователю самому включить себе платный тариф** без одобрения. Теперь самостоятельно можно перейти только на бесплатный «Старт»; платные — через заявку и одобрение администратора.
- **Подписка — только бизнес-аккаунты** (`internal/subscription`): все `/api/subscription*` проверяют `users.role = 'business'` по базе (не по JWT), клиенту — 403.
- **Тарифы для бизнеса** (миграция `000008_business_plans`): «Старт» 0 ₸ (1 комплекс, до 2 залов), «Бизнес» 9 990 ₸/мес (до 10 залов, финансы, клиенты, акции), «Премиум» 19 990 ₸/мес (безлимит залов, продвижение, сотрудники, менеджер). Коды `standard/pro/vip` прежние. Цены и состав — черновые, правятся одной миграцией.
- **Бизнес-кабинет → «Подписка»** ([`app/business/subscription.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/subscription.tsx)): текущий тариф, карточки тарифов с возможностями, «Отправить заявку», статус «на рассмотрении» и «Отозвать». Вход — карточка «Подписка» на «Моя Арена».
- **Статистика профиля** — `GET /api/me/stats` ([`internal/sport/client_stats.go`](file:///Users/miko/MyProduction/AlanGo/internal/sport/client_stats.go)): игры = прошедшие неотменённые брони пользователя, часы = их длительность, рейтинг = среднее оценок, без оценок 5.0. Новый пользователь: 0 · 0 ч · ★ 5.0.
- **Рейтинг клиента** (миграция `000009_client_ratings`): владелец площадки оценивает клиента 1–5 после окончания брони (`PUT /api/bookings/{id}/client-rating`, одна оценка на бронь, можно изменить). Только владелец арены этой брони, только после её окончания, только если бронь от зарегистрированного клиента. В бизнес-«Бронях» под прошедшей бронью — звёзды «Оцените клиента»; `client_rating` приходит в `GET /api/business/bookings`.
- **Убрано у клиентов**: «SportRent Club», бейдж тарифа у имени, «Спортивные абонементы» (профиль и гость), «Абонементы и пакеты игр» на главной, экран `/subscriptions` и `lib/subscriptionsData.ts`.
- **Проверка**: локальный сервер + чистая БД (миграции до 9): клиент на `/api/subscription*` → 403; бизнес видит новые тарифы, заявка → 202 и «pending», самостоятельный VIP → 403, «Старт» → 200; статистика клиента 0/0/5.0 → после 5 броней (2 прошедшие в арене, 1 отменённая, 1 будущая, 1 в чужой арене) 3 игры / 210 мин; оценки 4 и 5 → 4.5, переоценка 4→2 → 3.5; будущая бронь → 400, чужая арена и сам клиент → 403. `go build`, `go vet`, `tsc` проходят. В симуляторе (прод-API): профиль без клуба и абонементов, статистика 0 · 0 ч · ★ 5.0; «Подписка» в кабинете открывается (на проде пока старые названия тарифов — до деплоя миграции 000008). Звёзды оценки в «Бронях» не видны — на проде у арены нет прошедших броней.

### ⚙️ Настройки: проверка в симуляторе и исправления + правило чеклиста
- **Жалоба**: в настройках профиля нет вопросов, поддержки, уведомлений, тактильного отклика и кэша (задача была отмечена выполненной без открытия экрана).
- **Проверено в симуляторе** (шестерёнка в профиле → «Настройки»): Уведомления (системный запрос → «Включены»), Календарь («Скоро»), Тактильный отклик, Кэш (19.2 КБ → «Очистить» → 0 Б), Частые вопросы (экран FAQ, ответы раскрываются), Служба поддержки и Написать отзыв (mailto; в симуляторе без почты — подсказка с адресом), версия 1.0.0 (7). Экран есть в коде с коммита `23a6a05`, но в TestFlight-сборке 7 его нет: нужна новая сборка.
- 🐛 **Тактильный отклик не переключался**: `Switch` лежал внутри отключённого `Pressable` строки и не получал нажатия → нажатие на всю строку переключает отклик ([`app/settings/index.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/settings/index.tsx)).
- 🐛 **«Назад» в Настройках/FAQ не срабатывал** после перезагрузки (пустая история стека) → `router.canGoBack()`, иначе переход в профиль / в Настройки.
- ⚠️ **Политика конфиденциальности / Условия** открывают `https://alango.78.140.223.90.sslip.io/privacy` → **404**: веб-страницы `/privacy`, `/terms` есть в `ui/web`, но веб-сайт на этом адресе не развернут. Не исправлено.
- **Процесс**: в [`AGENTS.md`](file:///Users/miko/MyProduction/AlanGo/AGENTS.md) добавлено правило 8 — каждая задача раскладывается на чеклист (⬜ / ✅ проверено / ⚠️ не проверено), после работы — сверка сверху вниз и продолжение с первого незакрытого пункта.

### 🌗 Светлая тема по всему приложению
- **Жалоба**: в профиле переключатель темы «не реагирует», поставить светлую нельзя.
- **Причины**:
  1. Переключатель сохранял выбор, но экраны его не читали: в 55 файлах цвета были вписаны жёстко (`#0B0F0D`, `#141A17`, `#FFFFFF`…) или брались из статичной тёмной палитры `constants/theme`; от темы зависели только 8 файлов.
  2. `app.json` → `userInterfaceStyle: "dark"` / `Info.plist` `UIUserInterfaceStyle = Dark` намертво держали системный интерфейс (панель вкладок, алерты, клавиатура) тёмным.
  3. Обновление общего контекста (тема, язык) внутри нативной вкладки iOS монтировалось только при следующем касании — выбор «не срабатывал» визуально.
- **Палитра [`theme/palette.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/theme/palette.ts)**: семантические токены `background, surface, surfaceElevated, primary, primaryGlow, accent, textPrimary, textSecondary, textMuted, border, hairline, subtle, glassBorder, glassBackground, success, error, onPrimary, onImage, overlay` в тёмном и светлом вариантах (светлый — мятно-белый фон `#F3F6F4`, карточки `#FFFFFF`, зелёный `#00A65A`). Хуки `usePalette()` и `useThemedStyles(createStyles)`.
- **Перевод 55 экранов и компонентов** (скрипт + ручная доводка): `StyleSheet.create` → фабрика `createStyles(c: Palette)`, жёсткие цвета и `colors.*` → токены `c.*`, в каждый компонент — `usePalette()` и `useThemedStyles()`. Полупрозрачные зелёные/жёлтые/красные подложки, статусные цвета и тени оставлены как есть — работают в обеих темах. Исправлены 6 мест, найденных компилятором (константы статусов вне компонентов, переменная `c` города в `items.tsx`).
- **Система и навигация**: `ThemeProvider` вызывает `Appearance.setColorScheme` — нативная Liquid Glass панель вкладок, алерты и клавиатура следуют теме приложения («Системная» снимает переопределение). `userInterfaceStyle: "automatic"`, `UIUserInterfaceStyle = Automatic` (нужна пересборка нативного приложения — сделана для симулятора). Статус-бар светлый/тёмный по теме, фон стека, вкладки бизнес-кабинета и `NativeTabs` берут цвета из палитры.
- **Отклик переключателя**: после смены темы/языка в `ProfilePreferences` — локальное обновление состояния, чтобы изменение применилось без второго касания (проверено: тема меняется ~за секунду без дополнительных действий).
- **Проверка**: `tsc` проходит. В симуляторе светлая тема — главная (баннер, поиск, категории, карточки комплексов), «Залы», профиль, стеклянная панель вкладок и статус-бар; обратно в тёмную. Остальные экраны (бизнес-кабинет, бронирование, настройки, модалки) переведены, но вручную в светлой теме не просмотрены — возможны отдельные места с плохим контрастом (например, белые иконки поверх фото получили `textPrimary`).

### 🏠 Главная, профиль, настройки (как в Vison) и нативный Liquid Glass таббар
- **Главная (`app/(tabs)/index.tsx`)**:
  - «Абонементы и пакеты игр» перенесены в самый низ экрана (после «Спортивных событий»);
  - «Популярные залы» — максимум 4, компактная сетка 2×2 (фото 96 px, название, вид спорта, цена, сердечко). Убраны выдуманные расстояния «1.8 км…», рейтинг 4.8 и отзывы 120 по умолчанию.
- **Баннер активной брони ([`components/LiveMatchIsland.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/LiveMatchIsland.tsx))**: 🐛 раньше всем показывалась заглушка «Nomad Pro Complex · 42 мин». Теперь баннер строится из реальной брони пользователя на сегодня (идёт сейчас или начнётся в ближайшие 3 часа, `GET /api/bookings?my=true`), обновляется раз в минуту, показывает «ещё N мин» / «через N мин» и код брони. Справа крестик ✕ — скрывает баннер для этой брони (запоминается). Нет брони — нет баннера. Новый `getMyActiveBooking()` в `lib/sportRentData.ts`.
- **Профиль**: блок «Персональные данные», «Выйти» и «Удалить аккаунт» перенесены на экран **«Настройки аккаунта»** ([`app/settings/account.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/settings/account.tsx)). На профиле — новый блок [`components/ProfilePreferences.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/ProfilePreferences.tsx): тема (Системная / Светлая / Тёмная), язык (Қазақша / Русский / English), «Настройки аккаунта», «Пригласить друга» (системное «Поделиться»). Гость видит тему, язык и приглашение.
- **Язык**: добавлена локаль `kk`. Перевода пока нет — строки откатываются на русский (в профиле показана подпись об этом).
- **Экран «Настройки» (`app/settings/index.tsx`)** переписан по образцу Vison:
  - «Общие»: уведомления (статус; запрос разрешения или переход в системные настройки), календарь «Синхронизация с Google Calendar — скоро», тактильный отклик, кэш приложения (размер + очистка кэша залов, арен, броней, графиков и чатов; вход и настройки сохраняются);
  - «Помощь и отзывы»: частые вопросы (новый экран [`app/settings/faq.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/settings/faq.tsx) — бронирование, оплата, бизнес-аккаунт), служба поддержки и «Написать отзыв» (письмо на `SUPPORT_EMAIL` с версией и аккаунтом);
  - «О приложении»: версия и сборка, политика, условия. Тема, язык, выход и удаление переехали в профиль и «Настройки аккаунта».
- **Таббар — настоящий Liquid Glass на iOS** ([`app/(tabs)/_layout.ios.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/_layout.ios.tsx)): системный `UITabBar` через `NativeTabs` (expo-router), как в Vison. На iOS 26+ система рисует плавающую стеклянную панель со стеклянной линзой, перетекающей к выбранной вкладке. SF Symbols: house / sportscourt / trophy / bubble / person, акцент `colors.primary`. Android оставлен на JS-таббаре `LiquidGlassTabBar`. Пересборка не потребовалась — нативные вкладки уже есть в `react-native-screens`.
- **Проверка**: `tsc` проходит. В симуляторе — нативная стеклянная панель вкладок, баннер скрыт (активной брони нет), сетка 4 залов и абонементы внизу, профиль с темой, языком и «Настройками аккаунта». Экраны «Настройки», «Настройки аккаунта», «Частые вопросы» в симуляторе не открывались (пользователь параллельно работал в симуляторе).
- **Известно**: «Светлая» тема переключается, но многие экраны свёрстаны с жёсткими тёмными цветами — светлая тема выглядит неполно (было и раньше). Google Calendar требует бэкенд (OAuth, токены) — отдельная задача. Бизнес-кабинет оставлен на JS-таббаре: у него есть скрытые вкладки (выручка, клиенты, сотрудники, акции), которые `NativeTabs` не поддерживает.

### 📦 Подготовка сборки 1.0.0 (7) для TestFlight
- **Номер сборки 6 → 7** в `app.json` (`ios.buildNumber`), `ios/AlanGo/Info.plist` (`CFBundleVersion`) и `AlanGo.xcodeproj` (`CURRENT_PROJECT_VERSION`, Debug и Release), в `scripts/build_testflight.sh` — билд и имя архива `AlanGo_v1.0.0_b7.xcarchive`. Версия остаётся `1.0.0`. Папка `ios/` в `.gitignore`.
- **Проверка релизного JS-бандла** (`expo export:embed --dev false`): собирается (1385 модулей), содержит боевой API `alango.78.140.223.90.sslip.io`, Google Client ID, `StandaloneTabBar` и `logo_url`. Нет `localhost:8092`, `switchTestAccount`, «Тестовый вход». `tsc` проходит, поды синхронизированы. `xcodebuild` не запускался.
- **Что нового относительно сборки (6)**: логотип арены (аватарка бизнеса) — загрузка в профиле бизнеса, показ в карточках комплексов, на странице комплекса и в чате (бэкенд с миграцией 000007 уже на проде); нижняя капсула навигации на экранах «Спорткомплексы» и «Комплекс».
- **Сборка в Xcode**: открыть `ui/mobile/ios/AlanGo.xcworkspace` → «Any iOS Device (arm64)» → Product → Archive → Distribute App → App Store Connect → Upload.

### 🚀 Деплой бэкенда (2026-11-12, 16:49 UTC, коммит `5c26256`)
- **Что выкачено**: логотип арены (аватарка бизнеса) — поле `logo_url`, `POST`/`DELETE /api/arenas/{id}/logo`, миграция **000007_arena_logo**.
- **Бэкап**: `/root/backups/alango/alango_backup_20261112_164851.sql.gz` (14 таблиц, дамп полный). До деплоя схема 6.
- **Выкатка**: бинарник собран локально (linux/amd64, md5 `5499f17e…`), прежний (`95e270bb…`) — `bin/server.prev`. Исходники и `migrations` синхронизированы в `/root/AlanGo`, `docker cp` бинарника и миграций в `alango-api`, рестарт. Миграция 000007 применилась при старте, схема 7 (`dirty = false`). Образ: прежний сохранён как `alango-app:pre-20261112-logo`, текущий контейнер зафиксирован как `alango-app:latest`.
- **Проверка на проде**: `/api/arenas`, `/api/halls`, `availability` → 200; все 5 арен отдают `logo_url`; `POST` и `DELETE /api/arenas/1/logo` без токена → 401; ошибок в логах нет.
- **Откат**: `docker cp /root/AlanGo/bin/server.prev alango-api:/app/server && docker restart alango-api`. Миграция 000007 только добавляет колонку с дефолтом, старый бинарник с ней совместим.

### 🧭 Нижняя капсула навигации на экранах «Спорткомплексы» и «Комплекс»
- **Проблема**: `app/arenas.tsx` и `app/arena/[id].tsx` лежат в корневом `Stack` поверх `(tabs)`, поэтому при открытии спорткомплекса нижняя капсула пропадала.
- **[`components/LiquidGlassTabBar.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/LiquidGlassTabBar.tsx)**: внешний вид капсулы вынесен в `TabBarCapsule` (`tabs`, `activeTab`, `onTabPress`). `LiquidGlassTabBar` (таб-бар навигатора) рендерит его с прежней логикой `tabPress`, внешне без изменений. Новый `StandaloneTabBar` — капсула для экранов поверх табов: подсвечена «Главная», нажатие на вкладку — `router.dismissTo("/(tabs)/<вкладка>")` (закрывает экраны до табов и открывает выбранную).
- **Экраны**: `StandaloneTabBar` добавлен на «Спорткомплексы» и страницу комплекса. На странице комплекса нижний отступ скролла `40` → `spacing.bottomScrollPadding`, фон `#0B0F0D` → `colors.background`. Навигация не перестраивалась: переходы на комплекс с карты, из бизнес-кабинета и со страницы зала и кнопка «Назад» работают как раньше. Экран зала (`hall/[id]`) без капсулы — там своя нижняя кнопка «Забронировать».
- **Проверка**: `tsc` проходит; в симуляторе капсула видна на «Спорткомплексах» и в Nomad Pro Complex, нажатие «Залы» со страницы комплекса закрывает экраны и открывает вкладку «Залы». Первая горячая перезагрузка дала «Element type is invalid» (гонка Fast Refresh при одновременном изменении файлов), после перезапуска приложения ошибки нет.

### 🖼 Аватарка бизнеса: логотип арены
- **Задача**: у бизнес-аккаунта не было своей аватарки. В профиле бизнеса карточка арены без обложки была пустым тёмным блоком.
- **Бэкенд**: миграция `000007_arena_logo` добавляет колонку `arenas.logo_url` (отдельно от обложки `image_url`). Поле `logo_url` теперь есть в `/api/arenas` и `/api/arenas/{id}`. Новые эндпоинты (только для владельца арены): `POST /api/arenas/{id}/logo` (multipart `photo`, JPEG/PNG/WebP до 5 МБ, старый файл удаляется) и `DELETE /api/arenas/{id}/logo` ([`internal/sport/arena_logo.go`](file:///Users/miko/MyProduction/AlanGo/internal/sport/arena_logo.go)). `PATCH /api/arenas/{id}` больше не может перезаписать `logo_url`.
- **Профиль бизнеса** ([`app/business/profile.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/profile.tsx)): круглый логотип 72px рядом с названием арены, значок камеры. Если логотипа нет, показывается первая буква названия. Нажатие: выбрать фото → квадратный кроп (`AvatarCropModal`) → загрузка с индикатором. Если логотип уже есть, можно выбрать новое фото или удалить его. Без обложки карточка получает фон `colors.surface` вместо пустого блока.
- **Клиенты видят логотип**: в `ArenaCard` (экран «Спорткомплексы»), на странице арены `arena/[id].tsx` и как аватар в чате с ареной.
- **Проверка**: `go build`, `go vet`, `go test ./internal/...`, `tsc` проходят. В симуляторе не проверено: на сервере ещё нет миграции 000007 и нового эндпоинта, нужен деплой бэкенда.

### 📦 Подготовка сборки 1.0.0 (6) для TestFlight
- **Номер сборки 5 → 6** в `app.json` (`ios.buildNumber`), `ios/AlanGo/Info.plist` (`CFBundleVersion`) и `AlanGo.xcodeproj` (`CURRENT_PROJECT_VERSION`, Debug и Release). Версия остаётся `1.0.0`. Папка `ios/` в `.gitignore`, поэтому в коммит попадает только `app.json`.
- **`scripts/build_testflight.sh`**: устаревшие «билд 2» и имя архива `AlanGo_v1.0.0_b2.xcarchive` исправлены на 6.
- **Проверка релизного JS-бандла** (`expo export:embed --dev false`): собирается (1385 модулей, 2,9 МБ), содержит боевой API `alango.78.140.223.90.sslip.io` и Google Client ID. Нет `localhost:8092`, `switchTestAccount`, «Тестовый вход». `tsc` проходит, поды синхронизированы (`Podfile.lock` = `Manifest.lock`). `xcodebuild` не запускался, чтобы не мешать Archive в Xcode.
- **Что нового относительно сборки (5)**: исправлена ошибка «Создать зал» (пустой кэш арен), новая форма зала с размерами, оснащением и фото, кнопка «Настроить график» на карточке зала, отдельный экран «Спорткомплексы» с крупными карточками, футбольный мяч на сплэше.
- **Сборка в Xcode**: открыть `ui/mobile/ios/AlanGo.xcworkspace` → «Any iOS Device (arm64)» → Product → Archive → Distribute App → App Store Connect → Upload.

### 🚀 Деплой бэкенда (2026-11-12, 16:31 UTC, коммит `41ac867`)
- **Что выкачено**: признак `schedule_configured` в `/api/halls` (коммит `236c3fd`) — единственное изменение бэкенда после прошлого деплоя (`81a288a`); миграций нет, схема остаётся 6.
- **Бэкап**: `/root/backups/alango/alango_backup_20261112_163043.sql.gz` (14 таблиц, дамп полный).
- **Выкатка**: бинарник md5 `95e270bb…` (прежний — `bin/server.prev`), `docker cp` + рестарт `alango-api`; образ: прежний сохранён как `alango-app:pre-20261112-schedflag`, текущий зафиксирован как `alango-app:latest`.
- **Проверка**: `/api/arenas`, `/api/halls`, `availability` → 200; 13 залов отдают `schedule_configured` (сидовые — `true`, новые залы арены «Te» — `false`); ошибок в логах нет.

### ⚽ Сплэш: вместо теннисного мяча пролетает футбольный
- **[`components/AnimatedSplashScreen.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/AnimatedSplashScreen.tsx)**: нарисованный стилями неоновый теннисный мяч (`#C6FF00`, пунктирный шов, блик) заменён на векторный футбольный — `MaterialCommunityIcons "soccer"` на белом круге. Цвета взяты из токенов (`colors.textPrimary`, `colors.background`, свечение `colors.primary`), хардкод HEX у мяча убран. Траектория, вращение, масштаб, шлейф, тайминги и вибрация не менялись. Теннисный мяч, нарисованный на самом логотипе (`assets/icon.png`), не трогали.
- **Проверка**: `tsc` проходит; в симуляторе iPhone 17 Pro при запуске справа от логотипа пролетает белый футбольный мяч с зелёным шлейфом.

### 🏢 Отдельный экран «Спорткомплексы» с крупными карточками
- **Задача**: «Все (N)» в блоке «Спорткомплексы и арены» открывал общий каталог залов. Спорткомплекс — это набор залов, ему нужен свой экран и своя карточка.
- **Экран [`app/arenas.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/arenas.tsx)**: шапка «Спорткомплексы · г. Астана · N комплексов», поиск по названию и адресу, фильтр по виду спорта, сортировка «Рейтинг / Больше залов / Дешевле», пустое состояние, обновление жестом. Выбранный на главной вид спорта передаётся фильтром (`?sport=`).
- **Карточка [`components/ArenaCard.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/ArenaCard.tsx)**: обложка 200 px с затемнением, бейдж типа («Спорткомплекс / Отдельный зал / Открытая площадка» из `venue_type`), рейтинг, крупное название и адрес на обложке; часы работы, виды спорта; лента «Внутри N залов» с мини-плитками (фото, название, вид спорта, цена) — нажатие открывает зал; «от X ₸ / час» по реальным ценам залов (без залов — «Цены уточняются», без подстановки 12 000 ₸); кнопка «Смотреть комплекс» → `/arena/{id}`.
- **Главная**: «Все (N)» ведёт на новый экран. `Arena` в `lib/sportRentData.ts` получила `venueType`.
- **Проверка**: `tsc` проходит; в симуляторе «Все (5)» → «Спорткомплексы», 5 комплексов, карточка Nomad Pro Complex с 3 залами и ценой от 12 000 ₸. Deep link `alango://arenas` из симулятора не открыл экран (остался на главной) — переход проверен кнопкой.
- **Замечено**: у сидового зала «Футбольный манеж» картинка не загружается — плитка остаётся пустой (битая ссылка на Unsplash в сид-данных).

### 📅 Кнопка «Настроить график» на карточке зала
- **Карточка зала (`app/business/halls.tsx`)**: рядом с редактированием — кнопка графика зала. Пока у зала нет своего графика: «📅 Настроить график» (зелёная обводка) и карандаш без подписи. Когда график сохранён: иконка 📅 без подписи и «✎ Редактировать». Обе подписи в одну строку с ценой не помещаются (ширина ~370 pt), поэтому подпись показывается только у главного действия. Список залов обновляется при возврате на вкладку (`useFocusEffect`).
- **Переход на нужный зал**: кнопка открывает вкладку «График» с параметром `hallId`; `app/business/schedule.tsx` сразу выбирает этот зал (если зал только что создан — сначала перечитывает список).
- **Бэкенд**: `GET /api/halls` и `/api/halls/{id}` отдают `schedule_configured` (есть ли строки в `hall_schedules`). Проверено на временной БД: сидовый зал `true` (график скопирован миграцией 000006), новый зал `false` → после `PUT /schedule` `true`.
- **Проверка**: `go build`, `tsc` проходят; в симуляторе карточка показывает «Настроить график». Переход по кнопке в симуляторе до конца не проверен — пользователь параллельно работал в симуляторе. До деплоя прод не отдаёт `schedule_configured`, поэтому у всех залов кнопка в варианте «Настроить график».

### 🚀 Деплой бэкенда (2026-11-12, 16:10 UTC, коммит `81a288a`)
- **Бэкап**: `/root/backups/alango/alango_backup_20261112_160943.sql.gz` (13 таблиц, дамп полный). До деплоя: схема 4, 13 залов, 4 брони.
- **Выкатка**: бинарник собран локально (linux/amd64, md5 `c41ef126…`), прежний — `bin/server.prev`. `docker cp` бинарника и миграций в `alango-api`, рестарт, исходники синхронизированы в `/root/AlanGo`. Применены миграции **000005** (размеры и галерея залов) и **000006** (графики залов): `schema_migrations` = 6, `dirty = false`, в `hall_schedules` скопировано 77 строк из графиков арен. Залы без графика арены (новые бизнес-арены) используют стандартный 08:00–23:00, слоты 60/90 мин, до первой настройки.
- **Образ**: прежний `alango-app:latest` сохранён как `alango-app:pre-20261112-schedules`, текущий контейнер зафиксирован как `alango-app:latest` (`docker commit`: бинарник `c41ef126…` + миграции 1–6) — пересоздание контейнера не откатит бэкенд.
- **Проверка на проде**: `/api/arenas`, `/api/halls` → 200. Зал 101 отдаёт `photos`, `length_m`, `max_people`, график на 7 дней (08:00–23:00, 60/90). `availability` на завтра — 15 свободных слотов по 15 000 ₸. Без токена `PUT /schedule` и `POST /photos` → 401. Бронь с датой «Сегодня» и бронь в прошлом → 400. Новых броней не создано (4). В логах ошибок нет.
- **Откат**: `docker cp /root/AlanGo/bin/server.prev alango-api:/app/server && docker restart alango-api`. Миграции 000005/000006 только добавляют колонки и таблицу.

### 🗓️ Свой график и слоты у каждого зала; брони без конфликтов
- **Задача**: у спорткомплекса с несколькими залами был один общий график, поэтому слоты броней конфликтовали. Нужно: у каждого зала свой график и свои слоты; свободные слоты — обычного цвета, недоступные по графику или занятые — тусклые.
- **Найдено при разборе (исправлено)**:
  - сервер ловил конфликт только при **точном совпадении строки** времени: «19:00 – 20:30» и «20:00 – 21:00» проходили обе;
  - бронь не проверялась по графику: можно было забронировать выходной, ночь или прошедшее время;
  - клиент отправлял дату словом **«Сегодня»**, при пустом телефоне подставлял чужой номер **+7 (777) 123-45-67**, а **цену присылал сам клиент**;
  - номер брони `SR-xxx` выбирался из 900 вариантов — при совпадении бронь падала (unique);
  - `POST /api/bookings` висел на публичном маршруте без авторизации — брони не привязывались к пользователю, `?my=true` не работал;
  - ручная запись в кабинете создавала бронь **только в памяти телефона**, на сервер не отправляла.
- **Бэкенд**:
  - миграция `000006_hall_schedules`: таблица `hall_schedules` (зал × день недели: выходной, начало, конец, длительности слотов), индекс `bookings(hall_id, booking_date)`. Существующие залы получили копию графика своей арены (на тестовой БД — 77 строк = 11 залов × 7 дней). `arena_schedules` остаётся шаблоном для залов без своего графика;
  - [`internal/sport/hall_schedule.go`](file:///Users/miko/MyProduction/AlanGo/internal/sport/hall_schedule.go): `GET /api/halls/{id}/schedule` (публично), `PUT /api/halls/{id}/schedule` (только владелец; проверка «конец позже начала», длительности 30–360 мин кратно 30);
  - `GET /api/halls/{id}/availability?date=ГГГГ-ММ-ДД&duration=60` — слоты с шагом 60 мин со статусами `free` / `booked` / `closed` / `past` и ценой за выбранную длительность; без данных клиентов;
  - создание брони: дата строго `ГГГГ-ММ-ДД`, слот внутри графика зала, не в прошлом (часовой пояс UTC+5), длительность из разрешённых. Проверка **пересечения интервалов** в транзакции с блокировкой строки зала (`SELECT … FOR UPDATE`). Арена берётся из зала, **цена считается на сервере**, телефон — минимум 10 цифр, код брони `AG-XXXXXX` (криптослучайный). Зал на техобслуживании или скрытая арена → 422, занято → 409;
  - `auth.OptionalAuthMiddleware`: `POST/GET /api/bookings` узнают вошедшего пользователя — бронь привязывается к `user_id`, `?my=true` возвращает свои брони полностью.
- **Мобильное приложение**:
  - «График» в кабинете (`app/business/schedule.tsx`): выбор зала сверху, сохранение графика на сервер для выбранного зала, кнопка «Скопировать этот график на все залы», пустое состояние «Сначала добавьте зал»;
  - экран зала (`app/hall/[id].tsx`): ближайшие 7 дней с настоящими датами; выбор длительности (1 ч / 1 ч 30 мин …) из разрешённых залом; слоты с сервера — **свободные яркие, занятые / вне графика / прошедшие тусклые и не нажимаются** с подписью «Занято» / «Не по графику» / «Прошло»; кнопка «Забронировать 19:00»; в окне брони поля «Имя» и «Телефон» вместо заглушки; итоговая сумма из ответа сервера;
  - ручная запись (`components/ManualBookingModal.tsx`): 7 дней, длительность, слоты выбранного зала с той же занятостью, бронь сохраняется на сервере. Поля «Стоимость» и «Оплата при бронировании» убраны — сумму считает сервер, а оплата на сервере пока не хранится;
  - `lib/sportRentData.ts`: `getHallSchedule`, `saveHallSchedule`, `getHallAvailability`, `createHallBooking`, `isoDate`.
- **Проверка** (временные Postgres и Redis): по умолчанию у зала 08:00–23:00, слоты 60/90. Чужой пользователь → 403 на график. Неверный график → 400. Бронь 19:00 на 90 мин → 201, цена 18 000 ₸ (присланная клиентом 1 ₸ проигнорирована), привязана к пользователю. 20:00 → 409 (пересечение), соседний 18:00 → 201. Выходной зал, вне графика, длительность 45, прошлое, «Сегодня», телефон «123» → 400. **5 одновременных запросов на 21:00 → ровно одна бронь** (201 + 4 × 409). Доступность после броней: 18:00–20:00 `booked`, 21:00 `free`. Публичный список без имён и телефонов, `my=true` — свои брони. `go vet`, `go test`, `tsc` проходят.
- **Нужен деплой бэкенда** (вместе с залами и галереей: миграции 000005 и 000006). До него на проде вкладка «Расписание» покажет «Не удалось загрузить свободное время».
- **Ограничения**: каскадный график на экране «График» хранится только на телефоне — сервер его не поддерживает. Отзывы на экране зала — демо-данные (`REVIEWS_MOCK`). Размеры зала в `lib/hallOptions.ts` расширены до 1000 м с переменным шагом (правка вне агента, совместима с бэкендом 0–1000 м).

### 🏟️ Залы: выпадающие списки, размер, галерея до 5 фото; «Финансы» без фейковых цифр
- **«Финансы и выручка» ([`lib/businessCrmData.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/businessCrmData.ts), `app/business/income.tsx`)**: убраны вписанные значения — 84 000 ₸ и «5 броней» при нулевой выручке, 15 000 ₸ средний чек, 74 % загрузка, «+18.4 %», «брони × 2» часов, выручка залов «цена × 3», способ оплаты по кругу.
  - Переключатель периода (Сегодня / 7 / 30 дней / Всё время) теперь реально фильтрует брони по дате. Раньше он ни на что не влиял.
  - Рост показывается только относительно предыдущего периода с выручкой. Загрузка = часы броней ÷ (залы × 15 ч × дни периода). Средний чек «—», если ничего не сыграно. Добавлены пустые состояния.
- **Форма зала (`app/business/halls.tsx`)**:
  - новый компонент [`components/SelectField.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/SelectField.tsx) — выпадающий список с нижним листом;
  - справочники [`lib/hallOptions.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/hallOptions.ts): 13 типов покрытия (паркет, ПВХ-линолеум, резина, модульное, искусственный/натуральный газон, хард, теннисный грунт, лёд, песок, татами, ковролин, асфальт/бетон), вместимость 2–50 человек, длина и ширина 10–100 м с шагом 5 м;
  - галерея до 5 фото: у существующего зала фото загружается/удаляется сразу, у нового — после создания зала. Первое фото помечено «Обложка»;
  - убраны предзаполненные демо-значения (газон 50 мм, оснащение, описание, фото с Unsplash). Цена обязательна;
  - 🐛 сохранение зала раньше глотало ошибки сервера и «сохраняло» только на телефоне — теперь ошибки показываются, данные берутся с сервера;
  - карточка зала: заглушка «Добавьте фото зала», счётчик фото, строка «Размер»; поле цены выровнено со списками (50 px, радиус 14).
- **Экран зала у клиента (`app/hall/[id].tsx`)**: новый компонент [`components/PhotoGallery.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/PhotoGallery.tsx) — листаемая галерея с точками и счётчиком, по нажатию полноэкранный просмотр. Убран фейковый счётчик «1/12» и чип «Крытый». Показываются реальные вместимость, размер и покрытие.
- **Бэкенд**:
  - миграция `000005_hall_details`: в `halls` добавлены `length_m`, `width_m`, `max_people`, `photos text[]`;
  - [`internal/sport/hall_photos.go`](file:///Users/miko/MyProduction/AlanGo/internal/sport/hall_photos.go): `POST /api/halls/{id}/photos` (multipart `photo`, только владелец, максимум 5, до 5 МБ, JPEG/PNG/WebP) и `DELETE /api/halls/{id}/photos?url=` (файл удаляется с диска). `image_url` всегда = первое фото;
  - `POST /api/halls`: галерея и обложка меняются только через `/photos` (присланные `image_url`/`photos` игнорируются). Проверка размеров (0–1000 м) и вместимости;
  - 🐛 новый зал получал рейтинг 4.8: GORM пропускает нулевое поле с `default` и считывает значение по умолчанию через RETURNING. Теперь новый зал создаётся с рейтингом 0.
- **Проверка**: временные Postgres и Redis — чужой пользователь получает 403 на загрузку и удаление, 5 фото загружаются, 6-е отклоняется (400), удаление обложки сдвигает её на следующее фото и стирает файл (404), редактирование не затирает галерею, размер −5 → 400, рейтинг нового зала 0. `go vet`, `go test`, `tsc` проходят. В симуляторе: форма со списками и галереей, выбор покрытия, «Финансы» с нулями.
- 🐛 **Ошибка «Создать зал» в сборке 1.0.0 (5) (диагностика 2026-11-12)**: старый `saveNewHall` брал арену из локального кэша `arenas.find(...) || arenas[0]` и читал `arena.title`. После удаления демо-данных кэш арен пуст → `TypeError` до запроса на сервер, зал не создаётся. В новой форме `saveNewHall` кэш арен не использует — исправлено этим изменением; в TestFlight попадёт со следующей сборкой.
- 🐛 **Вместимость, размеры и оснащение «не сохранялись» при создании зала** (2026-11-12):
  - причина 1 — форма теряла нажатия: у `ScrollView` модалки не было `keyboardShouldPersistTaps`, поэтому при открытой клавиатуре (после ввода цены/названия) первое нажатие на список или чип оснащения только закрывало клавиатуру и ничего не выбирало. Исправлено: `keyboardShouldPersistTaps="handled"` на форме и горизонтальных списках, `keyboardDismissMode="on-drag"`, `SelectField` закрывает клавиатуру при открытии списка;
  - причина 2 — на проде старый бэкенд без миграции `000005`: `length_m`/`width_m`/`max_people` отбрасываются. Вместимость видна только из текстового `capacity`, длина и ширина теряются до деплоя бэкенда.
- **Длина и ширина зала до 1000 м** (`lib/hallOptions.ts`): 10–100 м шаг 5, 110–200 м шаг 10, 250–1000 м шаг 50 (45 значений). Бэкенд уже принимает 0–1000 м.
- **Проверка в симуляторе против прода**: ввод цены → сразу нажатие на «LED-освещение» срабатывает с первого раза; создан тестовый зал «Еуые Сдфгву» (футбол, искусственный газон, 15 000 ₸, до 10 человек, 40 × 20 м, LED + прокат ракеток) — оснащение и вместимость сохранились, размер не сохранился (старый бэкенд). `tsc` проходит. Тестовый зал остался на проде.
- **Нужен деплой бэкенда**: до него на проде нет новых полей и эндпоинтов фото (форма сохранит зал без размеров, загрузка фото вернёт 404).
- **Осталось на экране зала**: запасной адрес «Астана, ул. Нур-Султан 12» и расстояние «2,4 км» вписаны в код.

### 📦 Подготовка сборки 1.0.0 (5) для TestFlight
- **Номер сборки 4 → 5** в `app.json` (`ios.buildNumber`), `ios/AlanGo/Info.plist` (`CFBundleVersion`) и `AlanGo.xcodeproj` (`CURRENT_PROJECT_VERSION`, Debug и Release). Версия остаётся `1.0.0` (`MARKETING_VERSION`, `CFBundleShortVersionString`).
- **Проверка релизного JS-бандла** (`expo export:embed --dev false`, как при Archive): собирается (1379 модулей), содержит боевой API `alango.78.140.223.90.sslip.io` и оба Google Client ID. Нет `localhost:8092`, `switchTestAccount`, «Тестовый вход», демо-клиентов CRM.
- **Нативная часть**: entitlements — Sign in with Apple + `aps-environment` (Xcode при Archive с автоматической подписью выставит production). URL-схемы `alango`, `kz.alango.app`, `com.googleusercontent.apps.944908121160-1bi2…`. Поды синхронизированы (`Podfile.lock` = `Manifest.lock`, есть ExpoImageManipulator, RNGoogleSignin, ExpoAppleAuthentication, react-native-webview). Подпись: Automatic, команда `4CKDU7Z38L`, bundle `kz.alango.app`.
- **Что входит в сборку**: вход Apple / Google / email; аватар с обрезкой; бизнес-аккаунт (мастер, отключение, включение); кабинет только по своей арене без демо-данных; экраны событий.
- **Известные заглушки (до ревью App Store)**: статистика «14 игр / 28 ч / 4.9» и «SportRent Club» в профиле. Демо-данные в слое данных как запасной вариант при сетевых ошибках: `lib/sportRentData.ts` (тестовые аккаунты, `INITIAL_*`), `lib/user.ts` (`MOCK_ME` подставляется при ошибке `getMe`/`updateMyProfile`). Подпись «dev.arena1» как запасной email в профиле кабинета.
- **Сборка в Xcode**: открыть `ui/mobile/ios/AlanGo.xcworkspace` → устройство «Any iOS Device (arm64)» → Product → Archive → Distribute App → App Store Connect → Upload.
- **Инцидент при сборке**: Clean в Xcode падал с «Build service could not create build operation: unable to initiate PIF transfer session (operation in progress?)». Причина: одновременно шла пробная `xcodebuild`-сборка того же workspace (агент), и завис сервис сборки (`SWBBuildService`) Xcode, не перезапускавшегося с 2026-11-08. Решение: пробная сборка остановлена, Xcode полностью перезапущен (⌘Q). Вывод на будущее: не запускать `xcodebuild` параллельно со сборкой в Xcode.
- ✅ **Сборка 1.0.0 (5) загружена в App Store Connect / TestFlight** (2026-11-12).

### 🔑 Вход через Google: проект Firebase «AlanGo» и OAuth-клиенты
- **Почему не было кнопки**: код входа (`lib/googleAuth.ts`) был готов, но скрывал кнопку без `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`. Клиенты Vison не подходят: iOS-клиент привязан к bundle `kz.vison.app`, а окно согласия показывало бы «Vison».
- **Firebase / Google Cloud** (сделано в консоли):
  - создан проект **AlanGo** (`alango-27ee7`, план Spark), без Gemini и Google Analytics;
  - Authentication → провайдер **Google** включён, публичное имя «AlanGo», email поддержки — аккаунт владельца;
  - зарегистрировано iOS-приложение `kz.alango.app` («AlanGo iOS»), автоматически созданы OAuth-клиенты:
    - iOS: `944908121160-1bi2a5l9i76evjh6gl1m57clp62gvav8.apps.googleusercontent.com`;
    - Web: `944908121160-00qslqrtpmb770bjd5ngsmiu2ps1k866.apps.googleusercontent.com`;
  - экран согласия: **In production**, тип External — войти может любой пользователь Google.
- **Мобильное приложение**:
  - `ui/mobile/.env`: `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` и `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`;
  - `app.json`: плагин `@react-native-google-signin/google-signin` с `iosUrlScheme`;
  - `ios/AlanGo/Info.plist`: добавлена URL-схема `com.googleusercontent.apps.944908121160-1bi2…` (точечно, без `expo prebuild`, чтобы не перегенерировать нативный проект);
  - сборка пересобрана и установлена в симулятор.
- **Проверка в симуляторе**: на экране входа появилась «Войти через Google», по нажатию iOS показывает системный запрос «AlanGo хочет использовать accounts.google.com». Сам вход не пройден: нужен Google-аккаунт пользователя и настройка сервера.
- **Бэкенд**: локальный `.env` — `GOOGLE_CLIENT_IDS=<web>,<ios>`. На сервере `/root/AlanGo/.env` значение пока пустое, поэтому `/api/auth/google` отвечает 503.
  - **Деплой (2026-11-12, 14:47 UTC)**: бэкап `alango_backup_20261112_144727.sql.gz` (полный). Старый образ сохранён как `alango-app:pre-20261112`, текущий контейнер зафиксирован как `alango-app:latest` (`docker commit`: бинарник `64ba3cbf…` + миграции 1–4). `.env` скопирован в `.env.bak-20261112`, в `.env` прописан `GOOGLE_CLIENT_IDS=<web>,<ios>` (остальные строки не менялись). Затем `docker compose up -d --no-build --no-deps app`. Проверка: `/api/auth/google` с поддельным токеном → 401 «invalid google token» (было 503), `/api/arenas` и `/api/halls` → 200, `/api/business/me` без токена → 401, аватар из `/uploads` → 200, volume `uploads` на месте.
  - Попытка входа пользователя в 14:47 UTC вернула «google sign-in is not available»: она пришлась на момент до пересоздания контейнера.
  - ✅ **14:49 UTC — вход через Google работает**: окно Google «Повторный вход в приложение AlanGo» (название проекта отображается правильно), создан аккаунт `mikos.zh.dev@gmail.com` («Miko z») с фото из Google.
  - Замечено в профиле (не исправлено): статистика «14 игр / 28 ч / 4.9» вписана в код, блок подписки называется по старому бренду «SportRent Club».
  - ⚠️ Особенность деплоя (на будущее): `.env` подхватывается только при **пересоздании** контейнера. Образ `alango-app` собран 2026-11-05 и содержит старый бинарник, а свежие бинарники кладутся в контейнер через `docker cp`. Пересоздание из старого образа откатило бы бэкенд. План: `docker commit alango-api alango-app` → прописать `GOOGLE_CLIENT_IDS` → `docker compose up -d --no-build app`.

### 🚀 Деплой бэкенда на VPS (2026-11-12, вечер, коммит `7bf9eab`)
- **Бэкап**: `/root/backups/alango/alango_backup_20261112_143053.sql.gz` (13 таблиц, маркер «dump complete» на месте).
- **Сборка и выкатка**: бинарник собран локально (linux/amd64, md5 `64ba3cbf…`), прежний сохранён как `bin/server.prev`. `docker cp` в `alango-api`, рестарт, исходники синхронизированы в `/root/AlanGo`. Новых миграций нет (схема остаётся на версии 4).
- **Проверка на проде**: `/api/arenas`, `/api/halls` → 200. Без токена `PATCH /api/arenas/1`, `POST /api/halls`, `/api/business/bookings`, `/api/business/dashboard` → 401. Публичные брони (4 шт.) отдаются без имён и телефонов. Арена #5 «Te» (`owner_id = 1`) на месте.
- **Откат**: `docker cp /root/AlanGo/bin/server.prev alango-api:/app/server && docker restart alango-api`.

### 🔐 Бизнес-кабинет: только свои данные, проверка владельца на бэкенде, без моков
- **Жалоба**: у нового бизнес-аккаунта в «Клиентской базе» было 5 «игроков» (LTV 481 000 ₸), во вкладке «Залы» — 3 чужих зала, шапка «Залы комплекса» уехала за экран.
- **Причины**:
  - во всех экранах кабинета (`halls`, `schedule`, `bookings`, `clients`, `staff`, `income`, `profile`) стоял фолбэк `arenaId || 1`: пока номер арены не загрузился, показывалась арена #1 «Astana Arena Sport» (в `profile` ещё `|| all[0]`, и сохранение могло изменить чужую арену);
  - `lib/businessCrmData.ts` подмешивал 5 выдуманных клиентов (`SEED_CLIENTS`) к любой арене и сеял 3 демо-сотрудников (`INITIAL_STAFF`);
  - в шапке «Залов» колонка с текстом не ограничивалась по ширине и выталкивала кнопку «Добавить».
- **Мобильное приложение**:
  - `lib/business.ts`: `resolveMyArenaId()` и хук `useMyArenaId()` — своя арена с сервера (`/api/business/me`), у сотрудников — из сессии. Фолбэка на чужую арену больше нет ни в одном экране.
  - `lib/sportRentData.ts`: `getOwnArenaBookings()` → `GET /api/business/bookings` (брони своей арены с контактами клиентов, без кеша и демо-фолбэка). CRM, финансы, «Брони» и главная кабинета работают на нём.
  - Удалены `SEED_CLIENTS` и `INITIAL_STAFF`. Ранее засеянные на устройство демо-сотрудники (`staff-1..3`) отфильтровываются.
  - Пустые состояния: «У вас пока нет залов» + «Добавить зал», «Пока нет клиентов», «Пока нет броней».
  - «игроков» → «клиентов», склонения через новый `lib/plural.ts` (клиент/клиента/клиентов, сотрудник…, зал…).
  - Карточка «Управление залами» показывает реальное число залов и видов спорта вместо вписанного «3 зала: Футбол, Баскетбол, Теннис».
  - Шапка «Залы комплекса»: текстовая колонка `flex: 1`, подзаголовок в одну строку, кнопка не сжимается.
- **Бэкенд ([`internal/sport/ownership.go`](file:///Users/miko/MyProduction/AlanGo/internal/sport/ownership.go), `handler.go`)** — 🐛 **закрыта дыра безопасности**: раньше любой вошедший пользователь мог менять любую арену, её залы, график и статусы броней.
  - `PATCH /api/arenas/{id}`, `POST /api/halls`, `PUT /api/arenas/{id}/schedule`, `PATCH /api/bookings/{id}/status` — только владелец арены (`owner_id`), иначе 403. Сидовые арены без владельца через API не редактируются.
  - `POST /api/halls` с `id` обновляет только зал этой же арены — перезаписать чужой зал нельзя.
  - `PATCH /api/arenas/{id}`: тело накладывается поверх текущей арены. Защищены `owner_id`, `owner_email`, `hidden`, `venue_type`, `rating`, `reviews_count`.
  - 🐛 Найдено при проверке: частичное тело (без `features`/`sports`) раньше давало 500 (NULL в NOT NULL). Затем выяснилось, что `owner_id` подменялся через общий указатель при копировании структуры. Оба исправлены.
  - Публичный `GET /api/bookings` больше не отдаёт имена, телефоны, заметки и `user_id` клиентов (только занятость слотов). Новый `GET /api/business/bookings` — для владельца.
  - `GET /api/business/dashboard` перенесён под авторизацию и отдаёт только свою арену (раньше публичный, по умолчанию арена #1).
- **Проверка**: на временных Postgres и Redis — чужой пользователь получает 403 на правку арены, залов, графика и броней; владелец сохраняет арену (200), а `owner_id`/`hidden`/`rating`/`venue_type` подменить нельзя; дашборд 401/404/200; в публичных бронях имена и телефоны пустые. `go vet`, `go test`, `tsc` проходят. В симуляторе «Залы» — пустое состояние и ровная шапка, CRM — «0 клиентов • LTV 0 ₸».
- **Нужен деплой бэкенда.** До него на проде старые эндпоинты: `/api/business/bookings` даёт 404, и кабинет показывает пустые брони.
- **Осталось**: клиентские экраны (каталог, залы) при пустом ответе API подставляют демо-данные из `sportRentData.ts` (`INITIAL_*`) — убрать отдельной задачей.

### 🧹 Бизнес-кабинет: удалены тестовые переключатели и фейковая выручка
- **Проверка на проде**: пользователь прошёл мастер в приложении — аккаунт #1 стал `business`, создана арена #5 «Te» (`complex`, Астана), она видна в каталоге (5 площадок).
- **«Моя Арена» ([`app/business/index.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/index.tsx))**: полностью удалён блок «Тестовый вход» (dev.arena1 / dev.arena2 / «Режим Клиента») вместе с обработчиком и стилями. Раньше он был скрыт только для релизных сборок (`__DEV__`) и оставался виден в симуляторе.
- **Выручка**: убрана заглушка «36 000 ₸», которая выводилась при нулевой выручке. Теперь показывается реальная сумма (сейчас 0 ₸).
- **Профиль кабинета ([`app/business/profile.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/profile.tsx))**: удалён раздел «Тестовое переключение ролей» (dev.arena1, dev.arena2, dev.client, гость). Остались карточка «Бизнес-аккаунт», «Открыть приложение как клиент» и «Выйти».
- **[`lib/auth.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/auth.ts)**: удалена `switchTestAccount` с захардкоженными тестовыми аккаунтами (`@sportrent.kz`, фото с Unsplash). `loginAsGuest` теперь самостоятельная функция.
- **Наблюдение при проверке**: после правки `lib/auth.ts` горячая перезагрузка Metro обнулила кеш сессии в памяти, и кабинет на время показал «Мой спорткомплекс / Адрес не указан». После перезапуска приложения данные корректны — в релизной сборке такого не бывает.
- **Найдено, не исправлено** (следующие задачи):
  - вкладка «Залы» кабинета показывала тестовые залы чужой арены #1 — экран не переведён на реальные данные;
  - в карточке «Управление залами» захардкожен текст «3 зала: Футбол, Баскетбол, Теннис»;
  - бизнес-пользователь при запуске попадает на клиентскую главную, а не в кабинет.

### 🚀 Деплой бэкенда на VPS (2026-11-12, коммит `cf4b1e2`)
- **Бэкап перед деплоем**: `/root/backups/alango/alango_backup_20261112_134516.sql.gz` (`pg_dump -U postgres`, 12 таблиц, дамп полный).
- **Сборка**: бинарник собран локально (`CGO_ENABLED=0 GOOS=linux GOARCH=amd64`, md5 `dded749c…`), загружен в `/root/AlanGo/bin/server`. Предыдущая версия сохранена как `bin/server.prev` для отката.
- **Выкатка**: `docker cp` бинарника и папки `migrations` в контейнер `alango-api`, затем `docker restart`. Исходники бэкенда (`internal`, `cmd`, `config`, `migrations`, `go.mod/sum`) синхронизированы в `/root/AlanGo`, чтобы `docker compose up --build` на сервере собирал тот же код.
- **🐛 Найдено и исправлено: на проде не была применена миграция `000003_subscription_requests`.** В контейнере лежали только файлы 000001–000002, поэтому схема стояла на версии 2, таблицы `subscription_requests` не было, и заявки на смену тарифа на проде не работали. Теперь применены 000003 и 000004, `schema_migrations` = 4, `dirty = false`.
- **Проверка после деплоя**: `/api/arenas` и `/api/halls` → 200 (4 арены, все `hidden = false`). `/api/business/me` и `/api/business/onboard` без токена → 401 (маршруты подключены). В логах «Database migrations applied successfully».
- **Откат при необходимости**: `docker cp /root/AlanGo/bin/server.prev alango-api:/app/server && docker restart alango-api`. Миграции 000003/000004 только добавляют таблицу и колонки, старый бинарник с ними совместим.

### 💼 Бизнес-аккаунт: самостоятельное открытие, отключение и включение (по образцу Vison)
- **Задача**: клиент сам открывает бизнес-аккаунт через мастер (тип объекта → название → виды спорта → город → подтверждение), попадает в бизнес-кабинет, может отключить бизнес и включить его обратно без потери данных.
- **Миграция `000004_business_onboarding`**: в `arenas` добавлены `venue_type` (`complex` | `single` | `outdoor`) и `hidden` (арена скрыта из каталога), индекс `idx_arenas_hidden`.
- **Бэкенд ([`internal/user/business.go`](file:///Users/miko/MyProduction/AlanGo/internal/user/business.go))**:
  - `POST /api/business/onboard`: создаёт арену владельца (`owner_id`). Для «Отдельного зала» и «Открытой площадки» сразу создаётся один зал. Роль меняется на `business`, ответ — новая пара токенов, `user_info` и `arena`. Валидация формата, названия (до 120 байт), видов спорта (дубликаты убираются, максимум 12) и города. Повторный onboard → 409.
  - `GET /api/business/me`: роль, `business_role` и своя арена.
  - `POST /api/profile/business/disable`: роль → `client`, арена `hidden = true`, данные сохраняются.
  - `POST /api/profile/business/enable`: роль → `business`, арена снова видна, без повторного онбординга.
  - При смене роли старый access-токен отзывается (blacklist), выдаётся новый. Действия пишутся в аудит (`role_change`).
  - Публичные `/api/arenas` и `/api/halls` больше не отдают скрытые арены и их залы.
- **Мобильное приложение**:
  - [`lib/business.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/business.ts): API и справочники (типы объектов, виды спорта).
  - [`components/BusinessAccountCard.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/BusinessAccountCard.tsx): карточка в профиле с тремя состояниями — «Создать бизнес-аккаунт», «Активен» (открыть кабинет / отключить с подтверждением), «Отключён» (включить). Добавлена и в профиль бизнес-кабинета.
  - [`app/business-onboarding.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business-onboarding.tsx): мастер из 5 шагов с прогресс-баром, экраном «Поздравляем!» и автопереходом в бизнес-кабинет.
  - `lib/registration.ts`: общий `persistAuthResponse` (вход через Apple/Google и смена бизнес-режима).
- **🐛 Исправлено: бизнес-кабинет показывал чужую арену.** `app/business/index.tsx` подставлял арену #1 («Astana Arena Sport»), если `arenaId` не задан. Теперь своя арена берётся с сервера (`/api/business/me`).
- **Тестовые переключатели аккаунтов** (`dev.arena1`, `dev.client`, гость) в бизнес-кабинете показываются только в dev-сборках (`__DEV__`), в TestFlight/App Store их нет.
- **Проверка**: на временных Postgres и Redis (Docker) прогнан полный сценарий API: onboard → старый токен 401 → повторный onboard 409 → `/business/me` → арена в каталоге → disable (арена и зал скрыты) → повторный disable 400 → enable. `go build`, `go test ./internal/...` и `tsc` проходят. В симуляторе пройдены все 5 шагов мастера. Подтверждение на боевом сервере вернуло `404`, потому что бэкенд ещё не задеплоен.
- **Осталось**: деплой бэкенда (миграция 000004 применится автоматически при старте). Разделы кабинета (залы, график, брони) пока на тестовых данных — перевести их на реальное API.

### 🧾 Инцидент: `RequestUnknownException` при входе через Apple (симулятор, 2026-11-12)
- **Симптом**: под кнопкой «Вход с Apple» красный текст `RequestUnknownException: The authorization attempt failed for an unknown reason (ExpoAppleAuthentication/AppleAuthenticationExceptions.swift:61)`.
- **Причина**: это системная ошибка iOS `ASAuthorizationError.unknown` (1000), а не баг приложения. Apple ID в симуляторе потребовал повторной проверки пароля («Проверка Аккаунта Apple»), а диалог закрыли кнопкой «Не сейчас». iOS прервал авторизацию с кодом `unknown`.
- **Решение**: ввести пароль Apple ID в «Настройках» симулятора и повторить вход.
- **Недочёт UX (не исправлен)**: пользователю показывается сырой английский текст исключения вместо понятного сообщения на русском.
- **Итог (18:21)**: вход через Apple в симуляторе прошёл. Пароль запрашивается при каждом входе, потому что в «Настройках» симулятора указано «Доверенные устройства недоступны»: симулятор не считается доверенным устройством Apple ID, и Apple каждый раз перепроверяет пароль. На реальном iPhone так не происходит.
- **Аватар проверен пользователем**: буква «M» по умолчанию, карандаш, выбор фото, круговая обрезка, сохранение. Фото загрузилось на сервер и сразу отобразилось в профиле.
- **Продолжение**: при повторном вводе пароля Apple ID iOS показал системное окно «Сбой подключения». Проверено: с Mac серверы Apple (`idmsa.apple.com`, `appleid.apple.com`) и API AlanGo доступны, VPN (VPN Proxy Master, VPNSuper) отключены, маршрут через `en0`. Значит, сбой внутри службы Apple ID симулятора (`akd`), к приложению он не относится. Рекомендация: перезагрузить симулятор (Device → Restart) или выйти и снова войти в Apple ID в «Настройках» симулятора. Для проверки остальных функций (аватар и т. п.) можно войти по email.

### 🖼️ Аватар профиля: загрузка, обрезка, буква по умолчанию
- **Аватар по умолчанию ([`app/(tabs)/profile.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/profile.tsx))**: убрана чужая заглушка с Unsplash. Без фото показывается первая буква имени на `colors.surfaceElevated` с обводкой `colors.primary`.
- **Значок-карандаш** в углу аватара: нажатие на него или на аватар открывает галерею. Во время загрузки поверх аватара крутится индикатор.
- **[`lib/pickImage.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/pickImage.ts)** (из Vison): выбор фото, уменьшение до 2048px и перекодировка в JPEG (HEIC с iPhone сервер не принимает).
- **[`components/AvatarCropModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/AvatarCropModal.tsx)** (из Vison, на токенах AlanGo): круговая обрезка с перемещением и масштабом, результат — JPEG 640×640. Загружается через существующий `POST /api/profile/avatar`, новый URL сразу пишется в сессию (`photo` / `avatar_url`).
- **Зависимость**: `expo-image-manipulator ~57.0.22` (нативный модуль, потребовались `pod install` и пересборка iOS).
- **🐛 Исправлено: первый реальный пользователь разлогинивался при каждом запуске.** `hydrateSession` в [`lib/auth.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/auth.ts) удалял сессию с `id === "1"` как «мок». Теперь мок-сессии определяются по токену `mock_jwt_token…` и email `@sportrent.kz`.

### 🍏 Вход через Apple и Google (нативная сборка)
- **Причина ошибок `signInAsync is not available` / `RNCWebViewModule could not be found`**: приложение запускалось в Expo Go и из устаревшего бинарника `com.studio.alango` (build 1, без `react-native-webview`). Старая сборка удалена из симулятора, установлен свежий Debug-бинарник `kz.alango.app`; нативные модули Apple / Google / WebView подтверждены.
- **Общий компонент [`SocialAuthButtons`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/SocialAuthButtons.tsx)** на экранах входа и регистрации вместо дублированного Apple-кода. Каждая кнопка показывается только при наличии нативного модуля и конфига, редирект в `/business` или `/(tabs)` по роли.
- **[`lib/appleAuth.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/appleAuth.ts)**: хук `useAppleSignIn` по образцу Vison; ответ 422 (новый аккаунт без имени) ведёт на `apple-name`, где вход повторяется с введённым именем (`full_name`).
- **[`lib/googleAuth.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/googleAuth.ts)**: нативный `@react-native-google-signin/google-signin` с ленивой загрузкой модуля; `loginWithGoogle` → `POST /api/auth/google`. Кнопка скрыта, пока не заданы `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID` / `EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`.
- **`lib/registration.ts`**: общий `persistSocialAuth` для сохранения сессии Apple/Google.
- Удалён неиспользуемый `components/AppleSignInButton.tsx` (отправлял неверное поле `name` вместо `full_name`).

### 🔙 Надежная навигация назад на экранах авторизации и регистрации
- **Гарантированный возврат на главный экран ([`ui/mobile/app/login.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/login.tsx), [`ui/mobile/app/register.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/register.tsx))**:
  - Реализован умный обработчик `handleBack`: если стек навигации пуст (`router.canGoBack() === false`), кнопка возврата гарантированно перенаправляет пользователя на главный экран `router.replace("/(tabs)")`;
  - Увеличена сенсорная зона нажатия кнопки с помощью `hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}`;
  - Добавлен приятный тактильный отклик `hapticSelection()` при нажатии.

### 🧹 Полное удаление моковых пользователей и дефолтных сессий («Мико Аскаров»)
- **Очистка состояния сессии в [`ui/mobile/lib/auth.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/auth.ts)**:
  - Полностью удалена константа `MOCK_USER` («Мико Аскаров», `miko@sportrent.kz`) и дефолтный моковый токен `"mock_jwt_token_sportrent"`;
  - Начальные значения сессии зафиксированы строго как `cachedUser = null` и `cachedToken = null`;
  - В `hydrateSession()` добавлена автоматическая очистка устаревших сохранённых тестовых сессий (`miko@sportrent.kz` / `dev.arena`), возвращая `null` для чистого гостевого состояния;
  - Метод `getSessionUser()` возвращает `null`, если пользователь не авторизован через форму входа или Apple ID.
- **Редизайн экрана «Мой профиль» ([`ui/mobile/app/(tabs)/profile.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/profile.tsx))**:
  - Полностью удален блок быстрого переключения тестовых аккаунтов (`dev.arena1`, `dev.arena2`, «Войти как гость», «Экран входа / Авторизация» с паролями `12345`);
  - **Гостевое состояние (`!user`)**: при входе неавторизованного пользователя отображается аккуратная карточка с предложением войти/зарегистрироваться по кнопке «Войти / Зарегистрироваться», которая направляет на [`ui/mobile/app/login.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/login.tsx);
  - **Авторизованное состояние (`user`)**: отображаются исключительно реальные данные вошедшего пользователя (настоящее имя, email, телефон, город, статус тарифа, форма редактирования и кнопка выхода из аккаунта).

### ⚽ Интро-анимация на входе и темный фон экрана запуска (Dark Splash)
- **Устранение белого экрана на старте приложения**:
  - В нативном файле [`ui/mobile/ios/AlanGo/SplashScreen.storyboard`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo/SplashScreen.storyboard) белый системный фон `systemBackgroundColor` заменен на фирменный глубокий темный цвет `colors.background` (`#080D0B`);
  - В конфигурации [`ui/mobile/app.json`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json) цвет фона зафиксирован как `#080D0B` в параметрах `splash.backgroundColor` и `android.adaptiveIcon.backgroundColor`;
  - В [`ui/mobile/theme/ThemeProvider.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/theme/ThemeProvider.tsx) режим по умолчанию переведен на принудительный `dark`, исключая светлую вспышку при светлой системной теме устройства.
- **Интерактивная интро-анимация с пульсацией и пролетающим мячом ([`ui/mobile/components/AnimatedSplashScreen.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/AnimatedSplashScreen.tsx))**:
  - Реализован кастомный оверлей на нативном `Animated` (60/120 FPS с аппаратным ускорением);
  - **Пульсирующая буква «А» / Логотип**: иконка плавно появляется с масштабированием и выполняет неоновое изумрудное дыхание/пульс с эффектом свечения;
  - **Пролетающий 3D-мяч**: яркий неоновый спортивный мяч с текстурой и шлейфом скорости стремительно пролетает по кинематографичной дуге через экран с динамическим вращением, зумом и синхронизированным тактильным виброоткликом (`hapticImpact`);
  - **Бесшовный переход**: скрытие нативного экрана через `SplashScreen.hideAsync()` и мягкий фейдаут оверлея в готовый интерфейс;
  - Компонент подключен в корень приложения [`ui/mobile/app/_layout.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/_layout.tsx).

### 🏠 Полный редизайн Главного экрана (`ui/mobile/app/(tabs)/index.tsx`)
- **Строгое соблюдение дизайн-системы ([`DESIGN_SYSTEM.md`](file:///Users/miko/MyProduction/AlanGo/DESIGN_SYSTEM.md))**:
  - Полный отказ от разрозненных HEX-цветов в пользу семантических токенов `colors.background`, `colors.surface`, `colors.surfaceElevated`, `colors.primary`, `colors.accent`, `colors.border`, `colors.glassBorder`;
  - Переход на 4px-сетку (`spacing`: 16px боковые поля, 20px секции, 12px между карточками, 110px нижний скролл);
  - Стандартизация скруглений (`radii`: чипы 12px, кнопки 14px, карточки 18px, модалки 24px);
- **Сквиркл-чипы видов спорта**:
  - Категории «Все», «Футбол», «Теннис», «Баскетбол», «Падл», «Волейбол» в едином премиальном темном стиле с мягким зеленым свечением и тонкой рамкой при выборе;
- **Интеграция унифицированных карточек площадок [`VenueCard`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/VenueCard.tsx)**:
  - Секция «Популярные залы» переведена на стандарт `VenueCard` с превью, бейджами, характеристиками, рейтингом и ценой;
  - Добавлена сквозная синхронизация избранного через `AsyncStorage` (`alango_user_favorites`);
- **Полишинг баннеров и модального окна быстрого бронирования**:
  - Обновлены промо-блоки «Абонементы и Пакеты игр» и «Залы рядом на карте» с живой пульсирующей точкой;
  - Модальное окно быстрого бронирования приведено к стандарту (скругление 24px, стеклянные чипы слотов 12px, акцентная кнопка 14px).

### 🍏 Реальная авторизация и регистрация через Apple ID (`kz.alango.app`)
- **Полная очистка экранов входа и регистрации от тестовых моков**:
  - В [`ui/mobile/app/login.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/login.tsx) полностью удален блок быстрых тестовых входов (`dev.arena1`, `dev.arena2`, `dev.client`, `guest`), удалены кнопки «Войти как гость» и разделитель «ИЛИ ВХОД ВРУЧНУЮ»;
  - Вход по email/паролю и через Apple ID переведены на 100% боевую валидацию и работу с реальной базой данных через Go API;
  - В [`ui/mobile/app/register.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/register.tsx) очищены плейсхолдеры, валидация пароля приведена в соответствие со строгими правилами бэкенда (минимум 8 символов, буквы и цифры);
  - В [`ui/mobile/lib/registration.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/registration.ts) удалены все dev-перехваты `startRegistration`, `verifyRegistration` и `loginWithEmail`.
  - В [`ui/mobile/lib/registration.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/registration.ts), [`ui/mobile/app/login.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/login.tsx) и [`ui/mobile/app/register.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/register.tsx) полностью удалены любые тестовые мок-аккаунты (`apple.user@sportrent.kz` и симуляции);
  - Авторизация и регистрация через Apple вызывают нативный метод `AppleAuthentication.signInAsync` и передают реальный криптографический `identity_token` Apple на серверный эндпоинт `POST /api/auth/apple`;
  - На бэкенде Go токен проверяется публичными криптографическими RSA-ключами Apple (`https://appleid.apple.com/auth/keys`) по Bundle ID `kz.alango.app`, после чего пользователь создается/авторизуется в PostgreSQL с сохранением сессии;
  - Подключены боевые параметры в `.env`: `APPLE_TEAM_ID=4CKDU7Z38L`, `APPLE_KEY_ID=3LG77H4T6M` и закрытый ключ `AuthKey_3LG77H4T6M.p8` из папки `ui/mobile/key/` для токен-сервиса и отзыва сессий.

### 🏆 Редизайн экрана «События» и нативный Apple Liquid Glass
- **Архитектура нативного стекла ([`ui/mobile/components/GlassSurface.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/GlassSurface.tsx))**:
  - Реализован переиспользуемый компонент `GlassSurface` на базе `BlurView` (`systemChromeMaterialDark`) с поддержкой тонкого стеклянного канта `rgba(255, 255, 255, 0.12)`, полупрозрачного затемнения и производительного фолбэка для Android и Web;
  - Поддержка активного состояния с зеленым свечением (`rgba(0, 201, 104, 0.18)`), зеленым кантом `colors.primary` и мягким размытием.
- **Компактные горизонтальные карточки событий ([`ui/mobile/components/EventCard.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/EventCard.tsx))**:
  - Новая компоновка строго по референсу: превью ~34% ширины со стеклянным бейджем вида спорта («Сквош и падл», «Футбол», «Теннис», «Баскетбол»), справа — заголовок, дата со временем, локация, цена и акцентная зеленая кнопка «Записаться»;
  - Поддержка добавления события в избранное (сердечко в правом верхнем углу).
- **Стеклянные кнопки категорий спорта ([`ui/mobile/app/(tabs)/events.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/events.tsx))**:
  - 6 сквиркл-кнопок: «Все» (с фирменной сеткой из 4 точек), «Футбол», «Теннис», «Баскетбол», «Падл», «Другое»;
  - Активная категория сохраняет эффект стекла с изумрудным свечением и кантом `#00C968`;
  - Интерактивная мгновенная фильтрация событий.
- **Модальные окна фильтрации и календаря**:
  - [`ui/mobile/components/EventsFilterModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/EventsFilterModal.tsx): выдвижная стеклянная шторка с фильтрацией по формату (Турнир / Открытая игра / Мастер-класс), диапазону цен и наличию мест;
  - [`ui/mobile/components/EventCalendarModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/EventCalendarModal.tsx): быстрый выбор дат («Все даты», «Сегодня», «В эти выходные», «На этой неделе»);
  - Индикатор активности (красная точка `#F04452`) на кнопке фильтров в шапке.
- **Экран полного списка «Все события» ([`ui/mobile/app/events/all.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/events/all.tsx))**:
  - Полноэкранный каталог с вертикальным скроллом, поиском по названию и локации, фильтрацией и сохранением выбранных параметров.
- **Обновление плавающего таб-бара ([`ui/mobile/components/LiquidGlassTabBar.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/LiquidGlassTabBar.tsx))**:
  - Активный таб «События» синхронизирован с макетом (изумрудное свечение капсулы, иконка кубка в `#00C968`, подпись в `colors.primary`).

### 🍎 Полноценная нативная авторизация и регистрация через Apple ID (Production Ready)
- **Полное устранение симуляций и моков в мобильном приложении**:
  - В [`ui/mobile/lib/registration.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/registration.ts), [`ui/mobile/app/login.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/login.tsx) и [`ui/mobile/app/register.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/register.tsx) полностью удалены любые моковые токены (`expo_go_mock_apple_token`) и фейковые пользователи («Мико Аскаров»);
  - Нативная функция `loginWithApple()` передает строго реальный криптографический `identity_token` Apple на бэкенд `POST /api/auth/apple`;
  - Сохраняется реальная серверная сессия с валидными JWT, refresh-токеном и записью пользователя из базы данных PostgreSQL;
  - Обеспечена корректная обработка отмены авторизации (`ERR_REQUEST_CANCELED`) и вывод реальных системных ошибок.
- **Устойчивость создания профиля на бэкенде Go ([`internal/user/service.go`](file:///Users/miko/MyProduction/AlanGo/internal/user/service.go))**:
  - В методе `FindOrCreateByApple` добавлен автоматический безопасный фолбэк для имени пользователя: если при регистрации Apple не предоставил имя (или пользователь его скрыл), имя генерируется из локальной части email или назначается «Пользователь Apple», исключая ошибку `ErrAppleNameRequired`.
- **Локальная сборка серверного бинарника**:
  - Скомпилирован актуальный бинарник бэкенда под Linux amd64 (`bin/server`).

### 🏟️ Редизайн экрана «Залы» по макету (Компактные горизонтальные карточки)
- **Новая архитектура карточки зала ([`ui/mobile/components/VenueCard.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/VenueCard.tsx))**:
  - Полный переход от вертикальной карточки с тяжелым фото к ультра-компактной горизонтальной компоновке по макету;
  - Слева: квадратное фото-превью `108 × 108 px` (`borderRadius: 14`) с фолбэком-заглушкой и компактной кнопкой «В избранное» в верхнем углу;
  - Справа: информационный блок со строгой иерархией:
    1. Название зала (до 2 строк, гибкая высота);
    2. Рейтинг `★ 4.8` и количество отзывов в скобках;
    3. Адрес и расстояние (`пр. Туран 57 · 1.8 км`);
    4. Краткие характеристики площадки (`Футбол · 5×5 · Душ` / `Баскетбол · Паркет`);
    5. Ближайшее свободное время (при наличии слотов);
    6. Нижний ряд: акцентная цена `от 14 000 ₸ / час` и круглая кнопка перехода `→` (`colors.primary`).
- **Синхронизация контролов экрана ([`ui/mobile/app/(tabs)/items.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/items.tsx))**:
  - В шапку добавлена прямая навигация на интерактивную карту (`/map`) по кнопке локации;
  - В строке контролов зафиксированы плашки «Сортировка ⌵» и выбор города «↗ Астана ⌵»;
  - Подготовлен сбор характеристик зала из реальных данных (`capacity`, `surfaceType`, `sportType`, удобства);
  - Сохранен отступ `paddingBottom: 110` под плавающий таб-бар с системным размытием Liquid Glass.

### 🛡️ Заявочная система обновления тарифов подписки (Admin Approval API)
- **Бэкенд Go API ([`internal/subscription/`](file:///Users/miko/MyProduction/AlanGo/internal/subscription/))**:
  - Создана модель `SubscriptionRequest` и миграции (`000003_subscription_requests.up.sql`);
  - Реализован клиентский эндпоинт `POST /api/subscription/request` для отправки заявки на смену тарифа со статусом `pending`;
  - Расширен `GET /api/subscription` для возврата актуальной заявки на рассмотрении (`pending_request`);
  - Реализованы административные API-эндпоинты для будущей веб-панели управления:
    - `GET /api/admin/subscription-requests` (список заявок с фильтром по статусу);
    - `POST /api/admin/subscription-requests/{id}/approve` (одобрение заявки и авто-активация тарифа);
    - `POST /api/admin/subscription-requests/{id}/reject` (отклонение заявки с комментарием);
- **Клиентский UX в мобильном приложении ([`ui/mobile/app/(tabs)/profile.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/profile.tsx), [`ui/mobile/lib/user.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/user.ts))**:
  - Устранена мгновенная смена тарифа; теперь при выборе нового плана отправляется заявка администратору с диалогом: *«Заявка отправлена 🎉. Ожидайте подтверждения от администратора»*;
  - Добавлено постоянное сохранение и синхронизация статуса заявки в локальном хранилище `AsyncStorage` (`alango_pending_subscription_request`), исключая сброс статуса после закрытия модалки или перезапуска приложения;
  - На карточке тарифа (например, «VIP Безлимит») добавлен заметный статус-бейдж `⏳ На рассмотрении`, янтарная окантовка `#F59E0B` и блокировка повторной отправки дублирующей заявки при нажатии;
  - В баннере ожидания добавлена кнопка «Отозвать» для отмены заявки пользователем;
  - Реализован эндпоинт `POST /api/subscription/cancel-request` на бэкенде Go;
  - Доработана функция `fetchMySubscription()` с интеллектуальным слиянием серверного и локального состояния.
  - В профиле отображается статус-баннер: *«Заявка на тариф {ТАРИФ}: Ожидает подтверждения от администратора»*;
- **Локальная сборка бинарника**:
  - Скомпилирован бинарник для серверов Linux amd64 (`bin/server`).

### 💳 Управление бронями: Редактирование записей и учет частичной/полной оплаты
- **Система учета оплаты и предоплаты ([`ui/mobile/lib/sportRentData.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/sportRentData.ts))**:
  - В модель `Booking` добавлены поля `paidAmount` (внесенная сумма) и `paymentStatus` (`paid` / `partial` / `not_paid`);
  - Реализованы сервисные функции `updateBookingPayment` (обновление оплаты с автоматическим расчетом статуса) и `updateBookingDetails` (полное сохранение измененных параметров брони);
- **Интерактивные бейджи оплаты на карточках броней ([`ui/mobile/app/business/bookings.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/bookings.tsx))**:
  - Цветовая индикация: 🟢 «Оплачено 100%», 🟠 «Предоплата: X ₸ (Остаток: Y ₸)», ⚪️ «Не оплачено»;
  - Клик по бейджу открывает быстрое управление оплатой;
- **Модальное окно быстрого изменения оплаты ([`ui/mobile/components/PaymentModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/PaymentModal.tsx))**:
  - Сводка (Общая сумма, Внесено, Остаток к доплате);
  - Быстрые пресеты: «100% (Вся сумма)», «50%», «Предоплата 2 000 ₸», «Сброс (0 ₸)» и поле произвольной суммы;
- **Модальное окно полного редактирования брони ([`ui/mobile/components/EditBookingModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/EditBookingModal.tsx))**:
  - Редактирование клиента (имя, телефон), зала, даты, временного слота, цены, оплаты, заметок и статуса;
  - Открытие по кнопке «Изменить» на карточке и по клику на слот в `BookingsCalendar`;
- **Фиксация оплаты при ручной записи ([`ui/mobile/components/ManualBookingModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/ManualBookingModal.tsx))**:
  - Добавлен блок фиксации внесенной суммы (предоплата / 100% оплата) сразу при бронировании администратором.

### 🗺️ Исправление тайлов карты «Залы рядом» (Устранение водяного знака CARTO)
- **Замена провайдера картографических тайлов и скрытие атрибуции ([`ui/mobile/app/map.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/map.tsx))**:
  - Устаревший платный слой CARTO Voyager заменен на официальный бесплатный слой **OpenStreetMap** (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`);
  - Полностью ликвидирован водяной знак *«API KEY REQUIRED carto.com/basemaps/apikey»*;
  - Тайлы загружаются без API-ключей с полной детализацией городов Казахстана на русском и казахском языках;
  - Скрыта системная плашка Leaflet и атрибуции (`attributionControl: false` и `.leaflet-control-attribution { display: none !important; }`) в правом нижнем углу экрана.

### 🗺️ Интерактивная карта «Залы рядом» для игроков
- **Новый экран интерактивной карты ([`ui/mobile/app/map.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/map.tsx))**:
  - Интеграция легковесной карты на базе Leaflet и CartoDB Voyager;
  - Кластеризация меток: синие круглые бейджи со счетчиками объектов (`2`, `3`, `5`, `9`, `12`...);
  - Ценовые бабблы спортивных площадок с ценой за час (например, `от 8 000 ₸`);
  - Кнопки зума `+` / `-` слева сверху и кнопка определения геопозиции пользователя («Прицел») справа сверху;
  - Мульти-фильтр по видам спорта в шапке карты (Футбол, Баскетбол, Теннис, Волейбол, Падел);
  - Плавающая шторка площадки (Preview Card) при нажатии на метку с переходом к бронированию `arena/[id]`;
- **Точки входа на главном экране ([`ui/mobile/app/(tabs)/index.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/index.tsx))**:
  - Кнопка карты `map-outline` в строке поиска;
  - Виджет-баннер «Залы рядом на карте» с пульсирующим индикатором в верхней секции;
- **Координатная привязка объектов ([`ui/mobile/lib/sportRentData.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/sportRentData.ts))**:
  - Добавлены точные географические координаты (`latitude`, `longitude`) для арен Алматы, Астаны и Шымкента.

### 🛠️ Исправление регистрации и авторизации через Apple ID в Expo Go и Dev-режиме
- **Ликвидация блокирующего алерта при регистрации через Apple**:
  - В [`ui/mobile/app/register.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/register.tsx) и [`ui/mobile/app/login.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/login.tsx) устранен блокирующий Alert (*«Вход через Apple работает в нативной сборке приложения...»*);
  - Реализован умный бесшовный переход: в среде Expo Go / симуляторе регистрация и вход выполняются автоматически с созданием локальной сессии тестового Apple ID без прерывания пользовательского пути;
  - В нативных релизных сборках (TestFlight / App Store) полностью сохранена официальная нативная биометрия и проверка через Apple API;
- **Надежность регистрации по Email**:
  - В [`ui/mobile/lib/registration.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/registration.ts) добавлен dev-фоллбэк для подтверждения кода (мастер-коды `1111` / `0000`), защищающий от сбоев доставки писем при тестировании.

### 📝 Фиксация заметок, идей и нового функционала карты
- **Создание проектного бэклога ([`docs/BACKLOG.md`](file:///Users/miko/MyProduction/AlanGo/docs/BACKLOG.md))**:
  - Зафиксированы и категоризированы 8 продуктовых и технических пунктов (календарь «месяц–неделя», реорганизация баннера и галереи в карточке, детализация характеристик полей, матрица расписания по полям и слотам, аудит «Моих броней», восстановление выбора фото в бизнесе, реактивное обновление тарифа, устранение редиректов на главном экране бизнеса);
  - **Новая задача P0**: Проектирование и интеграция экрана «Залы рядом» (интерактивная карта со спортивными комплексами, кластеризацией, ценовыми бейджами и геолокацией).

## [1.6.0] — 2026-11-06

### 🎨 Восстановление оригинальной 3D-иконки приложения (Сборка 1) и инкремент до Build 4
- **Возврат оригинальной иконки (Сборка 1)**:
  - Восстановлена оригинальная 3D-иконка (объемная неоновая буква «A», газон стадиона, софиты и теннисный мяч);
  - Прозрачный альфа-канал на углах устранен (`hasAlpha: no`) для строгого соответствия требованиям App Store;
  - Обновлены все ассеты приложения: `ui/mobile/assets/icon.png`, `ui/mobile/assets/expo/icon.png`, `ui/mobile/assets/adaptive-icon.png`, `ui/mobile/assets/ios/AppIcon.appiconset/icon-1024.png` и `ui/mobile/ios/AlanGo/Images.xcassets/AppIcon.appiconset/App-Icon-1024x1024@1x.png`;
- **Инкремент номера сборки**:
  - `buildNumber` повышен до `4` (`CFBundleVersion: 4`, `CURRENT_PROJECT_VERSION: 4`) для отправки обновленного билда в TestFlight.

### 🍎 Авторизация через Apple ID и удаление аккаунта (Apple Guideline 5.1.1(v))
- **Нативная авторизация через Apple ID (`expo-apple-authentication`)**:
  - На экранах [`ui/mobile/app/login.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/login.tsx) и [`ui/mobile/app/register.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/register.tsx) добавлена нативная кнопка Apple Sign-In (`AppleAuthenticationButton`) в соответствии с Human Interface Guidelines Apple;
  - В [`ui/mobile/lib/registration.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/registration.ts) реализована функция `loginWithApple()` с обращением к бэкенду `POST /api/auth/apple`, сохранением сессии и переходом на главный экран;
  - Корректная обработка отмены запроса пользователем (`ERR_REQUEST_CANCELED`);
- **Удаление аккаунта (Apple Review Guideline 5.1.1(v))**:
  - В профиле [`ui/mobile/app/(tabs)/profile.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/profile.tsx) добавлена кнопка «Удалить аккаунт» с подтверждением через Alert с разрушающим действием (`destructive`);
  - Функция `deleteAccountApi()` в `registration.ts` вызывает `DELETE /api/profile` (очистка БД, отзыв Apple-токенов через `RevokeAppleToken`, удаление медиа) и выполняет локальный сброс сессии;
- **Выход из аккаунта**:
  - Добавлена кнопка «Выйти из аккаунта» с очисткой токенов и перенаправлением на экран входа.

### 🛠️ Исправление ошибки валидации App Store (Invalid large app icon & build 3)
- **Ликвидация альфа-канала из иконки приложения (P0)**:
  - Иконки `ui/mobile/assets/icon.png`, `ui/mobile/assets/expo/icon.png`, `ui/mobile/assets/ios/AppIcon.appiconset/icon-1024.png` и `ui/mobile/ios/AlanGo/Images.xcassets/AppIcon.appiconset/App-Icon-1024x1024@1x.png` переведены в 24-битный формат без альфа-канала (`hasAlpha: no`) с заливкой фирменного темного фона темы (`#080D0B`);
  - Устранена ошибка валидации App Store: `The large app icon in the asset catalog in AlanGo.app can't be transparent or contain an alpha channel`;
- **Инкремент номера сборки**:
  - `buildNumber` повышен до `3` (`CFBundleVersion: 3`, `CURRENT_PROJECT_VERSION: 3`) для исключения ошибки дублирования предыдущей отклонённой сборки;
- **Настройка генерации символов dSYM ([`ui/mobile/ios/Podfile`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/Podfile))**:
  - Добавлена настройка `DEBUG_INFORMATION_FORMAT = dwarf-with-dsym` для Release-конфигурации в хуке `post_install`.

### 🚀 Подготовка релиза для Apple TestFlight (v1.0.0, build 2)
- **Конфигурация сборки ([`ui/mobile/app.json`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app.json), [`ui/mobile/ios/AlanGo/Info.plist`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/ios/AlanGo/Info.plist))**:
  - Зафиксирована версия `1.0.0` и номер сборки `buildNumber: "2"` (`CFBundleVersion: 2`);
  - Добавлены обязательные для ревью Apple описания разрешений `NSLocationWhenInUseUsageDescription` и `NSPhotoLibraryUsageDescription`;
  - Настроен `ITSAppUsesNonExemptEncryption: false` для автоматического прохождения экспортного контроля Apple;
- **Файл конфигурации EAS ([`ui/mobile/eas.json`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/eas.json))**:
  - Добавлены профили `production`, `preview`, `development` для сборки в облаке EAS и прямой выгрузки в TestFlight;
- **Валидация бандла и скрипт сборки ([`ui/mobile/scripts/build_testflight.sh`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/scripts/build_testflight.sh))**:
  - Успешно протестирован экспорт производственного JS-бандла (`npx expo export --platform ios`);
  - Создан единый bash-скрипт сборки с выбором облачного EAS Build или локального Xcode Archive.

### 🏟️ Полный редизайн экранов «Залы» (Alan Go Halls & Details Screen)
- **Компонент карточки зала [`ui/mobile/components/VenueCard.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/VenueCard.tsx)**:
  - Точное соответствие Screen 1 и 3 референса: широкоформатная обложка 16:9, плавающая кнопка избранного ♡, плашка рейтинга `★ 4.8 (124)`, адрес и динамическое расстояние `2,4 км`, цена `от 15 000 ₸ / час` и акцентная круглая зеленая кнопка `➔` (`colors.primary`);
- **Компонент модального окна фильтров [`ui/mobile/components/FilterModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/FilterModal.tsx)**:
  - Точное соответствие Screen 2: сетка видов спорта (Футбол, Теннис, Баскетбол, Волейбол, Сквош, Падл) с индикаторами выбора и галочками ✓, переключатель «Спорткомплекс / Отдельный зал», выбор максимальной цены за час, сетка удобств (Парковка, Раздевалка, Душ, Wi-Fi), кнопки «Сбросить» и «Показать (X)» с динамическим расчетом;
- **Обновление экрана каталога [`ui/mobile/app/(tabs)/items.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/items.tsx)**:
  - Компактный заголовок «Залы», кнопки геолокации и фильтра справа в шапке, поисковая строка в стиле `colors.surface`, горизонтальные чипы видов спорта, строка сортировки и динамический чип «Фильтры • X» при наличии активных фильтров;
- **Обновление экрана деталей зала [`ui/mobile/app/hall/[id].tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/hall/[id].tsx)**:
  - Точное соответствие Screen 4: верхняя Hero-галерея со счетчиком фото `📷 1/12`, плавающими кнопками `←`, «Поделиться» и «Избранное», метаданные зала, бейджи характеристик (вид спорта, вместимость 5×5, крытый тип), сегментные табы `[ О зале ]`, `[ Расписание ]`, `[ Отзывы ]`, сетка плиток удобств, и фиксированный Sticky Footer с ценой и кнопкой «Забронировать»;
- **Интеграция с дизайн-системой**:
  - Все цвета, шрифты, радиусы и отступы переведены на семантические токены `colors`, `radii`, `spacing`, `typography` из [`DESIGN_SYSTEM.md`](file:///Users/miko/MyProduction/AlanGo/DESIGN_SYSTEM.md).

### 💎 Мобильная Дизайн-Система (Alan Go Mobile Design System)
- **Создан эталонный стандарт [`DESIGN_SYSTEM.md`](file:///Users/miko/MyProduction/AlanGo/DESIGN_SYSTEM.md)**:
  - Закреплены 10 основополагающих разделов: принципы Dark Sports UI, семантические токены цветов (`#080D0B`, `#121A16`, `#1C2722`, `#00C968`, `#F04452`), типографика, 4px-шкала отступов, радиусы скругления элементов (12..28px), правила Liquid Glass, кнопки, карточки арен, таб-навигация и строгие правила для агентов разработки;
- **Программные токены темы ([`ui/mobile/theme/designSystem.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/theme/designSystem.ts), [`ui/mobile/constants/theme.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/constants/theme.ts))**:
  - Экспортированы типизированные константы `colors`, `typography`, `spacing`, `radii` для устранения хардкода цветов и отступов во всех компонентах;
- **Правило №8 в инструкции агентов ([`AGENTS.md`](file:///Users/miko/MyProduction/AlanGo/AGENTS.md))**:
  - Закреплено обязательное соблюдение дизайн-системы перед разработкой любого UI в проекте Alan Go.

### 🎨 Визуальный UI-аудит и устранение обрезки элементов (iOS & Android)
- **Устранение перекрытия контента плавающим Liquid Glass Tab Bar**:
  - На всех ключевых экранах табов (`app/(tabs)/index.tsx`, `items.tsx`, `events.tsx`, `notifications.tsx`, `profile.tsx`) и в экранах бизнес-кабинета (`business/staff.tsx`, `business/schedule.tsx`) увеличен нижний отступ скролла (`paddingBottom: 110`), гарантирующий свободную видимость и кликабельность нижних карточек и кнопок над капсульным меню;
- **Идеальное позиционирование кнопки «Сохранить» в Графике работы ([`ui/mobile/app/business/schedule.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/schedule.tsx))**:
  - Заголовку и подзаголовку задан `flex: 1` с `flexShrink: 1` и `numberOfLines={1}`, а кнопке «Сохранить» — `flexShrink: 0` с гармоничным отступом `paddingHorizontal: 16`, предотвращающий выталкивание и обрезку текста кнопки за правый край экрана;
- **Оптимизация кнопок действий в карточках персонала ([`ui/mobile/app/business/staff.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/staff.tsx))**:
  - Добавлена кнопка «Войти» / «Вы вошли», оптимизированы размеры под трехкнопочный ряд (`Войти`, `Позвонить`, `Отозвать`), исключены горизонтальные переносы на экранах любой плотности.

### 🛠️ Исправления по результатам технического аудита (P0, P1, P2, P3)
- **Гарантированный бэкап базы данных (P0)**:
  - В [`AGENTS.md`](file:///Users/miko/MyProduction/AlanGo/AGENTS.md) зафиксировано обязательное использование суперпользователя `postgres` (`docker exec -t alango-db pg_dump -U postgres alango`), исключающее создание пустых 134-байтовых архивов из-за отсутствия роли `alango`;
- **Устранение ошибок cron-воркера (P1)**:
  - В [`internal/worker/scheduler.go`](file:///Users/miko/MyProduction/AlanGo/internal/worker/scheduler.go) исправлены SQL-запросы: проверка истекших подписок переведена на таблицу `users` (`WHERE valid_until < NOW()`), очистка аналитики — на `app_analytics_events`;
  - Устранены спам-ошибки `relation "subscriptions" does not exist` и `relation "refresh_tokens" does not exist` в логах контейнера `alango-api`;
- **Ликвидация N+1 запросов в каталоге арен (P2)**:
  - В [`internal/sport/service.go`](file:///Users/miko/MyProduction/AlanGo/internal/sport/service.go) переписан метод `ListArenas`: залы для всех выбранных комплексов теперь подгружаются пакетным запросом `WHERE arena_id IN (?)`, что сокращает число запросов к БД с N+1 до 2;
- **Защита от состояния гонки (Race Condition / Double-booking) (P3)**:
  - В [`internal/sport/service.go`](file:///Users/miko/MyProduction/AlanGo/internal/sport/service.go) метод `CreateBooking` обернут в атомарную транзакцию `s.db.Transaction()`, предотвращающую параллельное бронирование одного слота двумя пользователями одновременно.

### 👥 Авторизация и быстрое переключение под сотрудниками команды
- **Быстрый вход под сотрудником в 1 клик ([`ui/mobile/app/business/staff.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/staff.tsx))**:
  - В карточке каждого сотрудника арены добавлена кнопка «Войти», позволяющая владельцу мгновенно переключиться на рабочую сессию сотрудника;
  - При активной сессии отображается статус-бейдж «● Вы вошли»;
- **Авторизация по номеру телефона сотрудника ([`ui/mobile/lib/registration.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/registration.ts), [`ui/mobile/lib/auth.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/auth.ts))**:
  - Реализован метод `loginAsStaff`: создание сессии с правами сотрудника арены (`staffRole`, `arenaId`);
  - Функция `loginWithEmail` теперь автоматически распознает телефон или имя любого добавленного сотрудника (например, `87001234567` или `Fer`) и авторизует его в бизнес-кабинете;
- **Индикация дежурного в шапке Бизнес-кабинета ([`ui/mobile/app/business/index.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/index.tsx))**:
  - В шапке отображается бейдж активного сотрудника смены («СОТРУДНИК СМЕНЫ 🔑» и имя).

### 🏆 Фаза 5: Маркетинг, Абонементы, Telegram-бот администратора и iOS Dynamic Island / Live Activity
- **Спортивные абонементы и пакеты тренировок (Subscriptions & Multi-pass)**:
  - Создан модуль данных [`ui/mobile/lib/subscriptionsData.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/subscriptionsData.ts) (`SubscriptionPackage`, `UserSubscription`, расчет выгоды до 25%, персистентность в `AsyncStorage`);
  - Разработан экран [`ui/mobile/app/subscriptions.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/subscriptions.tsx):
    - Вкладка «Витрина пакетов» (хиты сезона: «Футбольный Марафон» 8 игр, «Баскетбольный Безлимит» 12 тренировок, «Падел & Теннис Клаб» 6 часов);
    - Оформление через Kaspi QR и Банковские карты с мгновенной генерацией цифрового пропуска;
    - Вкладка «Мои абонементы» с прогресс-баром остатка посещений и модальным окном электронного QR-пропуска для турникета арены;
  - Добавлены карточки прямого перехода в абонементы на Главном экране (`index.tsx`) и в Профиле (`profile.tsx`).
- **Маркетинг, Счастливые часы и динамическое ценообразование**:
  - Создан модуль [`ui/mobile/lib/promotionsData.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/promotionsData.ts) (механики «Дневные Счастливые Часы» -20% с 10:00 до 16:00 в будни, «Горящие вечерние слоты» -30%, приветственный промокод «STARTALAN»);
  - Разработан экран управления акциями в Бизнес-кабинете [`ui/mobile/app/business/promotions.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/promotions.tsx);
  - В карточку спорткомплекса [`ui/mobile/app/arena/[id].tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/arena/[id].tsx) добавлен бейдж «Счастливые часы: -20%» для дневных слотов.
- **Telegram-бот для администраторов спорткомплексов**:
  - Создан бэкенд-сервис [`internal/telegram/bot.go`](file:///Users/miko/MyProduction/AlanGo/internal/telegram/bot.go) и HTTP-хэндлер [`internal/telegram/handler.go`](file:///Users/miko/MyProduction/AlanGo/internal/telegram/handler.go):
    - Мгновенная отправка форматированных уведомлений в Telegram администратору арены при бронировании (комплекс, зал, дата, слот, клиент, телефон, сумма);
    - Инлайн-кнопки действий в Telegram: `[✅ Подтвердить бронь]`, `[💬 Чат с клиентом]`, `[🟢 WhatsApp]`;
    - Зарегистрированы эндпоинты `POST /api/business/telegram/notify` и `GET /api/business/telegram/status` в [`internal/router/router.go`](file:///Users/miko/MyProduction/AlanGo/internal/router/router.go).
- **iOS Dynamic Island & Live Activity (Экран матча)**:
  - Создан интерактивный компонент [`ui/mobile/components/LiveMatchIsland.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/LiveMatchIsland.tsx):
    - Плавающая капсула Dynamic Island с пульсирующим зеленым индикатором «LIVE • До матча 42 мин»;
    - Раскрытие по тапу с информацией о площадке, кнопкой быстрого маршрута в 2GIS / Карты и показом QR-пропуска;
    - Интегрирован на Главном экране мобильного приложения.

## [1.5.1] — 2026-11-06

### 🎨 Редизайн Liquid Glass навигации (Floating Capsule Tab Bar в стиле Vison)
- **Устранение ошибки `<ViewManagerAdapter_ExpoBlur_ExpoBlurView>`**:
  - В [`ui/mobile/components/TabBarGlassBackground.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/TabBarGlassBackground.tsx) добавлена динамическая проверка доступности нативного модуля `UIManager.hasViewManagerConfig('ExpoBlurView')` с красивым полупрозрачным фолбэком для Expo Go.
- **Новый плавающий компонент навигации**:
  - Создан компонент [`ui/mobile/components/LiquidGlassTabBar.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/LiquidGlassTabBar.tsx) в стиле iOS Liquid Glass:
    - Плавающая капсула (`tabBarPill`) с радиусом скругления `33px`, эффектом матового стекла и тонкой светящейся каймой;
    - Активная вкладка подсвечивается овальной капсулой с изумрудным градиентным фоном и зеленым акцентным цветом иконки и подписи (полное совпадение с дизайном референса Vison);
    - Отсутствие обрезки текста ("Главная", "Залы", "События", "Чат", "Профиль" отображаются полностью и аккуратно);
  - Подключен в [`ui/mobile/app/(tabs)/_layout.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/_layout.tsx) через кастомный `tabBar` проп;
  - Подавлены всплывающие отладочные предупреждения в dev-режиме [`ui/mobile/app/_layout.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/_layout.tsx).

## [1.5.0] — 2026-11-06

### 💼 Фаза 4: Кабинет Бизнеса, Выручка и Клиентская база (CRM)
- **Модели данных CRM и Финансовой аналитики**:
  - Создан модуль [`ui/mobile/lib/businessCrmData.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/businessCrmData.ts):
    - `ClientProfile`: история игр, контактный телефон, суммарный оборот (LTV), статус клиента (*VIP*, *Постоянный*, *Новый*, *Ненадежный*), заметки администратора;
    - `StaffMember`: сотрудники арены, график смен, роли (*Старший админ*, *Менеджер смены*, *Дежурный тренер*, *Технический персонал*);
    - `calculateIncomeStats`: автоматический расчет выручки, среднего чека за час аренды, загруженности площадок (%) и структуры поступлений.
- **Экран финансовой аналитики и доходов ([`ui/mobile/app/business/income.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/income.tsx))**:
  - Герой-карточка фактической выручки с бейджем динамики (+18.4%);
  - Фильтры периодов: «Сегодня», «7 дней», «30 дней», «Все время»;
  - KPI-метрики: сыграно часов, средний чек за час (₸), процент загрузки кортов (74%);
  - Интерактивный прогресс-бар выручки по каждому отдельному залу комплекса с долей от общего дохода;
  - Список недавних транзакций с бейджами способов оплаты (Kaspi QR, Банковская карта, Наличные) и кнопка экспорта отчета.
- **Экран клиентской базы CRM ([`ui/mobile/app/business/clients.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/clients.tsx))**:
  - Поиск по имени и номеру телефона;
  - Быстрые сегментные фильтры («Все клиенты», «⭐ VIP», «Постоянные», «Новички»);
  - Карточки клиентов с метриками: число броней, совокупный LTV в тенге, дата последней активности;
  - Мгновенные действия: прямой звонок 📞, открытие переписки в WhatsApp 🟢 (`whatsapp://send?phone=...`), чат внутри приложения 💬.
- **Экран управления персоналом смен ([`ui/mobile/app/business/staff.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/staff.tsx))**:
  - Список дежурных менеджеров и тренеров комплекса;
  - Модальное окно добавления нового сотрудника с выбором роли, номера телефона и графика смен;
  - Возможность быстрого звонка или отзыва прав доступа.
- **Интеграция в панель Бизнес-кабинета**:
  - В [`ui/mobile/app/business/index.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/index.tsx) добавлен премиальный блок «Спортивная CRM и Аналитика» с карточками прямого перехода в Выручку, Клиентскую базу и Персонал;
  - В [`ui/mobile/app/business/_layout.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/_layout.tsx) зарегистрированы скрытые маршруты `income`, `clients`, `staff`.

## [1.4.0] — 2026-11-06

### 💬 Фаза 3: Коммуникация, Чаты, Чат-бот и Push-уведомления
- **In-App Real-Time чаты и диалоги**:
  - Создан модуль хранилища сообщений и диалогов [`ui/mobile/lib/chatData.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/chatData.ts) с персистентностью в `AsyncStorage`, поддержкой реактивной подписки `subscribeToChats` и типизацией `ChatMessage` / `ChatDialog`.
  - Переработан экран [`ui/mobile/app/(tabs)/notifications.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/notifications.tsx):
    - Вкладка «Сообщения» со списком активных диалогов спорткомплексов, аватарами, индикаторами онлайн, бейджами непрочитанных сообщений и временем последнего сообщения;
    - Навигация в полноэкранное окно переписки по тапу на диалог.
- **Интерактивное окно чата (`ui/mobile/app/chat/[id].tsx`)**:
  - Кастомная шапка с аватаром арены, бейджем верифицированного AI-ассистента («AI-Бот ответит за 1 сек») и кнопкой быстрого звонка;
  - Стилизованные пузыри сообщений (клиент — изумрудный градиент, бизнес — карточка, AI-бот — темная карточка со светящимся бейджем «BOT»);
  - Виджет карточки бронирования внутри сообщения (зал, дата, время, сумма, статус «Активно»);
  - Панель быстрых подсказок (чипы: «Обувь и шипы», «Мячи и инвентарь», «Парковка», «Раздевалки и душ», «Свободные слоты»);
  - Индикатор набора текста («Ассистент печатает...»).
- **Умный Чат-бот спортивного комплекса (`ui/mobile/lib/arenaChatBot.ts`)**:
  - База знаний по спортивным покрытиям (сороконожки TF, футзалки, запрет металлических шипов);
  - Инвентарь (бесплатная выдача мячей и манишек на ресепшн, прокат ракеток);
  - Парковка (бесплатная охраняемая стоянка, проезд через шлагбаум);
  - Раздевалки, душ, индивидуальные шкафчики и полотенца;
  - Правила отмены за 12 часов с возвратом средств;
  - Интеграция кнопки быстрого перехода в чат прямо со страницы арены ([`ui/mobile/app/arena/[id].tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/arena/[id].tsx)).
- **Сервис Push-уведомлений (`ui/mobile/lib/pushNotificationsService.ts`)**:
  - Интеграция с `expo-notifications` для локальных push-уведомлений со звуком и баннером;
  - Оповещение игрока о подтверждении брони (`notifyBookingConfirmed`);
  - Оповещение об отклонении с указанием конкретной причины (`notifyBookingRejected`);
  - Напоминание за 2 часа до игры (`notifyUpcomingGame`);
  - Оповещение о новых сообщениях в чате (`notifyNewChatMessage`).
- **UX и Исправления**:
  - В [`ui/mobile/components/TabBarGlassBackground.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/TabBarGlassBackground.tsx) убран устаревший параметр `experimentalBlurMethod="dimezisBlurView"`, вызывавший артефакты в Expo Go.

## [1.3.0] — 2026-11-06

### 📅 Фаза 2: Профессиональное расписание, Каскадный график и Календарь 3-в-1
- **Каскадный график доступности и границы расписания**:
  - В модель `ScheduleDay` ([`ui/mobile/lib/sportRentData.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/sportRentData.ts)) добавлены параметры каскадной сетки: `cascadeEnabled`, `cascadeStepHours`, `cascadeInitialEndTime`, `cascadeSecondBoundaryTime`, `cascadeCutoffTime`.
  - В экран расписания бизнеса ([`ui/mobile/app/business/schedule.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/schedule.tsx)) добавлена интерактивная карточка настройки каскадного графика:
    - Переключатель активации каскада;
    - Чипы выбора шага каскадного смещения (+1 ч, +2 ч, +3 ч, +4 ч);
    - Поля настройки первой и второй границы (окна доступности) и времени отсечки (Cutoff);
    - Кнопка синхронизации настроек каскада на всю неделю («Применить ко всем дням»).
- **Интерактивный 3-в-1 Календарь бронирований**:
  - Создан компонент [`ui/mobile/components/BookingsCalendar.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/BookingsCalendar.tsx) с тремя режимами отображения:
    - **Режим «День»**: почасовая шкала (08:00 — 23:00), визуальные карточки занятых слотов с цветовой кодировкой статуса, имя и телефон клиента, быстрый звонок в один клик, подтверждение брони, отклонение и фиксация исхода матча.
    - **Режим «Неделя»**: горизонтальная лента дней текущей недели с подсветкой сегодняшнего дня, индикатором количества активных броней и быстрой навигацией.
    - **Режим «Месяц»**: полноценная календарная сетка месяца с индикаторами занятости дней, переключением месяцев и выбором интересующей даты.
- **Быстрая ручная запись клиентов (Manual Booking)**:
  - Разработан модальный компонент [`ui/mobile/components/ManualBookingModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/ManualBookingModal.tsx):
    - Селектор доступных залов арены с ценой в час;
    - Поля ввода имени и номера телефона клиента (с цифровой клавиатурой phone-pad);
    - Быстрый выбор даты («Сегодня», «Завтра», «Послезавтра» или произвольная дата);
    - Чипы типовых таймслотов (09:00, 10:00, 11:00, 18:00, 19:00, 20:00 и т.д.);
    - Поле суммы бронирования с автоподстановкой тарифа зала, суммы предоплаты и заметок менеджера;
    - Мгновенное сохранение в локальное хранилище и синхронизация с сервером.
- **Обоснованный отказ и фиксация исхода матча**:
  - Разработан компонент [`ui/mobile/components/RejectBookingModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/RejectBookingModal.tsx) с обязательным указанием причины отклонения (ремонт/техобслуживание, занято постоянной лигой, не подтверждено по телефону, форс-мажор, произвольная причина).
  - В модель `Booking` добавлены поля `rejectionReason` и `gameOutcome` (`completed` / `no_show`).
  - Реализованы функции `rejectBookingWithReason` и `setBookingGameOutcome` с обновлением статуса и тактильным откликом.
- **Интеграция экрана управления бронями**:
  - В [`ui/mobile/app/business/bookings.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/business/bookings.tsx) встроен переключатель между режимом «Календарь (3-в-1)» и режимом «Список», подключены модальные окна ручной записи и отклонения, а также отображение причин отказа и бейджей исхода игры.

## [1.2.1] — 2026-11-06

### 🔒 Безопасность и Инфраструктура
- **Разделение Git-профилей (Personal / Work)**:
  - Настроен файл `~/.gitconfig-personal` с личными данными разработчика (`Miko Dev` <`mikos.zh8@gmail.com`>).
  - Настроен `includeIf "gitdir:~/MyProduction/"` в глобальном `~/.gitconfig` для автоматического использования личного GitHub-профиля во всех проектах каталога `~/MyProduction/`.
- **Санитизация секретов**:
  - Удалены тестовые SMTP-учетные данные из файла [`.env.example`](file:///Users/miko/MyProduction/AlanGo/.env.example), заменены на безопасные плейсхолдеры.

## [1.2.0] — 2026-11-06

### 🎨 Фаза 1: Премиальный UX (Liquid Glass), География Казахстана и Спортивные Фильтры
- **Стеклянный навигационный бар (Liquid Glass & Blur)**:
  - Установлен и настроен пакет `expo-blur`.
  - Создан компонент [`ui/mobile/components/TabBarGlassBackground.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/TabBarGlassBackground.tsx) с нативным системным размытием `BlurView` (`systemChromeMaterialDark`), подложкой `rgba(11, 15, 13, 0.72)` и ультратонкой линией-разделителем `hairline`.
  - В [`ui/mobile/app/(tabs)/_layout.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/_layout.tsx) таб-бар переведён в плавающий прозрачный режим (`position: absolute`) с тактильным откликом Haptics (`hapticSelection()`) при переключении любого таба.
- **База городов Казахстана и Интерактивный Селектор**:
  - Создан модуль [`ui/mobile/lib/cities.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/cities.ts) с базой из 45+ городов Казахстана (Астана, Алматы, Шымкент, 17 областных центров и районные города) с сохранением выбора в `AsyncStorage` и подпиской на изменения.
  - Разработан компонент [`ui/mobile/components/CityPickerModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/CityPickerModal.tsx) с быстрыми чипами топ-городов, строкой мгновенного поиска и алфавитным списком городов с отметкой выбранного.
  - Добавлены сидовые площадки и залы для Алматы (`Almaty Arena`, `Dostyk Padel & Tennis Club`) и Шымкента (`Shymkent Grand Arena`) в [`ui/mobile/lib/sportRentData.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/sportRentData.ts).
- **Полноэкранный спортивный мульти-фильтр**:
  - Создан компонент [`ui/mobile/components/SportSearchFiltersModal.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/components/SportSearchFiltersModal.tsx):
    - Мультивыбор видов спорта (Футбол, Теннис, Баскетбол, Волейбол, Падел, Настольный теннис).
    - Выбор типов покрытия (Искусственный/натуральный газон, паркет, терафлекс, хард, резина).
    - Выбор ценового диапазона в час (До 10 000 ₸, 10 000 — 20 000 ₸, от 20 000 ₸).
    - Чекбоксы удобств и инвентаря (Душевые, раздевалки, парковка, освещение, трибуны, сауна, аренда мячей/манишек).
    - Динамический счетчик подходящих площадок на нижней кнопке применения («Показать X площадок →») и кнопка быстрого сброса.
  - В шапку главной страницы рядом со строкой поиска добавлена кнопка фильтров с бейджем активных фильтров.
  - Подключена фильтрация площадок и залов на лету с карточкой пустого состояния («Площадки не найдены») и кнопкой сброса при отсутствии результатов.

---

## [1.1.0] — 2026-11-05

### 📚 Архитектурный аудит и Дорожная карта (Roadmap)
- **Детальный каталог возможностей Vison (`docs/VISION_CAPABILITIES_CATALOG.md`)**:
  - Задокументирован полный технический и архитектурный эталон из кодовой базы Vison (`FotoLink`).
  - Описаны 14 ключевых модулей: каскадные графики и границы расписания, PostgreSQL GIST-ограничения от овербукинга, календарь 3-в-1 (Месяц/Неделя/День), быстрая ручная запись за 10 секунд, Real-Time чаты, умный чат-бот автоответчик с 3 режимами, прямые Push-уведомления (FCM v1 + APNs), Liquid Glass навигация, фотогалерея зон, справочник 45+ городов Казахстана, спортивные мульти-фильтры, CRM для бизнеса, абонементы и интеграция с Dynamic Island / Live Activity.
- **Дорожная карта AlanGo (`docs/ALANGO_ROADMAP.md`)**:
  - Сформирован структурированный план развития проекта, разбитый на 5 последовательных фаз:
    1. *Фаза 1*: Премиальный UX (Liquid Glass), база всех городов Казахстана, спортивные фильтры и фотогалерея.
    2. *Фаза 2*: Профессиональное расписание (Каскадный график, календарь 3-в-1, ручная запись `+ Новая бронь`).
    3. *Фаза 3*: Коммуникация, In-App чаты, Чат-бот автоответчик и FCM Push-уведомления.
    4. *Фаза 4*: Кабинет бизнеса, финансовая аналитика (выручка), CRM команд и игроков.
    5. *Фаза 5*: Маркетинг, абонементы, Telegram-бот для администраторов и iOS Dynamic Island.

---

## [1.0.0 (Build 2)] — 2026-11-05

### 🚀 Инфраструктура и серверный деплой (VPS)
- **Изолированный стек Docker на общем VPS (`78.140.223.90`)**:
  - Создан специализированный файл `docker/docker-compose.server.yaml` с изолированным пространством проекта `name: alango`.
  - Поднята база данных **PostgreSQL 15 Alpine** (`alango-db`) в изолированной сети `alango_internal` с персистентным томом `alango_pgdata`.
  - Поднят **Redis 7 Alpine** (`alango-redis`) для управления сессиями, кэширования и защиты от брутфорса.
  - Собран и запущен Go-сервер **API** (`alango-api`) на порту `8092`.
- **Caddy Reverse Proxy & Бесплатный SSL (Let's Encrypt)**:
  - Настроен виртуальный хост `alango.78.140.223.90.sslip.io` без необходимости покупки отдельного домена.
  - Автоматически выпущен доверенный SSL-сертификат от **Let's Encrypt** (HTTPS / HTTP/2).
  - Настроено безопасное внутреннее проксирование трафика в Docker-сеть к `alango-api:8092`.
  - Полная изоляция от существующего проекта Vison (`vison.kz`) — работа соседних контейнеров не затронута.

### 🗄️ База данных и бэкенд
- **Миграции схемы БД**:
  - `000001_init_schema`: пользователи, аутентификация (JWT, Apple, Google), журнал аудита, уведомления, аналитика воронки.
  - `000002_sport_domain`: таблицы спортивного домена (`arenas`, `halls`, `arena_schedules`, `bookings`).
  - Добавлены сидовые данные (Astana Arena Sport, Nomad Pro Complex, Daulet Club, Barys Arena).
- **Спортивный домен (`internal/sport`)**:
  - Реализованы модели, сервис и HTTP-обработчики для арен, залов, расписаний и бронирований.
  - Подключены публичные и защищенные маршруты в `internal/router/router.go`.
- **Исправления конфигурации**:
  - Синхронизированы учетные данные `POSTGRES_USER` и `POSTGRES_PASSWORD` между базой данных и приложением в Docker Compose.
  - В `.env` и `.env.example` обновлен `APPLE_BUNDLE_IDS=kz.alango.app`.

### 📧 Почтовый сервис (SMTP) и подтверждение регистрации
- **Интеграция SMTP на сервере VPS**:
  - Подключен почтовый сервис `mail.vison.kz:465` (SSL) с аккаунтом `no_reply@vison.kz`.
  - Установлен красивый заголовок отправителя `SMTP_FROM=AlanGo <no_reply@vison.kz>`.
  - Проверена прямая отправка писем с 6-значными кодами подтверждения регистрации на реальные почтовые ящики.
- **Двухэтапная регистрация в мобильном приложении ([`app/register.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/register.tsx))**:
  - Реализован двухшаговый процесс:
    1. Заполнение имени, email и пароля ➔ запрос кода на почту.
    2. Ввод 6-значного проверочного кода с крупным моноширинным шрифтом, таймером обратного отсчета повторной отправки (60 сек) и возможностью изменить адрес.
  - При подтверждении кода аккаунт создается в базе данных и происходит автоматический вход в систему.

### 📱 Мобильное приложение (iOS / Expo 57)
- **Иерархия спорткомплексов и аренда залов (Бизнес-модель)**:
  - Реализован каталог с сегментированным переключателем: **«Спорткомплексы»** (здания с несколькими залами) и **«Отдельные залы»** ([`app/(tabs)/items.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/items.tsx)).
  - Добавлены фильтры по районам (Есиль, Нура, Алматы) и видам спорта (Футбол, Баскетбол, Теннис, Волейбол, Сквош и падл).
  - Создан детальный экран спорткомплекса ([`app/arena/[id].tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/arena/[id].tsx)) с инфраструктурой, фото, залами и графиком работы.
  - На главном экране ([`app/(tabs)/index.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/(tabs)/index.tsx)) добавлена горизонтальная карусель спорткомплексов и арен.
- **Исправление иконки приложения (Home Screen)**:
  - Убран внутренний текст *"Alan Go"* из изображения иконки, вызывавший визуальное дублирование названия под иконкой iOS.
  - Взят чистый векторный ассет из `template_image/icon-improved1.svg` (стилизованная неоновая буква **A** с мячом без надписей) и сгенерированы 1024×1024 ассеты для iOS и Expo.
- **Аутентификация и гостевой режим ([`app/login.tsx`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/app/login.tsx))**:
  - Добавлена кнопка **«Войти как гость»** в шапке экрана, быстрая карточка в блоке тестовых аккаунтов и полноразмерная кнопка под формой для входа в 1 касание.
- **Стабилизация нативной маршрутизации Expo Router**:
  - Добавлен корневой [`ui/mobile/index.js`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/index.js), восстановивший прямую загрузку живого бандла с Metro в bare React Native.
  - Выпрямлена иерархия бизнес-кабинета (`app/business/schedule.tsx`, `halls.tsx`, `bookings.tsx`, `profile.tsx`), полностью устранен сбой `Unmatched Route: /business/schedule`.
- **Синхронизация данных с бэкендом Go**:
  - В [`sportRentData.ts`](file:///Users/miko/MyProduction/AlanGo/ui/mobile/lib/sportRentData.ts) добавлен двусторонний маппер `snake_case` <-> `camelCase` для арен, залов, расписаний и броней, устранивший ошибки отображения `undefined` в графике работы.
- **Брендинг**:
  - Полностью вычищены устаревшие упоминания стороннего сервиса *"Vison"*, везде установлен бренд **AlanGo**.
- **Подключение к боевому бэкенду**:
  - Создан `ui/mobile/.env` с боевым адресом API: `EXPO_PUBLIC_API_URL=https://alango.78.140.223.90.sslip.io`.
- **Версионирование**:
  - Номер сборки поднят до `buildNumber: 2` в `app.json`, `Info.plist` (`CFBundleVersion`) и `AlanGo.xcodeproj` (`CURRENT_PROJECT_VERSION`).
- **Сетевая безопасность (App Transport Security)**:
  - Включен `NSAllowsArbitraryLoads: true` для бесперебойной работы с тестовыми серверами.

---

## [1.0.0 (Build 1)] — 2026-11-04

### 🍏 Регистрация в Apple Developer & App Store Connect
- **Регистрация App ID**:
  - Зарегистрирован постоянный Bundle Identifier: **`kz.alango.app`** в Apple Developer Console.
  - Включены обязательные возможности (Capabilities): **Sign In with Apple**, **Push Notifications**.
- **Синхронизация проекта с Bundle ID**:
  - `ui/mobile/app.json`: `bundleIdentifier` и `package` установлены в `kz.alango.app`.
  - `ui/mobile/ios/AlanGo/Info.plist`: схема URL обновлена на `kz.alango.app`.
  - `ui/mobile/ios/AlanGo.xcodeproj/project.pbxproj`: `PRODUCT_BUNDLE_IDENTIFIER` синхронизирован на `kz.alango.app`.
- **App Store Connect**:
  - Создана карточка приложения `Alan Go` (платформа iOS, язык English (U.S.), SKU `alango-ios`).
  - Добавлена настройка `ITSAppUsesNonExemptEncryption: false` для автоматического прохождения проверки на экспортное шифрование.
- **TestFlight**:
  - Успешно собран первый архив (`1.0.0 (1)`) в Xcode и загружен в Apple.
  - Настроена внутренняя группа тестирования (`Star`), протестирована доставка приглашения и появление приложения в TestFlight на реальном iPhone.
