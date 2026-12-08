import { renderHome, renderLobby, leaveExam } from './candidate.js';
import { renderHrd } from './hrd.js';

function route() {
  const hash = location.hash;
  document.getElementById('modal-root').innerHTML = '';
  document.getElementById('foot-note').textContent = 'Jawaban tersimpan otomatis selama tes.';
  if (hash.startsWith('#hrd')) { leaveExam(); renderHrd(hash); }
  else if (hash === '#tes') renderLobby();
  else if (hash === '#modul' || hash === '#cara') {
    if (!document.getElementById('token-form')) renderHome();
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' });
  } else renderHome();
  if (!['#modul', '#cara'].includes(hash)) window.scrollTo(0, 0);
}

addEventListener('hashchange', route);
if (!location.hash && localStorage.getItem('cq-token')) location.hash = '#tes';
route();
