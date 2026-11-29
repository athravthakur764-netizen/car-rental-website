# Car Rental Website

A browser-based car rental demo built with HTML, CSS, and JavaScript.

## How the data is stored

LocalStorage is a small storage area built into every web browser. A website can save information there, and it stays on **your own computer**, inside your browser, instead of being sent to a server somewhere.

In this project, when you register a user, add a car, or make a booking, the data is saved in your browser (that's what `script.js` does with `localStorage.setItem(...)`). There is no real server or database behind the site.

This has a few consequences:

- **Data is local to one browser.** If you book a car in Chrome, you won't see that booking in Firefox, on your phone, or on someone else's computer.
- **Other people can't see your data.** If a friend opens the same site, they get their own empty copy, with only the starter cars (Camry, Creta, etc.) built into the code.
- **Clearing browser data erases everything.** If you clear your cache or site data, the users and bookings are gone.
- **It isn't secure.** Anyone with access to your browser can read and edit the data using developer tools, including passwords, so you wouldn't use this for a real business.

## Run locally

Open `index.html` in a web browser. No server, database, or build step is required.

The sign-in page has Admin and Staff demo buttons that fill sample demo credentials so you can explore the different screens. Do not use real passwords or personal data in this demo.

## Project files

- `index.html` — sign-in page
- `register.html` — create a demo customer account
- `app.html` — car rental dashboard
- `script.js` — app behavior and LocalStorage data
- `style.css` — page styling
