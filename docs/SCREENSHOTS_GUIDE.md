# Screenshot Guide for README

This document outlines what screenshots to add to the main README to make it more visually appealing and informative for new users.

## Recommended Screenshots

### 1. Hero Image (Top of README)
**Location**: Right after the title and tagline

**Suggested image**: 
- Side-by-side phone mockups showing the Home screen
- Both partners' views with different moods
- Clean, professional presentation

**Dimensions**: 1200x630px for social media preview compatibility

**How to create**:
```bash
# Take screenshots on both devices
# Use a mockup generator like:
# - Rotato (https://rotato.app)
# - Mockuphone (https://mockuphone.com)
# - Device Frames (https://deviceframes.com)
```

---

### 2. Installation Demo
**Location**: In the Installation section

**Images needed**:
- Android: Enable Unknown Sources screen
- iOS: TestFlight invitation screen (when available)

---

### 3. Getting Started Flow
**Location**: After "Getting Started" section

**Screenshots** (3-4 images in a row):
1. **Sign up screen** - Create account form
2. **Link partner screen** - Partner linking interface
3. **Home dashboard** - First view after setup
4. **Partner linked** - Success state

---

### 4. Feature Showcase
**Location**: Throughout the Features section

Create a grid for each major feature:

#### Home (Sanctuary)
- Home dashboard with all quick actions visible
- Daily gift card being revealed
- Weekly reflection card (Sunday view)

#### Check-In
- Mood quadrant selector
- Specific mood choices screen
- Partner's mood shown on home

#### Hugs
- Send hug screen with whisper text
- Hug received notification
- Breathe together animation

#### Let's Chat
- Template picker modal
- Message composition with guidance
- Active conversation card

#### Together
- Together hub screen
- Calendar with events
- Vision board with sections
- Memory detail with photo
- Monthly memories grid

#### Distraction Tools
- Distraction hub
- One game in action (2048 or Hidden Number)

#### Splitting (SOS)
- Splitting intro screen
- Space window countdown
- Partner's view of your countdown

#### Help Desk
- Incident list
- Log incident form
- Incident detail with timeline

#### Vault
- Vault collection showing multiple cards
- Card stack viewer
- Gift sending interface

#### Support Profile
- Profile hub with sections
- Section editor
- Partner's view of your profile

#### Achievements
- Achievements screen with badges
- Badge detail modal
- Level progression

---

### 5. Notifications
**Location**: In Notifications section

**Images**:
- Notifications inbox with unread badges
- Push notification on lock screen (iOS and Android)
- Notification settings screen

---

### 6. Mobile Platform Examples
**Location**: Throughout, showing both platforms

For key screens, show both:
- **iOS** version (rounded corners, SF font, iOS navigation)
- **Android** version (Material Design, Android navigation)

This demonstrates platform-specific polish.

---

## Screenshot Standards

### Device Choices
- **iOS**: iPhone 14 Pro or iPhone 15 Pro (standard size, modern notch)
- **Android**: Pixel 6 or Samsung Galaxy S22 (standard Android UI)

### Content Guidelines
- Use **demo accounts** with appropriate names (not real user data)
- **Privacy**: No real phone numbers, emails, or personal info
- **Relationship start date**: Use a date that shows reasonable "days together" (e.g., ~365 days)
- **Points/levels**: Show meaningful progress (not 0, not maxed out)
- **Content**: Use wholesome, representative examples that showcase the feature

### Demo Data Examples

**User accounts**:
- Alex Chen & Jordan Martinez
- Sam Wilson & Taylor Rodriguez

**Sample memories**:
- "Coffee date at sunrise"
- "First apartment together"
- "Surprise weekend getaway"

**Sample chat templates**:
- "I need some reassurance"
- "I really appreciate you"

**Sample vision board**:
- Travel: "Visit Japan together"
- Home: "Adopt a rescue dog"
- Growth: "Take a couples cooking class"

### Technical Requirements
- **Resolution**: Actual device resolution (Retina for iOS)
- **Status bar**: 
  - Time: 9:41 AM (iOS convention) or 12:00 PM (Android)
  - Battery: Full or mostly full
  - Signal: Full bars
  - Clean (no low battery, no "Do Not Disturb" icons)
- **Orientation**: Portrait only
- **Format**: PNG for screenshots, JPG for composed mockups
- **File size**: Optimize for web (< 500KB per image)

### Capturing Screenshots

#### On iOS Simulator:
```bash
# Run app in simulator
npm run ios

# Take screenshot: Cmd + S (saves to Desktop)
# Or: xcrun simctl io booted screenshot screenshot.png
```

#### On Android Emulator:
```bash
# Run app in emulator  
npm run android

# Take screenshot from emulator controls (camera icon)
# Or: adb exec-out screencap -p > screenshot.png
```

#### On Physical Devices:
- **iOS**: Volume Up + Side button
- **Android**: Volume Down + Power button

---

## Image Placement in README

### Markdown Syntax

```markdown
## Feature Name

![Feature Screenshot](docs/screenshots/feature-name.png)

*Caption explaining what the user is seeing*
```

### Create a Screenshots Grid

For multiple related images:

```markdown
<div style="display: flex; gap: 10px;">
  <img src="docs/screenshots/screen1.png" width="250" alt="Screen 1">
  <img src="docs/screenshots/screen2.png" width="250" alt="Screen 2">
  <img src="docs/screenshots/screen3.png" width="250" alt="Screen 3">
</div>
```

Or use a table:

```markdown
| Home | Check-In | Together |
|------|----------|----------|
| ![Home](docs/screenshots/home.png) | ![Check-in](docs/screenshots/checkin.png) | ![Together](docs/screenshots/together.png) |
```

---

## Organization

Create this folder structure:

```
docs/
└── screenshots/
    ├── hero/
    │   └── hero-mockup.png
    ├── installation/
    │   ├── android-unknown-sources.png
    │   └── ios-testflight.png
    ├── getting-started/
    │   ├── 01-signup.png
    │   ├── 02-link-partner.png
    │   ├── 03-home.png
    │   └── 04-linked.png
    ├── features/
    │   ├── home/
    │   ├── checkin/
    │   ├── hugs/
    │   ├── chat/
    │   ├── together/
    │   ├── distraction/
    │   ├── splitting/
    │   ├── desk/
    │   ├── vault/
    │   ├── profile/
    │   └── achievements/
    └── notifications/
```

---

## Screenshot Automation (Future)

Consider using automated screenshot tools:

**For React Native**:
- **Detox**: E2E testing framework with screenshot capabilities
- **Appium**: Cross-platform automation
- **Fastlane Snapshot** (iOS): Automated localized screenshots

**Example Detox script**:
```javascript
describe('Screenshot Generation', () => {
  it('should capture home screen', async () => {
    await device.takeScreenshot('home-screen');
  });
});
```

---

## Localization Screenshots (Future)

When adding multiple languages:
- Take screenshots for each locale
- Organize by language code: `screenshots/en/`, `screenshots/es/`, etc.
- Use Fastlane Snapshot for iOS automation
- Use Screengrab for Android automation

---

## Video Demos (Optional Enhancement)

For complex interactions, consider short GIFs or videos:

**Tools**:
- **LICEcap** (Windows/Mac): Simple GIF recorder
- **Kap** (Mac): Modern screen recorder
- **Screen to GIF** (Windows): Full-featured GIF tool

**Use cases**:
- Breathe Together animation
- Card reveal animation
- Swipe gestures on chat templates
- Space window countdown

**Guidelines**:
- Keep under 10 seconds
- Loop seamlessly
- Optimize file size (< 2MB)
- Show one interaction clearly

**Example**:
```markdown
### Breathe Together

![Breathe Together Demo](docs/videos/breathe-demo.gif)

Synchronized breathing exercise to use during or after sending a hug.
```

---

## Mockup Tools

### Free:
- **Mockuphone**: Browser-based, various devices
- **MockUPhone**: Simple and fast
- **Smartmockups**: Limited free tier

### Paid:
- **Rotato**: 3D device mockups ($60)
- **Scenario**: Beautiful app store screenshots ($99/year)
- **Previewed**: Instagram-style mockups ($12/month)

### Design Tools:
- **Figma**: Create custom frames with screenshots
- **Canva**: Device mockup templates (Pro)
- **Adobe XD**: Free device mockups

---

## README Update Checklist

When adding screenshots to README:

- [ ] All images optimized for web (< 500KB each)
- [ ] Consistent device models across similar screenshots
- [ ] Demo data follows guidelines (no real info)
- [ ] Alt text added for accessibility
- [ ] Captions explain what user sees
- [ ] Both iOS and Android shown for key features
- [ ] Images committed to `docs/screenshots/` folder
- [ ] File names are descriptive (`home-dashboard.png` not `IMG001.png`)
- [ ] README updated with correct relative paths
- [ ] Screenshots render correctly on GitHub

---

## Example README Section with Screenshots

```markdown
## ✨ Features

### 🏠 Home (Sanctuary)

<div align="center">
  <img src="docs/screenshots/features/home/home-dashboard.png" width="300" alt="Home Dashboard">
</div>

Your emotional dashboard and quick-action hub. Check in on each other's moods, send hugs, access Let's Chat, and unwrap your daily gift — all from one screen.

**Quick actions**:
- ✅ Daily check-in
- 💙 Send a hug  
- 💬 Let's Chat
- 🆘 SOS support
- 🎁 Daily gift

---

### 💭 Check-In

<table>
  <tr>
    <td width="33%">
      <img src="docs/screenshots/features/checkin/mood-quadrant.png" alt="Mood Quadrant">
      <p align="center"><em>Mood quadrants</em></p>
    </td>
    <td width="33%">
      <img src="docs/screenshots/features/checkin/specific-mood.png" alt="Specific Moods">
      <p align="center"><em>Specific moods</em></p>
    </td>
    <td width="33%">
      <img src="docs/screenshots/features/checkin/partner-view.png" alt="Partner View">
      <p align="center"><em>Your partner sees your mood</em></p>
    </td>
  </tr>
</table>

Track and understand your emotional state throughout the day. Your partner sees when you check in, helping you stay connected even when apart.
```

This creates a professional, visual README that helps new users understand what Amori offers!
