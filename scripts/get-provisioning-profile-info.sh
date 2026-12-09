#!/bin/bash
#
# Helper script to extract information from a .mobileprovision file
# Usage: ./scripts/get-provisioning-profile-info.sh path/to/YourProfile.mobileprovision
#

if [ $# -eq 0 ]; then
    echo "Usage: $0 path/to/profile.mobileprovision"
    exit 1
fi

PROFILE_PATH="$1"

if [ ! -f "$PROFILE_PATH" ]; then
    echo "Error: File not found: $PROFILE_PATH"
    exit 1
fi

echo "================================================"
echo "Provisioning Profile Information"
echo "================================================"
echo ""

echo "Profile Name:"
security cms -D -i "$PROFILE_PATH" 2>/dev/null | grep -A 1 "<key>Name</key>" | tail -1 | sed 's/.*<string>\(.*\)<\/string>.*/\1/'
echo ""

echo "Team ID:"
security cms -D -i "$PROFILE_PATH" 2>/dev/null | grep -A 1 "<key>TeamIdentifier</key>" -A 2 | grep "<string>" | sed 's/.*<string>\(.*\)<\/string>.*/\1/'
echo ""

echo "Bundle ID:"
security cms -D -i "$PROFILE_PATH" 2>/dev/null | grep -A 1 "application-identifier" | tail -1 | sed 's/.*<string>\(.*\)<\/string>.*/\1/' | sed 's/.*\.\(.*\)/\1/'
echo ""

echo "Type:"
security cms -D -i "$PROFILE_PATH" 2>/dev/null | grep -A 1 "<key>ProvisionedDevices</key>" > /dev/null
if [ $? -eq 0 ]; then
    echo "Development or Ad Hoc"
else
    security cms -D -i "$PROFILE_PATH" 2>/dev/null | grep -A 1 "<key>ProvisionsAllDevices</key>" > /dev/null
    if [ $? -eq 0 ]; then
        echo "Enterprise"
    else
        echo "App Store"
    fi
fi
echo ""

echo "Expiration Date:"
security cms -D -i "$PROFILE_PATH" 2>/dev/null | grep -A 1 "<key>ExpirationDate</key>" | tail -1 | sed 's/.*<date>\(.*\)<\/date>.*/\1/'
echo ""

echo "================================================"
echo "Base64 (for GitHub Secret):"
echo "================================================"
echo ""
base64 -i "$PROFILE_PATH"
echo ""
echo "================================================"
