/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: "media", // auto follow system theme
    content: [
        "./app/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                sans: ["Satoshi", "sans-serif"],
            },
        },
    },
    plugins: [],
}