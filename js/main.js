// ===== Тема (світла / темна) =====
const root = document.documentElement;
const storedTheme = (() => { try { return localStorage.getItem('theme'); } catch (e) { return null; } })();
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
root.dataset.theme = storedTheme || (prefersDark ? 'dark' : 'light');

document.addEventListener('DOMContentLoaded', () => {
  const themeBtn = document.querySelector('#theme-toggle');
  const setIcon = () => { if (themeBtn) themeBtn.textContent = root.dataset.theme === 'dark' ? '☀️' : '🌙'; };
  setIcon();
  themeBtn?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    setIcon();
  });

  // ===== Мобільне меню =====
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');
  burger?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.setAttribute('aria-expanded', open);
    burger.textContent = open ? '✕' : '☰';
  });

  // ===== Активний пункт меню =====
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });

  // ===== Поява блоків під час прокручування + смуги навичок =====
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('visible');
      e.target.querySelectorAll('.bar i').forEach(i => { i.style.width = i.dataset.value + '%'; });
      observer.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

  // ===== Кнопка «вгору» =====
  const toTop = document.querySelector('.to-top');
  window.addEventListener('scroll', () => toTop?.classList.toggle('show', scrollY > 500));
  toTop?.addEventListener('click', () => scrollTo({ top: 0 }));

  // ===== Ефект друку на головній =====
  const typing = document.querySelector('.typing');
  if (typing) {
    const words = JSON.parse(typing.dataset.words);
    let w = 0, c = 0, del = false;
    const tick = () => {
      const word = words[w];
      typing.textContent = word.slice(0, c);
      if (!del && c === word.length) { del = true; return setTimeout(tick, 1600); }
      if (del && c === 0) { del = false; w = (w + 1) % words.length; }
      c += del ? -1 : 1;
      setTimeout(tick, del ? 45 : 90);
    };
    tick();
  }

  // ===== Фільтр проєктів =====
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    document.querySelectorAll('.project-card').forEach(card => {
      card.classList.toggle('hidden', f !== 'all' && !card.dataset.cat.includes(f));
    });
  }));

  // ===== Форма зворотного зв'язку =====
  const form = document.querySelector('#contact-form');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    let ok = true;
    const check = (name, cond, msg) => {
      const err = form.querySelector(`[data-error="${name}"]`);
      err.textContent = cond ? '' : msg;
      if (!cond) ok = false;
    };
    check('name', data.name.trim().length >= 2, 'Вкажіть ім\'я (мінімум 2 символи)');
    check('email', /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email), 'Перевірте адресу пошти');
    check('message', data.message.trim().length >= 10, 'Повідомлення занадто коротке');
    if (!ok) return;
    const to = form.dataset.email;
    const subject = encodeURIComponent(`${data.topic}: повідомлення з сайту від ${data.name}`);
    const body = encodeURIComponent(`${data.message}\n\n— ${data.name}, ${data.email}`);
    window.location.href = `mailto:${to}?subject=${subject}&body=${body}`;
    form.querySelector('.form-msg').classList.add('show');
    form.reset();
  });

  // ===== Рік у футері =====
  document.querySelectorAll('.year').forEach(el => el.textContent = new Date().getFullYear());
});
