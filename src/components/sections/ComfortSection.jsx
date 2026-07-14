const solutions = [
  {
    title: 'Проектирование',
    text: 'Расчёт теплопотерь, трассировка контуров и подбор оборудования под конкретный дом.',
  },
  {
    title: 'Оборудование',
    text: 'Котлы, коллекторы, насосные группы, радиаторы и тёплый пол в единой системе.',
  },
  {
    title: 'Монтаж и сервис',
    text: 'Аккуратная установка, запуск, настройка автоматики и дальнейшее обслуживание.',
  },
];

export const ComfortSection = () => {
  return (
    <section
      id="test-content"
      className="min-h-screen bg-[#F3EFE7] px-5 py-24 text-[#17191B] md:px-8 md:py-32"
    >
      <div id="solutions" className="mx-auto max-w-6xl">
        <p className="hero-label mb-6 text-[#A96D2E]">Системный подход</p>
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <h2 className="max-w-4xl text-[clamp(2.6rem,6vw,6rem)] font-medium leading-[0.98]">
            Инженерия, которую вы не замечаете
          </h2>
          <p className="max-w-xl text-lg leading-8 text-[#4D4740]">
            Проектируем системы отопления, которые работают тихо, эффективно и
            предсказуемо. От первого расчёта до запуска оборудования.
          </p>
        </div>

        <div className="mt-16 grid gap-4 md:grid-cols-3">
          {solutions.map((item) => (
            <article
              key={item.title}
              className="rounded-lg border border-[#17191B]/12 bg-white/45 p-6 shadow-[0_18px_60px_rgba(23,25,27,0.08)]"
            >
              <div className="mb-8 h-1 w-16 bg-[#A96D2E]" />
              <h3 className="text-2xl font-semibold">{item.title}</h3>
              <p className="mt-4 text-sm leading-6 text-[#5E5851]">{item.text}</p>
            </article>
          ))}
        </div>
      </div>

      <div id="contact" className="mx-auto mt-24 max-w-6xl border-t border-[#17191B]/12 pt-10">
        <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
          <div>
            <p className="hero-label mb-3 text-[#A96D2E]">Следующий шаг</p>
            <h3 className="text-3xl font-medium md:text-5xl">Подготовим предварительный расчёт</h3>
          </div>
          <a
            href="tel:+998000000000"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#17191B] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#2A2D30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A96D2E]"
          >
            Связаться
          </a>
        </div>
      </div>
    </section>
  );
};
