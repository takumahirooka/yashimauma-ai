(function () {
  'use strict';

  var provider = window.YashimaumaMockProvider;
  var byId = function (id) { return document.getElementById(id); };
  var panel = byId('chat');
  var launcher = byId('launcher');
  var question = byId('question');
  var choices = byId('choices');
  var messages = byId('messages');
  var transcript = document.querySelector('.transcript');
  var viewport = window.visualViewport;
  var hero = byId('hero-open');
  var limit = question.maxLength;
  var pending = null;
  var composing = false;
  var opened = false;
  var parentOrigin = null;
  var categoryButtons = [];

  if (!hero && window.parent !== window && typeof URLSearchParams === 'function') {
    var configuredOrigin = new URLSearchParams(location.search).get('parentOrigin');
    if (configuredOrigin && /^https?:\/\/[^/]+$/.test(configuredOrigin)) {
      parentOrigin = configuredOrigin;
    }
  }

  function reportSize() {
    if (parentOrigin) {
      window.parent.postMessage({ type: 'yashimauma-ai:state', open: opened }, parentOrigin);
    }
  }

  function updateViewport() {
    if (viewport) {
      document.documentElement.style.setProperty('--visual-height', viewport.height + 'px');
      document.documentElement.style.setProperty('--visual-top', viewport.offsetTop + 'px');
    }
  }

  function setOpen(open, moveFocus, minimized) {
    opened = open;
    panel.hidden = !open;
    launcher.hidden = open;
    launcher.setAttribute('aria-expanded', String(open));
    launcher.setAttribute('aria-label', minimized ? '研究・実験のご相談を再表示' : '研究・実験のご相談');
    document.body.classList.toggle('chat-open', open);
    reportSize();
    if (moveFocus) {
      (open ? byId('chat-title') : launcher).focus();
    }
  }

  function appendMessage(role, text) {
    var turn = document.createElement('div');
    turn.className = 'turn ' + role;
    if (role === 'assistant') {
      var avatar = document.querySelector('.chat-head .avatar').cloneNode(true);
      turn.appendChild(avatar);
    }
    var bubble = document.createElement('p');
    bubble.className = 'bubble';
    var speaker = document.createElement('span');
    speaker.className = 'sr';
    speaker.textContent = role === 'assistant' ? 'ヤシマウマ AI。' : 'あなた。';
    bubble.appendChild(speaker);
    bubble.appendChild(document.createTextNode(text));
    turn.appendChild(bubble);
    messages.appendChild(turn);
  }

  function updateComposer() {
    byId('counter').textContent = question.value.length + ' / ' + limit;
    byId('send').disabled = Boolean(pending) || !question.value.trim();
    categoryButtons.forEach(function (button) { button.disabled = Boolean(pending); });
    byId('typing').hidden = !pending;
  }

  function scrollLatest() {
    transcript.scrollTop = transcript.scrollHeight;
  }

  function reset(announce) {
    if (pending) pending();
    pending = null;
    messages.textContent = '';
    question.value = '';
    appendMessage('assistant', provider.greeting);
    byId('categories').hidden = false;
    updateComposer();
    transcript.scrollTop = 0;
    byId('status').textContent = announce ? 'チャット履歴を消去しました。' : '';
  }

  function submit(text, categoryId) {
    var trimmed = text.trim();
    if (!trimmed || trimmed.length > limit || pending) return;
    appendMessage('user', trimmed);
    if (!categoryId) question.value = '';
    byId('categories').hidden = true;
    byId('status').textContent = '模擬回答を準備しています。';
    pending = provider.respond({ text: trimmed, categoryId: categoryId }, function (error, response) {
      pending = null;
      byId('status').textContent = '';
      appendMessage('assistant', error ? '模擬回答を表示できませんでした。もう一度お試しください。' : response.text);
      updateComposer();
      scrollLatest();
    });
    updateComposer();
    scrollLatest();
  }

  provider.categories.forEach(function (category) {
    var button = document.createElement('button');
    button.type = 'button';
    button.className = 'choice';
    button.textContent = category.label;
    button.appendChild((hero || launcher).querySelector('svg').cloneNode(true));
    button.addEventListener('click', function () {
      // Keep focus in the conversation after the selected buttons are hidden.
      transcript.focus();
      submit(category.label, category.id);
    });
    choices.appendChild(button);
    categoryButtons.push(button);
  });

  launcher.addEventListener('click', function () { setOpen(true, true); });
  byId('close').addEventListener('click', function () { setOpen(false, true); });
  byId('minimize').addEventListener('click', function () { setOpen(false, true, true); });
  byId('reset').addEventListener('click', function () { reset(true); });
  panel.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !composing && !event.isComposing) setOpen(false, true, true);
  });

  // The embedded frame disallows native form submissions.
  byId('send').addEventListener('click', function () { submit(question.value); });
  byId('composer').addEventListener('submit', function (event) {
    event.preventDefault();
    submit(question.value);
  });
  question.addEventListener('input', updateComposer);
  question.addEventListener('compositionstart', function () { composing = true; });
  question.addEventListener('compositionend', function () { composing = false; updateComposer(); });
  question.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' || event.shiftKey || composing || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    submit(question.value);
  });

  if (viewport) {
    updateViewport();
    viewport.addEventListener('resize', updateViewport);
    viewport.addEventListener('scroll', updateViewport);
  }
  if (hero) hero.addEventListener('click', function () { setOpen(true, true); });
  reset(false);
  setOpen(Boolean(hero), false);
}());
