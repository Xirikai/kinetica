# Сторонние компоненты Kinetica

Собственный код проекта распространяется по MIT. Сторонние компоненты сохраняют свои условия; MIT проекта их не заменяет. Точные установленные версии и адреса исходников перечислены в [licenses/DEPENDENCIES.json](licenses/DEPENDENCIES.json), тексты уведомлений — в папках licenses.

## JavaScript-зависимости

| Компонент | Версия | Лицензия |
| --- | --- | --- |
| @capacitor/android | 8.6.2 | MIT |
| @capacitor/app | 8.1.2 | MIT |
| @capacitor/core | 8.6.2 | MIT |
| @capacitor/filesystem | 8.1.5 | MIT |
| @capacitor/share | 8.0.3 | MIT |
| @capacitor/synapse | 1.0.4 | ISC |
| matter-js | 0.20.0 | MIT |
| tslib | 2.9.1 | 0BSD |

## Оболочки и нативные компоненты

- Electron 45.4.1 — MIT, Chromium и его сторонние компоненты. Лицензионные файлы входят в поставку Electron и Windows-архив приложения. Исходники: https://github.com/electron/electron/tree/v45.4.1 .
- Android-оболочка использует Capacitor (MIT), AndroidX и Kotlin (Apache-2.0). Координаты зависимостей закреплены в android/variables.gradle и Android Gradle-файлах. Источники: https://github.com/ionic-team/capacitor , https://android.googlesource.com/platform/frameworks/support/ , https://github.com/JetBrains/kotlin .

Документация и лицензии взяты из установленных официальных пакетов. При обновлении зависимостей нужно обновлять уведомления и проверять условия соответствующей версии.
