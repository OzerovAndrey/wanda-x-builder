# Notification

_Рівень: **Molecule** · Figma-сторінка: `Notification` · Файл `3MbdWPLOGBjBj92Y3EnPYN`_

Сповіщення: системні тости, липкі, cookie, з картинкою, онбординг.

## `Notification/System`

Node `79448:3428` · варіантів: **4** · базовий розмір 304×57

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Variant | variant | Success · Warning · Danger · Info | Success |
| Description | boolean |  | false |
| Actions | boolean | кнопки (↳ 2️⃣ друга) | false |
| ↳ Auto close | boolean | індикатор автозакриття (кільце) | false |
| Close | boolean |  | true |

**Вкладені компоненти:** Button ×2, іконки

**Токени (Theme):** `notification/borderRadius|bg|br`, тінь `notification/boxShadow`

**Типографіка:** text/lgStrong, text/md

## `Notification/Default`

Node `79471:3759` · варіантів: **1** · базовий розмір 300×208

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Auto close | boolean |  | false |
| Button #2 | boolean |  | false |

## `Notification/Sticky`

Node `47571:28918` · варіантів: **1** · базовий розмір 320×104

## `Notification/Cookie`

Node `79448:1543` · варіантів: **1** · базовий розмір 304×64

| Властивість | Тип | Значення | За замовч. |
|---|---|---|---|
| Icon | boolean |  | false |

## `Notification/Onboarding`

Node `80363:274626` · варіантів: **1** · базовий розмір 400×400

**Вкладені компоненти:** Image/Multi, Progress/Default, Button ×2

## Використання

Глобальні тости (реєстрація, депозит), cookie-банер, онбординг нових фіч.

## У коді (пропозиція API)

```tsx
toast.success({ title, description, actions, autoClose: 5000 })
<CookieBanner onAccept />
<OnboardingNotification steps={[...]} />
```

## Правила

- Позиціонування та черга — окремий провайдер (ToastProvider).
- Auto close показує прогрес-кільце; пауза при hover.
