import os
from pathlib import Path
import httpx
from fastapi import FastAPI, HTTPException, Query
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

BASE = Path(__file__).resolve().parent
KEY = os.getenv("YOUTUBE_API_KEY", "").strip()
app = FastAPI(title="VideoHub", version="0.1.0")
app.mount("/static", StaticFiles(directory=BASE / "static"), name="static")

@app.get("/")
async def home():
    return FileResponse(BASE / "static" / "index.html")

@app.get("/api/feed")
async def published_feed():
    """Return locally hosted VideoHub originals that are present on disk."""
    video_file = BASE / "static" / "videos" / "videohub_intro.mp4"
    if not video_file.is_file():
        return {"items": []}
    return {
        "items": [{
            "id": "videohub-intro",
            "title": "VideoHub | A New Video Universe",
            "channel": "VideoHub Originals",
            "description": "The cinematic VideoHub introduction.",
            "thumbnail": "/static/videos/videohub_intro-poster.jpg",
            "video_url": "/static/videos/videohub_intro.mp4",
            "platform": "VIDEOHUB"
        }]
    }

@app.get("/api/health")
async def health():
    return {"status": "ok", "youtube_configured": bool(KEY)}

@app.get("/api/search")
async def search(q: str = Query(..., min_length=2, max_length=100), page_token: str | None = None):
    if not KEY:
        raise HTTPException(503, "Set YOUTUBE_API_KEY in the service environment.")
    params = {"part":"snippet", "type":"video", "q":q, "maxResults":12, "safeSearch":"strict", "key":KEY}
    if page_token: params["pageToken"] = page_token
    async with httpx.AsyncClient(timeout=15) as client:
        try:
            response = await client.get("https://www.googleapis.com/youtube/v3/search", params=params)
            response.raise_for_status()
        except httpx.HTTPStatusError as exc:
            raise HTTPException(502, "YouTube API request failed.") from exc
        except httpx.RequestError as exc:
            raise HTTPException(502, "Could not reach YouTube.") from exc
    data = response.json()
    items = []
    for item in data.get("items", []):
        vid = item.get("id", {}).get("videoId")
        s = item.get("snippet", {})
        if vid:
            thumbs = s.get("thumbnails", {})
            items.append({"id":vid,"title":s.get("title",""),"channel":s.get("channelTitle",""),
              "published_at":s.get("publishedAt",""),"thumbnail":(thumbs.get("high") or thumbs.get("medium") or thumbs.get("default") or {}).get("url"),
              "embed_url":f"https://www.youtube-nocookie.com/embed/{vid}"})
    return {"items":items,"next_page_token":data.get("nextPageToken")}
