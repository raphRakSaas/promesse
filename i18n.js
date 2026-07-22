(function () {
  const STORAGE_KEY = 'anita-lang';
  const frenchTexts = new Map();

  // Malagasy oral (Merina / Tana) — mélange naturel avec le français du quotidien
  const malagasy = {
    'intro.kicker': 'ho an\'i',
    'intro.subtitle': 'misy zavatra holazaiko aminao',
    'intro.start': 'Ndao ary',
    'chapter2018.p1': 'Efa taona valo izay, tany amin\'ny université. Déléguée ianao tamin\'ny 1ère année, miaraka amin\'ny tarehy kely sahisaina — tsy ratsy, tena ianao.',
    'chapter2018.p2': 'Nahita anao aho, dia nieritreritra hoe : aleo hiresaka aminy.',
    'chapter2018.p3': 'Dia nanao hoe eny koa ianao.',
    'chapterTulear.p1': 'Ny vacances voalohany nataontsika miaraka. Tany Toliara izahay : plage, mangina, ary isika roa.',
    'chapterTulear.p2': 'Mbola izany no souvenir tiako indrindra.',
    'chapterChoice.title': 'Ny safidy',
    'chapterChoice.p1': 'Rehefa vita ny études-nao, afaka nankany Lyon ianao, akaiky Genève, akaiky ny famillenao. Na any La Réunion, miaraka amiko.',
    'chapterChoice.p2': 'Nifidy La Réunion ianao. Nifidy antsika roa.',
    'chapterReunion.success.title': 'Vita ny fianarana',
    'chapterReunion.success.p1': 'Vita ny master-ko tamin\'ny info. Taona iray taorian\'izany, vita ny anao koa.',
    'chapterReunion.success.p2': 'Validé daholo isika roa. Faly be aho tanteraka.',
    'chapterReunion.license.title': 'Le permis',
    'chapterReunion.license.p1': 'Efa mahay manao taxi kely ianao eto Mada. Niandry anao tany parking aho tamin\'ny minuit, rehefa avy service tany Shiso ianao, mba hianatra miaraka.',
    'chapterReunion.license.p2': 'Ary nahavita daholo tamin\'ny premier coup — ny code sy ny conduite.',
    'chapterReunion.adventure.title': 'Aventure iray',
    'chapterReunion.adventure.p1': 'Nandeha tamin\'ny hélico teo ambonin\'ny Run. Fotsiny mba hankafy — sy hijery ny lalana efa nalehanay.',
    'chapterReunion.travel.title': 'Vacances nataonay miaraka',
    'chapterReunion.travel.chips': 'Ary koa : Tana · Ambositra · Maurice',
    'chapterTransition.title': 'Suite vaovao',
    'chapterTransition.p1': 'Aogositra, ho any métropole ianao hanohy ny fiainanao.',
    'chapterTransition.p2': 'Alohan\'ny hialanao… avelao aho hamela promesse aminao.',
    'letter.p1': 'Anita,',
    'letter.p2': 'Efa taona valo izao. Hatramin\'ny andro voalohany tany université, nataonao zavatra tamiko. Déléguée ianao tamin\'ny tarehy kely sahisaina, ary te-hahafantatra anao aho. Tsoitrery, nanao hoe eny ianao.',
    'letter.p3': 'Tiako ny zava-drehetra momba anao : ny fahaizanao, ny faharetanao, ny hatsarao na dia tsy mbola fantatrao aza, ary ny fahasahianao — na dia ny mandao ny zava-drehetra aza mba ho any La Réunion miaraka amiko.',
    'letter.p4': 'Ny Toliara no vacances tiako indrindra. Ary rehefa nifidy La Réunion fa tsy Lyon ianao, dia nahatakariko hoe tena manan-danja amiko ianao. Ireo taona roa niara-monina eto amiko no tiana indrindra.',
    'letter.p5': 'Ho mbola miboody foana ianao, Rabèbé. Izany koa no iray amin\'ny antony tiako anao.',
    'letter.p6': 'Hiala amin\'ny Aogositra ianao, ary fantatro fa zava-dehibe izany ho anao. Tsy afaka mbola manome mariage amin\'izao aho — fa afaka manome zavatra hafa. Zavatra tena izy.',
    'letter.signature': 'Mbola kely, Babyboo…',
    'reveal.kicker': 'Ho anao, Anita',
    'reveal.title': 'Ny Promesse',
    'reveal.line1': 'Ity bague ity dia tsy farany.',
    'reveal.line2': 'Tsy mariage mbola.',
    'reveal.line3': 'Promesse izany : mbola miaraka isika, na dia lavitra aza, mandra-piavin\'ny andro tsy hisy intsony ny fialàna.',
    'reveal.signature': 'Na aiza na aiza ianao, ho eo aho.<br>Tiako ianao, Babyboo. 💍'
  };

  const ui = {
    fr: {
      'lang.toggle': 'Malagasy',
      'lang.toggleAria': 'Passer en malagasy',
      'sound.on': 'Couper la musique',
      'sound.off': 'Activer la musique',
      'ring.aria': 'Boîte à bague avec une promesse'
    },
    mg: {
      'lang.toggle': 'Français',
      'lang.toggleAria': 'Miverina amin\'ny teny frantsay',
      'sound.on': 'Ajanony ny mozika',
      'sound.off': 'Alefaso ny mozika',
      'ring.aria': 'Boîte à bague amin\'ny promesse'
    }
  };

  let currentLang = localStorage.getItem(STORAGE_KEY) || 'fr';

  function cacheFrenchFromHtml() {
    frenchTexts.clear();
    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.getAttribute('data-i18n');
      if (ui.fr[key] || ui.mg[key]) return;
      frenchTexts.set(
        key,
        element.hasAttribute('data-i18n-html') ? element.innerHTML : element.textContent
      );
    });
  }

  function applyLanguage(lang) {
    currentLang = lang === 'mg' ? 'mg' : 'fr';
    localStorage.setItem(STORAGE_KEY, currentLang);

    document.documentElement.lang = currentLang === 'mg' ? 'mg' : 'fr';
    document.body.classList.toggle('lang-mg', currentLang === 'mg');

    document.querySelectorAll('[data-i18n]').forEach((element) => {
      const key = element.getAttribute('data-i18n');
      let value;

      if (ui[currentLang][key]) {
        value = ui[currentLang][key];
      } else if (currentLang === 'mg') {
        value = malagasy[key];
      } else {
        value = frenchTexts.get(key);
      }

      if (value === undefined) return;

      if (element.hasAttribute('data-i18n-html')) {
        element.innerHTML = value;
      } else {
        element.textContent = value;
      }
    });

    document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
      const key = element.getAttribute('data-i18n-aria');
      const value = ui[currentLang][key];
      if (value !== undefined) element.setAttribute('aria-label', value);
    });

    const soundToggle = document.getElementById('sound-toggle');
    if (soundToggle) {
      const isAudible = soundToggle.textContent.includes('🔊');
      soundToggle.setAttribute(
        'aria-label',
        ui[currentLang][isAudible ? 'sound.on' : 'sound.off']
      );
    }
  }

  function toggleLanguage() {
    if (currentLang === 'fr') cacheFrenchFromHtml();
    applyLanguage(currentLang === 'fr' ? 'mg' : 'fr');
  }

  document.addEventListener('DOMContentLoaded', () => {
    cacheFrenchFromHtml();
    if (currentLang === 'mg') applyLanguage('mg');

    const langToggle = document.getElementById('lang-toggle');
    if (langToggle) {
      langToggle.addEventListener('click', toggleLanguage);
    }
  });

  window.applyAnitaLanguage = applyLanguage;
  window.getAnitaLang = () => currentLang;
  window.getAnitaTranslation = (key) => {
    if (ui[currentLang][key]) return ui[currentLang][key];
    if (currentLang === 'mg') return malagasy[key];
    return frenchTexts.get(key);
  };
  window.refreshAnitaFrenchCache = cacheFrenchFromHtml;
})();
