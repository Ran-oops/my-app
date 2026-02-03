import time
from pathlib import Path
from app.core.config import Settings


def cleanup_old_files(settings: Settings, max_age_hours: int = 24) -> int:
    """Remove files older than max_age_hours."""
    current_time = time.time()
    max_age_seconds = max_age_hours * 3600
    deleted_count = 0

    for directory in [settings.upload_dir, settings.output_dir]:
        dir_path = Path(directory)
        if not dir_path.exists():
            continue

        for file_path in dir_path.iterdir():
            if file_path.is_file():
                file_age = current_time - file_path.stat().st_mtime
                if file_age > max_age_seconds:
                    try:
                        file_path.unlink()
                        deleted_count += 1
                    except Exception as e:
                        # Log error but continue cleaning other files
                        print(f"Failed to delete {file_path}: {e}")

    return deleted_count


def manual_cleanup(settings: Settings) -> dict[str, int]:
    """Run cleanup manually and return stats."""
    deleted = cleanup_old_files(settings)
    return {"deleted_files": deleted}


def get_directory_stats(settings: Settings) -> dict[str, dict[str, int]]:
    """Get statistics about files in upload and output directories."""
    stats = {
        "uploads": {"files": 0, "total_size_mb": 0},
        "outputs": {"files": 0, "total_size_mb": 0},
    }

    for dir_key, directory in [
        ("uploads", settings.upload_dir),
        ("outputs", settings.output_dir),
    ]:
        dir_path = Path(directory)
        if dir_path.exists():
            for file_path in dir_path.iterdir():
                if file_path.is_file():
                    stats[dir_key]["files"] += 1
                    stats[dir_key]["total_size_mb"] += (
                        file_path.stat().st_size / 1024 / 1024
                    )

    return stats
