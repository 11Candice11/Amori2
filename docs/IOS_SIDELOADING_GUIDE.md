# iOS Sideloading Guide

The iOS build from GitHub Actions is **unsigned**, which means it needs to be signed with your own Apple Developer account before it can run on your device. This guide shows you the easiest ways to do that.

## Option 1: AltStore (Recommended for Most Users)

**Best for**: Anyone who wants the easiest experience on iPhone/iPad

### What is AltStore?
AltStore is a free app that lets you sideload apps using your own Apple ID. Apps need to be refreshed every 7 days with a free account (or 365 days with a paid developer account).

### Setup (One-time)

1. **Install AltServer on your computer**:
   - Download from [altstore.io](https://altstore.io)
   - **Mac**: Extract and move AltServer to Applications
   - **Windows**: Run the installer

2. **Install AltStore on your device**:
   - Connect your iPhone/iPad to your computer via USB
   - **Mac**: Click the AltServer icon in the menu bar → Install AltStore → select your device
   - **Windows**: Click the AltServer icon in the system tray → Install AltStore → select your device
   - Enter your Apple ID when prompted (this stays on your device only)

3. **Trust the developer certificate**:
   - On your device: Settings → General → VPN & Device Management
   - Tap your Apple ID under "Developer App"
   - Tap "Trust [Your Apple ID]"

### Install Amori

1. Download `Amori.ipa` from GitHub Actions to your device (via AirDrop, iCloud, Files app, etc.)
2. Open the IPA file on your device — it should open in AltStore
3. Tap "Install"
4. Wait for it to sign and install (1-2 minutes)
5. Amori will appear on your home screen

### Refreshing (Every 7 Days)

**With AltServer running on your computer**:
- Connect your device via USB or Wi-Fi (same network)
- AltStore will automatically refresh your apps in the background

**Manual refresh**:
- Open AltStore on your device
- Go to the "My Apps" tab
- Tap the refresh icon next to Amori

---

## Option 2: Sideloadly (Windows/Mac)

**Best for**: Users who want more control or don't want to keep AltServer running

### Setup

1. **Download Sideloadly**:
   - Get it from [sideloadly.io](https://sideloadly.io)
   - Install on your Mac or Windows PC

2. **Connect your device**:
   - Plug in your iPhone/iPad via USB
   - Trust the computer if prompted

3. **Install Amori**:
   - Open Sideloadly
   - Drag `Amori.ipa` into the window
   - Enter your Apple ID email
   - Click "Start"
   - Enter your Apple ID password when prompted
   - Wait for the installation to complete

4. **Trust the certificate** (first time only):
   - Settings → General → VPN & Device Management
   - Tap your Apple ID → Trust

### Notes
- Apps signed with a free account expire after 7 days
- You'll need to re-sideload when it expires
- Sideloadly can notify you before expiration

---

## Option 3: Xcode (Mac Only, For Developers)

**Best for**: Developers who already have Xcode installed

### Steps

1. **Open Xcode** (download from Mac App Store if needed)

2. **Add your Apple ID** (first time only):
   - Xcode → Settings → Accounts
   - Click "+" → Add Apple ID
   - Sign in

3. **Connect your device**:
   - Plug in your iPhone/iPad via USB
   - Trust the computer if prompted

4. **Install Amori**:
   - Window → Devices and Simulators
   - Select your device in the left sidebar
   - Drag `Amori.ipa` into the "Installed Apps" section
   - Xcode will re-sign and install it

5. **Trust the certificate**:
   - Settings → General → VPN & Device Management
   - Trust your Apple ID

### Alternative: Build and Run from Source

If you have the source code:

```bash
cd Amori/ios
pod install
open Amori.xcworkspace
```

Then in Xcode:
- Select your device as the destination
- Product → Run (Cmd+R)

---

## Option 4: iOS App Signer (Mac Only)

**Best for**: Advanced users who want to sign once and install manually

### Setup

1. **Download iOS App Signer**:
   - Get it from [dantheman827.github.io/ios-app-signer/](https://dantheman827.github.io/ios-app-signer/)

2. **Create a signing certificate** (if you don't have one):
   - Open Xcode → Settings → Accounts
   - Click "Manage Certificates"
   - Click "+" → "Apple Development"
   - Close the window (certificate is now in your keychain)

3. **Sign the IPA**:
   - Open iOS App Signer
   - Select `Amori.ipa` as the Input File
   - Choose your signing certificate
   - Choose your provisioning profile (or let it create one)
   - Click "Start"
   - Save the signed IPA

4. **Install the signed IPA**:
   - Use Xcode (Devices and Simulators)
   - Or Apple Configurator 2
   - Or any IPA installer tool

---

## Comparison: Free vs Paid Apple Developer Account

| Feature | Free Account | Paid Account ($99/year) |
|---------|--------------|-------------------------|
| App expires after | 7 days | 1 year |
| Max apps | 3 at a time | 10 at a time |
| Push notifications | ✅ Works | ✅ Works |
| All app features | ✅ Works | ✅ Works |
| Re-installation needed | Every 7 days | Once per year |
| TestFlight access | ❌ No | ✅ Yes |

**For regular Amori use**: A free account works fine if you don't mind refreshing weekly. AltStore can do this automatically.

**Upgrade to paid if**: You want less maintenance or want to distribute to multiple devices easily.

---

## Troubleshooting

### "Unable to install Amori"
- **Cause**: Certificate expired or device not trusted
- **Fix**: Re-sideload the app, make sure your device trusts the computer

### "Untrusted Developer"
- **Cause**: Haven't trusted the signing certificate yet
- **Fix**: Settings → General → VPN & Device Management → Trust your Apple ID

### "App is no longer available"
- **Cause**: 7 days passed (free account) or 365 days (paid account)
- **Fix**: Re-sideload the app with AltStore or Sideloadly

### AltStore won't connect
- **Cause**: Device and computer not on same network, or AltServer not running
- **Fix**: 
  - Make sure AltServer is running on your computer
  - Try USB connection first
  - For Wi-Fi sync: Enable Settings → General → AirPlay & Handoff → Sync with this [device] over Wi-Fi

### "This app cannot be installed because its integrity could not be verified"
- **Cause**: IPA wasn't properly signed
- **Fix**: Make sure you're using a sideloading tool (AltStore, Sideloadly, etc.) — don't just download and tap the IPA directly

### "Maximum number of apps reached"
- **Cause**: Free accounts limited to 3 sideloaded apps
- **Fix**: Delete an old sideloaded app, or upgrade to paid developer account

---

## Alternative: Wait for Official Distribution

We're working on making Amori available through:
- **TestFlight**: Public beta (requires paid Apple Developer account)
- **App Store**: Full public release (future goal)

These will eliminate the need for sideloading entirely.

---

## Security Note

**Your Apple ID stays safe**: All these methods sign apps locally on your device or computer. Your Apple ID password never leaves your device (AltStore) or is used only once to generate an app-specific password (other tools).

**Use app-specific passwords**: For tools like Sideloadly, generate an app-specific password at [appleid.apple.com](https://appleid.apple.com) instead of using your main password.

---

## Resources

- **AltStore**: [altstore.io](https://altstore.io)
- **Sideloadly**: [sideloadly.io](https://sideloadly.io)
- **iOS App Signer**: [dantheman827.github.io/ios-app-signer](https://dantheman827.github.io/ios-app-signer/)
- **Apple Developer Program**: [developer.apple.com/programs](https://developer.apple.com/programs/)

---

**Questions?** Open an issue on GitHub or check the main README for support options.
