import qr from "./card-qr.json";

export type CardContact = {
  givenName: string;
  // The given name as the card front prints it. Defaults to its first word.
  cardGivenName?: string;
  familyName: string;
  // What people call them. Lit on the card when it ends the family name or is the first name.
  nickname: string;
  title?: string;
  organization?: string;
  email: string;
  links: { label: string; detail: string; href: string }[];
  // The faint Swift bird cropped off the front's top-left corner.
  swiftMark?: boolean;
  // The QR on the back of the card.
  qr: { url: string; size: number; path: string };
};

export const contact: CardContact = {
  givenName: "Dimas Prihady",
  cardGivenName: "Dimas Prihady",
  familyName: "Setyawan",
  nickname: "Awan",
  title: "iOS & Design Engineer",
  organization: "Apple Developer Academy @ UC, Jakarta",
  email: "dprihadisetiawan@gmail.com",
  links: [
    {
      label: "Portfolio",
      detail: "cloudev.netlify.app",
      href: "https://cloudev.netlify.app/",
    },
    {
      label: "LinkedIn",
      detail: "dimas-prihady-setyawan",
      href: "https://www.linkedin.com/in/dimas-prihady-setyawan-47a66821a/",
    },
    {
      label: "Instagram",
      detail: "cl0udims_",
      href: "https://www.instagram.com/cl0udims_/",
    },
    {
      label: "GitHub",
      detail: "yaboidimsum",
      href: "https://github.com/yaboidimsum",
    },
    {
      label: "Games",
      detail: "dimasps32.itch.io",
      href: "https://dimasps32.itch.io/",
    },
    {
      label: "Résumé",
      detail: "Google Drive",
      href: "https://drive.google.com/file/d/13rLLhzWqK3bxZ6si2HfLw-zGffVKlMqn/view?usp=sharing",
    },
  ],
  swiftMark: true,
  qr,
};
