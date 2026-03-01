// ===== GESTION DES JOURS =====
const joursSemaine = [
  "Lundi",
  "Mardi",
  "Mercredi",
  "Jeudi",
  "Vendredi",
  "Samedi",
  "Dimanche"
];

const ajd = new Date();
const options = { weekday: "long" };
let jourActuel = ajd.toLocaleDateString("fr-FR", options);
jourActuel = jourActuel.charAt(0).toUpperCase() + jourActuel.slice(1);

const indexJour = joursSemaine.indexOf(jourActuel);
const tabJourEnOrdre = joursSemaine
  .slice(indexJour)
  .concat(joursSemaine.slice(0, indexJour));

// ===== CLE API =====
const CLEFAPI = "db80c15adef8126dafb074ac759a65ff";

// ===== DOM =====
const temperature = document.querySelector(".temperature");
const localisation = document.querySelector(".localisation");
const temps = document.querySelector(".temps");
const img = document.querySelector(".bloc-logo img");

const heureNom = document.querySelectorAll(".heure-nom-prevision");
const heureTemp = document.querySelectorAll(".heure-prevision-valeur");

const jourNom = document.querySelectorAll(".jour-prevision-nom");
const jourTemp = document.querySelectorAll(".jour-prevision-temp");

const overlay = document.querySelector(".overlay");

let resultatAPI;

// ===== GESTION DES ONGLETS =====
const tabButtons = document.querySelectorAll(".tab-btn");
const tabContents = document.querySelectorAll(".tab-content");

tabButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    tabButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    tabContents.forEach(content => content.classList.remove("active"));
    const tabId = btn.getAttribute("data-tab");
    document.getElementById(tabId).classList.add("active");
  });
});

// ===== GEOLOCALISATION =====
if (navigator.geolocation) {
  navigator.geolocation.getCurrentPosition(
    position => {
      const long = position.coords.longitude;
      const lat = position.coords.latitude;
      AppelAPI(long, lat);
    },
    () => {
      alert("Vous devez accepter la géolocalisation.");
    }
  );
}

// ===== APPEL API =====
function AppelAPI(long, lat) {
  const apiUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${long}&units=metric&lang=fr&appid=${CLEFAPI}`;

  fetch(apiUrl)
    .then(reponse => {
      if (!reponse.ok) {
        if (reponse.status === 401) {
          throw new Error("Clé API invalide. Veuillez vérifier votre clé API.");
        } else if (reponse.status === 429) {
          throw new Error("Limite API dépassée. Réessayez plus tard.");
        } else {
          throw new Error("Erreur API: " + reponse.status);
        }
      }
      return reponse.json();
    })
    .then(data => {
      resultatAPI = data;

      // ===== METEO ACTUELLE =====
      const current = resultatAPI.list[0];
      temperature.textContent = `${Math.trunc(current.main.temp)}°`;
      localisation.textContent = resultatAPI.city.name;
      temps.textContent = current.weather[0].description;

      const heureActuelle = new Date().getHours();

      if (heureActuelle >= 6 && heureActuelle < 21) {
        img.src = `img/jour/${current.weather[0].icon}.svg`;
      } else {
        img.src = `img/nuit/${current.weather[0].icon}.svg`;
      }

      // ===== PREVISIONS HEURES =====
      for (let i = 0; i < heureNom.length && i < resultatAPI.list.length; i++) {
        const date = new Date(resultatAPI.list[i].dt * 1000);
        heureNom[i].textContent = `${date.getHours()}h`;
        heureTemp[i].textContent = `${Math.trunc(resultatAPI.list[i].main.temp)}°`;
      }

      // ===== PREVISIONS JOURS =====
      const dailyData = [];
      resultatAPI.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const dayName = date.toLocaleDateString("fr-FR", { weekday: "long" });
        if (!dailyData.find(d => d.day === dayName)) {
          dailyData.push({ day: dayName, temp: item.main.temp });
        }
      });

      for (let k = 0; k < jourNom.length && k < dailyData.length; k++) {
        jourNom[k].textContent = dailyData[k].day.slice(0, 3);
        jourTemp[k].textContent = `${Math.trunc(dailyData[k].temp)}°`;
      }

      // ===== SUPPRESSION OVERLAY =====
      overlay.classList.add("disparition");
    })
    .catch(error => {
      console.error("Erreur lors de l'appel API:", error);
      alert(error.message || "Une erreur s'est produite lors de la récupération des données météo.");
    });
}
