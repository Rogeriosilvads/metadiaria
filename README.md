# 🎯 Painel de Metas Diárias

Sistema de login individual para visualização de metas diárias com versículos bíblicos gerados por IA.

## ✨ Funcionalidades

- Login individual por colaborador
- Visualização exclusiva da própria meta
- Versículo bíblico único por usuário por dia (gerado pela API do Claude)
- Upload de planilha `.xlsx` para atualizar dados
- Painel administrativo com todas as credenciais

---

## 🚀 Como publicar no GitHub Pages

### 1. Crie um repositório no GitHub
- Acesse github.com → New repository
- Nome sugerido: `painel-metas`
- Deixe **público** (necessário para GitHub Pages gratuito)
- Clique em **Create repository**

### 2. Faça o upload dos arquivos
Arraste todos os arquivos para o repositório pelo site do GitHub, ou use o terminal:

    git init
    git add .
    git commit -m "primeiro commit"
    git branch -M main
    git remote add origin https://github.com/SEU_USUARIO/painel-metas.git
    git push -u origin main

### 3. Ative o GitHub Pages
- No repositório → **Settings** → **Pages**
- Em **Source**, selecione **GitHub Actions**
- Salve

### 4. Aguarde o deploy
- Vá em **Actions** no seu repositório
- Aguarde o workflow terminar (1-2 minutos)
- Seu site estará em: https://SEU_USUARIO.github.io/painel-metas/

---

## Credenciais padrão

Regra da senha: primeironome + últimonome + 123 (minúsculo, sem espaço)
Exemplo: Ana Paula Santos → login: ana | senha: anasantos123

Admin: senha admin2024

---

## Atualizar planilha

1. Login como Administrador
2. Clique em Selecionar Arquivo .xlsx
3. Envie o arquivo com duas colunas: Nome e Meta
4. Os dados atualizam imediatamente

---

## Rodar localmente

    npm install
    npm run dev

Acesse: http://localhost:5173
