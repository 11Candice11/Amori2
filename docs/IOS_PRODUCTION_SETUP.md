# iOS Production Build Setup Guide

This guide walks you through setting up automated iOS builds for TestFlight and App Store distribution via GitHub Actions.

## Prerequisites

- An active Apple Developer account ($99/year)
- Xcode installed locally (for initial certificate generation)
- Admin access to your GitHub repository settings

## Step 1: Create App Store Distribution Certificate

### On your Mac:

1. Open **Keychain Access** → **Certificate Assistant** → **Request a Certificate from a Certificate Authority**
2. Enter your email and name, select "Saved to disk", click Continue
3. Save the `CertificateSigningRequest.certSigningRequest` file

### In Apple Developer Portal:

1. Go to [developer.apple.com/account/resources/certificates](https://developer.apple.com/account/resources/certificates)
2. Click the **+** button to create a new certificate
3. Select **Apple Distribution** (for App Store and TestFlight)
4. Upload the `.certSigningRequest` file you created
5. Download the certificate (e.g., `distribution.cer`)

### Back on your Mac:

1. Double-click `distribution.cer` to install it in Keychain Access
2. Find it under "My Certificates" (should show "Apple Distribution: Your Name")
3. Right-click → **Export "Apple Distribution: Your Name"**
4. Save as `Certificates.p12` with a strong password
5. **Important**: Remember this password — you'll need it for GitHub secrets

## Step 2: Create App Store Provisioning Profile

### In Apple Developer Portal:

1. Go to [developer.apple.com/account/resources/profiles](https://developer.apple.com/account/resources/profiles)
2. Click **+** to create a new profile
3. Select **App Store** (under Distribution)
4. Select your App ID: `com.candice.amori`
5. Select the **Apple Distribution** certificate you just created
6. Name it (e.g., "Amori App Store")
7. Download the profile (e.g., `Amori_App_Store.mobileprovision`)

## Step 3: Encode Files as Base64

### Certificate:
```bash
base64 -i Certificates.p12 | pbcopy
```
The base64 string is now in your clipboard.

### Provisioning Profile:
```bash
base64 -i Amori_App_Store.mobileprovision | pbcopy
```

## Step 4: Add GitHub Secrets

Go to your repo: **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

Add these secrets:

| Secret Name | Value | Description |
|-------------|-------|-------------|
| `IOS_BUILD_CERTIFICATE_BASE64` | Output from `base64 Certificates.p12` | Your App Store distribution certificate |
| `IOS_CERTIFICATE_PASSWORD` | The password you set when exporting the .p12 | Password to unlock the certificate |
| `IOS_PROVISIONING_PROFILE_BASE64` | Output from `base64 *.mobileprovision` | Your App Store provisioning profile |
| `KEYCHAIN_PASSWORD` | Any random strong password | Used for the temporary CI keychain (e.g., generate with `openssl rand -base64 32`) |

### Optional: For automatic TestFlight upload

| Secret Name | Value | Description |
|-------------|-------|-------------|
| `APPLE_ID` | Your Apple ID email | The email you use for Apple Developer |
| `APPLE_APP_SPECIFIC_PASSWORD` | App-specific password | See instructions below |
| `APPLE_TEAM_ID` | Your Team ID | Find at [developer.apple.com/account](https://developer.apple.com/account) |

#### Creating an App-Specific Password:

1. Go to [appleid.apple.com](https://appleid.apple.com)
2. Sign in with your Apple ID
3. In the **Security** section, click **App-Specific Passwords**
4. Click **+** to generate a new password
5. Name it "GitHub Actions CI"
6. Copy the generated password (looks like `xxxx-xxxx-xxxx-xxxx`)

## Step 5: Update exportOptions.plist

You need to update two placeholder values in `ios/exportOptions.plist`:

```bash
# Find your Team ID
# It's in Apple Developer Portal → Membership → Team ID (10 characters)
```

Edit `ios/exportOptions.plist`:

1. Replace `REPLACE_WITH_YOUR_TEAM_ID` with your actual Team ID
2. Replace `REPLACE_WITH_YOUR_PROVISIONING_PROFILE_NAME` with the **exact name** of your provisioning profile (the name you gave it in step 2, e.g., "Amori App Store")

**To find the exact profile name:**
```bash
# After downloading the .mobileprovision file:
security cms -D -i Amori_App_Store.mobileprovision | grep -A 1 "<key>Name</key>"
```

## Step 6: Verify Your Setup

### Check the Xcode project settings:

```bash
cd ios
open Amori.xcworkspace
```

In Xcode:
1. Select the **Amori** project in the navigator
2. Select the **Amori** target
3. Go to **Signing & Capabilities**
4. Verify that:
   - Bundle Identifier is `com.candice.amori`
   - Team is set correctly
   - Provisioning Profile matches what you created

## Step 7: Test the Workflow

### Manual trigger (recommended first time):

1. Go to your repo on GitHub
2. Click **Actions** tab
3. Select **Build Mobile Apps** workflow
4. Click **Run workflow** → **Run workflow**
5. Wait for the jobs to complete (~15-20 minutes for iOS)

### Check the results:

- If successful, you'll see two artifacts: `android-apk` and `ios-ipa`
- If TestFlight upload is enabled and successful, the build will appear in [App Store Connect](https://appstoreconnect.apple.com) → **TestFlight** within a few minutes

## Troubleshooting

### "No signing certificate found"
- Verify `IOS_BUILD_CERTIFICATE_BASE64` and `IOS_CERTIFICATE_PASSWORD` are set correctly
- The certificate must be an **Apple Distribution** certificate, not a Development certificate

### "No provisioning profile found"
- Verify `IOS_PROVISIONING_PROFILE_BASE64` is set correctly
- Ensure the profile's Bundle ID matches `com.candice.amori`
- Ensure the profile is **App Store** type, not Ad Hoc or Development

### "Failed to export archive"
- Check that `teamID` and provisioning profile name in `exportOptions.plist` match exactly
- Verify the provisioning profile includes the distribution certificate

### TestFlight upload fails with "authentication failed"
- Verify `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD`, and `APPLE_TEAM_ID` are correct
- The Apple ID must have App Manager or Admin role in App Store Connect
- Use an **app-specific password**, not your regular Apple ID password

### Build succeeds but app won't install on device
- For testing on device, you need an **Ad Hoc** provisioning profile with registered device UDIDs
- App Store builds can only be installed via TestFlight or the App Store

## Maintenance

### Certificate expires (yearly):
1. Generate a new distribution certificate (repeat Step 1)
2. Update the GitHub secret `IOS_BUILD_CERTIFICATE_BASE64`
3. Create a new provisioning profile with the new certificate (repeat Step 2)
4. Update the GitHub secret `IOS_PROVISIONING_PROFILE_BASE64`

### Provisioning profile expires (yearly):
1. Renew/recreate the provisioning profile in Apple Developer Portal
2. Update the GitHub secret `IOS_PROVISIONING_PROFILE_BASE64`

## Security Notes

- Never commit `.p12` or `.mobileprovision` files to git
- Rotate the `KEYCHAIN_PASSWORD` periodically
- If you suspect a secret is compromised, revoke the certificate and create new ones
- Limit who has access to GitHub repository secrets (Settings → Collaborators & teams)

## Alternative: Using Fastlane

For more advanced CI/CD workflows, consider using [Fastlane](https://fastlane.tools):
- Automates certificate/profile management with `match`
- Simplifies screenshot generation
- Provides more control over metadata updates

The current setup gives you a solid foundation without additional dependencies.

## Resources

- [Apple Developer Documentation](https://developer.apple.com/documentation/)
- [GitHub Actions iOS Guide](https://docs.github.com/en/actions/deployment/deploying-xcode-applications/installing-an-apple-certificate-on-macos-runners-for-xcode-development)
- [Expo iOS Builds](https://docs.expo.dev/build/setup/)
