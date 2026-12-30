// Verifica a exportação estática em ./out (rodar depois de `npm run build`).
// Uso: node scripts/check-export.mjs   (usa NEXT_PUBLIC_BASE_PATH para checar prefixos)
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const out = 'out';
const base = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const errors = [];
const must = (cond, msg) => { if (!cond) errors.push(msg); };

must(existsSync(out), 'pasta out/ não existe: rode npm run build');
if (existsSync(out)) {
  for (const f of ['index.html', 'metricos/index.html', 'grupos/index.html', 'quantica/index.html', 'mecanica/index.html', 'deeplearning/index.html', 'calculo/index.html', 'review/index.html', 'progress/index.html', 'settings/index.html', '.nojekyll', '404.html']) must(existsSync(join(out, f)), `faltando out/${f}`);

  const lessonDir = join(out, 'lesson');
  const lessons = existsSync(lessonDir) ? readdirSync(lessonDir).filter((d) => existsSync(join(lessonDir, d, 'index.html'))) : [];
  must(lessons.length >= 67, `esperadas ≥ 67 páginas de lição, encontradas ${lessons.length}`);
  for (const id of ['em-bolas-1', 'em-caminhos-1', 'gr-definicao-1', 'gr-produto-1', 'ma-intro-1', 'ma-oscilacoes-3', 'dl-mapa-1', 'dl-llm-1']) must(lessons.includes(id), `faltando a lição do curso Espaços Métricos: ${id}`);

  const html = existsSync(join(out, 'index.html')) ? readFileSync(join(out, 'index.html'), 'utf8') : '';
  must(html.includes('Tensor Academy'), 'index.html sem o título do projeto');
  must(html.includes('Espaços Métricos Academy'), 'index.html sem a marca Espaços Métricos Academy ao lado da Tensor Academy');
  const metricHtml = existsSync(join(out, 'metricos/index.html')) ? readFileSync(join(out, 'metricos/index.html'), 'utf8') : '';
  must(metricHtml.includes('Bolas e Esferas'), 'metricos/index.html sem o primeiro nível do curso');
  if (base) must(html.includes(`${base}/_next/`), `index.html não usa o prefixo ${base}/_next/ nos assets`);
  must(!/<script[^>]+src="https?:\/\//.test(html), 'index.html carrega script externo');
  must(!/<link[^>]+href="https?:\/\//.test(html), 'index.html carrega CSS/recurso externo');

  const walk = (d) => readdirSync(d).flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? walk(p) : [p]; });
  const files = walk(out);
  must(files.some((f) => /KaTeX_Main-Regular.*\.woff2$/.test(f)), 'fontes KaTeX não foram exportadas');
  const css = files.filter((f) => f.endsWith('.css')).map((f) => readFileSync(f, 'utf8')).join('\n');
  must(!/url\(https?:\/\//.test(css), 'CSS referencia recursos externos');
  console.log(`out/: ${files.length} arquivos, ${lessons.length} lições`);
}

if (errors.length) { console.error('FALHOU:\n- ' + errors.join('\n- ')); process.exit(1); }
console.log('Exportação estática OK');
