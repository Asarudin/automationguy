// What each button does and what each state looks like
{
  const $ = (s) => document.querySelector(s), $$ = (s) => document.querySelectorAll(s);
  const say = (name, text) => $$(`[data-text="${name}"]`).forEach((el) => { el.textContent = text; });

  // Home: stop and start the bottling line
  let paused = false;
  $('[data-toggle]').addEventListener('click', (e) => {
    paused = !paused;
    e.currentTarget.setAttribute('aria-pressed', paused);
    $$('[data-runs]').forEach((el) => { el.style.animationPlayState = paused ? 'paused' : 'running'; });
    $('[data-if="going"]').hidden = paused;
    $('[data-if="paused"]').hidden = !paused;
    say('label', paused ? 'Start the line' : 'Stop the line');
    say('hat', paused ? 'Still not off.' : 'Never comes off.');
    say('hello', paused
      ? 'Aiyo, you stopped the line! Start it again before the boss comes.'
      : 'If it runs in a factory, I explain it. Sensors, SCADA, MQTT, digital twins and more.');
  });

  // Factory team: the tapped icon turns yellow and explains itself
  const friends = {
    1: 'They tell the machine what is really there. No sensor, no idea.',
    2: 'They push, pull, lift and spin. Everything that moves has one nearby.',
    3: 'The touch screen on the machine. You press, it listens.',
    4: 'One screen that watches the whole plant.',
    5: 'The metal box where the wires, breakers and the PLC live.',
    6: 'Machines post small messages. Whoever needs them, listens.',
    7: 'A motor shakes and heats up before it fails. Sensors can catch that early.',
    8: 'A live copy of the machine on a screen. Try the risky idea there first.',
  };
  $$('[data-friend]').forEach((btn) => btn.addEventListener('click', () => {
    $$('[data-friend]').forEach((b) => {
      b.setAttribute('aria-pressed', b === btn);
      b.querySelector('.dot').style.background = b === btn ? '#FFC247' : '#FFFFFF';
    });
    say('friend', friends[btn.dataset.friend]);
  }));

  // PRESS: power goes through the PLC to the machine
  let on = false;
  $('[data-press]').addEventListener('click', (e) => {
    on = !on;
    e.currentTarget.setAttribute('aria-pressed', on);
    $$('[data-power]').forEach((el) => { el.style.transform = `scaleX(${on ? 1 : 0})`; });
    $$('[data-fan]').forEach((el) => { el.style.animationPlayState = on ? 'running' : 'paused'; });
    $('[data-machine]').setAttribute('aria-label', on ? 'A machine running, green light on, fan spinning' : 'A machine waiting, red light on');
    $('[data-glow]').style.opacity = on ? 1 : 0;
    $('[data-red]').setAttribute('fill', on ? '#4A1F1F' : '#E5484D');
    $('[data-green]').setAttribute('fill', on ? '#3DD17F' : '#1C3F30');
    say('line', on
      ? 'You pressed. The PLC saw it. The machine woke up. Idhu dhaan automation!'
      : 'The button talks to the PLC. The PLC wakes the machine. Summa press pannunga!');
  });
}
