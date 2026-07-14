export const HERO_CHAPTERS = [
  {
    id: 'cold',
    number: '01',
    startFrame: 1,
    endFrame: 60,
    label: 'Источник',
    title: 'Холод остаётся снаружи',
    description:
      'Мы превращаем инженерную точность в стабильное тепло вашего дома.',
    align: 'left',
    tone: 'cold',
  },
  {
    id: 'heating',
    number: '02',
    startFrame: 61,
    endFrame: 120,
    label: 'Энергия',
    title: 'Тепло рождается в системе',
    description:
      'Надёжное оборудование создаёт комфорт с высокой эффективностью и минимальными потерями.',
    align: 'right',
    tone: 'warm',
  },
  {
    id: 'distribution',
    number: '03',
    startFrame: 121,
    endFrame: 180,
    label: 'Распределение',
    title: 'Каждый метр получает тепло',
    description:
      'Контуры отопления распределяют энергию равномерно по всему пространству.',
    align: 'left',
    tone: 'warm',
  },
  {
    id: 'comfort',
    number: '04',
    startFrame: 181,
    endFrame: 224,
    label: 'Результат',
    title: 'Комфорт становится естественным',
    description:
      'Тишина, стабильная температура и дом, в котором всё работает незаметно.',
    align: 'right',
    tone: 'light',
  },
];

export const FINAL_CTA = {
  startFrame: 225,
  endFrame: 240,
  title: 'Тепло начинается с точного расчёта',
  description:
    'Создадим систему отопления, которая подходит именно вашему дому.',
};

export const getActiveChapterIndex = (frame) => {
  const index = HERO_CHAPTERS.findIndex(
    (chapter) => frame >= chapter.startFrame && frame <= chapter.endFrame,
  );

  if (index >= 0) return index;
  return frame > FINAL_CTA.startFrame ? HERO_CHAPTERS.length - 1 : 0;
};
