# VideoHub S01

A responsive video discovery starter: search public YouTube videos with FastAPI and play them using YouTube's privacy-enhanced official embed.

## Run locally
1. Install dependencies: `pip install -r requirements.txt`
2. Create a YouTube Data API v3 key in Google Cloud Console.
3. Set `YOUTUBE_API_KEY` in your environment.
4. Run `uvicorn app:app --reload` from this folder.
5. Open http://127.0.0.1:8000

## Deploy
The parent repository's Render Blueprint includes a VideoHub service rooted at this directory. Set `YOUTUBE_API_KEY` as a secret environment variable in Render.

## Roadmap
- [x] S01 YouTube search and official embedded playback
- [ ] S02 supported Instagram embeds
- [ ] S03 supported Facebook video embeds
- [ ] S04 investigate approved Snapchat public-content integrations
- [ ] S05 Firebase accounts, favourites and playlists
- [ ] S06 unified multi-platform discovery

VideoHub does not bypass privacy, login, regional or embedding restrictions, and does not download or rehost videos.
