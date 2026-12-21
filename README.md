# MusicPulse

MusicPulse lets you search for a music artist and see their top tracks, albums, similar artists and how many fans they have on Deezer. You can also save artists to a list and come back to them later.

## Target Browsers

Desktop versions of Chrome, Safari, Firefox and Edge. It was not made for iOS or Android.

[Link to Developer Manual](#developer-manual)

---

# Developer Manual

The front end is HTML, CSS and JavaScript in the `public` folder. The back end is Node.js and Express in `index.js`. Saved artists are stored in Supabase and the artist data comes from the Deezer API, which doesn't need a key.

## How to Install

You need Node.js 22 or higher and a Supabase account.

1. Clone the repo and install the dependencies

```bash
git clone https://github.com/LinaR05/MusicPulse.git
cd MusicPulse
npm install
```

2. Create the table in the Supabase SQL Editor

```sql
create table favorite_artist (
  id bigint generated always as identity primary key,
  artist_name text not null,
  artist_url text,
  listeners bigint,
  created_at timestamptz default now()
);
```

3. Make a `.env` file in the main folder. Don't commit this file.

```
SUPABASE_URL=your url
SUPABASE_KEY=your publishable key
```

## How to Run

Run `npm start` and go to http://localhost:3000

To deploy, import the repo in Vercel and add `SUPABASE_URL` and `SUPABASE_KEY` as environment variables.

## Tests

There are no tests written for this project yet.

## API

| Method | Endpoint | What it does |
|---|---|---|
| GET | `/artist?name=Drake` | Gets an artist's tracks, albums, similar artists and fan count from Deezer |
| GET | `/favorites` | Gets all of the saved artists from the database |
| POST | `/favorite` | Saves an artist to the database. Send `artistName`, `artistUrl` and `listeners` as JSON |

`/`, `/search`, `/about` and `/help` are GET routes that load the pages.

## Known Bugs

- The "already saved" message stays up when you search a different artist
- If Deezer is down, no error message shows on the page
- There are no accounts, so everyone sees the same saved list

## Future Development

- Fix the bugs above
- Add a button to remove a saved artist
- Add user accounts
- Write tests for the API endpoints