# Roblox Voicechat Countdown Timer

A simple countdown for Roblox voice chat suspensions. Paste your voice settings response or a `bannedUntil` timestamp to see how much time is left. Enable browser notifications to get an alert when the timer ends.

**[Open the Timer](https://128cores.github.io/Roblox-VC-Countdown/)**

## How it works

1. While signed in to Roblox, open the [official Roblox voice settings endpoint](https://voice.roblox.com/v1/settings).
2. Copy the `bannedUntil` timestamp or the full settings response and paste it into the countdown.
3. To get an alert, check **Notify me when it ends**, allow browser notifications, and keep the tab open.

## Privacy

The countdown runs entirely in your browser. If you paste the full response, it checks for an error or an indication that there’s no active suspension, then uses `bannedUntil` to calculate the time remaining. It saves only the timer’s end time in your browser so the countdown can resume after a refresh.

The countdown site never sends requests to Roblox or uploads what you paste. It can’t access your Roblox account, password, cookies, or session. Pasting just the `bannedUntil` timestamp gives the page only the value it needs.

## Credits

Created by **Memory[Laine] | @128Cores**.

## License

This project is licensed under the [MIT License](LICENSE).

You may use, modify, and distribute the project as long as the original copyright and license notice are included.