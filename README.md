# 🐱 Doodle Cat

A fun and addictive Doodle Jump clone with a cute cat theme! Bounce your way to the top and avoid obstacles in this endless vertical platformer.

## 🎮 Play Now

**Live Game:** [https://doodle-cat.vercel.app](https://doodle-cat.vercel.app)

## ✨ Features

### Gameplay
- **Endless vertical scrolling** - The higher you go, the higher your score!
- **Auto-bounce mechanics** - Your cat automatically bounces on platforms
- **Multiple control options** - Keyboard, mouse, touch, and tilt controls

### Platform Types
- 🟤 **Normal platforms** - Standard bouncing platforms
- 🔵 **Moving platforms** - Platforms that move left and right
- 🟫 **Breakable platforms** - These break after one bounce!
- 🟢 **Spring platforms** - Launch yourself extra high

### Enemies & Obstacles
- 🐕 **Dogs** - Angry dogs that end your game
- 💦 **Water splashes** - Cats hate water! Avoid them

### Power-Ups
- 🧶 **Yarn ball** - Gives you a protective shield for 5 seconds
- 🌿 **Catnip** - Speed boost for 3 seconds
- 🐟 **Fish** - Bonus points (+50)

### Visual Features
- ☁️ **Animated clouds** floating in the background
- 🐦 **Flying birds** for atmosphere
- 🎨 **Cute hand-drawn style** with vibrant colors
- 📱 **Fully responsive** - Works on any device

## 🎯 How to Play

### Desktop
- **Arrow Keys** or **A/D** - Move left and right
- **Mouse** - Click left/right side of screen to move

### Mobile
- **Tap** - Tap left or right side to move
- **Swipe** - Swipe left or right
- **Tilt** - Tilt your device (requires permission on iOS)

## 📊 Scoring

- Your score increases as you climb higher
- Each 10 pixels = 1 point
- Collect fish for bonus points
- High score is saved locally in your browser

## 🛠️ Technical Details

### Built With
- **HTML5 Canvas** - For smooth 60 FPS gameplay
- **Vanilla JavaScript** - No frameworks, pure performance
- **CSS3** - Modern styling and animations
- **Capacitor** - iOS app support

### Project Structure
```
doodle-cat/
├── index.html          # Main HTML file
├── style.css           # Styling and UI
├── game.js             # Game logic and physics
├── www/                # Build output for web
├── ios/                # iOS app (Capacitor)
├── capacitor.config.json
├── package.json
└── vercel.json         # Deployment configuration
```

## 🚀 Development

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Setup
```bash
# Install dependencies
npm install

# Build for web
npm run build

# Sync with iOS (requires Xcode)
npm run sync
```

### Local Development
```bash
# Serve locally
python3 -m http.server 8000

# Or use any static file server
npx serve .
```

### Deploy to Vercel
```bash
vercel --prod
```

## 📱 iOS Build

The game includes full Capacitor setup for iOS:

```bash
# Sync web assets to iOS
npx cap sync ios

# Open in Xcode
npx cap open ios
```

## 🎨 Game Mechanics

### Physics
- **Gravity:** 0.5 pixels/frame²
- **Jump velocity:** -15 pixels/frame
- **Spring boost:** 1.8x jump force
- **Move speed:** 5 pixels/frame (7.5 with catnip)

### Collision Detection
- Platform collision on downward velocity only
- Enemy collision with shield protection option
- Power-up collection with visual feedback

### Platform Generation
- Dynamic generation as you scroll
- Randomized platform types (15% moving, 10% breakable, 7% spring)
- Enemy spawn rate increases with score
- Power-ups appear randomly (10% chance)

## 🏆 Tips & Tricks

1. **Look ahead** - Plan your jumps before you get there
2. **Use spring platforms** - They give you huge boosts
3. **Collect yarn balls** - Shields let you survive one hit
4. **Watch for moving platforms** - Time your jumps carefully
5. **Avoid breakable platforms** - They're risky at high speeds
6. **Get catnip** - Speed boosts help reach distant platforms

## 📄 License

MIT License - Feel free to use and modify!

## 🎉 Credits

Created with ❤️ for cat lovers and Doodle Jump fans everywhere!

---

**Enjoy the game!** 🐱✨
