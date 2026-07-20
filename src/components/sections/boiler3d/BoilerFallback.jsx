export const BoilerFallback = ({
  contextLost = false,
  webglUnavailable = false,
}) => {
  const isWebglIssue = contextLost || webglUnavailable;
  const eyebrow = isWebglIssue ? 'WebGL недоступен' : 'Инженерная модель';
  const description = isWebglIssue
    ? 'Интерактивная 3D-сцена временно недоступна. Схема системы, решения и форма заявки остаются ниже.'
    : 'Резервная инженерная визуализация остаётся доступной без фотографий и без внешней GLB-модели.';

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-[#050505] px-5 text-[#F3EEE7]">
      <div className="w-full max-w-3xl rounded-md border border-white/10 bg-white/[0.035] p-6 shadow-[0_30px_90px_rgba(0,0,0,0.35)]">
        <p className="hero-label text-[#B76E3C]">{eyebrow}</p>
        <h3 className="mt-5 text-3xl font-semibold md:text-5xl">
          Интерактивная модель временно недоступна.
        </h3>
        <p className="mt-5 max-w-2xl text-sm leading-7 text-[#F3EEE7]/60 md:text-base">
          {description}
        </p>

        <div className="mt-8 grid gap-3 text-sm text-[#F3EEE7]/70 sm:grid-cols-4">
          {['Корпус', 'Теплообменник', 'Вход воды', 'Выход тепла'].map((item) => (
            <div key={item} className="rounded-md border border-white/10 bg-black/20 p-4">
              {item}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BoilerFallback;
