# Cim i Gra

Web estàtica de Cim i Gra, un torrat de cafè artesanal des de l'obrador de Girona. Les pàgines permeten consultar el catàleg de cafès, conèixer el procés de torrat, trobar els punts de venda, contactar amb l'equip i afegir cafès a una cistella.

## Pàgines

| Fitxer | Contingut |
| --- | --- |
| `web/index.html` | Inici |
| `web/cafes.html` | Catàleg de cafès amb filtres i ordenació |
| `web/torrat.html` | El procés de torrat, amb vídeo |
| `web/punts.html` | Punts de venda amb filtre per ciutat i mapa |
| `web/nosaltres.html` | Qui som |
| `web/contacte.html` | Formulari de contacte i mapa de l'obrador |
| `web/cistella.html` | Cistella de la compra |
| `web/privacitat.html` | Política de privadesa i crèdits de les imatges i el vídeo |

## Estructura

```
web/
  *.html            Una pàgina per secció, amb URL pròpia
  css/style.css     Estils compartits per a totes les pàgines
  js/main.js        Cistella, filtres del catàleg, punts de venda i formulari
  img/              Fotografies amb llicència lliure de Wikimedia Commons
                    i imatges generades per a les seccions sense fotografia adequada
  video/torrat.webm Vídeo d'una torrefactora ICEBE B25 (CC BY-SA 4.0), comprimit a 720p
.github/workflows/pages.yml   Publicació automàtica a GitHub Pages
```

Els fitxers de l'arrel (`app/`, `components/`, `lib/`, `package.json`, etc.) són la plantilla de v0 (Next.js) i no els usa el lloc. No es publiquen.

## Tecnologia

- HTML5 semàntic (`header`, `nav`, `main`, `section`, `article`, `figure`, `dl`) i microdades de Schema.org als productes.
- CSS3 sense frameworks: variables per als colors i les mides, graelles i flexbox, i punts de ruptura per a mòbil i escriptori.
- JavaScript vanilla sense dependències. Fa servir `localStorage` per desar la cistella al navegador.
- Mapes amb incrustacions d'OpenStreetMap (iframes), sense clau d'API ni biblioteca externa.
- Publicació amb GitHub Actions a GitHub Pages.

## Decisions de disseny

- **Paleta:** tons torrats per als textos i els botons, i un crema càlid de fons. Els enllaços i el focus de teclat fan servir un to caramel visible sobre fons clar.
- **Tipografia:** Georgia per als títols i el logotip, i la lletra del sistema per al cos del text. No es carrega cap font externa, així que el lloc és més ràpid i no envia peticions a tercers.
- **Navegació:** menú horitzontal amb la pàgina actual marcada (`aria-current`), un enllaç per saltar al contingut i la cistella sempre visible. En mòbil, el menú baixa sota el logotip a amplada completa.
- **Imatges:** cada una té text alternatiu en català i dimensions fixes, perquè la pàgina no salti en carregar-se. Les que estan fora de pantalla es carreguen en diferit.
- **Vídeo:** element `video` amb controls natius i `preload="metadata"`. No s'reprodueix sol.
- **Mapes:** les incrustacions d'OpenStreetMap substitueixen Leaflet. El selector de punts de venda canvia el mapa per a cada ciutat.

## Limitacions

- **Cistella:** les dades es guarden només al navegador de cada persona. No hi ha cap servidor, ni sincronització, ni passarel·la de pagament.
- **Formulari de contacte:** en lloc d'enviar les dades a un servidor, obre el client de correu de la persona amb el missatge preparat. El lloc no desa cap missatge.
- **Preus i productes:** estan escrits a l'HTML. Per canviar-los cal editar els fitxers `web/*.html`.

## Executar en local

El lloc és estàtic i no necessita instal·lació. Des de l'arrel del repositori:

```bash
cd web
python3 -m http.server 8080
```

Després obre `http://localhost:8080` al navegador.

## Publicació a GitHub Pages

El workflow `.github/workflows/pages.yml` publica la carpeta `web/` cada vegada que es fa un push a `main`. Per activar-lo cal fer una sola vegada:

1. Ves a **Settings > Pages** del repositori.
2. A **Build and deployment**, tria **Source: GitHub Actions**.

Després de la primera publicació, el lloc és accessible a `https://<usuari>.github.io/<repositori>/`. Totes les rutes són relatives, així que funciona tant en un domini arrel com en una subcarpeta.

## Crèdits

Les fotografies de cafè i de l'entorn del torrat provenen de Wikimedia Commons, amb la llicència i l'autor indicats a la pàgina de privadesa. Les imatges de cafè verd, cafè mòlt, bosses, envasat, obrador i equip són generades i no mostren persones reals.
