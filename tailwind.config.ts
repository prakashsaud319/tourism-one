import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: { extend: {
    colors: {
      forest: {50:"#eef5f0",100:"#d9e9de",600:"#1d5c3d",700:"#174a32",800:"#123524",900:"#0c281b"},
      moss:"#6f8f6a", sand:"#efe6d4", cream:"#fbf8f1", clay:"#c46a3d", gold:"#c99a3c", ink:"#20241f"
    },
    fontFamily: { display:["Georgia","'Times New Roman'","serif"], sans:["Inter","ui-sans-system","system-ui","sans-serif"] },
    boxShadow: { soft:"0 18px 45px rgba(18,53,36,.12)", card:"0 8px 28px rgba(18,53,36,.09)" },
    borderRadius: { xl2:"1.25rem" }
  }},
  plugins: []
};
export default config;
