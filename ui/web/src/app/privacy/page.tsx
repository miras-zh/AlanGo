import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Политика конфиденциальности — ${SITE_NAME}`,
  description: `Политика конфиденциальности и обработки персональных данных сервиса ${SITE_NAME}.`,
};

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-12 space-y-8 leading-relaxed">
      <div className="space-y-2">
        <Link
          href="/"
          className="text-sm font-medium text-emerald-600 dark:text-emerald-400 hover:underline"
        >
          ← На главную {SITE_NAME}
        </Link>
        <h1 className="text-3xl font-black tracking-tight">
          Политика конфиденциальности — {SITE_NAME}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Дата последнего обновления: 2026
        </p>
      </div>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          1. Общие положения
        </h2>
        <p>
          Настоящая Политика конфиденциальности описывает, какие данные собирает
          и обрабатывает мобильное приложение и веб-сервис {SITE_NAME}, зачем
          они используются и как вы можете управлять ими или удалить свой
          аккаунт. По любым вопросам обработки данных вы можете обратиться в
          службу поддержки:{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="text-emerald-600 dark:text-emerald-400 underline"
          >
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          2. Какие данные мы собираем
        </h2>
        <ul className="list-disc pl-5 space-y-2">
          <li>
            <strong>Данные учётной записи:</strong> имя, адрес электронной
            почты (включая приватный relay-адрес при использовании Sign in with
            Apple), номер телефона, выбранный город и роль аккаунта (клиент или
            владелец спортивной площадки).
          </li>
          <li>
            <strong>Фотографии и медиафайлы:</strong> аватар профиля и
            фотографии спортивных залов/комплексов, которые вы добровольно
            загружаете из галереи устройства.
          </li>
          <li>
            <strong>Геолокация (только во время использования):</strong>{" "}
            приблизительные координаты устройства запрашиваются исключительно с
            вашего разрешения для поиска ближайших спортивных комплексов и
            расчёта расстояния до залов. Мы не отслеживаем местоположение в
            фоновом режиме.
          </li>
          <li>
            <strong>Данные о бронированиях:</strong> история заявок, выбранные
            залы, даты и время игр, контактный телефон для связи с
            администратором площадки.
          </li>
          <li>
            <strong>Токены уведомлений и техническая аналитика:</strong>{" "}
            push-токен устройства (APNs / Firebase Cloud Messaging) для доставки
            уведомлений о статусе броней, а также базовые технические события
            запуска приложения для обеспечения стабильной работы сервиса.
          </li>
        </ul>
      </section>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          3. Цели обработки данных
        </h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Регистрация, авторизация и защита учётной записи пользователя.</li>
          <li>
            Оформление, подтверждение, перенос и отмена бронирований спортивных
            площадок.
          </li>
          <li>
            Отправка системных уведомлений о статусе броней и (с вашего
            согласия, которое можно отключить в настройках) информационных
            рассылок.
          </li>
          <li>
            Отображение ближайших площадок, поддержка пользователей и улучшение
            стабильности приложения.
          </li>
        </ul>
      </section>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          4. Передача данных третьим лицам и отсутствие трекинга
        </h2>
        <p>
          Мы <strong>не продаём</strong> ваши персональные данные и{" "}
          <strong>не используем</strong> межприложенческий рекламный трекинг
          (IDFA / ATT). Для работы функций приложения данные могут передаваться
          только доверенным техническим провайдерам в необходимом объёме:
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Apple (Sign in with Apple / APNs)</strong> и{" "}
            <strong>Google (Google Sign-In / Firebase Cloud Messaging)</strong>{" "}
            — для безопасного входа и доставки push-уведомлений.
          </li>
          <li>
            <strong>Администраторам выбранных спортивных площадок</strong> — имя
            и контактный телефон, указанные вами при бронировании, чтобы
            подтвердить и провести игру.
          </li>
        </ul>
      </section>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          5. Хранение и защита данных
        </h2>
        <p>
          Все данные передаются по защищённому соединению HTTPS/TLS. Пароли
          хранятся исключительно в виде криптографических хэшей (bcrypt), а
          токены сессии на мобильном устройстве защищены системным защищённым
          хранилищем (Keychain / Keystore). Данные хранятся до тех пор, пока
          активна ваша учётная запись или пока это требуется для исполнения
          законодательных обязательств.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          6. Удаление аккаунта и персональных данных
        </h2>
        <p>
          Вы можете в любой момент полностью удалить свой аккаунт и связанные с
          ним данные (профиль, загруженные фотографии, токены уведомлений и
          авторизацию Sign in with Apple) прямо в мобильном приложении:
        </p>
        <ol className="list-decimal pl-5 space-y-1">
          <li>
            Откройте раздел <strong>«Профиль → Аккаунт»</strong> или{" "}
            <strong>«Настройки → Аккаунт»</strong>.
          </li>
          <li>
            Нажмите <strong>«Удалить аккаунт»</strong> и подтвердите действие.
          </li>
        </ol>
        <p>
          Также вы можете запросить удаление данных, написав на{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`${SITE_NAME}: запрос на удаление аккаунта`)}`}
            className="text-emerald-600 dark:text-emerald-400 underline"
          >
            {SUPPORT_EMAIL}
          </a>{" "}
          с указанием email вашей учётной записи.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          7. Контакты и изменения политики
        </h2>
        <p>
          Мы можем периодически обновлять настоящую Политику. Актуальная версия
          всегда доступна по этому адресу. По вопросам конфиденциальности
          обращайтесь:{" "}
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="text-emerald-600 dark:text-emerald-400 underline"
          >
            {SUPPORT_EMAIL}
          </a>
          .
        </p>
      </section>

      <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:underline">
          Главная
        </Link>
        <Link href="/support" className="hover:underline">
          Поддержка
        </Link>
        <Link href="/terms" className="hover:underline">
          Условия использования
        </Link>
      </div>
    </div>
  );
}
