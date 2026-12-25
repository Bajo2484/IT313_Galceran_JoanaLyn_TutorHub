# TutorHub
**Campus Peer Tutoring Application**
IT313 – Mobile Programming Performance Innovative Task

## Project Description
TutorHub is a mobile application that allows students to search, book, and manage campus peer tutoring sessions based on their preferred subjects and schedules.

## Screenshots
### 1. Login Screen
![Login Screen](./screenshots/login.jpeg)
### 2. Sessions Screen
![Sessions Screen](./screenshots/sessions.jpeg)
### 3. My Bookings Screen
![My Bookings Screen](./screenshots/bookings.jpeg)
### 4. Profile Screen
![Profile Screen](./screenshots/profile.jpeg)

## Application Features

- Create a student account and securely log in.
- Browse available tutoring sessions.
- Search sessions by subject or keyword.
- Filter sessions based on category.
- View tutoring session details.
- Book tutoring sessions with form validation.
- View and manage personal bookings.
- Cancel booked sessions.
- Receive warnings for overlapping schedules.
- Mark preferred sessions as favorites.
- Check in using the device's GPS location.
- Set local notification reminders.
- Update profile pictures using the camera or gallery.
- Restore login sessions and selected filters.
- Display loading, empty, and error states.
- Retry failed requests when the internet connection is restored.
- Securely log out of the application.

## Technologies Used

| Technology | Purpose |
|---|---|
| React Native | Mobile application development |
| Expo | Application development and device integration |
| TypeScript | Type safety and code reliability |
| React Navigation | Navigation between screens |
| Zustand | Shared application state |
| TanStack Query | Server data fetching, caching, and mutations |
| Supabase | Database and user authentication |
| AsyncStorage | Local data persistence |
| Expo Image Picker | Camera and gallery access |
| Expo Location | GPS-based check-in |
| Expo Notifications | Local session reminders |
| Expo Vector Icons | Application icons |
| Jest | Automated testing |
| React Native Testing Library | Component and screen testing |
| EAS Build | Android APK generation |
| Git and GitHub | Version control and source code management |

## Project Structure

TutorHub/
├── assets/
├── screenshots/
├── src/
│   ├── components/
│   ├── context/
│   ├── hooks/
│   ├── navigation/
│   ├── screens/
│   ├── services/
│   ├── store/
│   ├── theme/
│   ├── types/
│   ├── utils/
│   └── __tests__/
├── supabase/
│   └── schema.sql
├── .env.example
├── .gitignore
├── App.tsx
├── app.json
├── eas.json
├── package.json
├── tsconfig.json
└── README.md

## Navigation Structure
The application uses React Navigation to manage authentication, screen navigation, and bottom tabs.
RootNavigator
├── Splash Screen
├── Auth Stack
│   ├── Login
│   └── Register
└── App Stack
    ├── Main Tabs
    │   ├── Sessions
    │   ├── My Bookings
    │   └── Profile
    ├── Session Details
    └── Book Session (Modal)

The RootNavigator determines which screens are displayed based on the user's authentication status.

### Route Parameters
| Screen | Parameter | Type |
|---|---|---|
| Session Details | sessionId | number |
| Book Session | sessionId | number |

Only the session ID is passed through navigation parameters instead of the entire session object.
## State Management

| State | Storage | Reason |
|---|---|---|
| Form inputs | React local state | Used only within individual screens |
| Search and category filters | Zustand | Shared and accessible across screens |
| Sessions and bookings | TanStack Query | Manages server data, caching, and updates |
| Authentication session | AuthContext | Makes authentication status available throughout the application |
| Persisted filters | AsyncStorage | Restores selected filters after restarting the application |

## Database and Authentication
Supabase is used to store tutoring sessions, manage student bookings, and handle user authentication.
The application uses Row Level Security (RLS) policies to ensure that authenticated users can only access and manage their own bookings.
The database schema, policies, and starter data are located in:

supabase/schema.sql

## Schedule Conflict Rule
A schedule conflict occurs when the selected tutoring session overlaps with an existing booked session on the same date.
Two sessions overlap when the start time of one session is earlier than the end time of the other session, and its end time is later than the other session's start time.
The application displays a conflict warning to help students avoid overlapping tutoring schedules.

## Own Enhancement
### Favorite Sessions
The favorite feature allows students to mark tutoring sessions they are interested in by selecting the heart icon on a session card.
This enhancement helps students easily identify their preferred tutoring sessions before making a booking.

## GPS-Based Check-In

The application uses the device's current GPS location to calculate the distance between the student and the tutoring session location.
- **Within 200 meters:** Check-in is accepted.
- **Beyond 200 meters:** Check-in is denied.
This feature helps verify that students are physically near the tutoring session location.

## Session Reminders
Students can set local notification reminders for their booked tutoring sessions.
The reminder feature helps students remember their upcoming sessions and manage their schedules.

## Installation and Setup
### 1. Clone the Repository
git clone https://github.com/Bajo2484/IT313_Galceran_JoanaLyn_TutorHub.git

### 2. Open the Project Directory
Navigate to the downloaded TutorHub project folder.

### 3. Install Dependencies
npm install

### 4. Configure Environment Variables
Create a copy of `.env.example` and rename it to `.env`.
For Windows PowerShell:
powersheCopy-Item .env.example .env


Add your Supabase project URL and public key:
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_KEY=your_supabase_public_key
The actual `.env` file is excluded from the repository to protect configuration information.

### 5. Run the Application
npx expo start

Open the application using Expo Go or a supported Android development environment.
Some device features may require the installed Android APK.

## Debugging Story
### Problem
During the development of TutorHub using Expo, I encountered an issue where changes made to the source code were not immediately reflected in Expo Go. Even after editing and saving a screen, the application sometimes continued displaying the previous version of the UI.

### Reproduce
1. Start the Expo development server.
2. Open TutorHub using Expo Go on the mobile device.
3. Modify a component or screen in VS Code.
4. Save the changes.
5. Observe that the mobile application does not immediately display the updated changes.

### Locate
I investigated the issue through the Expo development server and the Expo Go application. The problem appeared to be related to the app's refresh and update process during development.

### Explain
Expo normally uses Fast Refresh to apply code changes without restarting the entire application. However, sometimes the refresh does not happen as expected, causing the app to display an outdated version of the screen.

### Fix
I resolved the issue by manually reloading the application through Expo Go to make sure the latest changes were loaded. I also checked that the development server was still running and that the device was connected to the correct Expo development session.
After reloading, I verified that the updated UI appeared correctly on the mobile application.

## Android APK
The Android preview build was generated using Expo Application Services (EAS Build).
To generate an Android APK:
eas build --platform android --profile preview


### Download Application

[Download TutorHub APK] 
(https://expo.dev/accounts/ju_wa_cutie/projects/tutorhub-joanalyn/builds/f6bd026b-233d-4fb1-9b12-95a745deb972)

The installed application can run independently without a development server.

## Developer

**Name:** JoanaLyn P. Galceran

**Course and Section:** BSIT-3C

**Subject:** IT313 – Mobile Programming

**University:** University of Science and Technology of Southern Philippines – Villanueva Campus
