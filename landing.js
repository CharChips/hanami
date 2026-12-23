(() => {
  const root = document.documentElement;
  if (!root.classList.contains('bl-public')) return;
  // Let the CRM decide whether a session is active, including sign-in in another tab.
  const app = document.getElementById('app');
  const observer = new MutationObserver(() => {
    if (app.style.display === 'flex') {
      root.classList.remove('bl-public');
      observer.disconnect();
      window.scrollTo(0, 0);
    }
  });
  observer.observe(app, { attributes: true, attributeFilter: ['style'] });

  const views = document.querySelectorAll('.bl-tabs button');
  const screen = document.querySelector('.bl-screen');
  const contacts = [
    ['Maya Chen', 'Fieldstone', 'Send proposal', '9:30 AM'],
    ['Arjun Rao', 'Orbit Labs', 'Discovery call', '11:00 AM'],
    ['Sofia Diaz', 'Canopy', 'Confirm demo', '2:15 PM'],
    ['Leo Park', 'Pine Studio', 'Share pricing', '4:30 PM']
  ];
  const stats = [['Total leads', '128', '#6155ba', '0,36 15,29 30,32 44,19 58,24 74,11 89,15 110,3'],
    ['Follow-ups today', '4', '#c78034', '0,35 16,20 31,27 46,14 62,19 77,9 94,16 110,6'],
    ['Demos booked', '16', '#238463', '0,38 16,34 30,24 45,28 61,16 78,20 92,9 110,4']];
  const stages = [
    ['Seed', 'Add a decision-maker to a company, called a Hut. Each new lead starts as a seed.', 'Log first touch'],
    ['Sprout', 'Log a call or email. That first touch waters the seed and a sprout appears.', 'Log second touch'],
    ['Sapling', 'A second touch grows a sapling. A water drop flags leads waiting three days for a follow-up.', 'Log third touch'],
    ['Bud', 'The third touch brings out buds. Keep a next step on the calendar so the lead stays fresh.', 'Log fourth touch'],
    ['Blossom', 'Four or more touches bring blossoms. A demo can be booked at any stage.', 'Book a demo'],
    ['Fruit', 'Demo booked! Fruit marks the meeting on your map, and the country stays green.', 'Hand off lead'],
    ['Harvest', 'Hand the lead to a teammate. The golden fruit marks a completed handoff.', 'Restart example']
  ];
  const markets = [
    ['Mexico', 'Leo', 1], ['Brazil', 'Sofia', 5], ['Kenya', 'Amara', 2],
    ['India', 'Arjun', 0], ['Australia', 'Maya', 4]
  ];
  let chosen = 3;
  // Use the CRM's map geometry and plant renderer with fictional records only.
  function sample(stage, thirsty = false) {
    const t = Date.now() - (thirsty ? 4 : 0) * 86400000;
    return plantSvg({ status: ['spotted','reached','reached','reached','reached','demo','handed'][stage],
      log: Array.from({length: stage + 1}, () => ({t})) });
  }

  function garden() {
    screen.innerHTML = `<div class="bl-map-head"><h3>World garden</h3><span>Select a plant to explore</span></div>
      <div class="bl-atlas"><svg viewBox="-1800 -900 3600 1640" aria-hidden="true"></svg></div>
      <div class="bl-local"></div><div class="bl-progress"></div>
      <div class="bl-stage"></div>`;
    const atlas = screen.querySelector('.bl-atlas');
    const scale = WORLD.done ? 10 : 1;
    atlas.querySelector('svg').innerHTML = WORLD.c.map(country => {
      const d = country.p.map(p => 'M' + p.o.map(v => Math.round(v * scale)).join(' ') + 'Z').join('');
      return `<path d="${d}" class="${markets.some(m => m[0] === country.n) ? 'bl-market' : ''}"/>`;
    }).join('');
    markets.forEach(([name], i) => {
      const [x,y] = WORLD.c.find(c => c.n === name).c;
      const pin = document.createElement('button');
      pin.style.left = (1800+x*scale)/36 + '%';
      pin.style.top = (900+y*scale)/16.4 + '%';
      pin.onclick = () => { chosen = i; update(); };
      atlas.append(pin);
    });
    const progress = screen.querySelector('.bl-progress');
    progress.innerHTML = stages.map(([name],i) => `<button>${sample(i)}${name}</button>`).join('');
    progress.querySelectorAll('button').forEach((button,i) => {
      button.onclick = () => { markets[chosen][2] = i; update(); };
    });
    const detail = screen.querySelector('.bl-stage');
    detail.innerHTML = '<p></p><button></button>';
    detail.querySelector('button').onclick = () => {
      markets[chosen][2] = (markets[chosen][2] + 1) % stages.length;
      update();
    };
    function update() {
      const [name, person, step] = markets[chosen];
      const [,tz,region] = C.find(c => c[0] === name);
      const local = cstat(tz,region);
      screen.querySelector('.bl-local').textContent = person + ' · ' + name + ' · ' + t12(local.m) + ' · ' + local.lbl;
      atlas.querySelectorAll('button').forEach((pin,i) => {
        const [country,lead,s] = markets[i];
        pin.setAttribute('aria-label', country + ', ' + lead + ', ' + stages[s][0]);
        pin.setAttribute('aria-pressed', String(i === chosen));
        pin.innerHTML = sample(s, i === 2 && s === 2);
        // Center the shorter plants within each circular map marker.
        const crop = ['8 35 24 24', '4 31 32 32', '0 18 40 40', '0 14 40 44'];
        if (s < 4 && !(i === 2 && s === 2)) pin.querySelector('svg').setAttribute('viewBox', crop[s]);
      });
      progress.querySelectorAll('button').forEach((el,i) => el.setAttribute('aria-pressed', String(i === step)));
      detail.querySelector('p').innerHTML = '<strong>' + stages[step][0] + '. </strong>' + stages[step][1];
      detail.querySelector('button').textContent = stages[step][2] + ' →';
    }
    update();
  }
  function show(index) {
    views.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
    if (index === 0) return garden();
    index--;
    const roles = ['Head of Sales', 'Operations Director', 'VP of People', 'Founder'];
    const stages = ['Proposal', 'Discovery', 'Demo booked', 'Follow-up'];
    const heading = ['Pipeline overview', 'Recent leads', 'Today’s follow-ups'][index];
    const metrics = stats.map(([label, value, color, points], i) =>
      `<div>${label}<strong>${value}</strong><svg viewBox="0 0 110 48" aria-hidden="true">
       <defs><linearGradient id="bl-fill-${i}" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".25"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></linearGradient></defs>
       <polygon points="0,48 ${points} 110,48" fill="url(#bl-fill-${i})"/>
       <polyline points="${points}" stroke="${color}" stroke-width="2" fill="none" stroke-linejoin="round"/></svg></div>`).join('');
    screen.innerHTML = `<h3>${heading}</h3>${index === 0 ? '<div class="bl-stats">'+metrics+'</div><h4>Up next</h4>' : ''}
      ${contacts.map(([name, company, task, time], i) =>
        `<div class="bl-row"><b>${name}</b><span>${company}</span><span>${index === 1 ? roles[i] : task}</span><span class="bl-badge">${index === 1 ? stages[i] : time}</span></div>`).join('')}`;
  }
  views.forEach((button, i) => button.addEventListener('click', () => show(i)));
  show(0);
})();
