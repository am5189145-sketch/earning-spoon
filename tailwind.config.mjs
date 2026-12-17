export default {
  content: ["./app/**/*.js", "./components/**/*.js"],
  theme: { extend: {
    colors: { ink: "#06241C", leaf: "#0C3A2D", gold: "#E8B84A", cream: "#F3F1E6", mist: "#9DBBAE" },
    fontFamily: { display: ["var(--display)", "sans-serif"], sans: ["var(--body)", "sans-serif"] },
  } },
};
