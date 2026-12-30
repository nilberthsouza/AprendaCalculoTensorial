# Tensor Academy

**Aprenda Álgebra Tensorial, Cálculo em Várias Variáveis e Geometria Diferencial com exercícios curtos, visuais e interativos** — no estilo de uma plataforma de idiomas, mas para tensores, covetores, métrica, geodésicas e curvatura de Riemann.

Gratuito, sem anúncios, sem assinatura, sem conta, sem servidor. Tudo roda no seu navegador e o progresso fica no seu `localStorage`.

### [▶ Abrir o Tensor Academy](https://nilberthsouza.github.io/AprendaCalculoTensorial/)

<p align="center">
  <a href="https://nilberthsouza.github.io/AprendaCalculoTensorial/"><img src="docs/img/mapa.png" alt="Mapa de aprendizagem do Tensor Academy, com a Trilha 1 de Álgebra Tensorial" width="720"></a>
</p>
<p align="center">
  <img src="docs/img/exercicio.png" alt="Exercício de múltipla escolha sobre a matriz forward, no celular" width="240">
  <img src="docs/img/coordenadas.png" alt="Figura interativa com as bases cartesiana e polar num mesmo ponto" width="240">
  <img src="docs/img/jacobiano.png" alt="Figura interativa do jacobiano: grade polar, célula destacada e determinante" width="240">
</p>

> **Estado:** Milestones 1–7 (conteúdo) — Trilhas 1 a 20 jogáveis (55 lições, 19 visualizações): álgebra tensorial, cálculo e coordenadas, formas diferenciais, métrica, geodésicas, derivada covariante, colchete de Lie, torção, Riemann e Ricci. As visualizações de curvatura do M7 ainda não existem (veja o [Roadmap](#roadmap)). Há também o curso **Espaços Métricos Academy** (`/metricos/`, 10 níveis: bolas, continuidade, conexidade, sequências, completude e compacidade), com tema próprio.

## Objetivos pedagógicos
O aluno não decora definições; aprende a **identificar estruturas, reconhecer padrões, interpretar notações, relacionar fórmulas com geometria, executar operações simples e entender o significado de cada operação**.

- Aprendizagem ativa: explicação curta → visualização → reconhecimento → associação → manipulação → interpretação → revisão.
- Os 10 formatos de exercício: complete a expressão, resposta escrita, associação, padrões, nomeação, ordenação, interpretação geométrica, identificação de erros, cálculo mental, conversão de notação.
- Progressão em 7 níveis (reconhecimento visual → integração), sempre com aritmética de cabeça.
- Repetição espaçada local (Leitner) e domínio por desempenho **consistente em formatos e dias diferentes** — concluir uma lição não é dominar o conteúdo.
- Notação consistente: vetor `\vec{v}`, nova base `\tilde{\vec{e}}`, bases `B = {e₁, e₂}`.

## Tecnologias
Next.js (App Router, exportação estática) · React · TypeScript · KaTeX · SVG · Vitest + Testing Library · GitHub Actions + GitHub Pages. Sem backend, banco, autenticação nem APIs externas; sem CDN (fontes e CSS são empacotados).

## Como executar localmente
Requisitos: Node.js ≥ 20 (testado com 24) e npm.

```bash
npm install
npm run dev        # http://localhost:3000
```

Outros comandos:

```bash
npm test           # testes (Vitest)
npm run lint       # checagem de tipos (tsc --noEmit)
npm run build      # gera o site estático em ./out
npm run test:export # verifica a exportação estática (rode após o build)
npm run verify     # lint + testes + build + verificação da exportação
npx serve out      # servir o build localmente
```

Para testar com o prefixo do GitHub Pages: `NEXT_PUBLIC_BASE_PATH=/AprendaCalculoTensorial npm run build` (em Git Bash no Windows, prefixe com `MSYS_NO_PATHCONV=1`).

## Como contribuir
1. Leia `CLAUDE.md` (regras de código, matemática e notação) e os documentos do harness: `Implementation_plan.md`, `Ui_specs.md`, `Business_rules.md`, `Acceptance_tests.md`.
2. Escolha uma issue do [Project](https://github.com/nilberthsouza/AprendaCalculoTensorial/issues) (labels `curriculum`, `mathematics`, `visualization`…), respeitando o milestone.
3. Implemente com testes; rode `npm run verify`.
4. Atualize `Features.md` e `Log.md` e abra o PR referenciando a issue.
Conteúdo matemático exige rigor: cada resposta deve ser verificada (conta à mão e, quando houver cálculo, teste em `tests/linalg.test.ts`).

## Como funciona a persistência local
Tudo fica em `localStorage`, na chave `tensor-academy:progress`, com **schema versionado** (`SCHEMA_VERSION`). Guardamos: lições concluídas, exercícios respondidos (com caixa/data de revisão), taxa de acerto, sequência de dias, XP (nível é derivado), progresso por unidade, sessão em andamento (para retomar exatamente de onde parou) e configurações de acessibilidade.

- Acesso só por `src/storage` (repositório + store); componentes nunca tocam em `localStorage`.
- Leitura tolerante: dados ausentes, inválidos ou de versões antigas são saneados/migrados, sem erro.
- Em **Ajustes**: exportar/importar backup (JSON) e **apagar todo o progresso** (com confirmação).
- Nada é enviado para fora do navegador.

## Como funciona a hospedagem
O site é exportado como arquivos estáticos (`output: 'export'`, `trailingSlash: true`) e publicado no **GitHub Pages** por GitHub Actions:

- `.github/workflows/ci.yml` — em PRs e branches: tipos, testes, build e verificação da exportação.
- `.github/workflows/deploy.yml` — a cada push em `main`: testes → build com `NEXT_PUBLIC_BASE_PATH=/<nome-do-repositório>` → `upload-pages-artifact` → `deploy-pages`.

Configuração única: em *Settings → Pages*, defina **Source = GitHub Actions** (ou `gh api -X POST repos/<dono>/<repo>/pages -f build_type=workflow`). O `basePath` vem de `NEXT_PUBLIC_BASE_PATH` (vazio localmente). `public/.nojekyll` garante que `_next/` seja servido.

## Como adicionar novas lições
Lições ficam em `src/curriculum/<trilha>/uNN-<slug>.ts`, como dados tipados.

1. Edite (ou crie) a unidade e adicione uma lição:
   ```ts
   lesson('ta-metric-2', 'Título', 'Resumo curta', [
     learn('ta-metric-2-l1', 'Conceito', r`Texto com $\vec{v}$ e **negrito**.`, { math: [r`g_{ij} = \vec e_i\cdot\vec e_j`], visual: { name: 'MetricLength', props: { g: [[1,0],[0,1]], v: [3,4] } } }),
     choice('naming', { id: 'ta-metric-ex12', d: 2, concepts: ['metric-tensor'], prompt: '…', choices: ['A', 'B'], correct: 0, explanation: '…' }),
   ])
   ```
2. Novas unidades: exporte uma `Unit` com o mesmo `id` da entrada em `src/curriculum/planned.ts` e inclua-a na lista passada a `buildLaterTracks` em `src/curriculum/index.ts`.
3. Rode `npm test`: ele valida estrutura, ids, KaTeX e vazamento de TeX. A página de lição é gerada automaticamente (`generateStaticParams`).

## Como adicionar novos exercícios
Use os construtores de `src/curriculum/helpers.ts`:

| Formato | Construtor |
|---|---|
| A complete · D padrões · E nomeação · G geométrica · H erros · J notação | `choice(tipo, { …, choices, correct })` |
| B escrita · I mental | `written('written' \| 'mental', { …, answer })` com `number`, `vector`, `matrix` ou `text` |
| C associação | `match({ …, pairs })` |
| F ordenação | `ordering({ …, items })` na ordem correta |

Cada exercício precisa de `id` único e estável, dificuldade `d` (1–7), `concepts` (com rótulo em `src/curriculum/concepts.ts`), enunciado, explicação e, opcionalmente, `math`, `visual` e `hint`. Todos os cálculos devem ser possíveis de cabeça.

## Como adicionar diagramas
1. Crie um componente SVG em `src/components/visualizations/` (use `Plane`, `Arrow`, `Readout` e `Presets` de `svg.tsx`; a matemática vem de `src/math/linalg.ts`).
2. Registre-o em `registry.tsx`.
3. Use em qualquer passo/exercício: `visual: { name: 'MeuDiagrama', props: { … }, caption: '…' }`.
4. Garanta `aria-label`, leitura numérica em KaTeX e um teste de renderização em `tests/components.test.tsx`.
Imagens estáticas ficam em `public/diagrams/` (fórmulas nunca são imagens).

## Roadmap
Acompanhado em milestones, issues e no Project **Tensor Academy — Development Roadmap** do GitHub.

| # | Milestone | Conteúdo |
|---|---|---|
| 1 | **MVP funcional** | Plataforma completa + Trilha 1 (Álgebra Tensorial) + deploy |
| 2 | Expansão da Álgebra Tensorial | mais lições e visualizações (transformações lineares, produto tensorial, raising/lowering) |
| 3 | Cálculo multivariável e coordenadas | Trilhas 2–6 (revisão, polares, Jacobiano, derivadas como vetores, contravariância) |
| 4 | Formas diferenciais e integração | Trilhas 7–9 |
| 5 | Métricas e geometria | Trilhas 10–12 (métrica, comprimento de arco, gradiente × d) |
| 6 | Geodésicas e derivadas covariantes | Trilhas 13–17 (Christoffel, transporte paralelo, Levi-Civita) |
| 7 | Curvatura e geometria avançada | Trilhas 18–20 (Lie, torção, Riemann, Ricci) |
| 8 | Aprendizagem adaptativa | SRS aprimorada, recomendações, estatísticas |
| 9 | Polimento e consolidação | desempenho, a11y, auditorias matemática/segurança/Pages |

## Licença
Este projeto usa a **[PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0)** (texto integral em [`LICENSE`](LICENSE)).

- ✅ Pode ser **usado gratuitamente**, **copiado**, **modificado** e redistribuído, inclusive em versões derivadas.
- ✅ Pode ser usado para fins **pessoais e educacionais**.
- ❌ A **exploração comercial não é permitida** pela licença.
- ⚠️ Esta **não é uma licença open source aprovada pela OSI** (a restrição de uso comercial a torna “source-available”). Não a confunda com MIT, Apache ou GPL.

Leia o texto da licença para os termos exatos (inclusive organizações sem fins lucrativos e instituições de ensino, que a licença trata como usos permitidos).

- **Group Theory Academy** (`/grupos/`): 10 níveis de teoria de grupos, do conceito de grupo a ações e classificação de abelianos finitos.
- **Quantum Academy** (`/quantica/`): 12 níveis de computação quântica pela álgebra linear — de números complexos e bra-ket a portas, circuitos, Grover, QFT/Shor, teletransporte, matriz densidade e correção de erros.
- **Mecânica Analítica Academy** (`/mecanica/`): introdução + 7 ilhas (fundamentos, cálculo variacional, Lagrange, Hamilton, transformações canônicas, corpos rígidos, pequenas oscilações).
- **Deep Learning Academy** (`/deeplearning/`): 14 níveis da regressão linear aos transformers e LLMs — erro e métricas, redes e backpropagation, otimização, convoluções, RNN/LSTM, aprendizado sem rótulos e por reforço, atenção, transformers e modelos de linguagem.
