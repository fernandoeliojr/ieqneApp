# Church App Enhancements & Admin Panel - Specification

**Data:** 2026-12-03  
**Status:** Design Phase  
**Versão:** 1.0

---

## 1. Visão Geral

Este documento especifica 5 melhorias no app mobile + 1 painel administrativo web para a IEQ NE App.

### Melhorias Solicitadas:
1. ✅ Busca por Evento (na aba Agenda)
2. ✅ Calendário Visual (visualização mensal com indicadores de eventos)
3. ✅ Compartilhamento Rápido via WhatsApp
4. ✅ Sistema de Contagem de Participantes ("Vou ir")
5. ✅ Lembretes para Eventos Favoritos
6. ✅ Painel ADM Web (separado, em `admin/`)

---

## 2. Arquitetura Geral

```
┌─────────────────────────────────────────────────────────────┐
│                    MOBILE APP (Expo)                        │
│  ├─ Home (Minha Agenda + Próximos Eventos)                 │
│  ├─ Agenda (Nova: Search + Calendar Visual)                 │
│  ├─ Agenda Cards (Nova: Share WA + Contador Presença)      │
│  └─ Home (Nova: Notif Favoritos)                            │
└────────────────────┬────────────────────────────────────────┘
                     │ Lê/Escreve
                     ▼
         ┌───────────────────────┐
         │   Supabase Backend    │
         │  ├─ events (RLS)      │
         │  ├─ attendees (RLS)   │
         │  └─ notifications     │
         └───────────────────────┘
                     ▲
                     │ Lê/Escreve (Admin Only)
                     │
┌────────────────────┴────────────────────────────────────────┐
│          ADMIN WEB PANEL (React + Vite)                     │
│  ├─ Login (Supabase Auth com role=admin)                    │
│  ├─ Events CRUD                                             │
│  ├─ Attendance Stats / Dashboard                            │
│  └─ Settings                                                │
└─────────────────────────────────────────────────────────────┘
```

---

## 3. Especificação por Melhoria

### 3.1 Busca por Evento

**Localização:** Aba "Agenda" (tab)  
**Usuário:** Todos (autenticados e não-autenticados)

**Comportamento:**
- Campo de busca no topo da tela (abaixo do header "Agenda")
- Filtra eventos por:
  - Título (case-insensitive)
  - Local
  - Data (formato DD/MM/YYYY)
- Resultado em tempo real (conforme digita)
- Se busca vazia → mostra todos os eventos
- Se nenhum resultado → mostra "Nenhum evento encontrado"

**UI:**
```
┌─────────────────────────────┐
│ Agenda                      │
│ Acompanhe os próximos...    │
├─────────────────────────────┤
│ 🔍 Buscar por evento...     │  <- TextInput
├─────────────────────────────┤
│ ● ● ● (Pagination dots)     │
│ [Carrossel de eventos]      │
├─────────────────────────────┤
│ Lista filtrada de eventos   │
└─────────────────────────────┘
```

**Dados:** Filtra array `eventosAtualizados` existente

---

### 3.2 Calendário Visual

**Localização:** Aba "Agenda" (após carrossel, antes da lista)  
**Usuário:** Todos

**Comportamento:**
- Calendário mensal (mini-view) mostrando:
  - Dias da semana (Dom, Seg, Ter...)
  - Dias do mês (1-31)
  - Indicador vermelho/ponto quando há evento naquele dia
- Clicando em um dia → scroll/filtro para mostrar eventos daquele dia
- Mês atual por padrão (não permite navegar a outros meses por enquanto)

**UI:**
```
┌─────────────────────────────┐
│ Dezembro 2026               │
├─────────────────────────────┤
│ Dom Seg Ter Qua Qui Sex Sab │
│  1   2   3   4   5   6   7  │
│  8   9  10  11  12  13  14  │
│ 15  16  17●18  19  20  21  │  ● = evento
│ 22  23  24  25  26  27  28  │
│ 29  30  31                  │
└─────────────────────────────┘
```

**Dados:** Calcula quais dias têm eventos do array `eventosAtualizados`

---

### 3.3 Compartilhamento via WhatsApp

**Localização:** Botão em cada card de evento (aba Agenda)  
**Usuário:** Todos (autenticados e não-autenticados)

**Comportamento:**
- Ícone WhatsApp/Share no lado direito do card do evento
- Clique abre o WhatsApp com mensagem pré-preenchida:
  ```
  Olá! Confira este evento:

  📅 [Título do Evento]
  📆 [Data] às [Hora]
  📍 [Local]

  Vem com a gente! 🙏
  ```
- Se WhatsApp não estiver instalado → fallback para link web (`https://wa.me/?text=...`)

**Integração:** `Linking.openURL('whatsapp://send?text=...')` ou similar

---

### 3.4 Sistema de Contagem de Participantes ("Vou ir")

**Localização:** Botão em cada card de evento (aba Agenda)  
**Usuário:** Apenas autenticados

**Comportamento:**
- Botão com ícone "Vou ir" (tipo de coração/thumbs up) em cada evento
- Estados:
  - Não clicado: cinza, mostra "0" ou contador
  - Clicado: vermelho/destacado, incrementa contagem
- Desclicando: reverte e decrementa
- Contador total de participantes aparece abaixo do botão
- Dados persistem (salvo em Supabase quando autenticado)

**UI:**
```
┌──────────────────────────┐
│ Culto de Celebração      │
│ 06/12/2026 · 09:00       │
│ Templo Principal         │
│        [❤ 12 vão ir]     │  <- Botão
└──────────────────────────┘
```

**Backend:** Nova tabela `attendees`:
```sql
CREATE TABLE attendees (
  id UUID PRIMARY KEY,
  event_id UUID REFERENCES events(id),
  user_id UUID REFERENCES auth.users(id),
  attending BOOLEAN,
  created_at TIMESTAMP,
  UNIQUE(event_id, user_id)
);
```

---

### 3.5 Lembretes para Eventos Favoritos

**Localização:** Home screen (topo da seção "Minha Agenda")  
**Usuário:** Apenas autenticados com eventos favoritos

**Comportamento:**
- Quando usuário marca um evento como favorito (coração) → notificação local/toast
- Mensagem: "✅ Lembrete ativado para [Título do Evento]"
- Aparece por 3 segundos e desaparece
- Ativado imediatamente (não agendado para data específica por enquanto)

**Integração:** `expo-notifications` (ou fallback: Alert/Toast nativo)

---

### 3.6 Painel ADM Web

**Localização:** Separado do app (`/admin` ou `admin.ieqneapp.com`)  
**Usuário:** Apenas admins/pastores (role=admin no Supabase)

#### 3.6.1 Autenticação
- Login com email/senha (Supabase Auth)
- Validação de role `admin`
- Logout button
- Session persist (localStorage)

#### 3.6.2 Dashboard Principal
- Visão geral:
  - Total de eventos este mês
  - Total de participantes
  - Próximos eventos

#### 3.6.3 CRUD de Eventos
**Create:**
- Form com campos:
  - Título (text)
  - Data (date picker)
  - Horário (time picker)
  - Local (text)
  - Descrição (textarea)
  - Imagem (URL ou upload)
  - Grupo (select: Homens, Mulheres, Jovens, Crianças, Missões)

**Read:**
- Tabela com todos os eventos
- Paginação
- Sort por data
- Filtro por status (futuro/passado)

**Update:**
- Clica em evento → modal/formulário com dados pré-preenchidos
- Salva alterações

**Delete:**
- Botão de delete com confirmação

#### 3.6.4 Visualização de Participantes
- Para cada evento: quantas pessoas marcaram "Vou ir"
- Nome/email de quem marcou (se quiser capturar isso)

#### 3.6.5 Logs/Auditoria
- Simples: listar últimas ações (criou evento em ..., deletou...)

**UI/Design:**
- Tailwind CSS (clean, responsive)
- Sidebar com menu
- Mobile-friendly (não é priority, mas não quebra em mobile)

**Tech Stack:**
- React 18 + Vite
- Supabase Client
- TanStack React Query (cache)
- React Hook Form (forms)
- Tailwind CSS

---

## 4. Supabase Schema

```sql
-- Existing: events, auth.users

-- New: attendees
CREATE TABLE attendees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  attending BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now(),
  UNIQUE(event_id, user_id)
);

-- RLS para attendees
ALTER TABLE attendees ENABLE ROW LEVEL SECURITY;

CREATE POLICY "attendees_select" ON attendees
  FOR SELECT USING (true);

CREATE POLICY "attendees_insert" ON attendees
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "attendees_update" ON attendees
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "attendees_delete" ON attendees
  FOR DELETE USING (auth.uid() = user_id);

-- Optional: notifications table (para controlar quem já foi notificado)
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  event_id UUID NOT NULL REFERENCES events(id),
  type TEXT (favorite_reminder, attendance_reminder),
  sent_at TIMESTAMP DEFAULT now()
);
```

---

## 5. Fluxo de Dados

### App Mobile:
1. **Login** → Supabase Auth
2. **Carrega Agenda** → Busca `events` do Supabase
3. **Busca Evento** → Filtra array local (sem chamada API extra)
4. **Calendário Visual** → Calcula dias com eventos (local)
5. **Compartilha WA** → Abre Linking.openURL (nenhuma API)
6. **Marca "Vou ir"** → INSERT/UPDATE em `attendees` (Supabase)
7. **Favorita Evento** → Mostra notificação local (nenhuma API)

### Admin Panel:
1. **Login** → Supabase Auth
2. **Dashboard** → SELECT COUNT(*) from events, attendees
3. **CRUD Eventos** → INSERT/UPDATE/DELETE events
4. **Ver Participantes** → SELECT from attendees WHERE event_id = X

---

## 6. Estados de Sucesso

✅ Busca funciona  
✅ Calendário mostra eventos  
✅ WhatsApp abre com mensagem correta  
✅ Contador incrementa quando autenticado  
✅ Notificação local dispara  
✅ Admin cria/edita/deleta eventos  
✅ Admin vê participantes  

---

## 7. Próximas Fases (Future)

- Push notifications agendadas (expo-notifications com backend)
- Histórico de eventos com fotos (galeria)
- Filtro de eventos por grupo
- Notificações recorrentes de pedidos de oração
- Dark mode (removed agora, mas pode voltar)

---

## Fim da Especificação
