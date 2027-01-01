/* Separate examples for learning the adoption flow. They are never real listings. */
(() => {
  const section = document.getElementById('adopt');
  if (!section) return;
  const pets = [
    { name: 'Mimi', species: 'Cat', age: 'Young', area: 'Chattogram', image: '23957292', trait: 'Quiet and observant', care: 'A calm indoor space and regular play.' },
    { name: 'Tuku', species: 'Dog', age: 'Adult', area: 'Dhaka', image: '19830260', trait: 'Curious and sociable', care: 'Daily walks and patient introductions.' },
    { name: 'Lali', species: 'Cat', age: 'Adult', area: 'Rajshahi', image: '20589781', trait: 'Gentle and independent', care: 'A safe resting spot and routine care.' },
    { name: 'Bulu', species: 'Dog', age: 'Young', area: 'Sylhet', image: '35997130', trait: 'Playful and alert', care: 'Consistent training and outdoor time.' },
    { name: 'Kaju', species: 'Cat', age: 'Kitten', area: 'Khulna', image: '33641709', trait: 'Bright and energetic', care: 'Supervised play and kitten-appropriate food.' },
    { name: 'Rumi', species: 'Dog', age: 'Adult', area: 'Barishal', image: '26840138', trait: 'Relaxed and friendly', care: 'A gentle routine and regular exercise.' },
    { name: 'Chini', species: 'Cat', age: 'Senior', area: 'Rangpur', image: '14973700', trait: 'Calm and affectionate', care: 'A quiet home and age-appropriate checkups.' },
    { name: 'Momo', species: 'Dog', age: 'Senior', area: 'Mymensingh', image: '32748123', trait: 'Patient and easygoing', care: 'Comfortable rest and gentle walks.' }
  ];
  const bn = () => document.documentElement.lang === 'bn';
  const tr = (en, bangla) => bn() ? bangla : en;
  const wrapper = document.createElement('section');
  wrapper.className = 'demo-section';
  wrapper.setAttribute('aria-labelledby', 'demoHeading');
  wrapper.innerHTML = `<div class="demo-intro"><div><span class="demo-label" id="demoLabel"></span><h3 id="demoHeading"></h3><p id="demoIntro"></p></div><a href="/verify-adopter" target="_top" class="demo-process" id="demoProcess"></a></div><div class="demo-controls"><label class="sr-only" for="demoSearch">Search example pets</label><input id="demoSearch" type="search"><label class="sr-only" for="demoSpecies">Filter species</label><select id="demoSpecies"><option value="all"></option><option value="Cat"></option><option value="Dog"></option></select><label class="sr-only" for="demoSort">Sort examples</label><select id="demoSort"><option value="name"></option><option value="species"></option></select></div><p class="demo-count" id="demoCount" role="status"></p><div class="demo-grid" id="demoGrid"></div><p class="demo-empty" id="demoEmpty" hidden></p>`;
  section.querySelector('.wrap').append(wrapper);
  const dialog = document.createElement('dialog');
  dialog.className = 'demo-dialog';
  dialog.setAttribute('aria-labelledby', 'demoDialogTitle');
  document.body.append(dialog);
  const search = wrapper.querySelector('#demoSearch');
  const species = wrapper.querySelector('#demoSpecies');
  const sort = wrapper.querySelector('#demoSort');
  function render() {
    wrapper.querySelector('#demoLabel').textContent = tr('Illustrative profiles · not available for adoption', 'নমুনা প্রোফাইল · দত্তকের জন্য উপলব্ধ নয়');
    wrapper.querySelector('#demoHeading').textContent = tr('See how a pet profile works', 'পোষ্যের প্রোফাইল কেমন হয় দেখুন');
    wrapper.querySelector('#demoIntro').textContent = tr('These fictional profiles use stock photography. They show what to expect while approved local posts are being added. No animal shown here can be contacted or adopted.', 'এগুলো স্টক ছবি দিয়ে তৈরি কাল্পনিক নমুনা। অনুমোদিত স্থানীয় পোস্ট যুক্ত হওয়ার আগে প্রোফাইল কেমন হবে তা দেখায়। এখানে দেখানো কোনো প্রাণীর জন্য যোগাযোগ বা দত্তক নেওয়া যাবে না।');
    wrapper.querySelector('#demoProcess').textContent = tr('How identity checking works →', 'পরিচয় যাচাই কীভাবে হয় →');
    search.placeholder = tr('Search examples by name or area', 'নাম বা এলাকা দিয়ে নমুনা খুঁজুন');
    species.options[0].text = tr('All animals', 'সব প্রাণী');
    species.options[1].text = tr('Cats', 'বিড়াল');
    species.options[2].text = tr('Dogs', 'কুকুর');
    sort.options[0].text = tr('Name A–Z', 'নাম অনুযায়ী');
    sort.options[1].text = tr('Species', 'প্রাণীর ধরন');
    const query = search.value.trim().toLocaleLowerCase();
    const filtered = pets.filter(p => (species.value === 'all' || p.species === species.value) && (!query || `${p.name} ${p.area} ${p.species} ${p.trait}`.toLocaleLowerCase().includes(query)));
    filtered.sort((a, b) => sort.value === 'species' ? a.species.localeCompare(b.species) || a.name.localeCompare(b.name) : a.name.localeCompare(b.name));
    const grid = wrapper.querySelector('#demoGrid');
    grid.replaceChildren();
    filtered.forEach(p => {
      const card = document.createElement('article');
      card.className = 'demo-card';
      const img = document.createElement('img');
      img.src = `/demo-pets/${p.image}.jpg`;
      img.alt = tr(`Stock photo illustrating ${p.name}'s fictional profile`, `${p.name}-এর কাল্পনিক প্রোফাইলের নমুনা ছবি`);
      img.loading = 'lazy';
      const content = document.createElement('div');
      content.className = 'demo-card-content';
      const label = document.createElement('span'); label.className = 'demo-badge'; label.textContent = tr('Example only', 'শুধু নমুনা');
      const title = document.createElement('h4'); title.textContent = p.name;
      const detail = document.createElement('p'); detail.textContent = `${tr(p.species, p.species === 'Cat' ? 'বিড়াল' : 'কুকুর')} · ${tr(p.age, ({Kitten:'ছানা',Young:'কম বয়সী',Adult:'প্রাপ্তবয়স্ক',Senior:'বয়স্ক'})[p.age])} · ${p.area}`;
      const trait = document.createElement('p'); trait.className = 'demo-trait'; trait.textContent = tr(p.trait, 'স্বভাব ও যত্নের তথ্যসহ নমুনা প্রোফাইল');
      const button = document.createElement('button'); button.type = 'button'; button.className = 'demo-open'; button.textContent = tr('View example profile →', 'নমুনা প্রোফাইল দেখুন →'); button.addEventListener('click', () => openProfile(p));
      content.append(label, title, detail, trait, button); card.append(img, content); grid.append(card);
    });
    wrapper.querySelector('#demoCount').textContent = tr(`${filtered.length} illustrative profiles`, `${filtered.length}টি নমুনা প্রোফাইল`);
    const empty = wrapper.querySelector('#demoEmpty'); empty.hidden = filtered.length > 0; empty.textContent = tr('No examples match. Try another name or filter.', 'কোনো নমুনা মেলেনি। অন্য নাম বা ফিল্টার ব্যবহার করুন।');
  }
  function openProfile(p) {
    dialog.replaceChildren();
    const close = document.createElement('button'); close.className = 'demo-close'; close.type = 'button'; close.textContent = tr('Close ×', 'বন্ধ করুন ×'); close.addEventListener('click', () => dialog.close());
    const image = document.createElement('img'); image.src = `/demo-pets/${p.image}.jpg`; image.alt = tr('Illustrative stock animal photo', 'নমুনা প্রাণীর স্টক ছবি');
    const body = document.createElement('div'); body.className = 'demo-dialog-body';
    const badge = document.createElement('span'); badge.className = 'demo-badge'; badge.textContent = tr('Fictional example · unavailable', 'কাল্পনিক নমুনা · উপলব্ধ নয়');
    const title = document.createElement('h3'); title.id = 'demoDialogTitle'; title.textContent = p.name;
    const meta = document.createElement('p'); meta.textContent = `${p.species} · ${p.age} · ${p.area} (${tr('illustrative location', 'নমুনা এলাকা')})`;
    const temperament = document.createElement('p'); temperament.textContent = `${tr('Personality', 'স্বভাব')}: ${p.trait}`;
    const care = document.createElement('p'); care.textContent = `${tr('Care needs', 'যত্নের প্রয়োজন')}: ${p.care}`;
    const note = document.createElement('p'); note.className = 'demo-dialog-note'; note.textContent = tr('This is a design preview using a stock image and invented details. Browse approved posts above for real rehoming opportunities. Real caretaker contact requires identity checking.', 'এটি স্টক ছবি ও কাল্পনিক তথ্য দিয়ে তৈরি নকশার নমুনা। সত্যিকারের দত্তকের জন্য উপরের অনুমোদিত পোস্ট দেখুন। প্রকৃত যত্নকারীর যোগাযোগ পেতে পরিচয় যাচাই প্রয়োজন।');
    body.append(badge, title, meta, temperament, care, note); dialog.append(close, image, body); dialog.showModal();
  }
  [search, species, sort].forEach(control => control.addEventListener(control === search ? 'input' : 'change', render));
  document.getElementById('languageToggle')?.addEventListener('click', render);
  render();
})();
