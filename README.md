# Жужжатор

Telegram Mini App для вибрации с регулировкой интенсивности.

## Возможности

- **Большая круглая кнопка** — нажми для одиночной вибрации, удерживай для повторяющейся
- **5 уровней интенсивности** — лёгкая, средняя, сильная, жёсткая, мягкая (API Telegram)
- Работает в Telegram через `HapticFeedback.impactOccurred()`
- Fallback на Web Vibration API при открытии в браузере

## Запуск

```bash
npm install
npm run dev
```

## Сборка

```bash
npm run build
```

Файлы для деплоя будут в папке `dist/`. Разместите их на HTTPS-хостинге и укажите URL в BotFather при создании Mini App.
