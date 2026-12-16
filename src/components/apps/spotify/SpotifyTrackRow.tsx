import { ExternalLink, Heart, Loader2, Pause, Play } from "lucide-react";
import { formatDurationMs, type SpotifyTrack } from "../../../data/spotify";
import { SpotifyArtwork } from "./SpotifyArtwork";
import { sharedSpotifyAudio, useSharedSpotifyAudio } from "./spotify-audio";

interface SpotifyTrackRowProps {
  track: SpotifyTrack;
  index: number;
  isSelected: boolean;
  isLiked: boolean;
  onSelect: (track: SpotifyTrack) => void;
  onToggleLike: (trackId: string) => void;
}

export function SpotifyTrackRow({
  track,
  index,
  isSelected,
  isLiked,
  onSelect,
  onToggleLike,
}: SpotifyTrackRowProps) {
  const audio = useSharedSpotifyAudio();
  const isCurrent = audio.trackId === track.id;
  const isPlaying = isCurrent && audio.isPlaying;
  const isLoading = isCurrent && audio.isLoading && !audio.isPlaying;

  // The track that is already loaded pauses/resumes; any other track starts playing.
  const activate = () => {
    if (isPlaying) sharedSpotifyAudio.togglePlay(track);
    else if (!isLoading) onSelect(track);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      className={`spotify-track-row${isSelected ? " is-selected" : ""}${isPlaying ? " is-playing" : ""}`}
      onClick={activate}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      }}
      aria-label={`Select ${track.title} by ${track.artist}`}
      aria-pressed={isSelected}
    >
      <div className="spotify-track-num">
        <span className="spotify-track-num-idle" aria-hidden="true">
          {isLoading ? (
            <Loader2 size={14} className="spotify-spin" />
          ) : isPlaying ? (
            <span className="spotify-eq">
              <i />
              <i />
              <i />
            </span>
          ) : isSelected ? (
            <Play size={13} className="inline text-[#169C46] fill-[#1DB954]" />
          ) : (
            index + 1
          )}
        </span>
        <button
          type="button"
          className="spotify-track-num-btn"
          tabIndex={-1}
          onClick={(e) => {
            e.stopPropagation();
            activate();
          }}
          aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        >
          {isPlaying ? (
            <Pause size={14} fill="currentColor" aria-hidden="true" />
          ) : (
            <Play size={14} fill="currentColor" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="spotify-track-main">
        <SpotifyArtwork
          src={track.coverSrc}
          alt={`${track.album} cover`}
          fallbackColor={track.accentColor}
          fallbackText={track.artist}
          className="spotify-track-thumb"
        />
        <div className="spotify-track-info">
          <div className="spotify-track-title">{track.title}</div>
          <div className="spotify-track-artist">{track.artist}</div>
        </div>
      </div>

      <div className="spotify-track-album">{track.album}</div>

      <button
        type="button"
        className={`spotify-like-btn${isLiked ? " is-liked" : ""}`}
        onClick={(e) => {
          e.stopPropagation();
          onToggleLike(track.id);
        }}
        aria-label={isLiked ? `Remove ${track.title} from Liked songs` : `Save ${track.title} to Liked songs`}
        aria-pressed={isLiked}
      >
        <Heart
          size={15}
          fill={isLiked ? "#1ed760" : "none"}
          aria-hidden="true"
        />
      </button>

      <div className="spotify-track-duration">{formatDurationMs(track.durationMs)}</div>

      <a
        href={track.spotifyUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="spotify-ext-link"
        onClick={(e) => e.stopPropagation()}
        aria-label={`Open ${track.title} in Spotify`}
        title="Open in Spotify"
      >
        <ExternalLink size={14} aria-hidden="true" />
      </a>
    </div>
  );
}

