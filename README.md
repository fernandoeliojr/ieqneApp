# ⛪ IEQNE-App (Igreja do Evangelho Quadrangular)

Aplicativo móvel multiplataforma (Expo / React Native / TypeScript) e Painel Administrativo Web (React / Vite / Tailwind CSS) para gestão de igrejas, eventos, cultos recorrentes, contagem de presença ("Vou ir"), álbuns de fotos e compartilhamento via WhatsApp.

---

## 🚀 Principais Funcionalidades

### 📱 Aplicativo Mobile (`src/`)
- **Agenda Dinâmica & Calendário**:
  - Visualização de calendário mensal compacto com indicador de eventos.
  - Listagem de cultos e eventos limitada ao **mês corrente**.
  - **Cultos Recorrentes Fixos**: Geração automática de cultos semanais:
    - **Quartas-feiras**: 15:00 e 19:30
    - **Sextas-feiras**: 19:30 (Culto a noite)
    - **Domingos**: 08:00 (Escola Dominical), 09:15 e 18:30 (Culto da Família)
- **Busca Avançada**: Pesquisa rápida de eventos por título ou descrição.
- **Contador de Presença ("Vou ir")**: Confirmação de presença integrada com Supabase em tempo real.
- **Favoritos & Lembretes**: Marcação de eventos favoritos com alertas personalizados.
- **Álbuns de Eventos & Galeria**:
  - Visualização de memórias e fotos dos encontros da igreja.
  - **Download e Compartilhamento Nativo**: Opção para baixar ou compartilhar fotos diretamente para o celular (`expo-sharing`).
- **Compartilhamento no WhatsApp**: Geração automática de links de convite para cultos e eventos.

### 💻 Painel Administrativo Web (`admin/`)
- **Autenticação Supabase**: Login seguro para administradores e líderes.
- **Dashboard de Estatísticas**: Visão geral de eventos e engajamento.
- **CRUD de Eventos**: Criação, edição e exclusão de eventos da agenda oficial.
- **Gestão de Álbuns e Fotos**:
  - Upload de múltiplas fotos por evento.
  - **Compressão e Redimensionamento no Cliente**: Processamento de imagens via HTML5 Canvas antes do envio para otimizar armazenamento e velocidade.
- **Resumo de Presenças**: Acompanhamento de frequência por evento.

---

## 🛠️ Tecnologias Utilizadas

- **Mobile**: Expo SDK 58, React Native 0.88, Expo Router, TypeScript, Lucide Icons, Expo Sharing.
- **Web Admin**: React 18, Vite, Tailwind CSS (v4), TypeScript, Vitest.
- **Backend & Banco de Dados**: Supabase (PostgreSQL, Autenticação, RLS e Storage Bucket `event-photos`).

---

## 📂 Estrutura do Projeto

```text
church-app/
├── admin/                  # Painel Administrativo Web (React + Vite + Tailwind)
│   ├── src/
│   │   ├── App.tsx         # Painel principal (Auth, Eventos, Fotos)
│   │   ├── imageUtils.ts   # Utilitário de compressão de imagens
│   │   └── ...
└── src/                    # Aplicativo Mobile (Expo Router)
    ├── app/                # Telas (tabs: agenda, mais/eventos, etc.)
    ├── context/            # Contextos (AuthContext, EventsContext)
    ├── utils/              # Funções utilitárias (calendário, busca, WhatsApp)
    └── ...
```

---

## ⚙️ Configuração e Execução

### Pré-requisitos
- Node.js (versão 18+)
- Conta no [Supabase](https://supabase.com/) configurada com o schema SQL (`SCHEMA.sql`).

### 1. Configurar Variáveis de Ambiente
Crie um arquivo `.env.local` na raiz com as credenciais do Supabase:
```env
EXPO_PUBLIC_SUPABASE_URL=sua_url_supabase
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anonima
```

### 2. Instalar Dependências
```bash
npm install
cd admin && npm install && cd ..
```

### 3. Executar o Aplicativo Mobile (Expo Web)
```bash
npx expo start --web
```
*(Acessível em `http://localhost:8093` ou `8081`)*

### 4. Executar o Painel Administrativo
```bash
cd admin
npm run dev
```
*(Acessível em `http://localhost:5173`)*

---

## 🧪 Testes

Para rodar a suíte de testes unitários:
```bash
npm test
```

---

## 📄 Licença
Distribuído sob a licença MIT.
