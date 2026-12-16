# Labriz, a pouring game for drinks brands

Hold anywhere to pour, let go at the line. Five glasses, each a different shape, so each one fills at its own speed. The score decides which discount code the player takes home, and a challenge link carries the score to a friend.

English and Persian. Touch, mouse and space bar. Reduced motion is respected.

## Make it a brand's own

Everything is in `config.js`: name, colour, drink, rewards and words. The "Make it yours" panel builds a link with a name, colour and drink, and the address does the same: `?for=Brand name&c=ff5a1f&drink=cola&lang=en`. Set `DEMO` to `false` to remove the panel, the sample brands and the sample notice.

The reward codes sit in the page, so a curious player can read them. For a campaign with valuable prizes, give out single-use codes from the shop's own system instead.

Canvas 2D and Web Audio, no libraries. Static files, no build step.

Portfolio demo. The brands and codes are fictional. Fonts: Bagel Fat One, Lalezar, Hanken Grotesk and Vazirmatn, all under the SIL Open Font License.
