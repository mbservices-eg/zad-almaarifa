/* ===== زاد — app ===== */
let createClient;
try {
  ({ createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm'));
} catch (e1) {
  try {
    ({ createClient } = await import('https://esm.sh/@supabase/supabase-js@2'));
  } catch (e2) {
    document.getElementById('app').innerHTML = '<div class="loading-page">تعذّر تحميل المنصة. تأكد من الاتصال بالإنترنت وأعد تحميل الصفحة.</div>';
    throw e2;
  }
}

const SUPABASE_URL = 'https://opwhqgzxurumijuggrxd.supabase.co';
const SUPABASE_KEY = 'sb_publishable_km-5aABHHvkq5mlMjuiIVg_GmnFVojI';
const BUCKET = 'zad-notes';

const sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
});

const SUBJECTS = [
  'اللغة العربية', 'اللغة الإنجليزية', 'الرياضيات', 'العلوم', 'الدراسات الاجتماعية', 'التاريخ',
  'التربية الدينية الإسلامية', 'التربية الدينية المسيحية', 'الحاسب الآلي', 'تكنولوجيا المعلومات',
  'المهارات المهنية', 'اللغة الفرنسية', 'اللغة الألمانية', 'الفيزياء', 'الكيمياء', 'الأحياء',
  'الجيولوجيا', 'الجغرافيا', 'الإحصاء', 'Mathematics', 'Science', 'High Level English', 'كل المواد'
];

const GRADES = [
  'كي جي 1', 'كي جي 2',
  'الصف الأول الابتدائي', 'الصف الثاني الابتدائي', 'الصف الثالث الابتدائي',
  'الصف الرابع الابتدائي', 'الصف الخامس الابتدائي', 'الصف السادس الابتدائي',
  'الصف الأول الإعدادي', 'الصف الثاني الإعدادي', 'الصف الثالث الإعدادي',
  'الصف الأول الثانوي', 'الصف الثاني الثانوي', 'الصف الثالث الثانوي',
  'تأسيس لغة عربية', 'تأسيس إنجليزي', 'تأسيس رياضيات', 'ملفات الإنجاز', 'السجلات المدرسية'
];

const TERMS = ['الترم الأول', 'الترم الثاني', 'نماذج ٢٠٢٥/٢٠٢٦'];

const STAGES = [
  { name: 'المرحلة الابتدائية', grades: GRADES.slice(2, 8), icon: '✎' },
  { name: 'المرحلة الإعدادية', grades: GRADES.slice(8, 11), icon: '✐' },
  { name: 'المرحلة الثانوية', grades: GRADES.slice(11, 14), icon: '✦' },
  { name: 'ملفات التأسيس', grades: GRADES.slice(14, 17), icon: '◈' },
  { name: 'ملفات إدارية', grades: GRADES.slice(17), icon: '▤' }
];

const STAGE_MAP = {
  kg: { label: 'كي جي', grades: ['كي جي 1', 'كي جي 2'] },
  primary: { label: 'المرحلة الابتدائية', grades: GRADES.slice(2, 8) },
  prep: { label: 'المرحلة الإعدادية', grades: GRADES.slice(8, 11) },
  secondary: { label: 'المرحلة الثانوية', grades: GRADES.slice(11, 14) },
  foundation: { label: 'ملفات التأسيس', grades: GRADES.slice(14, 17) },
  admin: { label: 'ملفات إدارية', grades: GRADES.slice(17) }
};

const SUBJECT_ICON = {
  'اللغة العربية': 'ع', 'اللغة الإنجليزية': 'E', 'الرياضيات': '∑', 'العلوم': '⚗',
  'الدراسات الاجتماعية': '🌍', 'التاريخ': '🏛', 'التربية الدينية': '☾', 'الحاسب الآلي': '⌘',
  'اللغة الفرنسية': 'F', 'الفيزياء': '⚛', 'الكيمياء': '⚗', 'الأحياء': '🌿',
  'الجيولوجيا': '⛰', 'الرياضيات التطبيقية': 'π', 'مهارات وأخرى': '✦'
};

const state = { session: null, profile: null, ready: false };

/* ---------- helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (n) => new Intl.NumberFormat('ar-EG').format(Number(n) || 0);
const fmtDate = (d) => {
  try { return new Intl.DateTimeFormat('ar-EG', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(d)); }
  catch { return ''; }
};
const fmtSize = (b) => {
  const n = Number(b) || 0;
  if (!n) return '';
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} ك.ب`;
  return `${(n / (1024 * 1024)).toFixed(1)} م.ب`;
};
const initials = (name) => (String(name || '؟').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('') || '؟');
const toast = (msg, type = 'ok') => {
  const wrap = $('#toastWrap');
  const el = document.createElement('div');
  el.className = 'toast' + (type === 'error' ? ' error' : '');
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(8px)'; el.style.transition = 'all .3s'; }, 3600);
  setTimeout(() => el.remove(), 4000);
};
const busy = (btn, on) => {
  if (!btn) return;
  if (on) { btn.dataset.label = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> لحظة…'; }
  else { btn.disabled = false; btn.innerHTML = btn.dataset.label || btn.innerHTML; }
};
/* المعاينة: التحميل مقفول لحد ما المالك يوافق على النشر */
const PREVIEW_MODE = false;

const noteFileUrl = (n) => {
  if (!n) return null;
  if (n.kind === 'link') return n.link_url || null;
  const p = n.file_path || '';
  if (!p) return null;
  if (/^https?:\/\//i.test(p)) return p;
  return sb.storage.from(BUCKET).getPublicUrl(p).data.publicUrl;
};
const fileExt = (name) => String(name || '').split('.').pop().toLowerCase();
const isImage = (n) => n.kind === 'file' && ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(fileExt(n.file_name || n.file_path));
const isPdf = (n) => n.kind === 'file' && (fileExt(n.file_name || n.file_path) === 'pdf' || /\.pdf($|\?)/i.test(n.file_path || ''));

const PAGE_SIZE = 24;

/* ---------- data ---------- */
async function loadSession() {
  const { data } = await sb.auth.getSession();
  state.session = data.session || null;
  if (state.session) await loadProfile();
  state.ready = true;
}
async function loadProfile() {
  if (!state.session) { state.profile = null; return null; }
  const { data, error } = await sb.from('zad_profiles').select('*').eq('id', state.session.user.id).maybeSingle();
  if (error) console.warn('profile', error.message);
  state.profile = data || { id: state.session.user.id, full_name: state.session.user.email, role: 'member' };
  return state.profile;
}
const isAdmin = () => state.profile?.role === 'admin' && !state.profile?.is_blocked;

async function fetchStats() {
  const { data } = await sb.from('zad_stats').select('*').maybeSingle();
  return data || { notes_count: 0, subjects_count: 0, views_count: 0 };
}
function sanitizeSearch(q) {
  return String(q || '').replace(/[,()*%\\]/g, ' ').trim();
}
function notesQuery(opts = {}, withCount = false) {
  const { q = '', subject = '', grade = '', term = '', stage = '', sort = 'new' } = opts;
  let query = withCount
    ? sb.from('zad_notes').select('*', { count: 'exact' }).eq('status', 'approved')
    : sb.from('zad_notes').select('*').eq('status', 'approved');
  if (subject) query = query.eq('subject', subject);
  if (grade) query = query.eq('grade', grade);
  if (!grade && stage && STAGE_MAP[stage]) query = query.in('grade', STAGE_MAP[stage].grades);
  if (term) query = query.eq('term', term);
  const s = sanitizeSearch(q);
  if (s) query = query.or(`title.ilike.%${s}%,description.ilike.%${s}%`);
  return sort === 'views' ? query.order('views', { ascending: false }) : query.order('created_at', { ascending: false });
}
async function fetchNotes(opts = {}) {
  const { limit = 60, from = 0 } = opts;
  const { data, error } = await notesQuery(opts).range(from, from + limit - 1);
  if (error) throw error;
  return data || [];
}
async function countNotes(opts = {}) {
  const { count, error } = await notesQuery(opts, true).range(0, 0);
  if (error) throw error;
  return count || 0;
}
async function fetchNote(id) {
  const { data, error } = await sb.from('zad_notes').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

/* ---------- components ---------- */
function noteCard(n) {
  const kindTag = n.kind === 'link'
    ? '<span class="tag tag-link">رابط</span>'
    : `<span class="tag tag-file">${esc((fileExt(n.file_name || n.file_path || '') || 'ملف').toUpperCase())}</span>`;
  return `
  <article class="note-card reveal">
    <div class="card-tags">
      <span class="tag tag-subject">${esc(n.subject)}</span>
      <span class="tag tag-grade">${esc(n.grade)}</span>
      ${n.term ? `<span class="tag tag-term">${esc(n.term)}</span>` : ''}
      ${kindTag}
    </div>
    <h3><a href="#/note/${esc(n.id)}">${esc(n.title)}</a></h3>
    <p class="card-desc">${esc(n.description || 'مذكرة تعليمية جاهزة للتحميل.')}</p>
    <div class="card-foot">
      <span class="who">${esc(n.uploader_name || 'فريق زاد')}</span>
      <span class="card-go">عرض المذكرة ←</span>
    </div>
  </article>`;
}

function emptyState(title, sub, cta = '') {
  return `<div class="empty"><b>${esc(title)}</b><span>${esc(sub)}</span>${cta ? `<div class="mt-16">${cta}</div>` : ''}</div>`;
}

function options(list, selected) {
  return list.map((v) => `<option value="${esc(v)}" ${v === selected ? 'selected' : ''}>${esc(v)}</option>`).join('');
}

/* ---------- header ---------- */
function renderHeader() {
  const actions = $('#headerActions');
  const adminLink = $('.nav-admin');
  if (state.session) {
    const name = state.profile?.full_name || state.session.user.email || 'حسابي';
    actions.innerHTML = `
      <div class="user-chip">
        <button class="user-btn" id="userBtn" aria-haspopup="true" aria-expanded="false">
          <span class="avatar">${esc(initials(name))}</span>
          <span class="user-name">${esc(name)}</span>
        </button>
        <div class="dropdown" id="userMenu" hidden>
          <a href="#/my">مذكراتي</a>
          <a href="#/upload">ارفع مذكرة</a>
          ${isAdmin() ? '<a href="#/admin">لوحة الإدارة</a>' : ''}
          <div class="sep"></div>
          <button type="button" class="danger" id="logoutBtn">تسجيل الخروج</button>
        </div>
      </div>`;
    if (adminLink) adminLink.hidden = !isAdmin();
    $('#userBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = $('#userMenu');
      menu.hidden = !menu.hidden;
      $('#userBtn').setAttribute('aria-expanded', String(!menu.hidden));
    });
    $('#logoutBtn').addEventListener('click', async () => {
      await sb.auth.signOut();
      state.session = null; state.profile = null;
      toast('تم تسجيل الخروج');
      location.hash = '#/';
      renderHeader();
    });
  } else {
    actions.innerHTML = `
      <a class="btn btn-ghost btn-sm" href="#/login">دخول</a>
      <a class="btn btn-gold btn-sm" href="#/signup">حساب جديد</a>`;
    if (adminLink) adminLink.hidden = true;
  }
}
function markNav(route) {
  $$('#mainNav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === route));
}

/* ---------- views ---------- */
function viewLoading() {
  $('#app').innerHTML = '<div class="loading-page">جاري التحميل…</div>';
}

async function viewHome() {
  markNav('home');
  $('#app').innerHTML = `
    <section class="hero">
      <div class="hero-inner">
        <span class="hero-badge">🌿 <b>صدقة علم</b> · مجاني بالكامل وبدون إعلانات</span>
        <h1>مذكرات تعليمية <em>مجانية</em> بين يديك</h1>
        <p class="hero-lead">زاد المعرفة يجمع مذكرات وملخصات المعلمين والطلاب في مكان واحد. كل مذكرة تُراجع قبل نشرها، وتصل لأي طالب مجانًا.</p>
        <form class="hero-search" id="heroSearch">
          <input type="search" name="q" placeholder="ابحث باسم المذكرة أو المادة…" aria-label="بحث" />
          <button class="btn btn-gold" type="submit">ابحث</button>
        </form>
        <form class="hero-filter" id="heroFilter">
          <div class="hf-field">
            <label>الصف</label>
            <select name="grade"><option value="">كل الصفوف</option>${options(GRADES, '')}</select>
          </div>
          <div class="hf-field">
            <label>الترم</label>
            <select name="term"><option value="">كل الترمات</option>${options(TERMS, '')}</select>
          </div>
          <div class="hf-field">
            <label>المادة</label>
            <select name="subject"><option value="">كل المواد</option>${options(SUBJECTS, '')}</select>
          </div>
          <button class="btn btn-gold" type="submit">عرض النتائج</button>
        </form>
        <div class="hero-chips">
          ${['اللغة العربية', 'الرياضيات', 'العلوم', 'اللغة الإنجليزية', 'الدراسات الاجتماعية', 'الفيزياء'].map((s) => `<a class="chip-link" href="#/browse?subject=${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}
        </div>
        <div class="hero-stats" id="heroStats">
          <div class="stat"><b>—</b><span>مذكرة منشورة</span></div>
          <div class="stat"><b>—</b><span>مادة دراسية</span></div>
          <div class="stat"><b>—</b><span>مشاهدة</span></div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">أحدث الإضافات</span>
            <h2>مذكرات نُشرت حديثًا</h2>
            <p>مراجعة قبل النشر، وجودة قبل الكمية.</p>
          </div>
          <a class="btn btn-ghost btn-sm" href="#/browse">كل المذكرات</a>
        </div>
        <div class="grid grid-3" id="latestGrid"><div class="skeleton" style="height:190px"></div><div class="skeleton" style="height:190px"></div><div class="skeleton" style="height:190px"></div></div>
      </div>
    </section>

    <section class="section-tight">
      <div class="container">
        <div class="section-head">
          <div><span class="eyebrow">تصفح بسهولة</span><h2>اختر صفك ثم مادتك</h2><p>المكتبة مرتبة حسب الصف والترم والمادة، زي ما بنحتاجها بالظبط.</p></div>
        </div>
        <div class="stage-grid" id="stageGrid"></div>
        <div class="grid grid-4 mt-24" id="subjectGrid"></div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="section-head">
          <div><span class="eyebrow">كيف يعمل زاد المعرفة</span><h2>ثلاث خطوات فقط</h2></div>
        </div>
        <div class="steps">
          <div class="step reveal"><div class="num">١</div><h3>أنشئ حسابك</h3><p>حساب مجاني بالبريد الإلكتروني في أقل من دقيقة.</p></div>
          <div class="step reveal"><div class="num">٢</div><h3>ارفع مذكرتك</h3><p>ملف PDF أو صورة أو رابط، مع وصف بسيط للمحتوى.</p></div>
          <div class="step reveal"><div class="num">٣</div><h3>نراجعها وننشرها</h3><p>بعد المراجعة تظهر مذكرتك لكل الطلاب، ويبقى لك أجرها.</p></div>
        </div>
      </div>
    </section>

    <section class="section-tight">
      <div class="container">
        <div class="cta-band">
          <div>
            <h2>عندك مذكرة تستحق أن ينتفع بها غيرك؟</h2>
            <p>ارفعها الآن، وسنراجعها وننشرها مجانًا. العلم الذي تُعلّمه صدقة جارية.</p>
          </div>
          <a class="btn btn-gold btn-lg" href="#/upload">ارفع مذكرتك</a>
        </div>
      </div>
    </section>`;

  $('#heroSearch').addEventListener('submit', (e) => {
    e.preventDefault();
    const q = e.target.q.value.trim();
    location.hash = q ? `#/browse?q=${encodeURIComponent(q)}` : '#/browse';
  });
  $('#heroFilter').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const p = new URLSearchParams();
    if (f.grade.value) p.set('grade', f.grade.value);
    if (f.term.value) p.set('term', f.term.value);
    if (f.stage && f.stage.value) p.set('stage', f.stage.value);
    if (f.subject.value) p.set('subject', f.subject.value);
    location.hash = '#/browse' + (p.toString() ? '?' + p.toString() : '');
  });

  try {
    const [notes, stats] = await Promise.all([fetchNotes({ limit: 6 }), fetchStats()]);
    const grid = $('#latestGrid');
    grid.innerHTML = notes.length
      ? notes.map(noteCard).join('')
      : emptyState('لا توجد مذكرات منشورة بعد', 'كن أول من يشارك مذكرة على زاد المعرفة.', '<a class="btn btn-primary btn-sm" href="#/upload">ارفع أول مذكرة</a>');
    const statsEl = $('#heroStats');
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="stat"><b>${num(stats.notes_count)}</b><span>مذكرة منشورة</span></div>
        <div class="stat"><b>${num(stats.subjects_count)}</b><span>مادة دراسية</span></div>
        <div class="stat"><b>${num(stats.views_count)}</b><span>مشاهدة</span></div>`;
    }
    const { data: all } = await sb.from('zad_notes').select('subject').eq('status', 'approved').limit(1000);
    const counts = {};
    (all || []).forEach((r) => { counts[r.subject] = (counts[r.subject] || 0) + 1; });
    const { data: gradeRows } = await sb.from('zad_notes').select('grade').eq('status', 'approved').limit(1000);
    const gcounts = {};
    (gradeRows || []).forEach((r) => { gcounts[r.grade] = (gcounts[r.grade] || 0) + 1; });
    const stageEl = $('#stageGrid');
    if (stageEl) {
      stageEl.innerHTML = STAGES.map((st) => {
        const total = st.grades.reduce((a, g) => a + (gcounts[g] || 0), 0);
        return `<div class="stage-card reveal">
          <div class="stage-top"><span class="stage-ico">${st.icon}</span><b>${esc(st.name)}</b><span class="stage-count">${num(total)} مذكرة</span></div>
          <div class="stage-links">${st.grades.map((g) => `<a href="#/browse?grade=${encodeURIComponent(g)}">${esc(g)}${gcounts[g] ? ` <i>${num(gcounts[g])}</i>` : ''}</a>`).join('')}</div>
        </div>`;
      }).join('');
    }
    const used = SUBJECTS.filter((s) => counts[s]).concat(Object.keys(counts).filter((s) => !SUBJECTS.includes(s)));
    $('#subjectGrid').innerHTML = used.length
      ? used.map((s) => `
        <a class="subject-tile" href="#/browse?subject=${encodeURIComponent(s)}">
          <span class="subject-ico">${esc(SUBJECT_ICON[s] || '✦')}</span>
          <span><b>${esc(s)}</b><span>${num(counts[s])} مذكرة</span></span>
        </a>`).join('')
      : emptyState('المواد تظهر بعد نشر أول مذكرة', 'ارفع مذكرة لتظهر مادتها هنا.');
  } catch (err) {
    console.error(err);
    $('#latestGrid').innerHTML = emptyState('تعذّر تحميل المذكرات', 'تأكد من الاتصال بالإنترنت وحاول مرة أخرى.');
  }
  reveal();
}

async function viewBrowse(params) {
  markNav('browse');
  const q = params.get('q') || '';
  const subject = params.get('subject') || '';
  const grade = params.get('grade') || '';
  const term = params.get('term') || '';
  const stage = params.get('stage') || '';
  const sort = params.get('sort') || 'new';
  $('#app').innerHTML = `
    <section class="section">
      <div class="container">
        <div class="section-head">
          <div><span class="eyebrow">المكتبة</span><h2>${stage && STAGE_MAP[stage] ? STAGE_MAP[stage].label : 'تصفح المذكرات'}</h2><p>ابحث بالمادة أو الصف أو باسم المذكرة.</p></div>
        </div>
        ${stage && STAGE_MAP[stage] ? `<div class="stage-banner"><span>المرحلة: <b>${esc(STAGE_MAP[stage].label)}</b></span><a href="#/browse">عرض كل المراحل</a></div>` : ''}
        <form class="filters" id="filterForm">
          ${stage ? `<input type="hidden" name="stage" value="${esc(stage)}" />` : ''}
          <div class="field grow">
            <label for="fq">بحث</label>
            <input class="input" id="fq" name="q" type="search" value="${esc(q)}" placeholder="اسم المذكرة أو كلمة في الوصف" />
          </div>
          <div class="field">
            <label for="fsubject">المادة</label>
            <select class="select" id="fsubject" name="subject"><option value="">كل المواد</option>${options(SUBJECTS, subject)}</select>
          </div>
          <div class="field">
            <label for="fgrade">الصف</label>
            <select class="select" id="fgrade" name="grade"><option value="">كل الصفوف</option>${options(GRADES, grade)}</select>
          </div>
          <div class="field">
            <label for="fterm">الترم</label>
            <select class="select" id="fterm" name="term"><option value="">كل الترمات</option>${options(TERMS, term)}</select>
          </div>
          <div class="field">
            <label for="fsort">الترتيب</label>
            <select class="select" id="fsort" name="sort">
              <option value="new" ${sort === 'new' ? 'selected' : ''}>الأحدث</option>
              <option value="views" ${sort === 'views' ? 'selected' : ''}>الأكثر مشاهدة</option>
            </select>
          </div>
          <div class="field" style="flex:0 0 auto; justify-content:flex-end">
            <button class="btn btn-primary" type="submit">تطبيق</button>
          </div>
        </form>
        <div class="results-meta"><span id="resultCount">…</span></div>
        <div class="grid grid-3" id="browseGrid"><div class="skeleton" style="height:190px"></div><div class="skeleton" style="height:190px"></div><div class="skeleton" style="height:190px"></div></div>
      </div>
    </section>`;

  $('#filterForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const p = new URLSearchParams();
    if (f.q.value.trim()) p.set('q', f.q.value.trim());
    if (f.subject.value) p.set('subject', f.subject.value);
    if (f.grade.value) p.set('grade', f.grade.value);
    if (f.term.value) p.set('term', f.term.value);
    if (f.sort.value !== 'new') p.set('sort', f.sort.value);
    location.hash = '#/browse' + (p.toString() ? '?' + p.toString() : '');
  });

  const opts = { q, subject, grade, term, stage, sort };
  const grid = $('#browseGrid');
  const moreWrap = document.createElement('div');
  moreWrap.className = 'mt-16';
  moreWrap.id = 'browseMoreWrap';
  moreWrap.style.textAlign = 'center';
  grid.insertAdjacentElement('afterend', moreWrap);
  let loaded = 0;
  let total = 0;
  const drawMore = () => {
    moreWrap.innerHTML = loaded < total ? '<button class="btn btn-ghost" id="moreNotes">مزيد من المذكرات</button>' : '';
    const b = $('#moreNotes');
    if (b) b.addEventListener('click', async () => {
      b.disabled = true;
      b.textContent = 'بيحمّل…';
      try {
        const rows = await fetchNotes({ ...opts, from: loaded, limit: PAGE_SIZE });
        grid.insertAdjacentHTML('beforeend', rows.map(noteCard).join(''));
        loaded += rows.length;
        $('#resultCount').textContent = `عرض ${num(loaded)} من ${num(total)} مذكرة`;
      } catch (err) { console.error(err); }
      drawMore();
      reveal();
    });
  };
  try {
    total = await countNotes(opts);
    if (!total) {
      $('#resultCount').textContent = 'لا نتائج';
      grid.innerHTML = emptyState('لا توجد نتائج مطابقة', 'جرّب كلمة بحث أخرى أو أزل بعض الفلاتر.', '<a class="btn btn-ghost btn-sm" href="#/browse">إزالة الفلاتر</a>');
    } else {
      const rows = await fetchNotes({ ...opts, from: 0, limit: PAGE_SIZE });
      grid.innerHTML = rows.map(noteCard).join('');
      loaded = rows.length;
      $('#resultCount').textContent = `عرض ${num(loaded)} من ${num(total)} مذكرة`;
      drawMore();
    }
  } catch (err) {
    console.error(err);
    grid.innerHTML = emptyState('تعذّر تحميل النتائج', 'حاول مرة أخرى بعد قليل.');
  }
  reveal();
}


async function viewGrade(grade) {
  markNav('browse');
  viewLoading();
  let notes = [];
  let total = 0;
  let subjects = [];
  try {
    const both = await Promise.all([fetchNotes({ grade, limit: PAGE_SIZE }), countNotes({ grade })]);
    notes = both[0];
    total = both[1];
    const { data: subjRows } = await sb.from('zad_notes').select('subject').eq('status', 'approved').eq('grade', grade).limit(1000);
    subjects = [...new Set((subjRows || []).map((r) => r.subject))];
  } catch (err) { console.error(err); }
  $('#app').innerHTML = `
    <section class="section">
      <div class="container">
        <div class="section-head">
          <div><span class="eyebrow">الصفوف</span><h2>${esc(grade)}</h2><p>اختر المادة اللي عايزها، أو شوف كل مذكرات الصف.</p></div>
        </div>
        ${subjects.length ? `<div class="subj-row">${subjects.map((s) => `<a class="subj-chip" href="#/browse?grade=${encodeURIComponent(grade)}&subject=${encodeURIComponent(s)}">${esc(s)}</a>`).join('')}</div>` : ''}
        <div class="results-meta"><span id="gradeCount">${total ? `عرض ${num(notes.length)} من ${num(total)} مذكرة في ${esc(grade)}` : 'لا مذكرات بعد'}</span></div>
        <div class="grid grid-3" id="gradeGrid">${notes.length ? notes.map(noteCard).join('') : emptyState('لا توجد مذكرات لهذا الصف بعد', 'جرّب صفًا آخر أو تصفّح كل المكتبة.', '<a class="btn btn-ghost btn-sm" href="#/browse">كل المذكرات</a>')}</div>
        <div class="mt-16" id="gradeMoreWrap" style="text-align:center"></div>
      </div>
    </section>`;
  let loaded = notes.length;
  const moreWrap = $('#gradeMoreWrap');
  const drawMore = () => {
    moreWrap.innerHTML = loaded < total ? '<button class="btn btn-ghost" id="moreGrade">مزيد من المذكرات</button>' : '';
    const b = $('#moreGrade');
    if (b) b.addEventListener('click', async () => {
      b.disabled = true;
      b.textContent = 'بيحمّل…';
      try {
        const rows = await fetchNotes({ grade, from: loaded, limit: PAGE_SIZE });
        $('#gradeGrid').insertAdjacentHTML('beforeend', rows.map(noteCard).join(''));
        loaded += rows.length;
        $('#gradeCount').textContent = `عرض ${num(loaded)} من ${num(total)} مذكرة في ${grade}`;
      } catch (err) { console.error(err); }
      drawMore();
      reveal();
    });
  };
  drawMore();
  reveal();
}

const noteDownloadName = (n) => {
  const base = String(n.title || 'مذكرة').replace(/[\\/:*?"<>|\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 90) || 'مذكرة';
  const ext = (fileExt(n.file_name || n.file_path || '') || 'pdf').toLowerCase();
  return base + '.' + ext;
};

async function viewNote(id) {
  markNav('browse');
  viewLoading();
  let n;
  try { n = await fetchNote(id); }
  catch (err) { console.error(err); }
  if (!n) {
    $('#app').innerHTML = `<section class="section"><div class="container">${emptyState('المذكرة غير متاحة', 'ربما حُذفت أو لم تُعتمد بعد.', '<a class="btn btn-primary btn-sm" href="#/browse">رجوع للمكتبة</a>')}</div></section>`;
    return;
  }
  const url = noteFileUrl(n);
  const fileUrl = PREVIEW_MODE ? null : url;
  let preview = '<div class="no-preview">لا يوجد معاينة لهذا النوع من الملفات — استخدم زر التحميل.</div>';
  if (PREVIEW_MODE) {
    preview = `<div class="no-preview"><b>نسخة معاينة</b><p style="margin:10px 0 0">المعاينة دي لعرض شكل الموقع ومحتواه. تحميل المذكرات هيتاح بعد اعتماد النشر.</p></div>`;
  } else if (n.kind === 'link') {
    preview = `<div class="no-preview">
      <p style="margin-bottom:16px">هذه المذكرة منشورة كرابط خارجي.</p>
      <a class="btn btn-primary" href="${esc(url)}" target="_blank" rel="noopener">فتح الرابط</a>
    </div>`;
  } else if (fileUrl && isPdf(n)) {
    preview = window.innerWidth > 900
      ? `<iframe src="${esc(fileUrl)}#view=FitH" title="معاينة المذكرة" loading="lazy"></iframe>`
      : `<div class="pdf-card"><span class="pdf-ico">PDF</span><b>${esc(n.title)}</b><p>المذكرة جاهزة للتحميل — دوس على الزر تحت.</p><a class="btn btn-primary" href="${esc(fileUrl)}" target="_blank" rel="noopener">فتح المذكرة</a></div>`;
  } else if (fileUrl && isImage(n)) {
    preview = `<img src="${esc(fileUrl)}" alt="${esc(n.title)}" loading="lazy" />`;
  }

  $('#app').innerHTML = `
    <section class="detail-hero">
      <div class="container">
        <div class="crumbs"><a href="#/">الرئيسية</a><span>/</span><a href="#/browse?grade=${encodeURIComponent(n.grade)}">${esc(n.grade)}</a><span>/</span>${n.term ? `<a href="#/browse?grade=${encodeURIComponent(n.grade)}&term=${encodeURIComponent(n.term)}">${esc(n.term)}</a><span>/</span>` : ''}<a href="#/browse?subject=${encodeURIComponent(n.subject)}">${esc(n.subject)}</a></div>
        <div class="detail-grid">
          <div class="detail-main">
            <h1>${esc(n.title)}</h1>
            <div class="detail-meta">
              <span class="tag tag-subject">${esc(n.subject)}</span>
              <span class="tag tag-grade">${esc(n.grade)}</span>
              ${n.term ? `<span class="tag tag-term">${esc(n.term)}</span>` : ''}
              <span class="tag ${n.kind === 'link' ? 'tag-link' : 'tag-file'}">${n.kind === 'link' ? 'رابط خارجي' : esc((fileExt(n.file_name || '') || 'ملف').toUpperCase())}</span>
            </div>
            <p class="detail-desc">${esc(n.description || 'مذكرة تعليمية جاهزة للتحميل.')}</p>
            <div class="preview">${preview}</div>
          </div>
          <aside>
            <div class="side-card">
              <h3>تفاصيل المذكرة</h3>
              <div class="kv"><span>أضافها</span><b><a href="#/teacher/${encodeURIComponent(n.uploader_name || 'فريق زاد المعرفة')}">${esc(n.uploader_name || 'فريق زاد المعرفة')}</a></b></div>
              ${n.source_url ? `<div class="kv"><span>المصدر</span><b><a href="${esc(n.source_url)}" target="_blank" rel="noopener">${esc(n.source_name || 'الرابط الأصلي')}</a></b></div>` : ''}
              ${n.license_url ? `<div class="kv"><span>الترخيص</span><b><a href="${esc(n.license_url)}" target="_blank" rel="noopener">${esc(n.license_name || 'عرض الترخيص')}</a></b></div>` : ''}
              ${n.term ? `<div class="kv"><span>الترم</span><b>${esc(n.term)}</b></div>` : ''}
              <div class="kv"><span>تاريخ النشر</span><b>${esc(fmtDate(n.reviewed_at || n.created_at))}</b></div>
              ${n.file_size ? `<div class="kv"><span>حجم الملف</span><b>${esc(fmtSize(n.file_size))}</b></div>` : ''}
              <div class="kv"><span>المشاهدات</span><b>${num(n.views)}</b></div>
              <div class="kv"><span>التحميلات</span><b>${num(n.downloads)}</b></div>
            </div>
            <div class="side-card">
              ${PREVIEW_MODE
                ? '<button class="btn btn-primary btn-block" disabled title="يتاح بعد النشر">التحميل يتاح بعد النشر</button>'
                : (url ? `<a class="btn btn-primary btn-block" id="openNote" href="${esc(url)}" target="_blank" rel="noopener" data-id="${esc(n.id)}">${n.kind === 'link' ? 'فتح الرابط' : 'تحميل المذكرة'}</a>` : '<p class="muted">لا يوجد ملف مرفق.</p>')}
              ${PREVIEW_MODE ? '' : '<a class="btn btn-ghost btn-block mt-8" href="#/upload">ارفع مذكرة مثلها</a>'}
            </div>
          </aside>
        </div>
      </div>
    </section>
    <section class="section-tight"><div class="container" id="rateWrap"></div></section>
    <section class="section-tight"><div class="container" id="relatedWrap"></div></section>`;

  const openBtn = $('#openNote');
  if (openBtn) openBtn.addEventListener('click', async (ev) => {
    sb.rpc('zad_download', { note_id: n.id }).then(() => {}, () => {});
    if (n.kind === 'link' || !url) return;
    ev.preventDefault();
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error('dl');
      const blob = await res.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = noteDownloadName(n);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch (e) {
      window.open(url, '_blank', 'noopener');
    }
  });

  try {
    if (!sessionStorage.getItem('zad_view_' + n.id)) {
      sessionStorage.setItem('zad_view_' + n.id, '1');
      sb.rpc('zad_view', { note_id: n.id }).then(() => {}, () => {});
    }
  } catch {}

  try {
    const related = (await fetchNotes({ subject: n.subject, limit: 4 })).filter((r) => r.id !== n.id).slice(0, 3);
    if (related.length) {
      $('#relatedWrap').innerHTML = `
        <div class="section-head"><div><span class="eyebrow">من نفس المادة</span><h2>مذكرات مشابهة</h2></div></div>
        <div class="grid grid-3">${related.map(noteCard).join('')}</div>`;
      reveal();
    }
  } catch {}

  renderRateBlock(n);
}

/* ---------- ratings & comments ---------- */
async function loadComments(noteId) {
  try {
    const { data } = await sb.from('zad_comments').select('*').eq('note_id', noteId).eq('status', 'approved').order('created_at', { ascending: false }).limit(50);
    return data || [];
  } catch { return []; }
}

async function loadRatings(noteId) {
  const out = { avg: 0, count: 0, mine: 0 };
  try {
    const { data } = await sb.from('zad_note_ratings').select('*').eq('note_id', noteId);
    const rows = data || [];
    out.count = rows.length;
    if (rows.length) out.avg = Math.round((rows.reduce((t, r) => t + r.stars, 0) / rows.length) * 10) / 10;
    if (state.session) {
      const mine = rows.find((r) => r.user_id === state.session.user.id);
      if (mine) out.mine = mine.stars;
    }
  } catch {}
  return out;
}

function starsMarkup(value, size) {
  let out = '';
  for (let i = 1; i <= 5; i++) out += `<span class="${i <= Math.round(value) ? 'on' : ''}">★</span>`;
  return `<span class="stars ${size || ''}">${out}</span>`;
}

async function renderRateBlock(n) {
  const wrap = $('#rateWrap');
  if (!wrap) return;
  const [r, comments] = await Promise.all([loadRatings(n.id), loadComments(n.id)]);
  const live = $('#rateWrap');
  if (!live) return;
  live.innerHTML = `
    <div class="section-head"><div><span class="eyebrow">رأي الزوار</span><h2>التقييمات والتعليقات</h2></div></div>
    <div class="rate-grid">
      <div class="rate-card">
        <div class="rate-score">
          <b>${r.count ? r.avg : '—'}</b>
          ${starsMarkup(r.avg)}
          <span>${r.count ? r.count + ' تقييم' : 'لسه مفيش تقييمات'}</span>
        </div>
        <div class="rate-action">
          <p>${state.session ? (r.mine ? 'تقييمك: ' + r.mine + ' من ٥ — تقدر تغيّره' : 'قيّم المذكرة من ١ لـ ٥') : 'سجّل الدخول عشان تقيّم وتعلّق.'}</p>
          ${state.session
            ? `<div class="rate-stars" id="rateStars">${[1,2,3,4,5].map(i => `<button data-star="${i}" class="${i <= (r.mine||0) ? 'on' : ''}" aria-label="${i} من ٥">★</button>`).join('')}</div>`
            : `<a class="btn btn-primary btn-sm" href="#/login?next=${encodeURIComponent('#/note/' + n.id)}">تسجيل الدخول</a>`}
        </div>
      </div>
      <div class="comments">
        <h3>التعليقات (${comments.length})</h3>
        <div class="comment-list">
          ${comments.length ? comments.map((c) => `
            <div class="comment">
              <div class="comment-head"><b>${esc(c.author_name || 'مستخدم')}</b><span>${esc(fmtDate(c.created_at))}</span></div>
              <p>${esc(c.body)}</p>
            </div>`).join('') : '<p class="muted">لسه مفيش تعليقات معتمدة على المذكرة دي.</p>'}
        </div>
        ${state.session ? `
        <form class="comment-form" id="commentForm">
          <textarea class="textarea" id="commentBody" maxlength="1200" placeholder="اكتب تعليقك… هيظهر بعد مراجعة الإدارة."></textarea>
          <button class="btn btn-primary btn-sm" type="submit">أرسل التعليق</button>
        </form>` : ''}
      </div>
    </div>`;

  $$('#rateStars button').forEach((b) => b.addEventListener('click', async () => {
    const stars = Number(b.dataset.star);
    $$('#rateStars button').forEach((x) => x.classList.toggle('on', Number(x.dataset.star) <= stars));
    const { error } = await sb.from('zad_ratings').upsert({ note_id: n.id, user_id: state.session.user.id, stars }, { onConflict: 'note_id,user_id' });
    toast(error ? 'تعذّر حفظ التقييم' : 'شكرًا لتقييمك', error ? 'error' : 'ok');
    if (!error) renderRateBlock(n);
  }));

  const cf = $('#commentForm');
  if (cf) cf.addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = $('#commentBody').value.trim();
    if (body.length < 2) { toast('اكتب تعليق أطول شوية', 'error'); return; }
    const btn = cf.querySelector('button');
    busy(btn, true);
    const { error } = await sb.from('zad_comments').insert({ note_id: n.id, user_id: state.session.user.id, author_name: state.profile?.full_name || state.session.user.email || 'مستخدم', body, status: 'pending' });
    busy(btn, false);
    if (error) { toast('تعذّر إرسال التعليق', 'error'); return; }
    $('#commentBody').value = '';
    toast('تم إرسال تعليقك للمراجعة');
  });
}

function requireAuth(nextHash) {
  if (state.session) return true;
  location.hash = '#/login?next=' + encodeURIComponent(nextHash || '#/upload');
  toast('سجّل الدخول أولًا للمتابعة', 'error');
  return false;
}

async function viewUpload() {
  if (PREVIEW_MODE && !isAdmin()) {
    $('#app').innerHTML = `<section class="section"><div class="container" style="max-width:640px">
      <div class="form-card center">
        <div style="width:64px;height:64px;border-radius:20px;margin:0 auto 18px;display:grid;place-items:center;background:var(--gold-soft);color:#8A6A00;font-size:1.7rem">✦</div>
        <h2>الرفع مقفول في نسخة المعاينة</h2>
        <p class="sub">الموقع لسه في مرحلة المراجعة. باب رفع المذكرات للأعضاء هيفتح بعد اعتماد النشر، وكل مذكرة هتتراجع قبل ما تظهر.</p>
        <a class="btn btn-primary mt-16" href="#/browse">تصفح المذكرات المتاحة</a>
      </div></div></section>`;
    reveal();
    return;
  }
  markNav('upload');
  if (!requireAuth('#/upload')) return;
  $('#app').innerHTML = `
    <section class="section">
      <div class="container" style="max-width:860px">
        <div class="section-head">
          <div><span class="eyebrow">شارك علمك</span><h2>ارفع مذكرة جديدة</h2><p>كل مذكرة تُراجع من الإدارة قبل النشر، وقد تستغرق المراجعة يومًا على الأكثر.</p></div>
        </div>
        <form class="form-card" id="uploadForm">
          <div class="field" style="margin-bottom:20px">
            <label>نوع المذكرة</label>
            <div class="seg" id="kindSeg">
              <button type="button" class="active" data-kind="file">ملف (PDF / صورة)</button>
              <button type="button" data-kind="link">رابط خارجي</button>
            </div>
          </div>

          <div id="fileBlock">
            <div class="drop" id="dropZone">
              <div class="ico">⬆</div>
              <b>اسحب الملف هنا أو اضغط للاختيار</b>
              <span>PDF أو صورة أو Word — بحد أقصى ٢٠ ميجابايت</span>
              <input type="file" id="fileInput" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx,.ppt,.pptx,.zip" hidden />
            </div>
            <div id="filePillWrap"></div>
          </div>

          <div id="linkBlock" hidden>
            <div class="field">
              <label for="linkUrl">رابط المذكرة</label>
              <input class="input" id="linkUrl" name="link_url" type="url" placeholder="https://drive.google.com/…" dir="ltr" />
              <span class="hint">لو المذكرة على درايف أو يوتيوب، ضع الرابط هنا.</span>
            </div>
          </div>

          <div class="form-grid mt-24">
            <div class="field full">
              <label for="title">عنوان المذكرة</label>
              <input class="input" id="title" name="title" required maxlength="120" placeholder="مثال: مذكرة النحو الشاملة — الصف الثالث الثانوي" />
            </div>
            <div class="field full">
              <label for="description">وصف قصير</label>
              <textarea class="textarea" id="description" name="description" maxlength="600" placeholder="اكتب عن محتوى المذكرة: الفصول، عدد الصفحات، وأي شيء يساعد الطالب."></textarea>
            </div>
            <div class="field">
              <label for="subject">المادة</label>
              <select class="select" id="subject" name="subject" required><option value="">اختر المادة</option>${options(SUBJECTS, '')}</select>
            </div>
            <div class="field">
              <label for="grade">الصف</label>
              <select class="select" id="grade" name="grade" required><option value="">اختر الصف</option>${options(GRADES, '')}</select>
            </div>
            <div class="field">
              <label for="term">الترم</label>
              <select class="select" id="term" name="term" required><option value="">اختر الترم</option>${options(TERMS, '')}</select>
            </div>
            <div class="field">
              <label for="srcName">اسم المصدر (اختياري)</label>
              <input class="input" id="srcName" name="source_name" maxlength="80" placeholder="لو المذكرة مش من إعدادك" />
            </div>
            <div class="field">
              <label for="srcUrl">لينك المصدر (اختياري)</label>
              <input class="input" id="srcUrl" name="source_url" type="url" dir="ltr" placeholder="https://" />
            </div>
            <div class="full">
              <button class="btn btn-primary btn-lg btn-block" type="submit" id="submitNote">إرسال للمراجعة</button>
              <p class="hint mt-8" style="text-align:center">بإرسالك المذكرة تقرّ بأنها من عملك أو مسموح بنشرها مجانًا.</p>
            </div>
          </div>
        </form>
      </div>
    </section>`;

  let kind = 'file';
  let file = null;
  const seg = $('#kindSeg');
  seg.addEventListener('click', (e) => {
    const b = e.target.closest('button[data-kind]');
    if (!b) return;
    kind = b.dataset.kind;
    $$('button', seg).forEach((x) => x.classList.toggle('active', x === b));
    $('#fileBlock').hidden = kind !== 'file';
    $('#linkBlock').hidden = kind !== 'link';
  });

  const drop = $('#dropZone');
  const input = $('#fileInput');
  const setFile = (f) => {
    file = f || null;
    $('#filePillWrap').innerHTML = f
      ? `<div class="file-pill"><span>${esc(f.name)} · ${esc(fmtSize(f.size))}</span><button type="button" class="btn btn-quiet btn-sm" id="clearFile">إزالة</button></div>`
      : '';
    if (f) $('#clearFile').addEventListener('click', (e) => { e.stopPropagation(); input.value = ''; setFile(null); });
  };
  drop.addEventListener('click', () => input.click());
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault(); drop.classList.remove('over');
    if (e.dataTransfer.files?.[0]) setFile(e.dataTransfer.files[0]);
  });
  input.addEventListener('change', () => setFile(input.files?.[0]));

  $('#uploadForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#submitNote');
    const f = e.target;
    const title = f.title.value.trim();
    const description = f.description.value.trim();
    const subject = f.subject.value;
    const grade = f.grade.value;
    const term = f.term.value;
    const linkUrl = $('#linkUrl').value.trim();

    if (!title || !subject || !grade || !term) { toast('اكمل العنوان والمادة والصف والترم', 'error'); return; }
    if (kind === 'file' && !file) { toast('اختر ملف المذكرة', 'error'); return; }
    if (kind === 'link' && !/^https?:\/\/.+/i.test(linkUrl)) { toast('ضع رابطًا صحيحًا يبدأ بـ http', 'error'); return; }
    if (file && file.size > 20 * 1024 * 1024) { toast('حجم الملف أكبر من ٢٠ ميجابايت', 'error'); return; }

    busy(btn, true);
    try {
      let filePath = null, fileName = null, fileSize = null;
      if (kind === 'file') {
        const ext = fileExt(file.name) || 'bin';
        const safe = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const path = `pending/${state.session.user.id}/${safe}`;
        const { error: upErr } = await sb.storage.from(BUCKET).upload(path, file, { cacheControl: '3600', upsert: false, contentType: file.type || undefined });
        if (upErr) throw upErr;
        filePath = path; fileName = file.name; fileSize = file.size;
      }
      const { error } = await sb.from('zad_notes').insert({
        title, description, subject, grade, term,
        kind,
        file_path: kind === 'file' ? filePath : null,
        file_name: kind === 'file' ? fileName : null,
        file_size: kind === 'file' ? fileSize : null,
        link_url: kind === 'link' ? linkUrl : null,
        uploader_id: state.session.user.id,
        uploader_name: state.profile?.full_name || state.session.user.email || '',
        source_name: ($('#srcName') && $('#srcName').value.trim()) || null,
        source_url: ($('#srcUrl') && $('#srcUrl').value.trim()) || null,
        status: 'pending'
      });
      if (error) throw error;
      $('#app').innerHTML = `
        <section class="section"><div class="container" style="max-width:620px">
          <div class="form-card center">
            <div style="width:64px;height:64px;border-radius:20px;margin:0 auto 18px;display:grid;place-items:center;background:var(--ok-soft);color:var(--ok);font-size:1.8rem">✓</div>
            <h2>تم إرسال مذكرتك للمراجعة</h2>
            <p class="sub">شكرًا لك. ستظهر المذكرة للجميع بعد اعتمادها من الإدارة.</p>
            <a class="btn btn-primary" href="#/my">مذكراتي</a>
            <a class="btn btn-ghost" href="#/browse">تصفح المذكرات</a>
          </div>
        </div></section>`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error(err);
      const msg = /row-level security/i.test(err.message || '') ? 'تعذّر الحفظ — تأكد من تسجيل الدخول.' : (err.message || 'حدث خطأ، حاول مرة أخرى.');
      toast(msg, 'error');
      busy(btn, false);
    }
  });
}

async function viewMy() {
  markNav('my');
  if (!requireAuth('#/my')) return;
  viewLoading();
  let notes = [];
  try {
    const { data, error } = await sb.from('zad_notes').select('*').eq('uploader_id', state.session.user.id).order('created_at', { ascending: false });
    if (error) throw error;
    notes = data || [];
  } catch (err) { console.error(err); }

  const statusLabel = { pending: 'قيد المراجعة', approved: 'منشورة', rejected: 'مرفوضة', hidden: 'مخفية' };
  $('#app').innerHTML = `
    <section class="section">
      <div class="container">
        <div class="section-head">
          <div><span class="eyebrow">حسابي</span><h2>مذكراتي</h2><p>تابع حالة كل مذكرة أرسلتها.</p></div>
          <a class="btn btn-primary btn-sm" href="#/upload">ارفع مذكرة</a>
        </div>
        ${notes.length ? `<div class="admin-list">${notes.map((n) => `
          <div class="admin-row">
            <div class="info">
              <b>${esc(n.title)}</b>
              <small>${esc(n.subject)} · ${esc(n.grade)} · ${esc(fmtDate(n.created_at))}</small>
              ${n.status === 'rejected' && n.reject_reason ? `<small style="color:var(--danger); display:block; margin-top:6px">سبب الرفض: ${esc(n.reject_reason)}</small>` : ''}
            </div>
            <span class="status-badge status-${esc(n.status)}">${statusLabel[n.status] || n.status}</span>
            <div class="actions">
              ${n.status === 'approved' ? `<a class="btn btn-ghost btn-sm" href="#/note/${esc(n.id)}">عرض</a>` : ''}
              ${n.status !== 'approved' ? `<button class="btn btn-danger btn-sm" data-del="${esc(n.id)}">حذف</button>` : ''}
            </div>
          </div>`).join('')}</div>`
        : emptyState('لم ترفع أي مذكرة بعد', 'شارك أول مذكرة ليستفيد منها زملاؤك.', '<a class="btn btn-primary btn-sm" href="#/upload">ارفع مذكرة</a>')}
      </div>
    </section>`;

  $$('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    if (!confirm('حذف المذكرة نهائيًا؟')) return;
    const { error } = await sb.from('zad_notes').delete().eq('id', b.dataset.del);
    if (error) { toast('تعذّر الحذف', 'error'); return; }
    toast('تم الحذف');
    viewMy();
  }));
}

async function viewAdmin(params) {
  markNav('admin');
  if (!state.session) { location.hash = '#/login?next=' + encodeURIComponent('#/admin'); return; }
  if (!isAdmin()) {
    $('#app').innerHTML = `<section class="section"><div class="container">${emptyState('هذه الصفحة للإدارة فقط', 'لوحة الإدارة متاحة لحساب المشرف.', '<a class="btn btn-primary btn-sm" href="#/">الرئيسية</a>')}</div></section>`;
    return;
  }
  const tab = params.get('tab') || 'pending';
  viewLoading();
  let notes = [], users = [], messages = [], comments = [];
  try {
    if (tab === 'comments') {
      const { data } = await sb.from('zad_comments').select('*').order('created_at', { ascending: false }).limit(200);
      comments = data || [];
    } else if (tab === 'messages') {
      const { data } = await sb.from('zad_messages').select('*').order('created_at', { ascending: false }).limit(200);
      messages = data || [];
    } else if (tab === 'users') {
      const { data } = await sb.from('zad_profiles').select('*').order('created_at', { ascending: false });
      users = data || [];
    } else {
      let qy = sb.from('zad_notes').select('*').order('created_at', { ascending: false }).limit(200);
      if (tab === 'pending') qy = qy.eq('status', 'pending');
      if (tab === 'approved') qy = qy.eq('status', 'approved');
      if (tab === 'rejected') qy = qy.eq('status', 'rejected');
      const { data, error } = await qy;
      if (error) throw error;
      notes = data || [];
    }
    const { count: pendingCount } = await sb.from('zad_notes').select('id', { count: 'exact', head: true }).eq('status', 'pending');
    $('#pendingBadge') && ($('#pendingBadge').textContent = pendingCount ?? '');

    const statusLabel = { pending: 'قيد المراجعة', approved: 'منشورة', rejected: 'مرفوضة', hidden: 'مخفية' };
    $('#app').innerHTML = `
      <section class="section">
        <div class="container">
          <div class="admin-head">
            <div><span class="eyebrow">لوحة الإدارة</span><h2>إدارة زاد المعرفة</h2><p>راجع المذكرات، اعتمدها، وأدر المشتركين.</p></div>
            <a class="btn btn-ghost btn-sm" href="#/">عرض الموقع</a>
          </div>
          <div class="tabs" id="adminTabs">
            <button data-tab="pending" class="${tab === 'pending' ? 'active' : ''}">قيد المراجعة<span class="count">${num(pendingCount ?? 0)}</span></button>
            <button data-tab="approved" class="${tab === 'approved' ? 'active' : ''}">المنشورة</button>
            <button data-tab="rejected" class="${tab === 'rejected' ? 'active' : ''}">المرفوضة</button>
            <button data-tab="all" class="${tab === 'all' ? 'active' : ''}">كل المذكرات</button>
            <button data-tab="users" class="${tab === 'users' ? 'active' : ''}">المستخدمون</button>
            <button data-tab="comments" class="${tab === 'comments' ? 'active' : ''}">التعليقات</button>
            <button data-tab="messages" class="${tab === 'messages' ? 'active' : ''}">الرسائل</button>
          </div>
          <div class="mt-24" id="adminBody">
            ${tab === 'comments' ? renderCommentsAdmin(comments) : tab === 'messages' ? renderMessages(messages) : tab === 'users' ? renderUsers(users, notes) : renderNotesAdmin(notes, statusLabel, tab)}
          </div>
        </div>
      </section>`;

    $$('#adminTabs button').forEach((b) => b.addEventListener('click', () => { location.hash = '#/admin?tab=' + b.dataset.tab; }));

    $$('[data-approve]').forEach((b) => b.addEventListener('click', async () => {
      busy(b, true);
      const { error } = await sb.from('zad_notes').update({ status: 'approved', reviewed_at: new Date().toISOString(), reject_reason: null }).eq('id', b.dataset.approve);
      if (error) { toast('تعذّر الاعتماد', 'error'); busy(b, false); return; }
      toast('تم اعتماد المذكرة ونشرها');
      viewAdmin(params);
    }));

    $$('[data-reject]').forEach((b) => b.addEventListener('click', () => openRejectModal(b.dataset.reject)));

    $$('[data-hidenote]').forEach((b) => b.addEventListener('click', async () => {
      const { error } = await sb.from('zad_notes').update({ status: 'hidden' }).eq('id', b.dataset.hidenote);
      if (error) { toast('تعذّر الإخفاء', 'error'); return; }
      toast('تم إخفاء المذكرة');
      viewAdmin(params);
    }));
    $$('[data-shownote]').forEach((b) => b.addEventListener('click', async () => {
      const { error } = await sb.from('zad_notes').update({ status: 'approved', reviewed_at: new Date().toISOString() }).eq('id', b.dataset.shownote);
      if (error) { toast('تعذّر الإظهار', 'error'); return; }
      toast('تم إظهار المذكرة');
      viewAdmin(params);
    }));
    $$('[data-editnote]').forEach((b) => b.addEventListener('click', () => {
      const note = notes.find((x) => x.id === b.dataset.editnote);
      if (note) openEditModal(note);
    }));
    $$('[data-delnote]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('حذف المذكرة نهائيًا؟')) return;
      const { error } = await sb.from('zad_notes').delete().eq('id', b.dataset.delnote);
      if (error) { toast('تعذّر الحذف', 'error'); return; }
      toast('تم حذف المذكرة');
      viewAdmin(params);
    }));
    $$('[data-cmod]').forEach((b) => b.addEventListener('click', async () => {
      const { error } = await sb.from('zad_comments').update({ status: b.dataset.val }).eq('id', b.dataset.cmod);
      if (error) { toast('تعذّر التحديث', 'error'); return; }
      toast('تم تحديث التعليق');
      viewAdmin(params);
    }));
    $$('[data-cdel]').forEach((b) => b.addEventListener('click', async () => {
      const { error } = await sb.from('zad_comments').delete().eq('id', b.dataset.cdel);
      if (error) { toast('تعذّر الحذف', 'error'); return; }
      toast('تم حذف التعليق');
      viewAdmin(params);
    }));
    $$('[data-delmsg]').forEach((b) => b.addEventListener('click', async () => {
      const { error } = await sb.from('zad_messages').delete().eq('id', b.dataset.delmsg);
      if (error) { toast('تعذّر الحذف', 'error'); return; }
      toast('تم حذف الرسالة');
      viewAdmin(params);
    }));
    $$('[data-block]').forEach((b) => b.addEventListener('click', async () => {
      const id = b.dataset.block, val = b.dataset.val === '1';
      const { error } = await sb.from('zad_profiles').update({ is_blocked: val }).eq('id', id);
      if (error) { toast('تعذّر التحديث', 'error'); return; }
      toast(val ? 'تم إيقاف الحساب' : 'تم تفعيل الحساب');
      viewAdmin(params);
    }));
    $$('[data-role]').forEach((b) => b.addEventListener('click', async () => {
      const id = b.dataset.role, val = b.dataset.val;
      const { error } = await sb.from('zad_profiles').update({ role: val }).eq('id', id);
      if (error) { toast('تعذّر التحديث', 'error'); return; }
      toast('تم تحديث الصلاحية');
      viewAdmin(params);
    }));
  } catch (err) {
    console.error(err);
    $('#app').innerHTML = `<section class="section"><div class="container">${emptyState('تعذّر تحميل لوحة الإدارة', err.message || 'حاول مرة أخرى.')}</div></section>`;
  }
}

function renderNotesAdmin(notes, statusLabel, tab) {
  if (!notes.length) {
    return emptyState(
      tab === 'pending' ? 'لا توجد مذكرات قيد المراجعة' : 'لا توجد مذكرات هنا',
      tab === 'pending' ? 'كل شيء مُراجع. أحسنت!' : 'جرّب تبويبًا آخر.'
    );
  }
  return `<div class="admin-list">${notes.map((n) => `
    <div class="admin-row">
      <div class="info">
        <b>${esc(n.title)}</b>
        <small>${esc(n.subject)} · ${esc(n.grade)} · ${esc(n.uploader_name || 'فريق زاد')} · ${esc(fmtDate(n.created_at))}</small>
        ${n.description ? `<small style="display:block; margin-top:4px">${esc(n.description.slice(0, 140))}</small>` : ''}
        ${n.reject_reason ? `<small style="color:var(--danger); display:block; margin-top:4px">سبب الرفض: ${esc(n.reject_reason)}</small>` : ''}
      </div>
      <span class="status-badge status-${esc(n.status)}">${statusLabel[n.status] || n.status}</span>
      <div class="actions">
        <a class="btn btn-ghost btn-sm" href="#/note/${esc(n.id)}" target="_blank" rel="noopener">معاينة</a>
        ${n.status !== 'approved' ? `<button class="btn btn-ok btn-sm" data-approve="${esc(n.id)}">اعتماد</button>` : ''}
        ${n.status !== 'rejected' ? `<button class="btn btn-danger btn-sm" data-reject="${esc(n.id)}">رفض</button>` : ''}
        <button class="btn btn-quiet btn-sm" data-editnote="${esc(n.id)}">تعديل</button>
        ${n.status === 'hidden'
          ? `<button class="btn btn-ok btn-sm" data-shownote="${esc(n.id)}">إظهار</button>`
          : `<button class="btn btn-quiet btn-sm" data-hidenote="${esc(n.id)}">إخفاء</button>`}
        <button class="btn btn-quiet btn-sm" data-delnote="${esc(n.id)}">حذف</button>
      </div>
    </div>`).join('')}</div>`;
}

function renderCommentsAdmin(comments) {
  if (!comments.length) return emptyState('لا توجد تعليقات', 'ستظهر هنا تعليقات الزوار بانتظار الموافقة.');
  return `<div class="admin-list">${comments.map((c) => `
    <div class="admin-row">
      <div class="info">
        <b>${esc(c.author_name || 'مستخدم')} <span class="tag ${c.status === 'approved' ? 'tag-term' : c.status === 'rejected' ? 'tag-file' : 'tag-grade'}">${c.status === 'approved' ? 'معتمد' : c.status === 'rejected' ? 'مرفوض' : 'بانتظار المراجعة'}</span></b>
        <small>${esc(fmtDate(c.created_at))}</small>
        <small style="display:block; margin-top:6px; color:var(--ink-soft)">${esc(c.body)}</small>
      </div>
      <div class="actions">
        ${c.status !== 'approved' ? `<button class="btn btn-ok btn-sm" data-cmod="${esc(c.id)}" data-val="approved">اعتماد</button>` : ''}
        ${c.status !== 'rejected' ? `<button class="btn btn-quiet btn-sm" data-cmod="${esc(c.id)}" data-val="rejected">رفض</button>` : ''}
        <button class="btn btn-danger btn-sm" data-cdel="${esc(c.id)}">حذف</button>
      </div>
    </div>`).join('')}</div>`;
}

function renderMessages(messages) {
  if (!messages.length) return emptyState('لا توجد رسائل', 'ستظهر هنا رسائل صفحة «اتصل بنا».');
  return `<div class="admin-list">${messages.map((m) => `
    <div class="admin-row">
      <div class="info">
        <b>${esc(m.name || 'بدون اسم')} — <span dir="ltr" style="font-weight:400;color:var(--muted)">${esc(m.email || '')}</span></b>
        <small>${esc(fmtDate(m.created_at))}</small>
        <small style="display:block; margin-top:6px; color:var(--ink-soft)">${esc(m.body)}</small>
      </div>
      <div class="actions"><button class="btn btn-danger btn-sm" data-delmsg="${esc(m.id)}">حذف</button></div>
    </div>`).join('')}</div>`;
}

function renderUsers(users) {
  if (!users.length) return emptyState('لا يوجد مستخدمون بعد', 'سيظهر المشتركون هنا بعد تسجيلهم.');
  return `<div class="admin-list">${users.map((u) => `
    <div class="user-row">
      <span class="avatar">${esc(initials(u.full_name || u.email))}</span>
      <div class="meta">
        <b>${esc(u.full_name || 'بدون اسم')}</b>
        <small>${esc(u.email || '')}</small>
      </div>
      ${u.role === 'admin' ? '<span class="pill admin">مشرف</span>' : '<span class="pill">مشترك</span>'}
      ${u.is_blocked ? '<span class="pill blocked">موقوف</span>' : ''}
      <div class="actions">
        <button class="btn btn-quiet btn-sm" data-role="${esc(u.id)}" data-val="${u.role === 'admin' ? 'member' : 'admin'}">${u.role === 'admin' ? 'إلغاء الإشراف' : 'ترقية لمشرف'}</button>
        <button class="btn ${u.is_blocked ? 'btn-ok' : 'btn-danger'} btn-sm" data-block="${esc(u.id)}" data-val="${u.is_blocked ? '0' : '1'}">${u.is_blocked ? 'تفعيل' : 'إيقاف'}</button>
      </div>
    </div>`).join('')}</div>`;
}

function openEditModal(n) {
  const root = $('#modalRoot');
  root.hidden = false;
  root.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      <h3>تعديل المذكرة</h3>
      <div class="field"><label>العنوان</label><input class="input" id="edTitle" value="${esc(n.title)}" /></div>
      <div class="field"><label>الوصف</label><textarea class="textarea" id="edDesc">${esc(n.description || '')}</textarea></div>
      <div class="field-row">
        <div class="field"><label>المادة</label><input class="input" id="edSubject" value="${esc(n.subject)}" /></div>
        <div class="field"><label>الصف</label><input class="input" id="edGrade" value="${esc(n.grade)}" /></div>
      </div>
      <div class="field"><label>الترم</label><input class="input" id="edTerm" value="${esc(n.term || '')}" /></div>
      <div class="actions">
        <button class="btn btn-primary" id="edSave">حفظ</button>
        <button class="btn btn-quiet" id="edCancel">إلغاء</button>
      </div>
    </div>`;
  const close = () => { root.hidden = true; root.innerHTML = ''; };
  $('#edCancel').addEventListener('click', close);
  root.addEventListener('click', (e) => { if (e.target === root) close(); });
  $('#edSave').addEventListener('click', async (e) => {
    const title = $('#edTitle').value.trim();
    const subject = $('#edSubject').value.trim();
    const grade = $('#edGrade').value.trim();
    if (!title || !subject || !grade) { toast('العنوان والمادة والصف مطلوبين', 'error'); return; }
    busy(e.currentTarget, true);
    const { error } = await sb.from('zad_notes').update({
      title, description: $('#edDesc').value.trim(), subject, grade, term: $('#edTerm').value.trim()
    }).eq('id', n.id);
    if (error) { toast('تعذّر الحفظ', 'error'); busy(e.currentTarget, false); return; }
    close();
    toast('تم حفظ التعديلات');
    viewAdmin(new URLSearchParams(location.hash.split('?')[1] || ''));
  });
}

function openRejectModal(noteId) {
  const root = $('#modalRoot');
  root.hidden = false;
  root.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="rejTitle">
      <h3 id="rejTitle">رفض المذكرة</h3>
      <p>اكتب سبب الرفض ليظهر لصاحب المذكرة.</p>
      <div class="field">
        <label for="rejReason">سبب الرفض</label>
        <textarea class="textarea" id="rejReason" placeholder="مثال: الملف غير واضح، أو المحتوى مكرر."></textarea>
      </div>
      <div class="actions">
        <button class="btn btn-danger" id="rejConfirm">تأكيد الرفض</button>
        <button class="btn btn-quiet" id="rejCancel">إلغاء</button>
      </div>
    </div>`;
  const close = () => { root.hidden = true; root.innerHTML = ''; };
  $('#rejCancel').addEventListener('click', close);
  root.addEventListener('click', (e) => { if (e.target === root) close(); });
  $('#rejConfirm').addEventListener('click', async (e) => {
    const reason = $('#rejReason').value.trim();
    if (!reason) { toast('اكتب سبب الرفض', 'error'); return; }
    busy(e.currentTarget, true);
    const { error } = await sb.from('zad_notes').update({ status: 'rejected', reject_reason: reason, reviewed_at: new Date().toISOString() }).eq('id', noteId);
    if (error) { toast('تعذّر الرفض', 'error'); busy(e.currentTarget, false); return; }
    close();
    toast('تم رفض المذكرة');
    viewAdmin(new URLSearchParams(location.hash.split('?')[1] || ''));
  });
}

function viewAuth(mode, params) {
  markNav('');
  const next = params.get('next') || '#/';
  const isSignup = mode === 'signup';
  $('#app').innerHTML = `
    <div class="auth-wrap">
      <div class="auth-card">
        <h1>${isSignup ? 'حساب جديد على زاد' : 'تسجيل الدخول'}</h1>
        <p class="sub">${isSignup ? 'حساب مجاني بالكامل — يُمكّنك من رفع المذكرات ومتابعتها.' : 'أهلًا بعودتك. سجّل الدخول لمتابعة مذكراتك.'}</p>
        <form id="authForm">
          ${isSignup ? `<div class="field"><label for="fullName">الاسم</label><input class="input" id="fullName" name="full_name" required maxlength="80" placeholder="اسمك الكامل" /></div>` : ''}
          <div class="field"><label for="email">البريد الإلكتروني</label><input class="input" id="email" name="email" type="email" required dir="ltr" placeholder="you@example.com" /></div>
          <div class="field"><label for="password">كلمة المرور</label><input class="input" id="password" name="password" type="password" required minlength="6" dir="ltr" placeholder="••••••••" /></div>
          <button class="btn btn-primary btn-block btn-lg mt-8" type="submit" id="authBtn">${isSignup ? 'إنشاء الحساب' : 'دخول'}</button>
        </form>
        <div class="auth-foot">
          ${isSignup ? 'عندك حساب؟ <a href="#/login">تسجيل الدخول</a>' : 'ما عندكش حساب؟ <a href="#/signup">أنشئ حسابًا مجانيًا</a>'}
        </div>
      </div>
    </div>`;

  $('#authForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#authBtn');
    const f = e.target;
    const email = f.email.value.trim();
    const password = f.password.value;
    busy(btn, true);
    try {
      if (isSignup) {
        const fullName = f.full_name.value.trim();
        const { data, error } = await sb.auth.signUp({ email, password, options: { data: { full_name: fullName } } });
        if (error) throw error;
        if (!data.session) {
          const { error: e2 } = await sb.auth.signInWithPassword({ email, password });
          if (e2) throw e2;
        }
        await loadSession();
        toast('أهلًا بك في زاد المعرفة 🌿');
      } else {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
        await loadSession();
        toast('تم تسجيل الدخول');
      }
      renderHeader();
      location.hash = next.startsWith('#') ? next : '#/';
    } catch (err) {
      console.error(err);
      const m = err.message || '';
      let msg = 'حدث خطأ، حاول مرة أخرى.';
      if (/Invalid login credentials/i.test(m)) msg = 'البريد أو كلمة المرور غير صحيحة.';
      else if (/already registered|User already registered/i.test(m)) msg = 'هذا البريد مسجل بالفعل — جرّب تسجيل الدخول.';
      else if (/Password should be/i.test(m)) msg = 'كلمة المرور قصيرة — ٦ أحرف على الأقل.';
      else if (/Email not confirmed/i.test(m)) msg = 'البريد لم يُفعّل بعد.';
      else if (/rate limit|too many/i.test(m)) msg = 'محاولات كثيرة — انتظر قليلًا ثم حاول.';
      else if (m) msg = m;
      toast(msg, 'error');
      busy(btn, false);
    }
  });
}


/* ---------- teacher page ---------- */
async function viewTeacher(name) {
  markNav('browse');
  viewLoading();
  let notes = [];
  try {
    const { data, error } = await sb.from('zad_notes').select('*').eq('uploader_name', name).eq('status', 'approved').order('created_at', { ascending: false });
    if (error) throw error;
    notes = data || [];
  } catch (err) { console.error(err); }

  const subjects = [...new Set(notes.map((n) => n.subject))];
  $('#app').innerHTML = `
    <section class="section-tight">
      <div class="container">
        <div class="crumbs"><a href="#/">الرئيسية</a><span>/</span><a href="#/browse">المذكرات</a><span>/</span><span>${esc(name)}</span></div>
        <div class="teacher-head">
          <span class="avatar xl">${esc(initials(name))}</span>
          <div>
            <h1>${esc(name)}</h1>
            <p class="muted">${num(notes.length)} مذكرة منشورة${subjects.length ? ' · ' + subjects.slice(0, 4).map(esc).join(' · ') : ''}</p>
          </div>
        </div>
        <div class="grid grid-3 mt-24">
          ${notes.length ? notes.map(noteCard).join('') : emptyState('لا توجد مذكرات منشورة لهذا الاسم', 'قد تكون المذكرات ما زالت قيد المراجعة.')}
        </div>
      </div>
    </section>`;
  reveal();
}

/* ---------- static pages ---------- */
const PAGES = {
  about: {
    title: 'من نحن؟',
    body: `
      <p>«زاد المعرفة» منصة تعليمية مجانية تجمع مذكرات وملخصات المعلمين والطلاب في مكان واحد، مرتبة حسب الصف والترم والمادة، ليصل كل طالب إلى ما يحتاجه في دقيقة.</p>
      <p>الفكرة بسيطة: العلم يزيد لما يتشارك. أي معلم أو طالب يقدر يرفع مذكرته، ونحن نراجعها قبل النشر حتى تصل للطلاب نظيفة وواضحة.</p>
      <h2>مبادئنا</h2>
      <ul>
        <li><b>مجاني بالكامل:</b> لا اشتراكات ولا إعلانات ولا ملفات مدفوعة.</li>
        <li><b>مراجعة قبل النشر:</b> كل مذكرة تمر على مراجعة للتأكد من سلامتها وجودتها.</li>
        <li><b>احترام الحقوق:</b> لا ننشر مذكرات منسوخة من مواقع أو كتب دون إذن، ونحذف أي محتوى يخالف ذلك.</li>
        <li><b>صدقة علم:</b> المنصة صدقة جارية لكل من شارك علمًا نافعًا.</li>
      </ul>`
  },
  contact: {
    title: 'اتصل بنا',
    body: `
      <p>عندك سؤال، أو مذكرة تريد رفعها ولم تستطع، أو ملاحظة على محتوى؟ اكتب لنا وسنرد عليك في أقرب وقت.</p>`
  },
  privacy: {
    title: 'سياسة الخصوصية',
    body: `
      <p>نحترم خصوصيتك ونحتفظ بأقل قدر ممكن من البيانات.</p>
      <h2>ما نجمعه</h2>
      <ul><li>الاسم والبريد الإلكتروني عند إنشاء الحساب.</li><li>المذكرات التي ترفعها وبياناتها (العنوان، الوصف، المادة، الصف).</li><li>عدّاد مشاهدات وتحميلات لكل مذكرة، بدون تتبع شخصي.</li></ul>
      <h2>كيف نستخدمه</h2>
      <ul><li>لعرض اسمك بجوار المذكرة التي رفعتها.</li><li>لتمكينك من متابعة حالة مذكراتك.</li><li>لا نبيع بياناتك ولا نشاركها مع أي طرف ثالث.</li></ul>
      <h2>حذف البيانات</h2>
      <p>يمكنك حذف مذكراتك غير المنشورة من صفحة «مذكراتي»، ويمكنك طلب حذف حسابك بالتواصل معنا.</p>`
  },
  terms: {
    title: 'اتفاقية الاستخدام',
    body: `
      <p>باستخدامك «زاد المعرفة» فإنك توافق على الآتي:</p>
      <ul>
        <li>أن كل مذكرة ترفعها من عملك أو لديك حق نشرها مجانًا.</li>
        <li>عدم رفع محتوى مخالف للقانون أو مسيء أو منسوخ من مصدر محمي الحقوق.</li>
        <li>أن الإدارة تحق في رفض أو حذف أي مذكرة تخالف هذه الشروط دون إشعار مسبق.</li>
        <li>أن المحتوى يُقدَّم للاستفادة التعليمية، والإدارة غير مسؤولة عن أي استخدام خارج هذا الغرض.</li>
      </ul>`
  }
};

function viewStaticPage(slug) {
  markNav('');
  const page = PAGES[slug] || PAGES.about;
  const contactForm = slug === 'contact' ? `
    <form class="form-card mt-24" id="contactForm" style="max-width:620px">
      <h2>أرسل رسالة</h2>
      <p class="sub">سنقرأ رسالتك ونرد على بريدك.</p>
      <div class="form-grid">
        <div class="field"><label for="cName">الاسم</label><input class="input" id="cName" required maxlength="80" /></div>
        <div class="field"><label for="cEmail">البريد الإلكتروني</label><input class="input" id="cEmail" type="email" required dir="ltr" /></div>
        <div class="field full"><label for="cBody">رسالتك</label><textarea class="textarea" id="cBody" required maxlength="1500"></textarea></div>
        <div class="full"><button class="btn btn-primary btn-block" type="submit" id="cSend">إرسال</button></div>
      </div>
    </form>` : '';
  $('#app').innerHTML = `
    <section class="section">
      <div class="container prose-wrap">
        <span class="eyebrow">زاد المعرفة</span>
        <h1>${esc(page.title)}</h1>
        <div class="prose">${page.body}</div>
        ${contactForm}
      </div>
    </section>`;
  const form = $('#contactForm');
  if (form) form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#cSend');
    busy(btn, true);
    const { error } = await sb.from('zad_messages').insert({ name: $('#cName').value.trim(), email: $('#cEmail').value.trim(), body: $('#cBody').value.trim() });
    if (error) { toast('تعذّر الإرسال، حاول مرة أخرى', 'error'); busy(btn, false); return; }
    form.reset();
    busy(btn, false);
    toast('وصلتنا رسالتك، شكرًا لك');
  });
}

/* ---------- reveal ---------- */
function reveal() {
  /* الظهور بالأنيميشن CSS فقط: مفيش أي حالة تخلي المحتوى مخفي لو الجافاسكريبت اتأخر */
  $$('.reveal').forEach((el, i) => {
    if (!el.style.animationDelay) el.style.animationDelay = `${Math.min(i * 45, 270)}ms`;
    el.classList.add('in');
  });
}

/* ---------- router ---------- */
async function route() {
  const raw = location.hash.replace(/^#\/?/, '');
  const [pathPart, queryPart] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  const params = new URLSearchParams(queryPart || '');
  $('#mainNav')?.classList.remove('open');
  $('#menuBtn')?.setAttribute('aria-expanded', 'false');
  window.scrollTo({ top: 0 });
  document.body.dataset.route = (!parts.length || !['browse','note','upload','my','admin','teacher','page','login','signup','grade'].includes(parts[0])) ? 'home' : parts[0];
  if (!parts.length) return viewHome();
  switch (parts[0]) {
    case 'browse': return viewBrowse(params);
    case 'grade': return viewGrade(decodeURIComponent(parts[1] || ''));
    case 'note': return viewNote(parts[1]);
    case 'upload': return viewUpload();
    case 'my': return viewMy();
    case 'admin': return viewAdmin(params);
    case 'teacher': return viewTeacher(decodeURIComponent(parts[1] || ''));
    case 'page': return viewStaticPage(parts[1] || 'about');
    case 'login': return viewAuth('login', params);
    case 'signup': return viewAuth('signup', params);
    default: return viewHome();
  }
}

/* ---------- boot ---------- */
(async function boot() {
  $('#year').textContent = new Date().getFullYear();
  document.querySelectorAll('.gb-scroll').forEach((el) => { el.scrollLeft = 0; });
  const header = $('#siteHeader');
  window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 8), { passive: true });
  $('#menuBtn').addEventListener('click', () => {
    const nav = $('#mainNav');
    const open = nav.classList.toggle('open');
    $('#menuBtn').setAttribute('aria-expanded', String(open));
  });
  document.addEventListener('click', (e) => {
    const menu = $('#userMenu');
    if (menu && !menu.hidden && !e.target.closest('.user-chip')) menu.hidden = true;
  });

  viewLoading();
  await loadSession();
  renderHeader();
  sb.auth.onAuthStateChange(async (event, session) => {
    state.session = session || null;
    if (session) await loadProfile(); else state.profile = null;
    renderHeader();
    if (event === 'SIGNED_OUT') route();
  });
  window.addEventListener('hashchange', route);
  await route();
})();
