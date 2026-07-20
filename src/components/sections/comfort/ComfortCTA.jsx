const summary = [
  ['Площадь', 'от 60 м²'],
  ['Расчёт', '1 рабочий день'],
  ['Монтаж', 'по проекту'],
  ['Гарантия', 'до 5 лет'],
];

export const ComfortCTA = () => {
  return (
    <section id="contact" className="px-5 pb-24 pt-10 md:px-8 md:pb-32">
      <div className="mx-auto max-w-7xl rounded-lg border border-[#17191B]/10 bg-[#FFF9EF] p-6 shadow-[0_24px_70px_rgba(23,25,27,0.08)] md:p-10">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <p className="hero-label mb-6 text-[#A96D2E]">Предварительный расчёт</p>
            <h2 className="max-w-4xl text-4xl font-medium leading-tight tracking-[-0.025em] md:text-6xl">
              Комфорт можно рассчитать до начала монтажа
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#5D554D] md:text-lg">
              Ответьте на несколько вопросов — мы подготовим предварительную схему,
              оценку оборудования и понятный порядок работ для вашего объекта.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a
                href="tel:+998000000000"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#17191B] px-7 text-sm font-semibold text-white transition-colors hover:bg-[#2A2D30] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A96D2E]"
              >
                Получить расчёт
              </a>
              <a
                href="tel:+998000000000"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#17191B]/18 px-7 text-sm font-semibold text-[#17191B] transition-colors hover:border-[#A96D2E]/60 hover:text-[#A96D2E] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A96D2E]"
              >
                Связаться с инженером
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {summary.map(([label, value]) => (
              <div key={label} className="rounded-lg border border-[#17191B]/10 bg-[#F6F1E9] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A96D2E]">
                  {label}
                </p>
                <p className="mt-4 text-2xl font-semibold tracking-[-0.02em]">{value}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
