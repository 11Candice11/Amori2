# iOS Production Setup Checklist

Quick reference for setting up iOS production builds in GitHub Actions.

## ☐ Apple Developer Portal

### Certificates
- [ ] Create Certificate Signing Request (.certSigningRequest)
- [ ] Create Apple Distribution certificate in developer portal
- [ ] Download and install certificate (.cer)
- [ ] Export as .p12 with password from Keychain Access
- [ ] Convert to base64: `base64 -i Certificates.p12 | pbcopy`

### Provisioning Profile
- [ ] Create App Store provisioning profile
- [ ] Select `com.candice.amori` as App ID
- [ ] Select Apple Distribution certificate
- [ ] Download profile (.mobileprovision)
- [ ] Convert to base64: `base64 -i YourProfile.mobileprovision | pbcopy`
- [ ] Note the exact profile name: `security cms -D -i YourProfile.mobileprovision | grep -A 1 "<key>Name</key>"`

### App Store Connect
- [ ] Create app record if not exists
- [ ] Note your Team ID (10 characters, found in Membership section)

## ☐ GitHub Secrets

Go to repo **Settings** → **Secrets and variables** → **Actions**

### Required
- [ ] `IOS_BUILD_CERTIFICATE_BASE64` — base64 of .p12 file
- [ ] `IOS_CERTIFICATE_PASSWORD` — password for .p12
- [ ] `IOS_PROVISIONING_PROFILE_BASE64` — base64 of .mobileprovision
- [ ] `KEYCHAIN_PASSWORD` — random strong password for CI keychain

### Optional (for automatic TestFlight upload)
- [ ] `APPLE_ID` — your Apple ID email
- [ ] `APPLE_APP_SPECIFIC_PASSWORD` — from appleid.apple.com
- [ ] `APPLE_TEAM_ID` — your 10-character Team ID

## ☐ Repository Files

### ios/exportOptions.plist
- [ ] Replace `REPLACE_WITH_YOUR_TEAM_ID` with actual Team ID
- [ ] Replace `REPLACE_WITH_YOUR_PROVISIONING_PROFILE_NAME` with exact profile name

## ☐ Verification

- [ ] Run workflow manually first (Actions tab → Build Mobile Apps → Run workflow)
- [ ] Check both artifacts are created (android-apk, ios-ipa)
- [ ] If TestFlight enabled, check App Store Connect for new build (~5-10 min processing)

## Commands Reference

```bash
# Generate base64 for certificate
base64 -i Certificates.p12 | pbcopy

# Generate base64 for provisioning profile
base64 -i YourProfile.mobileprovision | pbcopy

# Get provisioning profile name
security cms -D -i YourProfile.mobileprovision | grep -A 1 "<key>Name</key>"

# Generate random keychain password
openssl rand -base64 32

# Find your Team ID
# Go to developer.apple.com/account → Membership
```

## Common Issues

| Problem | Solution |
|---------|----------|
| "No signing certificate" | Check `IOS_BUILD_CERTIFICATE_BASE64` and password are correct |
| "No provisioning profile" | Check `IOS_PROVISIONING_PROFILE_BASE64` matches App Store type |
| "Export failed" | Verify Team ID and profile name in `exportOptions.plist` are exact |
| TestFlight auth fails | Use app-specific password, not regular Apple ID password |
| Build succeeds but won't install | App Store builds only install via TestFlight/App Store |

## Annual Maintenance

Both certificates and provisioning profiles expire after 1 year:

1. Create new certificate (or renew existing)
2. Create new provisioning profile with new certificate
3. Update the base64 GitHub secrets
4. No code changes needed
