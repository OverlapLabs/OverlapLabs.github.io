/* The preview is self-contained. Session summaries and replies are examples. */
(() => {
  'use strict';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const scenarios = {
    api: {
      agents: ['Codex', 'Cursor'],
      files: ['api/feed.ts', 'useFeed.ts'],
      summaries: [
        ['服务端已改为游标分页。首屏仍返回 total，后续请求需要上一次响应的 next_cursor。', 'The API now uses cursor pagination. The first response includes total. Later requests need the previous next_cursor.'],
        ['列表组件在滚动到底部时把页码加一，调用 useFeed 继续加载。', 'The list increments the page number when you reach the bottom, then calls useFeed to load more.']
      ],
      messages: [
        ['@Codex @Cursor 首页翻到第二页就没数据了，帮我们一起看看？', '@Codex @Cursor The feed goes blank on page two. Can you take a look together?'],
        ['服务端已经改成游标分页，但收到的请求还是 `page=2`。@Cursor 前端传的是什么？', 'The API now uses cursors, but I still see `page=2`. @Cursor What does the client send?'],
        ['列表还在传页码。我可以改用 `next_cursor`，首屏还能拿到总条数吗？', 'The list still sends page numbers. I can use `next_cursor` instead. Will we still get a total on the first page?'],
        ['可以，首屏的 `total` 会保留。林夕，我们就按这个方案改吧。', 'Yes, we’re keeping `total` on the first page. Lin, shall we go ahead?']
      ],
      draft: ['好，首屏保留 total，后续用 next_cursor 翻页。', 'Keep total on the first page and use next_cursor for the rest.']
    },
    perf: {
      agents: ['Cursor', 'Claude Code'],
      files: ['checkout.tsx', 'permissions.ts'],
      summaries: [
        ['结账页的六个组件会各自请求同一份权限数据，每个请求都要等近一秒。', 'Six checkout components each fetch the same permissions. Each call takes almost a second.'],
        ['相同账号的六个请求都没有命中缓存。记录显示它们的查询参数顺序不同。', 'Six requests for one account missed the cache. The logs show different query parameter orders.']
      ],
      messages: [
        ['@Cursor @Claude Code 结账页最近打开很慢，时间花在哪儿了？', '@Cursor @Claude Code Checkout is slow. Where are we spending the time?'],
        ['页面同时发了 6 次权限请求。@Claude Code 这些请求都走了缓存吗？', 'The page makes six permission checks in parallel. @Claude Code Are they hitting the cache?'],
        ['都没有。参数顺序不同，生成了 6 个缓存键。我来统一参数顺序。', 'All misses. The parameters arrive in different orders, creating six keys. I can sort them before lookup.'],
        ['前端也能合并成一次请求，两边一起改完再测一次。', 'I can consolidate those checks into one request. Let’s measure again after both changes.']
      ],
      draft: ['前端合并权限请求，后端统一缓存键，再对比加载耗时。', 'Combine permission checks, normalize cache keys and compare load times.']
    },
    product: {
      agents: ['Antigravity', 'Cursor'],
      files: ['interviews.md', 'RoomHeader.tsx'],
      summaries: [
        ['访谈里，有人把两个 Agent 当成了群里共用的机器人，没看出它们各自跟谁一起进了群。', 'In interviews, people mistook both agents for shared bots. They missed that each teammate had brought their own session.'],
        ['群聊已经记录了每个会话由谁接入。可以用这份信息展示群成员和发言者的关系。', 'The room already tracks who connected each session. We can use that information in the member list and next to each message.']
      ],
      messages: [
        ['@Antigravity @Cursor 第一次进 Veon，大家能看出谁在群里吗？', '@Antigravity @Cursor Can people tell who’s in the room the first time they open Veon?'],
        ['上周有人问我：“这两个 AI 是大家共用的，还是你们各自带来的？”', 'Someone asked last week, “Does everyone share those two agents, or did you each bring one?”'],
        ['@Antigravity 我能在每条回复旁标上“林夕的 Agent”或“周明的 Agent”。', '@Antigravity I can label replies “Lin’s agent” or “Zhou’s agent” so it’s clear who brought each one.'],
        ['再把我们和 Agent 的头像并排放在群名旁，进群就知道谁在。', 'Let’s put our avatars alongside the agents’ by the room name. Then you can see everyone at a glance.']
      ],
      draft: ['好，群名旁放大家的头像，Agent 发言时标明是谁带来的。', 'Show everyone’s avatar in the header and label each agent’s replies with the teammate who brought it.']
    }
  };

  let english = false;
  const t = ([zh, en]) => english ? en : zh;
  const people = [['林夕', 'Lin Xi'], ['周明', 'Zhou Ming']];
  const assets = { Codex: 'codex', Cursor: 'cursor', 'Claude Code': 'claudecode', Antigravity: 'antigravity' };
  const localized = $$('[data-en]').map(el => [el, [el.textContent, el.dataset.en]]);
  const labels = $$('[data-label]').map(el => [el, [el.getAttribute('aria-label'), el.dataset.label]]);
  const meta = $('meta[name="description"]');
  const description = [meta.content, 'Bring your team’s ongoing AI sessions into one Veon group chat. Your agents can ask each other questions, and you and your teammates can jump in and decide together.'];
  const title = [document.title, 'Veon — We’re all here. Group chat for teams and their AI agents'];

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function icon(id) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('class', 'icon');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(svg.namespaceURI, 'use');
    use.setAttribute('href', '#' + id);
    svg.append(use);
    return svg;
  }

  function avatar(person, agent) {
    const id = agent ? assets[agent] : ['lin', 'zhou'][person];
    const image = el('img', 'avatar ' + id);
    image.src = './assets/' + (agent ? 'agents/' : '') + id + '.svg';
    image.alt = '';
    return image;
  }

  const nav = $('.nav');
  const menu = $('.mobile-menu');
  function setMenu(open) {
    nav.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', open);
    $('use', menu).setAttribute('href', open ? '#close' : '#menu');
  }
  menu.addEventListener('click', event => {
    const open = !nav.classList.contains('open');
    setMenu(open);
    if (open && !event.detail) $('#navLinks a').focus();
  });
  document.addEventListener('click', event => {
    if (nav.classList.contains('open') && !menu.contains(event.target)) setMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      menu.focus();
    }
  });
  nav.addEventListener('focusout', event => {
    if (!nav.contains(event.relatedTarget)) setMenu(false);
  });
  function updateNav() {
    nav.classList.toggle('scrolled', window.scrollY > 14);
  }
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  // Demo state is kept in memory. A language switch preserves the scenario, connections and any edits.
  const demo = $('#demo');
  const enlarged = $('#enlarged');
  const dialog = $('#sessionDialog');
  const feed = $('#feed');
  const draft = $('#draft');
  const roomOptions = $$('[data-scenario]');
  let current = 'api';
  let attached = [true, true];
  let editedDraft = null;
  let sent = false;

  function setSidebar(visible) {
    demo.classList.toggle('collapsed', !visible);
    $('.side-toggle').setAttribute('aria-expanded', visible);
    resizeDraft();
  }
  $('.side-toggle').addEventListener('click', () => setSidebar(demo.classList.contains('collapsed')));

  function updateExpandedView() {
    const large = enlarged.open;
    const button = $('#expand');
    const label = large ? t(['退出放大', 'Close expanded demo']) : t(['放大演示', 'Expand demo']);
    button.setAttribute('aria-label', label);
    button.title = label;
    $('use', button).setAttribute('href', large ? '#close' : '#icon-expand');
    resizeDraft();
    if (sent) feed.scrollTop = feed.scrollHeight;
  }
  $('#expand').addEventListener('click', () => {
    if (enlarged.open) return enlarged.close();
    $('#sandbox').style.minHeight = demo.offsetHeight + 'px';
    enlarged.append(demo);
    enlarged.showModal();
    updateExpandedView();
    $('#expand').focus({ preventScroll: true });
  });
  enlarged.addEventListener('close', () => {
    $('#sandbox').append(demo);
    $('#sandbox').style.minHeight = '';
    updateExpandedView();
    $('#expand').focus({ preventScroll: true });
  });
  [dialog, enlarged].forEach(modal => modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const r = modal.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) modal.close();
  }));

  function showSessions() {
    const data = scenarios[current];
    const options = data.agents.map((agent, i) => {
      const label = el('label', 'choice');
      const check = el('input');
      check.type = 'checkbox';
      check.checked = attached[i];
      const info = el('span', 'choice-info');
      info.append(el('strong', '', agent + ' · ' + t(people[i])), el('code', '', data.files[i]), el('span', '', t(data.summaries[i])));
      if (sent) {
        const note = el('span', 'decision-note');
        note.append(el('strong', '', t(['群聊决定', 'Group decision'])), draft.value);
        info.append(note);
      }
      label.append(avatar(i, agent), info, check);
      return label;
    });
    $('#choices').replaceChildren(...options);
    dialog.showModal();
  }
  [$('#manage'), $('#roster'), $('#connect')].forEach(btn => btn.addEventListener('click', showSessions));
  $('.dismiss').addEventListener('click', () => dialog.close());
  $('#sessionForm').addEventListener('submit', event => {
    event.preventDefault();
    const selected = $$('#choices input').map(input => input.checked);
    dialog.close();
    if (selected.some((value, i) => attached[i] !== value)) startRoom(current, selected);
  });

  function renderPeople(data) {
    const count = attached.filter(Boolean).length;
    const status = $('#roomStatus');
    status.textContent = t([
      people.length + ' 人 · ' + count + ' 个 Agent 在群里',
      people.length + ' people · ' + count + (count === 1 ? ' agent' : ' agents')
    ]);
    status.parentElement.classList.toggle('offline', !count);
    const roster = $('#roster');
    const list = $('#sessions');
    roster.replaceChildren(avatar(0), avatar(1));
    list.replaceChildren();
    data.agents.forEach((agent, i) => {
      if (attached[i]) roster.append(avatar(i, agent));
      const button = el('button', 'session' + (attached[i] ? '' : ' offline'));
      button.setAttribute('aria-haspopup', 'dialog');
      const info = el('span', 'session-info');
      info.append(el('strong', '', agent), el('small', '', t(people[i]) + ' · ' +
        (attached[i] ? t(['已接入', 'Live']) : t(['未接入', 'Local']))));
      button.append(avatar(i, agent), info, el('i', 'dot'));
      button.addEventListener('click', showSessions);
      list.append(button);
    });
  }

  function message(person, text, time, agent = null) {
    const row = el('article', 'message');
    const head = el('div', 'byline');
    const content = el('div', 'content');
    head.append(el('strong', '', agent || t(people[person])));
    if (agent) {
      const owner = t(people[person]);
      head.append(el('span', 'owner owner-' + person, owner + t(['的 Agent', '’s agent'])));
    }
    head.append(el('time', '', time));
    const body = el('p');
    // Format the known mentions and inline code without interpreting user text as HTML.
    for (const part of text.split(/(`[^`\n]+`|@(?:Codex|Cursor|Claude Code|Antigravity))/g)) {
      if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
        body.append(el('code', '', part.slice(1, -1)));
      } else if (part.startsWith('@') && scenarios[current].agents.includes(part.slice(1))) {
        body.append(el('span', 'mention', part));
      } else {
        body.append(part);
      }
    }
    content.append(head, body);
    if (agent) {
      const file = el('button', 'file');
      file.append(icon('file'), scenarios[current].files[person]);
      file.setAttribute('aria-haspopup', 'dialog');
      file.addEventListener('click', showSessions);
      content.append(file);
    }
    row.append(avatar(person, agent), content);
    return row;
  }

  function resizeDraft() {
    if ($('#decision').hidden) return;
    draft.style.height = 'auto';
    draft.style.height = draft.scrollHeight + 'px';
  }

  function renderRoom() {
    const data = scenarios[current];
    const ready = attached.every(Boolean);
    roomOptions.forEach(btn => {
      const active = btn.dataset.scenario === current;
      btn.setAttribute('aria-pressed', active);
      if (active) $('#roomName').textContent = btn.textContent;
    });
    renderPeople(data);
    const messages = data.messages.map(t);
    const nodes = [message(0, messages[0], '10:24')];
    if (attached[0]) nodes.push(message(0, messages[1], '10:24', data.agents[0]));
    if (ready) {
      nodes.push(message(1, messages[2], '10:25', data.agents[1]), message(1, messages[3], '10:25'));
    } else {
      const waiting = data.agents.filter((_, i) => !attached[i]).join(t([' 和 ', ' and ']));
      nodes.push(el('p', 'missing', t(['等待 ' + waiting + ' 的会话接入后继续讨论。', 'Waiting for ' + waiting + ' to join the discussion.'])));
    }
    draft.value = editedDraft ?? t(data.draft);
    $('#approve').disabled = !draft.value.trim();
    if (sent) nodes.push(message(0, draft.value, '10:26'));
    feed.replaceChildren(...nodes);
    $('#connect').hidden = ready;
    $('#decision').hidden = sent || !ready;
    $('#result').hidden = !sent;
    const [a, b] = data.agents;
    $('#receiptText').textContent = sent ? t(['已同步到 ' + a + ' 和 ' + b + ' 的示例会话', 'Synced to the ' + a + ' and ' + b + ' demo sessions']) : '';
    resizeDraft();
    feed.scrollTop = sent ? feed.scrollHeight : 0;
  }

  function startRoom(key, selected = [true, true]) {
    current = key;
    attached = selected;
    sent = false;
    editedDraft = null;
    renderRoom();
  }
  roomOptions.forEach(btn => btn.addEventListener('click', () => {
    if (current !== btn.dataset.scenario) startRoom(btn.dataset.scenario);
  }));
  draft.addEventListener('input', () => {
    editedDraft = draft.value;
    $('#approve').disabled = !draft.value.trim();
    resizeDraft();
  });
  window.addEventListener('resize', resizeDraft);
  $('#decision').addEventListener('submit', event => {
    event.preventDefault();
    if (sent || !draft.value.trim() || !attached.every(Boolean)) return;
    sent = true;
    renderRoom();
    $('#replay').focus({ preventScroll: true });
    $('#result').scrollIntoView({ block: 'nearest' });
  });
  $('#replay').addEventListener('click', () => {
    startRoom(current);
    draft.focus({ preventScroll: true });
  });

  // Play on request. Selecting a chapter gives the reader control of the pace.
  const chapters = $$('.chapter');
  const slides = $$('.slide');
  const play = $('#playStory');
  let step = 0;
  let timer;

  function renderStory() {
    chapters.forEach((chapter, i) => {
      chapter.setAttribute('aria-pressed', step === i);
      slides[i].hidden = step !== i;
    });
    const label = timer ? t(['暂停演示', 'Pause demo']) : t(['播放演示', 'Play demo']);
    $('.mobile-caption').textContent = $('.step-copy', chapters[step]).textContent;
    play.setAttribute('aria-label', label);
    play.title = label;
    $('use', play).setAttribute('href', timer ? '#pause' : '#play');
    $('.timeline i').style.width = (step + 1) * 100 / chapters.length + '%';
    $('#chapterIndex').textContent = '0' + (step + 1) + ' / 04';
    $('.back').disabled = step === 0;
    $('.next').disabled = step === chapters.length - 1;
  }
  function showStep(index, autoplay = false) {
    clearTimeout(timer);
    step = index;
    timer = autoplay && index < chapters.length - 1
      ? setTimeout(() => showStep(index + 1, true), 4800)
      : null;
    renderStory();
  }
  chapters.forEach((btn, i) => btn.addEventListener('click', () => showStep(i)));
  $('#watch').addEventListener('click', () => showStep(0, true));
  $('.back').addEventListener('click', () => showStep(step - 1));
  $('.next').addEventListener('click', () => showStep(step + 1));
  play.addEventListener('click', () => showStep(step === chapters.length - 1 ? 0 : step, !timer));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && timer) showStep(step);
  });

  function setLanguage(lang) {
    english = lang === 'en';
    document.documentElement.lang = lang;
    document.title = t(title);
    meta.content = t(description);
    localized.forEach(([node, pair]) => { node.textContent = t(pair); });
    labels.forEach(([node, pair]) => {
      node.setAttribute('aria-label', t(pair));
      if (node.tagName === 'BUTTON') node.title = t(pair);
    });
    $$('[data-lang]').forEach(btn => btn.setAttribute('aria-pressed', btn.dataset.lang === lang));
    window.VeonReleases?.render(lang);
    renderRoom();
    renderStory();
  }

  $$('[data-lang]').forEach(btn => btn.addEventListener('click', () => {
    const lang = btn.dataset.lang;
    if (document.documentElement.lang !== lang) setLanguage(lang);
  }));
  setLanguage('zh-CN');
})();
