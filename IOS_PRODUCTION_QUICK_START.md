# iOS Production Build - Quick Start Guide

Your GitHub Actions workflow is now configured to build both Android APK and iOS IPA files. Here's what you need to do to enable iOS production builds.

## What's Already Done ✅

- ✅ Workflow updated: `.github/workflows/build-mobile-apps.yml`
- ✅ iOS job added with proper code signing steps
- ✅ Export options configured: `ios/exportOptions.plist`
- ✅ Team ID set: `7339Z5UXCC`
- ✅ Helper scripts created in `scripts/`
- ✅ Documentation created in `docs/`

## What You Need to Do

### 1. Create App Store Distribution Certificate

**On your Mac:**

```bash
# 1. Open Keychain Access
# 2. Keychain Access menu → Certificate Assistant → Request a Certificate from a Certificate Authority
# 3. Enter your email, select "Saved to disk"
# 4. Save the .certSigningRequest file
```

**In Apple Developer Portal** ([developer.apple.com/account/resources/certificates](https://developer.apple.com/account/resources/certificates)):

```
1. Click + to create new certificate
2. Select "Apple Distribution" (for App Store and TestFlight)
3. Upload your .certSigningRequest file
4. Download the certificate (distribution.cer)
```

**Back on your Mac:**

```bash
# 1. Double-click distribution.cer to install in Keychain
# 2. Find it in Keychain Access under "My Certificates"
# 3. Right-click → Export "Apple Distribution: Your Name"
# 4. Save as Certificates.p12 with a password
# 5. REMEMBER THIS PASSWORD - you'll need it for GitHub
```

### 2. Create App Store Provisioning Profile

**In Apple Developer Portal** ([developer.apple.com/account/resources/profiles](https://developer.apple.com/account/resources/profiles)):

```
1. Click + to create new profile
2. Select "App Store" (under Distribution)
3. Select App ID: com.candice.amori
4. Select the Apple Distribution certificate you just created
5. Name it (e.g., "Amori App Store")
6. Download the .mobileprovision file
```

### 3. Run the Helper Script

This script will generate all the values you need:

```bash
./scripts/prepare-ios-secrets.sh
```

It will ask for:
- Path to your `.p12` file
- The password you used when exporting
- Path to your `.mobileprovision` file
- Whether you want TestFlight auto-upload

**Output**: All the base64 strings and values you need for GitHub.

### 4. Add Secrets to GitHub

Go to your repo: **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

Add these **4 required secrets** (copy from the script output):

- `IOS_BUILD_CERTIFICATE_BASE64`
- `IOS_CERTIFICATE_PASSWORD`
- `IOS_PROVISIONING_PROFILE_BASE64`
- `KEYCHAIN_PASSWORD`

**Optional** (for automatic TestFlight upload):

- `APPLE_ID`
- `APPLE_APP_SPECIFIC_PASSWORD`
- `APPLE_TEAM_ID`

### 5. Update exportOptions.plist

The script output will show your provisioning profile name. Update this line in `ios/exportOptions.plist`:

```xml
<key>com.candice.amori</key>
<string>YOUR_PROFILE_NAME_HERE</string>
```

Replace `REPLACE_WITH_YOUR_PROVISIONING_PROFILE_NAME` with the actual name from the script.

### 6. Test the Workflow

**Manual run (recommended first time):**

```
1. Go to your repo on GitHub
2. Click "Actions" tab
3. Select "Build Mobile Apps"
4. Click "Run workflow" → "Run workflow"
5. Wait ~15-20 minutes
```

**Check results:**

- Both jobs should show green checkmarks
- Download both artifacts: `android-apk` and `ios-ipa`
- If TestFlight is enabled, check App Store Connect after 5-10 minutes

## Alternative: Use the Quick Scripts

```bash
# Just get info about your provisioning profile
./scripts/get-provisioning-profile-info.sh ~/Downloads/YourProfile.mobileprovision

# See all the info and base64 encoding
./scripts/prepare-ios-secrets.sh
```

## Documentation

| File | Purpose |
|------|---------|
| `docs/IOS_PRODUCTION_SETUP.md` | Complete step-by-step guide with screenshots instructions |
| `docs/IOS_PRODUCTION_CHECKLIST.md` | Checkbox list of all setup tasks |
| `docs/IOS_WORKFLOW_OVERVIEW.md` | Visual diagrams and workflow explanation |
| `scripts/README.md` | Helper scripts documentation |

## Troubleshooting

If the iOS build fails:

1. Check that all 4 required secrets are set in GitHub
2. Verify the provisioning profile name in `exportOptions.plist` matches exactly
3. Make sure your certificate is "Apple Distribution" type (not Development)
4. Make sure your provisioning profile is "App Store" type (not Ad Hoc)
5. Check the GitHub Actions logs for specific error messages

## Common Issues

**"No signing certificate"**
→ Check `IOS_BUILD_CERTIFICATE_BASE64` and password are correct

**"No provisioning profile"**
→ Check `IOS_PROVISIONING_PROFILE_BASE64` is set correctly

**"Export failed"**
→ Verify Team ID and profile name in `exportOptions.plist` are exact matches

**TestFlight upload fails**
→ Use app-specific password (not your regular Apple ID password)

## Need Help?

See the full documentation in `docs/IOS_PRODUCTION_SETUP.md` for detailed instructions with more context and examples.

## Annual Maintenance

Both certificates and provisioning profiles expire after 1 year. When renewal time comes:

1. Create a new certificate (or renew existing)
2. Create a new provisioning profile with the new certificate  
3. Re-run `./scripts/prepare-ios-secrets.sh`
4. Update the GitHub secrets with new base64 values
5. No code changes needed!

---

**Current Status**: Workflow configured ✅ | Waiting for certificates and secrets ⏳
