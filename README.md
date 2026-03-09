# BlockySite Enhanced 🛡️

<img src="./dist/images/icon.png" align="right"
     alt="BlockySite Enhanced" width="178" height="178">

An advanced NSFW filter extension for Chrome with customizable settings, statistics tracking, and multiple filtering modes.

## Features

### Core Functionality
- Real-time NSFW image detection using NSFW.js
- Automatic filtering of inappropriate content
- **Enhanced gore/violence detection** using multi-layered approach:
  - Context-aware detection (page content, URL analysis)
  - Visual characteristic analysis (filename, alt text, surrounding text)
  - Keyword-based filtering for blood, weapons, violence
  - **NEW: RGB color analysis** - Detects blood-like red colors in images
  - Automatic strict mode on gore-related pages

### Enhanced Features ✨
- **Customizable Sensitivity Levels**: Choose between strict, moderate, or relaxed detection
- **Multiple Filter Actions**: Replace, blur (click-to-reveal), or hide NSFW content
- **Whitelist/Blacklist**: Control which sites are filtered
- **Statistics Dashboard**: Track blocked images count
- **Modern UI**: Clean popup and settings interface
- **Per-Site Control**: Enable/disable protection for specific domains

## Installation 

Clone this repository and navigate inside the project folder and install the dependencies by running:

```bash
npm install
```

After installing the dependencies, build the project by executing:

```bash
npm run-script build
```

After you have finished the above, open Google Chrome and open the Extension Management page by navigating to `chrome://extensions` or by opening Settings and clicking Extensions from the bottom left.

Enable Developer Mode by clicking the toggle switch next to Developer mode.

Click the LOAD UNPACKED button and select the extension directory (`dist`).

## Usage

### Quick Access
Click the extension icon to:
- Toggle protection on/off
- View blocked images statistics
- Check current site status
- Access settings

### Settings Page
Right-click the extension icon and select "Options" to configure:
- **Detection Sensitivity**: Strict, Moderate, or Relaxed
- **Filter Action**: Replace, Blur, or Hide
- **Whitelisted Domains**: Sites where filtering is disabled
- **Blacklisted Domains**: Sites with extra strict filtering

## Configuration Options

### Sensitivity Levels
- **Strict**: Most protective, may have false positives (30% threshold)
- **Moderate**: Balanced detection (50% threshold) - Default
- **Relaxed**: Least restrictive, fewer false positives (70% threshold)

### Filter Actions
- **Replace**: Swap NSFW images with safe placeholder images
- **Blur**: Apply blur effect with click-to-reveal functionality
- **Hide**: Completely remove NSFW images from the page

## Technical Details

Model used: [**nsfwjs**](https://github.com/infinitered/nsfwjs) developed by [**Infinite Red, Inc.**](https://github.com/infinitered)

Original inspiration: [**NSFW Filter**](https://github.com/nsfw-filter/nsfw-filter)

Supported browsers: [**Google Chrome**](#installation)

## Credits

- Original concept: BlockySite by Chetan KH511
- NSFW detection: NSFW.js by Infinite Red, Inc.
- Enhanced version with additional features and modern UI
- Comments on the code done by Claude and ChatGPT for better understanding

## License

MIT License - Feel free to modify and distribute

# guardian_eye
