# Helper Scripts

## iOS Production Setup

### prepare-ios-secrets.sh

Interactive script that walks you through preparing all the GitHub secrets needed for iOS production builds.

**Usage:**
```bash
./scripts/prepare-ios-secrets.sh
```

This will prompt you for:
- Path to your .p12 certificate
- Certificate password
- Path to your .mobileprovision file
- Whether to set up TestFlight uploads

It outputs all the values you need to add to GitHub Secrets.

### get-provisioning-profile-info.sh

Extracts and displays information from a provisioning profile file.

**Usage:**
```bash
./scripts/get-provisioning-profile-info.sh path/to/YourProfile.mobileprovision
```

This shows:
- Profile name (needed for exportOptions.plist)
- Team ID
- Bundle ID
- Profile type (App Store, Ad Hoc, Development, Enterprise)
- Expiration date
- Base64-encoded profile (for GitHub secret)

## Examples

```bash
# Get info about your provisioning profile
./scripts/get-provisioning-profile-info.sh ~/Downloads/Amori_App_Store.mobileprovision

# Prepare all secrets at once
./scripts/prepare-ios-secrets.sh
```
