import type { CardContact } from "./contact";
import qr from "./card-qr-dina.json";

export const dina: CardContact = {
  givenName: "Dina Septy",
  cardGivenName: "Dina Septy",
  familyName: "Puspayani",
  nickname: "Dina",
  title: "Software Developer",
  email: "dinaseptypuspayani87@gmail.com",
  links: [
    {
      label: "Portfolio",
      detail: "dinaseptyp.vercel.app",
      href: "https://dinaseptyp.vercel.app",
    },
    {
      label: "LinkedIn",
      detail: "dina-septy-puspayani",
      href: "https://www.linkedin.com/in/dina-septy-puspayani/",
    },
    {
      label: "Instagram",
      detail: "dinaseptyp",
      href: "https://www.instagram.com/dinaseptyp/",
    },
  ],
  qr,
};
