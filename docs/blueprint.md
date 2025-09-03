# **App Name**: ChirpChat

## Core Features:

- User Authentication: Secure user sign-up and login using Firebase Authentication (email/password, phone/OTP). On first login, the user must set a unique username, profile picture, and status message, which are stored in the Firestore 'users' collection.
- Real-time Messaging: Enable one-to-one messaging with real-time updates via Firestore listeners. Includes message status indicators (sent, delivered, read), online/offline indicators, and last seen timestamps.
- Media and File Sharing: Allow users to share images and files. All content will be stored on Firebase Storage. File sharing allows the transfer of files of types PDF, DOC, and ZIP.
- Contact Suggestions: Suggest relevant connections based on partial matches to their usernames. This is a tool that decides how much of a match is enough to warrant inclusion of the user's contact information in its suggestions.
- Friend Request Management: Allow users to send and manage friend requests. Friend requests are stored in Firestore. Accepted friends stored in Firestore
- Profile management: Allow the user to set a custom status message that is shared with all of their friends.

## Style Guidelines:

- Primary color: Light greenish-yellow (#C0CA33) to evoke a modern and friendly feel.
- Background color: Very light greenish-yellow (#F0F4C3) for a subtle backdrop.
- Accent color: Darker green (#827717) to provide contrast for interactive elements.
- Font: 'PT Sans' sans-serif, for both headlines and body text.
- Use clean, minimalist vector icons for navigation and actions.
- Responsive layout optimized for both desktop and mobile devices. Implement a clean, minimal, and modern user interface with smooth transitions.
- Incorporate subtle animations for UI elements. Loading indicators, button interactions, and chat message animations.