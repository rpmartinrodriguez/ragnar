import React from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Sidebar } from '../../src/components/Sidebar';
import ClientsView from '../../src/views/ClientsView';
import ClientDetailView from '../../src/views/ClientDetailView';
import RoutinesView from '../../src/views/RoutinesView';
import LoginView from '../../src/views/LoginView';
import { sample } from './fakeStore';
import '../../src/index.css';
import '../../src/appearance.css';
import '../../src/coachExperience.css';
import '../../src/coachNavigation.css';
import '../../src/login.css';

const root = createRoot(document.querySelector('#root'));
const client = { id: 'a', name: 'Atleta de prueba', email: 'alumno@example.org' };
const find = selector => document.querySelector(selector);
const assert = (ok, label) => { if (!ok) throw Error(label); };
const render = view => flushSync(() => root.render(view));
const click = element => flushSync(() => element.click());
const tick = () => new Promise(resolve => setTimeout(resolve, 60));

function luminance(rgb) {
  const channels = rgb.match(/[\d.]+/g).slice(0, 3).map(Number).map(x => x / 255)
    .map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
}
function readable(element) {
  const { color } = getComputedStyle(element);
  let bg = element;
  while (getComputedStyle(bg).backgroundColor === 'rgba(0, 0, 0, 0)') bg = bg.parentElement;
  const a = luminance(color), b = luminance(getComputedStyle(bg).backgroundColor);
  const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
  assert(ratio >= 4.5 && element.clientWidth && element.scrollWidth <= element.clientWidth + 1,
    element.textContent + ' / contraste ' + ratio.toFixed(2) + ' / ancho ' + element.scrollWidth + ' de ' + element.clientWidth);
}

async function check(theme) {
  document.documentElement.dataset.ragnarTheme = theme;
  const mobile = innerWidth < 768;
  const coach = view => render(
    <div className="ragnar-coach-shell flex overflow-hidden">
      <Sidebar activeView="clients" mobileOpen={mobile && !view} onClose={()=>{}} notificationCount={65}/>
      <main className="min-w-0 flex-1 overflow-y-auto ragnar-coach-content p-3 lg:p-7">{view}</main>
    </div>
  );
  coach(null);
  await tick();
  assert((find('.rc-sidebar').clientWidth === 0) === mobile, 'Barra lateral en ancho incorrecto');
  const nav = find((mobile ? 'dialog[open]' : 'aside') + ' .rc-nav');
  assert(nav && nav.clientHeight > 0 && nav.querySelectorAll('button').length === 11, 'Menú incompleto');
  readable(nav.querySelector('[aria-current]'));
  nav.scrollTop = nav.scrollHeight;
  const last = nav.querySelector('div:last-child > button:last-child');
  assert(last.getBoundingClientRect().bottom <= nav.getBoundingClientRect().bottom + 1 &&
    nav.parentElement.getBoundingClientRect().bottom <= innerHeight + 1, 'Configuración fuera del menú');
  assert(nav.parentElement.querySelector('.rc-signout').getBoundingClientRect().bottom <= innerHeight + 1, 'Salir fuera de pantalla');
  coach(<ClientsView clients={[client]}/>);
  await tick();
  assert(find('.rc-athlete-grid').clientWidth >= Math.min(280, innerWidth - 40), 'Grilla de atletas comprimida');
  readable(find('.rc-profile-name'));
  readable(find('.rc-access-button'));
  coach(<ClientDetailView client={client} routines={[sample]} />);
  for (const tab of document.querySelectorAll('[role="tab"]')) {
    click(tab);
    assert(tab.getAttribute('aria-selected') === 'true', 'Pestaña inactiva');
    readable(tab);
    if (tab.textContent.includes('Planificación')) {
      const select = find('select[aria-label="Elegir plantilla para el día"]');
      select.value = sample.id;
      flushSync(() => select.dispatchEvent(new Event('change', { bubbles: true })));
      const choice = find('.rc-template-choice');
      assert(choice.textContent.includes(sample.name) && choice.textContent.includes(client.name), 'Falta identificar la plantilla o el atleta');
      readable(choice);
    }
  }
  coach(<RoutinesView exercisesLibrary={[]}/>);
  await tick();
  const open = find('.rc-template-open');
  click(open);
  assert(open.getAttribute('aria-pressed') === 'true', 'Falta la marca de selección');
  readable(open.querySelector('strong'));
  readable(find('.rc-template-details h3'));
  render(<LoginView/>);
  const toggle = find('[aria-label="Mostrar contraseña"]');
  click(toggle);
  assert(find('#login-password').type === 'text', 'Mostrar contraseña');
  click(toggle);
  assert(find('#login-password').type === 'password', 'Ocultar contraseña');
  readable(find('.ragnar-enter'));
  assert(document.documentElement.scrollWidth <= innerWidth, 'Desborde horizontal');
}

async function run() {
  for (const theme of ['light', 'dark']) await check(theme);
}
const result = parent.document.querySelector('#result');
run().then(() => { result.textContent = 'OK'; }).catch(e => { result.textContent = e.message; });
