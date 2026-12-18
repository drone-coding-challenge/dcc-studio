import { checklistRows } from './tutorial-trainers.js';

function opticalFlow({ h, card, updateText, complete, mediaUrl }) {
  const floor = h('div', { class: 'flow-floor' }, h('img', { src: mediaUrl('media/playcity-schema.svg'), alt: '' }),
    ...Array.from({ length: 5 }, (_, i) => {
      const feature = h('i', { 'aria-hidden': 'true' });
      feature.style.left = 12 + i * 18 + '%';
      feature.style.top = 22 + i % 3 * 23 + '%';
      return feature;
    }));
  const view = h('div', { class: 'trainer-world flow-world', role: 'img', 'aria-label': 'Illustratieve vloerfeatures onder een virtuele Crazyflie' },
    floor, h('span', { class: 'trainer-craft' }, '▲'));
  const checks = checklistRows(h, ['Vloer met features', 'Effen vloer']);
  const info = h('p', { class: 'trainer-text', role: 'status' });
  const selector = h('select', { onchange: () => { slider.value = '0'; render(false); } },
    h('option', { value: 'pattern' }, 'Playcity-patroon'), h('option', { value: 'plain' }, 'Effen vloer'));
  const slider = h('input', { type: 'range', min: '-60', max: '60', value: '0', oninput: () => render(true) });
  const explored = [false, false];
  function render(moved) {
    const plain = selector.value === 'plain';
    const displacement = Number(slider.value);
    floor.classList.toggle('hidden', plain);
    floor.style.transform = `translateX(${-displacement}px)`;
    updateText(info, plain ? 'Op deze effen vloer zijn geen features gemarkeerd.' :
      'De markeringen schuiven mee met het vloerbeeld. Dit zijn voorbeelden.');
    if (moved && Math.abs(displacement) >= 15) {
      explored[Number(plain)] = true;
      checks.set(Number(plain), 'Behaald');
    }
    if (explored.every(Boolean)) complete();
  }
  card.append(h('label', {}, 'Ondergrond ', selector), view, h('label', { class: 'trainer-range' }, 'Verplaats de virtuele drone', slider),
    info, checks.node);
  render(false);
}

function groundEffect({ h, card, updateText, complete }) {
  const drone = h('span', { class: 'ground-drone', 'aria-hidden': 'true' }, '━●━');
  const air = h('span', { class: 'ground-air', 'aria-hidden': 'true' }, '↙ ↓ ↘');
  const stage = h('div', { class: 'ground-demo', role: 'img', 'aria-label': 'Schematische Crazyflie en luchtstroming boven de vloer' }, drone, air);
  const info = h('p', { class: 'trainer-text', role: 'status' });
  const checks = checklistRows(h, ['Dicht bij de vloer', 'Hoger boven de vloer']);
  const explored = [false, false];
  const slider = h('input', { type: 'range', min: '5', max: '65', value: '30', oninput: () => render(true) });
  function render(moved) {
    const height = Number(slider.value);
    drone.style.bottom = 20 + height * 1.3 + 'px';
    air.style.height = 9 + height * 1.3 + 'px';
    stage.classList.toggle('near-floor', height < 25);
    updateText(info, `${height} cm virtueel · ` + (height < 25 ? 'De lucht buigt bij de vloer naar buiten.' : 'Meer ruimte tussen drone en vloer.'));
    if (moved && (height <= 20 || height >= 35)) {
      const choice = Number(height >= 35);
      explored[choice] = true; checks.set(choice, 'Behaald');
    }
    if (explored.every(Boolean)) complete();
  }
  card.append(stage, h('label', { class: 'trainer-range' }, 'Virtuele hoogte', slider), info, checks.node);
  render(false);
}

function quiz({ h, card, step, updateText, complete }) {
  const solved = new Set();
  const questions = step.quiz || [];
  card.append(h('div', { class: 'trainer-world quiz-orientation', role: 'img', 'aria-label': 'De neus van de virtuele drone wijst van je af' },
    h('span', { class: 'trainer-craft' }, '▲'), h('span', { class: 'quiz-nose' }, 'Neus')),
  h('div', { class: 'trainer-quiz' }, questions.map((question, index) => {
    const feedback = h('p', { class: 'trainer-text', role: 'status' });
    const buttons = question.choices.map((choice, answer) => h('button', { type: 'button', class: 'btn btn-sm', onclick: () => {
      const correct = answer === question.correct_index;
      feedback.classList.toggle('correct', correct);
      updateText(feedback, (correct ? 'Goed. ' : 'Probeer opnieuw. ') + question.feedback);
      if (!correct) return;
      solved.add(index);
      buttons.forEach((button, i) => { button.disabled = true; button.classList.toggle('quiz-answer', i === answer); });
      if (solved.size === questions.length) complete();
    } }, choice));
    return h('fieldset', {}, h('legend', {}, question.question), buttons, feedback);
  })));
}

export const conceptComponents = { 'optical-flow': opticalFlow, 'ground-effect': groundEffect, quiz };
