import Database from 'better-sqlite3';
import path from 'path';
import { execSync } from 'child_process';
import fs from 'fs';

const DB_PATH = path.join(process.cwd(), 'data', 'recap.db');
const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads');
const db = new Database(DB_PATH);

async function convertMedia() {
  const scenes = db.prepare('SELECT id, media_url, media_type FROM scenes').all();
  console.log(`Found ${scenes.length} scenes to process.`);

  for (const scene of scenes) {
    const filename = scene.media_url.split('/').pop();
    if (!filename) continue;

    const inputPath = path.join(UPLOADS_DIR, filename);
    if (!fs.existsSync(inputPath)) {
      console.log(`File not found: ${inputPath}`);
      continue;
    }

    const nameWithoutExt = path.parse(filename).name;
    let newFilename = '';
    let newMediaType = scene.media_type;

    try {
      if (scene.media_type === 'photo') {
        newFilename = `${nameWithoutExt}.webp`;
        const outputPath = path.join(UPLOADS_DIR, newFilename);
        
        console.log(`Converting image: ${filename} -> ${newFilename}`);
        // Convert to WebP with high quality (85-90 is usually plenty and lossy but visually indistinguishable)
        execSync(`convert "${inputPath}" -quality 85 "${outputPath}"`);
        
        newMediaType = 'photo';
      } else if (scene.media_type === 'video' || scene.media_type === 'live_photo') {
        newFilename = `${nameWithoutExt}.mp4`;
        const outputPath = path.join(UPLOADS_DIR, newFilename);
        
        console.log(`Optimizing video: ${filename} -> ${newFilename}`);
        // Convert to MP4 (H.264) with reasonable CRF (23 is default, 18-20 for higher quality)
        // using faststart for web streaming
        execSync(`ffmpeg -i "${inputPath}" -vcodec libx264 -crf 20 -preset medium -acodec aac -movflags +faststart -y "${outputPath}"`);
        
        newMediaType = 'video';
      }

      if (newFilename && newFilename !== filename) {
        const newUrl = `/uploads/${newFilename}`;
        db.prepare('UPDATE scenes SET media_url = ?, media_type = ? WHERE id = ?').run(newUrl, newMediaType, scene.id);
        console.log(`Updated database for scene ${scene.id}`);
        
        // Optional: delete old file
        // fs.unlinkSync(inputPath);
      }
    } catch (err) {
      console.error(`Error processing ${filename}:`, err);
    }
  }
}

convertMedia().then(() => {
  console.log('Conversion complete.');
  process.exit(0);
});
