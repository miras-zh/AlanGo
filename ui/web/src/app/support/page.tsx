import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME, SUPPORT_EMAIL, SUPPORT_PHONE, SUPPORT_PHONE_RAW } from "@/lib/site";

export const metadata: Metadata = {
  title: `Поддержка / App Support — ${SITE_NAME}`,
  description: `Служба поддержки, контакты и ответы на частые вопросы о приложении ${SITE_NAME} (Alan Go).`,
};

const FAQ_ITEMS = [
  {
    question: "Как забронировать спортивную площадку?",
    answer:
      "Откройте приложение, выберите город и подходящий зал на карте или в списке, затем выберите свободную дату, время и подтвердите заявку на бронирование.",
  },
  {
    question: "Как отменить или изменить бронирование?",
    answer:
      "Перейдите в раздел «Брони» в приложении, откройте нужное бронирование и нажмите «Отменить». Если нужно перенести время, свяжитесь с администратором площадки по телефону из карточки бронирования или отмените текущую бронь и оформите новую.",
  },
  {
    question: "Как добавить свою спортивную площадку в AlanGo?",
    answer:
      `Зарегистрируйтесь в роли владельца площадки в приложении или напишите нам на ${SUPPORT_EMAIL} с названием комплекса, адресом и контактным телефоном.`,
  },
  {
    question: "Как удалить аккаунт и персональные данные?",
    answer:
      `Вы можете удалить аккаунт самостоятельно в приложении в разделе «Профиль» → «Удалить аккаунт», либо отправить запрос на ${SUPPORT_EMAIL} с адреса, привязанного к учётной записи.`,
  },
];

export default function SupportPage() {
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
          Поддержка / App Support — {SITE_NAME}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Помощь по поиску и бронированию спортивных площадок, работе аккаунта и
          сотрудничеству. Support for finding and booking sports courts and facilities.
        </p>
      </div>

      <section className="rounded-2xl p-6 border border-emerald-950/10 dark:border-emerald-200/10 bg-white dark:bg-[#131f18] space-y-3 text-sm text-slate-700 dark:text-slate-300">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Связаться с нами / Contact Support
        </h2>
        <p>
          Если у вас возникли сложности с бронированием, оплатой, входом в
          аккаунт или вы нашли ошибку в приложении, напишите или позвоните в службу поддержки:
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <a
            href={`mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(`${SITE_NAME}: обращение в поддержку`)}`}
            className="inline-flex items-center px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors"
          >
            Email: {SUPPORT_EMAIL}
          </a>
          <a
            href={`https://wa.me/${SUPPORT_PHONE_RAW}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-4 py-2.5 rounded-xl border border-emerald-600 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-sm font-semibold transition-colors"
          >
            WhatsApp: {SUPPORT_PHONE}
          </a>
          <a
            href={`tel:+${SUPPORT_PHONE_RAW}`}
            className="inline-flex items-center px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-sm font-semibold transition-colors"
          >
            Телефон: {SUPPORT_PHONE}
          </a>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Время ответа: обычно в течение 24 часов в рабочие дни.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          Частые вопросы (FAQ)
        </h2>
        <div className="space-y-3">
          {FAQ_ITEMS.map((item) => (
            <div
              key={item.question}
              className="rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-1.5 text-sm"
            >
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                {item.question}
              </h3>
              <p className="text-slate-700 dark:text-slate-300">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/" className="hover:underline">
          Главная
        </Link>
        <Link href="/privacy" className="hover:underline">
          Политика конфиденциальности
        </Link>
        <Link href="/terms" className="hover:underline">
          Условия использования
        </Link>
      </div>
    </div>
  );
}
