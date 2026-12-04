// Tot conținutul site-ului stă aici. Proiect nou = încă un obiect în `projects` (primește pagină automat).
// Categorie nouă = încă un obiect în `categories` (primește automat planetă, card, meniu și pagină).
import type { ImageMetadata } from 'astro';
import q1 from '../assets/projects/sodoquizz/1-acasa.png';
import q2 from '../assets/projects/sodoquizz/2-categorii.png';
import q3 from '../assets/projects/sodoquizz/3-intrebare.png';
import q4 from '../assets/projects/sodoquizz/4-raspuns.png';
import q5 from '../assets/projects/sodoquizz/5-questuri.png';
import q6 from '../assets/projects/sodoquizz/6-higher-lower.png';
import q7 from '../assets/projects/sodoquizz/7-multiplayer.png';
import q8 from '../assets/projects/sodoquizz/8-pariu.png';
import qBanner from '../assets/projects/sodoquizz/banner.png';
// Sodo Jobs: terminalul real (text tradus, sursele numite generic) și raportul cu date inventate
import j1 from '../assets/projects/jobs/1-collect.png';
import j2 from '../assets/projects/jobs/2-triage.png';
import j3 from '../assets/projects/jobs/3-details.png';
import j4 from '../assets/projects/jobs/4-analysis.png';
import r1 from '../assets/projects/jobs/5-report.png';
import r2 from '../assets/projects/jobs/6-columns.png';
import r3 from '../assets/projects/jobs/7-remote.png';

// Linkurile lui: Discord personal (profilul după ID; numele e @sodoberki), serverul (invitația permanentă din #rules,
// aceeași ca în SodoQuizz; dacă botul o reface cu alt cod, schimb-o și aici) și Steam.
export const social = {
  discordUser: 'sodoberki',
  discordProfile: 'https://discord.com/users/1210954500433645689',
  discordInvite: 'https://discord.gg/6bhpm85v48',
  steam: 'https://steamcommunity.com/profiles/76561198079233297',
};
// capturi din aplicația demo (main_preview.dart, date inventate), nu de pe telefonul lui
import o1 from '../assets/projects/organizer/1-home.png';
import o2 from '../assets/projects/organizer/2-add.png';
import o3 from '../assets/projects/organizer/3-tasks.png';
import o4 from '../assets/projects/organizer/4-balance.png';
import o5 from '../assets/projects/organizer/5-menu.png';

export type Status = 'live' | 'beta' | 'personal';
/** Ce ilustrație primește proiectul în pagina lui. */
export type Kind = 'discord' | 'bot' | 'server' | 'web' | 'app' | 'phone' | 'jobs';

export interface ProjectLink {
  label: string;
  href: string;
}

/** Mărimea codului: linii fără rânduri goale, numărate pe 4 dec 2026 (fără build-uri și biblioteci). */
export interface CodeStats {
  lines: number;
  files: number;
  langs: { name: string; lines: number }[];
  tests?: number;
  size?: { value: string; label: string };
}

export interface Project {
  slug: string;
  name: string;
  /** o frază, pentru carduri și listă */
  summary: string;
  /** subtitlul din pagina proiectului */
  tagline: string;
  status: Status;
  kind: Kind;
  tags: string[];
  links: ProjectLink[];
  about: string[];
  features: { title: string; text: string }[];
  facts: { label: string; value: string }[];
  /** canale (discord), moduri (server) */
  chips?: string[];
  /** comenzi + răspunsuri (bot, ilustrația) */
  chat?: { cmd: string; reply: string }[];
  /** lista de comenzi din pagină (bot) */
  commands?: { cmd: string; text: string; staff?: boolean }[];
  /** butoanele / panourile botului */
  panels?: string[];
  /** adresa publică a serverului de joc */
  server?: { address: string; name: string };
  /** ce scrie în bara browserului (web) */
  url?: string;
  /** rândurile din ilustrația „jobs” */
  matches?: { title: string; meta: string; score: number; fresh?: boolean }[];
  /** capturi; la `phone` rulează ca prezentare în telefon, cu `alt` ca titlu */
  gallery?: { src: ImageMetadata; alt: string }[];
  /** imagine lată de prezentare */
  banner?: { src: ImageMetadata; alt: string };
  code?: CodeStats;
  /** detalii tehnice, câte o frază */
  tech?: string[];
  /** „How it works”: pașii, fiecare cu captura lui (ex. terminalul în timp ce rulează) */
  steps?: { title: string; text: string; img: ImageMetadata; alt: string }[];
  /** ascuns de pe site (ex. site de client fără acordul lui încă) */
  hidden?: boolean;
}

export interface Category {
  slug: string;
  name: string;
  short: string;
  intro: string;
  icon: 'community' | 'gaming' | 'development' | 'games';
  palette: { a: string; b: string; glow: string };
  projects: Project[];
}

export const statusLabel: Record<Status, string> = {
  live: 'Live',
  beta: 'Beta',
  personal: 'Personal',
};

const allCategories: Category[] = [
  {
    slug: 'community',
    name: 'Community',
    short: 'Our Discord server and the custom bot behind it.',
    intro:
      'Where the universe meets. A Discord server for players, friends and everyone who builds or plays something here, run by a bot made in-house.',
    icon: 'community',
    palette: { a: '#d8b4fe', b: '#6d28d9', glow: 'rgba(168, 85, 247, 0.75)' },
    projects: [
      {
        slug: 'discord',
        name: 'Sodoberki Discord',
        kind: 'discord',
        status: 'live',
        summary: 'Game nights, free games, music and people to play with.',
        tagline: 'The home base of the universe: game nights, free games, music and people to play with.',
        tags: ['Discord', 'Community'],
        links: [{ label: 'Join the server', href: social.discordInvite }],
        about: [
          'The Discord server is where everything in the Sodoberki universe connects. Server news, game nights and new projects show up here first.',
          'New members get a short welcome and the rules, then a server that is easy to find your way around. Most things work with buttons, so there is almost nothing to learn.',
        ],
        features: [
          { title: 'Welcome & rules', text: 'A welcome card for every new member and a quick rules check before joining in.' },
          { title: 'Free games feed', text: 'Free-to-keep games from Epic, Steam, GOG and more, plus the biggest Steam discounts.' },
          { title: 'Looking for players', text: 'Post when you want to play and find a team, for CS or anything else.' },
          { title: 'Your own voice room', text: 'Create a room, then lock it, hide it or invite friends.' },
          { title: 'Music & radio', text: 'A 24/7 radio and a song queue in the music channel.' },
          { title: 'Giveaways', text: 'Timed giveaways with automatic winners and rerolls.' },
        ],
        facts: [
          { label: 'Platform', value: 'Discord' },
          { label: 'Access', value: 'Free, open to everyone' },
          { label: 'Powered by', value: 'GG Pisi, our own bot' },
        ],
        chips: ['welcome', 'free-games', 'looking-for-players', 'giveaways', 'music'],
        tech: [
          'The whole layout (channels, roles, permissions and rules) is built from a code recipe by GG Pisi and repaired with one command.',
          "Discord's Community features are on: rules screening, onboarding questions and AutoMod.",
          'Game roles and a free-games role, so pings only reach the people who want them.',
          'Photos shared in the memories threads are backed up by the bot and restored if deleted.',
        ],
      },
      {
        slug: 'gg-pisi',
        name: 'GG Pisi',
        kind: 'bot',
        status: 'live',
        summary: 'Our custom bot: server setup, welcome cards, music, voice rooms, free games and moderation.',
        tagline: 'A custom Discord bot, written from scratch for our server.',
        tags: ['Bot', 'Python', 'discord.py'],
        links: [],
        about: [
          'GG Pisi is a Discord bot written from scratch for the Sodoberki Discord. It builds the whole server from a single recipe, so channels, roles and rules always stay in order.',
          'New members get a welcome card, a rules screen and easy role pickers. Staff get report buttons and a moderation menu with built-in limits against abuse.',
          'In voice, it plays music and a 24/7 radio, and everyone can open a private room with lock, hide and invite controls. Friends can post a "looking for players" call and join in one click.',
          'It also posts free games every day, runs giveaways and brings back deleted photos in the memories threads. Most things work with buttons and short forms, so there is very little to type.',
        ],
        features: [
          { title: 'One-command setup', text: 'Builds and repairs channels, roles, permissions and rules from one recipe.' },
          { title: 'Welcome cards', text: 'Every new member gets a numbered image card, in join order.' },
          { title: 'Music & radio', text: 'A YouTube queue with a control panel, plus a 24/7 shuffled radio.' },
          { title: 'Private voice rooms', text: 'Make your own room: lock it, hide it, kick or invite by DM.' },
          { title: 'Free games feed', text: 'Free Epic, Steam and GOG games every day; expired offers are removed.' },
          { title: 'Looking for players', text: 'Pick your games, ping the right people, join with "I\'m in".' },
          { title: 'Giveaways', text: 'Timed or goal-based draws, rerolls and a temporary winner role.' },
          { title: 'Reports & moderation', text: 'A report form for staff, timed bans and limits on staff abuse.' },
          { title: 'Photo memories', text: 'Keeps copies of shared photos and restores deleted ones.' },
        ],
        facts: [
          { label: 'Type', value: 'Discord bot' },
          { label: 'Stack', value: 'Python 3.13, discord.py 2.7' },
          { label: 'Commands', value: '14, plus button panels' },
          { label: 'Hosting', value: 'Self-hosted' },
        ],
        chat: [
          { cmd: '!play lofi radio', reply: 'Radio mode is on in your voice channel. Use !queue to see what is next.' },
          { cmd: '!help', reply: 'Music, giveaways, looking-for-players and reports: everything is one button away.' },
        ],
        commands: [
          { cmd: '!play <song>', text: 'Plays a song from YouTube. Not in voice yet? It waits 5 minutes for you.' },
          { cmd: '!skip', text: 'Skips to the next song.' },
          { cmd: '!pause', text: 'Pauses or resumes the music.' },
          { cmd: '!queue', text: 'Shows what is playing next.' },
          { cmd: '!stop', text: 'Stops the music.' },
          { cmd: '!afk', text: 'Sets an AFK nickname for up to 24 hours, then undoes it on its own.' },
          { cmd: '!help', text: 'Lists only the commands you can use.' },
          { cmd: '!admin', text: 'Moderation menu: timeout, warn, voice kick, clean-up, timed bans.', staff: true },
          { cmd: '!giveaway', text: 'Starts a giveaway from a short form.', staff: true },
          { cmd: '!ann', text: 'Posts an announcement with a title, text, image and pings.', staff: true },
        ],
        panels: ['Report someone', 'Report a problem', 'Find players', 'Pick your roles', 'Request a giveaway', 'Music panel', 'Voice room controls'],
        code: { lines: 16690, files: 13, tests: 408, langs: [{ name: 'Python', lines: 16690 }] },
        tech: [
          'One Python process with discord.py: buttons, menus and pop-up forms instead of slash commands.',
          'Music through yt-dlp and FFmpeg, with support for encrypted voice.',
          'Free games from public feeds (Epic, Steam, CheapShark, GamerPower), checked every 30 minutes.',
          'Local JSON storage: giveaways, rooms and half-filled forms survive a restart.',
          'About 10,000 lines for the bot and 6,200 lines of tests that run against a simulated server.',
        ],
      },
    ],
  },
  {
    slug: 'gaming',
    name: 'Gaming',
    short: 'CS 1.6 & CS2 servers. Play, compete, enjoy.',
    intro: 'Community-run Counter-Strike servers with our own plugins. Pick a server, hit connect, and you are in.',
    icon: 'gaming',
    palette: { a: '#fda4af', b: '#7e22ce', glow: 'rgba(244, 63, 94, 0.6)' },
    projects: [
      {
        slug: 'cs16',
        name: 'Counter-Strike 1.6',
        kind: 'server',
        status: 'live',
        summary: 'The classic, kept alive: skins, revive, snowball rounds and ranks on 32 slots.',
        tagline: 'The classic, with a twist: skins, revive, snowball rounds and a rank system.',
        tags: ['CS 1.6', 'Revive', 'Rank'],
        links: [{ label: 'Connect', href: 'steam://connect/sodoberki.go.ro:27015' }],
        server: { address: 'sodoberki.go.ro:27015', name: 'SKINS + REVIVE + SNOWBALLS | RANK' },
        about: [
          'A 32-slot Counter-Strike 1.6 server for people who still love the original. Casual rounds, no pressure, and a few extras that keep it fresh.',
          'It runs on around 58 custom scripts: revive your teammates, unlock skins, climb the ranks or switch to snowball rounds. Players vote on the next map, from the classic set or community favourites.',
        ],
        features: [
          { title: 'Revive', text: 'Bring a fallen teammate back into the round.' },
          { title: 'Ranks', text: 'A rank that grows with every round you play.' },
          { title: 'Skins', text: 'Weapon skins in a game that never had them.' },
          { title: 'Snowball rounds', text: 'A chaotic, snowball-only mode for a break from the usual.' },
          { title: 'Map vote', text: 'Classic maps or community favourites like fy_snow and aim maps: the players decide.' },
        ],
        facts: [
          { label: 'Game', value: 'Counter-Strike 1.6' },
          { label: 'Slots', value: '32' },
          { label: 'Built with', value: 'AMX Mod X' },
          { label: 'Custom scripts', value: '~58' },
        ],
        chips: ['Classic', 'Revive', 'Rank', 'Skins', 'Snowball'],
        code: { lines: 39524, files: 82, langs: [{ name: 'Pawn', lines: 39524 }] },
        tech: [
          'A classic HLDS server with Metamod and AMX Mod X; plugins are written in Pawn.',
          '82 plugin sources: the standard AMX Mod X set plus community and custom scripts.',
          'A dynamic DNS name, so the address stays the same when the IP changes.',
          'Started and looked after with our own PowerShell scripts.',
        ],
      },
      {
        slug: 'cs2',
        name: 'Counter-Strike 2',
        kind: 'server',
        status: 'live',
        summary: 'Three modes on one server: Team vs Team, 1v1 Arena and Snowball Fight.',
        tagline: 'Three modes on one server: Team vs Team, 1v1 Arena and Snowball Fight.',
        tags: ['CS2', '1v1 Arena', 'Rank'],
        links: [{ label: 'Connect', href: 'steam://connect/sodoberki.go.ro:27020' }],
        server: { address: 'sodoberki.go.ro:27020', name: 'REVIVE | RANK | 3 GAMEMODES | SNOWBALL' },
        about: [
          'Our CS2 server switches between three game modes, chosen by a player vote. Play team matches, climb the 1v1 Arena ladder, or just throw snowballs.',
          'Under the hood is our own plugin with 26 modules: ranks, a store, revive, duels, map votes, and menus in Romanian or English, picked automatically by country.',
        ],
        features: [
          { title: '1v1 Arena', text: 'A duel ladder: win and move up an arena, lose and move down.' },
          { title: 'Team vs Team', text: 'Competitive-style matches on Dust2, Mirage, Inferno, Nuke and Ancient.' },
          { title: 'Snowball Fight', text: 'Snowballs only. Pure chaos.' },
          { title: 'Ranks & store', text: 'Progress with every match and spend what you earn.' },
          { title: 'Votes & duels', text: 'Vote the next mode or map, or challenge someone to a duel.' },
          { title: 'Two languages', text: 'Menus in Romanian or English, set automatically.' },
        ],
        facts: [
          { label: 'Game', value: 'Counter-Strike 2' },
          { label: 'Slots', value: '32' },
          { label: 'Modes', value: '3' },
          { label: 'Plugin', value: 'CounterStrikeSharp (C#)' },
        ],
        chips: ['Team vs Team', '1v1 Arena', 'Snowball Fight', 'Rank'],
        code: { lines: 8311, files: 26, langs: [{ name: 'C#', lines: 8311 }] },
        tech: [
          'Our own CounterStrikeSharp plugin in C# on .NET 10, split into 26 modules.',
          'Modes, ranks, store, revive, duels and votes all live in the same plugin.',
          "Menus in Romanian or English, chosen automatically from the player's country.",
          'The same dynamic DNS name as the CS 1.6 server, on port 27020.',
        ],
      },
    ],
  },
  {
    slug: 'development',
    name: 'Development',
    short: 'Websites, apps and custom tools.',
    intro:
      'Websites, apps and tools built from the ground up, for our own projects and for people and businesses who wanted more than a template.',
    icon: 'development',
    palette: { a: '#a5f3fc', b: '#1d4ed8', glow: 'rgba(56, 189, 248, 0.65)' },
    projects: [
      {
        slug: 'nest',
        name: 'NEST Valea Jiului',
        kind: 'web',
        status: 'live',
        url: 'nest · valea jiului',
        summary: 'A community portal for the six towns of the Jiu Valley.',
        tagline: 'A community portal for the six towns of the Jiu Valley: weather, events, places and help.',
        tags: ['Portal', 'Web', 'Own project'],
        links: [{ label: 'Visit the site', href: 'https://rocketknife1.github.io/proiect-site/' }],
        about: [
          'NEST is a guide to the Jiu Valley in Romania: what is happening, what to visit and who to call, all in one place.',
          'Live weather and sunset times, a town map, an event agenda, places and day trips, plus emergency numbers. The content is updated from a phone, through our own app.',
        ],
        features: [
          { title: 'Live weather', text: 'Current weather and sunset time for every town.' },
          { title: 'Events', text: 'An agenda of what is coming up in the valley.' },
          { title: 'Places & trips', text: 'Where to go and what to see, close to home.' },
          { title: 'Search & map', text: 'Find a place fast, on a map of all six towns.' },
          { title: 'Emergency numbers', text: 'The important numbers, one tap away.' },
        ],
        facts: [
          { label: 'Type', value: 'Community portal' },
          { label: 'Stack', value: 'HTML, CSS, JavaScript' },
          { label: 'Data', value: 'Open-Meteo' },
        ],
        code: {
          lines: 920,
          files: 4,
          langs: [
            { name: 'JavaScript', lines: 406 },
            { name: 'CSS', lines: 320 },
            { name: 'HTML', lines: 194 },
          ],
          size: { value: '60 KB', label: 'of code in total' },
        },
        tech: [
          'Plain HTML, CSS and JavaScript: no framework and no build step, just 4 files.',
          'Live weather and sunset times from the Open-Meteo API.',
          'Content is edited from a phone through Organizer and published straight to the site.',
          'Hosted for free as a static site.',
        ],
      },
      {
        slug: 'bloom',
        name: 'Bloom Flower Shop',
        kind: 'web',
        status: 'live',
        url: 'bloom · flower shop',
        summary: 'A florist website with WhatsApp ordering and a 3D route map.',
        tagline: 'A website for a local flower shop, with WhatsApp ordering and a 3D route map.',
        tags: ['Client', 'Maps', 'Web'],
        links: [{ label: 'Visit the site', href: 'https://rocketknife1.github.io/floraria-bloom/' }],
        about: [
          'Built for a local florist who wanted customers to find the shop and order in a couple of taps.',
          'Orders go straight to WhatsApp, a 3D map shows the route from the nearby towns, and a built-in editor lets the shop change its content without touching code.',
        ],
        features: [
          { title: 'WhatsApp orders', text: 'Pick a bouquet and send the order in one tap.' },
          { title: '3D route map', text: 'Routes to the shop from every town nearby, on a 3D map.' },
          { title: 'Flower care', text: 'A small tool that tells you how to care for flowers based on the temperature.' },
          { title: 'Built-in editor', text: 'The shop updates its texts and photos on its own, no code needed.' },
        ],
        facts: [
          { label: 'Type', value: 'Client website' },
          { label: 'Stack', value: 'HTML, CSS, JS, MapLibre' },
        ],
        code: {
          lines: 5141,
          files: 10,
          langs: [
            { name: 'JavaScript', lines: 3215 },
            { name: 'CSS', lines: 1348 },
            { name: 'HTML', lines: 578 },
          ],
          size: { value: '330 KB', label: 'of code in total' },
        },
        tech: [
          'Vanilla JavaScript, with MapLibre GL for the 3D route map.',
          'Orders are put together in the page and sent straight to WhatsApp.',
          'A built-in editor lets the shop update texts and photos without touching code.',
          'Static hosting, no database to look after.',
        ],
      },
      {
        slug: 'sodo-store',
        name: 'Sodo Store',
        kind: 'web',
        status: 'beta',
        url: 'sodo store · checkout',
        summary: 'An EU online store with Stripe checkout and email confirmations. In preview.',
        tagline: 'An online store for the EU, built from scratch with Next.js and Stripe.',
        tags: ['E-commerce', 'Next.js', 'Stripe'],
        links: [{ label: 'See the preview', href: 'https://rocketknife1.github.io/sitedrophip/' }],
        about: [
          'Sodo Store is a full online shop: 26 products in 9 categories, a cart and a secure checkout with Stripe.',
          'Order confirmations go out by email automatically. The preview is online with payments turned off while the store gets ready to launch.',
        ],
        features: [
          { title: 'Catalogue', text: '26 products in 9 categories.' },
          { title: 'Stripe checkout', text: 'Secure card payments through Stripe Checkout.' },
          { title: 'Email confirmations', text: 'Automatic order emails, sent with Resend.' },
          { title: 'Modern stack', text: 'Next.js 16, React 19 and Tailwind.' },
        ],
        facts: [
          { label: 'Type', value: 'E-commerce' },
          { label: 'Stack', value: 'Next.js, React, Tailwind' },
          { label: 'Payments', value: 'Stripe' },
        ],
        code: {
          lines: 4468,
          files: 85,
          langs: [
            { name: 'TypeScript', lines: 4272 },
            { name: 'CSS', lines: 158 },
            { name: 'JavaScript', lines: 38 },
          ],
        },
        tech: [
          'Next.js 16, React 19 and Tailwind CSS, written in TypeScript.',
          'Stripe Checkout for card payments, order emails sent with Resend.',
          'The public preview is a static export, with payments turned off.',
        ],
      },
      {
        slug: 'organizer',
        name: 'Organizer',
        kind: 'phone',
        status: 'beta',
        summary: 'A personal Android app for everyday life: medicine, money, chores, documents and more.',
        tagline: 'Everyday life in one Android app: medicine, money, chores and documents.',
        tags: ['Android', 'Flutter', 'Own project'],
        links: [],
        about: [
          'Organizer started as a personal app and grew into a full assistant for the day: medicine reminders, spending and income, chores, supplies, documents, debts and appointments.',
          'Everything stays on the phone and works offline. No accounts and no paid AI. It also runs the websites in this universe: their content is edited straight from the app.',
          'The screenshots on this page come from the built-in demo, with two months of made-up data. The app itself is in Romanian.',
        ],
        features: [
          { title: 'Medicine reminders', text: 'Every dose on time, with reminders that never get lost.' },
          { title: 'Money', text: 'Spending and income, with card payments picked up automatically.' },
          { title: 'Chores & supplies', text: 'It learns how often you do things and asks before supplies run out.' },
          { title: 'Tell me what you did', text: 'Type "watered the plants" or "groceries 50" and it files it for you, on the device.' },
          { title: 'Documents & dates', text: 'IDs, appointments, birthdays and debts, with a heads-up before they matter.' },
          { title: 'Site control', text: 'Edit the websites and turn maintenance mode on or off, from the phone.' },
        ],
        facts: [
          { label: 'Platform', value: 'Android' },
          { label: 'Stack', value: 'Flutter, SQLite' },
          { label: 'Data', value: 'Stays on the phone' },
          { label: 'Version', value: '1.12' },
        ],
        gallery: [
          { src: o1, alt: 'Home: today at a glance' },
          { src: o2, alt: 'Add anything in one tap' },
          { src: o3, alt: 'Chores and supplies that learn your rhythm' },
          { src: o4, alt: 'Monthly balance' },
          { src: o5, alt: 'Everything in one menu' },
        ],
        code: {
          lines: 44542,
          files: 266,
          tests: 350,
          langs: [
            { name: 'Dart', lines: 40925 },
            { name: 'Kotlin', lines: 2250 },
            { name: 'Other', lines: 1367 },
          ],
          size: { value: '75 MB', label: 'APK size' },
        },
        tech: [
          'Flutter, with Riverpod for state and drift (SQLite) for the local database.',
          '24 feature modules, from medicine and money to utilities and debts.',
          'Native Android code in Kotlin for payment notifications and other system features.',
          'Database changes are additive and tested on old versions, with a backup before each one.',
          'Reminders are planned first and only then swapped in, so a dose is never lost.',
          '350 automated tests, plus a two-month usage simulation that opens every screen.',
        ],
      },
      {
        slug: 'sodo-jobs',
        name: 'Sodo Jobs',
        kind: 'jobs',
        status: 'personal',
        summary: 'One double-click gathers job ads, throws out the junk and scams, and ranks the rest with AI.',
        tagline: 'Job hunting without twenty open tabs: thousands of ads gathered, filtered, scored and explained.',
        tags: ['Python', 'AI', 'Own tool'],
        links: [],
        about: [
          'Looking for a job means the same sites every day, the same ads repeated, and offers that are too good to be true. Sodo Jobs does that reading for you. One double-click collects fresh ads from several job boards and public-sector listings, often more than a thousand in a single run.',
          'It then connects to an AI model through an API. A quick first pass over the titles drops what is clearly not worth it: scam-looking offers, commission-only and pyramid schemes, video chat, work abroad, languages you do not speak and roles you cannot qualify for.',
          'Every ad that survives is opened and read in full. The AI compares it with your profile, gives it a score from 0 to 100, puts it in one of three columns and tells you in plain words what fits, what the catch is and what to do next.',
        ],
        features: [
          { title: 'Many sources, one run', text: 'Several job boards and public-sector posts, read at the same time.' },
          { title: 'Cuts the scams', text: 'Offers that look like scams, commission-only or pyramid schemes are filtered out before you see them.' },
          { title: 'No duplicates', text: 'The same ad on two sites shows up only once, and old ads are not read twice.' },
          { title: 'Two-step AI ranking', text: 'A fast look at every title, then a deep read of only the ads that pass.' },
          { title: 'Score from 0 to 100', text: 'Sorted into Great fit, Possible and Worth a look.' },
          { title: 'Pros, catches, next step', text: 'Each card says why it fits, what could be a problem and what to ask or prepare.' },
          { title: 'Honest salary', text: 'Pay is shown only as the ad states it, and estimates are marked. Nothing is made up.' },
          { title: 'Weekly advice', text: 'Three notes on top: your best chance now, what keeps showing up and what to do this week.' },
          { title: 'Your areas', text: 'Filter by home town, nearby, big cities or remote.' },
          { title: 'Save, hide, search', text: 'Star the good ones, hide the rest and search by any word.' },
          { title: "What's new", text: 'Ads that appeared since the last search are marked.' },
          { title: 'Stays on your PC', text: 'One local page with light and dark mode. Nothing is hosted online.' },
        ],
        facts: [
          { label: 'Type', value: 'Personal job-search assistant' },
          { label: 'Stack', value: 'Python, BeautifulSoup' },
          { label: 'AI', value: 'AI model over an API, two steps' },
          { label: 'Output', value: 'One local HTML page' },
        ],
        matches: [
          { title: 'Junior Web Developer', meta: 'Nearby city', score: 94, fresh: true },
          { title: 'IT Support Specialist', meta: 'Remote', score: 88, fresh: true },
          { title: 'Computer Shop Technician', meta: 'My town', score: 81 },
          { title: 'Content Editor', meta: 'Nearby city', score: 61 },
        ],
        steps: [
          { title: 'Collect', text: 'One double-click reads all the sources and counts what is new.', img: j1, alt: 'Terminal: ads collected from five sources' },
          { title: 'Quick sort', text: 'The AI skims every title and drops the junk and the scams.', img: j2, alt: 'Terminal: quick triage on titles, in batches' },
          { title: 'Open the good ones', text: 'The full description of each remaining ad is downloaded.', img: j3, alt: 'Terminal: downloading ad details' },
          { title: 'Deep read', text: 'Each ad is compared with your profile, scored and explained.', img: j4, alt: 'Terminal: detailed analysis, in batches' },
          { title: 'Your report', text: 'One clean page opens by itself, best matches first.', img: r1, alt: 'Report: totals and the three notes of the week' },
        ],
        gallery: [
          { src: r2, alt: 'Three columns: Great fit, Possible, Worth a look' },
          { src: r3, alt: 'Filtered to remote jobs only' },
          { src: r1, alt: 'Totals and advice at the top of the report' },
        ],
        code: {
          lines: 1041,
          files: 5,
          langs: [
            { name: 'Python', lines: 612 },
            { name: 'HTML', lines: 412 },
            { name: 'Other', lines: 17 },
          ],
        },
        tech: [
          'Python with BeautifulSoup reads the job sites, with short pauses and retries.',
          'Two AI passes over an API: a quick title triage, then a deep read in batches, several in parallel.',
          'Answers come back as strict JSON, checked against a schema.',
          'A site that fails keeps its previous results, and a failed batch is simply retried next time.',
          'Everything stays on the PC: one JSON file and one HTML page.',
        ],
      },
    ],
  },
  {
    slug: 'games',
    name: 'Games',
    short: 'SodoQuizz, our picture quiz for Android and the web.',
    intro: 'Games made in-house. SodoQuizz is a picture quiz for Android and the browser, built from scratch.',
    icon: 'games',
    palette: { a: '#fde68a', b: '#db2777', glow: 'rgba(236, 72, 153, 0.6)' },
    projects: [
      {
        slug: 'sodoquizz',
        name: 'SodoQuizz',
        kind: 'app',
        status: 'beta',
        summary: 'Guess the blurred picture: almost 1,500 questions, daily quests, leagues and live multiplayer.',
        tagline: 'Guess the picture. A free quiz game in Romanian, on Android and in the browser.',
        tags: ['Android', 'Web', 'Quiz', 'Flutter'],
        links: [{ label: 'Play in browser', href: 'https://rocketknife1.github.io/SodoQuizz/' }],
        about: [
          'SodoQuizz is a picture quiz: a blurred image, four answers, and hints that cost you points. It is in Romanian and free to play.',
          'Around the quiz there is a whole game: levels, daily quests, monthly leagues, a shop with avatars, and real-time multiplayer with friends.',
        ],
        features: [
          { title: 'Picture quiz', text: 'Almost 1,500 questions in 15 categories, from logos to monuments.' },
          { title: 'Higher or Lower', text: 'Which one is bigger? Ten seconds to decide.' },
          { title: 'Live multiplayer', text: 'Six party modes, up to 11 players, 60-second matches.' },
          { title: 'Daily quests', text: '70+ quests, a fresh set every day.' },
          { title: 'Leagues & Elo', text: 'Monthly leagues with season rewards and a global leaderboard.' },
          { title: 'Challenge a friend', text: 'Send the same questions and compare scores.' },
        ],
        facts: [
          { label: 'Platform', value: 'Android, browser' },
          { label: 'Language', value: 'Romanian' },
          { label: 'Stack', value: 'Flutter, Firebase' },
          { label: 'Price', value: 'Free to play' },
        ],
        banner: { src: qBanner, alt: 'SodoQuizz: guess what is in the picture. 15 categories, live multiplayer with friends.' },
        gallery: [
          { src: q1, alt: 'SodoQuizz home screen' },
          { src: q2, alt: 'Choosing a category' },
          { src: q3, alt: 'A blurred picture question' },
          { src: q4, alt: 'Correct answer with coins and XP' },
          { src: q5, alt: 'Daily quests' },
          { src: q6, alt: 'Higher or Lower mode' },
          { src: q7, alt: 'Live multiplayer lobby' },
          { src: q8, alt: 'Betting before a multiplayer match' },
        ],
        code: {
          lines: 83411,
          files: 332,
          tests: 595,
          langs: [
            { name: 'Dart', lines: 78192 },
            { name: 'Python', lines: 3452 },
            { name: 'JavaScript', lines: 1144 },
            { name: 'Other', lines: 623 },
          ],
        },
        tech: [
          'One Flutter codebase for Android and the web.',
          'Firebase backend: Firestore, Auth, Cloud Functions, Messaging, Remote Config, App Check and Crashlytics.',
          'Real-time multiplayer rooms for up to 11 players.',
          '595 automated tests in 73 files.',
          'Python tools for images, generated music and sounds, and database upkeep.',
          'The web version is built and published automatically with GitHub Actions.',
        ],
      },
    ],
  },
];

// doar ce se arată pe site (fără proiectele `hidden`)
export const categories: Category[] = allCategories.map((c) => ({ ...c, projects: c.projects.filter((p) => !p.hidden) }));

export const allProjects = categories.flatMap((c) => c.projects.map((p) => ({ ...p, category: c })));

// toate linkurile interne trec pe aici, ca să meargă și din subfolderul de pe GitHub Pages (/sodoberki-hub/)
const BASE = import.meta.env.BASE_URL.replace(/\/$/, '');
export const url = (path = '/') => BASE + path;
export const projectHref = (c: Category, p: Project) => url(`/${c.slug}/${p.slug}/`);

export const paletteVars = (c: Category) =>
  `--a:${c.palette.a};--b:${c.palette.b};--glow:${c.palette.glow}`;
