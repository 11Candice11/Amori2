# iOS Production Workflow Overview

## High-Level Process

```
┌─────────────────────────────────────────────────────────────┐
│                     GitHub Actions Trigger                   │
│                                                              │
│  • Push to main branch                                       │
│  • Manual workflow dispatch                                  │
└──────────────────────┬───────────────────────────────────────┘
                       │
                       ▼
         ┌─────────────────────────┐
         │   Parallel Build Jobs   │
         │                         │
         │  ┌─────────┐ ┌────────┐│
         │  │ Android │ │  iOS   ││
         │  │ (Linux) │ │ (macOS)││
         │  └─────────┘ └────────┘│
         └────────┬────────┬───────┘
                  │        │
        ┌─────────┘        └─────────┐
        ▼                            ▼
┌──────────────┐            ┌──────────────┐
│   APK File   │            │   IPA File   │
│              │            │              │
│ android-apk  │            │   ios-ipa    │
│  artifact    │            │   artifact   │
└──────────────┘            └──────┬───────┘
                                   │
                                   │ (optional)
                                   ▼
                          ┌──────────────────┐
                          │ TestFlight Upload│
                          │                  │
                          │  via altool      │
                          └──────────────────┘
```

## iOS Build Steps (Detailed)

```
1. Checkout Code
   └─> actions/checkout@v4

2. Setup Environment
   ├─> Node.js 20
   ├─> npm ci (install dependencies)
   └─> pod install (iOS dependencies)

3. Code Signing Setup
   ├─> Decode IOS_BUILD_CERTIFICATE_BASE64
   │   └─> Save as build_certificate.p12
   │
   ├─> Create temporary keychain
   │   └─> security create-keychain
   │
   ├─> Import certificate to keychain
   │   └─> security import
   │
   └─> Install provisioning profile
       └─> Decode IOS_PROVISIONING_PROFILE_BASE64
       └─> Copy to ~/Library/MobileDevice/Provisioning Profiles/

4. Build Archive
   └─> xcodebuild archive
       ├─> Workspace: Amori.xcworkspace
       ├─> Scheme: Amori
       ├─> Configuration: Release
       ├─> Code signing: Manual
       └─> Output: Amori.xcarchive

5. Export IPA
   └─> xcodebuild -exportArchive
       ├─> Input: Amori.xcarchive
       ├─> Options: exportOptions.plist
       │   ├─> method: app-store
       │   ├─> teamID: 7339Z5UXCC
       │   └─> signingStyle: manual
       └─> Output: Amori.ipa

6. Upload Artifacts
   └─> actions/upload-artifact@v4
       └─> ios-ipa

7. (Optional) TestFlight Upload
   └─> xcrun altool --upload-app
       ├─> APPLE_ID
       ├─> APPLE_APP_SPECIFIC_PASSWORD
       └─> APPLE_TEAM_ID

8. Cleanup
   └─> Delete temporary keychain
```

## Code Signing Flow

```
                  ┌───────────────────┐
                  │  GitHub Secrets   │
                  └────────┬──────────┘
                           │
           ┌───────────────┼───────────────┐
           │               │               │
           ▼               ▼               ▼
    ┌────────────┐  ┌────────────┐  ┌───────────┐
    │Certificate │  │Provisioning│  │  Team ID  │
    │  (.p12)    │  │  Profile   │  │           │
    └─────┬──────┘  └─────┬──────┘  └─────┬─────┘
          │               │               │
          │               │               │
          ▼               ▼               │
    ┌──────────┐    ┌──────────┐         │
    │ Keychain │    │  ~/Lib.. │         │
    │ Import   │    │  Install │         │
    └────┬─────┘    └────┬─────┘         │
         │               │               │
         └───────┬───────┘               │
                 ▼                       │
          ┌────────────┐                 │
          │  xcodebuild│◄────────────────┘
          │   archive  │
          └─────┬──────┘
                │
                ▼
          ┌────────────┐
          │  xcodebuild│
          │   export   │
          └─────┬──────┘
                │
                ▼
          ┌────────────┐
          │ Amori.ipa  │
          └────────────┘
```

## GitHub Secrets Required

### Mandatory (for building IPA)

| Secret | Purpose | How to Generate |
|--------|---------|-----------------|
| `IOS_BUILD_CERTIFICATE_BASE64` | App Store distribution certificate | `base64 -i Certificates.p12 \| pbcopy` |
| `IOS_CERTIFICATE_PASSWORD` | Password for .p12 file | Set when exporting from Keychain |
| `IOS_PROVISIONING_PROFILE_BASE64` | App Store provisioning profile | `base64 -i Profile.mobileprovision \| pbcopy` |
| `KEYCHAIN_PASSWORD` | Temp keychain password | `openssl rand -base64 32` |

### Optional (for TestFlight auto-upload)

| Secret | Purpose | How to Get |
|--------|---------|------------|
| `APPLE_ID` | Your Apple Developer email | Your Apple ID |
| `APPLE_APP_SPECIFIC_PASSWORD` | Auth for altool | appleid.apple.com → App-Specific Passwords |
| `APPLE_TEAM_ID` | Your developer team | developer.apple.com → Membership |

## File Relationships

```
Repository Files:
├── .github/workflows/build-mobile-apps.yml  ← Workflow definition
├── ios/
│   ├── exportOptions.plist                   ← Export configuration
│   │   ├── teamID: 7339Z5UXCC
│   │   ├── method: app-store
│   │   └── provisioningProfiles
│   │       └── com.candice.amori: "Profile Name"
│   │
│   ├── Amori.xcworkspace                     ← Xcode workspace
│   └── Amori.xcodeproj/project.pbxproj       ← Project settings
│       └── DEVELOPMENT_TEAM = 7339Z5UXCC
│
└── scripts/
    ├── prepare-ios-secrets.sh                ← Interactive setup
    └── get-provisioning-profile-info.sh      ← Profile inspector

External (not in repo):
├── Certificates.p12                           ← From Keychain export
│   └── Contains: Private key + Certificate
│
└── YourProfile.mobileprovision               ← From developer.apple.com
    ├── Embedded: Certificate (public part)
    ├── Team ID
    ├── App ID: com.candice.amori
    └── Expiration date
```

## Workflow Execution Timeline

```
Time    Android Job                 iOS Job
─────   ───────────────────────     ──────────────────────────
0:00    Start Ubuntu runner         Start macOS runner
0:30    Checkout + Setup Node       Checkout + Setup Node
1:00    npm ci                      npm ci
2:00    Setup Java                  pod install (3-4 min)
2:30    Build gradle wrapper        Import certificate
3:00    Gradle build                Setup keychain
4:00    assembleRelease             Install profile
5:00    ✓ Upload APK artifact       xcodebuild archive (8-10 min)
        ✓ Done (~5 min total)       
                                    
13:00                               xcodebuild export (1-2 min)
14:00                               ✓ Upload IPA artifact
15:00                               (Optional) TestFlight upload (1-2 min)
16:00                               Cleanup keychain
16:30                               ✓ Done (~16 min total)
```

**Note**: Times are approximate. iOS builds take significantly longer than Android due to:
- macOS runner boot time (~2-3 min)
- CocoaPods installation
- Xcode compilation (slower than Gradle)
- Archive + Export process

## Success Indicators

### In GitHub Actions UI:

✅ Both jobs show green checkmarks
✅ Artifacts section shows:
   - `android-apk` (APK file, ~50-200 MB)
   - `ios-ipa` (IPA file, ~50-150 MB)

### In App Store Connect (if TestFlight enabled):

✅ Build appears in TestFlight tab (5-10 min after upload)
✅ Status: "Processing" → "Testing"
✅ Email notification sent

## Troubleshooting Quick Reference

| Symptom | Likely Cause | Fix |
|---------|--------------|-----|
| "No signing certificate" | Wrong certificate or password | Re-export from Keychain, regenerate base64 |
| "Profile doesn't match" | Bundle ID or certificate mismatch | Recreate profile with correct App ID |
| Export fails silently | exportOptions.plist has wrong values | Verify teamID and profile name are exact |
| TestFlight upload "unauthorized" | Wrong credentials | Use app-specific password, check team ID |
| Build succeeds locally but fails in CI | Missing secret or file | Check all 4 required secrets are set |
| iOS job is yellow/pending | macOS runner queue | Wait (usually starts within 1-2 min) |

## Next Steps After Setup

1. **First Build**: Run workflow manually to verify everything works
2. **TestFlight Testing**: Invite internal testers in App Store Connect
3. **External Testing**: Submit for TestFlight external testing (requires App Review)
4. **Production**: Submit for App Store review when ready
5. **Maintenance**: Set calendar reminders to renew certificates (1 year expiration)

## Resources

- Full setup guide: `docs/IOS_PRODUCTION_SETUP.md`
- Quick checklist: `docs/IOS_PRODUCTION_CHECKLIST.md`
- Helper scripts: `scripts/README.md`
