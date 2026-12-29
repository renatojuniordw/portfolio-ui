/** Anos completos desde o primeiro cargo como desenvolvedor (MV, julho de 2017). */
export function getYearsOfExperience(now = new Date()): number {
  const months = (now.getFullYear() - 2017) * 12 + now.getMonth() - 6; // getMonth: julho = 6
  return Math.floor(months / 12);
}

export const SOCIALS = {
  personal: {
    insta: "https://instagram.com/renatobezerra.jr",
    linkedin: "https://linkedin.com/in/renato-bezerra",
    github: "https://github.com/renatojuniordw",
    email: "renato-bgs@live.com",
    site: "https://renatobezerra.com.br",
    whatsapp: "https://wa.me/5581986986332",
  },
  barraco: {
    insta: "https://instagram.com/seubarracoesperto",
    youtube: "https://www.youtube.com/@seubarracoesperto",
    tiktok: "https://www.tiktok.com/@seubarracoesperto",
  },
  unificando: {
    insta: "https://instagram.com/unificando.digital",
    site: "https://unificando.com.br",
    github: "https://github.com/Unificando",
    pdf: "https://pdf.unificando.com.br",
    radar: "https://radar.unificando.com.br",
    radarExtensao:
      "https://chromewebstore.google.com/detail/radar-unificando-%E2%80%94-an%C3%A1lis/kcbfealbhifapbhnlbajfgefafjiobdh",
  },
};

export const PROFILE = {
  name: "Renato Bezerra",
  fullName: "Renato Bezerra Gomes da Silva Junior",
  handle: "@renatobezerra.jr",
  title: "Engenheiro de Software | IA aplicada à engenharia de software e automação | Front-end (React, Angular, Next.js) | PCD",
  location: "Paulista, Pernambuco, Brasil",
  pcdNote:
    "PCD: Deficiência física que não requer adaptações para a realização das atividades profissionais.",
};
