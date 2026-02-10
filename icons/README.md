# GameTime3 PWA Icons

This folder contains app icons for the Progressive Web App installation.

## Required Icons

Generate icons at the following sizes (PNG format):

- **72x72** - `icon-72x72.png`
- **96x96** - `icon-96x96.png`
- **128x128** - `icon-128x128.png`
- **144x144** - `icon-144x144.png`
- **152x152** - `icon-152x152.png`
- **192x192** - `icon-192x192.png` (minimum for PWA)
- **384x384** - `icon-384x384.png`
- **512x512** - `icon-512x512.png` (recommended, maskable)

## Design Guidelines

- **Background:** Dark theme matching the app (`#1a1f2e` or similar)
- **Icon content:** Timer/stopwatch or crosshairs theme for game timer identity
- **Padding:** Leave ~10% safe zone for maskable icon (512x512)
- **Format:** PNG with transparency
- **Color scheme:** Match app theme colors (blues, purples, with accent highlights)

## Generating Icons

### Option 1: Use an Icon Generator

Upload a single 512x512 source image to a PWA icon generator:
- https://www.pwabuilder.com/imageGenerator
- https://realfavicongenerator.net/

### Option 2: Manual Creation

Use image editing software (Photoshop, GIMP, Figma) to create each size manually from a master design.

### Option 3: Command Line (ImageMagick)

If you have a 512x512 source icon (`source.png`):

```bash
# Generate all sizes
convert source.png -resize 72x72 icon-72x72.png
convert source.png -resize 96x96 icon-96x96.png
convert source.png -resize 128x128 icon-128x128.png
convert source.png -resize 144x144 icon-144x144.png
convert source.png -resize 152x152 icon-152x152.png
convert source.png -resize 192x192 icon-192x192.png
convert source.png -resize 384x384 icon-384x384.png
cp source.png icon-512x512.png
```

## Testing

After generating icons:
1. Clear browser cache
2. Reload the app
3. Check browser DevTools → Application → Manifest to verify icons load
4. Install the PWA on a mobile device to test home screen icon

## Maskable Icon (512x512)

The 512x512 icon is marked as "maskable" in the manifest, meaning it should have important content centered with safe padding for adaptive icon shapes (circles, rounded squares) on Android.
