import { renderHome, renderLobby, leaveExam } from './candidate.js?v=20261208h';
import { renderHrd } from './hrd.js?v=20261208h';

function route() {
  const hash = location.hash;
  document.getElementById('modal-root').innerHTML = '';
  document.getElementById('foot-note').textContent = 'Jawaban tersimpan otomatis selama tes.';
  if (hash.startsWith('#hrd')) { leaveExam(); renderHrd(hash); }
  else if (hash === '#tes') renderLobby();
  else renderHome();
  window.scrollTo(0, 0);
}

addEventListener('hashchange', route);
if (!location.hash && localStorage.getItem('cq-token')) location.hash = '#tes';
route();
