# Отопление — immersive promo site

Промо-сайт для инженерных систем отопления. Проект показывает путь тепла от проблемы холодного дома до управляемой системы: расчет, контуры, котельный узел, автоматика, монтаж и заявка.

## Что внутри

- React + Vite приложение.
- Hero-секция с canvas sequence-анимацией.
- Smooth scroll на Lenis и scroll-сцены на GSAP.
- Сюжетные секции про расчет системы, движение тепла и инженерные решения.
- 3D-блок котельного узла на Three.js / React Three Fiber.
- Адаптивная верстка на Tailwind CSS.

## Требования

- Node.js 18+
- npm

## Установка

```bash
npm install
```

## Запуск

```bash
npm run dev
```

По умолчанию Vite откроет локальный адрес вроде:

```bash
http://127.0.0.1:5173/
```

## Сборка

```bash
npm run build
```

## Проверка кода

```bash
npm run lint
```

## Структура

```text
src/
  components/
    immersive/        # hero sequence, overlay, loader, skip control
    sections/         # основные секции лендинга
      boiler3d/       # 3D-сцена котельного узла
      comfort/        # сюжетные и коммерческие блоки
  config/             # настройки sequence и hero narrative
  hooks/              # smooth scroll и загрузка image sequence
  styles/             # Tailwind entry и глобальные стили
public/
  sequence-runtime/   # webp-кадры для hero-анимации
  3d/                 # GLB-модели
  textures/           # текстуры интерфейса
```

## Примечания

- `public/sequence/` и папка `Images/` не нужны для runtime и исключены из git.
- 3D-модель сейчас используется как preview-ассет. Для финальной версии лучше заменить GLB на оптимизированную модель с именованными узлами под контракт `boiler3d`.
