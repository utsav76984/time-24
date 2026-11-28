# time-24 (24horc)

[![24horc Android Cloud APK Build](https://github.com/utsav76984/time-24/actions/workflows/android-build.yml/badge.svg)](https://github.com/utsav76984/time-24/actions/workflows/android-build.yml)

> **Make Every Hour Count.**

A high-performance personal productivity and time-management application built with React, Vite, and Capacitor for Android.

---

## 📱 Mobile Android Installation

Download the latest compiled Android debug APK directly from the **[GitHub Actions Artifacts](https://github.com/utsav76984/time-24/actions)**:

1. Open the latest successful run of **[24horc Android Cloud APK Build](https://github.com/utsav76984/time-24/actions/workflows/android-build.yml)**.
2. Scroll to the bottom under **Artifacts**.
3. Tap **`24horc-debug-apk`** to download.
4. Extract the `.zip` file on your phone and tap `app-debug.apk` to install **24horc** directly on your device.

---

## ✨ Features

- **Live Focus Engine**: Real-time sprint timer, progress tracker, and session logger.
- **24-Hour Horizon**: Visual daily timeline with categorized time blocks (Sleep, Work, Deep Work, Study, Break, Personal Time).
- **My Tasks**: Priority management, due dates, categories, and completion tracking.
- **24-Hour Planner**: Full-day hour-by-hour planning with collision prevention.
- **Calendar**: Month, Week, and Day calendar views.
- **Time Tracking**: Focus analytics and sprint history.
- **Productivity Reports**: Weekly output graphs and session metrics.
- **Android Native Bridge**: Capacitor 8 integration with safe-area insets, dark status bar (`#111116`), hardware back button handling, and automated GitHub Actions cloud compilation.

---

## 🛠️ Tech Stack & Architecture

- **Frontend**: React 19, Vite, React Router 7
- **Styling**: Midnight Black (`#111116`) + Electric Violet (`#8B5CF6`)
- **Mobile Engine**: Capacitor 8 (Android)
- **App ID**: `com.24horc.app`
- **Build Environment**: Eclipse Temurin JDK 21, Gradle 8.14.3, Android SDK 36 (Android 15)
- **CI/CD**: GitHub Actions automated cloud build pipeline (`.github/workflows/android-build.yml`)
