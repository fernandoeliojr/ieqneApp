# Home, Minha Agenda e Lembretes — Design

**Data:** 2026-12-01  
**Projeto:** IEQ NE - Sede 43/2 (`church-app`)  
**Status:** Aguardando aprovação

## Intenção

A Home deve funcionar como um resumo rápido da vida da igreja: os cinco grupos ficam visíveis no topo, os eventos favoritados aparecem em **Minha Agenda** e os eventos da semana aparecem em **Próximos eventos**. O usuário deve conseguir chegar ao detalhe de um evento com poucos toques e receber um lembrete no horário do evento.

## Objetivos

- Manter os cinco círculos de grupos em uma única linha.
- Mostrar eventos favoritados em **Minha Agenda**.
- Permitir expandir e recolher **Minha Agenda** e **Próximos eventos**.
- Mostrar os eventos da semana em uma grade de dois banners por linha.
- Abrir a Agenda a partir de um banner, destacando o evento selecionado.
- Permitir favoritar/desfavoritar eventos na Agenda.
- Solicitar permissão para notificações e agendar um lembrete local no horário do evento.
- Usar uma única fonte de estado em memória para Home e Agenda, sem banco remoto no MVP.

## Fora do escopo deste MVP

- Sincronização de favoritos entre aparelhos.
- Login, perfis de usuário ou banco remoto.
- Criação/edição de eventos pelo aplicativo.
- Cancelamento de notificações por uma central de configurações.
- Upload real de banners pela igreja.
- Garantia de entrega exata em aparelhos que economizam bateria agressivamente; o sistema operacional pode atrasar notificações.

## Experiência proposta

### Home

```text
IEQ NE - SEDE 43/2

[Homens] [Crianças] [Jovens] [Mulheres] [Missões]

Minha Agenda                                  ˅
  ♥ Culto de Celebração
    03/12/2026 · 19:00

Próximos eventos                              ˅
┌──────────────┐  ┌──────────────┐
│    banner    │  │    banner    │
│ evento       │  │ evento       │
└──────────────┘  └──────────────┘
┌──────────────┐  ┌──────────────┐
│    banner    │  │    banner    │
│ evento       │  │ evento       │
└──────────────┘  └──────────────┘
```

- As duas seções começam expandidas.
- A seta à direita alterna entre expandida e recolhida.
- **Minha Agenda** exibe estado vazio orientativo quando nenhum evento estiver favoritado.
- **Próximos eventos** usa dois cards por linha, respeitando a largura do aparelho.
- Tocar no card chama a rota da Agenda com o identificador do evento.

### Agenda

- A lista permanece ordenada por data e horário.
- O coração alterna o favorito e atualiza a Home imediatamente.
- O evento selecionado vindo da Home recebe destaque visual e é levado para a área visível da lista quando possível.
- O banner superior continua mostrando os eventos da semana.

## Arquitetura

### Modelo compartilhado

Criar um modelo único para os eventos, com os campos mínimos:

```ts
type ChurchEvent = {
  id: string;
  title: string;
  date: string;       // ISO local: YYYY-MM-DD
  time: string;       // HH:mm
  description: string;
  imageUri: string;
  location: string;
};
```

Criar um `EventsProvider` fora de `src/app` (por exemplo, em `src/context/EventsContext.tsx`). Ele será responsável por:

- expor `events`, `favoriteEventIds`, `toggleFavorite(eventId)` e `getEvent(eventId)`;
- compartilhar o mesmo estado entre Home e Agenda;
- manter a lista de eventos ordenada por data/horário;
- não persistir favoritos após o encerramento do app neste primeiro MVP.

O provider será montado no layout raiz para que todas as rotas tenham acesso ao mesmo estado.

### Navegação

A Home navegará para a rota da Agenda com um parâmetro de busca, por exemplo `/(tabs)/agenda?eventId=culto-celebracao`. A Agenda lerá o parâmetro usando `useLocalSearchParams` e destacará o evento correspondente.

Não será criada uma rota duplicada para cada evento: o catálogo compartilhado continua sendo a fonte de verdade.

### Notificações

Adicionar `expo-notifications` com versões compatíveis com o SDK 58 usando `npx expo install`.

Ao favoritar um evento futuro:

1. Solicitar permissão de notificações se ainda não houver uma decisão.
2. Criar/configurar o canal Android de lembretes.
3. Agendar uma notificação local para a combinação de `date` e `time` do evento.
4. Guardar em memória o identificador da notificação por evento.

Ao desfavoritar:

- cancelar a notificação agendada para aquele evento, quando houver um identificador conhecido;
- remover o evento da lista de favoritos.

Eventos cuja data/horário já passou não devem criar uma notificação. O app deve manter o favorito, mas não agendar um lembrete retroativo.

A mensagem será direta, por exemplo: `Lembrete: Culto de Celebração começa às 19:00`.

## Direção visual

- Manter a identidade atual com azul-violeta `#5C6BC0`, fundo claro `#F3F4F6` e cards brancos.
- Manter os círculos dos grupos com 60 px para caberem na mesma linha.
- Usar títulos de seção em peso semibold e setas discretas para não competir com os banners.
- Usar o vermelho apenas para coração favoritado e estados de lembrete, preservando o azul como ação principal.
- Reservar espaço inferior para a tab bar flutuante durante a rolagem.

## Dados de demonstração

Enquanto não houver backend, os eventos continuarão definidos em um módulo compartilhado com dados de demonstração. As datas devem ser ISO e convertidas apenas na apresentação, evitando ordenar strings formatadas como `DD/MM/YYYY`.

As URLs externas de placeholder existentes podem permanecer temporariamente, mas a estrutura deve aceitar arquivos PNG/JPG locais quando a igreja fornecer os banners definitivos.

## Abordagens consideradas

### Estado compartilhado em memória + notificações locais — escolhido

É a menor mudança que resolve Home, Agenda e lembretes no protótipo atual. Evita login e backend, permite testar imediatamente no Moto G e deixa a interface pronta para uma futura persistência.

### Estado compartilhado + AsyncStorage

Preservaria favoritos depois de fechar o app, mas adicionaria uma dependência e regras de hidratação que não são necessárias para validar o fluxo visual agora.

### Supabase/servidor remoto

Seria apropriado para uma versão multiusuário, mas exige autenticação, esquema de banco e regras de segurança antes de validar a experiência básica.

## Critérios de aceitação

- Home mostra as duas seções com setas funcionais.
- Favoritar um evento na Agenda faz o evento aparecer em Minha Agenda sem reiniciar a tela.
- Desfavoritar remove o evento de Minha Agenda e cancela o lembrete conhecido.
- Nenhum favorito mostra uma mensagem orientativa em Minha Agenda.
- Próximos eventos mostra cards em duas colunas e não ultrapassa a largura do aparelho.
- Tocar em um banner abre Agenda e destaca o mesmo evento.
- Um evento futuro favoritado agenda uma notificação local após a permissão.
- Um evento passado não agenda notificação retroativa.
- `npx tsc --noEmit` e `npx expo lint` passam antes da validação no celular.
- O bundle abre no Expo Go do Moto G sem erro de módulo.

## Decisões restantes do builder

- Escolher `LayoutAnimation` ou uma animação simples de altura/opacidade para a expansão, desde que a seta e o conteúdo permaneçam acessíveis.
- Definir o espaçamento exato dos cards com base na largura real do aparelho.
- Usar `FlatList`/`SectionList` se a lista crescer, mantendo o mesmo contrato visual.
