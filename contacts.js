// Keep the public studio channels in sync with the Meridiam home page.
(() => {
'use strict';
const contacts = {
 phone: {title:'Телефон студии', value:'+7 (906) 489-19-49', copy:'+79064891949', href:'tel:+79064891949', action:'Позвонить'},
 telegram: {title:'Telegram', value:'@Meridiam_st', href:'https://t.me/Meridiam_st', action:'Открыть Telegram'},
 email: {title:'Электронная почта', value:'meridiamstudio@mail.ru', href:'mailto:meridiamstudio@mail.ru', action:'Написать письмо'},
 max: {title:'Профиль в MAX', value:'web.max.ru/154154235', href:'https://web.max.ru/154154235', action:'Открыть MAX'}
};
const widget = document.querySelector('#meridiam-contact .communication');
const toggle = widget.querySelector('#contactToggle');
const rail = widget.querySelector('#contactRail');
const buttons = rail.querySelectorAll('[data-channel]');
const panel = widget.querySelector('#contactPanel');
const value = widget.querySelector('#contactValue');
const link = widget.querySelector('#contactLink');
const status = widget.querySelector('#copyStatus');
let selected = null;

function showChannel(button) {
  selected = button;
  status.textContent = '';
  panel.hidden = !button;
  for (const choice of buttons) {
    choice.setAttribute('aria-expanded', String(choice === button));
  }
  if (!button) return;

  const item = contacts[button.dataset.channel];
  widget.querySelector('#contactTitle').textContent = item.title;
  value.textContent = item.value;
  link.textContent = item.action;
  link.href = item.href;
  link.target = item.href.startsWith('https:') ? '_blank' : '_self';
  link.rel = 'noopener noreferrer';
}

function setOpen(open) {
  if (!open) showChannel(null);
  rail.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Скрыть способы связи' : 'Связь со студией');
}
toggle.addEventListener('click', () => setOpen(rail.hidden));
for (const button of buttons) {
  button.addEventListener('click', () => showChannel(button === selected ? null : button));
}

widget.querySelector('#copyContact').addEventListener('click', async () => {
  const button = selected;
  const item = contacts[button.dataset.channel];
  try {
    await navigator.clipboard.writeText(item.copy || item.value);
    if (selected === button) status.textContent = 'Скопировано';
  } catch {
    if (selected !== button) return;
    const range = document.createRange();
    range.selectNodeContents(value);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent = 'Текст выделен. Скопируйте его вручную.';
  }
});

function closeOutside(event) {
  if (!rail.hidden && !widget.contains(event.target)) setOpen(false);
}
document.addEventListener('pointerdown', closeOutside);
document.addEventListener('focusin', closeOutside);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !rail.hidden) {
    setOpen(false);
    toggle.focus({preventScroll:true});
  }
});
})();
