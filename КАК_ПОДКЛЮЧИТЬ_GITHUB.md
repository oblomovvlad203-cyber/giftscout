# 🌐 Как выложить мини-приложение на GitHub (бесплатно, 24/7)

## 1. Аккаунт
https://github.com/signup: почта, пароль, имя пользователя (латиницей).

## 2. Репозиторий (папка для сайта)
https://github.com/new
- **Repository name:** `giftscout`
- выбери **Public**
- нажми **Create repository**

## 3. Ключ доступа (чтобы бот сам обновлял цены)
https://github.com/settings/personal-access-tokens/new
- **Token name:** `giftscout`
- **Expiration:** 1 год (или самый долгий)
- **Repository access** → **Only select repositories** → выбери `giftscout`
- **Permissions → Repository permissions:**
  - **Contents** → **Read and write**
  - **Pages** → **Read and write**
- внизу **Generate token** → скопируй токен (начинается с `github_pat_…`)

## 4. Пришли Claude
- своё **имя пользователя** на GitHub
- **токен**

Дальше Claude сам выложит сайт, включит GitHub Pages и скажет ссылку. Её нужно вставить в @BotFather → `/myapps` → Giftscout → **Edit Web App URL**.

🔐 Токен даёт доступ только к папке `giftscout`, больше ни к чему. Никому, кроме Claude, его не отправляй.
