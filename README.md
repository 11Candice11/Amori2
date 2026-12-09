# Amori 💕

> **A private, two-person couples app to strengthen your relationship**

Amori is a sanctuary for you and your partner — a secure space to connect emotionally, support each other through tough moments, celebrate memories, and build your shared future together.

---

## 📱 Installation

### Android

#### Option 1: Download from GitHub (Recommended)

1. **On your Android device**, open a browser and go to the [latest release](../../releases/latest) or [Actions tab](../../actions/workflows/build-mobile-apps.yml)
   - **Important**: You must be **signed in to GitHub** in your browser to download artifacts
2. Download the **android-apk** artifact (it will download as a ZIP file)
3. Open your **Files** app or **Downloads** folder
4. Tap the ZIP file to extract it, then find `app-release.apk`
5. Tap the APK file to install
6. If prompted, allow installation from unknown sources:
   - **Settings** → **Security** → Enable **Unknown Sources** (or **Install unknown apps**)
   - Or tap **Settings** in the prompt to allow installation from your browser
7. Tap **Install**

**Tip**: If you have trouble downloading on your device, you can download on your computer and transfer the APK via:
- USB cable
- Email it to yourself
- Google Drive / Dropbox
- AirDrop (if sharing with Mac)

#### Option 2: Build from Source

```bash
# Prerequisites: Node.js 20+, Android Studio
git clone https://github.com/YourUsername/Amori.git
cd Amori
npm install
cd android && ./gradlew assembleRelease
# APK will be at: android/app/build/outputs/apk/release/app-release.apk
```

### iOS

#### Option 1: Download IPA from GitHub

1. Go to the [latest release](../../releases/latest) or [Actions tab](../../actions/workflows/build-mobile-apps.yml)
2. Download the **ios-ipa** artifact
3. Extract the ZIP to get `Amori.ipa`
4. Install using one of these methods:
   - **AltStore** (recommended): Install AltStore on your device, then sideload the IPA
   - **Sideloadly** (Windows/Mac): Easy sideloading tool
   - **Xcode** (Mac only): Window → Devices and Simulators → drag IPA to your device
   - **iOS App Signer** (Mac): Re-sign with your own certificate

**Note**: The IPA is unsigned, so you'll need to sign it with your own Apple Developer account (free or paid) or use a sideloading service like AltStore. Apps sideloaded with a free account expire after 7 days and need to be re-installed.

📖 **See the [iOS Sideloading Guide](docs/IOS_SIDELOADING_GUIDE.md) for detailed instructions.**

#### Option 2: Build from Source

```bash
# Prerequisites: Xcode 14+, Node.js 20+, CocoaPods
git clone https://github.com/YourUsername/Amori.git
cd Amori
npm install
cd ios && pod install
# Open Amori.xcworkspace in Xcode, then build to your device
```

---

## 🚀 Getting Started

### 1. Create Your Account

- Open Amori and tap **Create account**
- Enter your name, email, and password (minimum 8 characters)
- Tap **Sign up**

### 2. Link with Your Partner

- Tap the **Profile** tab (bottom right)
- Tap **Link to partner**
- Enter your partner's email address (they must have an account)
- Your partner will receive a link request
- Once they accept and set your relationship start date, you're connected!

### 3. Explore Together

Now you can:
- Check in on each other's moods
- Send hugs and supportive messages
- Create shared memories and plan your future
- Use guided tools when things get tough

---

## ✨ Features

### 🏠 Home (Sanctuary)

Your emotional dashboard and quick-action hub:

- **Daily check-in**: Track your mood throughout the day
- **Send a hug**: One-tap "thinking of you" with an optional whisper
- **Weekly reflection**: Review your week together (appears on Sundays)
- **Daily gift**: Unwrap a surprise memory or vision card each day
- **Monthly memories**: See all memories from the current month
- **Quick access**: Distraction tools, Let's Chat, emergency support

### 💭 Check-In

**Track and understand your emotional state**

- **Mood quadrants**: Map feelings on two axes (Pleasant/Unpleasant, High/Low energy)
- **Specific moods**: Choose from dozens of emotions with helpful descriptions
- **Daily points**: Earn 10 points for your first check-in each day
- **Grounding exercises**: Access calming activities when needed:
  - 5-4-3-2-1 sensory grounding
  - Body scan meditation
  - Warm drink ritual
  - Mindful walk

**Partner visibility**: Your partner sees your mood on their home screen (but specific details stay private unless you share)

### 🤗 Hugs

**Send virtual hugs when words aren't enough**

- **Quick send**: Tap to send an instant notification to your partner
- **Add a whisper**: Include a short supportive message (optional)
- **Breathe together**: Synchronized breathing exercise while holding the hug
- **Hold the hug**: Your partner can "hold" your hug to acknowledge it (earns 5 points)
- **History**: Review all hugs sent and received

**When to use it**: After a tough check-in, when you're thinking of them, or just because.

### 💬 Let's Chat

**Guided conversation starters for important topics**

Choose from ready-made templates for:
- **Need**: "I need some help", "I need reassurance"
- **Appreciation**: "I noticed you've been...", "I really appreciate..."
- **Request**: "Could we talk about...", "I'd like to ask for..."
- **Share**: "I want to tell you about...", "I've been feeling..."

Each template includes:
- Conversation tips and guidance
- Space for your message
- Context about why this matters
- Support preferences reminder

**How it works**:
1. Pick a template from your home screen
2. Write your message with the guided prompts
3. Preview and send
4. Your partner receives a notification and can respond
5. Continue the conversation or mark it as resolved

### 🌸 Together

**Build your shared life**

#### 📅 Calendar & Important Dates
- Shared calendar for dates, plans, and reminders
- Important dates (anniversaries, birthdays) with auto-calculated countdowns
- Your relationship start date creates automatic milestone celebrations

#### 🎯 Vision Board ("Us")
- Create a visual board of your shared dreams and goals
- Organize visions into sections (travel, home, family, etc.)
- Mark dreams as achieved when you accomplish them
- Received notifications when your partner adds new visions
- Earn 10 points when you add a vision

#### 📸 Memories
- Capture special moments with photos, videos, or voice notes
- Add title, description, date, and location
- Tag memories by category (adventure, milestone, silly, etc.)
- View on a map or timeline
- Monthly memory collections on your home screen
- Earn 10 points when you add a memory

#### 🗓️ Bucket List & To-Do
- **Bucket list**: Big dreams you want to accomplish together
- **To-do list**: Practical tasks and plans
- Both partners can add, check off, and manage items
- Earn 10 points when you add a bucket list or to-do item

#### 💝 Wishlist
- Share gift ideas with each other
- Add photos, descriptions, and links
- Mark items as fulfilled when gifted
- Edit your own wishes anytime

#### 🌟 Date Ideas
- Collect ideas for future dates
- Add details, photos, and links
- Mark as "Done" after the date
- Never run out of ideas for quality time

### 🎪 Distraction Tools

**Quick activities to shift your mental state**

- **Hidden Number**: Find hidden numbers in relaxing scenes
- **2048 Game**: Classic sliding puzzle game
- **Couple Quiz**: Fun questions about your relationship
- **Would You Rather**: Playful dilemmas to spark conversation
- **Somatic Suite**: Body-based grounding exercises

**When to use it**: When you're stressed, anxious, or need a mental break before a conversation.

### 🆘 Splitting (SOS)

**Guided support when you're overwhelmed**

A step-by-step self-regulation flow for emotional dysregulation (what we call "splitting"):

1. **Acknowledge**: Name what's happening
2. **Ground**: Use breathing and sensory techniques
3. **Space window**: Set a countdown (15/30/60 min) for yourself
4. **Partner notification**: Your partner sees your countdown and knows you need space
5. **Activities**: Grounding exercises and distraction tools
6. **Re-connect**: When ready, signals to your partner that you're available again

**Features**:
- Private journal for tracking what triggered the moment
- Custom trigger library (add your own patterns)
- Compassionate guidance throughout
- Earns 20 points when completed
- Partner support profile integration (they see how to help you best)

### 🎫 Help Desk (Care Tickets)

**ITIL-style tracker for relationship issues**

Think of it as a ticketing system for your relationship:

- **Log incidents**: Create a ticket for a problem or conflict
- **Priority levels**: Low, Medium, High, Critical
- **Assign**: Assign to yourself or your partner
- **Status tracking**: New → Investigating → Awaiting Response → Resolved → Closed
- **SLA monitoring**: Get reminded if issues sit unaddressed too long
- **Conversation threads**: Add updates, notes, and responses
- **Resolution tracking**: Document what worked for future reference

**Why it works**: Treats conflicts like solvable problems, removes emotion from initial reporting, creates accountability.

### 🗂️ Vault (Hearth Vault)

**Your private collection of meaningful cards**

- **Collect cards**: Each memory, vision, or gift appears as one of 43 beautiful card designs
- **Daily gift**: Receive one random card from your collection each day
- **Send gifts**: Choose a card from your vault to gift your partner (earns 15 points to open)
- **Card stacks**: Multiple memories on one card design appear as a shuffleable stack
- **Archive weekly reflections**: Save your favorite reflections to the vault

**Visual design**: Each card has unique artwork — the more you collect, the richer your vault becomes.

### 📖 How to Know Me (Support Profile)

**Your personal handbook for your partner**

7 sections to help your partner understand and support you:

1. **What helps**: Specific actions that comfort you
2. **What doesn't help**: Things to avoid when you're struggling
3. **Communication preferences**: How you prefer difficult conversations
4. **Triggers**: Situations or topics that are sensitive for you
5. **Love languages**: How you give and receive love
6. **Boundaries**: Your limits and non-negotiables
7. **Emergency contacts**: Who to call if you're in crisis

**Privacy controls**: Each section can be:
- **Private**: Only you see it (for self-reflection)
- **Shared with partner**: Your partner can view it

**Completion tracking**: Progress banner on home screen until all 7 sections are filled out.

### 📊 Weekly Reflection

**Sunday retrospective of your week**

Available every Sunday, covering Monday-Sunday:

- Review your mood check-ins from the week
- Reflect on what went well
- Note what was challenging
- Capture key moments or realizations
- Archive to your vault for future reference

**Purpose**: Create a habit of reflection and appreciation.

### 🏆 Achievements & Badges

**Gamified progress tracking**

#### Points System
Earn points for meaningful activities:
- **Morning check-in**: 10 points (once per day)
- **Send a hug**: 10 points
- **Hold a hug**: 5 points
- **Add memory/vision/bucket list/to-do**: 10 points each
- **Complete SOS flow**: 20 points
- **Open daily gift**: 15 points
- **Save a badge**: Badge-specific reward (10-100 points)

#### Levels
- Each level costs level × 100 points (cumulative: 100, 300, 600, 1000...)
- Unlock special level badges at milestones (5, 10, 15, 20, 25, 30, 40, 50)

#### Badge Catalogue
40+ badges to unlock across categories:
- **Connection**: First embrace, 100 hugs sent, long-distance hugs
- **Communication**: Message milestones, quick responses, resolution badges
- **Memories**: Photo collector, monthly memories, video moments
- **Vision**: Dream builder, achiever, vision keeper
- **Support**: Splitting completion, grounding practices, care tickets
- **Exploration**: Distraction games, date ideas, bucket list

**Save to vault**: Archive earned badges to your vault for points (once per badge).

### 🔔 Notifications

**Stay connected without being overwhelming**

**In-app inbox**: Bell icon in header shows unread count, refreshes every 30 seconds

**Push notifications** (customize in Profile → Notifications):
- **Hug notifications**: When your partner sends a hug
- **Partner activity**: Vision boards, gifts, memories
- **Master switch**: Turn all notifications on/off
- **Let's Chat and Help Desk**: Always tied to master switch only

**Notification types**:
- Partner sent you a hug
- Partner sent you a gift
- Partner added/completed a vision
- Let's Chat message received
- Help Desk updates (assignments, SLA breaches)
- Partner link requests and responses
- Emergency support requests

---

## 🔒 Privacy & Security

- **End-to-end relationship privacy**: Your relationship data is only shared between the two linked accounts
- **Private data**: Vault, chat drafts, support profile private sections, and splitting journal details are never shared
- **Secure authentication**: JWT tokens with automatic refresh, passwords hashed with industry standards
- **HTTPS everywhere**: All communication encrypted in transit
- **Data ownership**: You can unlink at any time

**What your partner sees**:
- ✅ Mood check-ins (quadrant and time, not specific details unless you share)
- ✅ Shared memories, calendar, vision board, bucket list
- ✅ Let's Chat messages you send
- ✅ Help Desk tickets when involved
- ❌ Your vault contents (until you gift them)
- ❌ Private support profile sections
- ❌ Specific splitting journal entries

---

## ❓ FAQ

### How much does Amori cost?

Amori is currently **free** during development. No subscriptions, no in-app purchases.

### Do both partners need accounts?

**Yes**. Amori is designed for exactly two people. Both need to:
1. Create individual accounts
2. Link together using email addresses
3. Set your relationship start date

### Can I use Amori with multiple partners?

**No**. Each account can only link with one partner at a time. This design ensures intimacy and security.

### What happens to our data if we unlink?

- **Shared data** (memories, calendar, etc.) remains in both accounts
- **Private data** (vault, drafts) stays with the original creator
- Both can re-link with different partners in the future
- Unlinking doesn't delete any data, just the connection

### Does Amori work offline?

**Partially**. Some features work offline:
- ✅ View previously loaded content
- ✅ Draft Let's Chat messages
- ✅ Access distraction games
- ❌ Check-ins, hugs, and anything requiring partner sync need internet

### Can I use Amori on multiple devices?

**Yes**, but only one device at a time will receive push notifications (the most recently logged in device).

### Is there a web version?

Not currently. Amori is mobile-only (iOS and Android).

### My partner isn't receiving notifications. What should I check?

1. **On their device**: Settings → Notifications → Amori → Allow Notifications
2. **In Amori**: Profile → Notifications → Make sure relevant toggles are ON
3. **Android only**: Check that Amori has battery optimization disabled
4. **iOS only**: Check that Focus modes aren't silencing the app
5. **Both**: Ensure they're on the latest version

### How do I delete my account?

Currently, account deletion requires contacting support. Email the developer or use the Help Desk feature with priority "Critical".

We're working on adding self-service account deletion.

### Who can see my data?

- **Your linked partner**: Only what you explicitly share (see Privacy & Security section)
- **Server administrators**: Can access the database but have no business need to view your content
- **No third parties**: We don't sell, share, or analyze your data for advertising

### What if I need crisis support?

**Amori is not a crisis service.** If you or your partner are in immediate danger:

- **USA**: Call 988 (Suicide & Crisis Lifeline) or 911
- **Other countries**: Contact your local emergency services

The "Emergency contacts" section in Support Profile is for your partner's reference, not for the app to call automatically.

---

## 🛠️ Technical Details

**Built with**:
- React Native 0.74
- Expo 51
- TypeScript
- ASP.NET Core (.NET 9) backend
- PostgreSQL database
- AWS S3 for media storage

**Requirements**:
- iOS 15.1 or later
- Android 7.0 (API 24) or later
- Internet connection for most features

**Permissions**:
- **Notifications**: For push alerts (optional but recommended)
- **Camera**: To take photos for memories (optional)
- **Photo Library**: To choose existing photos (optional)
- **Location**: To tag memory locations (optional, never tracked continuously)
- **Microphone**: For voice note memories (optional)

---

## 🤝 Support & Feedback

### Found a bug?

1. Use the **Help Desk** feature in the app to log it
2. Or open an issue on GitHub: [Create Issue](../../issues/new)

### Have a feature request?

We'd love to hear your ideas! Open a GitHub issue with the tag `enhancement`.

### Need help?

- Check this README first
- Review the in-app tooltips and guidance
- Use the Help Desk feature to ask questions
- Email: [your-support-email]

---

## 🗺️ Roadmap

**Coming soon**:
- [ ] TestFlight public beta for iOS
- [ ] Self-service account deletion
- [ ] Dark mode support
- [ ] Relationship statistics and insights
- [ ] Export your data (memories, reflections, etc.)
- [ ] Server-driven badge catalogue (no app updates needed for new badges)
- [ ] Calendar reminders and notifications
- [ ] Relationship milestones celebrations

**Under consideration**:
- Voice/video calling integration
- Shared journal prompts
- Therapist-approved conversation frameworks
- Integration with couple's therapy exercises

---

## 👥 Contributing

We welcome contributions! See [CONTRIBUTING.md](CONTRIBUTING.md) for:
- Code of conduct
- How to submit issues
- Pull request guidelines
- Development setup

**For developers**: See [DEVELOPER_GUIDE.md](DEVELOPER_GUIDE.md) for:
- Architecture overview
- Build instructions
- Testing guidelines
- Deployment process

---

## 📄 License

[Add your license here - e.g., MIT, GPL, proprietary, etc.]

---

## 🙏 Acknowledgments

Built with ❤️ for couples who want to grow together.

Special thanks to:
- The relationship psychology research that inspired our features
- The open-source community for the incredible tools
- Beta testers who helped shape Amori

---

## 📞 Contact

- **Developer**: Candice Yeatman
- **GitHub**: [https://github.com/YourUsername/Amori](https://github.com/YourUsername/Amori)
- **Website**: [Coming soon]

---

**Ready to strengthen your connection? Download Amori today and build your sanctuary together.** 💕

