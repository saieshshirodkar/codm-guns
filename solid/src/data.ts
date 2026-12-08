export interface Weapon {
  name: string;
  img: string;
  w?: number;
  h?: number;
}

export interface Group {
  key: string;
  category: string;
  weapons: Weapon[];
}

export const arsenal = [
  {
    key: "assault-rifles",
    category: "Assault Rifle",
    weapons: [
      {
        name: "Type 25",
        img: "assets/Assault%20rifles/01_AR_Type%2025.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "M16",
        img: "assets/Assault%20rifles/02_AR_M16.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "AK117",
        img: "assets/Assault%20rifles/03_AR_AK117.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "AK-47",
        img: "assets/Assault%20rifles/04_AR_AK-47.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "ASM10",
        img: "assets/Assault%20rifles/05_AR_ASM10.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "M4",
        img: "assets/Assault%20rifles/06_AR_M4.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "BK57",
        img: "assets/Assault%20rifles/07_AR_BK57.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "LK24",
        img: "assets/Assault%20rifles/08_AR_LK24.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "ICR-1",
        img: "assets/Assault%20rifles/09_AR_ICR-1.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Man-O-War",
        img: "assets/Assault%20rifles/10_AR_Man-O-War.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "KN-44",
        img: "assets/Assault%20rifles/11_AR_KN-44.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "HBRa3",
        img: "assets/Assault%20rifles/12_AR_HBRa3.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "HVK-30",
        img: "assets/Assault%20rifles/13_AR_HVK-30.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "DR-H",
        img: "assets/Assault%20rifles/14_AR_DR-H.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Peacekeeper MK2",
        img: "assets/Assault%20rifles/15_AR_Peacekeeper_MK2.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "FF .556",
        img: "assets/Assault%20rifles/16_AR_FF_.556.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "AS VAL",
        img: "assets/Assault%20rifles/17_AR_AS_VAL.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "CR-56 AMAX",
        img: "assets/Assault%20rifles/18_AR_CR-56_AMAX.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "M13",
        img: "assets/Assault%20rifles/19_AR_M13.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Swordfish",
        img: "assets/Assault%20rifles/20_AR_Swordfish.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Kilo 141",
        img: "assets/Assault%20rifles/21_AR_Kilo_141.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Oden",
        img: "assets/Assault%20rifles/22_AR_Oden.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Krig 6",
        img: "assets/Assault%20rifles/23_AR_Krig_6.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "EM2",
        img: "assets/Assault%20rifles/24_AR_EM2.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Maddox",
        img: "assets/Assault%20rifles/25_AR_Maddox.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "FFAR-1",
        img: "assets/Assault%20rifles/26_AR_FFAR_1.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Grau 5.56",
        img: "assets/Assault%20rifles/27_AR_Grau_5.56.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Groza",
        img: "assets/Assault%20rifles/28_AR_Groza.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Type 19",
        img: "assets/Assault%20rifles/29_AR_Type_19.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "BP50",
        img: "assets/Assault%20rifles/30_AR_BP50.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "LAG-53",
        img: "assets/Assault%20rifles/31_AR_LAG_53.JPG",
        w: 1792,
        h: 828,
      },
    ],
  },
  {
    key: "snipers",
    category: "Sniper",
    weapons: [
      {
        name: "XPR-50",
        img: "assets/Snipers/01_SR_XPR-50.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Arctic .50",
        img: "assets/Snipers/02_SR_Arctic_.50.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "M21 EBR",
        img: "assets/Snipers/03_SR_M21_EBR.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "DL Q33",
        img: "assets/Snipers/04_SR_DL_Q33.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Locus",
        img: "assets/Snipers/05_SR_Locus.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "NA-45",
        img: "assets/Snipers/06_SR_NA-45.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Outlaw",
        img: "assets/Snipers/07_SR_Outlaw.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Rytec AMR",
        img: "assets/Snipers/08_SR_Rytec_AMR.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "SVD",
        img: "assets/Snipers/09_SR_SVD.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Koshka",
        img: "assets/Snipers/10_SR_Koshka.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "ZRG 20mm",
        img: "assets/Snipers/11_SR_ZRG_20mm.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "HDR",
        img: "assets/Snipers/12_SR_HDR.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "LW3-Tundra",
        img: "assets/Snipers/13_SR_LW3-Tundra.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "3-Line Rifle",
        img: "assets/Snipers/14_SR_3-Line_Rifle.JPG",
        w: 1792,
        h: 828,
      },
    ],
  },
  {
    key: "lmg",
    category: "LMG",
    weapons: [
      {
        name: "S36",
        img: "assets/LMG/01_LMG_S36.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "UL736",
        img: "assets/LMG/02_LMG_UL736.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "RPD",
        img: "assets/LMG/03_LMG_RPD.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "M4 LMG",
        img: "assets/LMG/04_LMG_M4LMG.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Chopper",
        img: "assets/LMG/05_LMG_Chopper.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Holger 26",
        img: "assets/LMG/06_LMG_Holger_26.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Hades",
        img: "assets/LMG/07_LMG_Hades.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "PKM",
        img: "assets/LMG/08_LMG_PKM.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Dingo",
        img: "assets/LMG/09_LMG_Dingo.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "Bruen MK9",
        img: "assets/LMG/10_LMG_Bruen_MK9.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "MG42",
        img: "assets/LMG/11_LMG_MG42.JPG",
        w: 1792,
        h: 828,
      },
      {
        name: "RAAL MG",
        img: "assets/LMG/12_LMG_RAAL_MG.JPG",
        w: 1792,
        h: 828,
      },
    ],
  },
] satisfies Group[];
