#!/bin/bash
#
# Helper script to prepare iOS secrets for GitHub Actions
# This script will guide you through preparing the necessary files and generating base64 strings
#

set -e

echo "================================================"
echo "iOS Production Build - GitHub Secrets Setup"
echo "================================================"
echo ""
echo "This script will help you prepare the secrets needed for GitHub Actions."
echo "You should have already:"
echo "  1. Created an Apple Distribution certificate"
echo "  2. Exported it as a .p12 file from Keychain Access"
echo "  3. Created an App Store provisioning profile"
echo ""

# Certificate
echo "================================================"
echo "Step 1: Certificate"
echo "================================================"
read -p "Enter the path to your .p12 certificate file: " CERT_PATH

if [ ! -f "$CERT_PATH" ]; then
    echo "Error: Certificate file not found: $CERT_PATH"
    exit 1
fi

echo ""
echo "IOS_BUILD_CERTIFICATE_BASE64:"
echo "---"
base64 -i "$CERT_PATH"
echo "---"
echo ""

read -p "Enter the password you used when exporting the .p12: " -s CERT_PASSWORD
echo ""
echo "IOS_CERTIFICATE_PASSWORD: $CERT_PASSWORD"
echo ""

# Provisioning Profile
echo "================================================"
echo "Step 2: Provisioning Profile"
echo "================================================"
read -p "Enter the path to your .mobileprovision file: " PROFILE_PATH

if [ ! -f "$PROFILE_PATH" ]; then
    echo "Error: Provisioning profile not found: $PROFILE_PATH"
    exit 1
fi

echo ""
echo "Profile details:"
PROFILE_NAME=$(security cms -D -i "$PROFILE_PATH" 2>/dev/null | grep -A 1 "<key>Name</key>" | tail -1 | sed 's/.*<string>\(.*\)<\/string>.*/\1/')
echo "  Name: $PROFILE_NAME"

TEAM_ID=$(security cms -D -i "$PROFILE_PATH" 2>/dev/null | grep -A 1 "<key>TeamIdentifier</key>" -A 2 | grep "<string>" | sed 's/.*<string>\(.*\)<\/string>.*/\1/')
echo "  Team ID: $TEAM_ID"

echo ""
echo "IOS_PROVISIONING_PROFILE_BASE64:"
echo "---"
base64 -i "$PROFILE_PATH"
echo "---"
echo ""

# Keychain password
echo "================================================"
echo "Step 3: CI Keychain Password"
echo "================================================"
KEYCHAIN_PASSWORD=$(openssl rand -base64 32)
echo "KEYCHAIN_PASSWORD (auto-generated): $KEYCHAIN_PASSWORD"
echo ""

# Update exportOptions.plist
echo "================================================"
echo "Step 4: Update exportOptions.plist"
echo "================================================"
echo ""
echo "You need to update ios/exportOptions.plist with:"
echo "  - provisioningProfiles > com.candice.amori: $PROFILE_NAME"
echo ""
echo "Current Team ID in exportOptions.plist: 7339Z5UXCC"
echo "Team ID from provisioning profile: $TEAM_ID"
if [ "$TEAM_ID" != "7339Z5UXCC" ]; then
    echo "⚠️  WARNING: Team IDs don't match! You may need to update exportOptions.plist"
else
    echo "✓ Team IDs match"
fi
echo ""

# Optional TestFlight
echo "================================================"
echo "Step 5: TestFlight (Optional)"
echo "================================================"
echo ""
read -p "Do you want to set up automatic TestFlight uploads? (y/n): " SETUP_TESTFLIGHT

if [ "$SETUP_TESTFLIGHT" = "y" ]; then
    echo ""
    read -p "Enter your Apple ID email: " APPLE_ID
    echo "APPLE_ID: $APPLE_ID"
    echo ""
    
    echo "Create an app-specific password at appleid.apple.com"
    read -p "Enter your app-specific password: " -s APP_PASSWORD
    echo ""
    echo "APPLE_APP_SPECIFIC_PASSWORD: $APP_PASSWORD"
    echo ""
    
    echo "APPLE_TEAM_ID: $TEAM_ID"
    echo ""
fi

# Summary
echo "================================================"
echo "Summary - Add these to GitHub Secrets"
echo "================================================"
echo ""
echo "Required secrets:"
echo "  IOS_BUILD_CERTIFICATE_BASE64 (base64 output above)"
echo "  IOS_CERTIFICATE_PASSWORD"
echo "  IOS_PROVISIONING_PROFILE_BASE64 (base64 output above)"
echo "  KEYCHAIN_PASSWORD: $KEYCHAIN_PASSWORD"
echo ""

if [ "$SETUP_TESTFLIGHT" = "y" ]; then
    echo "Optional TestFlight secrets:"
    echo "  APPLE_ID: $APPLE_ID"
    echo "  APPLE_APP_SPECIFIC_PASSWORD"
    echo "  APPLE_TEAM_ID: $TEAM_ID"
    echo ""
fi

echo "Don't forget to update ios/exportOptions.plist:"
echo "  <key>com.candice.amori</key>"
echo "  <string>$PROFILE_NAME</string>"
echo ""
echo "================================================"
echo "Done!"
echo "================================================"
