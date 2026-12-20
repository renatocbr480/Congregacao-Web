# Congregação — protótipo web

Protótipo com **dados de exemplo** de um sistema de congregação parecido com o
NW Scheduler, feito para o Renato avaliar a navegação e os papéis antes de
qualquer dado real entrar. Nada aqui é enviado para servidor: os dados de
exemplo ficam no `localStorage` do aparelho, com botão para voltar ao exemplo
(aba **Mais → Protótipo**).

## Como navegar

- **Entrar com Google**: usa o Firebase do Renato só para autenticação. Na
  versão real, o e-mail da conta Google liga a pessoa ao cadastro feito pelo
  administrador — sem ID de congregação, sem PIN de congregação e sem PIN
  pessoal.
- **Ver como administrador / publicador**: demonstração imediata.
- Dentro do aplicativo, o seletor **🎭 Ver como…** troca de pessoa para ver o
  que cada papel enxerga: administrador geral, quem administra só uma área
  (ex.: territórios e tarefas) e publicador comum.

## O que o protótipo mostra

- **Início**: minhas designações, meu território, meu relatório e, para quem
  administra, resumo da congregação.
- **Programação**: reunião Vida e Ministério (presidente, oração, partes,
  necessidades locais), discursos públicos locais/visitantes/fora com
  hospitalidade, tarefas (som, vídeo, microfones, indicador), limpeza,
  serviço de campo e testemunho público. Quem tem permissão da área troca a
  pessoa designada ali mesmo.
- **Territórios**: mapa com os limites desenhados (polígonos sobre ruas de
  exemplo), situação de cada território, entregar/devolver, registrar
  trabalhado, histórico e endereços que não devem ser visitados.
- **Relatórios**: enviar o próprio relatório, visão do secretário com
  faltantes, estudos, horas e fechamento do mês; assistência às reuniões com
  registro e médias.
- **Mais**: cadastro de publicadores (nome, e-mail Google, grupo de campo,
  privilégios/designações permitidas e áreas que pode administrar) e grupos
  de campo.

## Versão real (próximas etapas)

1. Publicar este protótipo para o Renato testar no celular.
2. Ligar os dados de verdade no Firebase/Firestore, com regras por papel:
   publicador comum só vê a parte dele; cada área administrativa só enxerga a
   sua área. Dados sensíveis (relatórios, contatos) nunca ficam públicos.
3. **Importação do NW Scheduler**: a versão real importará os arquivos
   **CSV** exportados do NWS (publicadores, grupos, relatórios, programações)
   e os territórios desenhados em **KML**, para não redigitar a congregação.
4. Só colocar dados reais depois do aval dos anciãos.

## Arquivos

`index.html`, `app.js`, `logic.js`, `sw.js`, `manifest.webmanifest`,
`icon.svg` — aplicativo web instalável, pt-BR, celular e computador.
Testes da lógica: `node tests/logic.test.js`.
