// Laboratorio: fragmentos de código por tecnología + terminal interactiva
(() => {
  const $ = s => document.querySelector(s);
  const tabsEl = $('.lab-tabs'); if (!tabsEl) return;
  const codeEl = $('#code'), out = $('#term-out'), form = $('#term-form'), input = $('#term-in');
  const isEN = () => document.documentElement.lang === 'en';

  const KW = {
    ts: 'import|from|export|default|function|const|let|return|await|async|if|else|new|type|interface',
    js: 'import|from|export|const|let|return|await|async|if|else|new|try|catch|throw',
    java: 'public|private|class|return|new|final|void|import|package|extends|implements',
    py: 'from|import|def|return|as|with|for|in|if|else|True|False|None',
    sql: 'SELECT|FROM|WHERE|ORDER|BY|LIMIT|AS|AND|CREATE|INDEX|ON|USING|JOIN|GROUP|PROCEDURE|BEGIN|END|INSERT|INTO|VALUES|UPDATE|SET|TRANSACTION|COMMIT|INTERVAL|DAY|DESC|INT|DECIMAL',
    yaml: 'true|false',
    sh: 'sudo|nmap|grep|echo|cat|for|do|done',
    cs: 'public|private|class|return|new|void|var|if|else|while|using|static|int|decimal|string'
  };
  const COMMENT = { py: '#', yaml: '#', sh: '#', sql: '--' };

  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const hl = (line, lang) => {
    const c = COMMENT[lang] || '//';
    const cIdx = line.indexOf(c);
    let code = line, comment = '';
    if (cIdx >= 0 && !/["'`]/.test(line.slice(0, cIdx).replace(/(["'`]).*?\1/g, ''))) { code = line.slice(0, cIdx); comment = line.slice(cIdx); }
    const re = new RegExp(`("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|\`[^\`]*\`)|(&lt;\\/?)([A-Z][\\w.]*)|@(\\w+)|\\b(\\d+(?:\\.\\d+)?)\\b|\\b(${KW[lang] || ''})\\b|\\b([A-Za-z_]\\w*)(?=\\()|^(\\s*[\\w-]+)(?=:)`, 'g');
    let html = esc(code).replace(re, (m, str, lt, tag, ann, num, kw, fn, key) => {
      if (str) return `<span class="s">${str}</span>`;
      if (tag) return `${lt}<span class="t">${tag}</span>`;
      if (ann) return `<span class="t">@${ann}</span>`;
      if (num) return `<span class="n">${num}</span>`;
      if (kw) return `<span class="k">${kw}</span>`;
      if (fn) return `<span class="f">${fn}</span>`;
      if (key) return `<span class="f">${key}</span>`;
      return m;
    });
    if (comment) html += `<span class="c">${esc(comment)}</span>`;
    return html || ' ';
  };

  const SNIPS = [
    { id: 'react', label: 'React', icon: 'logos:react', file: 'CallsPanel.tsx', tag: 'Waiify AI', lang: 'ts',
      code: [
        "import { useQuery } from '@tanstack/react-query'",
        "import { api } from '@/lib/api'",
        "",
        "// Llamadas en vivo de los agentes de voz",
        "export default function CallsPanel() {",
        "  const { data: calls = [] } = useQuery({",
        "    queryKey: ['calls', 'live'],",
        "    queryFn: () => api.get('/calls?status=live'),",
        "    refetchInterval: 3000,",
        "  })",
        "  return <CallList items={calls} onSelect={openTranscript} />",
        "}"],
      run: '$ npm run dev', result: ['VITE v5  ready in 412 ms', '➜  Local: http://localhost:5173/', '✓ 3 llamadas en vivo · panel actualizado'] },
    { id: 'node', label: 'Node.js', icon: 'logos:nodejs-icon', file: 'agents.routes.ts', tag: 'Express · Prisma', lang: 'ts',
      code: [
        "import { Router } from 'express'",
        "import { prisma } from '../db'",
        "",
        "const router = Router()",
        "",
        "// Crea un agente de IA para la empresa del usuario",
        "router.post('/agents', auth, async (req, res) => {",
        "  const agent = await prisma.agent.create({",
        "    data: { ...req.body, companyId: req.user.companyId },",
        "  })",
        "  await queue.add('train-agent', { agentId: agent.id })",
        "  res.status(201).json(agent)",
        "})"],
      run: '$ curl -X POST /api/agents', result: ['HTTP/1.1 201 Created', '{ "id": "ag_7f3", "name": "Waii Cobranza", "status": "training" }', '✓ job train-agent encolado en Redis (Bull)'] },
    { id: 'java', label: 'Java', icon: 'logos:java', file: 'TopicoController.java', tag: 'Spring Boot · ForoHub', lang: 'java',
      code: [
        "@RestController",
        "@RequestMapping(\"/topicos\")",
        "public class TopicoController {",
        "",
        "  private final TopicoService service;",
        "",
        "  @PostMapping",
        "  public ResponseEntity<TopicoDTO> crear(@Valid @RequestBody NuevoTopico dto) {",
        "    var topico = service.registrar(dto);",
        "    return ResponseEntity.status(201).body(new TopicoDTO(topico));",
        "  }",
        "}"],
      run: '$ ./mvnw spring-boot:run', result: ['Tomcat started on port 8080 (http)', 'Started ForoHubApplication in 3.41 seconds', '✓ POST /topicos → 201 Created'] },
    { id: 'python', label: 'Python', icon: 'logos:python', file: 'streaming.py', tag: 'PySpark · Kafka', lang: 'py',
      code: [
        "from pyspark.sql import SparkSession, functions as F",
        "",
        "spark = SparkSession.builder.appName('ventas-rt').getOrCreate()",
        "",
        "# Lee eventos en tiempo real desde Kafka",
        "eventos = (spark.readStream.format('kafka')",
        "  .option('subscribe', 'ventas').load())",
        "",
        "resumen = eventos.groupBy(F.window('timestamp', '1 minute')).count()",
        "resumen.writeStream.outputMode('complete').format('console').start()"],
      run: '$ spark-submit streaming.py', result: ['Batch: 12', '| window              | count |', '| 10:41:00 - 10:42:00 |  1284 |', '✓ streaming activo'] },
    { id: 'sql', label: 'PostgreSQL', icon: 'logos:postgresql', file: 'busqueda.sql', tag: 'pgvector · Waiify AI', lang: 'sql',
      code: [
        "-- Búsqueda semántica: el agente encuentra la respuesta más parecida",
        "SELECT d.titulo, d.contenido,",
        "       1 - (d.embedding <=> $1) AS similitud",
        "FROM documentos d",
        "WHERE d.company_id = $2",
        "ORDER BY d.embedding <=> $1",
        "LIMIT 5;",
        "",
        "CREATE INDEX ON documentos USING hnsw (embedding vector_cosine_ops);"],
      run: '$ psql -f busqueda.sql', result: [' titulo                | similitud', ' Horarios de atención  | 0.93', ' Medios de pago        | 0.88', '(5 rows) · 4.2 ms'] },
    { id: 'mysql', label: 'MySQL', icon: 'logos:mysql-icon', file: 'reportes.sql', tag: 'Microbasureros Urbanos', lang: 'sql',
      code: [
        "-- Puntos críticos de microbasureros por barrio",
        "SELECT b.nombre AS barrio, COUNT(r.id) AS reportes,",
        "       SUM(r.estado = 'resuelto') AS resueltos",
        "FROM reportes r",
        "JOIN barrios b ON b.id = r.barrio_id",
        "WHERE r.fecha >= CURDATE() - INTERVAL 30 DAY",
        "GROUP BY b.nombre",
        "ORDER BY reportes DESC",
        "LIMIT 5;"],
      run: 'mysql> source reportes.sql', result: ['| barrio     | reportes | resueltos |', '| Centro     |       42 |        35 |', '| El Prado   |       27 |        19 |', '5 rows in set (0.01 sec)'] },
    { id: 'sqlserver', label: 'SQL Server', icon: 'devicon:microsoftsqlserver', file: 'sp_RegistrarPago.sql', tag: 'T-SQL', lang: 'sql',
      code: [
        "CREATE PROCEDURE dbo.sp_RegistrarPago",
        "  @ClienteId INT, @Valor DECIMAL(12,2)",
        "AS",
        "BEGIN",
        "  SET NOCOUNT ON;",
        "  BEGIN TRANSACTION;",
        "    INSERT INTO Pagos (ClienteId, Valor, Fecha) VALUES (@ClienteId, @Valor, GETDATE());",
        "    UPDATE Clientes SET Saldo = Saldo - @Valor WHERE Id = @ClienteId;",
        "  COMMIT TRANSACTION;",
        "END"],
      run: '1> EXEC dbo.sp_RegistrarPago 1024, 150000;', result: ['(1 row affected)', '(1 row affected)', '✓ pago registrado en una sola transacción'] },
    { id: 'n8n', label: 'n8n', icon: 'simple-icons:n8n', color: '#EA4B71', file: 'lead-a-whatsapp.json', tag: 'Automatización', lang: 'js',
      code: [
        "{",
        "  \"name\": \"Lead nuevo → WhatsApp + CRM\",",
        "  \"nodes\": [",
        "    { \"type\": \"n8n-nodes-base.webhook\", \"name\": \"Formulario web\" },",
        "    { \"type\": \"n8n-nodes-base.if\", \"name\": \"¿Tiene teléfono?\" },",
        "    { \"type\": \"n8n-nodes-base.httpRequest\", \"name\": \"Waiify: enviar WhatsApp\" },",
        "    { \"type\": \"n8n-nodes-base.googleSheets\", \"name\": \"Guardar en CRM\" }",
        "  ]",
        "}"],
      run: '▶ Ejecutar workflow', result: ['Webhook → 1 item', 'IF → true', 'HTTP Request → 200 OK', '✓ lead guardado y saludo enviado por WhatsApp'] },
    { id: 'data', label: 'Datos y BI', labelEN: 'Data & BI', icon: 'logos:microsoft-power-bi', file: 'ventas_por_region.py', tag: 'pandas · Power BI', lang: 'py',
      code: [
        "import pandas as pd",
        "",
        "# Limpieza y modelo para el tablero de Power BI",
        "df = pd.read_csv('ventas_2026.csv', parse_dates=['fecha'])",
        "df = df.dropna(subset=['region']).drop_duplicates()",
        "",
        "kpi = (df.groupby('region')['total']",
        "         .sum().sort_values(ascending=False))",
        "kpi.to_frame().to_parquet('modelo_bi.parquet')",
        "print(kpi.head())"],
      run: '$ python ventas_por_region.py', result: ['✓ 48.210 filas limpias · modelo exportado a Power BI'],
      chart: [['Andina', 412], ['Caribe', 318], ['Pacífica', 236], ['Orinoquía', 141], ['Amazonía', 87]] },
    { id: 'docker', label: 'Docker', icon: 'logos:docker-icon', file: 'docker-compose.yml', tag: 'DevOps', lang: 'yaml',
      code: [
        "services:",
        "  api:",
        "    build: ./api",
        "    ports: ['3000:3000']",
        "    depends_on: [db, redis]",
        "  db:",
        "    image: pgvector/pgvector:pg16",
        "  redis:",
        "    image: redis:7-alpine",
        "# Todo el entorno de Waiify con un solo comando"],
      run: '$ docker compose up -d', result: ['✔ Container waiify-redis-1  Started', '✔ Container waiify-db-1     Started', '✔ Container waiify-api-1    Started'] },
    { id: 'kali', label: 'Ciberseguridad', labelEN: 'Cybersecurity', icon: 'simple-icons:kalilinux', color: '#367BF0', file: 'auditoria.sh', tag: 'Kali Linux · laboratorio propio', lang: 'sh',
      code: [
        "#!/bin/bash",
        "# Auditoría en mi laboratorio virtual (entorno autorizado)",
        "OBJETIVO=192.168.56.10",
        "",
        "sudo nmap -sV -sC -p- $OBJETIVO -oN escaneo.txt",
        "grep open escaneo.txt",
        "",
        "# Siguiente paso: validar hallazgos con OWASP ZAP y Nessus",
        "echo \"Reporte generado: escaneo.txt\""],
      run: '$ ./auditoria.sh', result: ['22/tcp  open  ssh     OpenSSH 8.9', '80/tcp  open  http    Apache 2.4.52', '✓ Reporte generado: escaneo.txt'] },
    { id: 'cs', label: 'C#', icon: 'devicon:csharp', file: 'TurnosService.cs', tag: '.NET · EPS Salvando Vidas', lang: 'cs',
      code: [
        "public class TurnosService",
        "{",
        "    private readonly Queue<Paciente> cola = new();",
        "",
        "    public void Registrar(Paciente p) => cola.Enqueue(p);",
        "",
        "    public decimal Copago(Paciente p) =>",
        "        p.Categoria == \"A\" ? p.Valor * 0.10m : p.Valor * 0.15m;",
        "}"],
      run: '$ dotnet run', result: ['Paciente atendido: María P. · copago $ 12.500', 'En cola: 4 pacientes', '✓ reporte diario exportado'] }
  ];

  // Pestañas
  SNIPS.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.role = 'tab'; b.dataset.id = s.id;
    b.innerHTML = `<iconify-icon icon="${s.icon}"${s.color ? ` style="color:${s.color}"` : ''}></iconify-icon><span class="tab-label">${s.label}</span>`;
    b.addEventListener('click', () => show(i, true));
    tabsEl.appendChild(b);
  });

  let timer = null, current = 0, auto = true, typed = false;
  const print = (html, cls = '') => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = html; out.appendChild(d); out.scrollTop = out.scrollHeight; };


  const chartSVG = rows => {
    const max = Math.max(...rows.map(r => r[1])), W = 320, bh = 16, gap = 8, lw = 78;
    const bars = rows.map(([k, v], i) => {
      const y = i * (bh + gap), w = Math.round((W - lw - 46) * v / max);
      return `<text x="${lw - 8}" y="${y + 12}" text-anchor="end">${k}</text><rect x="${lw}" y="${y}" width="${w}" height="${bh}" rx="4" fill="url(#bg)" style="animation-delay:${i * 90}ms"/><text x="${lw + w + 6}" y="${y + 12}" class="v">${v} M</text>`;
    }).join('');
    return `<svg class="mini-chart" viewBox="0 0 ${W} ${rows.length * (bh + gap)}" role="img" aria-label="Ventas por región en millones"><defs><linearGradient id="bg"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#22d3ee"/></linearGradient></defs>${bars}</svg>`;
  };

  function show(i, byUser) {
    if (byUser) auto = false;
    current = i; const s = SNIPS[i];
    [...tabsEl.children].forEach((b, j) => { b.classList.toggle('on', j === i); b.setAttribute('aria-selected', j === i); });
    $('#ide-icon').setAttribute('icon', s.icon);
    $('#ide-icon').style.color = s.color || '';
    $('#ide-name').textContent = s.file; $('#ide-tag').textContent = s.tag;
    clearTimeout(timer); codeEl.innerHTML = ''; if (!typed) out.innerHTML = '';
    let n = 0;
    const step = () => {
      if (n < s.code.length) {
        const li = document.createElement('li'); li.innerHTML = hl(s.code[n], s.lang); codeEl.appendChild(li); n++;
        timer = setTimeout(step, 55);
      } else {
        print(`<span class="pr-path">${esc(s.run)}</span>`);
        let k = 0;
        const res = () => { if (k < s.result.length) { print(esc(s.result[k]), /✓|✔/.test(s.result[k]) ? 'ok' : 'dim'); k++; timer = setTimeout(res, 260); } else if (s.chart && !s.drawn) { s.drawn = true; print(chartSVG(s.chart)); timer = setTimeout(res, 300); } else { s.drawn = false; timer = setTimeout(() => { if (auto) show((current + 1) % SNIPS.length); }, 5200); } };
        timer = setTimeout(res, 350);
      }
    };
    step();
  }

  // Comandos
  const T = () => isEN() ? {
    help: 'Commands: <b>whoami</b>, <b>skills</b>, <b>waiify</b>, <b>run &lt;tech&gt;</b>, <b>cv</b>, <b>contact</b>, <b>hire</b>, <b>clear</b>',
    who: 'Javier García · Full-Stack Developer · Co-founder of Waiify AI · Systems Engineering student (10th semester).',
    nf: c => `command not found: ${c}. Try <b>help</b>`,
    hire: '✓ Great choice. Downloading the resume and opening the contact section…', cv: '✓ Downloading resume…', contact: '✓ Taking you to contact…'
  } : {
    help: 'Comandos: <b>whoami</b>, <b>skills</b>, <b>waiify</b>, <b>run &lt;tecnología&gt;</b>, <b>cv</b>, <b>contacto</b>, <b>contratar</b>, <b>clear</b>',
    who: 'Javier García · Desarrollador Full-Stack · Cofundador de Waiify AI · Ingeniería de Sistemas (10.º semestre).',
    nf: c => `comando no encontrado: ${c}. Prueba con <b>help</b>`,
    hire: '✓ Excelente decisión. Descargando la hoja de vida y abriendo contacto…', cv: '✓ Descargando hoja de vida…', contact: '✓ Te llevo a contacto…'
  };
  const download = () => { const a = document.createElement('a'); a.href = 'Hoja_de_vida_Javier_Garcia.pdf'; a.download = ''; document.body.appendChild(a); a.click(); a.remove(); };
  const history = []; let hIdx = 0;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const raw = input.value.trim(); input.value = ''; if (!raw) return;
    history.push(raw); hIdx = history.length;
    auto = false; typed = true;
    print(`<span class="pr-user">javier@portfolio</span><span class="pr-path">:~$</span> ${esc(raw)}`);
    const [cmd, arg = ''] = raw.toLowerCase().split(/\s+/), t = T();
    if (cmd === 'help') print(t.help);
    else if (cmd === 'whoami') print(t.who);
    else if (cmd === 'skills') print(SNIPS.map(s => s.label).join(' · ') + ' · Spring Boot · Angular · MongoDB · Oracle · Redis · Figma', 'ok');
    else if (cmd === 'waiify') { print('↗ waiify.com', 'ok'); window.open('https://waiify.com', '_blank', 'noopener'); }
    else if (cmd === 'run') {
      const i = SNIPS.findIndex(s => s.id === arg || s.label.toLowerCase().startsWith(arg));
      if (arg && i >= 0) show(i, true); else print(isEN() ? 'usage: run react | node | java | python | sql | mysql | sqlserver | n8n | data | docker | kali | cs' : 'uso: run react | node | java | python | sql | mysql | sqlserver | n8n | data | docker | kali | cs', 'dim');
    }
    else if (cmd === 'cv') { print(t.cv, 'ok'); download(); }
    else if (cmd === 'contacto' || cmd === 'contact') { print(t.contact, 'ok'); setTimeout(() => $('#contacto').scrollIntoView({ behavior: 'smooth' }), 500); }
    else if (cmd === 'contratar' || cmd === 'hire' || raw.toLowerCase().startsWith('sudo')) { print(t.hire, 'ok'); download(); setTimeout(() => $('#contacto').scrollIntoView({ behavior: 'smooth' }), 900); }
    else if (cmd === 'clear') out.innerHTML = '';
    else print(t.nf(esc(cmd)), 'err');
  });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' && hIdx > 0) { input.value = history[--hIdx]; e.preventDefault(); }
    if (e.key === 'ArrowDown') { hIdx = Math.min(history.length, hIdx + 1); input.value = history[hIdx] || ''; }
  });
  $('#term').addEventListener('click', e => { if (e.target.tagName !== 'A') input.focus({ preventScroll: true }); });

  // Traduce las pestañas cuando cambia el idioma de la página
  const relabel = () => [...tabsEl.children].forEach((b, i) => { b.querySelector('.tab-label').textContent = isEN() && SNIPS[i].labelEN ? SNIPS[i].labelEN : SNIPS[i].label; });
  new MutationObserver(relabel).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  relabel();

  // Empieza cuando la sección entra en pantalla
  const lab = $('#lab');
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { show(0); o.disconnect(); } }, { threshold: 0.2 }).observe(lab);
})();
