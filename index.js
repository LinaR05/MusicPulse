const express = require("express");
const bodyParser = require("body-parser");
const supabaseClient = require("@supabase/supabase-js");
const dotenv = require("dotenv");

const app = express();
const port = 3000;
dotenv.config();

app.use(bodyParser.json());
app.use(express.static(__dirname + "/public"));

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabase = supabaseClient.createClient(supabaseUrl, supabaseKey);

// Deezer's public API, no key needed
const deezerUrl = "https://api.deezer.com";

app.get("/", (req, res) => {
  res.sendFile("public/Home.html", { root: __dirname });
});

app.get("/search", (req, res) => {
  res.sendFile("public/Search.html", { root: __dirname });
});

app.get("/about", (req, res) => {
  res.sendFile("public/About.html", { root: __dirname });
});

app.get("/help", (req, res) => {
  res.sendFile("public/Help.html", { root: __dirname });
});

app.get("/artist", async (req, res) => {
  console.log("Attempting to get Artist");
  console.log(`Request: ${JSON.stringify(req.query)}`);

  const artistName = req.query.name;

  if (!artistName) {
    console.log("Artist name is missing");
    res.statusCode = 400;
    res.json({
      message: "An artist name is required",
    });
    return;
  }

  const search = await fetch(
    `${deezerUrl}/search/artist?q=${encodeURIComponent(artistName)}&limit=1`,
  ).then((result) => result.json());

  if (search.error) {
    console.log(`Error: ${JSON.stringify(search.error)}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to retrieve your data",
    });
    return;
  }

  if (search.data.length === 0) {
    console.log(`Artist: ${artistName} was not found`);
    res.statusCode = 404;
    res.json({
      message: `Could not find an artist named ${artistName}`,
    });
    return;
  }

  const artist = search.data[0];

  const tracks = await fetch(
    `${deezerUrl}/artist/${artist.id}/top?limit=5`,
  ).then((result) => result.json());

  const albums = await fetch(
    `${deezerUrl}/artist/${artist.id}/albums?limit=5`,
  ).then((result) => result.json());

  const similar = await fetch(
    `${deezerUrl}/artist/${artist.id}/related?limit=5`,
  ).then((result) => result.json());

  if (tracks.error || albums.error || similar.error) {
    console.log("Error: Deezer did not send back all of the artist data");
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to retrieve your data",
    });
  } else {
    const output = {
      name: artist.name,
      url: artist.link,
      fans: artist.nb_fan,
      tracks: tracks.data,
      albums: albums.data,
      similar: similar.data,
    };
    console.log(`Recieved Data: ${JSON.stringify(output)}`);
    res.json(output);
  }
});

app.get("/favorites", async (req, res) => {
  console.log("Attempting to get all Favorite Artists");

  const { data, error } = await supabase
    .from("favorite_artist")
    .select()
    .order("created_at", { ascending: false });

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to retrieve your data",
    });
  } else {
    console.log(`Recieved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.post("/favorite", async (req, res) => {
  console.log("Attempting to add Favorite Artist");
  console.log(`Request: ${JSON.stringify(req.body)}`);

  const artistName = req.body.artistName;
  const artistUrl = req.body.artistUrl;
  const listeners = req.body.listeners;

  if (!artistName) {
    res.statusCode = 400;
    res.json({ message: "An artist name is required" });
    return;
  }

  const { data, error } = await supabase
    .from("favorite_artist")
    .insert([
      {
        artist_name: artistName,
        artist_url: artistUrl,
        listeners: listeners,
      },
    ])
    .select();

  if (error) {
    console.log(`Error: ${JSON.stringify(error)}`);
    res.statusCode = 500;
    res.json({
      message: "An error occurred when attempting to save your data",
    });
  } else {
    console.log(`Saved Data: ${JSON.stringify(data)}`);
    res.json(data);
  }
});

app.listen(port, () => {
  console.log(`MusicPulse is available on port: ${port}`);
});
