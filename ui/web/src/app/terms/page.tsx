import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME, SUPPORT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: `Условия использования — ${SITE_NAME}`,
  description: `Условия использования мобильного приложения и сервиса ${SITE_NAME}.`,
};

export default function TermsPage() {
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
          Условия использования — {SITE_NAME}
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Дата последнего обновления: 2026
        </p>
      </div>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          1. Описание сервиса
        </h2>
        <p>
          {SITE_NAME} — информационная платформа для поиска и онлайн-бронирования
          спортивных залов, кортов и площадок. Используя мобильное приложение
          или веб-сайт {SITE_NAME}, вы соглашаетесь с настоящими Условиями
          использования и{" "}
          <Link
            href="/privacy"
            className="text-emerald-600 dark:text-emerald-400 underline"
          >
            Политикой конфиденциальности
          </Link>
          .
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          2. Учётная запись
        </h2>
        <p>
          Для оформления бронирований и управления площадками вы можете создать
          учётную запись по электронной почте, через Sign in with Apple или
          Google Sign-In. Вы обязуетесь указывать достоверные контактные данные
          и сохранять конфиденциальность доступа к своему аккаунту.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          3. Бронирования и расчёты за аренду
        </h2>
        <p>
          Заявка на бронирование, отправленная через {SITE_NAME}, передаётся
          администратору выбранного спортивного комплекса для подтверждения.
          Расчёты за фактическую аренду спортивной площадки производятся
          непосредственно со спортивным комплексом на месте. Правила отмены,
          переноса и посещения площадки определяются администрацией конкретного
          спортивного комплекса.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          4. Обязанности владельцев площадок (бизнес-аккаунтов)
        </h2>
        <p>
          Владельцы и администраторы спортивных комплексов самостоятельно
          отвечают за актуальность расписания, цен, описаний и фотографий
          своих залов, а также за своевременное подтверждение заявок и качество
          оказываемых услуг аренды.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          5. Правила поведения и ограничения
        </h2>
        <p>
          Запрещается размещать ложную информацию, нарушать права третьих лиц,
          публиковать оскорбительный или запрещённый законодательством контент,
          а также предпринимать попытки нарушить работу сервиса. Мы оставляем
          за собой право ограничить доступ к учётной записи при нарушении этих
          правил.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          6. Удаление аккаунта и поддержка
        </h2>
        <p>
          Вы можете прекратить использование сервиса и удалить свой аккаунт в
          любой момент в разделе «Настройки → Аккаунт → Удалить аккаунт» в
          приложении. По всем вопросам обращайтесь в службу поддержки:{" "}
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
        <Link href="/privacy" className="hover:underline">
          Политика конфиденциальности
        </Link>
      </div>
    </div>
  );
}
