let artistData;
let trackChart;
let albumSwiper;
let savedArtists = [];

async function searchArtist() {
  const artistName = document.getElementById("artistName").value;
  const searchMessage = document.getElementById("searchMessage");
  searchMessage.innerHTML = "";

  const result = await fetch(
    `/artist?name=${encodeURIComponent(artistName)}`,
  ).then((response) => response.json());

  if (result.message) {
    searchMessage.innerHTML = result.message;
    return;
  }

  artistData = result;
  showArtist();
}

function showArtist() {
  document.getElementById("resultsTitle").innerHTML =
    `Results for "${artistData.name}"`;
  document.getElementById("fans").innerHTML = Number(
    artistData.fans,
  ).toLocaleString();

  showTracks();
  showAlbums();
  showSimilar();

  document.getElementById("results").style.display = "block";
}

function showTracks() {
  const trackList = document.getElementById("trackList");
  trackList.innerHTML = "";

  const labels = [];
  const playData = [];

  artistData.tracks.forEach((track) => {
    const listItem = document.createElement("li");
    listItem.innerHTML = track["title"];
    trackList.appendChild(listItem);

    labels.push(track["title"]);
    playData.push(track["rank"]);
  });

  if (trackChart) {
    trackChart.destroy();
  }

  const ctx = document.getElementById("trackChart");
  trackChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Deezer rank",
          data: playData,
          borderWidth: 1,
        },
      ],
    },
    options: {
      scales: {
        y: {
          beginAtZero: true,
        },
      },
    },
  });
}

function showAlbums() {
  const albumWrapper = document.getElementById("albumWrapper");
  albumWrapper.innerHTML = "";

  artistData.albums.forEach((album) => {
    const slide = document.createElement("div");
    slide.setAttribute("class", "swiper-slide");
    slide.innerHTML = `<h4>${album["title"]}</h4><p>Released ${album["release_date"]}</p>`;
    albumWrapper.appendChild(slide);
  });

  if (albumSwiper) {
    albumSwiper.destroy(true, true);
  }

  albumSwiper = new Swiper(".swiper", {
    loop: true,
    navigation: {
      nextEl: ".swiper-button-next",
      prevEl: ".swiper-button-prev",
    },
    pagination: {
      el: ".swiper-pagination",
      clickable: true,
    },
  });
}

function showSimilar() {
  const similarList = document.getElementById("similarList");
  similarList.innerHTML = "";

  artistData.similar.forEach((similarArtist) => {
    const button = document.createElement("button");
    button.innerHTML = similarArtist["name"];
    button.setAttribute("class", "artist-btn");
    button.onclick = function () {
      searchByName(similarArtist["name"]);
    };
    similarList.appendChild(button);
  });
}

function searchByName(artistName) {
  document.getElementById("artistName").value = artistName;
  searchArtist();
  window.scrollTo(0, 0);
}

async function saveArtist() {
  const saveMessage = document.getElementById("saveMessage");
  saveMessage.innerHTML = "";

  const alreadySaved = savedArtists.some(
    (artist) => artist["artist_name"] === artistData.name,
  );
  if (alreadySaved) {
    saveMessage.innerHTML = `${artistData.name} is already saved`;
    return;
  }

  const result = await fetch("/favorite", {
    method: "POST",
    body: JSON.stringify({
      artistName: artistData.name,
      artistUrl: artistData.url,
      listeners: artistData.fans,
    }),
    headers: {
      "content-type": "application/json",
    },
  }).then((response) => response.json());

  if (result.message) {
    saveMessage.innerHTML = result.message;
    return;
  }

  await loadFavorites();
}

async function loadFavorites() {
  const savedList = document.getElementById("savedList");

  await fetch("/favorites")
    .then((response) => response.json())
    .then((responseJson) => {
      if (responseJson.message) {
        document.getElementById("saveMessage").innerHTML = responseJson.message;
        return;
      }

      savedArtists = responseJson;
      savedList.innerHTML = "";

      savedArtists.forEach((artist) => {
        const button = document.createElement("button");
        button.innerHTML = artist["artist_name"];
        button.setAttribute("class", "artist-btn");
        button.onclick = function () {
          searchByName(artist["artist_name"]);
        };
        savedList.appendChild(button);
      });
    });
}

window.onload = loadFavorites;
