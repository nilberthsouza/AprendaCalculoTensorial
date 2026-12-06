# CLAUDE.md — Instruções permanentes para agentes de desenvolvimento

Projeto: **Tensor Academy** — plataforma gratuita, estática e sem servidor para aprender Álgebra Tensorial e Geometria Diferencial por exercícios curtos e interativos. Licença PolyForm Noncommercial 1.0.0 (sem exploração comercial).

## Regra fundamental (processo)
1. **Antes** de implementar uma funcionalidade, leia `Implementation_plan.md`, `Ui_specs.md`, `Business_rules.md` e `Acceptance_tests.md`.
2. **Antes** de dar a funcionalidade como concluída, execute os testes correspondentes (`npm test`; e `npm run build && npm run test:export` quando tocar rotas/assets/config).
3. **Não** implemente a próxima funcionalidade enquanto os testes da atual não passarem.
4. **Ao finalizar cada entrega**, atualize `Features.md` e `Log.md`. Se mudou regra, atualize `Business_rules.md`; se mudou UI, `Ui_specs.md`; se mudou critério, `Acceptance_tests.md`.
5. Não marque issues como concluídas sem validação. Não simule funcionalidades inexistentes. Não avance milestones automaticamente.

## Restrições do projeto (inegociáveis)
Next.js + TypeScript + React, `output: 'export'`, GitHub Pages via GitHub Actions. **Sem** backend, banco, autenticação, APIs externas, serviços pagos/proprietários, anúncios, assinaturas, vidas limitadas ou bloqueio por tempo. Tudo roda no navegador; persistência só em `localStorage`.

## Arquitetura
Ver `Implementation_plan.md`. Resumo das camadas: `types` ← `math` ← `engine` ← `storage`/`hooks` ← `components` ← `app`. Conteúdo (`src/curriculum`) é **dado declarativo** independente da UI. Visualizações importam `math`, nunca `engine`. Componentes **nunca** acessam `localStorage` diretamente (use `useProgress()`/`progressStore`).

## Padrões de código
- TypeScript estrito; sem `any` (exceção documentada: `VISUALIZATIONS` em `registry.tsx`). Funções do motor e reducers são **puras**.
- Componentes de servidor por padrão; `'use client'` só onde há estado/efeitos/eventos.
- Nada de dependências de runtime novas sem necessidade clara; nada que acesse a rede.
- Dados do usuário só no schema versionado; ao mudar o schema, incremente `SCHEMA_VERSION`, adicione migração em `storage/migrations` e teste.
- Comentários explicam o *porquê*; textos de UI e conteúdo em português do Brasil.

## Convenções de nomenclatura
- Arquivos de componentes `PascalCase.tsx`; módulos `kebab-case.ts`; testes `tests/<area>.test.ts(x)`.
- Ids de conteúdo (estáveis, nunca reutilizar): unidade `ta-<slug>`; lição `<unidade>-<n>`; exercício `<unidade-curta>-ex<n>`; passo de explicação `<unidade-curta>-<n>-l<k>`. **Mudar um id apaga o histórico do aluno naquele item.**
- Conceitos (`Exercise.concepts`): kebab-case, com rótulo em `curriculum/concepts.ts` (teste exige).
- Commits: mensagens curtas no imperativo, uma entrega por commit; referencie a issue (`Closes #n`).

## Como adicionar conteúdo
Use `lesson`, `learn`, `choice`, `written`, `match`, `ordering` de `src/curriculum/helpers.ts`. Para TeX use `String.raw` (`r`...``). `$…$` inline, `$$…$$` display, `**negrito**`. Em exercícios `complete`, alternativas sem `$` viram fórmula. `npm test` valida estrutura, renderização KaTeX e vazamento de TeX.

## Regras matemáticas
- Conteúdo **rigorosamente correto**; não inventar definições, propriedades ou relações. Antes de cada unidade defina: pré-requisitos, objetivos, definições, fórmulas, interpretações geométricas, erros comuns; depois exercícios graduais e **verifique cada resposta** (conta à mão + teste em `tests/linalg.test.ts` quando houver cálculo).
- Distinga sempre: vetor × covetor; gradiente × diferencial; derivada direcional × diferencial; métrica × produto interno; transformação de componentes × de base; derivada parcial × covariante; curvatura extrínseca × intrínseca.
- Declare a convenção quando houver mais de uma.
- Exercícios resolvem-se **de cabeça** (inteiros pequenos, frações simples). Dificuldade conceitual, não aritmética.
- Não apresente a matriz de troca de base e sua inversa como conceitos independentes: sempre explique `F` e `F⁻¹`.
- Progressão por conceito: reconhecimento visual → estrutura → definição → interpretação geométrica → manipulação → aplicação → integração. Nunca introduza operações complexas antes da interpretação.
- Todos os 10 formatos (A–J) devem aparecer ao longo das lições; não concentrar em uma unidade.

## Regras de notação (não substituir por outra)
| Objeto | TeX |
|---|---|
| Vetor | `\vec{v}` (letra minúscula com seta horizontal esq→dir) |
| Nova base (vetor) | `\tilde{\vec{e}}` (til sobre a seta) |
| Base | `B = \{\vec{e}_1, \vec{e}_2\}` |
| Nova base (conjunto) | `\tilde{B} = \{\tilde{\vec{e}}_1, \tilde{\vec{e}}_2\}` |
| Forward / backward | `F` (colunas = nova base na antiga) / `F^{-1}` |
| Componentes | `v^i` (contravariante, em cima) · `\alpha_i` (covariante, embaixo) |
| Transformações | `\tilde{\vec e}_j = F^i{}_j\vec e_i` · `\tilde v^i = (F^{-1})^i{}_j v^j` · `v^i = F^i{}_j\tilde v^j` · `\tilde\alpha_j = F^i{}_j\alpha_i` · `\tilde g = F^TgF` · `\tilde L = F^{-1}LF` |
Sempre que um conceito novo surgir, mostre notação de índices e, quando pertinente, somatório explícito e a expansão em 2D. Fórmulas **sempre em KaTeX**, nunca imagens. Não usar `\mathbf{v}` para vetores. A letra `B` designa bases (a matriz backward é `F^{-1}`).

## Testes obrigatórios
Vitest + Testing Library em `tests/`. Obrigatório cobrir: motor de exercícios, validação de respostas, cálculos matemáticos (independentes da UI), transformações matriciais, renderização de expressões, progressão, XP, persistência, recuperação de progresso, repetição espaçada, navegação, exportação estática (`scripts/check-export.mjs`) e deploy (workflow + verificação da URL). Interface “funcionando visualmente” **não** basta. Bug encontrado → teste que o reproduz antes da correção.

Comandos: `npm test` · `npm run lint` (tsc) · `npm run build` · `npm run test:export` · `npm run verify` (tudo).

## Atualização da documentação
- `Features.md`: mover itens Planned → In Progress → Implemented → Validated (só com testes passando).
- `Log.md`: decisões, problemas, correções e mudanças de arquitetura, com data.
- `README.md`: se mudar execução, deploy, persistência ou como contribuir.
- GitHub: issues referenciam milestone, labels e Project; fechar somente após validação.

## Segurança e privacidade
Nenhum dado sai do navegador. Sem rastreadores, sem fontes/CDNs externos. Conteúdo vindo do usuário (importação de backup) é sempre sanitizado por `migrate()`. KaTeX roda com `trust: false`.
