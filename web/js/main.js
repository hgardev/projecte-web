(function () {
  'use strict';

  var CLAU_CISTELLA = 'cimigra-cistella';
  var COST_ENVIAMENT = 4.9;
  var LLINDAR_ENVIAMENT_GRATUIT = 35;
  var formatEuro = new Intl.NumberFormat('ca-ES', { style: 'currency', currency: 'EUR' });
  var regioAvisos = null;

  function llegirCistella() {
    try {
      var dades = JSON.parse(window.localStorage.getItem(CLAU_CISTELLA));
      return dades && typeof dades === 'object' ? dades : {};
    } catch (error) {
      return {};
    }
  }

  function desarCistella(cistella) {
    try {
      window.localStorage.setItem(CLAU_CISTELLA, JSON.stringify(cistella));
    } catch (error) {
      anunciar('No s\'ha pogut desar la cistella en aquest navegador.');
    }
  }

  function totalUnitats(cistella) {
    return Object.keys(cistella).reduce(function (total, clau) {
      return total + cistella[clau].quantitat;
    }, 0);
  }

  function actualitzarComptadors() {
    var total = String(totalUnitats(llegirCistella()));
    document.querySelectorAll('[data-cistella-count]').forEach(function (element) {
      element.textContent = total;
    });
  }

  function crearRegioAvisos() {
    regioAvisos = document.createElement('p');
    regioAvisos.className = 'sr-only';
    regioAvisos.setAttribute('role', 'status');
    document.body.appendChild(regioAvisos);
  }

  function anunciar(missatge) {
    if (!regioAvisos) return;
    regioAvisos.textContent = '';
    window.setTimeout(function () {
      regioAvisos.textContent = missatge;
    }, 50);
  }

  function afegirProducte(targeta) {
    var select = targeta.querySelector('[data-molta]');
    var molta = select ? select.value : 'En gra';
    var clau = targeta.dataset.id + '|' + molta;
    var cistella = llegirCistella();
    var linia = cistella[clau] || {
      id: targeta.dataset.id,
      nom: targeta.dataset.nom,
      molta: molta,
      preu: Number(targeta.dataset.preu),
      quantitat: 0
    };
    linia.quantitat += 1;
    cistella[clau] = linia;
    desarCistella(cistella);
    actualitzarComptadors();
    anunciar(linia.nom + ' (' + molta.toLowerCase() + ') afegit a la cistella.');
  }

  function iniciarCatileg() {
    var graella = document.querySelector('[data-catileg]');
    if (!graella) return;

    var targetes = Array.prototype.slice.call(graella.querySelectorAll('[data-producte]'));
    var filtres = Array.prototype.slice.call(document.querySelectorAll('[data-filtre]'));
    var ordenacio = document.querySelector('[data-ordenar]');
    var resultats = document.querySelector('[data-resultats]');

    function comparar(a, b) {
      var mode = ordenacio.value;
      if (mode === 'preu-asc') return Number(a.dataset.preu) - Number(b.dataset.preu);
      if (mode === 'preu-desc') return Number(b.dataset.preu) - Number(a.dataset.preu);
      return a.dataset.nom.localeCompare(b.dataset.nom, 'ca');
    }

    function aplicar() {
      var criteris = filtres
        .filter(function (filtre) { return filtre.value !== ''; })
        .map(function (filtre) { return { clau: filtre.dataset.filtre, valor: filtre.value }; });
      var visibles = 0;

      targetes.slice().sort(comparar).forEach(function (targeta) {
        graella.appendChild(targeta);
        var coincideix = criteris.every(function (criteri) {
          return targeta.dataset[criteri.clau] === criteri.valor;
        });
        targeta.hidden = !coincideix;
        if (coincideix) visibles += 1;
      });

      resultats.textContent = visibles === 1 ? '1 cafè' : visibles + ' cafès';
    }

    filtres.forEach(function (filtre) { filtre.addEventListener('change', aplicar); });
    ordenacio.addEventListener('change', aplicar);
    aplicar();
  }

  function iniciarPunts() {
    var botons = Array.prototype.slice.call(document.querySelectorAll('button[data-ciutat]'));
    if (botons.length === 0) return;

    var punts = Array.prototype.slice.call(document.querySelectorAll('[data-punt]'));
    var mapa = document.querySelector('[data-mapa="punts"]');

    botons.forEach(function (boto) {
      boto.addEventListener('click', function () {
        var ciutat = boto.dataset.ciutat;
        botons.forEach(function (altre) {
          altre.setAttribute('aria-pressed', String(altre === boto));
        });
        punts.forEach(function (punt) {
          punt.hidden = ciutat !== '' && punt.dataset.ciutat !== ciutat;
        });
        if (mapa && boto.dataset.mapaSrc) mapa.src = boto.dataset.mapaSrc;
      });
    });
  }

  var validadors = {
    nom: function (camp) {
      return camp.value.trim().length >= 2 ? '' : 'Escriu el teu nom i cognoms (mínim 2 caràcters).';
    },
    correu: function (camp) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(camp.value.trim())
        ? ''
        : 'Escriu un correu electrònic vàlid, per exemple nom@exemple.cat.';
    },
    missatge: function (camp) {
      return camp.value.trim().length >= 10 ? '' : 'El missatge ha de tenir almenys 10 caràcters.';
    },
    consentiment: function (camp) {
      return camp.checked ? '' : 'Cal que acceptis la política de privadesa per enviar el formulari.';
    }
  };

  function validarCamp(camp) {
    var validador = validadors[camp.name];
    var missatge = validador ? validador(camp) : '';
    var error = document.getElementById('error-' + camp.name);
    camp.setAttribute('aria-invalid', String(Boolean(missatge)));
    if (error) error.textContent = missatge;
    return missatge === '';
  }

  function enviarPerCorreu(formulari, estat) {
    var dades = new FormData(formulari);
    var destinatari = formulari.dataset.destinatari;
    var assumpte = 'Consulta web: ' + dades.get('assumpte');
    var cos = [
      'Nom: ' + dades.get('nom'),
      'Correu: ' + dades.get('correu'),
      'Telèfon: ' + (dades.get('telefon') || 'No indicat'),
      '',
      dades.get('missatge')
    ].join('\n');

    window.location.href = 'mailto:' + destinatari +
      '?subject=' + encodeURIComponent(assumpte) +
      '&body=' + encodeURIComponent(cos);

    estat.textContent = 'S\'ha obert el programa de correu amb el missatge preparat. Si no s\'obre, escriu a ' + destinatari + '.';
    formulari.reset();
  }

  function iniciarFormulari() {
    var formulari = document.querySelector('[data-formulari]');
    if (!formulari) return;

    var estat = formulari.querySelector('[data-estat]');
    var camps = Array.prototype.slice.call(
      formulari.querySelectorAll('[name="nom"], [name="correu"], [name="missatge"], [name="consentiment"]')
    );

    camps.forEach(function (camp) {
      camp.addEventListener(camp.type === 'checkbox' ? 'change' : 'blur', function () {
        validarCamp(camp);
      });
    });

    formulari.addEventListener('submit', function (event) {
      event.preventDefault();
      var valids = camps.map(validarCamp);
      var primerInvalid = camps.filter(function (camp, index) { return !valids[index]; })[0];

      if (primerInvalid) {
        primerInvalid.focus();
        estat.textContent = 'Revisa els camps marcats abans d\'enviar el formulari.';
        return;
      }
      enviarPerCorreu(formulari, estat);
    });
  }

  function crearLinia(clau, linia) {
    var element = document.createElement('li');
    element.className = 'linia';

    var descripcio = document.createElement('div');
    var titol = document.createElement('h3');
    var detall = document.createElement('p');
    titol.textContent = linia.nom;
    detall.className = 'detall';
    detall.textContent = 'Mòlta: ' + linia.molta.toLowerCase() + ' · ' + formatEuro.format(linia.preu) + ' per unitat · 250 g';
    descripcio.append(titol, detall);

    var controls = document.createElement('div');
    controls.className = 'quantitat';
    controls.append(
      botoQuantitat(clau, 'menys', '−', 'Treu una unitat de ' + linia.nom),
      crearQuantitat(linia.quantitat),
      botoQuantitat(clau, 'mes', '+', 'Afegeix una unitat de ' + linia.nom)
    );

    var subtotal = document.createElement('p');
    subtotal.className = 'subtotal';
    subtotal.textContent = formatEuro.format(linia.preu * linia.quantitat);

    var eliminar = document.createElement('button');
    eliminar.type = 'button';
    eliminar.className = 'eliminar';
    eliminar.textContent = 'Elimina';
    eliminar.dataset.accio = 'eliminar';
    eliminar.dataset.clau = clau;
    eliminar.setAttribute('aria-label', 'Elimina ' + linia.nom + ' de la cistella');

    element.append(descripcio, controls, subtotal, eliminar);
    return element;
  }

  function crearQuantitat(valor) {
    var quantitat = document.createElement('output');
    quantitat.textContent = String(valor);
    return quantitat;
  }

  function botoQuantitat(clau, accio, text, etiqueta) {
    var boto = document.createElement('button');
    boto.type = 'button';
    boto.textContent = text;
    boto.dataset.accio = accio;
    boto.dataset.clau = clau;
    boto.setAttribute('aria-label', etiqueta);
    return boto;
  }

  function iniciarCistella() {
    var llista = document.querySelector('[data-cistella-llista]');
    if (!llista) return;

    var buida = document.querySelector('[data-buida]');
    var contingut = document.querySelector('[data-contingut-cistella]');
    var titolProductes = document.querySelector('[data-titol-productes]');
    var subtotalEl = document.querySelector('[data-subtotal]');
    var enviamentEl = document.querySelector('[data-enviament]');
    var totalEl = document.querySelector('[data-total]');

    function pintar() {
      var cistella = llegirCistella();
      var claus = Object.keys(cistella);
      var subtotal = Math.round(claus.reduce(function (total, clau) {
        return total + cistella[clau].preu * cistella[clau].quantitat;
      }, 0) * 100) / 100;
      var enviament = subtotal === 0 || subtotal >= LLINDAR_ENVIAMENT_GRATUIT ? 0 : COST_ENVIAMENT;

      llista.textContent = '';
      claus.forEach(function (clau) {
        llista.appendChild(crearLinia(clau, cistella[clau]));
      });

      subtotalEl.textContent = formatEuro.format(subtotal);
      enviamentEl.textContent = enviament === 0 ? 'Gratuït' : formatEuro.format(enviament);
      totalEl.textContent = formatEuro.format(subtotal + enviament);
      buida.hidden = claus.length > 0;
      contingut.hidden = claus.length === 0;
      actualitzarComptadors();
    }

    llista.addEventListener('click', function (event) {
      var boto = event.target.closest('[data-accio]');
      if (!boto) return;

      var cistella = llegirCistella();
      var clau = boto.dataset.clau;
      var linia = cistella[clau];
      if (!linia) return;

      var accio = boto.dataset.accio;
      if (accio === 'mes') linia.quantitat += 1;
      if (accio === 'menys') linia.quantitat -= 1;
      if (accio === 'eliminar' || linia.quantitat < 1) {
        delete cistella[clau];
        titolProductes.focus();
      }

      desarCistella(cistella);
      pintar();
    });

    document.querySelector('[data-buidar]').addEventListener('click', function () {
      if (!window.confirm('Vols buidar tota la cistella?')) return;
      desarCistella({});
      pintar();
      titolProductes.focus();
      anunciar('La cistella s\'ha buidat.');
    });

    pintar();
  }

  function iniciar() {
    crearRegioAvisos();
    actualitzarComptadors();

    document.addEventListener('click', function (event) {
      var boto = event.target.closest('[data-afegir]');
      if (boto) afegirProducte(boto.closest('[data-producte]'));
    });

    iniciarCatileg();
    iniciarPunts();
    iniciarFormulari();
    iniciarCistella();
  }

  iniciar();
})();
