# Business_rules.md — Regras de negócio e pedagogia

Fonte única das regras implementadas em `src/engine/**` e `src/storage/**`. Qualquer mudança aqui exige mudança nos testes correspondentes (`tests/progression.test.ts`, `tests/storage.test.ts`) e uma entrada no `Log.md`.

## 1. Estrutura do currículo
- **Trilha → Unidade → Lição → Passos.** Um passo é `learn` (explicação curta + visual) ou `exercise`.
- **Explicações diluídas:** cartões `learn` não ficam todos no início. O 1º abre a lição e os demais são intercalados entre os exercícios (`spreadExplanations` em `helpers.ts`, aplicado por `lesson()`); no máximo 3 cartões seguidos. Lições onde a teoria precisa vir antes de um exercício específico passam `order` explícito a `lesson()`.
- A **ordem oficial** (20 trilhas, ver `src/curriculum/planned.ts` e `src/curriculum/tensor-algebra/`) não pode ser alterada, reordenada nem ter tópicos eliminados ou antecipados. Teste: `tests/curriculum.test.ts`.
- Unidades sem lições são **planejadas**: aparecem no mapa (“Em breve — Milestone N”), nunca são jogáveis e nunca são marcadas como concluídas. (Desde o M7 todas as unidades do currículo têm conteúdo; o mecanismo continua coberto por teste.)
- Todo conteúdo é declarativo e validado (`validateCurriculum`): ids únicos, enunciado e explicação não vazios, ≥ 1 conceito, resposta correta existente nas alternativas etc.

## 2. Exercícios
Os 10 formatos (A–J) são obrigatórios e distribuídos ao longo das lições (cada unidade da Trilha 1 usa ≥ 5 formatos; a trilha usa os 10).

| Tipo | id | Resposta |
|---|---|---|
| A Complete a expressão | `complete` | escolha única; alternativas sem `$` são tratadas como fórmula |
| B Resposta escrita | `written` | número, vetor, matriz ou texto |
| C Associação | `match` | todos os pares; toque esquerda → direita |
| D Padrões | `pattern` | escolha única |
| E Nomeação | `naming` | escolha única |
| F Ordenação | `ordering` | sequência completa |
| G Interpretação geométrica | `geometric` | escolha única, com visualização |
| H Identificação de erros | `error` | escolha única (qual afirmação está errada) |
| I Cálculo mental | `mental` | como B, números pequenos |
| J Conversão de notação | `notation` | escolha única |

**Aritmética:** exercícios resolvem-se de cabeça (inteiros pequenos e frações simples). A dificuldade é conceitual.

**Níveis de dificuldade (1–7):** reconhecimento visual → estrutura → definição → interpretação geométrica → manipulação → aplicação → integração.

### Avaliação de respostas escritas (`parse.ts`, `evaluate.ts`)
- Números: `3`, `-2`, `0.5`, `0,5`, `1/2`. Vetores: `(2, 3)`, `[2,3]`, `2 3`, `2;3`. Matrizes: linhas separadas por `;` ou quebra de linha, ou `[[a,b],[c,d]]`.
- Comparação numérica com tolerância relativa 1e-6.
- Resposta com **formato inválido não conta como tentativa**: o aluno é avisado e pode corrigir.

## 3. Feedback
- **Erro:** informar que está incorreto, mostrar a resposta correta, explicar brevemente e **recolocar o exercício no fim da fila** da lição (nova oportunidade). A alternativa correta só é revelada depois do envio.
- **Acerto:** confirmar, explicar, avançar.
- Dica é opcional e não penaliza.

## 4. Sessão de lição (retomada)
- Ao iniciar, a fila contém todos os passos na ordem. A cada submissão: acerto remove o passo; erro o move ao fim.
- A sessão é persistida a cada resposta. Fechar o navegador e voltar retoma **exatamente do próximo passo** (a resposta já registrada não é repetida).
- A lição termina quando a fila esvazia. Refazer uma lição concluída inicia uma nova sessão (prática livre).
- Sair da lição não perde nada.

## 5. XP e nível
- Acerto de primeira: **10 XP**. Acerto após erro na mesma lição: **5 XP**. Acerto em revisão: **8 XP**. Erro: 0.
- Bônus de conclusão de lição: **20 XP**, **+10** se 100% de acertos de primeira.
- Nível n é atingido com `40·(n−1)²` XP.
- Não há vidas, limites de tentativas, bloqueio por tempo, anúncios ou compras.

## 6. Sequência de estudos
- Datas locais `YYYY-MM-DD`. Estudar no mesmo dia mantém; dia seguinte soma 1; lacuna ≥ 2 dias reinicia em 1. `liveStreak` exibe 0 se passou mais de 1 dia.
- Qualquer resposta registrada conta como dia de estudo.

## 7. Desbloqueio e estados
Estados de unidade: **Bloqueada, Disponível, Em andamento, Concluída, Dominada**.
- A primeira unidade com conteúdo está disponível. As demais liberam quando a **unidade anterior (ordem oficial) está concluída**. Dentro da unidade, as lições são sequenciais.
- **Concluída** = todas as lições concluídas (a partir do Milestone 2, cada unidade da Trilha 1 tem 2 lições, a 2ª só libera após a 1ª).
- **Dominada** = concluída **e** todos os conceitos da unidade dominados.
- O mapa completo (incluindo trilhas futuras) é sempre visível; bloqueadas ficam visíveis mas não jogáveis.
- **Concluir uma lição não é dominar o conteúdo.**

## 8. Domínio de conceito
Um conceito está dominado quando:
1. houve acertos em pelo menos `min(3, nº de formatos disponíveis para o conceito)` formatos diferentes;
2. ≥ 80% de acerto nas últimas (até 8) respostas, com ≥ 4 respostas;
3. houve acertos em **≥ 2 dias diferentes** (uma única sessão nunca basta).
Erros recentes retiram o domínio.

## 9. Repetição espaçada (Leitner local)
- Cada exercício respondido tem `box` (0–5) e `dueAt`. Intervalos por caixa: 0, 1, 3, 7, 14, 30 dias.
- Acerto: `box+1` (máx. 5). Erro: `box=0` e devido imediatamente.
- A Revisão lista exercícios devidos, ordenados por prioridade (errado recentemente > caixa baixa > menor taxa de acerto > mais atrasado) e monta sessões de até 8.
- Exercícios removidos do currículo são ignorados. “Conceitos com mais dificuldade” = conceitos com ≥ 2 respostas e < 80% de acerto recente.

## 10. Persistência
- Chave `tensor-academy:progress` (localStorage), **schema versionado** (`SCHEMA_VERSION = 2`).
- Salvo: lições concluídas, exercícios respondidos, taxa de acerto, sequência, XP (e nível derivado), progresso por unidade (derivado), exercícios a rever, sessão em andamento, configurações de som e acessibilidade, XP diário.
- Acesso **somente** via `ProgressRepository` / `progressStore`. Componentes não tocam em `localStorage`.
- Leitura tolerante: ausente, JSON quebrado, tipos errados, campos inválidos → descartados campo a campo; versão antiga → migrada; versão futura → leitura do que for compatível. Nunca lança erro.
- Falha de gravação (cota/modo privado) → fallback em memória.
- **Apagar progresso** (Ajustes) exige confirmação. Backup/restauração em JSON disponível.
- Sem autenticação, backend, banco de dados ou APIs externas.

## 11. Regras matemáticas e de notação
Ver `CLAUDE.md` (seção “Regras matemáticas e de notação”). Resumo: vetor `\vec{v}`; nova base `\tilde{\vec{e}}`; bases `B = \{\vec{e}_1,\vec{e}_2\}`; forward `F` (colunas = nova base na antiga), backward `F^{-1}`; componentes de vetor `\tilde v = F^{-1}v`; de covetor `\tilde\alpha = F^T\alpha`; métrica `\tilde g = F^T g F`.

## Cursos
- Cada trilha pertence a um curso (`Track.course`, padrão `tensor`). O desbloqueio em cadeia vale só dentro do curso: o primeiro nível de cada curso está sempre liberado e nenhum exige o outro.
- XP, nível, sequência, revisão e domínio são compartilhados entre cursos (mesmo schema, sem migração).
- Ids do curso Espaços Métricos: unidade `em-<slug>`, lição `<unidade>-<n>`, exercício `<unidade>-ex<n>`.

- Cursos: `CourseId = 'tensor' | 'metric' | 'group' | 'quantum' | 'mechanics'`. Cada curso encadeia o desbloqueio apenas internamente; a 1ª unidade de cada curso é sempre liberada. Convenção de permutações em Group Theory: (στ)(x)=σ(τ(x)).

- Exercícios de montar: `ordering.distractors` não podem repetir nem igualar itens; `written.grid.tokens` devem conter todas as entradas da matriz-resposta (multiconjunto) e só números. A ordem exata dos itens é a resposta; por isso fórmulas com fatores que comutam devem ter os fatores agrupados numa só peça.
- Mecânica Analítica: convenções declaradas no curso — $L=T-V$; $p_j=\partial L/\partial\dot q_j$; $H=\sum p_j\dot q_j-L$; parêntese de Poisson $\{f,g\}=\sum(\partial_{q}f\,\partial_{p}g-\partial_{p}f\,\partial_{q}g)$ (logo $\{q,p\}=1$); $I_{ij}=\sum m(r^2\delta_{ij}-x_ix_j)$; $\theta$ do pêndulo medido da vertical para baixo; $g=10$ m/s² nas contas de cabeça. Ids: unidades `ma-*`, lições `ma-<unidade>-<n>`, exercícios `ma-<unidade>-ex<n>`, cartões `ma-<unidade>-<n>-l<k>`.

## Montagem de igualdades e repetição no curso
- Em `ordering` com exatamente uma peça `$=$`, trocar os dois lados de lugar também é correto (a ordem dentro de cada lado continua valendo).
- Mecânica Analítica: ideias-chave reaparecem 2 e 6 lições depois (ou na última lição), em formato próprio.
- Cartão de explicação da Mecânica: corpo com menos de 260 caracteres e um `key`; nenhuma notação é cobrada antes de apresentada.

## Cadência e retomadas (2026-12-23)
- Dentro de uma lição, exercícios vão do leve ao pesado: reconhecer/escolher/associar/montar antes de resposta digitada; nunca 3 respostas digitadas (número, vetor, matriz) seguidas e nenhuma lição abre com 2+ contas digitadas de nível ≥ 3. “Montar a matriz” por arraste não conta como digitada.
- Cada conceito é retomado em lições posteriores (+2, +5, +10, +20; cursos com < 30 lições: +1, +3, +6), no máximo 6 retomadas por lição, só com formatos sem conta digitada e nível ≤ 5. Uma retomada é cópia de exercício existente (mesma resposta certa) e nunca abre a lição.
- Contas exatas devem caber de cabeça, no rascunho ou na calculadora do rascunho (`+ − × ÷ ^ ( ) √ π`).

## Cálculo mental (2026-12-30)
- Fora do progresso dos cursos: não dá XP, não entra na revisão espaçada; só recordes locais (`tensor-academy:mental`, schema 1).
- Rodada = 60 s. Pontos por acerto: `10·nível`, mais `5·nível` se respondeu em até `4 + 2·nível` s; erro e “Pular” valem 0. Nível: 3 acertos seguidos sobem, 2 erros seguidos descem (1–5).
- Divisão: níveis 1–4 só dão decimal exato **não inteiro** (divisores 2ᵃ5ᵇ); nível 5 pede 2 casas (tolerância 0,005). Raiz e log aproximados declaram o erro aceito no enunciado.
- KenKen: toda grade gerada tem exatamente uma solução (`countSolutions = 1`); gaiola de 1 célula é dada; “−” e “÷” só com 2 células.
- Soroban: haste = 5·céu + terra (0–9), haste mais à esquerda mais significativa.

- Deep Learning Academy: `CourseId` inclui `'deeplearning'`; desbloqueio encadeado só dentro do curso. Convenções: vetores coluna; $W$ (saída × entrada); $\hat y=wx+b$, resíduo $e=\hat y-y$; MSE com média $1/n$; “convolução” = correlação cruzada; variância populacional; softmax por linha; em atenção as linhas de $Q,K,V$ são tokens; perda e perplexidade com logaritmo natural. Ids: unidades `dl-*`, lições `dl-<unidade>-<n>`, exercícios `dl-<unidade>-ex<n>` (retomadas extras de montagem: ex101+), cartões `dl-<unidade>-<n>-l<k>`. Objetivos das unidades em texto puro (sem `$`). Todo exercício numérico escrito é recalculado em `tests/deeplearning.test.tsx`.
