# Checkout Coach

**Design Project 6 · Final version**
**Team Foursight (#14):** Ayden Kurtz, Ayushi Deshmukh, Shivani Reddyreddy, Burhan Awan, Omer Tariq (Captain)

Checkout Coach is a mobile web app that helps adults aged 55 and older finish online purchases on their own. It walks the user through checkout one step at a time,
labels each step as **Required** or **Optional** with a plain-language explanation,
double-checks everything on a **Safe to Pay** screen before any money moves, and lets a family member explain a step without taking over.

The store, Maple & Main, and all people, orders and payments are made up. Nothing real is bought, charged or sent.

## Links
| Live prototype | https://omert-dev.github.io/FourSight-Dp4/ |
| Walkthrough video (YouTube, unlisted) | https://youtu.be/DRpUeXY-lBo |
| Source code | https://github.com/omert-dev/FourSight-Dp4 |

## Requirements and setup

- **Nothing to install.** Open the live link in any current browser.
- **Best on a phone.** Open the link in Safari or Chrome. On a computer, use Google Chrome; the app appears in a phone-sized frame.
- **Internet connection needed** to load the page and its font (Atkinson Hyperlegible). If the font cannot load, the app falls back to Verdana.
- **No login.** You use the app as Robert, the demo user.
- **To run it offline:** download the repository from GitHub (Code → Download ZIP), unzip it and open `index.html` in a browser. The font still needs an internet connection.

## Test data

| Item | Value |
|---|---|
| User | Robert Hall (already signed in), 123 Real St, Richardson, TX |
| Saved card | Visa ending in 1234 (no real payment happens) |
| Family helpers | Lisa (daughter) and Mark (son), with 2 saved tips |
| Gift recipient | Emma Hall (granddaughter), 456 Real St, Plano, TX |
| Products | 12 bags from $10 to $65 (6 are under $30), plus Kitchen items (coffee maker $50, electric kettle $25, mixing bowl set $18) and Home items (throw blanket $30, reading lamp $35, dish towels $15) |
| Past orders | Toaster #1045 (shipped Fri, Oct 30, arrives Fri, Nov 6), Kettle #1032 and Dish towels #1017 (both delivered) |
| New orders | Numbered from #1046 |
| Fees | Express delivery $10, protection plan $8, gift wrap $5, 10% tax rounded to the whole dollar |
| Test card | When you add a different card, enter a name, 4111 1111 1111 1111, an expiry such as 08/29 and a code such as 123 |

## How to do the three tasks

**Task 1 (simple): Check an order.**
From Home, tap **My Orders** (or the "Your latest order" card, or the Orders tab) and open the toaster. The order page shows the delivery timeline and the arrival date, Fri, Nov 6.

**Task 2 (moderate): Buy the coffee maker.**
1. Tap **Shop at Maple & Main**, open **Coffee maker** and tap **Add to cart**. In the cart you can change the amount with **−** and **+**, or **Remove** it (with Undo).
2. Tap **Check out with Coach**, choose **For me** and tap **Next**.
3. Go through the Coach steps: Shipping (Required), Delivery (Required), Protection plan (Optional) and Card (Required). Tap **What does this mean?** on any step for a plain explanation.
4. Tap **Review order** to reach **Safe to Pay**. Check the summary, then tap **Pay**.
5. Find the new order in **My Orders**. You can cancel it within 1 hour.

**Task 3 (complex): Send a gift with family help.**
1. Tap **Shop at Maple & Main**, then **Gifts** (or use the search bar) and **Bags under $30**. Pick a bag and tap **Add to cart**.
2. Tap **Check out with Coach**, choose **A gift for someone** and tap **Next**, then choose Emma's saved address.
3. On the gift extras step, tap **Ask family for help**, choose Lisa (or Mark) and tap **Call Lisa** or **Send a link**. The status changes from Ringing to Connected. Tap **Continue with Lisa**.
4. Lisa's tip appears on the screen. Tap **Save this tip** to keep it, choose your gift options and tap **Next**.
5. Choose the card, tap **Review order**, check **Safe to Pay** and tap **Pay**.

## Controls

- Tap or click buttons, cards and tabs as you would on a phone.
- The **← Back** button and the bottom bar (Home, Shop, Orders, Help) are on every screen. The cart icon at the top shows how many items are in the cart.
- **Help** shows your family helpers, common questions and saved tips, which you can filter by All, Paying, Gifts or Safety.
- While family help is active, an orange bar at the top reads "Lisa can point, but only you can tap." Tap **End help** or **Hang up** to stop.
- **Restart demo** above the phone (or the **R** key) clears the cart, new orders and saved tips and returns to Home, so each tester starts fresh. On phones this button is hidden; reload the page to start over.

## What is new in this version

Fixes made after seven peer heuristic evaluations (37 issues):

- **Cart and shopping:** remove items with Undo, change amounts with + and −, a cart that holds many items, working Kitchen, Home and Gifts sections, and a different icon for each bag style.
- **Checkout and payment:** card and address fields are checked with a clear message under each one, a newly added card is actually used, a Review order step comes before paying, and the full gift message appears on Safe to Pay.
- **Orders:** cancel an order or start a return, order numbers, dates and status badges, sorting (Newest first, Arriving soonest), a delivery timeline and tracking, and delivered orders are no longer faded.
- **Family help:** Lisa or Mark can be asked on every Coach step, the app shows what the helper can see, nothing advances automatically, and the call shows Ringing → Connected with a Hang up button.

## Limitations

- No real payments, accounts or store. All data is hard-coded.
- Calling or sending a link to Lisa is simulated with a short timer. No call or message is sent, and emails, texts and package tracking are not real.
- Nothing is saved after the page is closed or the demo is restarted.
- Only the screens needed for the three tasks are fully built. The store has a small catalog (3 Kitchen products, 3 Home products and 12 bags).

## Project structure

```
index.html        Page shell and font link
css/styles.css    All styles
js/state.js       Hard-coded data (products, orders, helpers) and app state
js/components.js  Reusable pieces (buttons, cards, banners, help text)
js/screens.js     One function per screen
js/app.js         Navigation, button actions and the Restart key
assets/           Placeholder (currently empty)
```

## Built with

Plain HTML, CSS and JavaScript (no frameworks or build step), the Atkinson Hyperlegible font, and inline SVG icons. Hosted on GitHub Pages.
