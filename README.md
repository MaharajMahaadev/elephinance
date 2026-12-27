# Elephinance

A personal finance app for Android, built with React Native and TypeScript. Track expenses, income
and subscriptions in one place, with your data stored on your device.

Built February 2026.

## Features

- **Transactions:** add expenses and income, and edit, search and filter your expenses by category, account and
  payment method.
- **Subscriptions:** track recurring payments, starting from a list of popular services, with
  monthly totals and upcoming renewals.
- **Analytics:** spending by category, trends over time and period comparisons, with charts drawn
  in SVG.
- **Themes:** light, dark, or following the system.

Amounts default to Indian rupees.

## Tech stack

- React Native 0.84, React 19, TypeScript
- Zustand for state, saved with AsyncStorage
- React Navigation (stack, tabs and drawer)
- NativeWind and shared design tokens for styling
- Reanimated, Gesture Handler and React Native SVG

## Project structure

| Path | Contents |
|---|---|
| `src/types` | shared models and store types |
| `src/store` | one store per domain, plus storage, hydration and logging middleware |
| `src/theme` | design tokens, light and dark colours, responsive helpers |
| `src/components` | reusable UI, forms, charts and feature components |
| `src/screens` | home, expenses, subscriptions, analytics and settings |
| `src/navigation` | navigators, routes and lazy-loaded screens |
| `docs` | project plans and the [roadmap](docs/ROADMAP.md) |

Each store has its own selectors, so a screen re-renders only when the data it reads changes. The
app waits for saved data to load before it shows the first screen.

## Run it

You need Node 22.11 or later and the
[React Native Android setup](https://reactnative.dev/docs/set-up-your-environment).

```sh
npm install
npm start          # in one terminal
npm run android    # in another
```

Run the linter with `npm run lint` and the tests with `npm test`.
