const pains = [
  {
    number: '01',
    title: 'Комнаты греются по-разному',
    text: 'В одной зоне жарко, в другой прохладно. Причина часто не в котле, а в расходах, контурах и балансировке.',
  },
  {
    number: '02',
    title: 'Оборудование работает на пределе',
    text: 'Запас мощности без расчета превращается в частые включения, шум, лишний расход и нестабильную температуру.',
  },
  {
    number: '03',
    title: 'Монтаж решает только часть задачи',
    text: 'Трубы и приборы можно поставить аккуратно, но без схемы управления система остается непредсказуемой.',
  },
];

const systemSteps = [
  ['Теплопотери', 'считаем нагрузку дома и каждой зоны'],
  ['Контуры', 'разделяем теплый пол, радиаторы и горячую воду'],
  ['Балансировка', 'задаем расход, температуру и работу насосов'],
  ['Автоматика', 'связываем датчики, приводы и сценарии'],
];

export const SystemStory = () => {
  return (
    <section className="px-5 pb-16 pt-4 md:px-8 md:pb-24">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 border-y border-[#17191B]/10 py-14 md:py-20 lg:grid-cols-[0.92fr_1.08fr] lg:items-start">
          <div>
            <p className="hero-label text-[#A96D2E]">Не просто котел</p>
            <h2 className="mt-6 max-w-3xl text-4xl font-medium leading-tight md:text-6xl">
              Комфорт появляется не от мощности, а от управляемой системы.
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#5D554D] md:text-lg">
              Мы не продаем отдельный прибор. Мы собираем тепловой маршрут:
              от расчета дома до температуры в каждой комнате. Поэтому дальше
              сайт показывает не витрину оборудования, а путь тепла через систему.
            </p>
          </div>

          <div className="grid gap-4">
            {pains.map((pain) => (
              <article
                key={pain.number}
                className="grid gap-4 rounded-lg border border-[#17191B]/10 bg-[#FBF7EF] p-5 md:grid-cols-[72px_1fr] md:p-6"
              >
                <div className="font-mono text-sm font-semibold text-[#A96D2E]">
                  {pain.number}
                </div>
                <div>
                  <h3 className="text-xl font-semibold leading-tight text-[#17191B]">
                    {pain.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-[#5D554D] md:text-base">
                    {pain.text}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="grid gap-4 pt-10 md:grid-cols-4 md:pt-12">
          {systemSteps.map(([label, text]) => (
            <div
              key={label}
              className="border-l border-[#A96D2E]/45 bg-[#F6F1E9]/70 py-2 pl-4"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A96D2E]">
                {label}
              </p>
              <p className="mt-3 text-sm leading-6 text-[#5D554D]">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
