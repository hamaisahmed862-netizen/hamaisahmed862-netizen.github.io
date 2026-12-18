const filters = Array.from(document.querySelectorAll('[data-filter]'));
for (const control of filters) control.addEventListener('click', () => {
  for (const button of filters) button.setAttribute('aria-pressed', String(button === control));
  for (const card of document.querySelectorAll('[data-group]')) {
    card.hidden = control.dataset.filter !== 'all' && card.dataset.group !== control.dataset.filter;
  }
});
document.getElementById('run-demo').addEventListener('click', () => {
  const rows = [{month:'March', amount:100},{month:'March', amount:40},{month:'April', amount:70}];
  const total = rows.filter(row => row.month === 'March').reduce((sum,row) => sum + row.amount, 0);
  document.getElementById('demo-output').textContent = 'Tool result: March sales total = ' + total;
});

const stage = document.querySelector('.story-stage');
const chapters = Array.from(document.querySelectorAll('[data-chapter]'));
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
if (stage && chapters.length === 2) {
  const camera = [[-1,-1,30,60,-40],[-6,3,105,45,22]];
  const captions = [['Sales dashboard','Read the sales pattern'],['Tool-calling agent','Follow the request and result']];
  const keys = ['--cam-x','--cam-y','--cam-z','--cam-rx','--cam-rz'];
  const units = ['cqw','cqw','px','deg','deg'];
  let queued = false;
  let active = -1;
  const update = () => {
    queued = false;
    if (motionPreference.matches) {
      keys.forEach(key => stage.style.removeProperty(key));
      stage.dataset.phase = '0';
      stage.querySelector('[data-scene-label]').textContent = captions[0][0];
      stage.querySelector('[data-scene-detail]').textContent = captions[0][1];
      active = -1;
      return;
    }
    const focus = innerHeight * (innerWidth <= 780 ? .62 : .51);
    const centers = chapters.map(chapter => {
      const r = chapter.getBoundingClientRect();
      return r.top + r.height / 2;
    });
    const raw = Math.max(0, Math.min(1, (focus - centers[0]) / (centers[1] - centers[0])));
    const eased = raw * raw * (3 - 2 * raw);
    for (let i=0;i<keys.length;i++) {
      const start = camera[0][i], end = camera[1][i];
      stage.style.setProperty(keys[i], (start + (end - start) * eased).toFixed(2) + units[i]);
    }
    const next = raw >= .5 ? 1 : 0;
    if (next !== active) {
      active = next;
      stage.dataset.phase = String(next);
      stage.querySelector('[data-scene-label]').textContent = captions[next][0];
      stage.querySelector('[data-scene-detail]').textContent = captions[next][1];
      chapters.forEach((chapter, index) => chapter.classList.toggle('is-active', index === next));
    }
  };
  const schedule = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  };
  addEventListener('scroll', schedule, {passive:true});
  addEventListener('resize', schedule);
  motionPreference.addEventListener('change', schedule);
  schedule();
}
if ('IntersectionObserver' in window && !motionPreference.matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      reveal.unobserve(entry.target);
    }
  }, {threshold:.08});
  document.documentElement.classList.add('motion-ready');
  document.querySelectorAll('.feature,.projects article,.about,.contact').forEach(el => {
    el.classList.add('reveal-target');
    reveal.observe(el);
  });
}

const preview = document.querySelector('.hero-visual[data-preview]');
const scrubber = document.getElementById('preview-scrubber');
const previewButtons = Array.from(document.querySelectorAll('[data-preview-stage]'));
if (preview && scrubber && previewButtons.length === 3) {
  const captions = ['Explore a sales chart','Follow the data pipeline','Focus on the AI chip'];
  const setPreview = value => {
    const i = Number(value);
    if (!Number.isInteger(i) || i < 0 || i >= captions.length) return;
    preview.dataset.preview = String(i);
    scrubber.value = String(i);
    scrubber.setAttribute('aria-valuetext',previewButtons[i].textContent);
    document.getElementById('preview-index').textContent = 'STAGE 0' + (i + 1) + ' / 03';
    document.getElementById('preview-caption').textContent = captions[i];
    for (const [n, button] of previewButtons.entries()) button.setAttribute('aria-pressed',String(i === n));
  };
  for (const button of previewButtons) button.addEventListener('click',() => setPreview(button.dataset.previewStage));
  scrubber.addEventListener('input',() => setPreview(scrubber.value));
}
