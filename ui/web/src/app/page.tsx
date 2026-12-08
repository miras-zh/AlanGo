import Link from "next/link";
import { SITE_NAME, SITE_TAGLINE, SUPPORT_EMAIL } from "@/lib/site";

const PLAYER_FEATURES = [
  {
    title: "Актуальное расписание",
    description:
      "Выбирайте свободные слоты для футбола, падела, тенниса, баскетбола и волейбола без звонков и лишней переписки.",
  },
  {
    title: "Поиск площадок рядом",
    description:
      "Фильтры по виду спорта, покрытию, городу и расстоянию до комплекса с отображением на карте.",
  },
  {
    title: "Мгновенные уведомления",
    description:
      "Push-уведомления о подтверждении, переносе и приближающихся играх, а также история всех ваших броней.",
  },
  {
    title: "Прозрачные условия",
    description:
      "Итоговая стоимость аренды видна до подтверждения заявки. Оплата аренды производится на месте у администратора площадки.",
  },
];

const BUSINESS_FEATURES = [
  "Онлайн-календарь и индивидуальный график работы для каждого зала",
  "Приём и подтверждение заявок на бронирование в одном мобильном кабинете",
  "База постоянных клиентов, напоминания и статистика загруженности площадок",
  "Управление карточкой спорткомплекса, фотографиями, ценами и удобствами",
];

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-emerald-950/10 dark:border-emerald-200/10">
        <div className="max-w-5xl mx-auto px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white font-black text-lg">
              A
            </span>
            <div>
              <span className="block text-lg font-extrabold tracking-tight">
                {SITE_NAME}
              </span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                {SITE_TAGLINE}
              </span>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-300">
            <a href="#features" className="hover:text-emerald-600 transition-colors">
              Для игроков
            </a>
            <a href="#business" className="hover:text-emerald-600 transition-colors">
              Для площадок
            </a>
            <a href="#support" className="hover:text-emerald-600 transition-colors">
              Поддержка
            </a>
            <Link href="/privacy" className="hover:text-emerald-600 transition-colors">
              Конфиденциальность
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12 space-y-16">
        <section className="rounded-3xl p-8 md:p-12 border border-emerald-950/10 dark:border-emerald-200/10 bg-white dark:bg-[#131f18] shadow-sm">
          <div className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 mb-5">
            Спортивные залы, поля и корты в одном приложении
          </div>
          <h1 className="text-3xl md:text-5xl font-black tracking-tight leading-tight max-w-3xl">
            Бронируйте спортивные площадки за пару касаний
          </h1>
          <p className="mt-4 text-base md:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            {SITE_NAME} помогает находить свободные футбольные поля, теннисные и
            падел-корты, баскетбольные и волейбольные залы, просматривать
            расписание и бронировать удобное время онлайн.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`${SITE_NAME}: вопрос по приложению`)}`}
              className="px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
            >
              Связаться с поддержкой
            </a>
            <Link
              href="/privacy"
              className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:border-emerald-500 transition-colors"
            >
              Политика конфиденциальности
            </Link>
            <Link
              href="/terms"
              className="px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 text-sm font-semibold hover:border-emerald-500 transition-colors"
            >
              Условия использования
            </Link>
          </div>
        </section>

        <section id="features" className="space-y-6">
          <div>
            <h2 className="text-2xl font-extrabold tracking-tight">
              Возможности для игроков
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Всё необходимое, чтобы быстро собрать команду и выйти на площадку.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PLAYER_FEATURES.map((item) => (
              <div
                key={item.title}
                className="p-6 rounded-2xl border border-emerald-950/10 dark:border-emerald-200/10 bg-white dark:bg-[#131f18]"
              >
                <h3 className="text-base font-bold">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section
          id="business"
          className="rounded-3xl p-8 border border-emerald-950/10 dark:border-emerald-200/10 bg-white dark:bg-[#131f18]"
        >
          <h2 className="text-2xl font-extrabold tracking-tight">
            Для владельцев спортивных комплексов
          </h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
            Управляйте расписанием залов, заявками и клиентской базой прямо в
            мобильном приложении {SITE_NAME}.
          </p>
          <ul className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700 dark:text-slate-300">
            {BUSINESS_FEATURES.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-black/20 border border-slate-200/70 dark:border-white/5"
              >
                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                  ✓
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </section>

        <section
          id="support"
          className="rounded-3xl p-8 border border-emerald-950/10 dark:border-emerald-200/10 bg-white dark:bg-[#131f18] flex flex-col md:flex-row md:items-center md:justify-between gap-6"
        >
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-xl font-extrabold tracking-tight">
              Поддержка и управление данными
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Если у вас есть вопросы по работе приложения, бронированиям,
              подключению площадки или удалению аккаунта, напишите нам на{" "}
              <a
                href={`mailto:${SUPPORT_EMAIL}`}
                className="text-emerald-600 dark:text-emerald-400 font-semibold underline"
              >
                {SUPPORT_EMAIL}
              </a>
              . Удалить учётную запись и все связанные данные можно
              самостоятельно в приложении: «Настройки → Аккаунт → Удалить
              аккаунт».
            </p>
          </div>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="shrink-0 inline-flex items-center justify-center px-5 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            Написать в поддержку
          </a>
        </section>
      </main>

      <footer className="border-t border-emerald-950/10 dark:border-emerald-200/10 mt-12">
        <div className="max-w-5xl mx-auto px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <span>
            © {new Date().getFullYear()} {SITE_NAME}. Все права защищены.
          </span>
          <div className="flex flex-wrap gap-5">
            <Link href="/support" className="hover:underline">
              Поддержка (Support)
            </Link>
            <Link href="/privacy" className="hover:underline">
              Политика конфиденциальности (Privacy Policy)
            </Link>
            <Link href="/terms" className="hover:underline">
              Условия использования (Terms of Use)
            </Link>
            <a href={`mailto:${SUPPORT_EMAIL}`} className="hover:underline">
              {SUPPORT_EMAIL}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
