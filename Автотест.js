// Открыть страницу научных конференций, вставить весь файл в консоль и нажать Enter.
(() => {
  const topic = 'Научные конференции';
  const clean = text => text.trim().replace(/\s+/gu, ' ');
  const checks = [];
  const record = (id, status, expected, actual) => checks.push({ id, status, expected, actual });

  function isVisible(element) {
    const hasArea = [...element.getClientRects()].some(rect => rect.width > 1 && rect.height > 1);
    if (!hasArea) return false;
    for (let node = element; node; node = node.parentElement) {
      const css = getComputedStyle(node);
      if (node.hidden || css.display === 'none' || css.visibility === 'hidden' ||
          css.visibility === 'collapse' || css.opacity === '0' || css.contentVisibility === 'hidden')
        return false;
    }
    return true;
  }

  const captions = [...document.querySelectorAll('table caption')].map(el => clean(el.textContent));
  if (!captions.length) {
    record('AUTO-01', 'BLOCKED', topic, 'На странице нет элемента table caption');
  } else {
    record('AUTO-01', captions.includes(topic) ? 'PASS' : 'FAIL', topic, captions);
  }

  const headings = [...document.querySelectorAll('h1')].filter(isVisible).map(el => clean(el.innerText));
  const headingExpected = 'Видимый заголовок называет конференции или научно-технические мероприятия';
  if (headings.length !== 1) {
    record('AUTO-02', 'BLOCKED', headingExpected, { visibleHeadingCount: headings.length, headings });
  } else {
    const onTopic = /конференц|научно[-‐‑–— ]техническ[а-яё]*\s+мероприяти/iu.test(headings[0]);
    record('AUTO-02', onTopic ? 'PASS' : 'FAIL', headingExpected, headings[0]);
  }

  const expected = 'Названия организаторов уникальны без учёта регистра, пробелов и пунктуации';
  const select = document.querySelector('select[name="field_organizator_target_id"]');
  if (!select?.options.length) {
    record('AUTO-03', 'BLOCKED', expected, 'Фильтр организатора отсутствует или пуст');
  } else {
    const groups = new Map();
    const duplicatePairs = [];
    let organizerCount = 0;
    for (const option of select.options) {
      if (!option.value || option.value === 'All') continue; // Пункт «Все» не является организатором.
      const label = option.label.trim();
      const key = label.normalize('NFC').toLocaleLowerCase('ru').replace(/[\s\p{P}]+/gu, '');
      const previous = groups.get(key) ?? [];
      for (const other of previous) duplicatePairs.push([other, label]);
      previous.push(label);
      groups.set(key, previous);
      organizerCount++;
    }
    if (!organizerCount) {
      record('AUTO-03', 'BLOCKED', expected, 'В фильтре нет вариантов организаторов');
    } else {
      record('AUTO-03', duplicatePairs.length ? 'FAIL' : 'PASS', expected, { organizerCount, duplicatePairs });
    }
  }
  return checks;
})()
