(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  // Menú móvil
  const burger = $('#burger'), links = $('#nav-links');
  const setMenu = open => {
    burger.classList.toggle('open', open); links.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
  };
  const closeMenu = () => setMenu(false);
  burger.addEventListener('click', () => setMenu(!links.classList.contains('open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  matchMedia('(min-width:901px)').addEventListener('change', e => { if (e.matches) closeMenu(); });
  // Al elegir una sección: cerrar el menú y luego desplazarse (el bloqueo de scroll del menú cancelaba el salto)
  $$('#nav-links a').forEach(a => a.addEventListener('click', e => {
    const href = a.getAttribute('href') || '';
    const target = href.startsWith('#') && document.querySelector(href);
    if (!target) { closeMenu(); return; }
    e.preventDefault();
    closeMenu();
    setTimeout(() => {
      const y = target.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
      history.replaceState(null, '', href);
    }, 30);
  }));

  // Nav al hacer scroll, barra de progreso y enlace activo
  const nav = $('#nav'), bar = $('.progress'), toTop = $('#to-top');
  // Cinta de tecnologías continua: duplica el contenido
  const track = $('.belt-track');
  if (track) track.innerHTML += track.innerHTML.replace(/<span>/g, '<span aria-hidden="true">');
  const sections = $$('main section[id]');
  const onScroll = () => {
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 10);
    toTop.classList.toggle('show', y > innerHeight * 0.6);
    const h = document.documentElement.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
    let current = '';
    sections.forEach(s => { if (y >= s.offsetTop - 120) current = s.id; });
    $$('#nav-links a').forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
  };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Animaciones de entrada y contadores
  const counted = new WeakSet();
  const count = el => {
    if (counted.has(el)) return; counted.add(el);
    const target = +el.dataset.count, t0 = performance.now(), dur = 1400;
    const step = t => { const p = Math.min((t - t0) / dur, 1); el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visible');
    $$('[data-count]', e.target).forEach(count);
    io.unobserve(e.target);
  }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + 'ms'; io.observe(el); });
  // La portada se muestra de inmediato, sin esperar al observador
  requestAnimationFrame(() => $$('.hero .reveal').forEach((el, i) => {
    el.style.transitionDelay = i * 90 + 'ms'; el.classList.add('visible'); $$('[data-count]', el).forEach(count);
  }));

  // Idioma
  const EN = {
    'nav.waiify': 'Waiify AI', 'nav.lab': 'Code', 'skip': 'Skip to content',
    'lab.t1': 'My stack,', 'lab.t2': 'in code', 'lab.sub': 'Pick a technology and see a real snippet of how I work. You can type commands below: try help.', 'nav.exp': 'Experience', 'nav.projects': 'Projects', 'nav.skills': 'Skills', 'nav.edu': 'Education', 'nav.contact': 'Contact',
    'cta.cv_short': 'Resume', 'cta.cv': 'Download resume', 'cta.waiify': 'Let\'s talk',
    'hero.eyebrow': 'Available for hire · full-time', 'hero.role': 'Full-Stack Developer · Co-founder of',
    'hero.sub': 'Systems Engineering student about to graduate (UNAD). As co-founder of Waiify AI I shipped AI agents to production for LATAM companies, and now I\'m looking to join a team where I can contribute from day one.',
    'chip.grad': '10th semester', 'live.status': 'AI startup · LATAM', 'fab.cv': 'Download resume', 'fab.top': 'Back to top', 'fab.wa': "Let's talk? Message me",
    'stat.years': 'years building software', 'stat.startup': 'AI startup co-founded', 'stat.tech': 'technologies and tools', 'stat.sem': 'Engineering semester',
    'w.kicker': 'Project I built · Co-founder', 'w.title1': 'Waiify AI', 'w.title2': 'AI-powered digital employees', 'w.sec1': 'Current featured', 'w.sec2': 'project', 'w.secsub': 'The AI startup I co-founded: a real product, built end to end and live in production.',
    'w.lead': 'SaaS platform for Latin American companies: voice and WhatsApp agents that learn the business and serve customers on any channel, 24/7.',
    'w.f1t': 'Voice agents', 'w.f1': 'They call, answer and book appointments with a Latin accent.',
    'w.f2t': 'WhatsApp & omnichannel', 'w.f2': 'Official Meta Tech Provider.',
    'w.f3t': 'Collections & sales', 'w.f3': 'Automated campaigns with follow-up.',
    'w.f4t': 'Real-time dashboard', 'w.f4': 'Metrics, service queues and agents.',
    'w.cta': 'Visit waiify.com', 'w.bubble': "Hi! I'm Waii, your AI assistant.",
    'exp.title': 'Experience',
    'exp.d0': 'Feb 2026 — Present', 'exp.r0': 'Co-founder & Full-Stack Developer',
    'exp.a0': 'Co-founded a SaaS platform of AI voice and WhatsApp agents for LATAM companies.',
    'exp.b0': 'Built the dashboard (React, Vite, TypeScript, Zustand, React Query) and the API (Node.js, Express, Prisma).',
    'exp.c0': 'Data and processing with PostgreSQL + pgvector, Redis and Bull queues; containers with Docker.',
    'exp.d1': 'Jan 2024 — Feb 2025', 'exp.r1': 'Full-Stack Developer & Support (remote)', 'exp.o1': 'Confidential company · Mexico',
    'exp.a1': 'Continuous development and optimization of features, improving performance and user experience.',
    'exp.b1': 'Corrective and evolutionary maintenance, functional testing and incident management in an agile team.',
    'exp.d2': 'Oct 2023 — Nov 2023', 'exp.r2': 'Technical Support',
    'exp.a2': 'Installation, configuration and maintenance of hardware and software; incident diagnosis and resolution to ensure operational continuity.',
    'exp.d3': '2021 — 2023', 'exp.r3': 'Freelance Frontend Developer', 'exp.o3': 'Client projects',
    'exp.a3': 'Custom, responsive and accessible websites, from design to deployment and testing.',
    'proj.title': 'Featured projects',
    'proj.p0': 'AI digital employees: voice and WhatsApp agents for LATAM companies.',
    'proj.p1': 'Citizen system to report illegal dumping spots. SENA ADSO training project.',
    'proj.t2': 'Real-time Big Data', 'proj.p2': 'Batch and streaming processing of large volumes with Apache Spark and Kafka.',
    'proj.t3': 'NoSQL storage', 'proj.p3': 'Data modeling, loading and querying at scale with MongoDB.',
    'proj.p4': 'C# desktop app to manage patients with stacks, queues and lists, co-payment calculation and reports.', 'proj.ds': 'Data structures',
    'proj.t5': 'More on GitHub', 'proj.p5': 'ForoHub and Literalura (Java, Spring Boot), Currency Converter, Encryptor and more.',
    'sk.title': 'Skills & tools', 'sk.core': 'Core stack', 'sk.more': "I've also worked with", 'core.react': 'Waiify AI dashboard', 'core.ts': 'Waiify AI front and back end', 'core.node': 'Waiify AI API with Prisma', 'core.pg': 'Semantic search with pgvector', 'core.java': 'ForoHub REST API', 'core.docker': 'Waiify AI environments', 'stat.saas': 'AI SaaS product in production', 'meta.mode': 'Remote, hybrid or on-site', 'meta.move': 'Open to relocation', 'sk.lang': 'Languages', 'sk.fw': 'Frameworks', 'sk.data': 'Data & BI', 'sk.sec': 'Cybersecurity & networks', 'sk.ops': 'DevOps & environment', 'sk.ai': 'AI, design & productivity',
    'soft.1': 'Responsibility', 'soft.2': 'Creativity', 'soft.3': 'Self-learning', 'soft.4': 'Teamwork', 'soft.5': 'Leadership', 'soft.6': 'Communication', 'soft.7': 'Adaptability', 'soft.8': 'Problem solving',
    'edu.title': 'Education', 'edu.t0': 'Systems Engineering', 'edu.s0': 'Tenth semester · about to graduate',
    'edu.t1': 'Software Analysis and Development Technologist', 'edu.s1': 'In progress · final stage',
    'edu.p2': 'Frontend and Backend development', 'edu.p3': 'Networking, IT fundamentals and cybersecurity', 'edu.p4': 'Programming fundamentals and technical English', 'edu.p5': 'Web development, databases and emerging technologies',
    'edu.langs': 'Spanish native · English intermediate',
    'c.title': 'Looking for a full-stack developer?', 'c.sub': "I'm available to join your team in a full-time role: web development, backend, data or AI projects. Remote, hybrid or on-site, and open to relocation.",
    'f.made': 'San Alberto, Cesar, Colombia', 'f.tag': 'I build complete web products and AI agents for LATAM companies.'
  };
  const ES = {};
  $$('[data-i18n]').forEach(el => { ES[el.dataset.i18n] = el.textContent; });
  const PHRASES = {
    es: ['desarrollador full-stack', 'disponible para tu equipo', 'cofundador de Waiify AI', 'React · Node.js · Java · Python', 'datos, ciberseguridad e IA', 'casi Ingeniero de Sistemas'],
    en: ['full-stack developer', 'available for your team', 'co-founder of Waiify AI', 'React · Node.js · Java · Python', 'data, cybersecurity & AI', 'almost a Systems Engineer']
  };
  let lang = 'es';
  try { lang = localStorage.getItem('lang') || 'es'; } catch (e) {}
  const applyLang = l => {
    lang = l; document.documentElement.lang = l;
    $$('[data-i18n]').forEach(el => { const v = (l === 'en' ? EN : ES)[el.dataset.i18n]; if (v) el.textContent = v; });
    $('#lang-toggle').textContent = l === 'en' ? 'ES' : 'EN';
    // Etiquetas para lectores de pantalla
    const ARIA = [['.brand', 'Inicio', 'Home'], ['#lang-toggle', 'Cambiar idioma', 'Change language'], ['#burger', 'Abrir menú', 'Open menu'],
      ['a[href^="mailto:"][aria-label]', 'Correo', 'Email'], ['#term-in', 'Escribe un comando', 'Type a command'],
      ['.foot-links', 'Pie de página', 'Footer'], ['.fab', 'Accesos rápidos', 'Quick actions'], ['.fab-cv', 'Descargar hoja de vida', 'Download resume'],
      ['.fab-wa', 'Escribir por WhatsApp', 'Message on WhatsApp'], ['#to-top', 'Volver arriba', 'Back to top']];
    ARIA.forEach(([sel, es, en]) => $$(sel).forEach(el => el.setAttribute('aria-label', l === 'en' ? en : es)));
    const robot = $('.waiify-visual img'); if (robot) robot.alt = l === 'en' ? 'Waii, the Waiify AI assistant' : 'Waii, el asistente de Waiify AI';
    // Mensaje de WhatsApp listo para enviar, en el idioma de la página
    const waMsg = l === 'en' ? "Hi Javier, I saw your portfolio and I'd like to talk to you about an opportunity." : 'Hola Javier, vi tu portafolio y me gustaría hablar contigo sobre una oportunidad.';
    $$('a[href^="https://wa.me/"]').forEach(a => { a.href = 'https://wa.me/573155055971?text=' + encodeURIComponent(waMsg); });
    try { localStorage.setItem('lang', l); } catch (e) {}
    pi = 0; ci = 0; deleting = false;
  };
  $('#lang-toggle').addEventListener('click', () => applyLang(lang === 'es' ? 'en' : 'es'));

  // Texto que se escribe solo
  const typed = $('#typed');
  let pi = 0, ci = 0, deleting = false;
  const tick = () => {
    const list = PHRASES[lang], word = list[pi % list.length];
    typed.textContent = word.slice(0, ci);
    let delay = deleting ? 35 : 70;
    if (!deleting && ci === word.length) { deleting = true; delay = 1600; }
    else if (deleting && ci === 0) { deleting = false; pi++; delay = 300; }
    else ci += deleting ? -1 : 1;
    setTimeout(tick, delay);
  };
  if (lang === 'en') applyLang('en');
  tick();

  $('#year').textContent = new Date().getFullYear();

  // Etiqueta de WhatsApp visible unos segundos al entrar
  const wa = $('.fab-wa');
  if (wa) { setTimeout(() => wa.classList.add('hint'), 1800); setTimeout(() => wa.classList.remove('hint'), 7500); }
})();
