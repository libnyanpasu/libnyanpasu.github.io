// Composes the default 1200x630 social card (`og:image`) from the project banner.
// Run `node scripts/generate-social-card.mjs` after the banner changes and commit the result.
import sharp from "sharp";

const WIDTH = 1200;
const HEIGHT = 630;
const BANNER = "public/images/banner/nyanpasu_banner.png";
const OUTPUT = "public/images/social-card.png";
// The banner's own cream background, so its transparent rounded corners blend in.
const BACKGROUND = "#fdfbf6";

const banner = await sharp(BANNER)
  .resize({ width: WIDTH - 80 })
  .toBuffer({ resolveWithObject: true });

await sharp({
  create: { width: WIDTH, height: HEIGHT, channels: 3, background: BACKGROUND },
})
  .composite([
    {
      input: banner.data,
      left: 40,
      top: Math.round((HEIGHT - banner.info.height) / 2),
    },
  ])
  .png({ compressionLevel: 9, palette: true, quality: 90 })
  .toFile(OUTPUT);

console.log(`Wrote ${OUTPUT}`);
